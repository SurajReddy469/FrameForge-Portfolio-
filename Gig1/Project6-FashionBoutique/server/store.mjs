const orderIdPattern=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const now=()=>Math.floor(Date.now()/1000);
const skuFor=(id,size)=>id+'|'+size;
const configured=env=>!!(env.STRIPE_SECRET_KEY && env.STRIPE_WEBHOOK_SECRET);
const owner=(req,env)=>!!env.STORE_OWNER_EMAIL && req.headers.get('oai-authenticated-user-email')?.toLowerCase()===env.STORE_OWNER_EMAIL.toLowerCase();
const json=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});
class ShopError extends Error{
  constructor(status,message){super(message);this.status=status;}
}
function fail(status,message){throw new ShopError(status,message);}
async function bodyOf(req){
  if(!req.headers.get('content-type')?.startsWith('application/json'))fail(415,'Use a JSON request.');
  const text=await req.text();if(text.length>20000)fail(413,'The request is too large.');
  try{return JSON.parse(text);}catch{fail(400,'The request could not be read.');}
}
const b64=bytes=>btoa(String.fromCharCode(...bytes));
const unb64=s=>Uint8Array.from(atob(s),ch=>ch.charCodeAt(0));
async function vaultKey(env){
  return crypto.subtle.importKey('raw',unb64(env.STORE_VAULT_KEY),'AES-GCM',false,['encrypt','decrypt']);
}
async function withPaymentSettings(env){
  if(configured(env)||!env.STORE_VAULT_KEY)return env;
  const row=await env.DB.prepare("SELECT settings FROM store_connections WHERE name='stripe'").first();
  if(!row)return env;
  const sealed=JSON.parse(row.settings);
  const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(sealed.iv)},await vaultKey(env),unb64(sealed.data));
  return {...env,...JSON.parse(new TextDecoder().decode(data))};
}
async function connectPayments(req,env){
  if(configured(env))fail(409,'A payment account is already connected.');
  if(!env.STORE_VAULT_KEY)fail(503,'The store is missing its private encryption configuration.');
  const {key}=await bodyOf(req);
  if(typeof key!=='string'||!/^rk_live_[A-Za-z0-9_]{12,220}$/.test(key))fail(400,'Use a live restricted Stripe key.');
  // Confirm the key has Checkout access before registering the webhook.
  const ready=await fetch('https://api.stripe.com/v1/checkout/sessions?limit=1',{headers:{Authorization:'Bearer '+key}});
  if(!ready.ok)fail(400,'Stripe could not verify this key. Check the Checkout Sessions permission.');
  const origin=new URL(req.url).origin;
  const url=origin+'/api/stripe/webhook';
  const form=new URLSearchParams({url,description:'Muse Dept. order updates',api_version:'2025-02-24.acacia'});
  ['checkout.session.completed','checkout.session.expired'].forEach(event=>form.append('enabled_events[]',event));
  const res=await fetch('https://api.stripe.com/v1/webhook_endpoints',{method:'POST',headers:{Authorization:'Bearer '+key,'Idempotency-Key':await hash('muse-connect:'+origin+':'+key)},body:form});
  if(!res.ok)fail(400,'Stripe could not create the webhook. Check the Webhook Endpoints write permission.');
  const endpoint=await res.json();
  if(!endpoint.livemode||!endpoint.secret)fail(400,'Stripe did not return a live signing secret.');
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const payload=JSON.stringify({STRIPE_SECRET_KEY:key,STRIPE_WEBHOOK_SECRET:endpoint.secret});
  const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv},await vaultKey(env),new TextEncoder().encode(payload));
  await env.DB.prepare("INSERT INTO store_connections(name,settings) VALUES('stripe',?)").bind(JSON.stringify({iv:b64(iv),data:b64(new Uint8Array(ciphertext))})).run();
  return json({connected:true});
}

async function apiStripe(env,path,params,idem){
  const headers={'Authorization':'Bearer '+env.STRIPE_SECRET_KEY,'Stripe-Version':'2025-02-24.acacia'};
  if(idem)headers['Idempotency-Key']=idem;
  const res=await fetch('https://api.stripe.com/v1/checkout/sessions'+path,{method:params?'POST':'GET',headers,body:params});
  if(!res.ok)fail(502,'Checkout could not reach the payment account. Please try again later.');
  return res.json();
}
function loadLines(raw){
  if(!Array.isArray(raw)||!raw.length||raw.length>60)fail(400,'Check the items in your bag.');
  const seen=new Set();
  return raw.map(line=>{
    const p=products.find(p=>p.id===line?.id);
    if(!p||!p.sizes.includes(line.size)||!Number.isInteger(line.qty)||line.qty<1||line.qty>99)fail(400,'A bag item is invalid.');
    const sku=skuFor(p.id,line.size);
    if(seen.has(sku))fail(400,'Duplicate bag item.');seen.add(sku);
    return {id:p.id,name:p.name,shade:p.shade,size:line.size,qty:line.qty,cents:p.price*100,sku};
  }).sort((a,b)=>a.sku.localeCompare(b.sku));
}
async function hash(value){
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),b=>b.toString(16).padStart(2,'0')).join('');
}
async function checkout(req,env){
  if(!configured(env))fail(503,'Card checkout opens when the store launches.');
  const b=await bodyOf(req);
  if(!b||!orderIdPattern.test(b.attempt)||!Number.isSafeInteger(b.started)||!['standard','express'].includes(b.delivery))fail(400,'Please reopen checkout.');
  const lines=loadLines(b.lines), items=JSON.stringify(lines),db=env.DB;
  const existing=await db.prepare('SELECT * FROM orders WHERE id=?').bind(b.attempt).first();
  const reuse=o=>{
    if(o.items!==items||o.shipping!==b.delivery)fail(409,'Your bag has changed. Start a new checkout.');
    if(o.state==='paid'||o.state==='shipped')return json({receipt:o.id});
    if(o.state!=='pending'||o.expires_at<=now())fail(410,'This checkout expired. Please try again.');
    return json({url:o.checkout_url});
  };
  if(existing)return reuse(existing);
  if(b.started<now()-300||b.started>now()+60)fail(410,'Please start a new checkout.');
  const buyer=await hash(env.STRIPE_WEBHOOK_SECRET+'|'+(req.headers.get('cf-connecting-ip')||req.headers.get('oai-authenticated-user-id')||'unknown'));
  const limit=await db.prepare("SELECT COUNT(*) n FROM orders WHERE buyer_hash=? AND state='pending' AND expires_at>?").bind(buyer,now()).first();
  if(limit.n>=5)fail(429,'You already have several open checkouts. Finish one or wait for it to expire.');
  const inventory=(await db.prepare('SELECT sku,units FROM stock').all()).results;
  const units=new Map(inventory.map(row=>[row.sku,row.units]));
  for(const line of lines)if((units.get(line.sku)||0)<line.qty)fail(409,line.name+' ('+line.size+') is no longer available in that quantity.');
  const subtotal=lines.reduce((sum,l)=>sum+l.cents*l.qty,0);
  const shipping=b.delivery==='express'?1400:subtotal>=15000?0:600;
  const base=new URL(req.url).origin,expires=b.started+3600;
  const form=new URLSearchParams({mode:'payment','payment_method_types[0]':'card','shipping_address_collection[allowed_countries][0]':'US',client_reference_id:b.attempt,success_url:base+'/#receipt/'+b.attempt,cancel_url:base+'/#bag',expires_at:String(expires),'metadata[order_id]':b.attempt,'automatic_tax[enabled]':'true'});
  lines.forEach((line,i)=>{
    const prefix='line_items['+i+']';
    form.set(prefix+'[quantity]',line.qty);
    form.set(prefix+'[price_data][currency]','usd');
    form.set(prefix+'[price_data][unit_amount]',line.cents);
    form.set(prefix+'[price_data][tax_behavior]','exclusive');
    form.set(prefix+'[price_data][product_data][name]',line.name+' · '+line.shade+' · '+line.size);
  });
  const rate='shipping_options[0][shipping_rate_data]';
  for(const [key,value] of Object.entries({type:'fixed_amount',display_name:b.delivery==='express'?'Express shipping':'Standard shipping','fixed_amount[amount]':shipping,'fixed_amount[currency]':'usd',tax_behavior:'exclusive'})){
    const parts=key.match(/^([^[]+)(.*)$/);form.set(rate+'['+parts[1]+']'+parts[2],value);
  }
  const session=await apiStripe(env,'',form,'muse-'+b.attempt);
  if(!session.id||!session.url||session.status!=='open')fail(409,'This checkout is no longer open.');
  const statements=[db.prepare("INSERT INTO orders(id,session_id,checkout_url,buyer_hash,state,items,shipping,subtotal,created_at,expires_at) VALUES(?,?,?,?,'pending',?,?,?,?,?)").bind(b.attempt,session.id,session.url,buyer,items,b.delivery,subtotal,b.started,expires)];
  for(const line of lines)statements.push(db.prepare('UPDATE stock SET units=units-? WHERE sku=?').bind(line.qty,line.sku));
  try{await db.batch(statements);}
  catch(error){
    const previous=await db.prepare('SELECT * FROM orders WHERE id=?').bind(b.attempt).first();
    if(previous)return reuse(previous);
    await apiStripe(env,'/'+session.id+'/expire',new URLSearchParams()).catch(()=>{});
    if(/CHECK constraint/i.test(String(error)))fail(409,'Stock changed while you were checking out. Please review your bag.');
    throw error;
  }
  return json({url:session.url});
}
async function applySession(db,s){
  const order=await db.prepare('SELECT * FROM orders WHERE session_id=?').bind(s.id).first();
  if(!order||order.state!=='pending')return order;
  if(s.client_reference_id!==order.id)return order;
  if(s.status==='complete'&&s.payment_status==='paid'&&s.currency==='usd'&&s.amount_subtotal===order.subtotal){
    const shipping=s.collected_information?.shipping_details||s.shipping_details;
    const customer={name:shipping?.name||s.customer_details?.name||'',email:s.customer_details?.email||'',address:shipping?.address||{}};
    await db.prepare("UPDATE orders SET state='paid',total=?,customer=? WHERE id=? AND state='pending'").bind(s.amount_total,JSON.stringify(customer),order.id).run();
  }else if(s.status==='expired'){
    const batch=JSON.parse(order.items).map(l=>db.prepare("UPDATE stock SET units=units+? WHERE sku=? AND EXISTS(SELECT 1 FROM orders WHERE id=? AND state='pending')").bind(l.qty,l.sku,order.id));
    batch.push(db.prepare("UPDATE orders SET state='expired' WHERE id=? AND state='pending'").bind(order.id));
    await db.batch(batch);
  }
  return db.prepare('SELECT * FROM orders WHERE id=?').bind(order.id).first();
}
async function webhook(req,env){
  if(!configured(env))fail(503,'Payments are not configured.');
  const header=(req.headers.get('stripe-signature')||'').split(',').map(piece=>piece.trim().split('='));
  const ts=header.find(([key])=>key==='t')?.[1];
  if(!/^\d+$/.test(ts||'')||Math.abs(now()-Number(ts))>300)fail(400,'Invalid event signature.');
  const payload=await req.text();
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(env.STRIPE_WEBHOOK_SECRET),{name:'HMAC',hash:'SHA-256'},false,['verify']);
  const message=new TextEncoder().encode(ts+'.'+payload);
  const signatures=header.filter(([name,val])=>name==='v1'&&/^[0-9a-f]{64}$/i.test(val));
  const matches=await Promise.all(signatures.map(([,val])=>crypto.subtle.verify('HMAC',key,Uint8Array.from(val.match(/../g),s=>parseInt(s,16)),message)));
  if(!matches.some(Boolean))fail(400,'Invalid event signature.');
  const event=JSON.parse(payload);
  if(['checkout.session.completed','checkout.session.expired','checkout.session.async_payment_succeeded'].includes(event.type))await applySession(env.DB,event.data.object);
  return json({received:true});
}
async function reconcile(env){
  if(!configured(env)||env.PAYMENTS_PAUSED!=='false')return;
  const overdue=(await env.DB.prepare("SELECT session_id FROM orders WHERE state='pending' AND expires_at<=? ORDER BY expires_at LIMIT 8").bind(now()).all()).results;
  for(const row of overdue){const s=await apiStripe(env,'/'+row.session_id);await applySession(env.DB,s);}
}
async function state(env){
  const rows=(await env.DB.prepare('SELECT sku,units FROM stock').all()).results;
  return {stock:Object.fromEntries(rows.map(row=>[row.sku,row.units])),paused:env.PAYMENTS_PAUSED!=='false',payments:env.PAYMENTS_PAUSED==='false'&&configured(env),test:configured(env)&&/^(sk|rk)_test_/.test(env.STRIPE_SECRET_KEY)};
}
async function admin(req,env,path){
  if(!owner(req,env))fail(403,'Sign in with the store owner account.');
  if(path==='/api/manage/connect'&&req.method==='POST')return connectPayments(req,env);
  if(path==='/api/manage'&&req.method==='GET'){
    await reconcile(env);
    const page=Math.max(0,Math.min(100000,parseInt(new URL(req.url).searchParams.get('page')||'0',10)||0));
    const rows=(await env.DB.prepare("SELECT id,state,items,shipping,subtotal,total,customer,tracking,created_at FROM orders WHERE state IN ('paid','shipped') ORDER BY created_at DESC LIMIT 41 OFFSET ?").bind(page*40).all()).results;
    return json({...await state(env),orders:rows.slice(0,40).map(o=>({...o,items:JSON.parse(o.items),customer:JSON.parse(o.customer||'{}')})),more:rows.length>40});
  }
  if(path==='/api/manage/stock'&&req.method==='POST'){
    const {id,size,units,previous}=await bodyOf(req);
    if(!products.find(p=>p.id===id)?.sizes.includes(size)||![units,previous].every(n=>Number.isInteger(n)&&n>=0&&n<=100000))fail(400,'Enter a valid available quantity.');
    const sku=skuFor(id,size);
    const res=await env.DB.prepare('INSERT INTO stock(sku,units) VALUES(?,?) ON CONFLICT(sku) DO UPDATE SET units=excluded.units WHERE stock.units=?').bind(sku,units,previous).run();
    if(!res.meta.changes)fail(409,'Stock changed. Refresh before updating it.');
    return json({saved:true});
  }
  if(path==='/api/manage/ship'&&req.method==='POST'){
    const {id,tracking}=await bodyOf(req);
    if(!orderIdPattern.test(id)||typeof tracking!=='string'||tracking.trim().length<2||tracking.length>120)fail(400,'Provide a carrier and tracking reference.');
    const result=await env.DB.prepare("UPDATE orders SET state='shipped',tracking=? WHERE id=? AND state='paid'").bind(tracking.trim(),id).run();
    if(!result.meta.changes)fail(409,'This order is no longer awaiting shipment.');
    return json({saved:true});
  }
  fail(404,'Page not found.');
}
function asset(path,head=false){
  const a=assets[path];if(!a)return new Response('Page not found',{status:404});
  const bytes=head?null:Uint8Array.from(atob(a.data),c=>c.charCodeAt(0));
  return new Response(bytes,{headers:{'Content-Type':a.type,'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cache-Control':path.startsWith('/assets/')?'public, max-age=3600':'no-cache'}});
}
export default {async fetch(req,env,ctx){
  try{
    const url=new URL(req.url),path=url.pathname;
    if(req.method==='POST'&&['/api/checkout','/api/manage/connect'].includes(path)&&env.PAYMENTS_PAUSED!=='false')fail(423,'Payments are paused. Your bag is saved.');
    if(path.startsWith('/api/'))env=await withPaymentSettings(env);
    if(path==='/api/stripe/webhook'&&req.method==='POST')return await webhook(req,env);
    if(req.method==='POST'&&req.headers.get('origin')!==url.origin)fail(403,'This action must start on the store.');
    if(path.startsWith('/api/manage'))return await admin(req,env,path);
    if(path==='/api/checkout'&&req.method==='POST')return await checkout(req,env);
    if(path==='/api/store'&&req.method==='GET'){
      if(configured(env))ctx.waitUntil(reconcile(env).catch(()=>{}));
      return json(await state(env));
    }
    if(path.startsWith('/api/receipt/')&&req.method==='GET'){
      const id=path.slice('/api/receipt/'.length);if(!orderIdPattern.test(id))fail(404,'Order not found.');
      let o=await env.DB.prepare('SELECT * FROM orders WHERE id=?').bind(id).first();
      if(!o)fail(404,'Order not found.');
      if(o.state==='pending'&&configured(env))o=await applySession(env.DB,await apiStripe(env,'/'+o.session_id));
      return json({id:o.id,state:o.state,total:o.total,items:JSON.parse(o.items).map(({id,size,qty})=>({id,size,qty})),tracking:o.tracking});
    }
    if(req.method!=='GET'&&req.method!=='HEAD')fail(405,'Method not allowed.');
    if(path==='/manage'||path==='/manage/'||path==='/manage.html'){
      if(!req.headers.get('oai-authenticated-user-id'))return Response.redirect(url.origin+'/signin-with-chatgpt?return_to=%2Fmanage',302);
      if(!owner(req,env))fail(403,'Store management is available to the store owner.');
      const page=asset('/manage.html',req.method==='HEAD');
      page.headers.set('Cache-Control','no-store');page.headers.set('Content-Security-Policy',"frame-ancestors 'none'; form-action 'self'; object-src 'none'; base-uri 'none'");
      return page;
    }
    return asset(path==='/'?'/index.html':path,req.method==='HEAD');
  }catch(error){return json({error:error instanceof ShopError?error.message:'The store could not complete this request. Please try again.'},error instanceof ShopError?error.status:500);}
}};

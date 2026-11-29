const styles = ['Running','Training','Lifestyle'];
const allowedSizes = ['5','6','7','7.5','8','8.5','9','9.5','10','10.5','11','12','13'];
const uuidPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const builtInImages = new Set(initialCatalog.map(p => p.image));
const uploadPath = /^\/photos\/[0-9a-f]{64}\.(webp|png|jpg)$/;
const response = (body, status = 200, type = 'application/json; charset=utf-8') =>
  new Response(type.startsWith('application/json') ? JSON.stringify(body) : body, {status, headers:{'Content-Type':type,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
class StoreError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
function requireValue(condition, status, message) {
  if (!condition) throw new StoreError(status, message);
}
function isOwner(request, env) {
  const email = request.headers.get('oai-authenticated-user-email');
  return Boolean(env.STRIDE_OWNER_EMAIL && email && request.headers.get('oai-authenticated-user-id') && email.toLowerCase() === env.STRIDE_OWNER_EMAIL.trim().toLowerCase());
}
function authorizeWrite(req) {
  const origin = req.headers.get('Origin');
  requireValue(origin === new URL(req.url).origin, 403, 'Open STRIDE and try this change again.');
}
async function requestData(req) {
  requireValue(req.headers.get('Content-Type')?.split(';')[0] === 'application/json', 415, 'Send JSON data.');
  const text = await req.text();
  requireValue(text.length <= 32000, 413, 'The submitted data is too large.');
  let data;
  try { data = JSON.parse(text); } catch { throw new StoreError(400,'Invalid JSON data.'); }
  requireValue(data && typeof data === 'object' && !Array.isArray(data),400,'Invalid form data.');
  return data;
}
async function catalog(db) {
  const products = new Map(initialCatalog.map(p => [p.id,p]));
  const {results} = await db.prepare('SELECT id, details, revision FROM catalog_edits ORDER BY rowid').all();
  for (const row of results) products.set(row.id,{...JSON.parse(row.details),id:row.id,revision:row.revision});
  return [...products.values()];
}
function textField(value, label, limit, optional = false) {
  requireValue(typeof value === 'string' && value.trim().length <= limit && (optional || value.trim().length > 0),422,'Check the ' + label + ' field.');
  return value.trim();
}
function productFields(body) {
  const price = body.price;
  requireValue(Number.isFinite(price) && price > 0 && price <= 10000 && Math.abs(price*100 - Math.round(price*100)) < .00001,422,'Enter a price between $0.01 and $10,000 with up to two decimal places.');
  requireValue(styles.includes(body.category),422,'Choose a product category.');
  requireValue(builtInImages.has(body.image) || uploadPath.test(body.image),422,'Choose a product photo.');
  requireValue(/^#[0-9a-f]{6}$/i.test(body.chip),422,'Choose a valid color swatch.');
  requireValue(typeof body.active === 'boolean' && typeof body.isNew === 'boolean',422,'Check the product visibility.');
  return {name:textField(body.name,'name',70),type:textField(body.type,'footwear type',70),category:body.category,
    color:textField(body.color,'colorway',70),description:textField(body.description,'description',600),
    price,tag:textField(body.tag,'badge',25,true),chip:body.chip,image:body.image,active:body.active,isNew:body.isNew};
}
async function writeProduct(req,env,id) {
  const body = await requestData(req);
  const values = productFields(body);
  if (uploadPath.test(values.image)) requireValue(await env.BUCKET.head(values.image.slice(8)),422,'Upload the selected photo again.');
  const isCreate = req.method === 'POST';
  const productId = isCreate ? crypto.randomUUID() : id;
  const revision = isCreate ? 0 : body.revision;
  requireValue(Number.isSafeInteger(revision) && revision >= 0,422,'Refresh the product before saving.');
  let result;
  const data = JSON.stringify(values);
  if (!revision) {
    requireValue(isCreate || initialCatalog.some(p=>p.id===productId),404,'Product not found.');
    result = await env.DB.prepare('INSERT INTO catalog_edits (id, details, revision) VALUES (?, ?, 1) ON CONFLICT(id) DO NOTHING').bind(productId,data).run();
  } else result = await env.DB.prepare('UPDATE catalog_edits SET details = ?, revision = revision + 1 WHERE id = ? AND revision = ?').bind(data,productId,revision).run();
  requireValue(result.meta.changes === 1,409,'This product changed in another session. Reopen it and try again.');
  return response({...values,id:productId,revision:revision+1},isCreate ? 201 : 200);
}
async function uploadPhoto(req,env) {
  const max = 1024*1024;
  requireValue(Number(req.headers.get('Content-Length') || 0) <= max,413,'Choose a photo under 1 MB.');
  const data = new Uint8Array(await req.arrayBuffer());
  requireValue(data.length > 12 && data.length <= max,413,'Choose a photo under 1 MB.');
  const ascii = (start,length) => String.fromCharCode(...data.slice(start,start+length));
  let ext, type;
  if (ascii(0,4)==='RIFF' && ascii(8,4)==='WEBP') {ext='webp';type='image/webp';}
  else if ([137,80,78,71,13,10,26,10].every((v,i)=>data[i]===v)) {ext='png';type='image/png';}
  else if (data[0]===255 && data[1]===216 && data[2]===255) {ext='jpg';type='image/jpeg';}
  requireValue(ext,422,'Choose a JPEG, PNG, or WebP photo.');
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256',data));
  const key = Array.from(hash,v=>v.toString(16).padStart(2,'0')).join('')+'.'+ext;
  await env.BUCKET.put(key,data,{httpMetadata:{contentType:type}});
  return response({image:'/photos/'+key},201);
}
async function checkout(req,env) {
  const shopper = req.headers.get('oai-authenticated-user-id');
  requireValue(shopper,401,'Sign in to place a demo order.');
  const body = await requestData(req);
  requireValue(uuidPattern.test(body.key),422,'Please review your order again.');
  const findPrevious = () => env.DB.prepare('SELECT id FROM demo_orders WHERE shopper = ? AND request_key = ?').bind(shopper,body.key).first();
  const previous = await findPrevious();
  if (previous) return response(previous);
  requireValue(Array.isArray(body.items) && body.items.length > 0 && body.items.length <= 100,422,'Review the items in your bag.');
  const available = new Map((await catalog(env.DB)).filter(p=>p.active).map(p=>[p.id,p]));
  const items = body.items.map(line => {
    const p = available.get(line?.id);
    requireValue(p,409,'A product is no longer available. Reload the store to update your bag.');
    requireValue(allowedSizes.includes(line.size) && Number.isInteger(line.qty) && line.qty >= 1 && line.qty <= 99,422,'Check the sizes and quantities in your bag.');
    const unit = Math.round(p.price * 100);
    requireValue(unit === line.unitCents,409,'A price has changed. Reload the store to review your updated total.');
    return {id:p.id,name:p.name,color:p.color,image:p.image,size:line.size,qty:line.qty,unitCents:unit};
  });
  const subtotal = items.reduce((sum,line)=>sum+line.qty*line.unitCents,0);
  const shipping = subtotal >= 15000 ? 0 : 800;
  await env.DB.prepare('INSERT INTO demo_orders (id,shopper,request_key,created_at,items,subtotal_cents,shipping_cents) VALUES (?,?,?,?,?,?,?) ON CONFLICT(shopper,request_key) DO NOTHING').bind(crypto.randomUUID(),shopper,body.key,new Date().toISOString(),JSON.stringify(items),subtotal,shipping).run();
  return response(await findPrevious(),201);
}
async function orderPage(db,page) {
  const {results} = await db.prepare('SELECT id, created_at, items, subtotal_cents, shipping_cents, status FROM demo_orders ORDER BY created_at DESC, id DESC LIMIT 26 OFFSET ?').bind(page*25).all();
  return {orders:results.slice(0,25).map(r=>({...r,items:JSON.parse(r.items)})),hasMore:results.length>25,page};
}
function asset(path) {
  const entry = Object.hasOwn(assets,path) && assets[path];
  if (!entry) return response({error:'Page not found.'},404);
  return response(Uint8Array.from(atob(entry[1]),c=>c.charCodeAt(0)),200,entry[0]);
}
async function handle(req,env) {
  const url = new URL(req.url);
  const path = url.pathname;
  const method = req.method;
  const owner = isOwner(req,env);
  const adminPage = ['/admin','/admin/','/admin.html'].includes(path);
  if (adminPage || path.startsWith('/api/admin/')) requireValue(owner,403,'Sign in with the STRIDE store owner account to open administration.');
  if (!['GET','HEAD'].includes(method)) authorizeWrite(req);
  if (method === 'HEAD') {const res = await handle(new Request(req,{method:'GET'}),env);return new Response(null,{status:res.status,headers:res.headers});}
  if (method === 'GET' && path === '/catalog-data.js') {
    const visible = (await catalog(env.DB)).filter(p=>p.active);
    return response('window.strideStoreData='+JSON.stringify({products:visible,owner})+';',200,'text/javascript; charset=utf-8');
  }
  if (method==='GET' && path==='/api/admin/dashboard') {
    const [products, page, summary] = await Promise.all([catalog(env.DB),orderPage(env.DB,0),env.DB.prepare('SELECT COUNT(*) AS orders, COALESCE(SUM(subtotal_cents + shipping_cents),0) AS total, COALESCE(SUM(status = \'New\'),0) AS pending FROM demo_orders').first()]);
    return response({products,...page,summary});
  }
  if (method==='GET' && path==='/api/admin/orders') {
    const page = Number(url.searchParams.get('page') || 0);
    requireValue(Number.isSafeInteger(page) && page>=0 && page<=1000000,400,'Invalid page.');
    return response(await orderPage(env.DB,page));
  }
  if (method==='POST' && path==='/api/admin/photos') return uploadPhoto(req,env);
  if (method==='POST' && path==='/api/admin/products') return writeProduct(req,env);
  const product = path.match(/^\/api\/admin\/products\/([a-z0-9-]+)$/);
  if (method==='PUT' && product) return writeProduct(req,env,product[1]);
  if (method==='POST' && path==='/api/orders') return checkout(req,env);
  const order = path.match(/^\/api\/admin\/orders\/([0-9a-f-]{36})$/);
  if (method==='PATCH' && order) {
    const body = await requestData(req);
    requireValue(['New','Reviewed'].includes(body.status),422,'Choose an order status.');
    const changed = await env.DB.prepare('UPDATE demo_orders SET status = ? WHERE id = ?').bind(body.status,order[1]).run();
    requireValue(changed.meta.changes,404,'Order not found.');
    return response({status:body.status});
  }
  if (method==='GET' && uploadPath.test(path)) {
    const stored=await env.BUCKET.get(path.slice(8));
    return stored ? response(stored.body,200,stored.httpMetadata.contentType) : response({error:'Photo not found.'},404);
  }
  if (method==='GET') return asset(adminPage?'/admin.html':path==='/'?'/index.html':path);
  return response({error:'Method unavailable.'},405);
}
export default {async fetch(request,env) {
  try {return await handle(request,env);}
  catch (err) {
    if (!(err instanceof StoreError)) console.error('Store request failed',err.message);
    return response({error:err instanceof StoreError ? err.message : 'The store could not finish this request. Please try again.'},err.status || 500);
  }
}};

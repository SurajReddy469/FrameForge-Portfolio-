const $ = s => document.querySelector(s);
const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const usd = cents => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:cents%100 ? 2 : 0}).format(cents/100);
const date = iso => new Date(iso).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
const views = {overview:['Overview','Store overview'],products:['Products','Products'],orders:['Demo orders','Demo orders']};
const originals = [['velocity-r1','Velocity R1'],['court-01','Court 01'],['drift-02','Drift 02'],['axis-trainer','Axis Trainer']];
let data, active='overview', productQuery='', visibility='all', ordersPage, productBeingEdited, selectedImage, photoBlob, photoURL, timer, fetching=false, saving=false;
const modal=$('#dialog');
async function api(path, options={}) {
  const res=await fetch(path,options);
  let json;
  try { json=await res.json(); } catch { throw new Error('The store could not be reached. Refresh and try again.'); }
  if (!res.ok) { const err=new Error(json.error || 'The request failed.');err.status=res.status;throw err; }
  return json;
}
function jsonRequest(method,data) {return {method,headers:{'Content-Type':'application/json'},body:JSON.stringify(data)};}
function notice(message) {
  const node=$('#notice');clearTimeout(timer);node.textContent=message;node.classList.add('show');
  timer=setTimeout(()=>{node.textContent='';node.classList.remove('show');},2400);
}
function setMenu(open) {
  $('.workspace').classList.toggle('nav-open',open);$('#scrim').hidden=!open;
  $('#menu-toggle').setAttribute('aria-expanded',String(open));
}
function route() {
  const key=location.hash.slice(1);
  active=Object.hasOwn(views,key)?key:'overview';
  const [crumb,title]=views[active];
  document.title=title+' | STRIDE Admin';
  $('#crumb').textContent=crumb;$('#title').textContent=title;
  $('#date-line').textContent=new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'});
  document.querySelectorAll('.sidebar nav a').forEach(a=>{
    if(a.hash==='#'+active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
  setMenu(false);
  if (modal.open) modal.close();
  render();
  window.scrollTo(0,0);
}
async function refresh() {
  const next=await api('/api/admin/dashboard');
  data=next;ordersPage={orders:next.orders,hasMore:next.hasMore,page:0};
  $('#load-status').hidden=true;render();
}
function badge(active) {return '<span class="badge'+(active?'':' draft')+'">'+(active?'Active':'Draft')+'</span>';}
function orderBadge(status) {return '<span class="badge'+(status==='New'?' new':'')+'">'+esc(status)+'</span>';}
function empty(title,copy,symbol) {return '<div class="empty"><span>'+icon(symbol)+'</span><h3>'+title+'</h3><p>'+copy+'</p></div>';}
function link(label,view) {return '<a class="link-button" href="#'+view+'">'+label+icon('arrow')+'</a>';}
function metrics() {
  const live=data.products.filter(p=>p.active).length;
  const cards=[['Active products',live,(data.products.length-live)+' in draft','box'],['Demo orders',data.summary.orders,data.summary.pending+' awaiting review','bag'],['Demo order value',usd(data.summary.total),'All time · includes shipping','receipt']];
  return '<section class="metrics" aria-label="Store metrics">'+cards.map(([name,value,detail,symbol])=>'<div class="metric"><div class="metric-head">'+name+'<span class="ico">'+icon(symbol)+'</span></div><strong>'+value+'</strong><small>'+detail+'</small></div>').join('')+'</section>';
}
function productTable(rows) {
  if (!rows.length) return empty('No matching products','Try another search or change the visibility filter.','box');
  return `<div class="table-wrap"><table><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Visibility</th><th aria-label="Actions"></th></tr></thead><tbody>${rows.map(p=>`<tr><td><div class="item"><img src="${esc(p.image)}" alt=""><div><strong>${esc(p.name)}</strong><small>${esc(p.color)}</small></div></div></td><td>${esc(p.category)}</td><td>${usd(Math.round(p.price*100))}</td><td>${badge(p.active)}</td><td><button class="iconbtn" data-edit="${esc(p.id)}" aria-label="Edit ${esc(p.name)}">${icon('edit')}</button></td></tr>`).join('')}</tbody></table></div>`;
}
function filteredProducts() {
  return data.products.filter(p=>(visibility==='all'||p.active===(visibility==='active')) && [p.name,p.category,p.color].join(' ').toLowerCase().includes(productQuery.toLowerCase().trim()));
}
function productPanel(overview) {
  const tools=overview ? '' : `<div class="toolbar"><label class="search">${icon('search')}<input type="search" id="product-search" value="${esc(productQuery)}" placeholder="Search products" aria-label="Search products"></label><select id="visibility" aria-label="Filter by visibility">${[['all','All visibility'],['active','Active'],['draft','Draft']].map(([v,t])=>'<option value="'+v+'" '+(v===visibility?'selected':'')+'>'+t+'</option>').join('')}</select></div>`;
  return '<section class="panel"><div class="panel-head"><h2>Product catalog</h2>'+(overview?link('View products','products'):'<span class="muted">'+data.products.length+' products</span>')+'</div>'+tools+'<div id="product-list">'+productTable(overview?data.products.slice(0,4):filteredProducts())+'</div></section>';
}
function orderTable(rows) {
  if(!rows.length) return empty('No demo orders yet','Orders will appear here when a shopper completes demo checkout.','bag');
  return `<div class="table-wrap"><table><thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th aria-label="Actions"></th></tr></thead><tbody>${rows.map(o=>`<tr><td><strong>#${esc(o.id.slice(0,8).toUpperCase())}</strong></td><td>${date(o.created_at)}</td><td>${o.items.reduce((a,x)=>a+x.qty,0)}</td><td>${usd(o.subtotal_cents+o.shipping_cents)}</td><td>${orderBadge(o.status)}</td><td><button class="link-button" aria-label="View order ${esc(o.id.slice(0,8))}" data-order="${esc(o.id)}">View ${icon('arrow')}</button></td></tr>`).join('')}</tbody></table></div>`;
}
function orderPanel(overview) {
  const current=overview?data:ordersPage;
  const nav=!overview&&(current.hasMore||current.page>0)?`<div class="pager"><button class="button secondary" data-page="${current.page-1}" ${current.page===0?'disabled':''}>Previous</button><span>Page ${current.page+1}</span><button class="button secondary" data-page="${current.page+1}" ${!current.hasMore?'disabled':''}>Next</button></div>`:'';
  return '<section class="panel"><div class="panel-head"><h2>'+(overview?'Recent demo orders':'Order history')+'</h2>'+(overview?link('View orders','orders'):'<span class="muted">'+data.summary.orders+' orders</span>')+'</div>'+orderTable(overview?data.orders.slice(0,5):current.orders)+nav+'</section>';
}
function render() {
  if(!data) return;
  $('#screen').innerHTML=active==='overview'?metrics()+productPanel(true)+orderPanel(true):active==='products'?productPanel(false):orderPanel(false);
}
function modalHeading(title) {
  return '<div class="modal-heading"><h2 id="dialog-title">'+esc(title)+'</h2><button class="iconbtn" data-close aria-label="Close window">'+icon('close')+'</button></div>';
}
function field(label,name,value,limit,full=false) {
  return `<label class="field${full?' full':''}">${label}<input name="${name}" maxlength="${limit}" value="${esc(value)}" ${name==='tag'?'':'required'}></label>`;
}
function openProduct(product) {
  resetPhoto();
  productBeingEdited=product;
  const p=product || {name:'',price:'',category:'Running',type:'',color:'',chip:'#dedbd5',tag:'',description:'',active:false,isNew:false,image:'/assets/velocity-r1.webp'};
  selectedImage=p.image;
  $('#dialog-body').innerHTML=modalHeading(product?'Edit product':'Add product')+`<form id="product-form"><div class="form-inner"><div class="photo-field"><img id="photo-preview" src="${esc(selectedImage)}" alt="Selected product photo"><div class="photo-tools"><button class="button secondary" type="button" data-photos aria-expanded="false" aria-controls="photo-library">Choose photo</button><label class="button secondary">${icon('upload')}Upload<input type="file" id="photo-file" accept="image/jpeg,image/png,image/webp" aria-label="Upload product photo"></label></div></div>
    <div class="photo-library" id="photo-library" hidden>${originals.map(([id,name])=>`<button type="button" data-photo="/assets/${id}.webp" aria-label="Use ${name} photo" aria-pressed="${selectedImage==='/assets/'+id+'.webp'}"><img src="/assets/${id}.webp" alt=""></button>`).join('')}</div>
    <div class="fields">${field('Product name','name',p.name,70,true)}<label class="field">Category<select name="category">${['Running','Training','Lifestyle'].map(c=>'<option '+(c===p.category?'selected':'')+'>'+c+'</option>').join('')}</select></label><label class="field">Price (USD)<input type="number" min=".01" max="10000" step=".01" name="price" value="${esc(p.price)}" required></label>
    ${field('Footwear type','type',p.type,70)}${field('Colorway','color',p.color,70)}${field('Product badge (optional)','tag',p.tag,25)}<label class="field">Color swatch<input type="color" name="chip" value="${esc(p.chip)}"></label><label class="field full">Description<textarea maxlength="600" name="description" required>${esc(p.description)}</textarea></label></div>
    <div class="checks"><label><input type="checkbox" name="active" ${p.active?'checked':''}>Visible in storefront</label><label><input type="checkbox" name="isNew" ${p.isNew?'checked':''}>New arrival</label></div><p id="form-error" role="alert" class="error" hidden></p></div>
    <div class="modal-actions"><button type="button" class="button secondary" data-close>Cancel</button><button class="button primary" type="submit">Save product</button></div></form>`;
  modal.showModal();modal.querySelector('[name=name]').focus();
}
function resetPhoto(){if(photoURL) URL.revokeObjectURL(photoURL);photoURL=null;photoBlob=null;}
function formError(message){const el=$('#form-error');if(el){el.hidden=!message;el.textContent=message;}}
let photoVersion=0,processingPhoto=false;
async function selectFile(file) {
  const job=++photoVersion;
  if(!file) return;
  const submit=modal.querySelector('[type=submit]');
  processingPhoto=true;submit.disabled=true;
  try {
    if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size>12*1024*1024) throw new Error('Choose a JPEG, PNG, or WebP under 12 MB.');
    const original=await createImageBitmap(file);
    const ratio=Math.min(1,1100/Math.max(original.width,original.height));
    const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(original.width*ratio));canvas.height=Math.max(1,Math.round(original.height*ratio));
    canvas.getContext('2d').drawImage(original,0,0,canvas.width,canvas.height);original.close();
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.84));
    if(!blob || blob.size>1024*1024)throw new Error('Please choose a smaller photo.');
    if(job!==photoVersion || !modal.open) return;
    resetPhoto();photoBlob=blob;photoURL=URL.createObjectURL(blob);$('#photo-preview').src=photoURL;formError('');
    modal.querySelectorAll('[data-photo]').forEach(b=>b.setAttribute('aria-pressed','false'));
  } catch(err){if(job===photoVersion)formError(err.message);}
  finally{if(job===photoVersion){processingPhoto=false;submit.disabled=false;}}
}
async function saveProduct(form) {
  if(saving||processingPhoto)return;
  const submit=form.querySelector('[type=submit]');
  const fields=new FormData(form);
  const p=productBeingEdited;const blob=photoBlob;
  saving=true;submit.disabled=true;submit.textContent='Saving…';
  try{
    if(blob)selectedImage=(await api('/api/admin/photos',{method:'POST',headers:{'Content-Type':blob.type},body:blob})).image;
    const product={...Object.fromEntries(fields),image:selectedImage,price:Number(fields.get('price')),active:fields.has('active'),isNew:fields.has('isNew'),revision:p?.revision};
    const saved=await api('/api/admin/products'+(p?'/'+p.id:''),jsonRequest(p?'PUT':'POST',product));
    const i=data.products.findIndex(item=>item.id===saved.id);
    if(i>=0)data.products[i]=saved;else data.products.push(saved);
    modal.close();render();notice('Product saved');
  }catch(err){formError(err.message);if(err.status===409)refresh().catch(()=>{});}
  finally{saving=false;submit.disabled=false;submit.textContent='Save product';}
}
function showOrder(id) {
  const o=[...ordersPage.orders,...data.orders].find(row=>row.id===id);
  if(!o) return;
  const status=o.status==='New'?'Reviewed':'New';
  $('#dialog-body').innerHTML=modalHeading('Order #'+id.slice(0,8).toUpperCase())+`<div class="order-body"><div class="info-line">${orderBadge(o.status)}<span class="muted">${date(o.created_at)} · Demo order</span></div>
  ${o.items.map(x=>`<div class="order-line"><div class="item"><img src="${esc(x.image)}" alt=""><div><strong>${esc(x.name)}</strong><small>${esc(x.color)} · US Men ${esc(x.size)} · Qty ${x.qty}</small></div></div><span>${usd(x.unitCents*x.qty)}</span></div>`).join('')}
  <div class="order-summary"><div><span>Subtotal</span><span>${usd(o.subtotal_cents)}</span></div><div><span>Standard shipping</span><span>${usd(o.shipping_cents)}</span></div><div><strong>Total</strong><strong>${usd(o.shipping_cents+o.subtotal_cents)}</strong></div></div><p class="error" id="form-error" hidden role="alert"></p></div>
  <div class="modal-actions"><button class="button secondary" data-close>Close</button><button class="button primary" data-status="${status}" data-id="${id}">Mark as ${status.toLowerCase()}</button></div>`;
  modal.showModal();
}
async function setStatus(button) {
  if(saving)return;saving=true;button.disabled=true;
  try{
    const {status,id}=button.dataset;
    await api('/api/admin/orders/'+id,jsonRequest('PATCH',{status}));
    const original=[...ordersPage.orders,...data.orders].find(o=>o.id===id);
    if(original && original.status!==status)data.summary.pending+=(status==='New'?1:-1);
    for(const item of [...data.orders,...ordersPage.orders])if(item.id===id)item.status=status;
    modal.close();render();notice('Order updated');
  }catch(err){formError(err.message);}finally{saving=false;button.disabled=false;}
}
async function goPage(n) {
  if(fetching)return;fetching=true;
  try{ordersPage=await api('/api/admin/orders?page='+n);render();}catch(err){notice(err.message);}finally{fetching=false;}
}
document.addEventListener('click',event=>{
  const b=event.target.closest('button');if(!b)return;
  const d=b.dataset;
  if('close' in d){if(!saving)modal.close();return;}
  if('add' in d && data)return openProduct();
  if(d.edit)return openProduct(data.products.find(p=>p.id===d.edit));
  if(d.order)return showOrder(d.order);
  if(d.status)return setStatus(b);
  if('page' in d)return goPage(Number(d.page));
  if('photos' in d){const lib=$('#photo-library');lib.hidden=!lib.hidden;b.setAttribute('aria-expanded',String(!lib.hidden));}
  if(d.photo){
    photoVersion++;processingPhoto=false;resetPhoto();selectedImage=d.photo;$('#photo-preview').src=selectedImage;
    modal.querySelector('[type=submit]').disabled=false;
    modal.querySelectorAll('[data-photo]').forEach(p=>p.setAttribute('aria-pressed',String(p===b)));formError('');
  }
  if(b.id==='menu-toggle')setMenu(!$('.workspace').classList.contains('nav-open'));
  if(b.id==='scrim')setMenu(false);
  if('retry' in d)load();
});
document.addEventListener('input',e=>{if(e.target.id==='product-search'){productQuery=e.target.value;$('#product-list').innerHTML=productTable(filteredProducts());}});
document.addEventListener('change',e=>{
  if(e.target.id==='visibility'){visibility=e.target.value;$('#product-list').innerHTML=productTable(filteredProducts());}
  if(e.target.id==='photo-file')selectFile(e.target.files[0]);
});
document.addEventListener('submit',e=>{if(e.target.id==='product-form'){e.preventDefault();saveProduct(e.target);}});
modal.addEventListener('cancel',e=>{if(saving)e.preventDefault();});
modal.addEventListener('close',()=>{photoVersion++;processingPhoto=false;resetPhoto();});
window.addEventListener('hashchange',route);
async function load() {
  try {await refresh();}
  catch(err){
    $('#load-status').hidden=false;$('#load-status').innerHTML=esc(err.message)+' <button class="small-link" data-retry>Retry</button>';
  }
}
route();load();

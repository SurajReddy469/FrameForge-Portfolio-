const products = window.strideStoreData?.products || [];
const categories = ['Running', 'Training', 'Lifestyle'];
const sections = { all: 'All Footwear', new: 'New Arrivals', running: 'Running', training: 'Training', lifestyle: 'Lifestyle' };
const sizes = ['5', '6', '7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11', '12', '13'];
const byId = new Map(products.map(product => [product.id, product]));
const $ = selector => document.querySelector(selector);
const panel = $('#panel');
const panelContent = $('#panel-content');
const icon = name => '<svg class="icon" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
const money = value => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:Number.isInteger(Math.round(value*100)/100) ? 0 : 2}).format(value);
const imagePath = product => product.image;
function esc(value) { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;', '"':'&quot;', "'":'&#39;'}[c])); }
let panelView = '';
let selectedProduct;
let selectedSize;
let activeSection = 'all';
let toastTimer;

function readList(key) {
  try {
    const value = JSON.parse(localStorage.getItem('stride.v1.' + key));
    return Array.isArray(value) ? value : [];
  } catch { return []; }
}
function save(key, value) {
  try { localStorage.setItem('stride.v1.' + key, JSON.stringify(value)); } catch { /* Shopping still works for this visit. */ }
}
const favorites = new Set(readList('favorites').filter(id => byId.has(id)));
let bag = readList('bag').filter(item => item && byId.has(item.id) && sizes.includes(item.size) && Number.isInteger(item.qty) && item.qty > 0 && item.qty <= 99);
function bagTotal() { return bag.reduce((sum, item) => sum + byId.get(item.id).price * item.qty, 0); }
function bagCount() { return bag.reduce((sum, item) => sum + item.qty, 0); }
function updateCounts() {
  for (const [selector, count] of [['#saved-count', favorites.size], ['#bag-count', bagCount()]]) {
    const badge = $(selector);
    badge.hidden = count === 0;
    badge.textContent = count > 99 ? '99+' : count;
  }
}
function commitBag() { save('bag', bag); updateCounts(); }
function notify(message) {
  const toast = $('#toast');
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add('on');
  toastTimer = setTimeout(() => toast.classList.remove('on'), 1800);
}
function favoriteButton(product, className) {
  const saved = favorites.has(product.id);
  return `<button class="${className}${saved ? ' is-saved' : ''}" data-save="${product.id}" aria-label="${saved ? 'Remove' : 'Save'} ${esc(product.name)} ${saved ? 'from' : 'to'} favorites" aria-pressed="${saved}">${icon('heart')}</button>`;
}
function toggleFavorite(id) {
  if (favorites.has(id)) favorites.delete(id);
  else favorites.add(id);
  save('favorites', [...favorites]);
  updateCounts();
  if (panel.open && panelView === 'favorites') renderFavorites();
  document.querySelectorAll('[data-save="' + id + '"]').forEach(button => {
    const saved = favorites.has(id);
    button.classList.toggle('is-saved', saved);
    button.setAttribute('aria-pressed', String(saved));
    button.setAttribute('aria-label', (saved ? 'Remove ' : 'Save ') + byId.get(id).name + (saved ? ' from' : ' to') + ' favorites');
  });
  if (!panel.open) notify(favorites.has(id) ? 'Saved to favorites' : 'Removed from favorites');
}
function productCard(product) {
  return `<article class="product-card">
    <button class="card-open" data-product="${product.id}" aria-label="View ${esc(product.name)}, ${esc(product.color)}, ${money(product.price)}">
      <span class="card-visual"><img src="${imagePath(product)}" alt="${esc(product.name)} in ${esc(product.color)}" width="768" height="512">
        ${product.tag ? `<span class="card-tag${product.isNew ? ' hot' : ''}">${esc(product.tag)}</span>` : ''}</span>
      <span class="card-meta"><span class="card-main"><span class="card-name">${esc(product.name)}</span><span class="card-price">${money(product.price)}</span></span>
      <span class="card-category">${esc(product.type)}</span><span class="card-color">${esc(product.color)}</span></span>
    </button>${favoriteButton(product, 'save-button')}
  </article>`;
}
function renderHome() {
  const heroProduct = byId.get('velocity-r1');
  const campaignButton = document.querySelector('.hero-button');
  const labelEl = document.querySelector('.campaign-label');
  if (heroProduct) {
    campaignButton.firstChild.textContent = 'Shop ' + heroProduct.name + ' ';
    if (labelEl) labelEl.lastChild.textContent = heroProduct.name.toUpperCase() + ' COLLECTION';
  } else {
    delete campaignButton.dataset.product;
    campaignButton.dataset.shopAll = '';
    campaignButton.firstChild.textContent = 'Shop footwear ';
    if (labelEl) labelEl.lastChild.textContent = 'STRIDE FOOTWEAR';
  }
  $('#featured-grid').innerHTML = products.length ? products.slice(0, 4).map(productCard).join('') : '<p class="note">The collection is being updated. Please check back soon.</p>';
  $('#collection-grid').innerHTML = categories.map(category => `<a class="collection-card" href="#shop/${category.toLowerCase()}"><img loading="lazy" width="724" height="724" src="assets/category-${category.toLowerCase()}.webp" alt=""><span class="collection-caption">${category}<span class="round">${icon('arrow')}</span></span></a>`).join('');
}
function renderCatalog() {
  let filtered = products.filter(product => activeSection === 'all' || (activeSection === 'new' ? product.isNew : product.category.toLowerCase() === activeSection));
  switch ($('#sort').value) {
    case 'ascending': filtered.sort((a, b) => a.price - b.price); break;
    case 'descending': filtered.sort((a, b) => b.price - a.price); break;
    case 'name': filtered.sort((a, b) => a.name.localeCompare(b.name)); break;
  }
  $('#catalog-title').textContent = sections[activeSection];
  $('#catalog-count').textContent = filtered.length + (filtered.length === 1 ? ' style' : ' styles');
  $('#catalog-grid').innerHTML = filtered.length ? filtered.map(productCard).join('') : '<p class="note">No styles are currently available in this collection.</p>';
  $('#filters').innerHTML = Object.entries(sections).map(([key, label]) => `<a href="#shop/${key}" ${activeSection === key ? 'aria-current="page"' : ''}>${key === 'all' ? 'All' : label}</a>`).join('');
}
function route(scroll = true) {
  if (panel.open) panel.close();
  const hash = location.hash.slice(1);
  const key = hash.split('/')[1];
  const isCatalog = hash.startsWith('shop/') && Object.hasOwn(sections, key);
  $('#home-view').hidden = isCatalog;
  $('#catalog-view').hidden = !isCatalog;
  if (isCatalog) { activeSection = key; renderCatalog(); }
  document.querySelectorAll('.main-nav a').forEach(a => {
    if (a.hash === location.hash) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  document.title = isCatalog ? sections[key] + ' | STRIDE Athletics' : 'STRIDE Athletics | Performance Footwear';
  if (scroll && hash !== 'main') window.scrollTo(0, 0);
}
function closeButton() {
  return `<button class="close" data-close aria-label="Close window">${icon('close')}</button>`;
}
function heading(title) {
  return `<div class="panel-head"><h2 id="panel-title">${title}</h2>${closeButton()}</div>`;
}
function showPanel(view, type, html, focusSelector) {
  const switching = panel.open && view !== panelView;
  panelView = view;
  panel.className = type;
  panelContent.innerHTML = html;
  panel.scrollTop = 0;
  if (!panel.open) panel.showModal();
  if (focusSelector) panel.querySelector(focusSelector)?.focus({ preventScroll: true });
  else if (switching) panel.querySelector('[data-close]')?.focus({ preventScroll: true });
}
function sizeGuide() {
  const lengths = ['23', '24', '25', '25.5', '26', '26.5', '27', '27.5', '28', '28.5', '29', '30', '31'];
  return `<p>Measure from heel to longest toe. Use the larger foot to find your STRIDE size.</p><table class="size-table"><thead><tr><th>US Men</th><th>US Women</th><th>Foot length (cm)</th></tr></thead><tbody>${sizes.map((size, index) => `<tr><td>${size}</td><td>${Number(size) + 1.5}</td><td>${lengths[index]}</td></tr>`).join('')}</tbody></table>`;
}
function openProduct(id) {
  const product = byId.get(id);
  if (!product) return;
  selectedProduct = product;
  selectedSize = '';
  showPanel('product', 'product-dialog', `<div class="product-layout">
    ${closeButton()}<div class="pd-visual"><img src="${imagePath(product)}" alt="${esc(product.name)} in ${esc(product.color)}"></div>
    <div class="pd-copy"><p class="pd-kicker">${esc(product.type)}</p><h2 id="panel-title">${esc(product.name)}</h2><p class="pd-price">${money(product.price)}</p>
    <p class="pd-description">${esc(product.description)}</p><p class="pd-color"><span class="color-chip" style="background:${product.chip}"></span>${esc(product.color)}</p>
    <div class="size-label"><span>Select size (US Men)</span><button class="underlink" data-guide aria-expanded="false" aria-controls="inline-guide">Size guide</button></div>
    <div id="inline-guide" class="inline-guide" hidden>${sizeGuide()}</div>
    <div class="size-options" role="group" aria-label="Available sizes">${sizes.map(size => `<button data-size="${size}" aria-pressed="false">${size}</button>`).join('')}</div>
    <p id="size-error" class="error" role="alert" hidden>Select a size to add this pair to your bag.</p>
    <div class="pd-actions"><button class="button dark-button" data-add>Add to bag ${icon('bag')}</button>${favoriteButton(product, 'pd-heart')}</div></div></div>`);
}
function addToBag() {
  if (!selectedSize) {
    $('#size-error').hidden = false;
    panel.querySelector('[data-size]').focus();
    return;
  }
  const item = bag.find(item => item.id === selectedProduct.id && item.size === selectedSize);
  if (item) item.qty = Math.min(item.qty + 1, 99);
  else bag.push({ id: selectedProduct.id, size: selectedSize, qty: 1 });
  commitBag();
  renderBag();
}
function compactItem(product, removable = false) {
  return `<div class="compact-item"><button data-product="${product.id}"><img class="thumb" src="${imagePath(product)}" alt=""><span class="item-data"><strong>${esc(product.name)}</strong><span>${esc(product.type)}</span></span></button><span class="compact-price">${money(product.price)}</span>${removable ? favoriteButton(product, 'pd-heart') : ''}</div>`;
}
function renderSearchResults() {
  const query = $('#search-field').value.trim().toLowerCase();
  const matches = products.filter(product => [product.name, product.category, product.type, product.color, product.tag].join(' ').toLowerCase().includes(query));
  $('#result-label').textContent = query ? matches.length + (matches.length === 1 ? ' result' : ' results') : 'Explore footwear';
  $('#search-list').innerHTML = matches.length ? matches.map(product => compactItem(product)).join('') : '<p class="note">Try a shoe name, activity, or color.</p>';
}
function renderSearch() {
  showPanel('search', 'search-dialog', heading('Search STRIDE') + `<label class="search-input">${icon('search')}<input id="search-field" type="search" placeholder="Search shoes, activities, or colors" aria-label="Search shoes, activities, or colors" autocomplete="off"></label><p class="results-label" id="result-label" aria-live="polite"></p><div class="search-list" id="search-list"></div>`, '#search-field');
  renderSearchResults();
}
function emptyState(symbol, title, copy) {
  return `<div class="empty">${icon(symbol)}<h3>${title}</h3><p>${copy}</p><a class="button dark-button" href="#shop/all" data-navigate>Explore footwear ${icon('arrow')}</a></div>`;
}
function renderFavorites() {
  const html = favorites.size ? '<div class="sheet-list">' + [...favorites].map(id => compactItem(byId.get(id), true)).join('') + '</div>' : emptyState('heart', 'Save your rotation', 'Tap the heart on any pair to find it here.');
  showPanel('favorites', 'sheet', heading('Favorites') + html);
}
function bagRow(item, index, review) {
  const product = byId.get(item.id);
  return `<div class="bag-item"><img class="thumb" src="${imagePath(product)}" alt="${esc(product.name)}"><div class="item-data"><strong class="bag-name">${esc(product.name)}</strong><span>${esc(product.color)} · US Men ${item.size}</span>
    ${review ? `<span>Quantity ${item.qty}</span>` : `<div class="qty"><button data-quantity="-1" data-row="${index}" aria-label="Decrease quantity of ${esc(product.name)}">${icon('minus')}</button><span>${item.qty}</span><button data-quantity="1" data-row="${index}" aria-label="Increase quantity of ${esc(product.name)}" ${item.qty >= 99 ? 'disabled' : ''}>${icon('plus')}</button></div>`}</div>
    <span class="compact-price">${money(product.price * item.qty)}</span></div>`;
}
function renderBag(review = false) {
  const subtotal = bagTotal();
  const shipping = subtotal >= 150 ? 0 : 8;
  const rows = bag.map((item, index) => bagRow(item, index, review)).join('');
  const html = bag.length ? `<div class="sheet-list">${rows}</div><div class="bag-summary">
    <div class="summary-row"><span>Subtotal</span><span>${money(subtotal)}</span></div>
    <div class="summary-row"><span>Standard shipping</span><span>${shipping ? money(shipping) : 'Free'}</span></div>
    <div class="summary-row total"><span>Total</span><span>${money(subtotal + shipping)}</span></div>
    ${review ? '<p class="note">This is a demo order. No payment or shipping details are collected.</p>' : ''}
    <button class="button dark-button full" ${review ? 'data-place' : 'data-review'}>${review ? 'Place demo order' : 'Review order'} ${icon('arrow')}</button>
    ${review ? '<button class="underlink full" data-open="bag">Return to bag</button>' : ''}</div>` : emptyState('bag', 'Your bag is empty', 'Find a pair and select your size to get started.');
  showPanel(review ? 'review' : 'bag', 'sheet', heading(review ? 'Review your order' : 'Shopping bag (' + bagCount() + ')') + html);
}
let placingOrder = false;
let pendingOrder;
async function completeOrder() {
  if (panelView !== 'review' || !bag.length || placingOrder) return;
  placingOrder = true;
  const button = panel.querySelector('[data-place]');
  button.disabled = true;
  button.textContent = 'Placing order…';
  const items = bag.map(line => ({...line,unitCents:Math.round(byId.get(line.id).price * 100)}));
  const signature = JSON.stringify(items);
  try {
    if (!pendingOrder) {
      try { pendingOrder = JSON.parse(localStorage.getItem('stride.checkout')); } catch {}
    }
    if (pendingOrder?.signature !== signature) {
      pendingOrder = {signature,key:crypto.randomUUID()};
      try { localStorage.setItem('stride.checkout', JSON.stringify(pendingOrder)); } catch {}
    }
    const res = await fetch('/api/orders', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items,key:pendingOrder.key})});
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || 'Could not place the order.');
    for (const item of items) {
      const line = bag.find(row=>row.id===item.id && row.size===item.size);
      if (line) line.qty -= item.qty;
    }
    bag = bag.filter(line=>line.qty>0);
    commitBag();
    pendingOrder = null;
    try { localStorage.removeItem('stride.checkout'); } catch {}
    showPanel('complete','sheet',heading('Order complete') + emptyState('check','Demo order placed','Order #' + result.id.slice(0,8).toUpperCase() + ' has been recorded. No payment was taken.'));
  } catch (error) {
    if (panelView === 'review' && panel.open) {
      let feedback = panel.querySelector('.checkout-error');
      if (!feedback) {
        feedback = document.createElement('p');
        feedback.className = 'error checkout-error';
        feedback.setAttribute('role','alert');
        button.before(feedback);
      }
      feedback.textContent = error.message || 'Please try again.';
      button.disabled = false;
      button.textContent = 'Place demo order';
    }
  } finally { placingOrder = false; }
}
function renderMenu() {
  const entries = [['all', 'All Footwear'], ['new', 'New Arrivals'], ...categories.map(name => [name.toLowerCase(), name])];
  showPanel('menu', 'sheet', heading('Shop STRIDE') + '<nav class="menu-list">' + entries.map(([key, name]) => `<a href="#shop/${key}" data-navigate>${name}${icon('arrow')}</a>`).join('') + '</nav>');
}
function renderInfo(topic) {
  const details = {
    shipping: ['Shipping & returns', '<h3>Shipping</h3><p>Standard shipping is $8, or free on orders of $150 or more. The bag shows your shipping cost before checkout.</p><h3>Demo orders & returns</h3><p>STRIDE is a concept store. Checkout previews the order experience, so demo orders do not require payment, delivery, or a return.</p>'],
    size: ['Footwear size guide', sizeGuide()],
    about: ['About STRIDE', '<p>STRIDE Athletics is an independent footwear store concept built around three activities: running, training, and everyday wear.</p><h3>The collection</h3><p>Explore four original designs, select a size, and save your favorite pairs. The shopping bag and favorites stay on this device.</p>']
  };
  const [title, body] = details[topic];
  showPanel('info', 'info-dialog', heading(title) + '<div class="info-copy">' + body + '</div>');
}
document.addEventListener('click', event => {
  const button = event.target.closest('button, a');
  if (!button) return;
  const data = button.dataset;
  if ('shopAll' in data) { location.hash = 'shop/all'; return; }
  if (data.product) return openProduct(data.product);
  if (data.save) return toggleFavorite(data.save);
  if (data.info) return renderInfo(data.info);
  if (data.open) {
    const actions = { search: renderSearch, favorites: renderFavorites, bag: () => renderBag(), menu: renderMenu };
    return actions[data.open]();
  }
  if ('close' in data || 'navigate' in data) return panel.close();
  if ('guide' in data) {
    const guide = $('#inline-guide');
    guide.hidden = !guide.hidden;
    button.setAttribute('aria-expanded', String(!guide.hidden));
    return;
  }
  if (data.size) {
    selectedSize = data.size;
    panel.querySelectorAll('[data-size]').forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
    $('#size-error').hidden = true;
    return;
  }
  if ('add' in data) return addToBag();
  if ('quantity' in data) {
    const index = Number(data.row);
    bag[index].qty = Math.min(99, bag[index].qty + Number(data.quantity));
    if (bag[index].qty <= 0) bag.splice(index, 1);
    commitBag();
    renderBag();
    (panel.querySelector('[data-row="' + index + '"][data-quantity="' + data.quantity + '"]') || panel.querySelector('[data-close]')).focus();
    return;
  }
  if ('review' in data) return renderBag(true);
  if ('place' in data) return completeOrder();
});
panel.addEventListener('click', event => {
  if (event.target !== panel) return;
  const bounds = panel.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) panel.close();
});
document.addEventListener('input', event => { if (event.target.id === 'search-field') renderSearchResults(); });
$('#sort').addEventListener('change', renderCatalog);
window.addEventListener('hashchange', () => route());
$('#admin-link').hidden = !window.strideStoreData?.owner;
renderHome();
updateCounts();
route(false);

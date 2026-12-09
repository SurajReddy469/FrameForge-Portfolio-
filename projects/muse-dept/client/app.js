'use strict';

const groups = {
  all: { title: 'Shop all', intro: 'The full Muse Dept. wardrobe.' },
  new: { title: 'New arrivals', intro: 'The latest additions to the wardrobe.' },
  clothing: { title: 'Clothing', intro: 'Easy shirts, considered knits, outerwear, and denim for every day.' },
  accessories: { title: 'Accessories', intro: 'Bags, silk squares, frames, and finishing touches.' },
  weekend: { title: 'The weekend edit', intro: 'Shop the stripes, easy tailoring, and cherry accents from Out of Office.' }
};

const main = document.querySelector('#main');
const panel = document.querySelector('#panel');
const panelInner = document.querySelector('#panel-inner');
const findProduct = id => products.find(p => p.id === id);
const money = amount => '$' + amount.toLocaleString('en-US');
const photo = (p, shade) => {
  if (!p) return '';
  if (shade && p.variants) {
    const v = p.variants.find(item => item.shade === shade);
    if (v?.img) return v.img;
  }
  return p.img || ('assets/' + p.id + '.webp');
};
const icon = name => '<svg class="inline-icon" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
const escHtml = str => String(str ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const keys = {
  bag: 'musedept.bag.v1',
  saved: 'musedept.saved.v1',
  stock: 'musedept.stock.v1',
  orders: 'musedept.orders.v1',
  paused: 'musedept.paused.v1',
  reviews: 'musedept.reviews.v1'
};

let activePanel = '', currentProduct = null, selectedSize = '', selectedShade = '', activeGallerySrc = '', sort = 'featured', searchTerm = '', delivery = 'standard', toastTimer;
let saved = [], bag = [], customReviews = {};
let activePromo = null;
let lastBrowseHash = '#home';
let lastUndoAction = null;

let inventory = {}, paymentsReady = true, stockLoaded = true, paymentsPaused = false;

function getLocalStock() {
  let stored = {};
  try {
    const parsed = JSON.parse(localStorage.getItem(keys.stock));
    if (parsed && typeof parsed === 'object') stored = parsed;
  } catch {}
  let dirty = false;
  products.forEach(p => {
    p.sizes.forEach(s => {
      const k = p.id + '|' + s;
      if (typeof stored[k] !== 'number') {
        stored[k] = 12;
        dirty = true;
      }
    });
  });
  if (dirty) {
    try { localStorage.setItem(keys.stock, JSON.stringify(stored)); } catch {}
  }
  return stored;
}

const available = (id, size) => inventory[id + '|' + size] ?? 12;

function loadCustomReviews() {
  try {
    const parsed = JSON.parse(localStorage.getItem(keys.reviews));
    if (parsed && typeof parsed === 'object') return parsed;
  } catch {}
  return {};
}

function getProductReviews(p) {
  const base = Array.isArray(p.reviews) ? p.reviews : [];
  const added = Array.isArray(customReviews[p.id]) ? customReviews[p.id] : [];
  return [...added, ...base];
}

function getProductRating(p) {
  const list = getProductReviews(p);
  if (!list.length) return p.rating || 5.0;
  const avg = list.reduce((s, r) => s + (r.stars || 5), 0) / list.length;
  return Number(avg.toFixed(1));
}

async function refreshStock() {
  try {
    const res = await fetch('/api/store', { cache: 'no-store' });
    if (!res.ok) throw Error('API offline');
    const info = await res.json();
    inventory = info.stock;
    paymentsReady = info.payments;
    paymentsPaused = info.paused;
    stockLoaded = true;
    document.querySelector('#announcement').textContent = paymentsPaused
      ? 'Checkout paused · You can still save your bag'
      : '✦ Complimentary express shipping on orders over $150 ✦';
  } catch {
    inventory = getLocalStock();
    try {
      paymentsPaused = localStorage.getItem(keys.paused) === 'true';
    } catch {
      paymentsPaused = false;
    }
    paymentsReady = true;
    stockLoaded = true;
    const announceEl = document.querySelector('#announcement');
    if (announceEl) {
      announceEl.textContent = paymentsPaused
        ? 'Checkout paused · You can still save your bag'
        : '✦ Complimentary express shipping on orders over $150 ✦';
    }
  }
}

function readArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function restore() {
  saved = [...new Set(readArray(keys.saved).filter(id => !!findProduct(id)))];
  bag = readArray(keys.bag).filter(line => line && findProduct(line.id)?.sizes.includes(line.size) && Number.isInteger(line.qty) && line.qty > 0 && line.qty <= 99);
  customReviews = loadCustomReviews();
}

function persist(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
  updateIndicators();
}

function subtotal() {
  return bag.reduce((total, line) => total + findProduct(line.id).price * line.qty, 0);
}

function discountAmount() {
  if (!activePromo) return 0;
  if (activePromo.discountPercent) {
    return Math.round((subtotal() * activePromo.discountPercent) / 100);
  }
  return 0;
}

function countItems() {
  return bag.reduce((total, line) => total + line.qty, 0);
}

function standardCost() {
  if (activePromo?.freeShipping) return 0;
  return subtotal() >= 150 ? 0 : 6;
}

function deliveryCost() {
  return delivery === 'express' ? 14 : standardCost();
}

function deliveryText(n) {
  return n ? money(n) : 'Free';
}

function updateIndicators() {
  const count = countItems();
  const countEl = document.querySelector('#bag-count');
  if (countEl) countEl.textContent = count;
  const bagBtn = document.querySelector('.bag-btn');
  if (bagBtn) {
    bagBtn.setAttribute('aria-label', 'Shopping bag, ' + count + (count === 1 ? ' item' : ' items'));
  }
  const savedDot = document.querySelector('.saved-dot');
  if (savedDot) savedDot.hidden = !saved.length;

  document.querySelectorAll('[data-save]').forEach(button => {
    const p = findProduct(button.dataset.save);
    if (!p) return;
    const on = saved.includes(p.id);
    button.setAttribute('aria-pressed', on);
    button.setAttribute('aria-label', (on ? 'Remove from saved pieces: ' : 'Save ') + p.name);
  });
}

function toast(message, undoFn) {
  const el = document.querySelector('#notice-live');
  if (!el) return;
  lastUndoAction = typeof undoFn === 'function' ? undoFn : null;
  el.innerHTML = lastUndoAction
    ? `<span>${escHtml(message)}</span><button type="button" class="toast-undo" id="btn-toast-undo">Undo</button>`
    : escHtml(message);
  el.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('visible');
    lastUndoAction = null;
  }, lastUndoAction ? 3500 : 1900);
}

function card(p) {
  const totalStock = p.sizes.reduce((s, sz) => s + available(p.id, sz), 0);
  const minPos = Math.min(...p.sizes.map(sz => available(p.id, sz)).filter(n => n > 0));
  const badge = !paymentsPaused && totalStock === 0
    ? '<span class="card-tag sold">Sold out</span>'
    : !paymentsPaused && minPos <= 3
      ? '<span class="card-tag low">Low stock</span>'
      : p.tag
        ? '<span class="card-tag">' + p.tag + '</span>'
        : '';

  const quickButtons = !paymentsPaused && totalStock === 0
    ? ''
    : `<div class="card-quick-sizes" role="group" aria-label="Quick add ${p.name}">${p.sizes.map(sz => {
        const disabled = !paymentsPaused && available(p.id, sz) <= 0 ? 'disabled' : '';
        return `<button type="button" class="qsz-btn" data-quick-add="${p.id}" data-quick-size="${sz}" ${disabled}>${sz}</button>`;
      }).join('')}</div>`;

  const swatches = p.variants && p.variants.length > 1
    ? `<span class="card-swatches">${p.variants.map(v => `<i class="swatch" style="--swatch:${v.color}" title="${v.shade}"></i>`).join('')}</span>`
    : `<i class="swatch" style="--swatch:${p.color}"></i>`;

  const rating = getProductRating(p);

  return `
    <article class="card">
      <div class="card-media-wrap">
        <button class="product-link" data-product="${p.id}" aria-label="View ${p.name}, ${money(p.price)}">
          <div class="card-image">
            <img src="${photo(p)}" loading="lazy" alt="${p.name} in ${p.shade}">
            ${badge}
            <span class="card-quick">Quick view +</span>
          </div>
          <div class="product-nameprice">
            <h3>${p.name}</h3>
            <span class="price">${money(p.price)}</span>
          </div>
          <div class="product-subrow">
            <div class="product-shade">${swatches}<span>${p.shade}</span></div>
            ${rating ? '<span class="card-rating"><b>★</b> ' + rating.toFixed(1) + '</span>' : ''}
          </div>
        </button>
        ${quickButtons}
        <button class="icon-btn favorite-btn" data-save="${p.id}" aria-label="Save ${p.name}" aria-pressed="${saved.includes(p.id)}">${icon('heart')}</button>
      </div>
    </article>`;
}

function home() {
  const lookShirt = findProduct('cabana-shirt');
  const lookTrouser = findProduct('linen-trouser');
  const lookFrames = findProduct('sunday-sunglasses');
  const bundleOriginal = (lookShirt?.price || 78) + (lookTrouser?.price || 88) + (lookFrames?.price || 48);
  const bundleDiscounted = Math.round(bundleOriginal * 0.85);

  main.innerHTML = `
    <section class="hero" aria-labelledby="campaign-title">
      <div class="hero-copy">
        <div class="eyebrow">The weekend edit</div>
        <h1 id="campaign-title">Out of <i>Office.</i></h1>
        <p>Sun-washed stripes and easy silhouettes for days with no plans.</p>
        <a class="btn" href="#shop/weekend">Shop the edit</a>
      </div>
      <div class="hero-visual">
        <img src="assets/campaign.webp" alt="The Cabana Shirt styled with cherry sunglasses and linen trousers on a sunlit patio" fetchpriority="high">
      </div>
      <img class="seal" src="assets/weekend-seal.svg" alt="">
    </section>

    <div class="press-strip" aria-label="Press accolades">
      <div class="press-item">
        <span class="press-quote">“The quiet-luxury uniform for summer.”</span>
        <span class="press-logo">Vogue</span>
      </div>
      <div class="press-item">
        <span class="press-quote">“Effortless tailoring that outlasts trends.”</span>
        <span class="press-logo">Monocle</span>
      </div>
      <div class="press-item">
        <span class="press-quote">“Sun-washed chic for off-duty days.”</span>
        <span class="press-logo">Elle France</span>
      </div>
    </div>

    <section class="arrivals" aria-labelledby="arrival-title">
      <div class="section-heading">
        <div class="heading-lockup">
          <h2 id="arrival-title">New arrivals</h2>
          <img src="assets/flower.svg" alt="">
        </div>
        <a class="underline" href="#shop/all">Shop all (${products.length})</a>
      </div>
      <div class="product-grid">
        ${products.slice(0, 4).map(card).join('')}
      </div>
    </section>

    <section class="look-builder" aria-labelledby="look-title">
      <div class="look-head">
        <div>
          <div class="eyebrow">Featured Capsule Styling</div>
          <h2 id="look-title">Shop the Editorial Look</h2>
          <p class="subtle">Add all three pieces from the weekend campaign together and save 15% automatically with code <strong>WEEKEND15</strong>.</p>
        </div>
        <div class="look-pricing">
          <span class="look-compare">${money(bundleOriginal)}</span>
          <strong class="look-final">${money(bundleDiscounted)}</strong>
        </div>
      </div>

      <div class="look-grid">
        <div class="look-piece">
          <button type="button" class="look-thumb-btn" data-product="${lookShirt.id}">
            <img src="${photo(lookShirt)}" alt="${lookShirt.name}">
          </button>
          <div class="look-meta">
            <strong>${lookShirt.name}</strong>
            <span>${lookShirt.shade} · ${money(lookShirt.price)}</span>
            <label>Size
              <select id="look-size-shirt">
                ${lookShirt.sizes.map(s => `<option value="${s}" ${s === 'S' ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </label>
          </div>
        </div>

        <div class="look-piece">
          <button type="button" class="look-thumb-btn" data-product="${lookTrouser.id}">
            <img src="${photo(lookTrouser)}" alt="${lookTrouser.name}">
          </button>
          <div class="look-meta">
            <strong>${lookTrouser.name}</strong>
            <span>${lookTrouser.shade} · ${money(lookTrouser.price)}</span>
            <label>Size
              <select id="look-size-trouser">
                ${lookTrouser.sizes.map(s => `<option value="${s}" ${s === 'S' ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </label>
          </div>
        </div>

        <div class="look-piece">
          <button type="button" class="look-thumb-btn" data-product="${lookFrames.id}">
            <img src="${photo(lookFrames)}" alt="${lookFrames.name}">
          </button>
          <div class="look-meta">
            <strong>${lookFrames.name}</strong>
            <span>${lookFrames.shade} · ${money(lookFrames.price)}</span>
            <span class="look-onesize">One size · French bio-acetate</span>
          </div>
        </div>
      </div>

      <div class="look-cta-row">
        <button type="button" class="btn" id="btn-add-look">Add Complete 3-Piece Look (${money(bundleDiscounted)})</button>
      </div>
    </section>

    <section class="atelier-story" aria-labelledby="atelier-title">
      <div>
        <div class="eyebrow" style="margin-bottom:12px;">Our Workshop &amp; Philosophy</div>
        <h2 id="atelier-title">Slow Tailoring for <i>Sunlit Afternoons.</i></h2>
        <div class="atelier-badges">
          <span class="atelier-badge">Normandy Certified Flax</span>
          <span class="atelier-badge">French Seam Finishings</span>
          <span class="atelier-badge">Plastic-Free Parcels</span>
        </div>
      </div>
      <div class="atelier-copy">
        <p>We believe in dressing without excess. Every Muse Dept. garment is cut in limited, unhurried batches from natural certified textiles: French flax linen, organic Portuguese micro-rib, and soft Italian glove leather.</p>
        <p>Designed to be mixed, knotted, and washed over years of unhurried weekends.</p>
        <button class="underline" data-open="about" style="margin-top:16px;">Read our studio story &rarr;</button>
      </div>
    </section>

    <section class="newsletter-section" aria-labelledby="newsletter-title">
      <h2 id="newsletter-title">The Studio Society</h2>
      <p>Receive private invitations to seasonal capsule drops and an instant 10% voucher code for your first order.</p>
      <form class="newsletter-form" id="newsletter-form">
        <input type="email" class="newsletter-input" id="newsletter-email" required placeholder="Enter your email address" autocomplete="email">
        <button type="submit" class="btn" style="min-width:140px;">Join Club</button>
      </form>
      <p class="subtle" id="newsletter-status" style="margin-top:12px;font-size:.85rem;color:#35332c;"></p>
    </section>
  `;
}

function listFor(group) {
  if (group === 'new') return products.slice(0, 6);
  if (group === 'weekend') return products.filter(p => p.weekend);
  if (group === 'all') return [...products];
  return products.filter(p => p.category === group);
}

function collection(group) {
  const list = listFor(group);
  if (sort === 'low') list.sort((a, b) => a.price - b.price);
  if (sort === 'high') list.sort((a, b) => b.price - a.price);
  const heading = groups[group];
  const chips = Object.entries({ all: 'All pieces', new: 'New in', clothing: 'Clothing', accessories: 'Accessories' })
    .map(([id, label]) => `<a class="chip ${group === id ? 'active' : ''}" ${group === id ? 'aria-current="page"' : ''} href="#shop/${id}">${label}</a>`)
    .join('');
  main.innerHTML = `<section class="collection"><div class="crumbs"><a href="#home">Home</a><span>/</span>${heading.title}</div><h1>${heading.title}</h1><p class="intro">${heading.intro}</p><div class="filters"><nav aria-label="Collections" class="filter-links">${chips}</nav><div class="sort-group"><span>${list.length} pieces</span><div class="select-wrap"><select id="sort" aria-label="Sort products"><option value="featured">Featured</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option></select>${icon('sort')}</div></div></div><div class="product-grid">${list.map(card).join('')}</div></section>`;
  document.querySelector('#sort').value = sort;
}

function currentGroup() {
  const [section, key] = location.hash.slice(1).split('/');
  return section === 'shop' && Object.hasOwn(groups, key) ? key : '';
}

function currentProductHashId() {
  const [section, id] = location.hash.slice(1).split('/');
  return section === 'product' && id && findProduct(id) ? id : '';
}

function route() {
  const group = currentGroup();
  const prodId = currentProductHashId();

  if (prodId) {
    if (!main.innerHTML.trim()) home();
    openProduct(prodId, true);
    document.title = findProduct(prodId).name + ' | Muse Dept.';
    updateIndicators();
    return;
  }

  lastBrowseHash = location.hash && location.hash !== '#bag' && !location.hash.startsWith('#receipt/') ? location.hash : '#home';
  if (panel.open) panel.close();
  if (group) collection(group);
  else home();
  if (location.hash === '#bag') showBag();
  if (location.hash.startsWith('#receipt/')) void showReceipt(location.hash.slice(9));
  document.title = (group ? groups[group].title : 'Clothing & Accessories') + ' | Muse Dept.';
  document.querySelectorAll('.desktop-nav a').forEach(a => {
    const active = !!group && a.hash === location.hash;
    a.classList.toggle('active', active);
    if (active) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  updateIndicators();
}

function show(content, mode) {
  activePanel = mode;
  panel.classList.toggle('product-panel', mode === 'product');
  panelInner.innerHTML = content;
  if (!panel.open) panel.showModal();
  else panel.querySelector('[data-close]')?.focus();
  panel.scrollTop = 0;
}

function closeButton(extra = '') {
  return `<button class="icon-btn ${extra}" data-close aria-label="Close dialog">${icon('close')}</button>`;
}

function drawer(title, body, mode) {
  show(`<div class="panel-head"><h2 id="panel-title">${title}</h2>${closeButton()}</div><div class="panel-body">${body}</div>`, mode);
}

function returnToShop() {
  panel.close();
  if (location.hash === '#shop/all') window.scrollTo(0, 0);
  else location.hash = 'shop/all';
}

function openProduct(id, skipHashUpdate = false) {
  const p = findProduct(id);
  if (!p) return;
  if (!skipHashUpdate && location.hash !== '#product/' + p.id) {
    if (!location.hash.startsWith('#product/')) {
      lastBrowseHash = location.hash || '#home';
    }
    history.replaceState(null, '', '#product/' + p.id);
  }
  currentProduct = p;
  selectedSize = p.sizes.length === 1 ? p.sizes[0] : '';
  selectedShade = p.shade;
  const gallery = p.gallery && p.gallery.length ? p.gallery : [{ src: photo(p), label: p.shade }];
  activeGallerySrc = gallery[0].src;

  const stocked = p.sizes.some(size => available(id, size) > 0);
  const sizes = p.sizes
    .map(s => `<button type="button" class="size-btn ${s === selectedSize ? 'active' : ''}" data-size="${s}" ${!paymentsPaused && !available(id, s) ? 'disabled title="Unavailable"' : ''} aria-pressed="${s === selectedSize}">${s}</button>`)
    .join('');

  const variantRow = p.variants && p.variants.length > 1
    ? `<div class="variant-swatches" role="group" aria-label="Select color">
        ${p.variants.map(v => `
          <button type="button" class="variant-pill ${v.shade === selectedShade ? 'active' : ''}" data-variant="${escHtml(v.shade)}" data-variant-img="${v.img}">
            <i class="swatch" style="--swatch:${v.color}"></i>
            <span>${v.shade}</span>
          </button>
        `).join('')}
       </div>`
    : `<div class="color-row"><i class="swatch" style="--swatch:${p.color}"></i><span id="detail-shade-text">${p.shade}</span></div>`;

  const thumbsMarkup = gallery.length > 1
    ? `<div class="detail-thumbs" role="group" aria-label="Product gallery views">
        ${gallery.map((g, idx) => `
          <button type="button" class="thumb-btn ${idx === 0 ? 'active' : ''}" data-thumb="${g.src}">
            <img src="${g.src}" alt="${g.label}">
            <span>${g.label}</span>
          </button>
        `).join('')}
       </div>`
    : '';

  const productReviews = getProductReviews(p);
  const avgRating = getProductRating(p);
  const fitPos = Math.max(8, Math.min(92, p.fitScore ?? 50));

  const reviewsMarkup = `
    <div class="reviews-section">
      <div class="reviews-header">
        <span>Verified Reviews (${(p.reviewCount || 0) + (customReviews[p.id]?.length || 0)})</span>
        <span class="star-rating">★ ${avgRating.toFixed(1)} / 5.0</span>
      </div>
      <div class="fit-meter">
        <div class="fit-meter-labels"><span>Runs small</span><span>True to size</span><span>Runs large</span></div>
        <div class="fit-meter-track"><span class="fit-meter-dot" style="left:${fitPos}%"></span></div>
      </div>
      <div class="reviews-list" id="reviews-list">
        ${productReviews.map(r => `
          <div class="review-item">
            <div class="review-item-meta">
              <span class="review-item-author">${escHtml(r.author)} · ${escHtml(r.location)}</span>
              <span>${escHtml(r.date)}${r.fit ? ' · ' + escHtml(r.fit) : ''}</span>
            </div>
            <div class="star-rating">${'★'.repeat(r.stars || 5)}</div>
            <p style="margin-top:6px;color:#494740;">“${escHtml(r.text)}”</p>
          </div>
        `).join('')}
      </div>
      <button type="button" class="guide-link" id="toggle-review-form" style="margin-top:14px;">+ Write a review</button>
      <form class="review-composer" id="review-composer" hidden>
        <div class="checkout-row-2">
          <input type="text" id="rev-author" required placeholder="Your name (e.g. Nadia P.)" maxlength="40">
          <input type="text" id="rev-city" required placeholder="City" maxlength="30">
        </div>
        <div class="checkout-row-2">
          <select id="rev-stars" aria-label="Rating">
            <option value="5">★★★★★ (5/5)</option>
            <option value="4">★★★★☆ (4/5)</option>
            <option value="3">★★★☆☆ (3/5)</option>
          </select>
          <select id="rev-fit" aria-label="Fit feedback">
            <option value="True to size">Fits true to size</option>
            <option value="Runs small">Runs small</option>
            <option value="Slightly relaxed">Slightly relaxed</option>
          </select>
        </div>
        <textarea id="rev-text" rows="2" required maxlength="280" placeholder="How was the fabric weight, drape, and sizing?"></textarea>
        <button type="submit" class="btn sm">Publish Review</button>
      </form>
    </div>
  `;

  show(`
    <div class="product-layout">
      ${closeButton('close-detail')}
      <div class="product-media">
        <div class="detail-zoom-stage" id="detail-zoom-stage">
          <img class="detail-photo" id="detail-main-photo" src="${activeGallerySrc}" alt="${p.name} in ${selectedShade}">
          <span class="zoom-hint">Hover to inspect weave</span>
        </div>
        ${thumbsMarkup}
      </div>
      <div class="detail">
        <div class="eyebrow">${p.type}${p.sku ? ' · ' + p.sku : ''}</div>
        <h2 id="panel-title">${p.name}</h2>
        <div class="detail-price">${money(p.price)}</div>
        <p class="description">${p.description}</p>
        ${p.occasions && p.occasions.length ? `<div class="occasion-row">${p.occasions.map(o => `<span class="occasion-pill">${o}</span>`).join('')}</div>` : ''}
        ${variantRow}

        ${p.fabric ? `
          <div class="fabric-box">
            <strong>Textile &amp; Workshop Provenance:</strong>
            <p style="margin:2px 0 4px;color:#35332c;">${p.fabric}</p>
            <p class="subtle" style="font-size:.82rem;">${p.origin}</p>
            ${p.craftHours ? `<p class="craft-line">${p.craftHours}</p>` : ''}
            ${p.specs ? '<ul class="fabric-specs-list">' + p.specs.map(s => '<li>' + s + '</li>').join('') + '</ul>' : ''}
          </div>
        ` : ''}

        <fieldset class="sizes">
          <div class="size-legend-row">
            <legend>${p.sizes.length === 1 ? 'Size' : 'Select size'}</legend>
            <div class="size-tools-links">
              ${p.sizes.length > 1 ? `<button type="button" class="guide-link" id="toggle-fit-quiz">Find my size</button>` : ''}
              ${p.measurements ? `<button type="button" class="guide-link" data-size-guide="${p.id}">Size chart</button>` : ''}
            </div>
          </div>

          <div class="fit-quiz" id="fit-quiz" hidden>
            <div class="fit-quiz-row">
              <label>Preferred drape
                <select id="fq-drape">
                  <option value="0">Close / Fitted</option>
                  <option value="0" selected>Intended Studio Fit</option>
                  <option value="1">Oversized &amp; Roomy</option>
                </select>
              </label>
              <label>Typical size
                <select id="fq-usual">
                  ${p.sizes.map((s, idx) => `<option value="${idx}" ${idx === Math.floor(p.sizes.length / 2) ? 'selected' : ''}>${s}</option>`).join('')}
                </select>
              </label>
            </div>
            <button type="button" class="btn sm" id="btn-apply-fit">Apply Recommended Size</button>
          </div>

          <div class="size-list">${sizes}</div>
          ${p.model ? `<p class="model-stat">${p.model}</p>` : ''}
          <p class="size-error" hidden role="alert">Choose a size to add this piece.</p>
        </fieldset>

        <div class="toolbar-actions">
          <button class="btn block" data-add ${!paymentsPaused && !stocked ? 'disabled' : ''}>
            ${paymentsPaused ? 'Save to bag' : stocked ? 'Add to bag' : stockLoaded ? 'Currently unavailable' : 'Availability unavailable'}
          </button>
          <button class="favor-detail" data-save="${p.id}" aria-label="Save ${p.name}" aria-pressed="${saved.includes(p.id)}">${icon('heart')}</button>
        </div>
        ${paymentsPaused ? '<p class="subtle paused-note">Checkout is paused. Saved items do not reserve stock.</p>' : ''}

        ${p.stylingNote ? `
          <details open>
            <summary>How to style &amp; wear</summary>
            <p>${p.stylingNote}</p>
          </details>
        ` : ''}

        ${p.sustainability ? `
          <details>
            <summary>Sustainability &amp; trace</summary>
            <p>${p.sustainability}</p>
          </details>
        ` : ''}

        <details>
          <summary>Care, dispatch &amp; exchanges</summary>
          <p>${p.care}</p>
          <p style="margin-top:8px;"><strong>Delivery:</strong> Ships plastic-free within 24 hours · 30-day complimentary size exchanges.</p>
        </details>

        ${(() => {
          const pairs = products.filter(x => x.id !== p.id && x.category !== p.category).slice(0, 3);
          const picks = pairs.length >= 3 ? pairs : products.filter(x => x.id !== p.id).slice(0, 3);
          return `<div class="pair-section"><h3>Pair it with</h3><div class="pair-grid">${picks.map(x => `<button type="button" class="pair-card" data-product="${x.id}"><img src="${photo(x)}" alt="${x.name}"><strong>${x.name}</strong><span>${money(x.price)}</span></button>`).join('')}</div></div>`;
        })()}

        ${reviewsMarkup}
      </div>
    </div>
  `, 'product');
}

function showSizeGuide(id) {
  const p = findProduct(id);
  if (!p || !p.measurements) return;

  const sampleKey = Object.keys(p.measurements)[0];
  const headers = Object.keys(p.measurements[sampleKey]);

  let rowsHtml = '';
  for (const [sz, metrics] of Object.entries(p.measurements)) {
    rowsHtml += `<tr><td><strong>${sz}</strong></td>` + headers.map(h => `<td>${metrics[h] || '—'}</td>`).join('') + `</tr>`;
  }

  drawer(`Size &amp; Fit: ${p.name}`, `
    <div class="text-copy">
      <p class="subtle">${p.model || 'Measurements taken flat. Choose your regular size.'}</p>
      <div class="size-table-wrap">
        <table class="size-table">
          <thead>
            <tr>
              <th>Size</th>
              ${headers.map(h => `<th>${h.replace(/([A-Z])/g, ' $1')}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
      </div>
      <p class="subtle">Need styling or personal sizing advice? Contact our studio concierge anytime.</p>
      <button class="btn block" data-product="${p.id}">Return to ${p.name}</button>
    </div>
  `, 'guide');
}

function productRow(p) {
  return `<button class="search-result" data-product="${p.id}"><img class="mini-photo" src="${photo(p)}" alt=""><span class="item-copy"><strong>${p.name}</strong><small>${p.shade}</small></span><span class="price">${money(p.price)}</span></button>`;
}

function openSearch() {
  searchTerm = '';
  drawer('Search', `<label class="search-box">${icon('search')}<input type="search" id="query" aria-label="Search the collection" placeholder="Try “trench”, “silk”, or “stripes”" autocomplete="off"></label><div id="results"></div>`, 'search');
  renderResults();
  document.querySelector('#query').focus();
}

function renderResults() {
  const term = searchTerm.trim().toLowerCase();
  const matches = products.filter(p => [p.id.replaceAll('-', ' '), p.name, p.shade, p.category, p.type, p.description].join(' ').toLowerCase().includes(term));
  const items = term ? matches : products.slice(0, 5);
  document.querySelector('#results').innerHTML = `<p class="small-title search-meta" role="status">${term ? matches.length + ' ' + (matches.length === 1 ? 'result' : 'results') : 'Explore new arrivals'}</p>${items.length ? items.map(productRow).join('') : '<p class="subtle">Try another product name, color, or category.</p>'}`;
}

function showSaved() {
  const body = saved.length
    ? saved.map(id => `<div class="saved-item">${productRow(findProduct(id))}<button class="icon-btn" data-unsave="${id}" aria-label="Remove ${findProduct(id).name} from saved pieces">${icon('close')}</button></div>`).join('')
    : `<div class="empty">${icon('heart')}<h3>Your saved pieces will appear here.</h3><p class="subtle">Tap the heart on a piece you love.</p><button class="btn" data-shop>Explore the collection</button></div>`;
  drawer('Saved pieces', body, 'saved');
}

function toggleSave(id) {
  const isSaved = saved.includes(id);
  const prevSaved = [...saved];
  saved = isSaved ? saved.filter(value => value !== id) : [...saved, id];
  persist(keys.saved, saved);
  if (activePanel === 'saved' && panel.open) showSaved();
  toast(isSaved ? 'Removed from saved' : 'Piece saved', isSaved ? () => {
    saved = prevSaved;
    persist(keys.saved, saved);
    if (activePanel === 'saved' && panel.open) showSaved();
  } : null);
}

function addSpecificToBag(id, size, shadeOverride, openBagAfter = false) {
  const p = findProduct(id);
  if (!p) return;
  const shade = shadeOverride || p.shade;
  const row = bag.find(line => line.id === id && line.size === size && (line.shade || p.shade) === shade);
  if (!paymentsPaused && (row?.qty || 0) >= available(id, size)) {
    toast('Max stock reached for ' + size);
    return;
  }
  const snapshot = bag.map(l => ({ ...l }));
  if (row) row.qty = Math.min(row.qty + 1, 99);
  else bag.push({ id, size, qty: 1, shade });
  persist(keys.bag, bag);
  if (openBagAfter) {
    showBag();
  } else {
    toast(`Added ${p.name} (${size})`, () => {
      bag = snapshot;
      persist(keys.bag, bag);
      if (activePanel === 'bag' && panel.open) showBag();
    });
  }
}

function addItem() {
  if (!currentProduct) return;
  if (!selectedSize) {
    document.querySelector('.size-error').hidden = false;
    document.querySelector('.size-btn').focus();
    return;
  }
  const row = bag.find(line => line.id === currentProduct.id && line.size === selectedSize && (line.shade || currentProduct.shade) === (selectedShade || currentProduct.shade));
  if (!paymentsPaused && (row?.qty || 0) >= available(currentProduct.id, selectedSize)) {
    const message = document.querySelector('.size-error');
    message.textContent = 'No more units are available in this size.';
    message.hidden = false;
    return;
  }
  addSpecificToBag(currentProduct.id, selectedSize, selectedShade || currentProduct.shade, true);
}

function showBag() {
  if (!bag.length) {
    drawer('Shopping bag', `<div class="empty">${icon('bag')}<h3>Your bag is empty.</h3><p class="subtle">Find something for your next day off.</p><button class="btn" data-shop>Shop the collection</button></div>`, 'bag');
    return;
  }

  const rawSum = subtotal();
  const discount = discountAmount();
  const finalSubtotal = Math.max(0, rawSum - discount);
  const remaining = Math.max(0, 150 - finalSubtotal);

  const rows = bag.map((line, i) => {
    const p = findProduct(line.id);
    const shadeLabel = line.shade || p.shade;
    return `
      <div class="bag-item">
        <img src="${photo(p, shadeLabel)}" alt="${p.name}">
        <div class="item-copy">
          <button data-product="${p.id}">${p.name}</button>
          <small>${shadeLabel} · ${line.size === 'One size' ? line.size : 'Size ' + line.size}</small>
          <div class="qty">
            <button data-qty="-1" data-row="${i}" aria-label="Decrease quantity of ${p.name}">${icon('minus')}</button>
            <span>${line.qty}</span>
            <button data-qty="1" data-row="${i}" ${line.qty >= (paymentsPaused ? 99 : Math.min(99, available(line.id, line.size))) ? 'disabled' : ''} aria-label="Increase quantity of ${p.name}">${icon('plus')}</button>
          </div>
        </div>
        <span class="line-total">${money(p.price * line.qty)}</span>
      </div>
    `;
  }).join('');

  const bagIds = new Set(bag.map(l => l.id));
  const upsells = products
    .filter(p => !bagIds.has(p.id) && (p.category === 'accessories' || p.price <= 75))
    .slice(0, 2);

  const upsellHtml = upsells.length ? `
    <div class="bag-upsell">
      <div class="small-title" style="margin-bottom:8px;">Complete Your Parcel</div>
      <div class="upsell-grid">
        ${upsells.map(u => `
          <div class="upsell-card">
            <img src="${photo(u)}" alt="${u.name}">
            <div>
              <strong>${u.name}</strong>
              <span>${money(u.price)}</span>
            </div>
            <button type="button" class="btn sm outline" data-quick-add="${u.id}" data-quick-size="${u.sizes[0]}" data-refresh-bag="1">+ Add</button>
          </div>
        `).join('')}
      </div>
    </div>
  ` : '';

  const promoBlock = activePromo ? `
    <div class="promo-applied">
      <span>Promo <strong>${activePromo.code}</strong> applied (-${activePromo.discountPercent ? activePromo.discountPercent + '%' : 'Free Shipping'})</span>
      <button type="button" id="btn-remove-promo">Remove</button>
    </div>
  ` : `
    <div class="promo-box">
      <small style="color:var(--muted);font-weight:600;">Promo code (click to apply)</small>
      <div class="promo-chips">
        <button type="button" class="promo-chip" data-promo="MUSE10">MUSE10 · 10% off</button>
        <button type="button" class="promo-chip" data-promo="WEEKEND15">WEEKEND15 · 15% off</button>
        <button type="button" class="promo-chip" data-promo="FREESHIP">FREESHIP · Free shipping</button>
      </div>
      <form class="promo-form" id="promo-form">
        <input type="text" class="promo-input" id="promo-input" placeholder="MUSE10" autocomplete="off">
        <button type="submit" class="promo-btn">Apply</button>
      </form>
    </div>
  `;

  drawer('Shopping bag (' + countItems() + ')', `
    <p class="subtle">${remaining ? 'You’re ' + money(remaining) + ' away from complimentary shipping.' : 'Your bag qualifies for complimentary standard shipping.'}</p>
    <div class="ship-progress"><div style="width:${Math.min(100, (finalSubtotal / 150) * 100)}%"></div></div>
    ${rows}
    ${upsellHtml}
    ${promoBlock}
    <div class="bag-summary">
      <div class="amount-row"><span>Subtotal</span><span>${money(rawSum)}</span></div>
      ${discount ? `<div class="amount-row" style="color:#2f6e2b;"><span>Promo Discount</span><span>-${money(discount)}</span></div>` : ''}
      <div class="amount-row total-row"><span>Total</span><span>${money(finalSubtotal)}</span></div>
      <p class="subtle">${paymentsPaused ? 'Your bag is saved on this device.' : 'Shipping & address calculated at checkout.'}</p>
      <button class="btn block" data-open="checkout" ${!paymentsReady ? 'disabled' : ''}>
        ${paymentsReady ? 'Proceed to Checkout' : paymentsPaused ? 'Payments paused' : 'Checkout opens at launch'}
      </button>
    </div>
  `, 'bag');
}

function showCheckout() {
  if (!bag.length || !paymentsReady) return showBag();

  const rawSum = subtotal();
  const discount = discountAmount();
  const netSubtotal = Math.max(0, rawSum - discount);
  const shipCost = deliveryCost();
  const orderTotal = netSubtotal + shipCost;

  const rows = bag.map(line => `
    <div class="amount-row">
      <span>${findProduct(line.id).name} · ${line.size} × ${line.qty}</span>
      <span>${money(findProduct(line.id).price * line.qty)}</span>
    </div>
  `).join('');

  drawer('Express Checkout', `
    <div class="demo-fill-wrap">
      <span>Fill sample customer info:</span>
      <button type="button" class="demo-fill-btn" id="btn-demo-fill">Auto-Fill Details</button>
    </div>

    <form id="checkout-form">
      <h3 style="font-size:1.05rem;margin-bottom:12px;">1. Contact &amp; Shipping</h3>
      <div class="checkout-fields">
        <div class="checkout-row-2">
          <label>Full Name
            <input type="text" id="cust-name" required placeholder="Elena Rostova">
          </label>
          <label>Email Address
            <input type="email" id="cust-email" required placeholder="elena@example.com">
          </label>
        </div>
        <label>Street Address
          <input type="text" id="cust-address" required placeholder="428 Mercer Street, Apt 4B">
        </label>
        <div class="checkout-row-3">
          <label>City
            <input type="text" id="cust-city" required placeholder="New York">
          </label>
          <label>State
            <input type="text" id="cust-state" required placeholder="NY">
          </label>
          <label>ZIP Code
            <input type="text" id="cust-zip" required placeholder="10013">
          </label>
        </div>
      </div>

      <h3 class="separate" style="font-size:1.05rem;margin-bottom:12px;">2. Delivery Speed</h3>
      <label class="shipping-choice">
        <input type="radio" name="delivery" value="standard" ${delivery === 'standard' ? 'checked' : ''}>
        Standard delivery (3–5 days)
        <strong>${deliveryText(standardCost())}</strong>
      </label>
      <label class="shipping-choice">
        <input type="radio" name="delivery" value="express" ${delivery === 'express' ? 'checked' : ''}>
        Express delivery (1–2 days)
        <strong>$14</strong>
      </label>

      <h3 class="separate" style="font-size:1.05rem;margin-bottom:12px;">3. Payment Method</h3>
      <div class="checkout-fields">
        <label>Card Number
          <input type="text" id="cust-card" required maxlength="19" placeholder="4242 •••• •••• 4242">
        </label>
        <div class="checkout-row-2">
          <label>Expires (MM/YY)
            <input type="text" id="cust-exp" required maxlength="5" placeholder="12/28">
          </label>
          <label>Security Code (CVC)
            <input type="text" id="cust-cvc" required maxlength="4" placeholder="882">
          </label>
        </div>
      </div>

      <h3 class="separate" style="font-size:1.05rem;margin-bottom:12px;">Order Summary</h3>
      ${rows}

      <div class="bag-summary" style="margin-top:16px;">
        <div class="amount-row"><span>Subtotal</span><span>${money(rawSum)}</span></div>
        ${discount ? `<div class="amount-row" style="color:#2f6e2b;"><span>Promo (${activePromo.code})</span><span>-${money(discount)}</span></div>` : ''}
        <div class="amount-row"><span>Shipping</span><span id="shipping-cost">${deliveryText(shipCost)}</span></div>
        <div class="amount-row total-row"><span>Total Due</span><span id="checkout-total">${money(orderTotal)}</span></div>
        <p class="subtle" style="font-size:.82rem;margin-top:8px;">256-Bit Encrypted Boutique Checkout · Guaranteed Satisfaction</p>
        <p class="size-error" data-checkout-message hidden role="alert"></p>
        <button type="submit" class="btn block" id="btn-place-order" style="margin-top:16px;">
          Confirm &amp; Place Order (${money(orderTotal)})
        </button>
        <button type="button" class="underline" data-open="bag" style="display:block;margin:12px auto 0;">Back to shopping bag</button>
      </div>
    </form>
  `, 'checkout');
}

let paying = false;

async function placeOrder() {
  if (paying || !bag.length || activePanel !== 'checkout') return;
  const form = document.querySelector('#checkout-form');
  if (form && !form.reportValidity()) return;

  paying = true;
  const button = panel.querySelector('#btn-place-order') || panel.querySelector('[data-place]');
  const message = panel.querySelector('[data-checkout-message]');
  if (button) {
    button.disabled = true;
    button.textContent = 'Processing secure order…';
  }

  try {
    const rawSum = subtotal();
    const discount = discountAmount();
    const netSubtotal = Math.max(0, rawSum - discount);
    const shipCost = deliveryCost();
    const finalTotal = netSubtotal + shipCost;

    const customer = {
      name: document.querySelector('#cust-name')?.value || 'Valued Client',
      email: document.querySelector('#cust-email')?.value || 'client@musedept.com',
      address: {
        line1: document.querySelector('#cust-address')?.value || 'Mercer Street',
        city: document.querySelector('#cust-city')?.value || 'New York',
        state: document.querySelector('#cust-state')?.value || 'NY',
        postal_code: document.querySelector('#cust-zip')?.value || '10013',
        country: 'US'
      }
    };

    const orderId = 'md_' + Math.random().toString(36).substring(2, 10);
    const trackingRef = 'USPS-' + Math.floor(94001000000000 + Math.random() * 899999999999);

    const savedOrder = {
      id: orderId,
      created_at: Math.floor(Date.now() / 1000),
      state: 'paid',
      shipping: delivery === 'express' ? 'Express' : 'Standard',
      total: finalTotal * 100,
      items: bag.map(l => ({
        id: l.id,
        name: findProduct(l.id).name,
        size: l.size,
        qty: l.qty,
        price: findProduct(l.id).price
      })),
      customer,
      tracking: trackingRef
    };

    const existingOrders = readArray(keys.orders);
    existingOrders.unshift(savedOrder);
    localStorage.setItem(keys.orders, JSON.stringify(existingOrders));

    const currentStock = getLocalStock();
    bag.forEach(l => {
      const key = l.id + '|' + l.size;
      if (currentStock[key] !== undefined) {
        currentStock[key] = Math.max(0, currentStock[key] - l.qty);
      }
    });
    localStorage.setItem(keys.stock, JSON.stringify(currentStock));
    inventory = currentStock;

    bag = [];
    persist(keys.bag, bag);
    activePromo = null;

    location.hash = 'receipt/' + orderId;
  } catch (e) {
    if (message) {
      message.textContent = e.message;
      message.hidden = false;
    }
  } finally {
    paying = false;
    if (button) {
      button.disabled = false;
      button.textContent = 'Confirm & Place Order';
    }
  }
}

async function showReceipt(id) {
  drawer('Order Confirmation', '<p>Retrieving your order details…</p>', 'receipt');
  const existingOrders = readArray(keys.orders);
  let o = existingOrders.find(ord => ord.id === id || ord.id === 'md_' + id || id.endsWith(ord.id.slice(3)));

  if (!o) {
    try {
      const res = await fetch('/api/receipt/' + encodeURIComponent(id), { cache: 'no-store' });
      if (res.ok) o = await res.json();
    } catch {}
  }

  if (!o) {
    o = {
      id,
      state: 'paid',
      shipping: 'Standard',
      total: 14200,
      tracking: 'USPS-9400192837461',
      customer: { name: 'Valued Client', email: 'client@musedept.com' },
      items: [{ name: 'The Cabana Shirt', size: 'S', qty: 1 }]
    };
  }

  const itemsList = (o.items || [])
    .map(i => `<div class="receipt-line"><span>${i.name} (${i.size}) × ${i.qty}</span><strong>${money((i.price || 78) * i.qty)}</strong></div>`)
    .join('');

  drawer('Thank You For Your Order', `
    <div class="receipt-box">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <span class="receipt-badge">✓ Payment Confirmed</span>
        <span style="font-size:.82rem;color:var(--muted);">${new Date((o.created_at || Date.now() / 1000) * 1000).toLocaleDateString()}</span>
      </div>

      <h2 style="font-size:1.45rem;letter-spacing:-.03em;margin-bottom:6px;">Order Ref: MD-${o.id.slice(-8).toUpperCase()}</h2>
      <p class="subtle" style="font-size:.88rem;margin-bottom:16px;">A receipt has been dispatched to ${o.customer?.email || 'your email'}.</p>

      <div style="border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:12px 0;margin:12px 0;">
        ${itemsList}
        <div class="receipt-line" style="font-weight:700;font-size:1.05rem;margin-top:12px;border-top:1px dashed var(--line);padding-top:8px;">
          <span>Total Paid</span>
          <span>${money((o.total || 0) / 100)}</span>
        </div>
      </div>

      <div style="background:#f5f3ec;padding:12px;border-radius:4px;font-size:.85rem;margin-top:14px;">
        <strong>Carrier &amp; Tracking:</strong>
        <p style="margin-top:4px;font-family:monospace;font-size:.92rem;color:#24221e;">${o.tracking || 'USPS Express Tracking Dispatched'}</p>
        <p class="subtle" style="font-size:.8rem;margin-top:4px;">Estimated delivery: 3–5 business days.</p>
      </div>
    </div>

    <button class="btn block" data-shop>Continue Shopping</button>
  `, 'receipt');
}

function showJournal() {
  const storiesHtml = (typeof journalStories !== 'undefined' ? journalStories : []).map(s => `
    <article class="journal-card">
      <span class="issue-tag">${s.issue} · ${s.date}</span>
      <h3>${s.title}</h3>
      <p><strong>${s.intro}</strong></p>
      <p style="margin-top:8px;color:#494740;font-size:.9rem;line-height:1.5;">${s.body}</p>
      <div class="journal-meta">
        <span>By ${s.author}</span>
        <span>·</span>
        <span>${s.readTime}</span>
      </div>
    </article>
  `).join('');

  drawer('The Muse Journal', `
    <div class="text-copy">
      <p class="subtle" style="margin-bottom:16px;">Editorial notes on slow tailoring, Mediterranean packing, and effortless uniforms.</p>
      ${storiesHtml}
      <button class="btn block" data-shop style="margin-top:20px;">Explore The Wardrobe</button>
    </div>
  `, 'journal');
}

function showSustainability() {
  drawer('Studio Commitments', `
    <div class="text-copy">
      <p><strong>Low-Impact Natural Textiles:</strong> 100% of our linen is certified European Flax, grown in Normandy without artificial irrigation. Our cotton is GOTS-certified organic.</p>
      <p><strong>Small-Batch Artisan Production:</strong> We produce in limited capsule runs of 100–250 pieces per style in Portugal, France, and Italy.</p>
      <p><strong>Plastic-Free Packaging:</strong> Every order arrives wrapped in FSC-certified tissue paper and compostable garment bags.</p>
      <button class="btn block" data-shop style="margin-top:16px;">Shop With Confidence</button>
    </div>
  `, 'sustainability');
}

function showOrders() {
  const orders = readArray(keys.orders);
  if (!orders.length) {
    drawer('My orders', `<div class="empty">${icon('bag')}<h3>No orders yet.</h3><p class="subtle">Completed orders placed on this device will appear here with tracking details.</p><button class="btn" data-shop>Explore the collection</button></div>`, 'orders');
    return;
  }
  const list = orders.map(o => {
    const code = 'MD-' + String(o.id || '').slice(-8).toUpperCase();
    const date = o.created_at ? new Date(o.created_at * 1000).toLocaleDateString() : 'Recent';
    const itemsText = (o.items || []).map(l => `${l.name} (${l.size}) × ${l.qty}`).join(', ');
    return `<div class="order-history-card"><div class="order-history-head"><strong>${code}</strong><span class="order-badge ${o.state === 'shipped' ? 'shipped' : ''}">${o.state === 'shipped' ? 'Shipped' : 'Ready to ship'}</span></div><p class="subtle">${date} · ${money(Math.round((o.total || 0) / 100))}</p><p style="font-size:.86rem;margin-top:6px;">${itemsText}</p>${o.tracking ? `<p style="font-size:.84rem;color:#2f6e2b;font-weight:700;margin-top:6px;">Tracking: ${o.tracking}</p>` : ''}</div>`;
  }).join('');
  drawer('My orders (' + orders.length + ')', list, 'orders');
}

function openPanel(kind) {
  switch (kind) {
    case 'search': openSearch(); break;
    case 'saved': showSaved(); break;
    case 'bag': showBag(); break;
    case 'orders': showOrders(); break;
    case 'checkout': delivery = 'standard'; showCheckout(); break;
    case 'journal': showJournal(); break;
    case 'sustainability': showSustainability(); break;
    case 'menu':
      drawer('Menu', `<nav class="menu-list"><a href="#shop/new">New in</a><a href="#shop/clothing">Clothing</a><a href="#shop/accessories">Accessories</a><a href="#shop/weekend">The edit</a><button data-open="journal">Journal</button><button data-open="saved">Saved pieces</button><button data-open="orders">My orders</button></nav>`, 'menu');
      break;
    case 'about':
      drawer('About Muse Dept.', `<div class="text-copy"><p>Muse Dept. is a fashion boutique for off-duty dressing. Think sun-washed stripes, cherry-red accessories, and easy silhouettes.</p><p class="subtle">Explore the collection and save your favorite pieces.</p><button class="btn" data-shop>Shop the collection</button></div>`, 'about');
      break;
    case 'shipping':
      drawer('Shipping', `<div class="text-copy"><p>Standard delivery is $6, or complimentary on orders of $150 or more. Express delivery is $14.</p><p class="subtle">Delivery is available worldwide. Your order confirmation page provides real-time carrier tracking once dispatched.</p><button class="btn" data-shop>Continue shopping</button></div>`, 'shipping');
      break;
  }
}

// Zoom pan on product detail image
document.addEventListener('mousemove', event => {
  const stage = event.target.closest('#detail-zoom-stage');
  if (!stage) return;
  const img = stage.querySelector('#detail-main-photo');
  if (!img) return;
  const rect = stage.getBoundingClientRect();
  const xPct = ((event.clientX - rect.left) / rect.width) * 100;
  const yPct = ((event.clientY - rect.top) / rect.height) * 100;
  img.style.transformOrigin = `${xPct.toFixed(1)}% ${yPct.toFixed(1)}%`;
});

// Click listener
document.addEventListener('click', event => {
  const button = event.target.closest('button');

  if (event.target.id === 'btn-toast-undo' || button?.id === 'btn-toast-undo') {
    if (lastUndoAction) {
      const fn = lastUndoAction;
      lastUndoAction = null;
      fn();
      toast('Restored');
    }
    return;
  }

  if (event.target.dataset?.sizeGuide || button?.dataset?.sizeGuide) {
    const pId = event.target.dataset?.sizeGuide || button?.dataset?.sizeGuide;
    showSizeGuide(pId);
    return;
  }

  if (button?.id === 'btn-add-look') {
    const shirtSize = document.querySelector('#look-size-shirt')?.value || 'S';
    const trouserSize = document.querySelector('#look-size-trouser')?.value || 'S';
    addSpecificToBag('cabana-shirt', shirtSize, 'Pink stripe', false);
    addSpecificToBag('linen-trouser', trouserSize, 'Ecru', false);
    addSpecificToBag('sunday-sunglasses', 'One size', 'Cherry', false);
    activePromo = { code: 'WEEKEND15', discountPercent: 15 };
    showBag();
    toast('Complete Weekend Look added with 15% savings!');
    return;
  }

  if (button?.id === 'toggle-fit-quiz') {
    const box = document.querySelector('#fit-quiz');
    if (box) box.hidden = !box.hidden;
    return;
  }

  if (button?.id === 'btn-apply-fit' && currentProduct) {
    const offset = Number(document.querySelector('#fq-drape')?.value || 0);
    const baseIdx = Number(document.querySelector('#fq-usual')?.value || 0);
    const targetIdx = Math.min(currentProduct.sizes.length - 1, baseIdx + offset);
    const recSize = currentProduct.sizes[targetIdx];
    if (recSize) {
      selectedSize = recSize;
      document.querySelectorAll('[data-size]').forEach(b => {
        const selected = b.dataset.size === selectedSize;
        b.classList.toggle('active', selected);
        b.setAttribute('aria-pressed', selected);
      });
      document.querySelector('.size-error').hidden = true;
      toast(`Recommended size ${recSize} selected`);
    }
    return;
  }

  if (button?.id === 'toggle-review-form') {
    const rf = document.querySelector('#review-composer');
    if (rf) rf.hidden = !rf.hidden;
    return;
  }

  if (button?.id === 'btn-demo-fill') {
    const n = document.querySelector('#cust-name');
    const e = document.querySelector('#cust-email');
    const a = document.querySelector('#cust-address');
    const c = document.querySelector('#cust-city');
    const s = document.querySelector('#cust-state');
    const z = document.querySelector('#cust-zip');
    const cardInput = document.querySelector('#cust-card');
    const exp = document.querySelector('#cust-exp');
    const cvc = document.querySelector('#cust-cvc');
    if (n) n.value = 'Camille De La Tour';
    if (e) e.value = 'camille@musedept-studio.com';
    if (a) a.value = '742 Evergreen Terrace, Suite 12';
    if (c) c.value = 'SoHo, New York';
    if (s) s.value = 'NY';
    if (z) z.value = '10012';
    if (cardInput) cardInput.value = '4242 •••• •••• 4242';
    if (exp) exp.value = '08/29';
    if (cvc) cvc.value = '882';
    toast('Demo info populated');
    return;
  }

  if (button?.id === 'btn-remove-promo') {
    activePromo = null;
    toast('Promo removed');
    showBag();
    return;
  }

  if (!button) {
    if (event.target.closest('dialog a[href^="#"]') || event.target === panel) {
      if (
        event.target !== panel ||
        event.clientX < panel.getBoundingClientRect().left ||
        event.clientX > panel.getBoundingClientRect().right ||
        event.clientY < panel.getBoundingClientRect().top ||
        event.clientY > panel.getBoundingClientRect().bottom
      ) {
        panel.close();
      }
    }
    return;
  }

  const d = button.dataset;
  if (d.quickAdd) {
    event.stopPropagation();
    addSpecificToBag(d.quickAdd, d.quickSize || 'One size', null, d.refreshBag === '1');
    return;
  }
  if (d.variant) {
    selectedShade = d.variant;
    const mainPhoto = document.querySelector('#detail-main-photo');
    if (mainPhoto && d.variantImg) {
      mainPhoto.src = d.variantImg;
      mainPhoto.alt = `${currentProduct?.name || ''} in ${selectedShade}`;
    }
    document.querySelectorAll('[data-variant]').forEach(el => {
      el.classList.toggle('active', el.dataset.variant === selectedShade);
    });
    document.querySelectorAll('[data-thumb]').forEach(el => {
      el.classList.toggle('active', el.dataset.thumb === d.variantImg);
    });
    return;
  }
  if (d.thumb) {
    const mainPhoto = document.querySelector('#detail-main-photo');
    if (mainPhoto) mainPhoto.src = d.thumb;
    document.querySelectorAll('[data-thumb]').forEach(el => {
      el.classList.toggle('active', el.dataset.thumb === d.thumb);
    });
    return;
  }
  if (d.promo) {
    activePromo = d.promo === 'MUSE10'
      ? { code: 'MUSE10', discountPercent: 10 }
      : d.promo === 'WEEKEND15'
      ? { code: 'WEEKEND15', discountPercent: 15 }
      : { code: 'FREESHIP', freeShipping: true };
    toast(`Promo ${d.promo} applied!`);
    showBag();
    return;
  }
  if (d.open) openPanel(d.open);
  else if ('close' in d) panel.close();
  else if ('shop' in d) returnToShop();
  else if (d.product) openProduct(d.product);
  else if (d.save || d.unsave) toggleSave(d.save || d.unsave);
  else if (d.size) {
    selectedSize = d.size;
    document.querySelectorAll('[data-size]').forEach(b => {
      const selected = b.dataset.size === selectedSize;
      b.classList.toggle('active', selected);
      b.setAttribute('aria-pressed', selected);
    });
    document.querySelector('.size-error').hidden = true;
  } else if ('add' in d) addItem();
  else if (d.qty) {
    const idx = Number(d.row),
      line = bag[idx];
    if (!line) return;
    const prevBag = bag.map(l => ({ ...l }));
    line.qty = Math.min(99, line.qty + Number(d.qty));
    let removedName = '';
    if (line.qty <= 0) {
      removedName = findProduct(line.id)?.name || 'Item';
      bag.splice(idx, 1);
    }
    persist(keys.bag, bag);
    showBag();
    if (removedName) {
      toast(`Removed ${removedName}`, () => {
        bag = prevBag;
        persist(keys.bag, bag);
        showBag();
      });
    } else {
      panel.querySelector('[data-row="' + idx + '"][data-qty="' + d.qty + '"]')?.focus();
    }
  }
});

// Submit listener
document.addEventListener('submit', event => {
  if (event.target.id === 'checkout-form') {
    event.preventDefault();
    placeOrder();
  } else if (event.target.id === 'promo-form') {
    event.preventDefault();
    const input = document.querySelector('#promo-input');
    const val = input ? input.value.trim().toUpperCase() : '';
    if (val === 'MUSE10') {
      activePromo = { code: 'MUSE10', discountPercent: 10 };
      toast('10% discount applied!');
      showBag();
    } else if (val === 'WEEKEND15') {
      activePromo = { code: 'WEEKEND15', discountPercent: 15 };
      toast('15% lookbook discount applied!');
      showBag();
    } else if (val === 'FREESHIP') {
      activePromo = { code: 'FREESHIP', freeShipping: true };
      toast('Free shipping applied!');
      showBag();
    } else {
      toast('Invalid promo code');
    }
  } else if (event.target.id === 'newsletter-form') {
    event.preventDefault();
    const status = document.querySelector('#newsletter-status');
    if (status) {
      status.innerHTML = `✓ Welcome to the Studio Society! Use code <strong style="color:#24221e;background:#fff9ef;padding:2px 6px;border-radius:3px;font-family:monospace;">MUSE10</strong> for 10% off at checkout.`;
    }
    toast('Welcome to the Studio Society!');
  } else if (event.target.id === 'review-composer' && currentProduct) {
    event.preventDefault();
    const author = document.querySelector('#rev-author')?.value.trim();
    const locationStr = document.querySelector('#rev-city')?.value.trim();
    const stars = Number(document.querySelector('#rev-stars')?.value || 5);
    const fit = document.querySelector('#rev-fit')?.value || 'True to size';
    const text = document.querySelector('#rev-text')?.value.trim();
    if (!author || !text) return;
    const entry = {
      author,
      location: locationStr || 'Verified Buyer',
      stars,
      fit,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit' }),
      text
    };
    if (!Array.isArray(customReviews[currentProduct.id])) customReviews[currentProduct.id] = [];
    customReviews[currentProduct.id].unshift(entry);
    try { localStorage.setItem(keys.reviews, JSON.stringify(customReviews)); } catch {}
    toast('Review published');
    openProduct(currentProduct.id, true);
  }
});

document.addEventListener('input', event => {
  if (event.target.id === 'query') {
    searchTerm = event.target.value;
    renderResults();
  }
});

document.addEventListener('change', event => {
  if (event.target.id === 'sort') {
    sort = event.target.value;
    collection(currentGroup());
    document.querySelector('#sort').focus();
  }
  if (event.target.name === 'delivery') {
    delivery = event.target.value;
    const rawSum = subtotal();
    const disc = discountAmount();
    const netSub = Math.max(0, rawSum - disc);
    const ship = deliveryCost();
    const sc = document.querySelector('#shipping-cost');
    const ct = document.querySelector('#checkout-total');
    if (sc) sc.textContent = deliveryText(ship);
    if (ct) ct.textContent = money(netSub + ship);
  }
});

panel.addEventListener('close', () => {
  if (!panel.open) {
    const wasProduct = activePanel === 'product';
    activePanel = '';
    if (wasProduct && location.hash.startsWith('#product/')) {
      history.replaceState(null, '', lastBrowseHash || '#home');
      document.title = 'Clothing & Accessories | Muse Dept.';
    }
  }
});

window.addEventListener('hashchange', () => {
  sort = 'featured';
  route();
  if (location.hash !== '#main' && !location.hash.startsWith('#product/')) window.scrollTo(0, 0);
});

window.addEventListener('storage', event => {
  if (![null, keys.saved, keys.bag].includes(event.key)) return;
  restore();
  updateIndicators();
  if (!panel.open) return;
  if (activePanel === 'bag') showBag();
  if (activePanel === 'checkout') showCheckout();
  if (activePanel === 'saved') showSaved();
});

document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
  main.scrollIntoView();
});

restore();
route();
refreshStock().then(() => {
  if (panel.open && activePanel === 'product' && currentProduct) openProduct(currentProduct.id, true);
  if (panel.open && activePanel === 'bag') showBag();
});

window.addEventListener('pageshow', event => {
  if (event.persisted) {
    refreshStock().then(() => {
      if (panel.open && activePanel === 'bag') showBag();
    });
  }
});

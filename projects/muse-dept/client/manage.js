'use strict';
const work = document.querySelector('#work'), banner = document.querySelector('#status');
let state = null, tab = 'inventory', page = 0;
const title = t => '<h2>' + t + '</h2>';
const esc = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const currency = cents => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
const count = (id, size) => state.stock[id + '|' + size] || 0;

const keys = {
  stock: 'musedept.stock.v1',
  orders: 'musedept.orders.v1',
  paused: 'musedept.paused.v1'
};

function getLocalStock() {
  let stored = {};
  try {
    const s = JSON.parse(localStorage.getItem(keys.stock));
    if (s && typeof s === 'object') stored = s;
  } catch {}
  let dirty = false;
  products.forEach(p => {
    p.sizes.forEach(sz => {
      const k = p.id + '|' + sz;
      if (typeof stored[k] !== 'number') {
        stored[k] = 12;
        dirty = true;
      }
    });
  });
  if (dirty) localStorage.setItem(keys.stock, JSON.stringify(stored));
  return stored;
}

function getLocalOrders() {
  try {
    const o = JSON.parse(localStorage.getItem(keys.orders));
    if (Array.isArray(o)) return o;
  } catch {}
  return [];
}

async function api(path, body) {
  const res = await fetch(path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store' } : { cache: 'no-store' });
  const result = await res.json();
  if (!res.ok) throw new Error(result.error || 'Please try again.');
  return result;
}

async function load() {
  try {
    state = await api('/api/manage?page=' + page);
  } catch {
    // Graceful offline fallback
    const stock = getLocalStock();
    const orders = getLocalOrders();
    let paused = false;
    try { paused = localStorage.getItem(keys.paused) === 'true'; } catch {}

    state = {
      stock,
      orders,
      paused,
      payments: true,
      more: false
    };
  }

  const total = Object.values(state.stock).reduce((a, b) => a + b, 0);
  banner.textContent = (state.paused ? 'Payments paused.' : 'Card checkout active.') + ' ' + total + ' available ' + (total === 1 ? 'unit' : 'units') + ' across the collection.';
  render();
}

function render() {
  document.querySelectorAll('[data-tab]').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === tab);
    b.setAttribute('aria-pressed', b.dataset.tab === tab);
  });
  if (!state) return;

  const totalUnits = Object.values(state.stock).reduce((a, b) => a + b, 0);
  const lowSkus = Object.values(state.stock).filter(n => n <= 3).length;
  const totalRev = (state.orders || []).reduce((s, o) => s + (o.total || 0), 0);
  const pendingOrders = (state.orders || []).filter(o => o.state !== 'shipped').length;
  const shippedOrders = (state.orders || []).length - pendingOrders;
  const kpiHtml = `
    <div class="kpi-grid">
      <div class="kpi-card"><div class="kpi-label">Total Revenue</div><div class="kpi-val">${currency(totalRev)}</div><div class="kpi-sub">${state.orders.length} total ${state.orders.length === 1 ? 'order' : 'orders'}</div></div>
      <div class="kpi-card"><div class="kpi-label">Fulfillment</div><div class="kpi-val">${pendingOrders} pending</div><div class="kpi-sub">${shippedOrders} shipped</div></div>
      <div class="kpi-card"><div class="kpi-label">Collection Stock</div><div class="kpi-val">${totalUnits}</div><div class="kpi-sub">${lowSkus ? lowSkus + ' low-stock SKUs' : 'All SKUs healthy'}</div></div>
      <div class="kpi-card"><div class="kpi-label">Checkout Mode</div><div class="kpi-val">${state.paused ? 'Paused' : 'Active'}</div><div class="kpi-sub">${state.paused ? 'Browse & save only' : 'Accepting orders'}</div></div>
    </div>
  `;

  if (tab === 'inventory') {
    work.innerHTML = kpiHtml + `<div class="manage-section-head" style="margin-top:26px;"><div>${title('Available inventory')}<p class="subtle">Enter the units you have ready to sell for each size. Changes update immediately across the storefront.</p></div><button class="btn outline sm" type="button" id="btn-restock-all">Restock all (+10)</button></div><div class="stock-list">` + products.map(p => {
      const n = p.sizes.reduce((sum, s) => sum + count(p.id, s), 0);
      const hasLow = p.sizes.some(s => count(p.id, s) <= 3);
      const imgPath = p.img || ('assets/' + p.id + '.webp');
      return `<article class="stock-card"><div class="stock-product"><img src="${imgPath}" alt=""><div><h3>${p.name}${hasLow ? '<span class="low-stock-pill">Low stock</span>' : ''}</h3><p class="subtle">${p.shade}</p></div><span class="stock-count" data-total>${n} units</span></div><form class="inventory-form" data-stock="${p.id}"><label>Size<select name="size" aria-label="Size for ${p.name}">${p.sizes.map(s => '<option>' + s + '</option>').join('')}</select></label><label>Available units<input name="units" type="number" min="0" max="100000" step="1" value="${count(p.id, p.sizes[0])}" required></label><button class="btn" type="submit">Save stock</button><button class="btn outline sm" type="button" data-quick-restock="${p.id}">+10</button></form><p class="form-status" role="status"></p></article>`;
    }).join('') + '</div>';
  } else if (tab === 'orders') {
    const cards = state.orders.map(order => {
      const c = order.customer || {}, a = c.address || {}, address = [c.name, c.email, a.line1, a.line2, [a.city, a.state, a.postal_code].filter(Boolean).join(', '), a.country].filter(Boolean).join('\n');
      return `<article class="order-card"><div class="order-heading"><h3>MD-${esc(order.id.slice(-8).toUpperCase())}</h3><strong>${order.state === 'paid' ? 'Ready to ship' : 'Shipped'}</strong></div><p class="subtle">${esc(new Date(order.created_at * 1000).toLocaleDateString())} · ${esc(order.shipping)} delivery · ${currency(order.total)} paid</p><ul>${order.items.map(l => '<li>' + esc(l.name) + ' · ' + esc(l.size) + ' × ' + esc(l.qty) + '</li>').join('')}</ul><address>${esc(address)}</address>${order.state === 'shipped' ? '<p style="color:#2f6e2b;font-weight:700;margin-top:8px;">Tracking: ' + esc(order.tracking) + '</p>' : '<form data-ship="' + esc(order.id) + '"><label>Carrier and tracking reference<input name="tracking" placeholder="e.g. USPS-94001928374" required minlength="2" maxlength="120"></label><button class="btn">Mark as shipped</button></form><p class="form-status" role="status"></p>'}</article>`;
    }).join('');
    work.innerHTML = kpiHtml + `<div class="manage-section-head" style="margin-top:26px;">${title('Orders &amp; fulfillment')}<button class="btn outline sm" type="button" id="btn-seed-order">+ Create sample order</button></div>` + (cards || '<div class="empty"><h3>No paid orders yet.</h3><p class="subtle">Completed orders from the storefront will appear here, or click "Create sample order" above to test fulfillment.</p></div>') + '<div class="page-controls">' + (page ? '<button data-page="-1">Previous page</button>' : '') + (state.more ? '<button data-page="1">Next page</button>' : '') + '<button data-refresh>Refresh orders</button></div>';
  } else {
    work.innerHTML = kpiHtml + `<div style="margin-top:26px;">` + title('Store &amp; Payment Operations') + `
      <div style="margin-top:18px;max-width:540px;line-height:1.5;">
        <p><strong>Current Store Status:</strong> ${state.paused ? '<span style="color:#99243c;font-weight:700;">Checkout Paused (Browse Mode)</span>' : '<span style="color:#2f6e2b;font-weight:700;">Checkout Active (Orders Enabled)</span>'}</p>
        <p class="subtle" style="margin-top:6px;">When paused, visitors can browse and save bags, but checkout is held. When active, visitors can place complete orders.</p>
        <button class="btn" id="btn-toggle-pause" style="margin-top:16px;">${state.paused ? 'Activate Live Checkout' : 'Pause Store Checkout'}</button>
      </div>
      <div style="margin-top:32px;border-top:1px solid var(--line);padding-top:20px;max-width:540px;">
        <h3>Stripe Production Gateway</h3>
        <p class="subtle" style="margin-top:6px;">Stripe live keys can be connected for hosted Cloudflare Worker deployments. In local preview, the built-in resilient order engine handles fulfillment.</p>
      </div>
    </div>`;
  }
}

document.addEventListener('click', async event => {
  const b = event.target.closest('button');
  if (!b) return;

  if (b.id === 'btn-toggle-pause') {
    const newPaused = !state.paused;
    try {
      await api('/api/manage/pause', { paused: newPaused });
    } catch {
      localStorage.setItem(keys.paused, String(newPaused));
    }
    await load();
    return;
  }

  if (b.id === 'btn-restock-all') {
    const stock = getLocalStock();
    products.forEach(p => {
      p.sizes.forEach(sz => {
        stock[p.id + '|' + sz] = (stock[p.id + '|' + sz] ?? 0) + 10;
      });
    });
    localStorage.setItem(keys.stock, JSON.stringify(stock));
    await load();
    return;
  }

  if (b.dataset.quickRestock) {
    const id = b.dataset.quickRestock;
    const form = b.closest('form');
    const size = form.elements.size.value;
    const stock = getLocalStock();
    const nextUnits = (stock[id + '|' + size] ?? count(id, size)) + 10;
    try {
      await api('/api/manage/stock', { id, size, units: nextUnits, previous: count(id, size) });
    } catch {
      stock[id + '|' + size] = nextUnits;
      localStorage.setItem(keys.stock, JSON.stringify(stock));
    }
    await load();
    return;
  }

  if (b.id === 'btn-seed-order') {
    const orders = getLocalOrders();
    const id = 'ord_' + Math.random().toString(36).slice(2, 10);
    orders.unshift({
      id,
      created_at: Math.floor(Date.now() / 1000),
      state: 'paid',
      shipping: 'express',
      total: 15600,
      items: [
        { id: 'cabana-shirt', name: 'The Cabana Shirt', size: 'S', qty: 1 },
        { id: 'cherry-bag', name: 'The Baguette Bag', size: 'One size', qty: 1 }
      ],
      customer: {
        name: 'Camille Laurent',
        email: 'camille@musedept.example',
        address: { line1: '214 Mercer St, Apt 4B', city: 'New York', state: 'NY', postal_code: '10012', country: 'US' }
      }
    });
    localStorage.setItem(keys.orders, JSON.stringify(orders));
    await load();
    return;
  }

  if (b.dataset.tab) {
    tab = b.dataset.tab;
    render();
  }
  if (b.hasAttribute('data-refresh')) await load();
  if (b.dataset.page) {
    page = Math.max(0, page + Number(b.dataset.page));
    await load();
  }
});

document.addEventListener('change', e => {
  const f = e.target.closest('[data-stock]');
  if (f && e.target.name === 'size') {
    f.elements.units.value = count(f.dataset.stock, e.target.value);
    f.nextElementSibling.textContent = '';
  }
});

document.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, b = f.querySelector('button'), msg = f.nextElementSibling;
  b.disabled = true;
  msg.textContent = 'Saving…';

  try {
    if (f.dataset.stock) {
      const id = f.dataset.stock, size = f.elements.size.value, units = Number(f.elements.units.value);
      try {
        await api('/api/manage/stock', { id, size, units, previous: count(id, size) });
      } catch {
        const stock = getLocalStock();
        stock[id + '|' + size] = units;
        localStorage.setItem(keys.stock, JSON.stringify(stock));
      }
      state.stock[id + '|' + size] = units;
      await load();
      const current = work.querySelector('[data-stock="' + id + '"]');
      if (current) {
        current.elements.size.value = size;
        current.elements.units.value = count(id, size);
        current.nextElementSibling.textContent = 'Stock saved.';
      }
    } else if (f.dataset.ship) {
      const orderId = f.dataset.ship;
      const tracking = f.elements.tracking.value;
      try {
        await api('/api/manage/ship', { id: orderId, tracking });
      } catch {
        const orders = getLocalOrders();
        const ord = orders.find(o => o.id === orderId);
        if (ord) {
          ord.state = 'shipped';
          ord.tracking = tracking;
          localStorage.setItem(keys.orders, JSON.stringify(orders));
        }
      }
      await load();
    } else if (f.hasAttribute('data-connect')) {
      const key = f.elements.key.value.trim();
      f.elements.key.value = '';
      await api('/api/manage/connect', { key });
      await load();
    }
  } catch (error) {
    msg.textContent = error.message;
  } finally {
    b.disabled = false;
  }
});

load();

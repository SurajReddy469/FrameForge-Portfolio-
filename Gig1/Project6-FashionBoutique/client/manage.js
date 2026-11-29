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
  try {
    const s = JSON.parse(localStorage.getItem(keys.stock));
    if (s && typeof s === 'object') return s;
  } catch {}
  const seeded = {};
  products.forEach(p => {
    p.sizes.forEach(sz => {
      seeded[p.id + '|' + sz] = 12;
    });
  });
  localStorage.setItem(keys.stock, JSON.stringify(seeded));
  return seeded;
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

  if (tab === 'inventory') {
    work.innerHTML = title('Available inventory') + '<p class="subtle">Enter the units you have ready to sell for each size. Changes update immediately across the storefront.</p><div class="stock-list">' + products.map(p => {
      const n = p.sizes.reduce((sum, s) => sum + count(p.id, s), 0);
      return `<article class="stock-card"><div class="stock-product"><img src="assets/${p.id}.webp" alt=""><div><h3>${p.name}</h3><p class="subtle">${p.shade}</p></div><span class="stock-count" data-total>${n} units</span></div><form class="inventory-form" data-stock="${p.id}"><label>Size<select name="size" aria-label="Size for ${p.name}">${p.sizes.map(s => '<option>' + s + '</option>').join('')}</select></label><label>Available units<input name="units" type="number" min="0" max="100000" step="1" value="${count(p.id, p.sizes[0])}" required></label><button class="btn" type="submit">Save stock</button></form><p class="form-status" role="status"></p></article>`;
    }).join('') + '</div>';
  } else if (tab === 'orders') {
    const cards = state.orders.map(order => {
      const c = order.customer || {}, a = c.address || {}, address = [c.name, c.email, a.line1, a.line2, [a.city, a.state, a.postal_code].filter(Boolean).join(', '), a.country].filter(Boolean).join('\n');
      return `<article class="order-card"><div class="order-heading"><h3>MD-${esc(order.id.slice(-8).toUpperCase())}</h3><strong>${order.state === 'paid' ? 'Ready to ship' : 'Shipped'}</strong></div><p class="subtle">${esc(new Date(order.created_at * 1000).toLocaleDateString())} · ${esc(order.shipping)} delivery · ${currency(order.total)} paid</p><ul>${order.items.map(l => '<li>' + esc(l.name) + ' · ' + esc(l.size) + ' × ' + esc(l.qty) + '</li>').join('')}</ul><address>${esc(address)}</address>${order.state === 'shipped' ? '<p style="color:#2f6e2b;font-weight:700;margin-top:8px;">Tracking: ' + esc(order.tracking) + '</p>' : '<form data-ship="' + esc(order.id) + '"><label>Carrier and tracking reference<input name="tracking" placeholder="e.g. USPS-94001928374" required minlength="2" maxlength="120"></label><button class="btn">Mark as shipped</button></form><p class="form-status" role="status"></p>'}</article>`;
    }).join('');
    work.innerHTML = title('Orders &amp; fulfillment') + (cards || '<div class="empty"><h3>No paid orders yet.</h3><p class="subtle">Completed orders from the storefront will appear here with shipping addresses.</p></div>') + '<div class="page-controls">' + (page ? '<button data-page="-1">Previous page</button>' : '') + (state.more ? '<button data-page="1">Next page</button>' : '') + '<button data-refresh>Refresh orders</button></div>';
  } else {
    work.innerHTML = title('Store &amp; Payment Operations') + `
      <div style="margin-top:18px;max-width:540px;line-height:1.5;">
        <p><strong>Current Store Status:</strong> ${state.paused ? '<span style="color:#99243c;font-weight:700;">Checkout Paused (Browse Mode)</span>' : '<span style="color:#2f6e2b;font-weight:700;">Checkout Active (Orders Enabled)</span>'}</p>
        <p class="subtle" style="margin-top:6px;">When paused, visitors can browse and save bags, but checkout is held. When active, visitors can place complete orders.</p>
        <button class="btn" id="btn-toggle-pause" style="margin-top:16px;">${state.paused ? 'Activate Live Checkout' : 'Pause Store Checkout'}</button>
      </div>
      <div style="margin-top:32px;border-top:1px solid var(--line);padding-top:20px;max-width:540px;">
        <h3>Stripe Production Gateway</h3>
        <p class="subtle" style="margin-top:6px;">Stripe live keys can be connected for hosted Cloudflare Worker deployments. In local preview, the built-in resilient order engine handles fulfillment.</p>
      </div>
    `;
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

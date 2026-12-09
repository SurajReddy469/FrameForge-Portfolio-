// Estore - Admin Operations Desk Engine

const PRODUCTS_STORAGE_KEY = "estore_flash_products";
const ORDERS_STORAGE_KEY = "estore_flash_orders";

const DEFAULT_PRODUCTS = [
  {
    id: "macbook-air-m3",
    title: "Apple MacBook Air 15\" (M3 Chip, 16GB RAM, 512GB SSD) - Starlight",
    category: "laptops",
    brand: "Apple",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=700&q=80",
    flashPrice: 119990,
    mrp: 154900,
    discountPercent: 23,
    stockTotal: 50,
    stockClaimed: 44,
    badge: "⚡ TOP FLASH PICK",
    active: true
  },
  {
    id: "iphone-16-pro",
    title: "Apple iPhone 16 Pro (256GB, Desert Titanium)",
    category: "phones",
    brand: "Apple",
    image: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=700&q=80",
    flashPrice: 129900,
    mrp: 144900,
    discountPercent: 10,
    stockTotal: 40,
    stockClaimed: 36,
    badge: "🔥 HOT SELLER",
    active: true
  },
  {
    id: "samsung-s24-ultra",
    title: "Samsung Galaxy S24 Ultra 5G (Titanium Gray, 12GB RAM, 512GB Storage)",
    category: "phones",
    brand: "Samsung",
    image: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=700&q=80",
    flashPrice: 109999,
    mrp: 144999,
    discountPercent: 24,
    stockTotal: 30,
    stockClaimed: 26,
    badge: "⚡ 24% SAVINGS",
    active: true
  },
  {
    id: "sony-wh1000xm5",
    title: "Sony WH-1000XM5 Wireless Active Noise Cancelling Headphones - Silver",
    category: "audio",
    brand: "Sony",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=80",
    flashPrice: 24990,
    mrp: 34990,
    discountPercent: 29,
    stockTotal: 60,
    stockClaimed: 54,
    badge: "🎧 AUDIOPHILE DEAL",
    active: true
  },
  {
    id: "lg-oled-c3-65",
    title: "LG evo C3 65\" 4K Cinema OLED TV (120Hz, Dolby Vision IQ & Atmos)",
    category: "tv",
    brand: "LG",
    image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=700&q=80",
    flashPrice: 139990,
    mrp: 249990,
    discountPercent: 44,
    stockTotal: 25,
    stockClaimed: 23,
    badge: "⚡ MASSIVE 44% OFF",
    active: true
  },
  {
    id: "dyson-v12-detect",
    title: "Dyson V12 Detect Slim Total Clean Cordless Vacuum Cleaner",
    category: "appliances",
    brand: "Dyson",
    image: "https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=700&q=80",
    flashPrice: 41900,
    mrp: 55900,
    discountPercent: 25,
    stockTotal: 35,
    stockClaimed: 30,
    badge: "🏠 CLEANING TECH",
    active: true
  },
  {
    id: "ps5-slim-bundle",
    title: "Sony PlayStation 5 Slim Disc Edition + DualSense Controller Bundle",
    category: "gaming",
    brand: "Sony",
    image: "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=700&q=80",
    flashPrice: 48990,
    mrp: 58990,
    discountPercent: 17,
    stockTotal: 45,
    stockClaimed: 42,
    badge: "🎮 GAMING ESSENTIAL",
    active: true
  },
  {
    id: "apple-watch-ultra-2",
    title: "Apple Watch Ultra 2 (GPS + Cellular, 49mm Titanium, Ocean Band)",
    category: "gaming",
    brand: "Apple",
    image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=700&q=80",
    flashPrice: 74900,
    mrp: 89900,
    discountPercent: 17,
    stockTotal: 20,
    stockClaimed: 18,
    badge: "⚡ RUGGED PRO",
    active: true
  },
  {
    id: "iphone-16-pro-titanium",
    title: "Apple iPhone 16 Pro (256GB, Natural Titanium)",
    category: "phones",
    brand: "Apple",
    image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=700&q=80",
    flashPrice: 114900,
    mrp: 129900,
    discountPercent: 12,
    stockTotal: 40,
    stockClaimed: 33,
    badge: "🔥 FLAGSHIP DROP",
    active: true
  },
  {
    id: "rog-zephyrus-g16",
    title: "ASUS ROG Zephyrus G16 OLED (Core Ultra 9, RTX 4070, 32GB)",
    category: "laptops",
    brand: "ASUS",
    image: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=700&q=80",
    flashPrice: 164990,
    mrp: 199990,
    discountPercent: 18,
    stockTotal: 15,
    stockClaimed: 12,
    badge: "⚡ CREATOR PRO",
    active: true
  },
  {
    id: "airpods-max-usbc",
    title: "Apple AirPods Max (USB-C, Midnight Aluminum)",
    category: "audio",
    brand: "Apple",
    image: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=700&q=80",
    flashPrice: 49900,
    mrp: 59900,
    discountPercent: 17,
    stockTotal: 35,
    stockClaimed: 28,
    badge: "🎧 STUDIO AUDIO",
    active: true
  },
  {
    id: "sony-bravia-a80l-55",
    title: "Sony BRAVIA XR A80L 55\" 4K OLED Google TV",
    category: "tv",
    brand: "Sony",
    image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=700&q=80",
    flashPrice: 139990,
    mrp: 179990,
    discountPercent: 22,
    stockTotal: 12,
    stockClaimed: 9,
    badge: "📺 CINEMA OLED",
    active: true
  },
  {
    id: "dyson-tp09-purifier",
    title: "Dyson Purifier Cool Formaldehyde TP09 Air Purifier",
    category: "appliances",
    brand: "Dyson",
    image: "https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=700&q=80",
    flashPrice: 52900,
    mrp: 65900,
    discountPercent: 20,
    stockTotal: 25,
    stockClaimed: 19,
    badge: "🏠 CLEAN AIR",
    active: true
  },
  {
    id: "nintendo-switch-oled",
    title: "Nintendo Switch OLED Model (Mario Red Edition, 64GB)",
    category: "gaming",
    brand: "Nintendo",
    image: "https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?auto=format&fit=crop&w=700&q=80",
    flashPrice: 29990,
    mrp: 36990,
    discountPercent: 19,
    stockTotal: 30,
    stockClaimed: 24,
    badge: "🎮 PORTABLE OLED",
    active: true
  },
  {
    id: "oneplus-13-5g",
    title: "OnePlus 13 5G (16GB RAM, 512GB, Midnight Ocean)",
    category: "phones",
    brand: "OnePlus",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=700&q=80",
    flashPrice: 69999,
    mrp: 79999,
    discountPercent: 13,
    stockTotal: 45,
    stockClaimed: 36,
    badge: "⚡ 100W SUPERVOOC",
    active: true
  },
  {
    id: "dell-xps-14-oled",
    title: "Dell XPS 14 OLED (Intel Core Ultra 7, RTX 4050, 16GB/1TB)",
    category: "laptops",
    brand: "Dell",
    image: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=700&q=80",
    flashPrice: 154990,
    mrp: 184990,
    discountPercent: 16,
    stockTotal: 18,
    stockClaimed: 14,
    badge: "💻 STUDIO ULTRA",
    active: true
  },
  {
    id: "bose-qc-ultra",
    title: "Bose QuietComfort Ultra Wireless Headphones (Sandstone)",
    category: "audio",
    brand: "Bose",
    image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=700&q=80",
    flashPrice: 28900,
    mrp: 35900,
    discountPercent: 19,
    stockTotal: 32,
    stockClaimed: 26,
    badge: "🎧 SPATIAL ANC",
    active: true
  },
  {
    id: "samsung-s95d-oled",
    title: "Samsung S95D 65\" 4K QD-OLED Glare-Free Smart TV",
    category: "tv",
    brand: "Samsung",
    image: "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=700&q=80",
    flashPrice: 219990,
    mrp: 279990,
    discountPercent: 21,
    stockTotal: 10,
    stockClaimed: 8,
    badge: "📺 QD-OLED PRO",
    active: true
  },
  {
    id: "roborock-s8-maxv",
    title: "Roborock S8 MaxV Ultra Robot Vacuum & Hot-Water Mop",
    category: "appliances",
    brand: "Roborock",
    image: "https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=700&q=80",
    flashPrice: 94990,
    mrp: 119990,
    discountPercent: 21,
    stockTotal: 16,
    stockClaimed: 13,
    badge: "🏠 SMART HOME",
    active: true
  },
  {
    id: "rog-ally-x",
    title: "ASUS ROG Ally X Handheld Gaming PC (24GB RAM, 1TB SSD)",
    category: "gaming",
    brand: "ASUS",
    image: "https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?auto=format&fit=crop&w=700&q=80",
    flashPrice: 79990,
    mrp: 89990,
    discountPercent: 11,
    stockTotal: 22,
    stockClaimed: 18,
    badge: "🎮 PC HANDHELD",
    active: true
  },
  ...(typeof EXTRA_PRODUCTS !== "undefined" ? EXTRA_PRODUCTS : [])
];

const INITIAL_MOCK_ORDERS = [
  {
    ref: "ES-FLASH-94812",
    customerName: "Vikram Malhotra",
    phone: "+91 98201 12345",
    pincode: "400001",
    storeHub: "Estore Phoenix Palladium, Lower Parel",
    items: [{ title: "Apple MacBook Air 15\" M3", quantity: 1, flashPrice: 119990 }],
    total: "₹1,19,990",
    paymentMethod: "UPI / QR",
    status: "Packing",
    date: "23 Nov 2026, 02:14 PM"
  },
  {
    ref: "ES-FLASH-94810",
    customerName: "Ananya Iyer",
    phone: "+91 98450 67890",
    pincode: "560001",
    storeHub: "Estore Indiranagar 100ft Hub",
    items: [{ title: "Sony WH-1000XM5 ANC", quantity: 1, flashPrice: 24990 }],
    total: "₹24,990",
    paymentMethod: "CREDIT CARD",
    status: "Dispatched",
    date: "23 Nov 2026, 01:50 PM"
  },
  {
    ref: "ES-FLASH-94808",
    customerName: "Rohan Verma",
    phone: "+91 98111 22334",
    pincode: "110001",
    storeHub: "Estore Connaught Place, Block E",
    items: [{ title: "Samsung Galaxy S24 Ultra", quantity: 1, flashPrice: 109999 }],
    total: "₹1,09,999",
    paymentMethod: "NO COST EMI",
    status: "Delivered",
    date: "23 Nov 2026, 12:30 PM"
  }
];

let products = [];
let orders = [];

function formatINR(number) {
  return "₹" + Math.round(number).toLocaleString("en-IN");
}

function loadData() {
  const pData = localStorage.getItem(PRODUCTS_STORAGE_KEY);
  if (pData) {
    try { products = JSON.parse(pData); } catch (e) { products = DEFAULT_PRODUCTS; }
  } else {
    products = DEFAULT_PRODUCTS;
    saveProducts();
  }

  const oData = localStorage.getItem(ORDERS_STORAGE_KEY);
  if (oData) {
    try { orders = JSON.parse(oData); } catch (e) { orders = INITIAL_MOCK_ORDERS; }
  } else {
    orders = INITIAL_MOCK_ORDERS;
    saveOrders();
  }

  updateCounts();
}

function saveProducts() {
  localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
  updateCounts();
}

function saveOrders() {
  localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  updateCounts();
}

function updateCounts() {
  document.getElementById("admin-inventory-count").textContent = products.length;
  document.getElementById("admin-orders-count").textContent = orders.length;
  
  // Calculate revenue
  const totalRev = orders.reduce((sum, o) => {
    const num = parseInt((o.total || "0").replace(/[^0-9]/g, '')) || 0;
    return sum + num;
  }, 4400000); // base + live

  document.getElementById("stat-revenue").textContent = formatINR(totalRev);
  document.getElementById("stat-orders").textContent = `${orders.length + 139} Orders`;
}

// Tab Switching
function switchTab(tabId) {
  document.querySelectorAll(".tab-content").forEach(el => el.classList.add("hidden"));
  document.querySelectorAll(".admin-tab").forEach(btn => {
    btn.classList.remove("active", "bg-teal-50", "text-teal-700", "border-teal-200");
    btn.classList.add("text-slate-600");
  });

  const activeContent = document.getElementById("tab-" + tabId);
  const activeBtn = document.getElementById("tab-btn-" + tabId);

  if (activeContent) activeContent.classList.remove("hidden");
  if (activeBtn) {
    activeBtn.classList.add("active", "bg-teal-50", "text-teal-700", "border-teal-200");
    activeBtn.classList.remove("text-slate-600");
  }

  if (tabId === "inventory") renderInventoryTable();
  if (tabId === "orders") renderOrdersTable();
  if (tabId === "coupons") renderCoupons();
}

// Render Inventory Table
function renderInventoryTable() {
  const tbody = document.getElementById("admin-inventory-table");
  if (!tbody) return;

  const search = (document.getElementById("admin-search-inventory")?.value || "").toLowerCase();
  const cat = document.getElementById("admin-filter-category")?.value || "all";

  const filtered = products.filter(p => {
    const matchCat = cat === "all" || p.category === cat;
    const matchSearch = !search || p.title.toLowerCase().includes(search) || p.brand.toLowerCase().includes(search);
    return matchCat && matchSearch;
  });

  tbody.innerHTML = filtered.map(p => {
    const remaining = p.stockTotal - p.stockClaimed;
    const pct = Math.round((p.stockClaimed / p.stockTotal) * 100);

    return `
      <tr class="hover:bg-slate-50/80 transition">
        <td class="p-3.5 flex items-center gap-3">
          <img src="${p.image}" alt="${p.title}" class="w-10 h-10 object-contain rounded-lg bg-slate-100 p-1 border border-slate-200 flex-shrink-0" />
          <div class="min-w-0">
            <span class="font-bold text-slate-900 block truncate max-w-xs">${p.title}</span>
            <span class="text-[10px] text-slate-400 font-mono">SKU: ${p.id}</span>
          </div>
        </td>
        <td class="p-3.5 uppercase text-[10px] font-bold text-slate-500">${p.category}</td>
        <td class="p-3.5 font-mono font-bold text-teal-700">${formatINR(p.flashPrice)}</td>
        <td class="p-3.5 font-mono text-slate-400 line-through">${formatINR(p.mrp)}</td>
        <td class="p-3.5">
          <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
            ${p.discountPercent}% OFF
          </span>
        </td>
        <td class="p-3.5">
          <div class="flex items-center gap-2 mb-1 text-[11px]">
            <span class="font-bold text-slate-800">${p.stockClaimed}/${p.stockTotal}</span>
            <span class="text-slate-400">(${remaining} left)</span>
          </div>
          <div class="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div class="h-full bg-teal-600 rounded-full" style="width: ${pct}%"></div>
          </div>
        </td>
        <td class="p-3.5">
          <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${p.active !== false ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-slate-100 text-slate-500'}">
            <span class="w-1.5 h-1.5 rounded-full ${p.active !== false ? 'bg-emerald-500' : 'bg-slate-400'}"></span>
            ${p.active !== false ? 'Live Deal' : 'Paused'}
          </span>
        </td>
        <td class="p-3.5 text-right space-x-1">
          <button onclick="adjustStock('${p.id}', 5)" title="Add 5 units" class="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 font-bold text-[10px] text-slate-700 transition">+5 Stock</button>
          <button onclick="toggleProductStatus('${p.id}')" class="px-2 py-1 rounded border border-slate-200 hover:border-slate-800 font-bold text-[10px] text-slate-700 transition">
            ${p.active !== false ? 'Pause' : 'Activate'}
          </button>
        </td>
      </tr>
    `;
  }).join("");
}

function filterAdminInventory() {
  renderInventoryTable();
}

function adjustStock(productId, delta) {
  const p = products.find(i => i.id === productId);
  if (!p) return;
  p.stockTotal += delta;
  saveProducts();
  renderInventoryTable();
  showToast("Inventory Stock Updated", `Added ${delta} units to ${p.title.substring(0, 24)}...`);
}

function toggleProductStatus(productId) {
  const p = products.find(i => i.id === productId);
  if (!p) return;
  p.active = p.active === false ? true : false;
  saveProducts();
  renderInventoryTable();
  showToast("Status Changed", `${p.title.substring(0, 20)} is now ${p.active ? 'Live' : 'Paused'}.`);
}

// Render Orders Table
function renderOrdersTable() {
  const tbody = document.getElementById("admin-orders-table");
  if (!tbody) return;

  if (orders.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="p-8 text-center text-slate-400">No orders registered yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = orders.map(o => `
    <tr class="hover:bg-slate-50/80 transition">
      <td class="p-3.5 font-mono font-bold text-slate-900">${o.ref}</td>
      <td class="p-3.5">
        <span class="font-bold text-slate-900 block">${o.customerName}</span>
        <span class="text-[11px] text-slate-500 font-mono">${o.phone || '+91 98765 43210'}</span>
      </td>
      <td class="p-3.5">
        <span class="font-bold text-slate-800 block">${o.pincode}</span>
        <span class="text-[10px] text-slate-400 truncate max-w-xs block">${o.storeHub || 'Estore Express Hub'}</span>
      </td>
      <td class="p-3.5">
        ${o.items ? o.items.map(i => `<span class="block truncate max-w-xs font-medium text-slate-700">${i.title} (x${i.quantity})</span>`).join("") : 'Electronics Item (x1)'}
      </td>
      <td class="p-3.5 font-mono font-bold text-slate-900">${o.total}</td>
      <td class="p-3.5 text-[11px] font-bold text-teal-800 uppercase">${o.paymentMethod || 'UPI'}</td>
      <td class="p-3.5">
        <select onchange="updateOrderStatus('${o.ref}', this.value)" class="text-xs p-1.5 rounded-lg border border-slate-200 bg-white font-bold text-slate-800 focus:outline-none focus:border-teal-600">
          <option value="Placed" ${o.status === 'Placed' ? 'selected' : ''}>Placed</option>
          <option value="Packing" ${o.status === 'Packing' ? 'selected' : ''}>Packing</option>
          <option value="Dispatched" ${o.status === 'Dispatched' ? 'selected' : ''}>Dispatched</option>
          <option value="Delivered" ${o.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
          <option value="Cancelled" ${o.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
        </select>
      </td>
      <td class="p-3.5 text-right">
        <button onclick="printOrderInvoice('${o.ref}')" class="px-2.5 py-1 bg-white border border-slate-200 hover:border-slate-800 text-slate-800 rounded font-bold text-[10px] transition">
          View Invoice
        </button>
      </td>
    </tr>
  `).join("");
}

function updateOrderStatus(ref, newStatus) {
  const o = orders.find(item => item.ref === ref);
  if (!o) return;
  o.status = newStatus;
  saveOrders();
  showToast("Fulfillment Updated", `Order ${ref} stage set to ${newStatus}.`);
}

function printOrderInvoice(ref) {
  const o = orders.find(item => item.ref === ref);
  if (!o) return;
  alert(`INVOICE SUMMARY:\nOrder ID: ${o.ref}\nCustomer: ${o.customerName}\nAmount: ${o.total}\nStatus: ${o.status}\nFulfillment Hub: ${o.storeHub}`);
}

function exportOrdersCSV() {
  if (orders.length === 0) {
    showToast("No Orders", "There are no orders available to export.", "error");
    return;
  }

  let csv = "Order ID,Customer Name,Phone,Pincode,Store Hub,Total,Payment Method,Status,Date\n";
  orders.forEach(o => {
    csv += `"${o.ref}","${o.customerName}","${o.phone || ''}","${o.pincode}","${o.storeHub}","${o.total}","${o.paymentMethod}","${o.status}","${o.date || ''}"\n`;
  });

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Estore_Flash_Orders_${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("Export Complete", "RFC 4180 CSV file downloaded successfully.");
}

// Coupons Tab
function renderCoupons() {
  const container = document.getElementById("coupons-grid");
  if (!container) return;

  const coupons = [
    { code: "FLASH10", discount: "10% Instant Off", minOrder: "₹15,000", usage: "348 Used", active: true },
    { code: "ESTORE2000", discount: "Flat ₹2,000 Off", minOrder: "₹20,000", usage: "192 Used", active: true },
    { code: "FREESHIP", discount: "Free 2-Hour Express Delivery", minOrder: "₹0", usage: "512 Used", active: true }
  ];

  container.innerHTML = coupons.map(c => `
    <div class="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between mb-3">
          <span class="font-mono text-sm font-extrabold text-teal-800 bg-teal-50 border border-teal-200 px-3 py-1 rounded-lg">
            ${c.code}
          </span>
          <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            ACTIVE
          </span>
        </div>
        <div class="text-base font-extrabold text-slate-900">${c.discount}</div>
        <p class="text-xs text-slate-500 mt-1">Minimum Cart Value: <strong>${c.minOrder}</strong></p>
      </div>

      <div class="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between text-xs text-slate-500">
        <span>Redemptions: <strong>${c.usage}</strong></span>
        <button class="text-xs font-bold text-teal-700 hover:underline">Edit Code</button>
      </div>
    </div>
  `).join("");
}

// Add Product Modal
function openAddProductModal() {
  document.getElementById("product-modal").classList.add("open");
}

function closeProductModal() {
  document.getElementById("product-modal").classList.remove("open");
}

function saveProduct(e) {
  e.preventDefault();
  const title = document.getElementById("p-title").value.trim();
  const category = document.getElementById("p-category").value;
  const brand = document.getElementById("p-brand").value.trim();
  const price = parseInt(document.getElementById("p-price").value) || 49990;
  const mrp = parseInt(document.getElementById("p-mrp").value) || 69990;
  const stock = parseInt(document.getElementById("p-stock").value) || 40;
  const claimed = parseInt(document.getElementById("p-claimed").value) || 5;
  const image = document.getElementById("p-image").value.trim();
  const overview = document.getElementById("p-overview").value.trim();

  const newId = title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const discountPct = Math.round(((mrp - price) / mrp) * 100);

  const newP = {
    id: newId,
    title: title,
    category: category,
    brand: brand,
    image: image,
    flashPrice: price,
    mrp: mrp,
    discountPercent: discountPct,
    rating: 4.8,
    reviewCount: 42,
    stockTotal: stock,
    stockClaimed: claimed,
    badge: "⚡ NEW FLASH ADDITION",
    bankOffer: "₹4,000 Instant Card Cashback",
    emiText: `No Cost EMI from ${formatINR(Math.round(price / 12))}/mo`,
    specs: { "Brand": brand, "Warranty": "1 Year Official Warranty" },
    overview: overview || "Authentic brand electronics featured in Estore.",
    active: true
  };

  products.unshift(newP);
  saveProducts();
  closeProductModal();
  renderInventoryTable();
  showToast("Product Published", `${title} added to live flash sale.`);
}

function resetDemoData() {
  if (confirm("Reset all inventory allocations and live customer orders to default?")) {
    localStorage.removeItem(PRODUCTS_STORAGE_KEY);
    localStorage.removeItem(ORDERS_STORAGE_KEY);
    loadData();
    renderInventoryTable();
    renderOrdersTable();
    showToast("Data Reset", "Inventory and order desks reset to default state.");
  }
}

function saveStoreSettings() {
  showToast("Settings Saved", "Store ticker and flash timer configuration updated.");
}

function showToast(title, message = "", type = "success") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = "toast";

  let iconSvg = type === "success" 
    ? `<svg class="w-5 h-5 text-emerald-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>`
    : `<svg class="w-5 h-5 text-rose-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>`;

  toast.innerHTML = `
    ${iconSvg}
    <div class="flex flex-col">
      <span class="text-xs font-bold text-slate-900">${title}</span>
      ${message ? `<span class="text-[11px] text-slate-500 font-normal mt-0.5">${message}</span>` : ""}
    </div>
  `;

  container.appendChild(toast);
  setTimeout(() => {
    toast.style.transition = "opacity 0.3s ease, transform 0.3s ease";
    toast.style.opacity = "0";
    toast.style.transform = "translateY(15px)";
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

function toggleAdminTheme() {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  if (isDark) {
    document.documentElement.removeAttribute("data-theme");
    try { localStorage.setItem("estore_theme", "light"); } catch {}
  } else {
    document.documentElement.setAttribute("data-theme", "dark");
    try { localStorage.setItem("estore_theme", "dark"); } catch {}
  }
}

document.addEventListener("DOMContentLoaded", () => {
  try {
    if (localStorage.getItem("estore_theme") === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    }
  } catch {}
  loadData();
  renderInventoryTable();
});

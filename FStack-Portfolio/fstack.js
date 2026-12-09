"use strict";
const $ = (selector, root = document) => root.querySelector(selector);

// Scroll progress bar
const scrollBar = $("#scroll-bar");
if (scrollBar) {
  window.addEventListener("scroll", () => {
    const h = document.documentElement;
    const pct = h.scrollHeight > h.clientHeight ? (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 : 0;
    scrollBar.style.width = pct.toFixed(1) + "%";
  }, { passive: true });
}

// Hero Featured Build Switcher
const hsTabs = Array.from(document.querySelectorAll("[data-hs]"));
let activeHs = 0;
if (hsTabs.length) {
  const hsData = [
    {
      num: "01 / 03",
      kicker: "LUXURY FASHION BOUTIQUE",
      title: "Muse Dept.",
      desc: "Editorial storefront with checkout drawer & live inventory console.",
      img: "../projects/muse-dept/client/assets/campaign.webp",
      alt: "Muse Dept. editorial fashion campaign",
      url: "http://localhost:4001"
    },
    {
      num: "02 / 03",
      kicker: "PERFORMANCE FOOTWEAR",
      title: "STRIDE Athletics",
      desc: "SQLite-backed footwear storefront with owner catalog & order console.",
      img: "../projects/stride-athletics/public/assets/motion-campaign.webp",
      alt: "STRIDE Athletics performance footwear campaign",
      url: "http://127.0.0.1:3000/"
    },
    {
      num: "03 / 03",
      kicker: "ELECTRONICS FLASH DROPS",
      title: "Estore",
      desc: "Precision electronics flash-drop storefront with dark mode & live timers.",
      img: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80",
      alt: "Estore minimalist electronics showcase",
      url: "http://localhost:4002"
    }
  ];
  function setHs(i) {
    activeHs = i;
    const d = hsData[i];
    $("#hs-counter").textContent = d.num;
    if ($("#hs-kicker")) $("#hs-kicker").textContent = d.kicker;
    $("#hs-title").textContent = d.title;
    if ($("#hs-desc")) $("#hs-desc").textContent = d.desc;
    $("#hs-img").src = d.img;
    $("#hs-img").alt = d.alt;
    hsTabs.forEach((t, idx) => t.setAttribute("aria-pressed", String(idx === i)));
  }
  hsTabs.forEach(t => t.addEventListener("click", () => setHs(Number(t.dataset.hs))));
  $("#hs-preview")?.addEventListener("click", () => {
    const d = hsData[activeHs];
    if (!previewDialog) return;
    $("#preview-title").textContent = d.title;
    previewFrame.src = d.url;
    $("#preview-external").href = d.url;
    previewFrame.style.width = "100%";
    for (const v of document.querySelectorAll("[data-vp]")) v.setAttribute("aria-pressed", String(v.dataset.vp === "100%"));
    previewDialog.showModal();
  });
}

// Interactive Project Matcher (Home)
const matchBtns = Array.from(document.querySelectorAll("[data-match]"));
if (matchBtns.length) {
  const matchData = {
    store: {
      tag: "Recommended · 5–7 Days",
      example: "Example: Muse Dept.",
      title: "Custom E-Commerce Storefront",
      desc: "High-converting storefront with collection filters, slide-out bag, promo codes, and an owner inventory & order console.",
      kind: "Online store",
      url: "http://localhost:4001",
      previewTitle: "Muse Dept. — Storefront"
    },
    service: {
      tag: "Recommended · 7–10 Days",
      example: "Example: TouchTree",
      title: "Interactive Discovery & Booking",
      desc: "Curated destination & date discovery, interactive 3D atlas, saved lists, and reservation estimates.",
      kind: "Business website",
      url: "http://localhost:4019",
      previewTitle: "TouchTree"
    },
    agency: {
      tag: "Recommended · 7–12 Days",
      example: "Example: UrbanNest",
      title: "Portal & Lead-Capture Website",
      desc: "Filterable listings or case studies, interactive calculators or scope estimators, and a CRM-ready lead dashboard.",
      kind: "Interactive product website",
      url: "http://localhost:4004",
      previewTitle: "UrbanNest Real Estate"
    }
  };
  let activeMatch = "store";
  matchBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      activeMatch = btn.dataset.match;
      const m = matchData[activeMatch];
      matchBtns.forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
      $("#m-tag").textContent = m.tag;
      $("#m-example").textContent = m.example;
      $("#m-title").textContent = m.title;
      $("#m-desc").textContent = m.desc;
    });
  });
  $("#m-book")?.addEventListener("click", () => {
    const m = matchData[activeMatch];
    form.elements.kind.value = m.kind;
    $("#brief-goals").value = "Interested in: " + m.title + " (" + m.example + ").";
    $("#char-count").textContent = $("#brief-goals").value.length + " / 1500";
    $("#form-status").textContent = "";
    brief.showModal();
  });
  $("#m-preview")?.addEventListener("click", () => {
    const m = matchData[activeMatch];
    if (!previewDialog) return;
    $("#preview-title").textContent = m.previewTitle;
    previewFrame.src = m.url;
    $("#preview-external").href = m.url;
    previewFrame.style.width = "100%";
    for (const v of document.querySelectorAll("[data-vp]")) v.setAttribute("aria-pressed", String(v.dataset.vp === "100%"));
    previewDialog.showModal();
  });
}

// One-click copy email in Contact section
$("#copy-email-btn")?.addEventListener("click", async e => {
  const btn = e.currentTarget;
  try {
    await navigator.clipboard.writeText("surajreddychalamalla@gmail.com");
    btn.textContent = "surajreddychalamalla@gmail.com — Copied ✓";
    setTimeout(() => { btn.textContent = "surajreddychalamalla@gmail.com (Click to copy)"; }, 2200);
  } catch {
    location.href = "mailto:surajreddychalamalla@gmail.com";
  }
});

// Procedural 3D Studio Laptop Showcase (runs on Home)
const heroCanvas = $("#hero-3d");
if (heroCanvas) {
  const StudioDisplay3D = (() => {
    const finishes = {
      Obsidian: { top: [36, 56, 46], side: [20, 36, 29], deck: [46, 68, 56], keys: [24, 38, 31] },
      Silver:   { top: [218, 222, 214], side: [168, 174, 165], deck: [232, 235, 228], keys: [62, 74, 65] },
      Olive:    { top: [104, 124, 64], side: [76, 94, 46], deck: [118, 138, 78], keys: [38, 49, 28] }
    };
    function boxFaces(x0, y0, z0, x1, y1, z1, paletteKey) {
      return [
        { pts: [[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]], n: [0,1,0], p: paletteKey + "top" },
        { pts: [[x0,y0,z1],[x1,y0,z1],[x1,y0,z0],[x0,y0,z0]], n: [0,-1,0], p: paletteKey + "side" },
        { pts: [[x0,y0,z1],[x0,y1,z1],[x1,y1,z1],[x1,y0,z1]], n: [0,0,1], p: paletteKey + "side" },
        { pts: [[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z0]], n: [0,0,-1], p: paletteKey + "side" },
        { pts: [[x0,y0,z0],[x0,y1,z0],[x0,y1,z1],[x0,y0,z1]], n: [-1,0,0], p: paletteKey + "side" },
        { pts: [[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],[x1,y0,z0]], n: [1,0,0], p: paletteKey + "side" }
      ];
    }
    function rotY(p, a) { const c = Math.cos(a), s = Math.sin(a); return [p[0]*c + p[2]*s, p[1], -p[0]*s + p[2]*c]; }
    function rotX(p, a) { const c = Math.cos(a), s = Math.sin(a); return [p[0], p[1]*c - p[2]*s, p[1]*s + p[2]*c]; }

    function attach(canvas) {
      const ctx = canvas.getContext("2d");
      if (!ctx) return { turn(){}, finish(){} };
      let yaw = -0.48, pitch = 0.28, targetYaw = -0.48, finishName = "Obsidian";
      let dragging = false, lastX = 0, lastY = 0, raf = 0;

      const base = boxFaces(-1.15, -0.05, -0.78, 1.15, 0.03, 0.78, "base_");
      const keyboard = boxFaces(-0.92, 0.031, -0.58, 0.92, 0.04, 0.08, "keys_");
      const trackpad = boxFaces(-0.36, 0.031, 0.20, 0.36, 0.038, 0.65, "keys_");
      const lidTilt = -0.22;
      const rawLid = [
        ...boxFaces(-1.15, 0.02, -0.03, 1.15, 1.48, 0.03, "lid_"),
        { pts: [[-1.06, 0.12, 0.034],[1.06, 0.12, 0.034],[1.06, 1.40, 0.034],[-1.06, 1.40, 0.034]], n: [0,0,1], p: "screen" },
        { pts: [[-0.94, 0.86, 0.038],[0.94, 0.86, 0.038],[0.94, 1.28, 0.038],[-0.94, 1.28, 0.038]], n: [0,0,1], p: "ui_hero" },
        { pts: [[-0.94, 0.24, 0.038],[-0.36, 0.24, 0.038],[-0.36, 0.76, 0.038],[-0.94, 0.76, 0.038]], n: [0,0,1], p: "ui_card1" },
        { pts: [[-0.28, 0.24, 0.038],[0.30, 0.24, 0.038],[0.30, 0.76, 0.038],[-0.28, 0.76, 0.038]], n: [0,0,1], p: "ui_card2" },
        { pts: [[0.38, 0.24, 0.038],[0.94, 0.24, 0.038],[0.94, 0.76, 0.038],[0.38, 0.76, 0.038]], n: [0,0,1], p: "ui_card3" }
      ].map(f => ({
        pts: f.pts.map(pt => { const r = rotX(pt, lidTilt); return [r[0], r[1] + 0.03, r[2] - 0.75]; }),
        n: rotX(f.n, lidTilt),
        p: f.p
      }));
      const allFaces = [...base, ...keyboard, ...trackpad, ...rawLid];

      function shade(rgb, n) {
        const light = [0.45, 0.75, 0.48];
        const m = Math.hypot(...light);
        const dot = Math.max(0, (n[0]*light[0] + n[1]*light[1] + n[2]*light[2]) / m);
        const k = 0.56 + 0.48 * dot;
        return `rgb(${Math.min(255, rgb[0]*k|0)},${Math.min(255, rgb[1]*k|0)},${Math.min(255, rgb[2]*k|0)})`;
      }

      function draw() {
        raf = 0;
        if (Math.abs(targetYaw - yaw) > 0.002 && !dragging) { yaw += (targetYaw - yaw) * 0.14; schedule(); }
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = canvas.clientWidth, h = canvas.clientHeight;
        if (!w || !h) return;
        if (canvas.width !== w * dpr || canvas.height !== h * dpr) { canvas.width = w * dpr; canvas.height = h * dpr; }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        ctx.save();
        ctx.fillStyle = "rgba(23, 45, 35, 0.14)";
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.72, w * 0.27, h * 0.075, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const scale = Math.min(w, h) * 0.34;
        const cx = w * 0.5, cy = h * 0.62;
        const pal = finishes[finishName];

        const projected = allFaces.map(f => {
          const pts3 = f.pts.map(p => rotX(rotY(p, yaw), pitch));
          const n3 = rotX(rotY(f.n, yaw), pitch);
          const depth = pts3.reduce((s, p) => s + p[2], 0) / pts3.length;
          const pts2 = pts3.map(p => { const z = 4.8 / (4.8 - p[2]); return [cx + p[0]*scale*z, cy - p[1]*scale*z]; });
          return { pts2, n3, depth, p: f.p };
        }).sort((a, b) => a.depth - b.depth);

        for (const f of projected) {
          if (f.n3[2] < -0.18 && !f.p.startsWith("base_")) continue;
          ctx.beginPath();
          f.pts2.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
          ctx.closePath();
          if (f.p === "screen") ctx.fillStyle = "#f8f7f0";
          else if (f.p === "ui_hero") ctx.fillStyle = "#204c37";
          else if (f.p === "ui_card1") ctx.fillStyle = "#de672f";
          else if (f.p === "ui_card2") ctx.fillStyle = "#687c40";
          else if (f.p === "ui_card3") ctx.fillStyle = "#172d23";
          else if (f.p === "keys_top" || f.p === "keys_side") ctx.fillStyle = shade(pal.keys, f.n3);
          else if (f.p.endsWith("top")) ctx.fillStyle = shade(f.p.startsWith("base_") ? pal.deck : pal.top, f.n3);
          else ctx.fillStyle = shade(pal.side, f.n3);
          ctx.fill();
        }
      }

      function schedule() { if (!raf) raf = requestAnimationFrame(draw); }
      canvas.addEventListener("pointerdown", e => { dragging = true; lastX = e.clientX; lastY = e.clientY; canvas.setPointerCapture(e.pointerId); });
      canvas.addEventListener("pointermove", e => {
        if (!dragging) return;
        yaw += (e.clientX - lastX) * 0.012; targetYaw = yaw;
        pitch = Math.max(-0.15, Math.min(0.65, pitch + (e.clientY - lastY) * 0.008));
        lastX = e.clientX; lastY = e.clientY; schedule();
      });
      canvas.addEventListener("pointerup", () => { dragging = false; });
      window.addEventListener("resize", schedule);
      schedule();

      return {
        turn() { targetYaw += Math.PI / 3; schedule(); },
        finish(name) { if (finishes[name]) { finishName = name; schedule(); } }
      };
    }
    return { attach };
  })();

  const hero3d = StudioDisplay3D.attach(heroCanvas);
  $("[data-turn]")?.addEventListener("click", () => hero3d.turn());
  for (const btn of document.querySelectorAll("[data-hero-finish]")) {
    btn.addEventListener("click", () => {
      hero3d.finish(btn.dataset.heroFinish);
      for (const b of document.querySelectorAll("[data-hero-finish]")) b.setAttribute("aria-pressed", String(b === btn));
    });
  }
}

// Work page filter + search
let currentFilter = "all", currentSearch = "";
const allCards = Array.from(document.querySelectorAll("#project-grid .project"));
function applyProjectVisibility() {
  const q = currentSearch.trim().toLowerCase();
  allCards.forEach(card => {
    const catOk = currentFilter === "all" || card.dataset.cat === currentFilter;
    const titleText = card.querySelector("[data-preview-title]")?.dataset.previewTitle || "";
    const searchOk = !q || `${card.textContent} ${titleText}`.toLowerCase().includes(q);
    card.hidden = !(catOk && searchOk);
  });
}
for (const tab of document.querySelectorAll("[data-filter]")) {
  tab.addEventListener("click", () => {
    currentFilter = tab.dataset.filter;
    for (const t of document.querySelectorAll("[data-filter]")) t.setAttribute("aria-pressed", String(t === tab));
    applyProjectVisibility();
  });
}
$("#work-search")?.addEventListener("input", e => { currentSearch = e.target.value; applyProjectVisibility(); });

// Process tabs (Home / About)
const processSteps = [
  ["01 · Discovery & Structure", "Mapping customer journeys, product taxonomy, and clear conversion goals before writing a single line of code."],
  ["02 · Editorial Interface", "Crafting responsive layouts, expressive typography, and zero-bloat interactions that load in under a second."],
  ["03 · Store & Admin Flows", "Building real shopping bags, inventory controls, and owner dashboards tailored to how your team actually works."],
  ["04 · Launch & Speed", "Shipping accessible, SEO-ready builds with clean handoff documentation and production hosting."]
];
for (const tab of document.querySelectorAll("[data-step]")) {
  tab.addEventListener("click", () => {
    const [heading, copy] = processSteps[Number(tab.dataset.step)];
    for (const t of document.querySelectorAll("[data-step]")) t.setAttribute("aria-pressed", String(t === tab));
    $("#process-panel").innerHTML = "<strong>" + heading + "</strong><p>" + copy + "</p>";
  });
}

// Live preview modal
const previewDialog = $("#preview-dialog");
const previewFrame = $("#preview-frame");
const previewBtns = Array.from(document.querySelectorAll("[data-preview]"));
let previewIndex = 0;

function openPreviewAt(idx) {
  if (!previewDialog || !previewBtns.length) return;
  previewIndex = (idx + previewBtns.length) % previewBtns.length;
  const btn = previewBtns[previewIndex];
  $("#preview-title").textContent = btn.dataset.previewTitle;
  previewFrame.src = btn.dataset.preview;
  $("#preview-external").href = btn.dataset.preview;
  previewFrame.style.width = "100%";
  for (const v of document.querySelectorAll("[data-vp]")) v.setAttribute("aria-pressed", String(v.dataset.vp === "100%"));
  if (!previewDialog.open) previewDialog.showModal();
}

previewBtns.forEach((btn, idx) => {
  btn.addEventListener("click", () => openPreviewAt(idx));
  const poster = btn.closest(".project")?.querySelector(".poster");
  poster?.addEventListener("click", e => { e.preventDefault(); openPreviewAt(idx); });
});
$("#preview-prev")?.addEventListener("click", () => {
  if (previewBtns.length) openPreviewAt(previewIndex - 1);
  else if (hsTabs.length) {
    const prev = (activeHs - 1 + hsTabs.length) % hsTabs.length;
    hsTabs[prev].click();
    $("#hs-preview").click();
  }
});
$("#preview-next")?.addEventListener("click", () => {
  if (previewBtns.length) openPreviewAt(previewIndex + 1);
  else if (hsTabs.length) {
    const next = (activeHs + 1) % hsTabs.length;
    hsTabs[next].click();
    $("#hs-preview").click();
  }
});
for (const vp of document.querySelectorAll("[data-vp]")) {
  vp.addEventListener("click", () => {
    previewFrame.style.width = vp.dataset.vp;
    for (const v of document.querySelectorAll("[data-vp]")) v.setAttribute("aria-pressed", String(v === vp));
  });
}
previewDialog?.addEventListener("close", () => { previewFrame.src = "about:blank"; });

// Enquiry brief modal
const brief = $("#brief-dialog");
const form = $("#brief-form");
const recipient = "surajreddychalamalla@gmail.com";

for (const button of document.querySelectorAll("[data-close]")) {
  button.addEventListener("click", () => button.closest("dialog").close());
}
$("[data-brief]")?.addEventListener("click", () => {
  form.elements.kind.value = "Business website";
  $("#form-status").textContent = "";
  brief.showModal();
});
$("#brief-goals")?.addEventListener("input", e => {
  $("#char-count").textContent = e.target.value.length + " / 1500";
});

// Services Scope & Price Estimator
let estSpeedMult = 1;
let estCur = "USD";
const curRates = {
  USD: { sym: "$", rate: 1, round: 50, locale: "en-US" },
  INR: { sym: "₹", rate: 84, round: 500, locale: "en-IN" },
  EUR: { sym: "€", rate: 0.92, round: 50, locale: "en-US" }
};

function fmtMoney(usdAmount) {
  const c = curRates[estCur];
  const val = Math.round((usdAmount * c.rate) / c.round) * c.round;
  return c.sym + val.toLocaleString(c.locale);
}

function getEstimateData() {
  const checked = Array.from(document.querySelectorAll("#est-options input:checked"));
  const addons = Array.from(document.querySelectorAll("#est-addons input:checked"));
  const all = [...checked, ...addons];
  const pages = Number($("#est-pages")?.value || 4);
  const rawDays = all.reduce((sum, el) => sum + Number(el.dataset.days), 0) + Math.ceil(pages * 0.5);
  const days = Math.max(3, Math.round(rawDays * estSpeedMult));
  const basePrice = all.reduce((sum, el) => sum + Number(el.dataset.price || 0), 0) + pages * 45;
  const rushFee = estSpeedMult < 1 ? 1.25 : 1;
  const lowUsd = Math.round((basePrice * rushFee) / 50) * 50;
  const highUsd = Math.round((lowUsd * 1.28) / 50) * 50;
  const speedLabel = estSpeedMult < 1 ? "Express" : "Standard";
  const modules = all.map(c => c.value);
  const launch = new Date(Date.now() + days * 86400000);
  const launchStr = launch.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return { pages, days, lowUsd, highUsd, speedLabel, modules, launchStr, hasCore: checked.length > 0 };
}

function updateEstimate() {
  if (!$("#est-options")) return;
  const d = getEstimateData();
  $("#est-pages-val").textContent = d.pages + (d.pages === 1 ? " page" : " pages");
  $("#est-days").textContent = d.modules.length ? d.days + " days" : "Select options";
  $("#est-launch-date").textContent = d.modules.length ? "Target launch: " + d.launchStr : "Pick modules to calculate";
  $("#est-price").textContent = d.modules.length ? fmtMoney(d.lowUsd) + " – " + fmtMoney(d.highUsd) : fmtMoney(0);
  const half = d.modules.length ? fmtMoney(d.lowUsd / 2) + "+" : fmtMoney(0);
  $("#est-deposit").textContent = half;
  $("#est-final").textContent = half;
  $("#est-list").textContent = d.modules.length
    ? d.pages + " pages · " + d.speedLabel + " · " + d.modules.join(", ")
    : "Choose at least one module above.";
}

const estPresets = {
  starter: { pages: 4, checks: [0, 5] },
  store:   { pages: 6, checks: [0, 1, 2, 5] },
  portal:  { pages: 8, checks: [0, 2, 3, 4, 5] }
};
document.querySelectorAll("[data-preset]").forEach(btn => {
  btn.addEventListener("click", () => {
    const p = estPresets[btn.dataset.preset];
    if (!p) return;
    document.querySelectorAll("[data-preset]").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
    if ($("#est-pages")) $("#est-pages").value = p.pages;
    const boxes = document.querySelectorAll("#est-options input");
    boxes.forEach((box, idx) => { box.checked = p.checks.includes(idx); });
    updateEstimate();
  });
});
document.querySelectorAll("[data-cur]").forEach(btn => {
  btn.addEventListener("click", () => {
    estCur = btn.dataset.cur;
    document.querySelectorAll("[data-cur]").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
    updateEstimate();
  });
});
$("#est-speed")?.addEventListener("click", e => {
  const btn = e.target.closest("[data-speed]");
  if (!btn) return;
  estSpeedMult = Number(btn.dataset.speed);
  $("#est-speed").querySelectorAll("[data-speed]").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
  updateEstimate();
});
$("#est-pages")?.addEventListener("input", updateEstimate);
$("#est-options")?.addEventListener("change", updateEstimate);
$("#est-addons")?.addEventListener("change", updateEstimate);

function buildScopeText() {
  const d = getEstimateData();
  return [
    "FSTACK — PROJECT SCOPE ESTIMATE",
    "Prepared for: Prospective Client",
    "Studio: FStack (Chikku Reddy · surajreddychalamalla@gmail.com)",
    "----------------------------------------",
    `Pages / Views: ${d.pages}`,
    `Delivery Speed: ${d.speedLabel} (~${d.days} days, Target Launch: ${d.launchStr})`,
    `Estimated Investment (${estCur}): ${fmtMoney(d.lowUsd)} – ${fmtMoney(d.highUsd)}`,
    `Milestones: 50% Deposit (${fmtMoney(d.lowUsd / 2)}+) / 50% On Launch`,
    `Included Modules: ${d.modules.join(", ") || "Custom website"}`
  ].join("\n");
}

$("#est-copy")?.addEventListener("click", async e => {
  try {
    await navigator.clipboard.writeText(buildScopeText());
    const btn = e.currentTarget;
    btn.textContent = "Scope copied ✓";
    setTimeout(() => { btn.textContent = "Copy scope summary"; }, 2000);
  } catch {}
});
$("#est-download")?.addEventListener("click", () => {
  const blob = new Blob([buildScopeText()], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "FStack-Project-Estimate.txt";
  a.click();
  URL.revokeObjectURL(url);
});
$("#est-send")?.addEventListener("click", () => {
  const d = getEstimateData();
  $("#brief-goals").value = `Scope estimate (${estCur}): ${d.pages} pages (${d.speedLabel} · ~${d.days} days · ${fmtMoney(d.lowUsd)}–${fmtMoney(d.highUsd)}).\nModules: ${d.modules.join(", ") || "Custom website"}.`;
  $("#char-count").textContent = $("#brief-goals").value.length + " / 1500";
  $("#form-status").textContent = "";
  brief.showModal();
});
updateEstimate();

function briefText() {
  const data = new FormData(form);
  return ["Hi Chikku,", "", data.get("goals").trim(), "", "Website type: " + data.get("kind"), "", "From: " + data.get("name").trim(), "Reply to: " + data.get("email").trim()].join("\n");
}
form?.addEventListener("submit", event => {
  event.preventDefault();
  const subject = "Website enquiry — " + form.elements.kind.value;
  location.href = "mailto:" + recipient + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(briefText());
  $("#form-status").textContent = "If your email app didn’t open, copy the brief and email it to the address below.";
});
$("#copy-brief")?.addEventListener("click", async () => {
  if (!form.reportValidity()) return;
  const value = briefText();
  try {
    if (!navigator.clipboard) throw new Error("Clipboard unavailable");
    await navigator.clipboard.writeText(value);
    $("#form-status").textContent = "Brief copied. Paste it into an email to Chikku.";
  } catch {
    let copy = $("#manual-copy");
    if (!copy) {
      copy = document.createElement("textarea");
      copy.id = "manual-copy";
      copy.readOnly = true;
      copy.setAttribute("aria-label", "Project brief to copy");
      $("#form-status").after(copy);
    }
    copy.value = value; copy.focus(); copy.select();
    $("#form-status").textContent = "Select and copy the brief below.";
  }
});
brief?.addEventListener("close", () => $("#manual-copy")?.remove());

// FStack Smart Concierge Chatbot (injected on every page)
(() => {
  const fab = document.createElement("button");
  fab.type = "button";
  fab.className = "chat-fab";
  fab.setAttribute("aria-expanded", "false");
  fab.innerHTML = '<i></i><span>Ask AI</span>';

  const box = document.createElement("section");
  box.className = "chat-box";
  box.hidden = true;
  box.setAttribute("aria-label", "FStack Assistant");
  box.innerHTML = `
    <div class="chat-head">
      <div><strong>FStack Assistant</strong><small>Chikku Reddy’s Studio · Online</small></div>
      <div class="chat-head-actions">
        <button type="button" class="chat-reset" title="Reset chat" aria-label="Reset chat">↺</button>
        <button type="button" class="chat-close" aria-label="Close chat">×</button>
      </div>
    </div>
    <div class="chat-log" id="chat-log"></div>
    <div class="chat-chips" id="chat-chips"></div>
    <form class="chat-form" id="chat-form">
      <input type="text" id="chat-input" placeholder="Ask about stores, booking sites, timelines..." autocomplete="off" required maxlength="240">
      <button type="submit">Send</button>
    </form>
  `;

  document.body.append(fab, box);
  const log = $("#chat-log");
  const chipsEl = $("#chat-chips");
  let lastTopic = "";

  const defaultChips = [
    ["store", "I need an online store"],
    ["booking", "Booking / service site"],
    ["timeline", "Pricing & timeline"],
    ["hire", "Start a project"]
  ];

  function setChips(list) {
    chipsEl.innerHTML = list.map(([q, label]) => `<button type="button" class="chat-chip" data-q="${q}">${label}</button>`).join("");
  }

  function addMsg(html, who) {
    const div = document.createElement("div");
    div.className = "chat-msg " + who;
    div.innerHTML = html;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
  }

  function previewAction(url, title, label) {
    return `<button type="button" class="chat-cta" data-chat-preview="${url}" data-chat-title="${title}">${label} ↗</button>`;
  }

  function showGreeting() {
    log.innerHTML = "";
    lastTopic = "";
    addMsg("Hi! I’m the <strong>FStack Assistant</strong>. What kind of website are you looking to launch—an online store, a booking site, or a custom portal?", "bot");
    setChips(defaultChips);
  }
  showGreeting();

  function replyTo(raw) {
    const q = raw.toLowerCase();
    const typing = document.createElement("div");
    typing.className = "chat-msg bot chat-typing";
    typing.innerHTML = "<span></span><span></span><span></span>";
    log.appendChild(typing);
    log.scrollTop = log.scrollHeight;

    setTimeout(() => {
      typing.remove();

      if (q.includes("fashion") || q.includes("boutique") || q.includes("clothing") || q.includes("muse")) {
        lastTopic = "Luxury Fashion Storefront (Muse Dept.)";
        addMsg("For fashion &amp; apparel, <strong>Muse Dept.</strong> is our flagship sub-300ms storefront with a slide-out bag, promo codes, and inventory admin.<br>" + previewAction("http://localhost:4001", "Muse Dept. — Storefront", "Preview Muse Dept."), "bot");
        setChips([["admin", "How does admin work?"], ["timeline", "Timeline & launch"], ["hire", "Book a similar store"]]);
        return;
      }
      if (q.includes("shoe") || q.includes("footwear") || q.includes("stride") || q.includes("sport")) {
        lastTopic = "Footwear Storefront (STRIDE Athletics)";
        addMsg("Check out <strong>STRIDE Athletics</strong>—a full-stack footwear storefront backed by SQLite with live product publishing and order review.<br>" + previewAction("http://127.0.0.1:3000/", "STRIDE Athletics — Storefront", "Preview STRIDE Athletics"), "bot");
        setChips([["admin", "See admin features"], ["timeline", "Timeline & launch"], ["hire", "Book this build"]]);
        return;
      }
      if (q.includes("electronic") || q.includes("estore") || q.includes("flash") || q.includes("tech")) {
        lastTopic = "Electronics Storefront (Estore)";
        addMsg("<strong>Estore</strong> is a precision electronics flash-drop storefront with dark mode, spec comparison, and an ops console.<br>" + previewAction("http://localhost:4002", "Estore — Storefront", "Preview Estore"), "bot");
        setChips([["timeline", "Timeline & launch"], ["hire", "Book this build"]]);
        return;
      }
      if (q.includes("travel") || q.includes("stay") || q.includes("hotel") || q.includes("touchtree")) {
        lastTopic = "Interactive Travel Atlas (TouchTree)";
        addMsg("<strong>TouchTree</strong> features an interactive 3D travel atlas, date &amp; mood discovery, and curated stays.<br>" + previewAction("http://localhost:4019", "TouchTree", "Preview TouchTree"), "bot");
        setChips([["booking", "Other booking sites"], ["hire", "Book a travel site"]]);
        return;
      }
      if (q.includes("real estate") || q.includes("property") || q.includes("urbannest")) {
        lastTopic = "Real Estate Portal";
        addMsg("<strong>UrbanNest</strong> (Real Estate) includes interactive property comparisons, mortgage calculators, and tour lead capture.<br>" + previewAction("http://localhost:4004", "UrbanNest Real Estate", "Preview UrbanNest"), "bot");
        setChips([["timeline", "Timeline & launch"], ["hire", "Book a portal"]]);
        return;
      }
      if (q.includes("solar") || q.includes("energy") || q.includes("battery") || q.includes("ev") || q.includes("helios")) {
        lastTopic = "CleanTech Solar Platform (Helios Home)";
        addMsg("<strong>Helios Home</strong> features an interactive 24-hour energy flow simulation, 30% Federal ITC ROI calculator, and live site-survey dispatch.<br>" + previewAction("http://localhost:4007", "Helios Home Energy", "Preview Helios Home"), "bot");
        setChips([["admin", "See ops desk"], ["timeline", "Timeline & launch"], ["hire", "Book a CleanTech site"]]);
        return;
      }
      if (q.includes("medical") || q.includes("hospital") || q.includes("clinic") || q.includes("doctor") || q.includes("aurelia")) {
        lastTopic = "Hospital Booking Portal (Aurelia Medical Center)";
        addMsg("<strong>Aurelia Medical Center</strong> is our Next.js hospital portal featuring interactive anatomical triage, live specialist slot booking, QR passes, and a synced ops desk.<br>" + previewAction("http://localhost:4006", "Aurelia Medical Center", "Preview Aurelia Medical"), "bot");
        setChips([["admin", "See ops console"], ["timeline", "Timeline & launch"], ["hire", "Book a booking portal"]]);
        return;
      }
      if (q.includes("grocery") || q.includes("food") || q.includes("freshbasket")) {
        lastTopic = "Grocery Storefront (FreshBasket)";
        addMsg("<strong>FreshBasket</strong> is a full-stack online grocery store with 68 products, shoppable recipes, slot checkout, and store dashboard.<br>" + previewAction("http://localhost:4020", "FreshBasket", "Preview FreshBasket"), "bot");
        setChips([["timeline", "Timeline & launch"], ["hire", "Book a store"]]);
        return;
      }
      if (q.includes("store") || q.includes("shop") || q.includes("ecommerce") || q.includes("e-commerce")) {
        lastTopic = "Custom E-Commerce Storefront";
        addMsg("FStack features <strong>live custom storefronts</strong> including Muse Dept., STRIDE Athletics, Estore, SONIQ X1 Pro, and FreshBasket. Which niche fits you best?", "bot");
        setChips([["fashion", "Fashion / Boutique"], ["shoe", "Footwear / Sports"], ["electronic", "Electronics"], ["work", "Browse all 9"]]);
        return;
      }
      if (q.includes("booking") || q.includes("service") || q.includes("appointment")) {
        lastTopic = "Booking & Service Website";
        addMsg("We build tailored booking &amp; reservation platforms for <strong>hospitals, travel, real estate, and marketplaces</strong>. Pick one to preview:", "bot");
        setChips([["medical", "Hospital & Clinic"], ["solar", "Solar & CleanTech"], ["travel", "3D Travel Atlas"], ["work", "Browse all 9"]]);
        return;
      }
      if (q.includes("admin") || q.includes("dashboard") || q.includes("manage") || q.includes("inventory")) {
        addMsg("Yes! Every store &amp; portal can include an <strong>Owner Admin Console</strong> to update products, stock, pricing, and fulfill orders without touching code.<br><a href=\"work.html\">See Live Builds →</a>", "bot");
        setChips([["timeline", "Timeline & pricing"], ["hire", "Start a project"]]);
        return;
      }
      if (q.includes("time") || q.includes("long") || q.includes("fast") || q.includes("price") || q.includes("cost") || q.includes("estimate") || q.includes("quote")) {
        addMsg("Editorial sites &amp; storefronts typically launch in <strong>5–10 days</strong>; full-stack portals take 2–3 weeks. Use our estimator for your exact scope:<br><a href=\"services.html\">Open Scope Estimator →</a>", "bot");
        setChips([["hire", "Request a quote"], ["work", "See live work"]]);
        return;
      }
      if (q.includes("host") || q.includes("deploy") || q.includes("domain") || q.includes("vercel") || q.includes("seo")) {
        addMsg("Every FStack build is deployment-ready for <strong>Vercel or Cloudflare</strong> with custom domain setup, clean meta tags, and fast mobile performance.", "bot");
        setChips([["timeline", "Timeline & pricing"], ["hire", "Start a project"]]);
        return;
      }
      if (q.includes("work") || q.includes("example") || q.includes("portfolio")) {
        addMsg("You can test all <strong>9 live builds</strong> with interactive Desktop/Tablet/Mobile previews on our Work page:<br><a href=\"work.html\">Browse all 9 builds →</a>", "bot");
        setChips(defaultChips);
        return;
      }
      if (q.includes("hire") || q.includes("start") || q.includes("contact") || q.includes("book")) {
        addMsg("Awesome! Click below to send Chikku your project brief" + (lastTopic ? ` (pre-filled with <strong>${lastTopic}</strong>)` : "") + ":<br><button type=\"button\" class=\"chat-cta\" id=\"chat-open-brief\">Open project brief ↗</button>", "bot");
        return;
      }
      addMsg("I can help you explore <strong>stores</strong>, <strong>booking sites</strong>, <strong>admin consoles</strong>, or <strong>launch timelines</strong>—or connect you directly with Chikku.<br><button type=\"button\" class=\"chat-cta\" id=\"chat-open-brief\">Message Chikku ↗</button>", "bot");
      setChips(defaultChips);
    }, 280);
  }

  function toggleChat(open) {
    const show = typeof open === "boolean" ? open : box.hidden;
    box.hidden = !show;
    fab.setAttribute("aria-expanded", String(show));
    if (show) $("#chat-input").focus();
  }

  fab.addEventListener("click", () => toggleChat());
  box.querySelector(".chat-close").addEventListener("click", () => toggleChat(false));
  box.querySelector(".chat-reset").addEventListener("click", showGreeting);

  chipsEl.addEventListener("click", e => {
    const chip = e.target.closest("[data-q]");
    if (!chip) return;
    const label = chip.textContent;
    addMsg(label, "user");
    replyTo(chip.dataset.q + " " + label);
  });

  $("#chat-form").addEventListener("submit", e => {
    e.preventDefault();
    const input = $("#chat-input");
    const val = input.value.trim();
    if (!val) return;
    input.value = "";
    addMsg(val.replace(/[<>&"]/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c])), "user");
    replyTo(val);
  });

  log.addEventListener("click", e => {
    const prevBtn = e.target.closest("[data-chat-preview]");
    if (prevBtn && previewDialog) {
      $("#preview-title").textContent = prevBtn.dataset.chatTitle;
      previewFrame.src = prevBtn.dataset.chatPreview;
      $("#preview-external").href = prevBtn.dataset.chatPreview;
      previewFrame.style.width = "100%";
      for (const v of document.querySelectorAll("[data-vp]")) v.setAttribute("aria-pressed", String(v.dataset.vp === "100%"));
      previewDialog.showModal();
      return;
    }
    if (e.target.id === "chat-open-brief" && brief) {
      toggleChat(false);
      if (lastTopic && $("#brief-goals")) {
        $("#brief-goals").value = "Interested in: " + lastTopic + ".";
        $("#char-count").textContent = $("#brief-goals").value.length + " / 1500";
      }
      $("#form-status").textContent = "";
      brief.showModal();
    }
  });
})();

// 1. Light / Dark Forest Theme Toggle (all pages)
(() => {
  const root = document.documentElement;
  const saved = localStorage.getItem("fstack.theme");
  if (saved === "dark") root.setAttribute("data-theme", "dark");
  const nav = $(".site-header nav");
  if (!nav) return;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "theme-toggle";
  const syncLabel = () => {
    const dark = root.getAttribute("data-theme") === "dark";
    btn.textContent = dark ? "☀ Light" : "☾ Dark";
    btn.setAttribute("aria-pressed", String(dark));
  };
  syncLabel();
  btn.addEventListener("click", () => {
    const dark = root.getAttribute("data-theme") === "dark";
    if (dark) { root.removeAttribute("data-theme"); localStorage.setItem("fstack.theme", "light"); }
    else { root.setAttribute("data-theme", "dark"); localStorage.setItem("fstack.theme", "dark"); }
    syncLabel();
  });
  nav.appendChild(btn);
})();

// 2. Scroll Reveal & Proof Strip Count-Up
(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const targets = document.querySelectorAll(".pillar, .matcher, .review-card, .case-card, .service-card, .cmp-box");
  targets.forEach(el => el.classList.add("reveal"));
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  targets.forEach(el => io.observe(el));

  const proof = $(".proof-strip");
  if (proof) {
    const pio = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      pio.disconnect();
      const nums = proof.querySelectorAll(".proof-item strong");
      const animateNum = (el, end, prefix, suffix) => {
        const start = performance.now();
        const step = now => {
          const p = Math.min(1, (now - start) / 700);
          el.textContent = prefix + Math.round(end * p) + suffix;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      };
      if (nums[0]) animateNum(nums[0], 9, "", "");
      if (nums[1]) animateNum(nums[1], 300, "< ", "ms");
      if (nums[3]) animateNum(nums[3], 100, "", "%");
    }, { threshold: 0.25 });
    pio.observe(proof);
  }
})();

// 3. Auto-advance Hero Showcase + Keyboard Prev/Next in Preview Modal
if (hsTabs.length) {
  let hsPaused = false;
  const showcase = $(".hero-showcase");
  showcase?.addEventListener("mouseenter", () => { hsPaused = true; });
  showcase?.addEventListener("mouseleave", () => { hsPaused = false; });
  setInterval(() => {
    if (!hsPaused && !previewDialog?.open) {
      hsTabs[(activeHs + 1) % hsTabs.length].click();
    }
  }, 5000);
}
document.addEventListener("keydown", e => {
  if (!previewDialog?.open) return;
  if (e.key === "ArrowLeft") $("#preview-prev")?.click();
  if (e.key === "ArrowRight") $("#preview-next")?.click();
});

// 4. Interactive Template vs. FStack Comparison Slider
const cmpRange = $("#cmp-range");
if (cmpRange) {
  const before = $("#cmp-before"), after = $("#cmp-after"), readout = $("#cmp-readout");
  cmpRange.addEventListener("input", () => {
    const v = Number(cmpRange.value);
    before.style.opacity = String(Math.max(0.35, v / 100 + 0.25));
    after.style.opacity = String(Math.max(0.35, (100 - v) / 100 + 0.25));
    readout.textContent = v + "% Template · " + (100 - v) + "% FStack";
  });
}

// 5. Inline Contact Page Brief Form (contact.html)
const inlineForm = $("#inline-brief-form");
if (inlineForm) {
  const pillState = { budget: "$500 – $1,500", timeline: "ASAP (5–7 days)" };
  document.querySelectorAll("[data-pill-group]").forEach(group => {
    const key = group.dataset.pillGroup;
    group.addEventListener("click", e => {
      const btn = e.target.closest(".choice-pill");
      if (!btn) return;
      pillState[key] = btn.textContent.trim();
      group.querySelectorAll(".choice-pill").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
    });
  });

  $("#inline-goals")?.addEventListener("input", e => {
    $("#inline-char-count").textContent = e.target.value.length + " / 1500";
  });

  $("#contact-open-chat")?.addEventListener("click", () => {
    $(".chat-fab")?.click();
  });

  function inlineBriefText() {
    const data = new FormData(inlineForm);
    return [
      "Hi Chikku,",
      "",
      data.get("goals").trim(),
      "",
      "Website type: " + data.get("kind"),
      "Budget: " + pillState.budget,
      "Timeline: " + pillState.timeline,
      "",
      "From: " + data.get("name").trim(),
      "Reply to: " + data.get("email").trim()
    ].join("\n");
  }

  inlineForm.addEventListener("submit", e => {
    e.preventDefault();
    const subject = "FStack Enquiry — " + inlineForm.elements.kind.value + " (" + pillState.budget + ")";
    location.href = "mailto:surajreddychalamalla@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(inlineBriefText());
    $("#inline-receipt").hidden = false;
    $("#inline-receipt-text").textContent = "Opening your email draft for " + inlineForm.elements.kind.value + " (" + pillState.budget + " · " + pillState.timeline + "). You can also click Copy brief.";
  });

  $("#inline-copy-brief")?.addEventListener("click", async () => {
    if (!inlineForm.reportValidity()) return;
    try {
      await navigator.clipboard.writeText(inlineBriefText());
      $("#inline-receipt").hidden = false;
      $("#inline-receipt-text").textContent = "Project brief copied to clipboard ✓ — paste into an email to surajreddychalamalla@gmail.com.";
    } catch {
      $("#inline-receipt").hidden = false;
      $("#inline-receipt-text").textContent = "Email surajreddychalamalla@gmail.com directly with your brief.";
    }
  });
}

// 6. Local Watchdog Agent Footer Connection (active on localhost)
(() => {
  const host = location.hostname;
  if (host !== "localhost" && host !== "127.0.0.1") return;
  const footer = $("footer.wrap");
  if (!footer) return;

  const pill = document.createElement("a");
  pill.className = "watchdog-pill";
  pill.href = "http://127.0.0.1:4300/";
  pill.target = "_blank";
  pill.rel = "noopener";
  pill.hidden = true;
  footer.insertBefore(pill, footer.lastElementChild);

  async function refreshWatchdog() {
    try {
      const res = await fetch("http://127.0.0.1:4300/api/health", { signal: AbortSignal.timeout(1500) });
      if (!res.ok) return;
      const data = await res.json();
      const s = data.summary || {};
      const stateLabel = s.openIncidents > 0 ? `${s.openIncidents} issue(s)` : `${s.up}/${s.total} online`;
      pill.dataset.health = data.overallHealth || "OPERATIONAL";
      pill.innerHTML = `<i></i>Watchdog: ${stateLabel} · Dashboard ↗`;
      pill.hidden = false;
    } catch {
      pill.hidden = true;
    }
  }

  refreshWatchdog();
  setInterval(refreshWatchdog, 30000);
})();
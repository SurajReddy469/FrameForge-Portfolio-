const SITES = [
  // Pinned Main Showcase
  {
    id: "suraj-main-portfolio",
    name: "SurajMainPortfolio",
    category: "core",
    port: "3005",
    url: "http://localhost:3005/",
    stack: "Next.js 16 · GSAP · Lenis",
    rating: "8.8/10 Craft",
    pinned: true,
    summary: "Pinned main showcase portfolio built with Next.js 16, GSAP choreography, and Lenis smooth scroll."
  },
  // Core Flagships & Portfolios
  {
    id: "helios-home",
    name: "Helios Home",
    category: "core",
    port: "4007",
    url: "http://localhost:4007/",
    adminUrl: "http://localhost:4007/admin/",
    stack: "Next.js 16 · Motion",
    rating: "9.4/10",
    summary: "Nordic daylight residential solar, battery storage & EV configurator with 24h flow studio and ITC calculator."
  },
  {
    id: "aurelia-medical",
    name: "Aurelia Medical Center",
    category: "core",
    port: "4006",
    url: "http://localhost:4006/",
    adminUrl: "http://localhost:4006/admin/",
    stack: "Next.js 16 · Framer Motion",
    rating: "9.3/10",
    summary: "Hospital booking portal with anatomical SVG triage body map, live slot matrix, and QR boarding passes."
  },
  {
    id: "aag",
    name: "AAG — The Art of Fire",
    category: "core",
    port: "4008",
    url: "http://localhost:4008/",
    adminUrl: "http://localhost:4008/admin",
    stack: "React 19 · GSAP · Lenis",
    rating: "9.4/10",
    summary: "Atmospheric fine-dining showcase featuring streaming fire video hero, 15-item seasonal menu, seating selector, and Maître d’ /admin."
  },
  {
    id: "muse-dept",
    name: "Muse Dept.",
    category: "core",
    port: "4001",
    url: "http://localhost:4001/",
    adminUrl: "http://localhost:4001/manage",
    stack: "Editorial Vanilla JS",
    rating: "8.9/10",
    summary: "12-piece luxury fashion atelier with cursor zoom, color variants, editorial look builder, and Fit Quiz."
  },
  {
    id: "touchtree",
    name: "TouchTree",
    category: "core",
    port: "4019",
    url: "http://localhost:4019/",
    adminUrl: "http://localhost:4019/admin/",
    stack: "Next.js · React Three Fiber",
    rating: "8.7/10",
    summary: "Interactive 3D architectural stays atlas with spatial globe navigation and reservation admin."
  },
  {
    id: "stride-athletics",
    name: "STRIDE Athletics",
    category: "core",
    port: "3000",
    url: "http://127.0.0.1:3000/",
    adminUrl: "http://127.0.0.1:3000/admin",
    stack: "Node · SQLite Backend",
    rating: "8.5/10",
    summary: "Full-stack performance footwear store backed by SQLite persistence and synced inventory console."
  },
  {
    id: "freshbasket",
    name: "FreshBasket",
    category: "core",
    port: "4020",
    url: "http://localhost:4020/",
    stack: "React · Vite",
    rating: "8.2/10",
    summary: "Organic grocery storefront with 68 curated items, shoppable recipe bundles, and cart checkout."
  },
  {
    id: "urbannest",
    name: "UrbanNest Real Estate",
    category: "core",
    port: "4004",
    url: "http://localhost:4004/",
    adminUrl: "http://localhost:4004/admin",
    stack: "React · Vite SPA",
    rating: "7.7/10",
    summary: "Luxury property portal with mortgage estimator, property comparison modal, and listing manager."
  },
  {
    id: "soniq-x1-pro",
    name: "SONIQ X1 Pro",
    category: "core",
    port: "4003",
    url: "http://localhost:4003/",
    adminUrl: "http://localhost:4003/admin/",
    stack: "Next.js Static Export",
    rating: "7.2/10",
    summary: "Acoustic hardware product launch page with spatial sound specs, editions selector, and order admin."
  },
  {
    id: "estore",
    name: "Estore Electronics",
    category: "core",
    port: "4002",
    url: "http://localhost:4002/",
    adminUrl: "http://localhost:4002/admin.html",
    stack: "Static JS · Tailwind",
    rating: "6.6/10",
    summary: "Flash-sale consumer tech storefront with quick-view variant swatches, wishlist, checkout, and admin."
  },
  {
    id: "fstack-portfolio",
    name: "FStack-Portfolio Hub",
    category: "core",
    port: "4000",
    url: "http://localhost:4000/FStack-Portfolio/Suraj-Portfolio.html",
    stack: "Editorial HTML · CSS · JS",
    rating: "7.8/10",
    summary: "Client-ready studio portfolio with interactive Scope Estimator, preview modal, and 9 wired case cards."
  },

  // Archived Portfolio-1 Builds (8)
  {
    id: "atelierforma",
    name: "Atelier Forma",
    category: "archived",
    port: "4101",
    url: "http://localhost:4101/",
    stack: "Vite · Static Dist",
    summary: "Architectural furniture and sculptural interior objects storefront."
  },
  {
    id: "aurabotanica",
    name: "Aura Botanica",
    category: "archived",
    port: "4102",
    url: "http://localhost:4102/",
    stack: "Vite · Static Dist",
    summary: "Botanical apothecary and clean skincare e-commerce storefront."
  },
  {
    id: "canvascurator",
    name: "Canvas Curator",
    category: "archived",
    port: "4103",
    url: "http://localhost:4103/",
    stack: "Vite · Static Dist",
    summary: "Fine art gallery showcase and framed print acquisition catalog."
  },
  {
    id: "gourmethaven",
    name: "Gourmet Haven",
    category: "archived",
    port: "4104",
    url: "http://localhost:4104/",
    stack: "React · Vite Dist",
    summary: "Culinary restaurant and artisan pantry ordering storefront."
  },
  {
    id: "maisoncacao",
    name: "Maison Cacao",
    category: "archived",
    port: "4105",
    url: "http://localhost:4105/",
    stack: "Vite · Static Dist",
    summary: "Single-origin luxury chocolatier and tasting gift box collection."
  },
  {
    id: "nordicroast",
    name: "Nordic Roast",
    category: "archived",
    port: "4106",
    url: "http://localhost:4106/",
    stack: "Vite · Static Dist",
    summary: "Scandinavian micro-lot specialty coffee roastery and subscriptions."
  },
  {
    id: "pawandcobble",
    name: "Paw & Cobble",
    category: "archived",
    port: "4107",
    url: "http://localhost:4107/",
    stack: "Vite · Static Dist",
    summary: "Craft leather pet accessories and bespoke collar boutique."
  },
  {
    id: "zerogravity",
    name: "Zero Gravity",
    category: "archived",
    port: "4108",
    url: "http://localhost:4108/",
    stack: "Vite · Static Dist",
    summary: "Experimental gravity-defying product showcase build."
  },

  // Older Desktop Portfolios (5)
  {
    id: "portfoliowebsite",
    name: "PortfolioWebsite (Next.js)",
    category: "portfolios",
    port: "4201",
    url: "http://localhost:4201/",
    stack: "Next.js 16 SSR",
    summary: "Suraj Reddy — Software Systems Architect dark editorial site with command menu."
  },
  {
    id: "mainport",
    name: "MainPort",
    category: "portfolios",
    port: "4202",
    url: "http://localhost:4202/",
    stack: "Vite · Static Dist",
    summary: "Ch. Suraj Reddy — Software Engineer & Full Stack Developer earlier portfolio build."
  },
  {
    id: "eelectric-portfolio",
    name: "E_Electric Portfolio",
    category: "portfolios",
    port: "4203",
    url: "http://localhost:4203/",
    stack: "Vite · Static Dist",
    summary: "Interface Developer companion portfolio from the E_Electric workspace."
  },
  {
    id: "suraj-dev",
    name: "SURaj.DEV Portfolio",
    category: "portfolios",
    port: "4204",
    url: "http://localhost:4204/",
    stack: "Static HTML/CSS/JS",
    summary: "Early personal software developer portfolio archive."
  },
  {
    id: "personal-v2",
    name: "Personal Portfolio V2",
    category: "portfolios",
    port: "4205",
    url: "http://localhost:4205/",
    stack: "Static HTML Draft",
    summary: "Minimal interactive layout template draft inside Websites_InProgress."
  },

  // Standalone Commercial & Product Sites (11)
  {
    id: "cric-auction-pro",
    name: "CRIC-AUCTION PRO",
    category: "standalone",
    port: "4301",
    url: "http://localhost:4301/",
    stack: "React · Vite · Vercel Live",
    summary: "IPL Mega Auction & real-time multiplayer tournament simulator (also deployed live on Vercel)."
  },
  {
    id: "cric-auction-admin",
    name: "Cric-Auction Admin (God Mode)",
    category: "standalone",
    port: "4302",
    url: "http://localhost:4302/",
    stack: "React · Vite Dist",
    summary: "Commissioner command dashboard for managing custom franchise logos and auction rooms."
  },
  {
    id: "librix-ai",
    name: "LIBRIX AI (Central Library)",
    category: "standalone",
    port: "4303",
    url: "http://localhost:4303/",
    stack: "React 19 · Vite Dist",
    summary: "Campus academic & research library management portal frontend (DSD_DBSE_Project)."
  },
  {
    id: "voltex-store",
    name: "VOLTEX STORE",
    category: "standalone",
    port: "4304",
    url: "http://localhost:4304/",
    stack: "React · Vite Dist",
    summary: "Early flagship electronics ecommerce storefront prior to Estore."
  },
  {
    id: "payscope",
    name: "PayScope",
    category: "standalone",
    port: "4305",
    url: "http://localhost:4305/",
    stack: "React · TypeScript · Vite",
    summary: "Startup compensation & payroll analytics platform frontend."
  },
  {
    id: "crumb-cloud",
    name: "Crumb & Cloud 3D Bakery",
    category: "standalone",
    port: "4306",
    url: "http://localhost:4306/",
    stack: "Static 3D Web",
    summary: "Playful 3D artisan bakery showcase page."
  },
  {
    id: "pixelforge",
    name: "PixelForge Agency",
    category: "standalone",
    port: "4307",
    url: "http://localhost:4307/",
    stack: "Static Agency HTML",
    summary: "Creative digital studio showcase — Make a little more noise."
  },
  {
    id: "staylux",
    name: "StayLux 3D",
    category: "standalone",
    port: "4308",
    url: "http://localhost:4308/",
    stack: "Static 3D Concept",
    summary: "Architectural stillness hospitality concept preceding TouchTree."
  },
  {
    id: "luxecart",
    name: "LuxeCart",
    category: "standalone",
    port: "4309",
    url: "http://localhost:4309/",
    stack: "React · Vite Dist",
    summary: "Minimal luxury goods storefront with curated essentials."
  },
  {
    id: "taskflow",
    name: "TaskFlow Workspace",
    category: "standalone",
    port: "4310",
    url: "http://localhost:4310/",
    stack: "React · Tailwind · Vite",
    summary: "Collaborative team workspace and sprint productivity frontend."
  },
  {
    id: "aria-ai",
    name: "ARIA AI Receptionist",
    category: "standalone",
    port: "4311",
    url: "http://localhost:4311/",
    stack: "React · Vite Dist",
    summary: "Local voice AI receptionist and call workflow interface."
  },

  // College Web Apps (5)
  {
    id: "cfai",
    name: "CFAI Adversarial AI Arena",
    category: "college",
    port: "4401",
    url: "http://localhost:4401/",
    stack: "Python · Flask SSR",
    summary: "Cognitive Framework for Adversarial Intelligence strategy game & fairness analytics server."
  },
  {
    id: "indicsearch",
    name: "IndicSearch",
    category: "college",
    port: "4402",
    url: "http://localhost:4402/",
    stack: "React · Vite Dist",
    summary: "Unicode text analytics & inverted-index search frontend for Indian-language Wikipedia."
  },
  {
    id: "recommind",
    name: "RecomMind",
    category: "college",
    port: "4403",
    url: "http://localhost:4403/",
    stack: "React · Vite Dist",
    summary: "Hybrid SVD + TF-IDF movie recommendation frontend (MovieLens 100K)."
  },
  {
    id: "shipflow",
    name: "ShipFlow Logistics",
    category: "college",
    port: "4404",
    url: "http://localhost:4404/",
    stack: "Static Web App",
    summary: "Logistics and supply chain dispatch portal prototype."
  },
  {
    id: "processterm",
    name: "ProcessTerm Monitor",
    category: "college",
    port: "4405",
    url: "http://localhost:4405/",
    stack: "Static Web Monitor",
    summary: "KLH OS engineering visualization for process termination signals."
  }
];

const CATEGORIES = [
  { id: "all", label: "All Websites" },
  { id: "core", label: "Core Flagships" },
  { id: "archived", label: "Archived Builds" },
  { id: "portfolios", label: "Older Portfolios" },
  { id: "standalone", label: "Standalone Products" },
  { id: "college", label: "College Apps" }
];

const state = {
  category: "all",
  adminOnly: false,
  query: "",
  view: "split",
  selectedId: SITES[0].id,
  previewWidth: "100%",
  previewRoute: "main",
  liveStatus: {}
};

const els = {
  categoryTabs: document.getElementById("category-tabs"),
  adminOnlyBtn: document.getElementById("admin-only-btn"),
  search: document.getElementById("site-search"),
  workspace: document.getElementById("workspace"),
  listHeading: document.getElementById("list-heading"),
  resultCount: document.getElementById("result-count"),
  siteList: document.getElementById("site-list"),
  emptyState: document.getElementById("empty-state"),
  resetFiltersBtn: document.getElementById("reset-filters-btn"),
  pingAllBtn: document.getElementById("ping-all-btn"),
  liveCounter: document.getElementById("live-counter"),
  stageTitle: document.getElementById("stage-title"),
  stageStatusDot: document.getElementById("stage-status-dot"),
  stageRating: document.getElementById("stage-rating"),
  stageSummary: document.getElementById("stage-summary"),
  stageUrl: document.getElementById("stage-url"),
  stageStack: document.getElementById("stage-stack"),
  routeSwitch: document.getElementById("route-switch"),
  viewportSwitch: document.getElementById("viewport-switch"),
  reloadFrameBtn: document.getElementById("reload-frame-btn"),
  openTabLink: document.getElementById("open-tab-link"),
  previewFrame: document.getElementById("preview-frame")
};

function getFilteredSites() {
  const q = state.query.trim().toLowerCase();
  return SITES.filter((site) => {
    if (state.category !== "all" && site.category !== state.category) return false;
    if (state.adminOnly && !site.adminUrl) return false;
    if (!q) return true;
    return (
      site.name.toLowerCase().includes(q) ||
      site.port.includes(q) ||
      site.stack.toLowerCase().includes(q) ||
      site.summary.toLowerCase().includes(q)
    );
  });
}

function renderTabs() {
  els.categoryTabs.innerHTML = "";
  CATEGORIES.forEach((cat) => {
    const count =
      cat.id === "all"
        ? SITES.length
        : SITES.filter((s) => s.category === cat.id).length;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `filter-pill${state.category === cat.id ? " is-active" : ""}`;
    btn.innerHTML = `<span>${cat.label}</span><span class="pill-count">${count}</span>`;
    btn.addEventListener("click", () => {
      state.category = cat.id;
      renderAll();
    });
    els.categoryTabs.appendChild(btn);
  });
}

function statusClass(siteId) {
  const st = state.liveStatus[siteId];
  if (st === true) return "is-up";
  if (st === false) return "is-down";
  return "is-checking";
}

function renderList() {
  const filtered = getFilteredSites();
  const activeCat = CATEGORIES.find((c) => c.id === state.category);
  els.listHeading.textContent = activeCat ? activeCat.label : "All Websites";
  els.resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? "page" : "pages"}`;

  els.siteList.innerHTML = "";
  els.emptyState.hidden = filtered.length > 0;

  filtered.forEach((site) => {
    const card = document.createElement("article");
    card.className = `site-row${state.selectedId === site.id ? " is-selected" : ""}`;

    const pinnedHtml = site.pinned
      ? `<span class="pinned-chip">Pinned Main</span>`
      : "";
    const ratingHtml = site.rating
      ? `<span class="rating-badge">${site.rating}</span>`
      : "";
    const adminHtml = site.adminUrl
      ? `<a class="row-link" href="${site.adminUrl}" target="_blank" rel="noopener noreferrer">Admin</a>`
      : "";

    card.innerHTML = `
      <div class="row-top">
        <div class="row-title-wrap">
          <span class="status-dot ${statusClass(site.id)}" title="Server reachability"></span>
          <button type="button" class="row-title-btn">${site.name}</button>
        </div>
        <span class="port-tag">:${site.port}</span>
      </div>
      <p class="row-desc">${site.summary}</p>
      <div class="row-footer">
        <div class="tag-group">
          ${pinnedHtml}
          <span class="meta-chip">${site.stack}</span>
          ${ratingHtml}
        </div>
        <div class="row-actions">
          ${adminHtml}
          <a class="row-link" href="${site.url}" target="_blank" rel="noopener noreferrer">Open</a>
        </div>
      </div>
    `;

    const selectSite = () => {
      state.selectedId = site.id;
      state.previewRoute = "main";
      if (state.view === "grid") {
        setView("split");
      } else {
        renderList();
        renderStage();
      }
    };

    card.addEventListener("click", (e) => {
      if (e.target.closest("a") || e.target.closest("button")) return;
      selectSite();
    });

    card.querySelector(".row-title-btn").addEventListener("click", selectSite);

    els.siteList.appendChild(card);
  });
}

function renderStage() {
  const site = SITES.find((s) => s.id === state.selectedId) || SITES[0];
  if (!site) return;

  const targetUrl =
    state.previewRoute === "admin" && site.adminUrl ? site.adminUrl : site.url;

  els.stageTitle.textContent = site.name;
  els.stageStatusDot.className = `status-dot ${statusClass(site.id)}`;
  els.stageSummary.textContent = site.summary;
  els.stageUrl.textContent = targetUrl;
  els.stageStack.textContent = `${site.stack} · :${site.port}`;
  els.openTabLink.href = targetUrl;

  if (site.rating) {
    els.stageRating.textContent = site.rating;
    els.stageRating.hidden = false;
  } else {
    els.stageRating.hidden = true;
  }

  els.routeSwitch.hidden = !site.adminUrl;
  els.routeSwitch.querySelectorAll(".mini-btn").forEach((b) => {
    b.classList.toggle("is-active", b.dataset.route === state.previewRoute);
  });

  if (els.previewFrame.src !== targetUrl) {
    els.previewFrame.src = targetUrl;
  }
  els.previewFrame.style.width = state.previewWidth;
}

function setView(mode) {
  state.view = mode;
  els.workspace.classList.toggle("mode-split", mode === "split");
  els.workspace.classList.toggle("mode-grid", mode === "grid");
  document.querySelectorAll(".view-btn").forEach((btn) => {
    const active = btn.dataset.view === mode;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
  renderAll();
}

async function pingAllSites() {
  els.liveCounter.textContent = `Probing ${SITES.length} ports...`;
  await Promise.all(
    SITES.map(async (site) => {
      try {
        await fetch(site.url, { mode: "no-cors", signal: AbortSignal.timeout(2500) });
        state.liveStatus[site.id] = true;
      } catch {
        state.liveStatus[site.id] = false;
      }
    })
  );

  const up = Object.values(state.liveStatus).filter(Boolean).length;
  els.liveCounter.textContent = `${up} / ${SITES.length} Online`;
  renderList();
  renderStage();
}

function renderAll() {
  renderTabs();
  renderList();
  renderStage();
}

// Event Listeners
els.search.addEventListener("input", (e) => {
  state.query = e.target.value;
  renderAll();
});

els.adminOnlyBtn.addEventListener("click", () => {
  state.adminOnly = !state.adminOnly;
  els.adminOnlyBtn.setAttribute("aria-pressed", String(state.adminOnly));
  renderAll();
});

els.resetFiltersBtn.addEventListener("click", () => {
  state.category = "all";
  state.adminOnly = false;
  state.query = "";
  els.search.value = "";
  els.adminOnlyBtn.setAttribute("aria-pressed", "false");
  renderAll();
});

document.querySelectorAll(".view-btn").forEach((btn) => {
  btn.addEventListener("click", () => setView(btn.dataset.view));
});

els.routeSwitch.querySelectorAll(".mini-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.previewRoute = btn.dataset.route;
    renderStage();
  });
});

els.viewportSwitch.querySelectorAll(".mini-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.previewWidth = btn.dataset.width;
    els.viewportSwitch.querySelectorAll(".mini-btn").forEach((b) => {
      b.classList.toggle("is-active", b === btn);
    });
    els.previewFrame.style.width = state.previewWidth;
  });
});

els.reloadFrameBtn.addEventListener("click", () => {
  const current = els.previewFrame.src;
  els.previewFrame.src = "about:blank";
  setTimeout(() => {
    els.previewFrame.src = current;
  }, 40);
});

els.pingAllBtn.addEventListener("click", pingAllSites);

document.addEventListener("keydown", (e) => {
  if (e.key === "/" && document.activeElement !== els.search) {
    e.preventDefault();
    els.search.focus();
  } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    els.search.focus();
  }
});

renderAll();
pingAllSites();

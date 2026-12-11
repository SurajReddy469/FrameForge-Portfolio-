const SELECTED_PROJECTS = [
  {
    id: "suraj-main-portfolio",
    name: "SurajMainPortfolio",
    category: "portfolios",
    port: "3005",
    url: "http://localhost:3005/",
    stack: "Next.js 16 · GSAP · Lenis",
    pinned: true,
    summary: "Pinned main showcase portfolio built with Next.js 16, GSAP choreography, and Lenis smooth scroll."
  },
  {
    id: "aag",
    name: "AAG — The Art of Fire",
    category: "hospitality",
    port: "4008",
    url: "http://localhost:4008/",
    adminUrl: "http://localhost:4008/admin",
    stack: "React 19 · GSAP · Lenis",
    summary: "Fine-dining hearth showcase with fire hero video, 15-item menu, seating selection, and Maître d’ /admin."
  },
  {
    id: "aurelia-medical",
    name: "Aurelia Medical Centre",
    category: "services",
    port: "4006",
    url: "http://localhost:4006/",
    adminUrl: "http://localhost:4006/admin/",
    stack: "Next.js 16 · Framer Motion",
    summary: "Hospital booking portal with interactive anatomical triage, live appointment slots, and QR boarding passes."
  },
  {
    id: "muse-dept",
    name: "Muse Dept.",
    category: "commerce",
    port: "4001",
    url: "http://localhost:4001/",
    adminUrl: "http://localhost:4001/manage",
    stack: "Editorial Commerce",
    summary: "12-piece fashion lookbook with multi-angle hover zoom, swatch variants, Look Builder, and Fit Quiz."
  },
  {
    id: "touchtree",
    name: "TouchTree",
    category: "hospitality",
    port: "4019",
    url: "http://localhost:4019/",
    adminUrl: "http://localhost:4019/admin/",
    stack: "Next.js · React Three Fiber",
    summary: "Spatial 3D travel stays atlas with interactive globe destinations and synced booking admin."
  },
  {
    id: "stride-athletics",
    name: "STRIDE Athletics",
    category: "commerce",
    port: "3000",
    url: "http://127.0.0.1:3000/",
    adminUrl: "http://127.0.0.1:3000/admin",
    stack: "Node · SQLite Full-Stack",
    summary: "Athletic footwear storefront backed by live SQLite inventory and synced administrative dashboard."
  },
  {
    id: "freshbasket",
    name: "FreshBasket",
    category: "commerce",
    port: "4020",
    url: "http://localhost:4020/",
    stack: "React · Vite",
    summary: "Organic grocery delivery marketplace with 68 curated items, shoppable recipes, and checkout flow."
  },
  {
    id: "urbannest",
    name: "UrbanNest Real Estate",
    category: "services",
    port: "4004",
    url: "http://localhost:4004/",
    adminUrl: "http://localhost:4004/admin",
    stack: "React · Vite SPA",
    summary: "Residential real estate showcase featuring property comparison modal and mortgage calculator."
  },
  {
    id: "soniq-x1-pro",
    name: "SONIQ X1 Pro",
    category: "commerce",
    port: "4003",
    url: "http://localhost:4003/",
    adminUrl: "http://localhost:4003/admin/",
    stack: "Next.js Static Export",
    summary: "Flagship noise-canceling headphones product launch page with edition specs and order admin."
  },
  {
    id: "estore",
    name: "EStore",
    category: "commerce",
    port: "4002",
    url: "http://localhost:4002/",
    adminUrl: "http://localhost:4002/admin.html",
    stack: "HTML · Tailwind · JS",
    summary: "Flash-sale electronics marketplace with quick-view swatches, wishlist, checkout, and flash orders."
  },
  {
    id: "portfolio-website",
    name: "PortfolioWebsite (4201)",
    category: "portfolios",
    port: "4201",
    url: "http://localhost:4201/",
    stack: "Next.js 16 SSR",
    summary: "Software Systems Architect dark editorial portfolio with keyboard command menu."
  },
  {
    id: "crumb-cloud",
    name: "Crumb & Cloud 3D Bakery",
    category: "hospitality",
    port: "4306",
    url: "http://localhost:4306/",
    stack: "Interactive 3D Static",
    summary: "Interactive 3D artisan pastry showcase with playful hero staging."
  },
  {
    id: "staylux",
    name: "StayLux 3D",
    category: "hospitality",
    port: "4308",
    url: "http://localhost:4308/",
    stack: "Interactive 3D Concept",
    summary: "Spatial boutique stays and quiet luxury retreat experience."
  },
  {
    id: "luxecart",
    name: "LuxeCart",
    category: "commerce",
    port: "4309",
    url: "http://localhost:4309/",
    stack: "React · Vite Dist",
    summary: "Curated luxury goods storefront designed for tactile product browsing."
  }
];

const FILTERS = [
  { id: "all", label: "All Selected (14)" },
  { id: "commerce", label: "Commerce & Luxury" },
  { id: "hospitality", label: "Hospitality & 3D" },
  { id: "services", label: "Healthcare & Estate" },
  { id: "portfolios", label: "Portfolios" },
  { id: "admin", label: "Has Admin View" }
];

const STORAGE_KEY = "selected_exhibition_approved_v1";

function loadApproved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return Object.fromEntries(SELECTED_PROJECTS.map((p) => [p.id, true]));
}

const state = {
  filter: "all",
  query: "",
  approved: loadApproved(),
  modalIndex: -1,
  modalRoute: "main",
  modalWidth: "100%"
};

const els = {
  filters: document.getElementById("category-filters"),
  search: document.getElementById("filter-search"),
  grid: document.getElementById("project-grid"),
  emptyNotice: document.getElementById("empty-notice"),
  clearSearchBtn: document.getElementById("clear-search-btn"),
  approvalSummary: document.getElementById("approval-summary"),
  inspectFirstBtn: document.getElementById("inspect-first-btn"),
  modal: document.getElementById("stage-modal"),
  modalTitle: document.getElementById("modal-title"),
  modalUrlReadout: document.getElementById("modal-url-readout"),
  modalPosition: document.getElementById("modal-position"),
  modalRouteSwitch: document.getElementById("modal-route-switch"),
  modalViewportSwitch: document.getElementById("modal-viewport-switch"),
  modalApproveBtn: document.getElementById("modal-approve-btn"),
  modalOpenLink: document.getElementById("modal-open-link"),
  modalIframe: document.getElementById("modal-iframe"),
  prevBtn: document.getElementById("prev-project-btn"),
  nextBtn: document.getElementById("next-project-btn"),
  closeModalBtn: document.getElementById("close-modal-btn")
};

function saveApproved() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.approved));
  } catch {}
}

function getVisibleProjects() {
  const q = state.query.trim().toLowerCase();
  return SELECTED_PROJECTS.filter((p) => {
    if (state.filter === "admin" && !p.adminUrl) return false;
    if (state.filter !== "all" && state.filter !== "admin" && p.category !== state.filter) {
      return false;
    }
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.port.includes(q) ||
      p.stack.toLowerCase().includes(q) ||
      p.summary.toLowerCase().includes(q)
    );
  });
}

function updateSummary() {
  const count = SELECTED_PROJECTS.filter((p) => state.approved[p.id]).length;
  els.approvalSummary.textContent = `${count} / ${SELECTED_PROJECTS.length} Approved for MainPortfolio`;
}

function toggleApprove(id) {
  state.approved[id] = !state.approved[id];
  saveApproved();
  updateSummary();
  renderGrid();
  if (state.modalIndex >= 0) renderModal();
}

function renderFilters() {
  els.filters.innerHTML = "";
  FILTERS.forEach((f) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `filter-chip${state.filter === f.id ? " is-active" : ""}`;
    btn.textContent = f.label;
    btn.addEventListener("click", () => {
      state.filter = f.id;
      renderFilters();
      renderGrid();
    });
    els.filters.appendChild(btn);
  });
}

function scaleThumbnails() {
  document.querySelectorAll(".preview-window").forEach((box) => {
    const frame = box.querySelector(".preview-scaler");
    if (!frame) return;
    const scale = box.clientWidth / 1440;
    frame.style.transform = `scale(${scale})`;
  });
}

function renderGrid() {
  const list = getVisibleProjects();
  els.grid.innerHTML = "";
  els.emptyNotice.hidden = list.length > 0;

  list.forEach((project) => {
    const globalIdx = SELECTED_PROJECTS.findIndex((x) => x.id === project.id);
    const isApproved = Boolean(state.approved[project.id]);
    const card = document.createElement("article");
    card.className = `exhibit-card${project.pinned ? " is-pinned" : ""}`;

    const pinnedBadge = project.pinned
      ? `<span class="pinned-badge">Pinned Main Showcase</span>`
      : "";
    const adminButton = project.adminUrl
      ? `<a class="secondary-btn" href="${project.adminUrl}" target="_blank" rel="noopener noreferrer">Admin</a>`
      : "";

    card.innerHTML = `
      <div class="preview-window">
        <iframe class="preview-scaler" src="${project.url}" title="${project.name} preview" loading="lazy" tabindex="-1"></iframe>
        <button type="button" class="preview-trigger" aria-label="Inspect ${project.name}">
          <span class="inspect-badge">Inspect Fullscreen</span>
        </button>
      </div>
      <div class="card-body">
        <div class="card-head">
          <h2>${project.name}</h2>
          <span class="mono-pill">:${project.port}</span>
        </div>
        <p class="card-desc">${project.summary}</p>
        <div class="card-meta">
          ${pinnedBadge}
          <span class="meta-tag">${project.stack}</span>
        </div>
        <div class="card-actions">
          <button type="button" class="secondary-btn approve-toggle ${isApproved ? "is-approved" : ""}">
            ${isApproved ? "Shortlisted" : "Excluded"}
          </button>
          <div class="action-pair">
            ${adminButton}
            <a class="primary-btn" href="${project.url}" target="_blank" rel="noopener noreferrer">Open Site</a>
          </div>
        </div>
      </div>
    `;

    card.querySelector(".preview-trigger").addEventListener("click", () => {
      openModal(globalIdx);
    });
    card.querySelector(".approve-toggle").addEventListener("click", () => {
      toggleApprove(project.id);
    });

    els.grid.appendChild(card);
  });

  requestAnimationFrame(scaleThumbnails);
}

function openModal(index) {
  state.modalIndex = index;
  state.modalRoute = "main";
  els.modal.hidden = false;
  document.body.style.overflow = "hidden";
  renderModal();
}

function closeModal() {
  state.modalIndex = -1;
  els.modal.hidden = true;
  els.modalIframe.src = "about:blank";
  document.body.style.overflow = "";
}

function renderModal() {
  const project = SELECTED_PROJECTS[state.modalIndex];
  if (!project) return;

  const targetUrl =
    state.modalRoute === "admin" && project.adminUrl ? project.adminUrl : project.url;

  els.modalPosition.textContent = `${state.modalIndex + 1} of ${SELECTED_PROJECTS.length}`;
  els.modalTitle.textContent = project.name;
  els.modalUrlReadout.textContent = targetUrl;
  els.modalOpenLink.href = targetUrl;
  els.modalIframe.style.width = state.modalWidth;

  const isApproved = Boolean(state.approved[project.id]);
  els.modalApproveBtn.textContent = isApproved ? "Shortlisted" : "Excluded";
  els.modalApproveBtn.classList.toggle("is-approved", isApproved);

  els.modalRouteSwitch.hidden = !project.adminUrl;
  els.modalRouteSwitch.querySelectorAll(".seg-btn").forEach((b) => {
    b.classList.toggle("is-active", b.dataset.route === state.modalRoute);
  });

  if (els.modalIframe.src !== targetUrl) {
    els.modalIframe.src = targetUrl;
  }
}

els.search.addEventListener("input", (e) => {
  state.query = e.target.value;
  renderGrid();
});

els.clearSearchBtn.addEventListener("click", () => {
  state.filter = "all";
  state.query = "";
  els.search.value = "";
  renderFilters();
  renderGrid();
});

els.inspectFirstBtn.addEventListener("click", () => openModal(0));
els.closeModalBtn.addEventListener("click", closeModal);

els.prevBtn.addEventListener("click", () => {
  state.modalIndex =
    (state.modalIndex - 1 + SELECTED_PROJECTS.length) % SELECTED_PROJECTS.length;
  state.modalRoute = "main";
  renderModal();
});

els.nextBtn.addEventListener("click", () => {
  state.modalIndex = (state.modalIndex + 1) % SELECTED_PROJECTS.length;
  state.modalRoute = "main";
  renderModal();
});

els.modalApproveBtn.addEventListener("click", () => {
  const project = SELECTED_PROJECTS[state.modalIndex];
  if (project) toggleApprove(project.id);
});

els.modalRouteSwitch.querySelectorAll(".seg-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.modalRoute = btn.dataset.route;
    renderModal();
  });
});

els.modalViewportSwitch.querySelectorAll(".seg-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.modalWidth = btn.dataset.width;
    els.modalViewportSwitch.querySelectorAll(".seg-btn").forEach((b) => {
      b.classList.toggle("is-active", b === btn);
    });
    els.modalIframe.style.width = state.modalWidth;
  });
});

document.addEventListener("keydown", (e) => {
  if (els.modal.hidden) return;
  if (e.key === "Escape") closeModal();
  if (e.key === "ArrowRight") els.nextBtn.click();
  if (e.key === "ArrowLeft") els.prevBtn.click();
});

window.addEventListener("resize", scaleThumbnails);

updateSummary();
renderFilters();
renderGrid();

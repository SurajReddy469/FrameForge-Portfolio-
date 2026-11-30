# FStack — Full-Stack Web Studio Portfolio

A curated portfolio of **16 custom-built web applications, e-commerce storefronts, and interactive 3D experiences** by Chikku Reddy (FStack).

---

## Repository Structure

```text
.
├── FStack-Portfolio/      # Main studio portfolio (Home, Work, Case Studies, Services, About, Reviews, Contact)
├── projects/              # All 16 websites
│   ├── muse-dept/         # Luxury fashion boutique + /manage catalog console
│   ├── stride-athletics/  # SQLite-backed footwear store + /admin console
│   ├── croma-flashsale/   # Electronics flash sale storefront + /admin.html
│   ├── soniq-x1-pro/      # Next.js flagship audio showcase + /admin
│   ├── freshbasket/       # Grocery storefront (68 products, recipes) + /admin
│   ├── urbannest/         # Real estate portal + /admin
│   ├── gourmethaven/      # Fine dining & reservations + /admin
│   ├── touchtree/         # Next.js 3D travel atlas + /admin
│   ├── zerogravity/       # Cyberpunk streetwear storefront
│   ├── aurabotanica/      # Botanical skincare storefront
│   ├── nordicroast/       # Specialty coffee roastery storefront
│   ├── keycraftlabs/      # Custom mechanical keyboards storefront
│   ├── atelierforma/      # Architectural furniture showroom
│   ├── maisoncacao/       # Artisanal chocolatier storefront
│   ├── pawandcobble/      # Curated pet essentials boutique
│   └── canvascurator/     # Contemporary fine art gallery storefront
├── portfolio-monitor/     # Sentinel local watchdog dashboard
├── Docs/                  # Brochures & showcase images
├── Media/                 # Social & portfolio media assets
└── local-serve.mjs        # Unified localhost server for portfolio & all sites
```

---

## Quick Start (Run Everything Locally)

### 1. Start the Portfolio & 15 Static/SPA/Next Sites
```bash
node local-serve.mjs
```
Open the main portfolio at **http://localhost:4000/FStack-Portfolio/Suraj-Portfolio.html**

### 2. Start STRIDE Athletics (SQLite + Node Server)
```bash
cd projects/stride-athletics
npm start
```
Runs on **http://127.0.0.1:3000/** (Admin: **http://127.0.0.1:3000/admin**)

---

## Localhost Directory (All 16 Builds)

| # | Project | Website | Admin Panel | Folder |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **Muse Dept.** | `http://localhost:4001` | `http://localhost:4001/manage` | `projects/muse-dept` |
| 2 | **STRIDE Athletics** | `http://127.0.0.1:3000/` | `http://127.0.0.1:3000/admin` | `projects/stride-athletics` |
| 3 | **Croma Flash Sale** | `http://localhost:4002` | `http://localhost:4002/admin.html` | `projects/croma-flashsale` |
| 4 | **SONIQ X1 Pro** | `http://localhost:4003` | `http://localhost:4003/admin` | `projects/soniq-x1-pro` |
| 5 | **FreshBasket** | `http://localhost:4020` | `http://localhost:4020/admin` | `projects/freshbasket` |
| 6 | **UrbanNest** | `http://localhost:4004` | `http://localhost:4004/admin` | `projects/urbannest` |
| 7 | **GourmetHaven** | `http://localhost:4005` | `http://localhost:4005/admin` | `projects/gourmethaven` |
| 8 | **TouchTree** | `http://localhost:4019` | `http://localhost:4019/admin` | `projects/touchtree` |
| 9 | **Zero Gravity NYC** | `http://localhost:4010` | — | `projects/zerogravity` |
| 10 | **Aura Botanica** | `http://localhost:4011` | — | `projects/aurabotanica` |
| 11 | **Nordic Roast Co.** | `http://localhost:4012` | — | `projects/nordicroast` |
| 12 | **KeyCraft Labs** | `http://localhost:4013` | — | `projects/keycraftlabs` |
| 13 | **Atelier Forma** | `http://localhost:4015` | — | `projects/atelierforma` |
| 14 | **Maison Cacao** | `http://localhost:4016` | — | `projects/maisoncacao` |
| 15 | **Paw & Cobble** | `http://localhost:4017` | — | `projects/pawandcobble` |
| 16 | **Canvas & Curator** | `http://localhost:4018` | — | `projects/canvascurator` |

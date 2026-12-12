# FStack — Full-Stack Web Portfolio

Curated portfolio hub and live engineering showcase by **Suraj Reddy**, featuring **9 production web applications** deployed live on Vercel with interactive embedded previews.

**Live Portfolio Hub:** https://fstack-portfolio.vercel.app
**GitHub Pages Directory:** https://surajreddy469.github.io/FrameForge-Portfolio-/

---

## Live Applications

| # | Project | Category | Live Site | Admin / Special Routes | Source Directory |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 01 | **UrbanNest Real Estate** | Real Estate Portal | https://urbannest-estates.vercel.app/ | [Admin Portal](https://urbannest-estates.vercel.app/admin) | [`projects/urbannest`](projects/urbannest) |
| 02 | **Helios Home** | CleanTech Platform | https://helios-home-solar.vercel.app/ | [Admin Console](https://helios-home-solar.vercel.app/admin/) | [`projects/helios-home`](projects/helios-home) |
| 03 | **AAG — The Art of Fire** | Fine Dining & Motion | https://aag-art-of-fire.vercel.app/ | [Maître d’ Console](https://aag-art-of-fire.vercel.app/admin) | [`AAG`](AAG) |
| 04 | **Muse Dept.** | Luxury Fashion | https://muse-dept-atelier.vercel.app/ | [Catalog Manager](https://muse-dept-atelier.vercel.app/manage) | [`projects/muse-dept`](projects/muse-dept) |
| 05 | **TouchTree** | 3D Travel Atlas | https://touchtree-atlas.vercel.app/ | [Host Console](https://touchtree-atlas.vercel.app/admin/) | [`projects/touchtree`](projects/touchtree) |
| 06 | **STRIDE Athletics** | Full-Stack Commerce (SQLite) | https://stride-athletics-store.vercel.app/ | [Store Overview](https://stride-athletics-store.vercel.app/admin) | [`projects/stride-athletics`](projects/stride-athletics) |
| 07 | **FreshBasket** | Grocery Marketplace | https://freshbasket-market.vercel.app/ | Storefront SPA | [`projects/freshbasket`](projects/freshbasket) |
| 08 | **Greeni Microgreens** | Farm E-Commerce (PGlite / Postgres) | https://greeni-microgreens-store.vercel.app/ | [Shop](https://greeni-microgreens-store.vercel.app/shop) | [`SurajReddy469/greeni-microgreens`](https://github.com/SurajReddy469/greeni-microgreens) |
| 09 | **SONIQ X1 Pro** | Acoustic Hardware | https://soniq-x1-pro-audio.vercel.app/ | [Checkout](https://soniq-x1-pro-audio.vercel.app/checkout) · [Track Order](https://soniq-x1-pro-audio.vercel.app/track-order) | [`projects/soniq-x1-pro`](projects/soniq-x1-pro) |

---

## Repository Layout

- [`SurajMainPortfolio/`](SurajMainPortfolio) — Main portfolio hub built with **Next.js 16**, **TypeScript**, **GSAP**, **Framer Motion**, **Lenis**, interactive `LiveSiteStage` iframe embeds, SEO metadata (`sitemap.xml`, `robots.txt`, `opengraph-image`), and `/api/contact`.
- [`AAG/`](AAG) — Contemporary Indian hearth-dining site built with **React 19**, **Vite**, **GSAP**, and **Lenis**.
- [`projects/`](projects) — Application sources for Helios Home, Muse Dept., TouchTree, STRIDE Athletics (Node.js 22 serverless SQLite), FreshBasket, UrbanNest, and SONIQ X1 Pro.
- [`Docs/`](Docs) & [`Media/`](Media) — Project brochures and portfolio media assets.

---

## Running the Main Portfolio Locally

```bash
cd SurajMainPortfolio
npm install
npm run dev
```

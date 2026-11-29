# Project 6: Muse Dept. — Luxury Fashion Boutique & E-Commerce Storefront
**Directory:** `Gig1/Project6-FashionBoutique`  
**Brand:** Muse Dept. (`MUSE DEPT.™`)  
**Domain / Niche:** Luxury Apparel, Sun-Washed Stripes & Parisian Artisanal Accessories  
**Architecture:** Pure Vanilla ES2022+ Architecture, Zero-Framework Sub-300ms Performance, Native `<dialog>` Modals, Cloudflare Worker & D1 Resilient Dual-Engine

---

## 💎 Features & Engineering Highlights

1. **Sub-300ms Zero-Bloat Performance:** Pure vanilla JavaScript and native CSS variables with zero framework weight (0KB React/Vue overhead).
2. **Instant Hash Navigation:** Client-side zero-latency routing (`#home`, `#shop/all`, `#shop/new`, `#shop/clothing`, `#shop/accessories`, `#shop/weekend`).
3. **End-to-End Interactive Checkout Drawer:**
   - Real-time shopping bag with promo code discounts (`MUSE10` for 10% off, `FREESHIP` for zero shipping).
   - Address and shipping speed options (Standard vs. Express).
   - Encrypted payment card inputs + 1-Click Demo Fill for instant testing.
   - Dynamic Order Receipt Confirmation Slip (`#receipt/MD-XXXXX`) with carrier tracking code.
4. **Interactive Size & Fit Guide:** Detailed measurement table (Chest, Waist, Inseam, Shoe EU/US) and model fit specifications on every product page.
5. **Verified Customer Reviews:** 5-star verified buyer feedback from Paris, New York, London, and Milan.
6. **Store Management Dashboard (`/manage.html`):**
   - Live inventory management (adjust stock per size and save in real time).
   - Orders & fulfillment queue (view customer shipping addresses, enter carrier tracking numbers, and mark orders as shipped).
   - 1-click store pause/active controller.

---

## ⚡ Quick Start (Local Preview)

```bash
# Navigate to client directory
cd Gig1/Project6-FashionBoutique/client

# Run with Python HTTP server
python -m http.server 8000

# Or run with Node npx serve
npx serve -l 8000 .
```

Open:
- **Storefront:** [http://localhost:8000](http://localhost:8000)
- **Store Management:** [http://localhost:8000/manage.html](http://localhost:8000/manage.html)

---

## 🌐 Deploying to Vercel

- **Root Directory:** `Gig1/Project6-FashionBoutique/client`
- **Framework Preset:** `Other` (Static Site)
- **Output Directory:** `.` (or leave empty)

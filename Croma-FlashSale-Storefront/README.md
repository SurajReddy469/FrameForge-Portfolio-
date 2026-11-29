# ⚡ Croma Flash Sale – All-White Luxury Retail Storefront
> **Concept & Architecture:** FStack (`@fstackhq`)  
> **Inspired by:** [croma.com/lp-flash-sale](https://www.croma.com/lp-flash-sale) (Re-engineered in an All-White High-Impact Theme)

---

## 🌟 Overview & Aesthetic Vision

Traditional electronics flash sales are often cluttered with dark, aggressive backgrounds. This project reimagines the high-velocity **Croma Electronics Flash Sale** through an **All-White, Ultra-Clean Scandinavian Tech Theme** (think Apple Store simplicity combined with Croma's lightning urgency).

### 🎨 Key Aesthetic Details:
- **Porcelain White Theme:** `#ffffff` canvas with `#f8fafc` subtle elevated cards and `#e2e8f0` hairline borders.
- **Urgency Accents:**
  - **Croma Electric Teal:** `#00877b` (Tata heritage trust & verified tags).
  - **Flash Red:** `#e11d48` (Ticking counters, limited stock badges).
  - **Amber Gold:** `#f59e0b` (Customer ratings & reviews).
- **Legibility:** High-contrast slate typography (`#0f172a`, `#475569`) with `Plus Jakarta Sans`.

---

## ⚡ Core Interactive Features

1. **Live Synchronized Ticking Countdown Timer:**
   - Real-time countdown (Hours, Minutes, Seconds, Milliseconds) displayed across the top urgency bar and hero billboard.
2. **Hourly Drops Schedule:**
   - Visual timeline: 10:00 AM (Ended), 02:00 PM (LIVE NOW), 06:00 PM (Upcoming), 10:00 PM (Midnight Steal).
   - Interactive "Notify Me" alert registration with toast confirmations.
3. **Pincode Delivery Verification:**
   - Real-time postal code validator updating estimated delivery and nearest store pickup hub.
4. **Croma Signature Flash Deal Cards:**
   - High-resolution electronics photography.
   - Live Stock Claimed Progress Bar (`84% Claimed — Only 4 units left!`) with shimmering animation.
   - Dual Pricing: Flash Sale Price vs Original MRP with "You Save ₹XX,XXX" badge.
   - Bank Cashback Chips (HDFC, ICICI, Tata Neu 5% NeuCoins).
   - No Cost EMI indicators.
5. **Interactive Quick View Specs Modal:**
   - Tabbed view with full technical specifications, warranty badges, and reviews.
6. **Slide-over Cart Drawer:**
   - Live subtotal recalculation, item quantity adjustment (`+` / `-`), and removal.
   - Working coupon codes:
     - `FLASH10` &rarr; 10% instant flash discount
     - `CROMA2000` &rarr; Flat ₹2,000 off on carts over ₹20,000
     - `FREESHIP` &rarr; 2-hour free express door delivery
7. **1-Click Express Checkout Modal:**
   - One-click demo customer auto-fill.
   - UPI, Credit Card, and No-Cost EMI payment selectors.
   - Dynamic Order Receipt generator (`CR-FLASH-XXXXX`) with estimated delivery time and store fulfillment hub.

---

## 🚀 Quick Run (Local Development)

To serve and view locally:
```bash
cd Croma-FlashSale-Storefront
python -m http.server 8001
# Open http://localhost:8001 in your browser
```

# STRIDE Athletics

## Run locally

1. Install Node.js 24 or later.
2. Extract every file from this ZIP into one folder.
3. In that folder, run `npm start`.
4. Open http://127.0.0.1:3000/admin for the dashboard or http://127.0.0.1:3000/ for the storefront.

The local server needs no package installation. It saves products and demo orders in SQLite and uploaded images in the .stride-local folder. It listens on your computer's loopback address and treats local visitors as the store owner. Your local copy has its own data.

## Manage the store

Use Products to add or edit styles, choose or upload photos, change prices, and control storefront visibility. A draft can be published by selecting “Visible in storefront.” New demo checkouts appear under Demo orders, where you can inspect line items and mark an order as reviewed. Order details preserve the names and prices from checkout.

The hosted version protects the dashboard using the store owner's ChatGPT identity and keeps records in D1 and photos in R2.

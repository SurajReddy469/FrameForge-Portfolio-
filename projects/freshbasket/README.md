# FreshBasket

Freshness Delivered to Your Doorstep.

FreshBasket is a responsive grocery storefront with a React/Vite client, an Express/Mongoose API, and a credential-free browser demo. It includes 68 sample products in 12 categories, original grocery photography, four shoppable recipes, customer accounts, checkout with delivery notes & substitutions, order cancellation & live tracking simulation, saved shopping lists, PWA support, and a role-based store dashboard.

```mermaid
flowchart LR
  UI["React 19 + Vite Client (src/)"] -->|VITE_API_BASE empty| Demo["Browser Demo Adapter (src/demo.js)"]
  UI -->|VITE_API_BASE set| API["Express 5 API (server/index.js)"]
  Demo --> Core["Shared Domain & Validation (shared/service.js, shared/schemas.js)"]
  API --> Core
  Core --> DB["MongoDB Replica Set / Local Storage"]
```

## Start the preview

Use Node.js 22.12 or newer and npm. Run these commands from the project root.

```sh
npm ci
npm run dev
```

Open the address printed by Vite. Leave `VITE_API_BASE` empty for the local demo. The browser needs localhost or HTTPS for Web Crypto. Pick **Login → Shopper** to try checkout, or **Login → Store manager** to manage the store.

| Demo role     | Email                    | Demo password    |
| ------------- | ------------------------ | ---------------- |
| Shopper       | shopper@freshbasket.test | FreshBasketDemo1 |
| Store manager | admin@freshbasket.test   | FreshBasketDemo1 |

Use sample delivery details. The preview saves accounts, stock, addresses, orders, reviews, coupons, messages and subscriptions in that browser. Store manager access in the preview is intentionally available to its visitor. A new browser profile starts with a fresh catalogue. Clearing this site's storage removes the local demo records.

Try three packs of strawberries and apply `FRESH10`. Use PIN `560001`, choose a slot and pay on delivery. The confirmation includes the validated total and delivery address. Open the same order as the store manager to advance its delivery status, then return as the shopper to track it. Simulated online payment offers success and decline paths. A declined payment can be resumed from order history.

## Run the full stack

1. Create a MongoDB Atlas database, or run a local MongoDB replica set. Checkout uses multi-document transactions.
2. Copy `.env.example` to `.env`. Configure `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_ORIGIN=http://localhost:5173` and `VITE_API_BASE=http://localhost:4000/api`.
3. Set `SEED_ADMIN_EMAIL` and a private `SEED_ADMIN_PASSWORD` of at least 12 characters. Generate a JWT secret with `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`.
4. Run the seeder, then start the API and frontend in separate terminals.

```sh
npm run seed
npm start
```

```sh
npm run dev
```

The seeder adds missing catalogue entries and accounts. Re-running it preserves existing stock, prices, passwords and orders. For a disposable development database, `SEED_DEMO_ACCOUNTS=true` creates the two demo accounts above. This option is ignored when `NODE_ENV=production`. Remove seed credentials from the deployment environment after provisioning.

## Architecture

| Location                                      | Responsibility                                                                                                        |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `src/main.jsx`, `src/ui.jsx`, `src/style.css` | Routing, responsive navigation, reusable product cards, dialogs, forms and visual design                              |
| `src/Home.jsx`, `src/Browse.jsx`              | Seasonal market, category rail, timed deals, search, sorting, filters, wishlist, product reviews                      |
| `src/Checkout.jsx`, `src/Account.jsx`         | Address book, guest basket merge, checkout, payments, tracking, reset, account management and reorder                 |
| `src/Tools.jsx`, `src/Admin.jsx`              | Shopping assistant, budget and list matching, recipes, weekly baskets, inventory and store operations                 |
| `src/state.jsx`, `src/api.js`, `src/demo.js`  | Redux Toolkit state, persistence, authenticated API client and isolated demo adapter                                  |
| `shared/`                                     | Catalogue, input schemas, order state, ownership checks, stock, pricing and scheduling rules                          |
| `server/`                                     | Express transport, Mongoose collections, JWT/bcrypt authentication, provider integrations, seeding and scheduled jobs |
| `public/images/`                              | Locally served WebP product, category, recipe and hero photographs                                                    |
| `tests/`                                      | Pricing and authorization tests, React shopping-flow tests and a real MongoDB/Express integration test                |

The client uses Tailwind CSS, responsive component styles, Framer Motion, Lucide React, Inter and Poppins. DM Serif Display supplies the storefront's editorial headlines. The demo uses hash URLs for static hosting. Connected deployments use normal browser routes with a Vercel SPA rewrite.

The product catalogue and primary shopping controls support English, Hindi and Telugu. Recipe instructions, product descriptions, store policies and manager tools include English content. Each product has a stable ID linking its photos, inventory, recipes, wishlist entries and order snapshots.

## Configuration

Keep server secrets in the API host's secret settings. Vite exposes variables prefixed with `VITE_` in its compiled client.

| Variable                                  | Purpose                                                                                              |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `VITE_API_BASE`                           | Public Express API URL including `/api`. Empty selects browser demo mode. Rebuild after changing it. |
| `MONGODB_URI`                             | MongoDB replica-set connection string including the database name                                    |
| `JWT_SECRET`                              | Private JWT signing secret of at least 32 characters                                                 |
| `FRONTEND_ORIGIN`                         | Exact frontend origin used for CORS and email reset links                                            |
| `PORT`                                    | API port, default 4000                                                                               |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | One-time administrator provisioning                                                                  |
| `SEED_DEMO_ACCOUNTS`                      | Development-only opt-in for sample accounts                                                          |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`  | Razorpay test account credentials. The key ID must begin with `rzp_test_`.                           |
| `RAZORPAY_WEBHOOK_SECRET`                 | Separate secret configured on the Razorpay webhook                                                   |
| `CLOUDINARY_URL`                          | Cloudinary account configuration for administrator-signed product-image uploads                      |
| `OPENAI_API_KEY`, `OPENAI_MODEL`          | Optional server-side shopping assistant. The default model is `gpt-4o-mini`.                         |
| `SMTP_URL`, `MAIL_FROM`                   | SMTP transport URL and verified sender for password-reset messages                                   |
| `NODE_ENV`                                | Set to `production` on the hosted API                                                                |

## Demo and connected integrations

| Function               | Browser preview                                                                          | Connected API                                                                                                                                 |
| ---------------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Accounts               | Device-local demo identities, Web Crypto password derivation and simulated reset mailbox | bcrypt password hashes, signed two-hour JWTs, server-checked roles, scoped records, single-use expiring email resets and session invalidation |
| Checkout               | Local stock reservations, simulated COD or simulated test payment                        | MongoDB transactions, validated current prices and stock, idempotent order requests, COD or configured Razorpay test checkout                 |
| Assistant              | Catalogue matching, budget and recipe rules                                              | Optional server-side AI with catalogue-constrained product IDs and rule-based fallback                                                        |
| Photography            | Bundled WebP images, editable image URLs                                                 | Bundled images plus authenticated Cloudinary upload signatures                                                                                |
| Weekly deliveries      | Due subscriptions are processed when the local catalogue is opened                       | Scheduled server command places weekly COD orders and advances delivery dates                                                                 |
| Newsletter and contact | Stored for the local store manager                                                       | Database-backed signups and support inbox. Newsletter campaigns are sent separately.                                                          |
| Order tracking         | Local manager changes the fulfilment stage                                               | Server-authorized manager updates. The timeline records store-managed status.                                                                 |

### Payments and fulfilment

Configure Razorpay **test mode**, enable automatic capture, and register `https://YOUR-API-HOST/api/payments/webhook` for `payment.captured`. Use the webhook's own secret. The frontend receives the publishable test key ID and gateway order ID. The backend checks the checkout HMAC, verifies capture, amount, currency and order ID with the provider, and verifies webhook HMACs over the original request bytes. Captured webhook replays preserve a single payment record. Production money movement is outside this test-mode configuration.

Orders reserve stock at checkout. Gateway order creation happens after the stock transaction commits. An in-progress lease and receipt lookup support retries. The scheduled job reconciles unpaid reservations older than 24 hours and restores stock for expired orders. A capture arriving after expiry is marked **Payment review** for the manager to reconcile in Razorpay before fulfilment.

COD orders progress through Confirmed, Packing, Out for delivery and Delivered. Delivery completion records cash collection. Revenue includes collected COD and captured online payments. The dashboard's seven-day chart measures confirmed order value. CSV reports include discounts and delivery fees.

The sample service map and delivery windows are in `shared/commerce.js`. The default delivery fee is ₹29, with free delivery from a ₹499 subtotal. `FRESH10` gives 10% off baskets of ₹199 or more, capped at ₹100. Prices and coupon eligibility are recalculated on the server.

### Weekly processing

```sh
npm run subscriptions
```

Run this command hourly using a scheduler with the same database and Razorpay environment as the API. Baskets use available products and the current price at renewal. Each due subscription creates one COD order per scheduled date. Insufficient selection defers creation. Cancellation stops future renewals. The command also reconciles abandoned payment reservations.

## REST API

All routes below are under `/api`. Send JSON bodies. Authenticated requests use `Authorization: Bearer <token>`.

| Routes                                                                              | Function                                                                                                                      |
| ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `GET /health`, `GET /catalog`                                                       | Service health and public storefront data                                                                                     |
| `GET /products`, `GET /products/:id`                                                | Paginated products and product detail. Query parameters include `q`, `category`, `max`, `rating`, `sort`, `page` and `limit`. |
| `POST /auth/register`, `/auth/login`, `/auth/logout`, `/auth/forgot`, `/auth/reset` | Customer identity and recovery                                                                                                |
| `GET /me/state`, `PATCH /me`, `PUT /me/cart`, `PUT /me/wishlist`                    | User-scoped shopping state                                                                                                    |
| `POST /addresses`, `PUT /addresses/:id`, `DELETE /addresses/:id`                    | Delivery address management                                                                                                   |
| `POST /orders`, `GET /orders`, `GET /orders/:id`                                    | Validated checkout, history and tracking                                                                                      |
| `POST /orders/:id/payment`, `POST /orders/:id/verify`, `POST /payments/webhook`     | Provider order setup, callback verification and capture notification                                                          |
| `POST /reviews`, `POST /subscriptions`, `DELETE /subscriptions/:id`                 | Moderated reviews and weekly basket management                                                                                |
| `POST /assistant`, `POST /newsletter`, `POST /contact`                              | Shopping assistance and store communications                                                                                  |
| `GET /admin`, `PUT/PATCH/DELETE /admin/:resource/:id`                               | Role-limited catalogue, inventory, orders, customers, coupons, homepage banner, subscriptions and review management           |
| `POST /uploads/sign`                                                                | Short-lived signed Cloudinary upload parameters for administrators                                                            |

Collections cover users, products, categories, carts, wishlists, orders, payments, reviews, coupons, addresses, recipes, subscriptions, inventory adjustments, banners, reset tokens, signups and support messages. Password hashes and reset tokens are excluded from customer and dashboard payloads.

## Tests and builds

```sh
npm test
npm run test:database
npm run build
```

The default suite checks catalogue integrity, translation coverage for catalogue names, assets, authoritative pricing, invalid quantities, stock, coupon caps, ownership, role checks, subscription renewal, moderation, reservation release, payment signatures and a rendered customer checkout flow. The database suite launches an isolated MongoDB replica set and the actual Express server. It seeds test data, signs in, races two orders for the final unit, retries the successful order, and verifies signed webhook replay handling. Its first run downloads a MongoDB test binary. Set `MONGOMS_SYSTEM_BINARY` to use an existing local binary.

Vite writes production assets to `dist/`. Provider account credentials are needed for an end-to-end Razorpay checkout, Cloudinary upload, AI call and SMTP delivery.

## Deployment

1. **MongoDB Atlas** — Create a replica-set cluster, database user and network access rules for the API service. Store the connection string on Render. Use a separate database for staging.
2. **Render API** — Import the project using `render.yaml`, or configure a Node web service with `npm ci --omit=dev` and `npm start`. Set the environment variables above. Use `/api/health` as the health check. The API expects one trusted reverse-proxy hop.
3. **Seed** — Run `npm run seed` once against the intended database. Configure a private manager credential for this environment.
4. **Vercel frontend** — Import the project as a Vite app, set the project root to the directory containing `package.json`, build with `npm run build` and serve `dist`. Set `VITE_API_BASE` to the Render URL plus `/api`.
5. **Connect the hosts** — Set `FRONTEND_ORIGIN` to the final Vercel origin, configure the webhook and mail sender, and schedule the weekly processing command.
6. **Verify staging** — Place a COD order and a Razorpay test order, confirm capture in the provider dashboard, advance delivery status in FreshBasket, and confirm stock and the ledger reflect each order once. Replace the sample service areas, catalogue stock, promotional copy, testimonials and store policies with the operator's actual information before taking customer orders.

Deployment references: [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite), [Express on Render](https://render.com/docs/deploy-node-express-app), [Razorpay Standard Checkout](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/), [Razorpay webhook validation](https://razorpay.com/docs/webhooks/validate-test/).

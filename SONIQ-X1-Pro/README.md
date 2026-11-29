# SONIQ X1 Pro

A complete, single-product headphone storefront built for a Fiverr portfolio. Explore three finishes, inspect the product, build a cart, and place a simulated order. SONIQ, both headphone models, the listeners, specifications and commercial policies are fictional.

## Run locally

Use Node.js 22.13 or newer and npm. From the project directory, run the following commands.

```sh
npm ci
npm run dev
```

Open **http://localhost:3000**. Development and production builds use Next.js App Router with webpack. Fonts and product images ship with the project.

## Build and deploy

```sh
npm test
npm run typecheck
npm run build
```

Next.js exports a complete static site to **out/**. Deploy the contents of that directory at the root of an HTTPS domain. Configure directory indexes so that a path such as `/checkout/` serves `/checkout/index.html`. Keep the generated `_next/` tree, images and navigation files together. For a local production preview, run `python3 -m http.server 4173 --directory out` and open **http://localhost:4173**.

On **Vercel**, import the repository, select the Next.js preset, and use `npm run build`. For **Netlify** or **Cloudflare Pages**, use the same build command and set the publish directory to `out`. The project needs no database, payment keys or application server. Serve the generated 404 page for missing paths when supported by the host.

Set the optional build-time variable `NEXT_PUBLIC_SITE_URL` to your site’s full origin before building for another domain. This controls absolute social preview and sharing URLs. Example:

```sh
NEXT_PUBLIC_SITE_URL=https://headphones.example.com npm run build
```

## Try the buying experience

1. In the hero, cycle through the finishes. **Buy Now** adds the displayed pair to the cart. The navigation’s Buy Now link jumps to the configurator.
2. In the configurator, select a finish, compare the exterior and rear cushion views, choose a quantity, and add it to the cart. Matching finishes combine, up to 99 per finish.
3. Adjust a quantity or remove a finish in the cart drawer. Refresh the page to check persistence.
4. Expand **Add a discount code** and enter **SONIQ10** for 10% off the merchandise subtotal. Codes accept mixed case and surrounding spaces. Remove the code to restore the regular total.
5. Choose **Continue to checkout**, then **Use sample details**. Standard delivery is free. Express adds $15 after the discount. Prices are USD, and this simulation assesses no tax.
6. Choose **Place demo order**. The confirmation shows the order ID, products, discount, shipping and final total. The cart clears after confirmation.

For an exact pricing check, two pairs cost **$498**. Applying SONIQ10 and choosing express yields **$463.20**.

## Storefront features

- A cinematic product hero, animated finish changes and original studio, lifestyle and material imagery.
- Three matching colorways with transparent WebP product images in two viewing angles.
- Technical specifications, side-by-side comparison, review filters, accessible FAQs and customer-care pages.
- Responsive navigation, a mobile sticky purchase action, a native modal cart drawer, order notifications and empty states.
- Self-hosted Space Grotesk and Inter, Lucide icons, semantic landmarks, visible keyboard focus, reduced-motion support, lazy-loaded editorial images and Open Graph metadata.
- Browser-local demo newsletter registration and working social sharing links.

## Data and privacy

The cart is stored under `soniq.cart.v1` in local storage. Product prices and discounts are recomputed from the catalogue in integer cents. The store validates persisted items on rehydration and listens for cart updates from other tabs.

Shipping input stays in React state. The confirmation stores an anonymous receipt under `soniq.receipt.v1` in session storage for refreshes within the tab. There are no card fields, payment requests, order emails or fulfillment integrations. The newsletter stores only a local `soniq.newsletter.v1` subscription flag and discards the entered address. Clearing site data resets the experience.

## Project structure

| Path                                       | Responsibility                                                                                   |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| `app/`                                     | App Router pages, title and social metadata, site layout, responsive styles                      |
| `app/information/[slug]/`                  | Statically generated support, shipping, privacy and terms pages                                  |
| `components/product.tsx`                   | Hero, product gallery, finish and quantity controls, mobile purchase action                      |
| `components/features.tsx`, `community.tsx` | Product storytelling, specifications, comparison, reviews and FAQs                               |
| `components/store.tsx`                     | Shared cart state, storage synchronization, receipt creation and notifications                   |
| `components/chrome.tsx`                    | Header, footer, cart drawer, coupon entry and totals                                             |
| `components/checkout.tsx`                  | Shipping, simulated payment, order summary and confirmation                                      |
| `lib/shop.ts`                              | Product catalogue, pricing, quantity operations and persisted data validation                    |
| `public/images/`                           | Original AI-generated photography, transparent product finishes and fictional listener portraits |
| `tests/`                                   | Cart unit tests and React interaction tests                                                      |
| `FIVERR-CASE-STUDY.md`                     | Short, portfolio-ready project description                                                       |

## Quality checks

`npm test` runs Node’s test runner for cart arithmetic and storage validation, then Vitest, jsdom and React Testing Library for the shopping interface. The interaction tests cover gallery changes, mixed finishes, quantity limits in the model, drawer updates, discounts, restoration after remounting, invalid shipping details, express delivery, loading feedback, confirmation, review filtering, FAQs, navigation and newsletter signup.

`npm run typecheck` checks TypeScript. `npm run build` validates the production export. For a visual review, check desktop, tablet and narrow mobile viewports, keyboard-only navigation, the cart drawer, and both the filled and empty checkout routes.

## Design assets

Product and lifestyle images were generated for this concept. The series uses one headphone silhouette with oval metal earcups, a circular brushed hinge and cushioned headband. The supplied transparent views, product close-up and environmental portrait give the page consistent materials across contexts. Space Grotesk and Inter are distributed through Fontsource under their package licenses. Lucide icons are provided by lucide-react.

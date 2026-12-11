# AAG — The Art of Fire

A cinematic portfolio concept for an imagined Indian fine-dining restaurant. The reservation form runs entirely in the browser. It sends no personal information and creates no bookings. Hours, address, contact details, social destinations and INR prices are illustrative.

## Run locally

Use Node.js 22.12 or newer with npm. From the directory containing `package.json`, run the following commands.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The development server updates when you edit a component or stylesheet.

## Deploy

Build the site, then check the production output locally.

```sh
npm run build
npm run preview
```

Upload the **contents of `dist/`** to the root of any static HTTPS host. For a Git-based deployment on Netlify, Cloudflare Pages or Vercel, set the project root to this directory, use `npm ci` for installation, `npm run build` for the build, and `dist` for the output directory. All anchors lead to sections on the same page. The build needs no secrets, database or external media service.

## Update the experience

- Edit dish names, ingredients, dietary flags, descriptions, prices, gallery slides and experience chapters in `src/content.ts`. Prices are numbers in whole rupees. The signature showcase and à la carte menu share the same dish data.
- Edit tasting courses and prices in `src/Sections.tsx`, booking slots and illustrative business details in `src/Reservations.tsx`, and brand tokens or breakpoints in `src/styles.css`.
- Replace local media in `public/media/`. Keep matching poster and film compositions for a smooth handoff between still image and video. Each image reference has descriptive alternative text where the image carries content.
- Use the list view for a linear reading order of all five creations. The carousel supports touch, previous/next controls and arrow keys. The space gallery also supports labelled selectors and arrow keys.
- The hero film pauses out of view and in background tabs. Reduced-motion mode starts with a still, disables scroll animations and uses native scrolling. Visitors can explicitly play the film.
- A production reservation service would need server-side availability, contact validation and an actual confirmation workflow before replacing the demo wording.

## Media and licences

Original generated restaurant imagery and film provenance are documented in `editorial-media.md` and `hero-media.md`. The locally hosted Cormorant Garamond and Manrope fonts use the SIL Open Font License. Both license texts ship in `public/fonts/`. The React, TypeScript, Tailwind CSS, GSAP, ScrollTrigger and Lenis dependency versions are recorded in the package files.

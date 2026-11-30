# TouchTree

**Go somewhere. Feel something.**

An interactive travel atlas with 18 fictional stays on six continents. The discovery map, destination search, curated experiences, saved collection and property pages share a typed dataset. All photographs and fonts are served locally.

## Run locally

Use Node.js 24.15 or newer in the 24.x LTS line with npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Next.js. To check and serve a production build:

```sh
npm test
npm run build
npm start
```

The build type-checks the application and exports a complete static site to `out/`. Every property has a directly addressable route at `/stays/[slug]/`. Static hosts should serve directory indexes and the exported 404 page. No environment variables, API keys or database are needed.

## Project structure

| Location | Purpose |
| --- | --- |
| `app/` | App Router pages, layout, metadata, loading UI, transitions and responsive styles |
| `components/Atlas.tsx`, `Relief.tsx` | Illustrated world atlas, region markers, drag and keyboard panning, zoom controls and lazy-loaded WebGL relief |
| `components/Discovery.tsx`, `SearchBar.tsx` | Discovery composition, motion, filters, dates and curated experiences |
| `components/StayCard.tsx`, `Details.tsx` | Shared editorial cards, photo galleries, stay guides and reservation estimates |
| `components/Shell.tsx`, `Dialog.tsx`, `Brand.tsx` | Navigation, profile, footer, native accessible dialogs and original tree symbol |
| `lib/stays.ts` | 18 unique fictional properties, region and mood taxonomy, photo references |
| `lib/discovery.ts` | Combined search, capacity, nightly price range, amenities, dates and cost calculations |
| `lib/store.ts` | Zustand discovery preferences and persistent local travel journal |
| `public/photos/` | 54 optimized WebP photographs and individual source credits |
| `tests/` | Catalog, filter and availability regression checks |

## Art direction and interaction

The design uses forest green, terracotta, sunlight yellow and warm paper tones. Fraunces supplies the editorial headlines, with Manrope for controls and readings. The shared CSS tokens and Tailwind configuration define the palette, typography, page gutters and breakpoints. The original tree mark and contour lines are vector artwork. The atlas is an original generated miniature-world illustration.

On desktop, the atlas occupies the right side of an editorial opening spread. A demand-rendered Three.js mesh gives the illustrated relief subtle pointer-responsive depth. React Three Fiber and Drei load after the initial illustration. Smaller screens, reduced-motion preferences, low-core-count devices and unavailable WebGL use the interactive two-dimensional atlas. The markers, destination menu and text search work independently of WebGL.

GSAP entrance choreography, ScrollTrigger reveals, magnetic hover and CSS transitions respect reduced-motion preferences. Native dialogs support focus containment, Escape and focus restoration. Mobile uses a stacked atlas, compact search controls and a fixed action bar on stay pages.

## Demo behavior

- Select a marker to filter a region. Use the destination menu as a keyboard-accessible alternative. Selecting a region again clears it. Map zoom and reset controls work with touch and keyboard.
- Destination search matches names, countries, regions, property types and moods. Additional constraints combine. Dates and guest changes are applied with **Find stays**. Advanced filters apply with **Show stays**.
- Each property blocks two maintenance nights per calendar month. The details panel lists the dates. Stays can run from 1 to 30 nights. Check-out is exclusive and allowed on the first blocked night.
- The estimate equals the number of nights multiplied by the listed USD nightly rate, with no additional fees. Reservation previews create no real booking or payment.
- Hearts, traveler name and newsletter preference persist in local storage on the current browser. The newsletter form saves a demonstration preference locally. No email is sent. Clear browser storage to erase the journal.
- Listing names, hosts, descriptions, ratings, reviews and availability are fictional. Photographs illustrate the setting and architecture. Photo source links and the Pexels license are listed in [the credits](public/photos/CREDITS.md). The font packages include their SIL Open Font Licenses.

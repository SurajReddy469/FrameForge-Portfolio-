import { profile } from "./profile";

/**
 * CENTRAL EDITABLE DATA
 * Personal details, services, and featured freelance/engineering projects.
 */

export type ProjectGroup = "commerce" | "apps" | "spatial";

export interface Project {
  slug: string;
  title: string;
  category: string;
  group: ProjectGroup;
  year: string;
  role: string;
  kind: "Concept project" | "Commissioned project";
  problem: string;
  solution: string;
  demoScope: string;
  description: string;
  highlights: string[];
  image: string;
  gallery?: { src: string; alt: string }[];
  tags: string[];
  architecture?: string;
  link?: string; // live URL (optional)
  adminLink?: string; // admin console URL (optional)
  repo?: string; // source code URL (optional)
  embeddable?: boolean; // whether live site can render inside iframe stage
}

const projects: Project[] = [
  {
    slug: "urbannest",
    title: "UrbanNest Real Estate",
    category: "Real Estate Portal",
    group: "apps",
    year: "2026",
    role: "Frontend Portal & Interactive Tools",
    kind: "Concept project",
    problem: "Property buyers need to compare likely monthly costs alongside location and amenities before arranging a viewing.",
    solution: "I brought listing comparison, a mortgage estimate and the tour request into one browsing flow. An agent could use the shortlist to prepare a more focused viewing.",
    demoScope: "Listings, finance estimates and tour requests are examples. Requests do not book a viewing with an agent.",
    description:
      "Luxury residential property portal featuring multi-criteria search filters, side-by-side listing comparisons, an interactive mortgage calculator, tour booking, and an admin listing manager.",
    highlights: [
      "Rich property dossiers with RERA details, architectural specs, amenities, and multi-room galleries.",
      "Side-by-side Compare Modal and real-time EMI / down-payment Mortgage Calculator.",
      "Authenticated admin console for managing listings, tour requests, and featured stock.",
    ],
    image: "/images/projects/urbannest.png",
    gallery: [
      { src: "/images/projects/gallery/urbannest-2.png", alt: "UrbanNest curated real estate catalog" },
      { src: "/images/projects/gallery/urbannest-3.png", alt: "UrbanNest admin portal authentication view" },
    ],
    tags: ["React", "Vite", "Tailwind CSS", "SPA"],
    architecture: "Vite + React SPA with multi-criterion client filtering, interactive EMI calculations, and SPA fallback routing for deep property/admin URLs.",
    link: "https://urbannest-estates.vercel.app/",
    adminLink: "https://urbannest-estates.vercel.app/admin",
    repo: "https://github.com/SurajReddy469/FrameForge-Portfolio-/tree/main/projects/urbannest",
  },
  {
    slug: "helios-home",
    title: "Helios Home",
    category: "CleanTech Platform",
    group: "apps",
    year: "2026",
    role: "UI Architecture & Frontend Engineering",
    kind: "Concept project",
    problem: "Homeowners need to understand how a battery changes their evening energy use before asking an installer for a survey.",
    solution: "I connected the household load controls to a day-long energy simulation and a survey request. An installer can use the same scenario to explain a proposed system.",
    demoScope: "The calculator uses illustrative assumptions. Survey requests stay in the browser, and the demo does not dispatch an installer.",
    description:
      "Nordic daylight residential solar, battery storage, and EV energy configurator with an interactive 24-hour energy flow studio, illustrative savings calculator, and a site-survey dispatch demo.",
    highlights: [
      "Animated 24-hour solar, battery, grid, and EV flow telemetry with interactive time scrubber and blackout simulation.",
      "Illustrative payback model with an adjustable household load and a fixed incentive assumption.",
      "Connected site-survey request drawer paired with an operational dispatch view on /admin.",
    ],
    image: "/images/projects/helios-home.jpg",
    gallery: [
      { src: "/images/projects/gallery/helios-home-2.jpg", alt: "Helios Home wall battery storage system" },
      { src: "/images/projects/gallery/helios-home-3.jpg", alt: "Helios Home residential EV wall charger" },
    ],
    tags: ["Next.js 16", "TypeScript", "Framer Motion", "Tailwind CSS"],
    architecture: "Static Next.js App Router export driving stateful telemetry simulation, real-time payback math, and shared localStorage survey dispatch state.",
    link: "https://helios-home-solar.vercel.app/",
    adminLink: "https://helios-home-solar.vercel.app/admin/",
    repo: "https://github.com/SurajReddy469/FrameForge-Portfolio-/tree/main/projects/helios-home",
  },
  {
    slug: "aag-the-art-of-fire",
    title: "AAG — The Art of Fire",
    category: "Fine Dining & Motion",
    group: "spatial",
    year: "2026",
    role: "Creative Direction & Motion Engineering",
    kind: "Concept project",
    problem: "A diner choosing a tasting menu needs to understand the food and find a suitable table in the same visit.",
    solution: "I designed the menu filters and seating flow together. A guest can narrow the menu by dietary preference, then choose a table while the meal is still in mind.",
    demoScope: "The guest and host views demonstrate a reservation workflow. Requests do not reserve a table at a restaurant.",
    description:
      "Atmospheric Indian hearth-dining showcase featuring a choreographed video hero, 15-dish seasonal signature menu, tasting courses, interactive seating reservation drawer, and Maître d’ operations console.",
    highlights: [
      "Streaming fire hero video with GSAP scroll choreography, Lenis smooth scroll, and reduced-motion stillness fallback.",
      "15-dish signature showcase and tasting course matrix with dietary filters and chef storytelling.",
      "Interactive table seating selector synchronized with a Maître d’ reservation console on /admin.",
    ],
    image: "/images/projects/aag.webp",
    gallery: [
      { src: "/images/projects/gallery/aag-2.webp", alt: "AAG dining room architectural interior" },
      { src: "/images/projects/gallery/aag-3.webp", alt: "AAG open-hearth spice preparation" },
    ],
    tags: ["React 19", "TypeScript", "GSAP", "Lenis"],
    architecture: "Vite + React 19 bundle with ScrollTrigger choreography, Lenis smooth scroll orchestration, and path-switched /admin Maître d’ desk.",
    link: "https://aag-art-of-fire.vercel.app/",
    adminLink: "https://aag-art-of-fire.vercel.app/admin",
    repo: "https://github.com/SurajReddy469/FrameForge-Portfolio-/tree/main/AAG",
  },
  {
    slug: "muse-dept",
    title: "Muse Dept.",
    category: "Luxury Fashion",
    group: "commerce",
    year: "2026",
    role: "Editorial UI & E-Commerce Engineering",
    kind: "Concept project",
    problem: "Buying an unfamiliar garment online raises two questions: how will it fit, and what goes with it?",
    solution: "I built fabric inspection, a fit quiz and a look builder around the same catalog so shoppers can compare pieces before adding a look to the bag.",
    demoScope: "The catalog manager, bag and checkout demonstrate store operations. Orders are examples and no payments are collected.",
    description:
      "12-piece editorial fashion atelier storefront with pointer-driven zoom inspection, colorway variants, Look Builder styling, interactive Fit Quiz, slide-out shopping bag, and live catalog manager.",
    highlights: [
      "12-piece seasonal capsule with provenance dossiers, fabric breakdowns, and hover loupe magnification.",
      "Interactive Look Builder and Fit Quiz integrated with colorway variant switching and promo checkout.",
      "Synchronized owner catalog and order console accessible directly at /manage.",
    ],
    image: "/images/projects/muse-dept.webp",
    gallery: [
      { src: "/images/projects/gallery/muse-dept-2.webp", alt: "Muse Dept. striped resort shirting" },
      { src: "/images/projects/gallery/muse-dept-3.webp", alt: "Muse Dept. sculptural leather cherry bag" },
    ],
    tags: ["Editorial Commerce", "JavaScript", "Catalog Manager"],
    architecture: "Zero-framework modular ES application with cleanUrls routing, persisted cart/lookbook state, and owner catalog management at /manage.",
    link: "https://muse-dept-atelier.vercel.app/",
    adminLink: "https://muse-dept-atelier.vercel.app/manage",
    repo: "https://github.com/SurajReddy469/FrameForge-Portfolio-/tree/main/projects/muse-dept",
  },
  {
    slug: "touchtree",
    title: "TouchTree",
    category: "3D Travel Atlas",
    group: "spatial",
    year: "2026",
    role: "Spatial 3D & Next.js Engineering",
    kind: "Concept project",
    problem: "Guests often know the atmosphere they want before they know which destination to search for.",
    solution: "I paired a navigable globe with mood and date filters. Guests can move from an idea for a trip to a shortlist of stays and an estimated reservation.",
    demoScope: "The atlas and host console use a curated sample inventory. Dates and estimates do not represent live availability.",
    description:
      "Interactive 3D architectural stays atlas with spatial globe navigation, mood and date discovery, curated global destination dossiers, and a synchronized host reservation console.",
    highlights: [
      "React Three Fiber spatial atlas allowing visitors to orbit and inspect global architectural retreats.",
      "Mood, climate, and date discovery filters paired with multi-photo stay dossiers.",
      "Reservation estimator and host property management console on /admin.",
    ],
    image: "/images/projects/touchtree.webp",
    gallery: [
      { src: "/images/projects/gallery/touchtree-2.webp", alt: "TouchTree forested timber sanctuary stay" },
      { src: "/images/projects/gallery/touchtree-3.webp", alt: "TouchTree cliffside architectural retreat" },
    ],
    tags: ["Next.js 16", "React Three Fiber", "Three.js", "GSAP"],
    architecture: "Static Next.js export pairing React Three Fiber spatial map rendering with URL-synced mood/date filters and host reservation management.",
    link: "https://touchtree-atlas.vercel.app/",
    adminLink: "https://touchtree-atlas.vercel.app/admin/",
    repo: "https://github.com/SurajReddy469/FrameForge-Portfolio-/tree/main/projects/touchtree",
  },
  {
    slug: "stride-athletics",
    title: "STRIDE Athletics",
    category: "Full-Stack Commerce",
    group: "commerce",
    year: "2026",
    role: "Full-Stack Storefront & Database Engineering",
    kind: "Concept project",
    problem: "Footwear shoppers need size-level availability, and the shop team needs a way to keep it current.",
    solution: "I connected size selection, stock checks and order handling to the same SQLite catalog. The owner view shows how a stock adjustment carries through to the storefront.",
    demoScope: "The catalog and orders are demo data. A commercial launch would need durable hosted storage, protected operations and a payment provider.",
    description:
      "Performance footwear e-commerce storefront backed by a Node.js and SQLite persistence layer with synchronized stock controls, order fulfillment workflows, and an owner catalog console.",
    highlights: [
      "SQLite-persisted product catalog, size stock tracking, and real-time order placement.",
      "Category-driven storefront covering running, training, and lifestyle silhouettes.",
      "Owner /admin dashboard to publish drops, adjust inventory, and update fulfillment statuses.",
    ],
    image: "/images/projects/stride-athletics.webp",
    gallery: [
      { src: "/images/projects/gallery/stride-athletics-2.webp", alt: "STRIDE Velocity R1 carbon running silhouette" },
      { src: "/images/projects/gallery/stride-athletics-3.webp", alt: "STRIDE Axis performance trainer" },
    ],
    tags: ["Node.js 22", "SQLite", "Serverless API", "Admin Console"],
    architecture: "Node.js 22 serverless runtime with SQLite schema initialization, synchronized storefront/admin state, and transactional order checkout.",
    link: "https://stride-athletics-store.vercel.app/",
    adminLink: "https://stride-athletics-store.vercel.app/admin",
    repo: "https://github.com/SurajReddy469/FrameForge-Portfolio-/tree/main/projects/stride-athletics",
  },
  {
    slug: "freshbasket",
    title: "FreshBasket",
    category: "Grocery Marketplace",
    group: "commerce",
    year: "2026",
    role: "Full-Stack Commerce & State Architecture",
    kind: "Concept project",
    problem: "Building a weekly grocery basket item by item makes repeat buying tedious.",
    solution: "I connected recipes to their ingredients and built a delivery-slot checkout. Shoppers can assemble a meal in one action and choose when they want it.",
    demoScope: "The public storefront demonstrates the shopping journey. The repository includes a separate commerce API. The demo does not collect payment or schedule deliveries.",
    description:
      "Full-stack organic grocery storefront featuring a 68-product catalog, shoppable recipe bundles, delivery-slot checkout, recurring subscriptions, and a connected store administration backend.",
    highlights: [
      "68-SKU catalog with instant search, category filtering, and shoppable recipe bundle additions.",
      "Redux Toolkit cart synchronization, scheduled delivery-slot selection, and subscription renewals.",
      "Express API server with JWT auth, rate limiting, Razorpay webhook handling, and automated Vitest coverage.",
    ],
    image: "/images/projects/freshbasket.webp",
    gallery: [
      { src: "/images/projects/gallery/freshbasket-2.webp", alt: "FreshBasket organic berry harvest crate" },
      { src: "/images/projects/gallery/freshbasket-3.webp", alt: "FreshBasket farm-picked avocados" },
    ],
    tags: ["React 19", "Vite", "Redux Toolkit", "Express"],
    architecture: "React 19 + Redux Toolkit storefront deployed as a standalone HashRouter SPA on Vercel, paired in workspace with an Express + Razorpay API.",
    link: "https://freshbasket-market.vercel.app/",
    repo: "https://github.com/SurajReddy469/FrameForge-Portfolio-/tree/main/projects/freshbasket",
  },
  {
    slug: "greeni-microgreens",
    title: "Greeni Microgreens",
    category: "Farm E-Commerce",
    group: "commerce",
    year: "2026",
    role: "Full-Stack Next.js & PostgreSQL Engineering",
    kind: "Concept project",
    problem: "A local farm needs to tell people whether it serves their address before they commit to a recurring order.",
    solution: "I connected delivery-zone pricing, subscription options and order tracking. A customer can check the delivery terms while choosing a plan.",
    demoScope: "The showcase uses a development catalog and illustrative orders. Do not enter payment details or expect a delivery.",
    description:
      "Hyderabad microgreens farm storefront with a 14-product catalog, three recurring subscription plans, PIN-code delivery zone pricing, order timeline tracking, and a PostgreSQL-backed admin dashboard.",
    highlights: [
      "14-product farm catalog and three 28-day subscription plans priced in paise with coupon validation.",
      "Dual-mode embedded PGlite and PostgreSQL/Supabase migration pipeline deployed live to Vercel.",
      "Full /admin operations suite covering inventory, delivery zones, subscriber requests, coupons, and audit logs.",
    ],
    image: "/images/projects/greeni-microgreens.webp",
    gallery: [
      { src: "/images/projects/gallery/greeni-microgreens-2.webp", alt: "Greeni Microgreens indoor vertical farm" },
      { src: "/images/projects/gallery/greeni-microgreens-3.webp", alt: "Greeni fresh harvested microgreen trays" },
    ],
    tags: ["Next.js App Router", "PostgreSQL", "PGlite", "Supabase"],
    architecture: "Next.js App Router full-stack build running embedded PGlite PostgreSQL in serverless /tmp storage with schema migrations and strict security policies.",
    link: "https://greeni-microgreens-store.vercel.app/",
    repo: "https://github.com/SurajReddy469/greeni-microgreens",
  },
  {
    slug: "soniq-x1-pro",
    title: "SONIQ X1 Pro",
    category: "Acoustic Hardware",
    group: "commerce",
    year: "2026",
    role: "Product Launch UI & Interactive Specs",
    kind: "Concept project",
    problem: "A headphone launch page needs to explain differences between editions before a shopper chooses a finish.",
    solution: "I linked the color selector to product imagery and designed an interactive frequency-response display, then carried the selected edition into checkout.",
    demoScope: "The bag, checkout and tracking views simulate an order. They do not charge a card or send a shipment.",
    description:
      "Flagship noise-canceling headphone launch site with interactive colorway editions, frequency-response acoustic storytelling, express checkout, and live order tracking.",
    highlights: [
      "Interactive anodized colorway switcher pairing visual finishes with studio hardware photography.",
      "Visual frequency-response breakdown, engineering story chapters, and community listening notes.",
      "Persisted bag checkout flow and public order-tracking lookup across /checkout and /track-order.",
    ],
    image: "/images/projects/soniq-x1-pro.webp",
    gallery: [
      { src: "/images/projects/gallery/soniq-x1-pro-2.webp", alt: "SONIQ X1 Pro precision machined earcup detail" },
      { src: "/images/projects/gallery/soniq-x1-pro-3.webp", alt: "SONIQ X1 Pro studio listening lifestyle view" },
    ],
    tags: ["Next.js 16", "Framer Motion", "Tailwind CSS", "Static Export"],
    architecture: "Next.js 16 static export combining shared acoustic hardware tokens, colorway product state, and multi-route checkout/tracking views.",
    link: "https://soniq-x1-pro-audio.vercel.app/",
    repo: "https://github.com/SurajReddy469/FrameForge-Portfolio-/tree/main/projects/soniq-x1-pro",
  },
];

export const site = { ...profile, projects };

export function projectCard({ slug, title, category, group, image, kind }: Project) {
  return { slug, title, category, group, image, kind };
}

export type ProjectCard = ReturnType<typeof projectCard>;
export type Site = typeof site;

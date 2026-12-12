# Code by Suraj — Portfolio

Personal & freelance developer portfolio for **Suraj Reddy Chalamalla** (`Code by Suraj`), built with Next.js App Router, TypeScript, GSAP, Framer Motion, and Lenis.

## Project Structure

```text
src/
├── app/                   # Routes: /, /work, /work/[slug], /about, /contact
├── components/
│   ├── layout/            # Navbar, Footer, SmoothScroll, Preloader, CustomCursor
│   ├── sections/          # Hero, AboutSection, ProjectList, ContactSection, PageHero
│   ├── work/              # WorkBrowser, ProjectPreview
│   ├── contact/           # ContactForm
│   └── ui/                # MagneticButton, MaskReveal, ParallaxImage
├── data/
│   ├── site.ts            # Personal info, skills, services, education, projects
│   └── pages.ts           # Copy for /about, /work, and /contact
└── lib/
    └── intro.ts           # Preloader → Hero animation coordination
```

## Local Development

```bash
npm install
npm run dev
```

For production locally:

```bash
npm run build
npm run start
```

## Configuration

Copy `.env.local.example` to `.env.local` and set:
- `NEXT_PUBLIC_FORM_ENDPOINT` — Formspree endpoint URL for `/contact`
- `NEXT_PUBLIC_SITE_URL` — Canonical site URL when deployed

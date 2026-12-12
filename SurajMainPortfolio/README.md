# Code by Suraj — Portfolio

Personal & freelance developer portfolio for **Suraj Reddy Chalamalla** (`Code by Suraj`), built with Next.js App Router, TypeScript, GSAP, Framer Motion, and Lenis.

## Project Structure

```text
src/
├── app/                   # Home, work, case studies, services, about, contact and privacy
├── components/
│   ├── layout/            # Navbar, Footer, SmoothScroll, Preloader, CustomCursor
│   ├── sections/          # Hero, AboutSection, ProjectList, ContactSection, PageHero
│   ├── work/              # WorkBrowser, ProjectPreview
│   ├── contact/           # ContactForm
│   └── ui/                # MagneticButton, MaskReveal, ParallaxImage
├── data/
│   ├── profile.ts         # Identity, contact, skills and education
│   ├── site.ts            # Portfolio projects and case studies
│   ├── offers.ts          # Packages, process and FAQs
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
- `RESEND_API_KEY` and `CONTACT_FROM_EMAIL`, `FORMSPREE_ENDPOINT`, or `CONTACT_WEBHOOK_URL` — configure one direct delivery provider for `/api/contact`. The existing `NEXT_PUBLIC_FORM_ENDPOINT` setting is also supported. Without a provider the form offers an email draft and a copyable brief.
- `NEXT_PUBLIC_SITE_URL` — canonical production origin

Optional photo, mailbox, LinkedIn, Search Console and analytics settings are in `.env.local.example`. Build again after changing public settings. See the [improvement tracker](IMPROVEMENT-CHECKLIST.md) for verified work and outstanding production setup.

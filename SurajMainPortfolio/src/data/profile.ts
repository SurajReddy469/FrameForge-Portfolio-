export const profile = {
  name: "Suraj Reddy Chalamalla",
  displayName: "Suraj Reddy",
  brand: "Code by Suraj",
  location: "India",
  badge: "Available for freelance · India",
  description:
    "Portfolio of Suraj Reddy Chalamalla (Code by Suraj) — freelance web developer building fast, interactive websites and full-stack web applications.",
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "https://code-by-suraj.vercel.app"),

  // Preloader greetings (last one stays on screen until the exit)
  greetings: ["Hello", "నమస్కారం", "नमस्ते", "Bonjour"],

  // Abstract sculptural artwork displayed in Hero and About
  portrait: {
    src: "/images/hero-artwork.jpg",
    alt: "Minimalist 3D abstract architectural sculpture in slate, charcoal, and cobalt blue",
  },

  // Large editorial paragraph on the homepage.
  intro:
    "I’m Suraj, an independent developer in India. I like turning the fiddly parts of running a business into something simple, whether that’s choosing a product size or finding an open table. You’ll work with me from the first sketch through launch.",

  nav: [
    { label: "Work", href: "/work" },
    { label: "Services", href: "/services" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],

  contact: {
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "surajreddychalamalla@gmail.com",
    phone: "",
    socials: [
      { label: "GitHub", href: "https://github.com/SurajReddy469" },
      { label: "LinkedIn", href: process.env.NEXT_PUBLIC_LINKEDIN_URL || "https://in.linkedin.com/in/suraj-reddy-chalamalla-520a23386" },
    ],
  },

  resumeUrl: "", // Set to "/resume.pdf" once you add public/resume.pdf

  skills: [
    "Next.js & React",
    "TypeScript & JavaScript",
    "GSAP & Framer Motion",
    "Full-Stack APIs & Databases",
    "Responsive UI & Design Systems",
    "Vercel & Git Deployment",
  ],
  services: [
    "Custom Portfolio & Brand Sites",
    "Full-Stack Next.js Web Apps",
    "Interactive Landing Pages",
    "E-Commerce & Admin Dashboards",
    "UI Engineering & Redesigns",
  ],
  delivery: [
    {
      scope: "Landing & Brand Showcase",
      timeline: "5–7 days",
      detail: "Custom editorial layout, responsive engineering, motion choreography, and production deployment.",
    },
    {
      scope: "Custom Storefront or Booking Portal",
      timeline: "1–2 weeks",
      detail: "Interactive catalog or reservation flow, cart/checkout state, and an owner operations console.",
    },
    {
      scope: "Full-Stack Web App & Admin Suite",
      timeline: "2–3 weeks",
      detail: "Next.js App Router, database schema, authentication, API routes, and automated verification.",
    },
  ],
  education: [
    {
      period: "Ongoing",
      title: "B.Tech in Computer Science & Engineering",
      place: "India",
    },
  ],
};

/**
 * EDITABLE PAGE COPY
 * Personal facts (name, email, skills, services, education, projects) stay in site.ts.
 */

export const aboutPage = {
  kicker: "(About)",
  heading: "Code, craft, and products built to ship.",
  bio: [
    "I’m Suraj Reddy Chalamalla, a freelance web developer and computer science student based in India. I build fast, responsive websites and full-stack web applications using Next.js, React, TypeScript, and modern databases.",
    "From responsive brand sites with smooth motion to custom full-stack web applications and dashboards, I focus on visual clarity, performance, and reliable engineering.",
  ],
};

export const workPage = {
  kicker: "(Work)",
  heading: "Selected work",
};

export const contactPage = {
  kicker: "(Start a Project)",
  heading: "Let’s build together.",
  intro:
    "Looking for a developer to build your website, web app, or interactive frontend? Share a few details below and I’ll get back to you promptly.",
  // Form endpoint, e.g. a Formspree URL. Set it in .env.local (see .env.local.example).
  // While empty, the form is shown but disabled, and nothing is ever reported as "sent".
  formEndpoint: process.env.NEXT_PUBLIC_FORM_ENDPOINT ?? "",
};

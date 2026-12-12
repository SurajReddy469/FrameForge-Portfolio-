import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Navbar from "@/components/layout/Navbar";
import SmoothScroll from "@/components/layout/SmoothScroll";
import Preloader from "@/components/layout/Preloader";
import RouteTransition from "@/components/layout/RouteTransition";
import CustomCursor from "@/components/layout/CustomCursor";
import VisitorAnalytics from "@/components/layout/VisitorAnalytics";
import Footer from "@/components/layout/Footer";
import { site } from "@/data/site";
import "./globals.css";
import "./effects.css";

const sans = localFont({
  src: "../../node_modules/@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2",
  variable: "--font-sans",
  display: "swap",
  weight: "100 900",
});

export const metadata: Metadata = {
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
  metadataBase: new URL(site.url),
  title: {
    default: `${site.displayName} — Freelance Web Developer (Next.js & UI)`,
    template: `%s | ${site.brand}`,
  },
  description: site.description,
  openGraph: {
    title: site.name,
    description: site.description,
    siteName: site.name,
    type: "website",
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title: site.name, description: site.description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#999D9E",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={sans.variable}>
      <body>
        <noscript><style>{`[data-intro-overlay]{display:none!important}`}</style></noscript>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org", "@type": "Person", name: site.name, alternateName: site.brand,
          url: site.url, jobTitle: "Freelance web developer", sameAs: site.contact.socials.map(profile => profile.href),
        }).replace(/</g, "\\u003c") }} />
        <SmoothScroll>
          <Preloader />
          <RouteTransition titles={Object.fromEntries(site.projects.map(p => [p.slug, p.title]))} />
          <CustomCursor />
          <Navbar />
          {children}
          <Footer />
        </SmoothScroll>
        {process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === "true" && <VisitorAnalytics />}
      </body>
    </html>
  );
}

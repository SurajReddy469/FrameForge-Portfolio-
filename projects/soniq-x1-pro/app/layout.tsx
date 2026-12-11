import type { Metadata, Viewport } from "next";
import "./globals.css";
import { StoreProvider } from "@/components/store";
import { Header, CartDrawer, Footer } from "@/components/chrome";
const origin =
  process.env.NEXT_PUBLIC_SITE_URL || "https://soniq-audio.local";
export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: {
    default: "SONIQ X1 Pro | Wireless Noise-Cancelling Headphones",
    template: "%s | SONIQ",
  },
  description:
    "Discover the SONIQ X1 Pro flagship wireless headphones. Adaptive ANC, sculpted aluminum acoustics, and 60-hour listening across three signature finishes.",
  openGraph: {
    type: "website",
    title: "SONIQ X1 Pro — Hear Everything. Feel Nothing Else.",
    description:
      "Flagship wireless noise-cancelling headphones engineered for studio-grade sound.",
    images: [
      {
        url: "/images/hero.webp",
        width: 1536,
        height: 1024,
        alt: "Midnight Black SONIQ X1 Pro headphones",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SONIQ X1 Pro",
    images: ["/images/hero.webp"],
  },
  icons: { icon: "/favicon.svg" },
};
export const viewport: Viewport = { themeColor: "#080808" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400..700&family=Syne:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('soniq.theme.v1');if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-theme',t);}else{document.documentElement.setAttribute('data-theme','dark');}}catch(e){}})();`,
          }}
        />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <StoreProvider>
          <Header />
          {children}
          <Footer />
          <CartDrawer />
        </StoreProvider>
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/space-grotesk/wght.css";
import "./globals.css";
import { StoreProvider } from "@/components/store";
import { Header, CartDrawer, Footer } from "@/components/chrome";
const origin =
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://soniq-x1-listening-studio.moistaster32.chatgpt.site";
export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: {
    default: "SONIQ X1 Pro | Wireless Noise-Cancelling Headphones",
    template: "%s | SONIQ",
  },
  description:
    "Explore the SONIQ X1 Pro headphone concept. Experience adaptive noise cancellation, sculpted aluminum and three considered finishes in an interactive audio storefront.",
  openGraph: {
    type: "website",
    title: "SONIQ X1 Pro — Hear Everything. Feel Nothing Else.",
    description:
      "Premium wireless headphones. Discover the SONIQ portfolio concept.",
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
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('soniq.theme.v1');if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-theme',t);}else{document.documentElement.setAttribute('data-theme','light');}}catch(e){}})();`,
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

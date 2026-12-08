import type { Metadata } from "next";
import "@fontsource-variable/figtree";
import "@fontsource-variable/source-serif-4";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aurelia Medical Center — Precision Hospital Care & Instant Booking",
  description:
    "Clinical daylight hospital care: interactive symptom triage, specialist discovery, HD Telehealth & in-person suites, and instant QR boarding passes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F6F7F5] text-[#0D1B1E] antialiased">
        <a
          href="#main-content"
          className="sr-only text-[#0D1B1E] focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:bg-[#0B5D63] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}

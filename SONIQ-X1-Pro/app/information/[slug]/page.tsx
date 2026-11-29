import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SectionLabel } from "@/components/ui";
const pages: Record<string, { title: string; sections: [string, string][] }> = {
  support: {
    title: "Customer support",
    sections: [
      [
        "Pair your headphones",
        "Hold the power button until the indicator pulses, then select SONIQ X1 Pro in your device’s Bluetooth settings. To switch audio sources, pause playback on the first device before starting the second.",
      ],
      [
        "Charging & care",
        "For this concept model, use the supplied USB-C cable to charge. Gently wipe the cushions with a soft, dry cloth and store the headphones in their carry case.",
      ],
      [
        "Help with demo orders",
        "The checkout supports sample addresses and a simulated payment. Enter SONIQ10 in your cart for a 10% demo discount. Your latest receipt remains available in this browser tab.",
      ],
    ],
  },
  shipping: {
    title: "Shipping & returns",
    sections: [
      [
        "Worldwide delivery",
        "Standard tracked delivery is complimentary and takes an estimated 5–10 business days. Express delivery is $15 and takes an estimated 2–4 business days.",
      ],
      [
        "30-day money-back guarantee",
        "The sample policy allows returns within 30 days of delivery with the case, cables and original packaging. Standard shipping is complimentary.",
      ],
      [
        "Two-year limited warranty",
        "The sample warranty covers manufacturing defects for two years. It excludes accidental damage and normal wear. All orders on this site are simulated.",
      ],
    ],
  },
  privacy: {
    title: "Privacy policy",
    sections: [
      [
        "Shopping on this device",
        "The demo stores your cart quantities, finishes and applied discount in browser local storage. A session receipt contains an order ID, items, delivery method and totals derived from them.",
      ],
      [
        "Checkout details",
        "The shipping form accepts sample contact details. They exist only in the open page and are discarded when you leave. The demo has no payment-information fields.",
      ],
      [
        "Newsletter & sharing",
        "The newsletter stores a subscription flag on your device. The entered email is discarded. Social sharing links open third-party sites with their own privacy policies. Clear site data in your browser to reset the demo.",
      ],
    ],
  },
  terms: {
    title: "Terms & conditions",
    sections: [
      [
        "Portfolio project",
        "SONIQ is a fictional electronics brand created for a web development portfolio. Product specifications, reviews, pricing and commercial policies illustrate the shopping experience.",
      ],
      [
        "Simulated purchases",
        "All prices are in US dollars. Adding items, applying discounts and placing orders creates a browser-based demonstration receipt. No sales contract, payment or fulfillment is created.",
      ],
      [
        "Sample promotions",
        "The SONIQ10 code gives 10% off the merchandise subtotal. Standard shipping is free. Express shipping adds $15 after discounts. No taxes are assessed in this simulation.",
      ],
    ],
  },
};
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(pages).map((slug) => ({ slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return { title: pages[slug]?.title };
}
export default async function Info({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = pages[slug];
  if (!page) notFound();
  return (
    <main id="main" className="shell info-page">
      <Link href="/" className="back-link">
        <ArrowLeft size={15} /> Back to SONIQ
      </Link>
      <SectionLabel>Concept project information</SectionLabel>
      <h1>
        {page.title}
        <span>.</span>
      </h1>
      <p className="route-intro">
        Sample information for the fictional SONIQ store.
      </p>
      {page.sections.map(([title, body]) => (
        <section key={title}>
          <h2>{title}</h2>
          <p>{body}</p>
        </section>
      ))}
      <Link className="text-link" href="/#faq">
        Browse frequently asked questions <ArrowRight size={16} />
      </Link>
    </main>
  );
}

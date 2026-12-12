import PageHero from "@/components/sections/PageHero";
import ContactSection from "@/components/sections/ContactSection";
import { site } from "@/data/site";
import { contactProvider } from "@/lib/contact-provider";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/privacy", "Privacy", "How FStack handles project inquiries, optional WhatsApp details, visitor analytics and embedded project previews.");
export default function PrivacyPage() {
  return <main id="main"><PageHero kicker="(Privacy)" title="Your information." />
    <article className="reading-copy">
      <h2>Project inquiries</h2><p>When you send the form, your name, email, brief and any project preferences go to my contact delivery provider and inbox so I can respond and discuss the work. If you provide a WhatsApp number, I may reply there. You can leave that field empty.</p>
      {contactProvider() === "formsubmit" && <p>FormSubmit forwards the brief to my inbox and keeps a submission archive for 30 days. You can also contact me directly by email.</p>}
      <h2>Visits and project clicks</h2><p>When enabled, Vercel Web Analytics counts page visits, project clicks and successful form submissions. The portfolio sends page paths and project identifiers. Form contents and contact details are excluded from these events. The hosting provider also processes technical requests to serve and protect the site.</p>
      <h2>Live demos</h2><p>Choosing “Live site” loads a separate project inside the page. That site receives a browser request and may use its own storage. The cover image lets you view the project without opening the demo.</p>
      <h2>Questions or deletion requests</h2><p>I keep inquiry correspondence for project discussions and follow-up. To ask about a message or request its deletion, email <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>.</p>
    </article><ContactSection /></main>;
}

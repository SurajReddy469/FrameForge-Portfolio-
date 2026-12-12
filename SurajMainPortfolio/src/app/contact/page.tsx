import { pageMetadata } from "@/lib/metadata";
import PageHero from "@/components/sections/PageHero";
import ContactForm from "@/components/contact/ContactForm";
import { site } from "@/data/site";
import { contactPage } from "@/data/pages";
import styles from "./contact.module.css";

export const metadata = pageMetadata("/contact", "Start a project", "Share your project goals, budget and timeline with freelance web developer Suraj Reddy.");

export const dynamic = "force-dynamic";

export default function ContactPage() {
  const { email, phone, whatsapp, responseTime, socials } = site.contact;
  const hasServerMail = Boolean(
    process.env.RESEND_API_KEY || process.env.FORMSPREE_ENDPOINT || process.env.CONTACT_WEBHOOK_URL || process.env.NEXT_PUBLIC_FORM_ENDPOINT
  );

  return (
    <main id="main" className={styles.page}>
      <PageHero tone="dark" kicker={contactPage.kicker} title={contactPage.heading} />

      <section className={styles.body}>
        <div className={styles.details}>
          <p className={styles.intro}>{contactPage.intro}</p>

          <dl className={styles.list}>
            {email && (
              <div>
                <dt>Email</dt>
                <dd><a className={styles.link} href={`mailto:${email}`}>{email}</a></dd>
              </div>
            )}
            <div>
              <dt>Response time</dt>
              <dd>{responseTime}</dd>
            </div>
            <div>
              <dt>WhatsApp</dt>
              <dd>
                {whatsapp ? (
                  <a
                    className={styles.link}
                    href={`https://wa.me/${whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Message on WhatsApp
                  </a>
                ) : (
                  <span>Include your WhatsApp number in the brief for a direct chat reply.</span>
                )}
              </dd>
            </div>
            {phone && (
              <div>
                <dt>Phone</dt>
                <dd><a className={styles.link} href={`tel:${phone.replace(/\s/g, "")}`}>{phone}</a></dd>
              </div>
            )}
            <div>
              <dt>Location</dt>
              <dd>{site.location}</dd>
            </div>
            <div>
              <dt>Elsewhere</dt>
              <dd>
                <ul className={styles.socials}>
                  {socials.map((s) => (
                    <li key={s.label}>
                      <a
                        className={styles.link}
                        href={s.href}
                        {...(s.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      >
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>
        </div>

        <ContactForm connected={hasServerMail} email={email} />
      </section>
    </main>
  );
}

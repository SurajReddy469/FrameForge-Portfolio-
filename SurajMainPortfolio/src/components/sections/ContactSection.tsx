import { site } from "@/data/site";
import MaskReveal from "@/components/ui/MaskReveal";
import MagneticButton from "@/components/ui/MagneticButton";
import styles from "./ContactSection.module.css";

export default function ContactSection() {
  return (
    <section className={styles.contact} aria-labelledby="contact-heading">
      <h2 id="contact-heading" className={styles.heading}>
        <MaskReveal as="span" className={styles.line} text="Let’s work" />
        <MaskReveal as="span" className={styles.line} text="together" />
      </h2>

      <div className={styles.divider}>
        <span className={styles.rule} aria-hidden="true" />
        <div className={styles.btn}>
          <MagneticButton href="/contact" variant="accent" size={190}>
            Get in touch
          </MagneticButton>
        </div>
      </div>

      <div className={styles.links}>
        {site.contact.email && (
          <a className={`${styles.link} ${styles.email}`} href={`mailto:${site.contact.email}`}>
            {site.contact.email}
          </a>
        )}
        <ul className={styles.socials}>
          {site.contact.socials.map((s) => (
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
      </div>
    </section>
  );
}

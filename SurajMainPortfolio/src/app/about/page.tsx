import type { Metadata } from "next";
import PageHero from "@/components/sections/PageHero";
import ParallaxImage from "@/components/ui/ParallaxImage";
import MaskReveal from "@/components/ui/MaskReveal";
import MagneticButton from "@/components/ui/MagneticButton";
import { site } from "@/data/site";
import { aboutPage } from "@/data/pages";
import styles from "./about.module.css";

export const metadata: Metadata = {
  title: "About",
  description: `About ${site.name}: freelance services, skills, and background.`,
};

export default function AboutPage() {
  return (
    <main id="main">
      <PageHero kicker={aboutPage.kicker} title={aboutPage.heading} size="lg" />

      <section className={styles.intro}>
        <div className={styles.photo}>
          <ParallaxImage
            src={site.portrait.src}
            alt={site.portrait.alt}
            ratio="3 / 4"
            sizes="(max-width: 899px) 92vw, 40vw"
            priority
          />
        </div>
        <div className={styles.bio}>
          {aboutPage.bio.map((para, i) => (
            <MaskReveal key={i} as="p" className={i === 0 ? styles.lead : styles.para} text={para} stagger={0.015} />
          ))}
          {site.resumeUrl && (
            <div className={styles.resume}>
              <MagneticButton href={site.resumeUrl} download variant="dark" shape="pill">
                Download résumé (PDF)
              </MagneticButton>
            </div>
          )}
        </div>
      </section>

      <section className={styles.education} aria-labelledby="delivery-heading">
        <h2 id="delivery-heading" className={styles.sectionTitle}>Delivery &amp; timelines</h2>
        <ol className={styles.timeline}>
          {site.delivery.map((item) => (
            <li key={item.scope} className={styles.entry}>
              <span className={styles.period}>{item.timeline}</span>
              <span className={styles.entryTitle}>{item.scope}</span>
              <span className={styles.place}>{item.detail}</span>
            </li>
          ))}
        </ol>
        <div className={styles.deliveryCta}>
          <MagneticButton href="/contact" variant="dark" shape="pill">
            Start a project
          </MagneticButton>
          <MagneticButton href="/work" variant="outline" shape="pill">
            Browse {site.projects.length} builds
          </MagneticButton>
        </div>
      </section>

      <section className={styles.education} aria-labelledby="edu-heading" style={{ borderTop: "1px solid rgba(28, 29, 32, 0.14)" }}>
        <h2 id="edu-heading" className={styles.sectionTitle}>Education</h2>
        <ol className={styles.timeline}>
          {site.education.map((item, i) => (
            <li key={i} className={styles.entry}>
              <span className={styles.period}>{item.period}</span>
              <span className={styles.entryTitle}>{item.title}</span>
              <span className={styles.place}>{item.place}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.skills}>
        <div className={styles.columns}>
          <div aria-labelledby="skills-heading" role="group">
            <h2 id="skills-heading" className={styles.sectionTitle}>Skills</h2>
            <ul className={styles.rows}>
              {site.skills.map((skill, i) => (
                <li key={skill}>
                  <span className={styles.idx}>{String(i + 1).padStart(2, "0")}</span>
                  {skill}
                </li>
              ))}
            </ul>
          </div>
          <div aria-labelledby="services-heading" role="group">
            <h2 id="services-heading" className={styles.sectionTitle}>Services</h2>
            <ul className={styles.rows}>
              {site.services.map((item, i) => (
                <li key={item}>
                  <span className={styles.idx}>{String(i + 1).padStart(2, "0")}</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}

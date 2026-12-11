import { site } from "@/data/site";
import MaskReveal from "@/components/ui/MaskReveal";
import MagneticButton from "@/components/ui/MagneticButton";
import styles from "./AboutSection.module.css";

export default function AboutSection() {
  return (
    <section className={styles.about} aria-labelledby="intro-heading">
      <h2 id="intro-heading" className={styles.srOnly}>Introduction</h2>
      <p className={styles.kicker} aria-hidden="true">(Introduction)</p>

      <MaskReveal as="p" className={styles.text} text={site.intro} />

      <div className={styles.cta}>
        <MagneticButton href="/about" variant="dark" size={180}>
          About me
        </MagneticButton>
      </div>
    </section>
  );
}

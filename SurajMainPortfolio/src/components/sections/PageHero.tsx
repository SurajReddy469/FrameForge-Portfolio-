import MaskReveal from "@/components/ui/MaskReveal";
import styles from "./PageHero.module.css";

type Props = {
  kicker?: string;
  title: string;
  tone?: "light" | "dark";
  size?: "xl" | "lg";
};

/** Large editorial page heading used by About, Work, Contact and project pages. */
export default function PageHero({ kicker, title, tone = "light", size = "xl" }: Props) {
  return (
    <header className={`${styles.hero} ${tone === "dark" ? styles.dark : ""}`}>
      {kicker && <p className={styles.kicker}>{kicker}</p>}
      <MaskReveal as="h1" className={`${styles.title} ${size === "lg" ? styles.lg : ""}`} text={title} />
    </header>
  );
}

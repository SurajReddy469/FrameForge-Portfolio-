import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { profile } from "@/data/profile";
import styles from "./Hero.module.css";

export default function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-heading">
      <div className={styles.copy}>
        <p className={styles.availability}>
          <span aria-hidden="true" />{profile.badge}
        </p>
        <h1 id="hero-heading" className={styles.headline}>
          Websites that turn interest into inquiries.
        </h1>
        <p className={styles.summary}>
          Conversion-focused websites, storefronts, and custom web apps engineered to turn visitors into qualified&nbsp;inquiries.
        </p>
        <div className={styles.actions}>
          <Link href="/contact" className={styles.primary}>
            Start a Project <ArrowUpRight aria-hidden="true" size={18} />
          </Link>
          <Link href="#featured-work" className={styles.secondary}>
            Explore My Work
          </Link>
        </div>
      </div>
      <Image
        className={styles.artwork}
        src={profile.portrait.src}
        alt={profile.portrait.alt}
        width={864}
        height={1152}
        priority
        sizes="(max-width: 700px) clamp(84px, 21vw, 120px), (max-width: 1200px) 24vw, 288px"
      />
    </section>
  );
}

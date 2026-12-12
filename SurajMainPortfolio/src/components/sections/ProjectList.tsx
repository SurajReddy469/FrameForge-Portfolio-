"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { ProjectCard } from "@/data/site";
import MaskReveal from "@/components/ui/MaskReveal";
import MagneticButton from "@/components/ui/MagneticButton";
import ProjectPreview from "@/components/work/ProjectPreview";
import styles from "./ProjectList.module.css";

type Props = {
  projects: ProjectCard[];
  heading?: string;
  showMore?: boolean;
};

export default function ProjectList({ projects, heading, showMore }: Props) {
  const rootRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState<number | null>(null);

  // Rows fade up and hairline dividers draw horizontally as they enter the viewport
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || projects.length === 0) return;
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const topRule = root.querySelector<HTMLElement>("[data-project-top-rule]");
      if (topRule && topRule.getBoundingClientRect().top >= window.innerHeight * 0.95) {
        gsap.fromTo(
          topRule,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.9,
            ease: "power4.out",
            scrollTrigger: { trigger: topRule, start: "top 95%", toggleActions: "play none none none" },
          }
        );
      }

      root.querySelectorAll<HTMLElement>("[data-project-row]").forEach((row) => {
        if (row.getBoundingClientRect().top < window.innerHeight * 0.95) return;
        const inner = row.querySelector<HTMLElement>("[data-project-inner]");
        const line = row.querySelector<HTMLElement>("[data-project-line]");

        const tl = gsap.timeline({
          scrollTrigger: { trigger: row, start: "top 94%", toggleActions: "play none none none" },
        });
        if (inner) {
          tl.fromTo(inner, { y: 32 }, { y: 0, duration: 0.85, ease: "power4.out" }, 0);
        }
        if (line) {
          tl.fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "power4.out" }, 0.08);
        }
      });
    });
    return () => mm.revert();
  }, [projects]);

  if (projects.length === 0) return null;

  return (
    <section id="featured-work" ref={rootRef} className={styles.work} aria-label={heading ?? "Projects"}>
      {heading && (
        <header className={styles.head}>
          <MaskReveal as="h2" className={styles.heading} text={heading} />
          <span className={styles.count} aria-hidden="true">({String(projects.length).padStart(2, "0")})</span>
        </header>
      )}

      <span className={styles.topRule} data-project-top-rule aria-hidden="true" />
      <ul className={styles.list} onPointerLeave={() => setActive(null)}>
        {projects.map((p, i) => (
          <li key={p.slug} data-project-row className={styles.item}>
            <Link
              href={`/work/${p.slug}`}
              className={styles.row}
              data-project-inner
              data-cursor="view"
              data-cursor-text="View"
              onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
            >
              {/* Mobile card image (hidden on desktop) */}
              <span className={styles.thumb}>
                <Image
                  src={p.image}
                  alt=""
                  fill
                  sizes="(max-width: 899px) 92vw, 0px"
                  unoptimized={p.image.endsWith(".svg")}
                  className={styles.thumbImg}
                />
              </span>
              <span className={styles.title}>{p.title}</span>
              <span className={styles.meta}>
                <span>{p.category}</span>
                <span>{p.kind}</span>
              </span>
            </Link>
            <span className={styles.rowLine} data-project-line aria-hidden="true" />
          </li>
        ))}
      </ul>

      {showMore && (
        <div className={styles.more}>
          <MagneticButton href="/work" variant="outline" shape="pill">
            Explore all nine projects
          </MagneticButton>
        </div>
      )}

      <ProjectPreview items={projects.map((p) => ({ src: p.image, alt: p.title }))} activeIndex={active} />
    </section>
  );
}

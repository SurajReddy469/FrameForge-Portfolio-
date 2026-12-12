"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { LayoutGrid, List } from "lucide-react";
import type { Project, ProjectGroup } from "@/data/site";
import ProjectPreview from "./ProjectPreview";
import styles from "./WorkBrowser.module.css";

type View = "list" | "grid";
type Filter = "all" | ProjectGroup;

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "commerce", label: "Commerce" },
  { id: "apps", label: "Web Apps" },
  { id: "spatial", label: "3D & Hospitality" },
];

const ease = [0.76, 0, 0.24, 1] as const;
const easeOut = [0.16, 1, 0.3, 1] as const;

export default function WorkBrowser({ projects }: { projects: Project[] }) {
  const [view, setView] = useState<View>("list");
  const [filter, setFilter] = useState<Filter>("all");
  const [active, setActive] = useState<number | null>(null);
  const reduce = useReducedMotion();

  const filtered = useMemo(
    () => (filter === "all" ? projects : projects.filter((p) => p.group === filter)),
    [projects, filter]
  );

  const layoutT = { duration: reduce ? 0 : 0.75, ease };
  const pillT = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 420, damping: 34 };
  const switchTo = (v: View) => {
    setView(v);
    setActive(null);
  };
  const selectFilter = (f: Filter) => {
    setFilter(f);
    setActive(null);
  };

  if (projects.length === 0) {
    return (
      <section className={styles.browser} aria-label="Projects">
        <div className={styles.empty}>
          <p>Selected client case studies are being curated and will be published here soon.</p>
          <p>
            Have a project in mind?{" "}
            <Link href="/contact" style={{ textDecoration: "underline", textUnderlineOffset: "4px" }}>
              Let’s talk
            </Link>
            .
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.browser} aria-label="Projects">
      <div className={styles.toolbar}>
        <div className={styles.leftTools}>
          <span className={styles.count}>
            {filtered.length === projects.length
              ? `${projects.length} ${projects.length === 1 ? "project" : "projects"}`
              : `${filtered.length} of ${projects.length} projects`}
          </span>
          <div className={styles.filters} role="group" aria-label="Filter projects by discipline">
            {FILTERS.map((item) => {
              const activeFilter = filter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={styles.filterBtn}
                  aria-pressed={activeFilter}
                  onClick={() => selectFilter(item.id)}
                >
                  {activeFilter && (
                    <motion.span
                      layoutId="work-filter-pill"
                      className={styles.pillActiveBg}
                      transition={pillT}
                      aria-hidden="true"
                    />
                  )}
                  <span className={styles.pillLabel}>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className={styles.toggle} role="group" aria-label="Change view">
          <button type="button" className={styles.toggleBtn} aria-pressed={view === "list"} onClick={() => switchTo("list")}>
            {view === "list" && (
              <motion.span
                layoutId="work-view-pill"
                className={styles.pillActiveBg}
                transition={pillT}
                aria-hidden="true"
              />
            )}
            <span className={styles.pillLabel}>
              <List size={16} strokeWidth={1.75} aria-hidden="true" /> List
            </span>
          </button>
          <button type="button" className={styles.toggleBtn} aria-pressed={view === "grid"} onClick={() => switchTo("grid")}>
            {view === "grid" && (
              <motion.span
                layoutId="work-view-pill"
                className={styles.pillActiveBg}
                transition={pillT}
                aria-hidden="true"
              />
            )}
            <span className={styles.pillLabel}>
              <LayoutGrid size={16} strokeWidth={1.75} aria-hidden="true" /> Grid
            </span>
          </button>
        </div>
      </div>

      <motion.ul
        layout
        className={styles.list}
        data-view={view}
        transition={{ layout: layoutT }}
        onPointerLeave={() => setActive(null)}
      >
        {filtered.map((p, i) => (
          <motion.li
            key={p.slug}
            layout
            className={styles.item}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              layout: layoutT,
              default: {
                duration: reduce ? 0 : 0.8,
                ease: easeOut,
                delay: reduce ? 0 : 0.06 + Math.min(i, 6) * 0.045,
              },
            }}
          >
            <Link
              href={`/work/${p.slug}`}
              className={styles.row}
              data-cursor="view"
              data-cursor-text="View"
              onPointerEnter={(e) => e.pointerType === "mouse" && view === "list" && setActive(i)}
            >
              <motion.span layout className={styles.thumb}>
                <Image
                  src={p.image}
                  alt=""
                  fill
                  sizes="(max-width: 899px) 92vw, 45vw"
                  unoptimized={p.image.endsWith(".svg")}
                  className={styles.thumbImg}
                />
              </motion.span>
              <motion.span layout="position" className={styles.title}>{p.title}</motion.span>
              <motion.span layout="position" className={styles.meta}>
                <span>{p.category}</span>
                <span>{p.year}</span>
              </motion.span>
            </Link>
          </motion.li>
        ))}
      </motion.ul>

      <ProjectPreview items={filtered.map((p) => ({ src: p.image, alt: p.title }))} activeIndex={view === "list" ? active : null} />
    </section>
  );
}

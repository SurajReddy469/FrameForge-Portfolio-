import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import PageHero from "@/components/sections/PageHero";
import MaskReveal from "@/components/ui/MaskReveal";
import LiveSiteStage from "@/components/work/LiveSiteStage";
import ProjectActionLinks from "@/components/work/ProjectActionLinks";
import { site } from "@/data/site";
import measurements from "@/data/lighthouse.json";
import { pageMetadata } from "@/lib/metadata";
import styles from "./project.module.css";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return site.projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const project = site.projects.find((p) => p.slug === slug);
  if (!project) return { title: "Project not found" };
  return pageMetadata(`/work/${slug}`, project.title, project.problem, project.image);
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const index = site.projects.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();

  const project = site.projects[index];
  const audit = measurements[project.link as keyof typeof measurements];
  const total = site.projects.length;
  const next = total > 1 ? site.projects[(index + 1) % total] : null;
  const num = (n: number) => String(n).padStart(2, "0");

  return (
    <main id="main">
      <PageHero kicker={`Project ${num(index + 1)} / ${num(total)}`} title={project.title} />

      <section className={styles.meta}>
        <dl className={styles.facts}>
          <div><dt>Category</dt><dd>{project.category}</dd></div>
          <div><dt>Year</dt><dd>{project.year}</dd></div>
          <div><dt>Role</dt><dd>{project.role}</dd></div>
          <div><dt>Project type</dt><dd>{project.kind}</dd></div>
          {project.tags.length > 0 && (
            <div><dt>Stack</dt><dd>{project.tags.join(", ")}</dd></div>
          )}
        </dl>
        <ProjectActionLinks
          link={project.link}
          adminLink={project.adminLink}
          repo={project.repo}
          embeddable={project.embeddable}
        />
      </section>

      <section className={styles.caseBrief} aria-label="Case study">
        <div><h2>The business problem</h2><p>{project.problem}</p></div>
        <div><h2>What I built</h2><p>{project.solution}</p></div>
        <div><h2>Inside the demo</h2><p>{project.demoScope}</p></div>
      </section>

      <LiveSiteStage
        title={project.title}
        url={project.link}
        adminUrl={project.adminLink}
        coverImage={project.image}
        coverAlt={`${project.title} preview`}
        embeddable={project.embeddable}
      />

      <section className={styles.overview}>
        <h2 className={styles.label}>Overview</h2>
        <div className={styles.overviewBody}>
          <MaskReveal as="p" className={styles.text} text={project.description} stagger={0.02} />
          {project.highlights.length > 0 && (
            <ul className={styles.highlights}>
              {project.highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
          {audit && <div className={styles.archNote}>
            <h3>Mobile Lighthouse performance</h3>
            <p><strong>{audit.score}/100</strong> on the live demo homepage. One mobile lab run on {audit.testedAt.slice(0, 10)}, using Lighthouse {audit.version} with simulated throttling.</p>
          </div>}
          {project.architecture && (
            <div className={styles.archNote}>
              <h3>Engineering architecture</h3>
              <p>{project.architecture}</p>
            </div>
          )}
        </div>
      </section>

      {project.gallery && project.gallery.length > 0 && (
        <section className={styles.gallery} aria-label={`${project.title} gallery`}>
          {project.gallery.map((frame) => (
            <div key={frame.src} className={styles.galleryFrame}>
              <Image
                src={frame.src}
                alt={frame.alt}
                fill
                sizes="(max-width: 899px) 94vw, 46vw"
                unoptimized={frame.src.endsWith(".svg")}
                className={styles.galleryImg}
              />
            </div>
          ))}
        </section>
      )}

      <div className={styles.inquiry}><Link href="/contact">Want a website like this? <ArrowUpRight aria-hidden="true" /></Link></div>

      {next && (
        <section className={styles.next} aria-label="Next project">
          <Link href={`/work/${next.slug}`} className={styles.nextLink} data-cursor="view" data-cursor-text="Next">
            <span className={styles.nextLabel}>Next project</span>
            <span className={styles.nextTitle}>
              {next.title}
              <ArrowUpRight className={styles.arrow} strokeWidth={1.25} aria-hidden="true" />
            </span>
          </Link>
        </section>
      )}
    </main>
  );
}

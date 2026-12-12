import Hero from "@/components/sections/Hero";
import AboutSection from "@/components/sections/AboutSection";
import ProjectList from "@/components/sections/ProjectList";
import ContactSection from "@/components/sections/ContactSection";
import { Services, WorkingTogether, Process, FAQ } from "@/components/sections/ClientSections";
import { projectCard, site } from "@/data/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/", "Freelance websites & web apps", site.description);

export default function HomePage() {
  return <main id="main">
    <Hero />
    <ProjectList projects={site.projects.slice(0, 3).map(projectCard)} heading="Featured work" showMore />
    <Services overview />
    <WorkingTogether />
    <Process />
    <AboutSection />
    <FAQ />
    <ContactSection />
  </main>;
}

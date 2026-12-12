import Hero from "@/components/sections/Hero";
import AboutSection from "@/components/sections/AboutSection";
import ProjectList from "@/components/sections/ProjectList";
import { Services, WorkingTogether } from "@/components/sections/ClientSections";
import ContactSection from "@/components/sections/ContactSection";
import { projectCard, site } from "@/data/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/", "Freelance websites & web apps", site.description);

export default function HomePage() {
  return <main id="main">
    <Hero />
    <AboutSection />
    <ProjectList projects={site.projects.slice(0, 3).map(projectCard)} heading="Featured work" showMore />
    <Services overview />
    <WorkingTogether />
    <ContactSection />
  </main>;
}

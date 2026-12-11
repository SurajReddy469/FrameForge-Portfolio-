import Hero from "@/components/sections/Hero";
import AboutSection from "@/components/sections/AboutSection";
import ProjectList from "@/components/sections/ProjectList";
import ContactSection from "@/components/sections/ContactSection";
import { site } from "@/data/site";

export default function HomePage() {
  return (
    <main id="main">
      <Hero />
      <AboutSection />
      {site.projects.length > 0 && (
        <ProjectList projects={site.projects.slice(0, 4)} heading="Recent work" showMore />
      )}
      <ContactSection />
    </main>
  );
}

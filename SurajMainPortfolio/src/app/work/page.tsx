import { pageMetadata } from "@/lib/metadata";
import PageHero from "@/components/sections/PageHero";
import WorkBrowser from "@/components/work/WorkBrowser";
import ContactSection from "@/components/sections/ContactSection";
import { projectCard, site } from "@/data/site";
import { workPage } from "@/data/pages";

export const metadata = pageMetadata("/work", "Work & case studies", "Explore nine interactive web projects, including UrbanNest Real Estate, Helios Home and AAG, with case studies, live demos and engineering notes.");

export default function WorkPage() {
  return (
    <main id="main">
      <PageHero kicker={workPage.kicker} title={workPage.heading} size="lg" />
      <WorkBrowser projects={site.projects.map(projectCard)} />
      <ContactSection />
    </main>
  );
}

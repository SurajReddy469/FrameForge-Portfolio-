import PageHero from "@/components/sections/PageHero";
import { Services, Process, FAQ } from "@/components/sections/ClientSections";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/services", "Services & pricing", "Explore website, storefront and web app packages, indicative budgets, review milestones and post-launch support.");
export default function ServicesPage() {
  return <main id="main"><PageHero kicker="(Services)" title="Plan your project." /><Services /><Process /><FAQ /></main>;
}

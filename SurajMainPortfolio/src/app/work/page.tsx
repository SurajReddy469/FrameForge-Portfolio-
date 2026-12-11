import type { Metadata } from "next";
import PageHero from "@/components/sections/PageHero";
import WorkBrowser from "@/components/work/WorkBrowser";
import { site } from "@/data/site";
import { workPage } from "@/data/pages";

export const metadata: Metadata = {
  title: "Work",
  description: `Projects by ${site.name}.`,
};

export default function WorkPage() {
  return (
    <main id="main">
      <PageHero kicker={workPage.kicker} title={workPage.heading} size="lg" />
      <WorkBrowser projects={site.projects} />
    </main>
  );
}

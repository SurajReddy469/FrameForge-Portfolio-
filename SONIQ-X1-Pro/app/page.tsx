import { ArrowRight } from "lucide-react";
import { Benefits, Hero, ProductShop } from "@/components/product";
import { Features, Specifications, Story } from "@/components/features";
import { FAQ, Reviews } from "@/components/community";
import { SectionLabel } from "@/components/ui";
import { AudioExperience } from "@/components/audio-experience";
import { FrequencyResponse } from "@/components/frequency-response";

export default function Home() {
  return (
    <main id="main">
      <Hero />
      <Benefits />
      <Features />
      <AudioExperience />
      <ProductShop />
      <Story />
      <Specifications />
      <FrequencyResponse />
      <Reviews />
      <FAQ />
      <section className="final-cta">
        <div className="shell">
          <div>
            <SectionLabel>SONIQ X1 Pro</SectionLabel>
            <h2>
              Your World.
              <br />
              Your Sound.
            </h2>
            <a className="btn primary" href="#shop">
              Choose your X1 Pro <ArrowRight size={17} />
            </a>
          </div>
          <img
            src="/images/hero.webp"
            width={1000}
            height={667}
            alt="Midnight Black X1 Pro"
            loading="lazy"
          />
        </div>
      </section>
    </main>
  );
}

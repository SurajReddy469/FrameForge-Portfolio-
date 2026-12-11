import { BRAND } from "@/lib/villa";

export function Footer() {
  return (
    <footer className="relative z-10 bg-obsidian text-ivory">
      <div className="mx-auto max-w-[1400px] px-5 pb-10 pt-20 md:px-10">
        <p className="display text-[clamp(56px,13vw,200px)] tracking-[0.16em]">{BRAND.name}</p>
        <div className="mt-10 grid gap-8 border-t border-ivory/15 pt-8 text-[14px] text-stone/75 md:grid-cols-4">
          <p className="font-serif text-[22px] italic text-ivory/90">{BRAND.tagline}</p>
          <div>
            <p className="label mb-2 text-champagne">Private Office</p>
            <p>Viewings by appointment</p>
            <p>viewings@aurelia.example</p>
          </div>
          <div>
            <p className="label mb-2 text-champagne">The Residence</p>
            <p>Two levels · 312 m² interior</p>
            <p>Infinity pool · Landscaped gardens</p>
          </div>
          <div>
            <p className="label mb-2 text-champagne">Visualisation</p>
            <p>Real-time procedural prototype. Final photoreal renders to follow.</p>
          </div>
        </div>
        <p className="label mt-12 text-[10px] text-stone/45">© {new Date().getFullYear()} {BRAND.name}. A fictional residence created for demonstration.</p>
      </div>
    </footer>
  );
}

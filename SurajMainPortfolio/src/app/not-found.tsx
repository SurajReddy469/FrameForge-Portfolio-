import Link from "next/link";
import PageHero from "@/components/sections/PageHero";

export default function NotFound() {
  return <main id="main"><PageHero kicker="(404)" title="Page not found." />
    <div className="reading-copy"><p>This link may have moved. You can explore the project archive or return home.</p>
      <p><Link href="/work">Explore the work</Link> · <Link href="/">Back to home</Link></p>
    </div></main>;
}

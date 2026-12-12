import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { faqs, offers, processSteps } from "@/data/offers";
import styles from "./ClientSections.module.css";

export function Services({ overview = false }: { overview?: boolean }) {
  return <section className={styles.section} aria-labelledby="offers-heading">
    <div className={styles.heading}><h2 id="offers-heading">What I build</h2>{overview && <Link href="/services">Services & pricing <ArrowUpRight size={18} aria-hidden="true" /></Link>}</div>
    <div className={styles.cards}>
      {offers.map(offer => (
        <article key={offer.name}>
          <h3>{offer.name}</h3>
          <p>{offer.brief}</p>
          <ul>{offer.includes.map(item => <li key={item}>{item}</li>)}</ul>
          <div className={styles.price}>
            <strong>{offer.budget}</strong>
            <span>{offer.time}</span>
          </div>
        </article>
      ))}
    </div>
    <p className={styles.note}>Indicative budgets in USD. I confirm scope and timing with you before work begins.</p>
  </section>;
}

export function WorkingTogether() {
  return <section className={styles.dark} aria-labelledby="together-heading">
    <h2 id="together-heading">Why work with me?</h2>
    <div><h3>One person from sketch to launch.</h3><p>You speak directly with the developer making the decisions. I’ll show you where a customer might get stuck, suggest a simpler route and give you a working preview to try.</p></div>
  </section>;
}

export function Process() {
  return <section className={styles.split} aria-labelledby="process-heading">
    <h2 id="process-heading">From brief<br />to launch</h2>
    <ol className={styles.steps}>
      {processSteps.map(([title, detail]) => (
        <li key={title}>
          <h3>{title}</h3>
          <p>{detail}</p>
        </li>
      ))}
    </ol>
  </section>;
}

export function FAQ() {
  return <section className={styles.split} aria-labelledby="faq-heading">
    <h2 id="faq-heading">Project FAQ</h2>
    <div className={styles.questions}>
      {faqs.map(([question, answer]) => (
        <details key={question}>
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>
      ))}
    </div>
  </section>;
}

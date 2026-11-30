import Link from "next/link";
export default function NotFound() {
  return (
    <main className="route-state" id="main">
      <h1>Page unavailable.</h1>
      <p>Return to the SONIQ storefront to keep exploring.</p>
      <Link className="btn primary" href="/">
        Back to SONIQ
      </Link>
    </main>
  );
}

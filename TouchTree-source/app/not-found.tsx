import Link from 'next/link';
export default function NotFound() {
  return (
    <main id="main" className="content saved-page">
      <div className="empty">
        <h1>Off the map.</h1>
        <p>This stay could not be found.</p>
        <Link className="primary" href="/">
          Back to the atlas
        </Link>
      </div>
    </main>
  );
}

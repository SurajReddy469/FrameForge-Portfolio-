'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Heart,
  UserRound,
  Menu,
  ArrowUpRight,
  ArrowRight,
  Mail,
  Share2,
  Compass,
  MapPin,
} from 'lucide-react';
import { useJournal, useDiscovery } from '@/lib/store';
import { regions, stays } from '@/lib/stays';
import { defaults } from '@/lib/discovery';
import Brand from './Brand';
import { Dialog } from './Dialog';
export function Header() {
  const [panel, set] = useState(''),
    [scrolled, scroll] = useState(false);
  const journal = useJournal(),
    [username, setName] = useState(''),
    path = usePathname(),
    router = useRouter();
  const apply = useDiscovery((s) => s.apply);
  useEffect(() => {
    void useJournal.persist.rehydrate();
    const fn = () => scroll(window.scrollY > 20);
    fn();
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);
  useEffect(() => {
    set('');
  }, [path]);
  function choose(region: string) {
    apply({ ...defaults, region });
    set('');
    router.push('/#stays');
  }
  const nav = (
    <>
      <Link
        className={path === '/' ? 'active' : ''}
        href="/"
        onClick={() => {
          apply(defaults);
          set('');
          if (path === '/') window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      >
        Explore
      </Link>
      <button onClick={() => set('destinations')}>Destinations</button>
      <Link href="/#experiences" onClick={() => set('')}>
        Experiences
      </Link>
      <Link className={path === '/admin/' ? 'active' : ''} href="/admin/" onClick={() => set('')}>
        Admin
      </Link>
    </>
  );
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className={'site-header ' + (scrolled ? 'scrolled' : '')}>
        <div className="nav-inner">
          <Link href="/" aria-label="TouchTree home">
            <Brand />
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            {nav}
          </nav>
          <div className="nav-actions">
            <Link
              className="saved-link"
              aria-label={'Saved stays, ' + journal.saved.length + ' saved'}
              href="/saved/"
            >
              <Heart size={17} />
              <span>
                Saved stays{journal.saved.length > 0 ? ' (' + journal.saved.length + ')' : ''}
              </span>
            </Link>
            <button
              className="profile"
              aria-label="Traveler profile"
              onClick={() => {
                setName(journal.name);
                set('profile');
              }}
            >
              <UserRound size={18} />
            </button>
            <button
              className="mobile-menu icon-btn"
              aria-label="Open navigation"
              onClick={() => set('menu')}
            >
              <Menu size={21} />
            </button>
          </div>
        </div>
      </header>
      {panel === 'menu' && (
        <Dialog title="Explore TouchTree" close={() => set('')}>
          <nav className="mobile-links">
            {nav}
            <Link href="/saved/">Saved stays</Link>
          </nav>
        </Dialog>
      )}
      {panel === 'destinations' && (
        <Dialog title="Choose a destination" close={() => set('')}>
          <div className="region-list">
            <button onClick={() => choose('')}>
              <Compass />
              Anywhere<span>{stays.length} stays</span>
            </button>
            {regions.map((r) => (
              <button key={r} onClick={() => choose(r)}>
                <MapPin />
                {r}
                <span>{stays.filter((s) => s.region === r).length} stays</span>
              </button>
            ))}
          </div>
        </Dialog>
      )}
      {panel === 'profile' && (
        <Dialog title="Your travel journal" close={() => set('')}>
          <form
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault();
              journal.rename(username.trim());
              set('');
            }}
          >
            <label>
              Traveler name
              <input
                required
                maxLength={40}
                value={username}
                placeholder="Your name"
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <p>
              Your name and {journal.saved.length} saved{' '}
              {journal.saved.length === 1 ? 'stay live' : 'stays live'} on this device.
            </p>
            <button className="primary">
              Save profile <ArrowRight size={16} />
            </button>
          </form>
        </Dialog>
      )}
    </>
  );
}
export function Footer() {
  const j = useJournal(),
    [email, setEmail] = useState(''),
    [done, setDone] = useState(false),
    [share, setShare] = useState(false),
    [copied, copy] = useState(false);
  return (
    <footer>
      <div className="footer-inner">
        <div className="footer-lead">
          <div>
            <Brand />
            <h2>
              The world is <em>waiting.</em>
            </h2>
            <p>Go somewhere. Feel something.</p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              j.subscribe(email);
              setDone(true);
            }}
          >
            <label htmlFor="newsletter">Field notes from TouchTree</label>
            <div className="newsletter">
              <input
                type="email"
                id="newsletter"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setDone(false);
                }}
                required
                placeholder="Your email address"
              />
              <button aria-label="Save newsletter preference">
                <ArrowRight size={19} />
              </button>
            </div>
            <small aria-live="polite">
              {done
                ? 'Newsletter preference saved on this device.'
                : 'Demo newsletter signup · saved on this device'}
            </small>
          </form>
        </div>
        <div className="footer-bottom">
          <span>© TouchTree · Fictional stays and demo availability</span>
          <nav>
            <Link href="/">Explore</Link>
            <Link href="/#experiences">Experiences</Link>
            <Link href="/saved/">Saved stays</Link>
            <button aria-label="Share TouchTree" onClick={() => setShare(true)}>
              <Share2 size={17} />
            </button>
          </nav>
        </div>
      </div>
      {share && (
        <Dialog title="Share TouchTree" close={() => setShare(false)}>
          <div className="form-stack">
            <a
              className="outlined"
              href={
                'mailto:?subject=Explore%20TouchTree&body=' + encodeURIComponent(location.origin)
              }
            >
              <Mail size={16} />
              Email this atlas <ArrowUpRight size={15} />
            </a>
            <a
              className="outlined"
              href={
                'https://www.pinterest.com/pin/create/button/?url=' +
                encodeURIComponent(location.origin) +
                '&description=TouchTree%20travel%20atlas'
              }
              target="_blank"
              rel="noreferrer"
            >
              Share on Pinterest <ArrowUpRight size={15} />
            </a>
            <button
              className="primary"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(location.origin);
                  copy(true);
                } catch {
                  copy(false);
                }
              }}
            >
              {copied ? 'Link copied' : 'Copy atlas link'}
            </button>
          </div>
        </Dialog>
      )}
    </footer>
  );
}

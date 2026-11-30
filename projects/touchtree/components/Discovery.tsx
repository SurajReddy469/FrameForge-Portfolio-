'use client';
import { useState, useRef, useEffect } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Compass,
  MapPin,
  Leaf,
  ArrowDown,
  SearchX,
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { moods, stays } from '@/lib/stays';
import {
  filterStays,
  sortStays,
  defaults,
  isFiltered,
  filtersToSearchParams,
  filtersFromSearchParams,
  type SortOption,
} from '@/lib/discovery';
import { useDiscovery } from '@/lib/store';
import Atlas from './Atlas';
import SearchBar from './SearchBar';
import StayCard from './StayCard';
const chapters = [
  ['Hidden forest retreats', 0, 0],
  ['Life above the clouds', 2, 6],
  ['Desert adventures', 5, 12],
  ['Island escapes', 1, 5],
  ['Cultural discoveries', 3, 4],
  ['Remote countryside stays', 4, 8],
] as const;
export default function Discovery() {
  const root = useRef<HTMLElement>(null),
    magnet = useRef<HTMLAnchorElement>(null),
    urlReady = useRef(false),
    { filters, apply, reset } = useDiscovery(),
    [limit, more] = useState(6),
    [allExperiences, showAll] = useState(false);
  const results = sortStays(filterStays(filters), filters.sort),
    filtered = isFiltered(filters);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const fromUrl = filtersFromSearchParams(window.location.search);
    if (Object.keys(fromUrl).length > 0) apply(fromUrl);
    urlReady.current = true;
  }, [apply]);
  useEffect(() => {
    more(6);
    if (!urlReady.current || typeof window === 'undefined') return;
    const qs = filtersToSearchParams(filters);
    const next = qs ? `${window.location.pathname}?${qs}${window.location.hash}` : `${window.location.pathname}${window.location.hash}`;
    window.history.replaceState(null, '', next);
  }, [filters]);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const context = gsap.context(() => {
        gsap.fromTo(
          '.hero-in',
          { y: 12, opacity: 0.25 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.075,
            duration: 0.65,
            ease: 'power2.out',
            clearProps: 'all',
          },
        );
        gsap.utils.toArray<HTMLElement>('.experience-card').forEach((el) => {
          gsap.from(el, {
            y: 14,
            duration: 0.6,
            scrollTrigger: { trigger: el, start: 'top 98%', once: true },
          });
        });
      }, root);
      return () => context.revert();
    });
    return () => mm.revert();
  }, []);
  return (
    <main id="main" ref={root}>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow hero-in">
            <span className="atlas-chip">
              <Compass size={13} />
              Discovery atlas
            </span>
          </div>
          <h1>
            <span className="hero-in">The unfamiliar</span>
            <span className="hero-in">
              is <em>calling.</em>
            </span>
          </h1>
          <p className="hero-in">
            Discover extraordinary places, unexpected adventures, and stays that make you feel
            connected to the world.
          </p>
          <div className="hero-in">
            <a
              ref={magnet}
              className="hero-cta"
              href="#stays"
              onPointerMove={(e) => {
                if (
                  e.pointerType !== 'mouse' ||
                  matchMedia('(prefers-reduced-motion: reduce)').matches
                )
                  return;
                const b = e.currentTarget.getBoundingClientRect();
                gsap.to(e.currentTarget, {
                  x: (e.clientX - b.left - b.width / 2) * 0.06,
                  y: (e.clientY - b.top - b.height / 2) * 0.09,
                  duration: 0.2,
                });
              }}
              onPointerLeave={() => gsap.to(magnet.current, { x: 0, y: 0, duration: 0.2 })}
            >
              Explore stays <ArrowDownRight size={17} />
            </a>
          </div>
        </div>
        <Atlas />
      </section>
      <div className="content search-content">
        <SearchBar />
      </div>
      <section id="stays" className="content collection">
        <div className="section-head">
          <div>
            <div className="eyebrow">
              <span className="rule" />
              The stay collection
            </div>
            <h2>
              {filtered
                ? filters.region || filters.mood || 'Your search results'
                : 'Stays with a story'}
              <span className="title-dot">.</span>
            </h2>
          </div>
          {!filtered && limit < stays.length ? (
            <button className="all-link" onClick={() => more(stays.length)}>
              View all stays <ArrowUpRight size={16} />
            </button>
          ) : (
            <span className="result-count" aria-live="polite">
              {results.length} {results.length === 1 ? 'stay' : 'stays'}
            </span>
          )}
        </div>
        <div className="collection-toolbar">
          <div className="mood-chips" role="group" aria-label="Filter by mood">
            <button
              type="button"
              className={'mood-chip' + (!filters.mood ? ' active' : '')}
              onClick={() => apply({ mood: '' })}
            >
              All moods
            </button>
            {moods.map((m) => (
              <button
                type="button"
                key={m}
                className={'mood-chip' + (filters.mood === m ? ' active' : '')}
                onClick={() => apply({ mood: filters.mood === m ? '' : m })}
              >
                {m}
              </button>
            ))}
          </div>
          <label className="sort-control">
            <span>Sort</span>
            <select
              aria-label="Sort stays"
              value={filters.sort}
              onChange={(e) => apply({ sort: e.target.value as SortOption })}
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="rating">Highest rated</option>
              <option value="guests">Most guests</option>
            </select>
          </label>
        </div>
        {filtered && (
          <div className="applied">
            <span>
              <MapPin size={14} />
              {[
                filters.query,
                filters.region,
                filters.type,
                filters.mood,
                ...filters.amenities,
                filters.guests > 1 ? filters.guests + ' guests' : '',
                filters.minPrice || filters.maxPrice !== 400
                  ? '$' + filters.minPrice + '–$' + filters.maxPrice
                  : '',
                filters.checkIn ? filters.checkIn + ' → ' + filters.checkOut : '',
              ]
                .filter(Boolean)
                .join(' · ')}
            </span>
            <button onClick={reset}>Clear filters</button>
          </div>
        )}
        <div className="stay-grid" key={JSON.stringify(filters)}>
          {results.slice(0, limit).map((s) => (
            <StayCard s={s} key={s.slug} />
          ))}
        </div>
        {!results.length && (
          <div className="empty">
            <SearchX size={30} />
            <h3>No stays on this trail.</h3>
            <p>Try another destination, change your dates, or widen your price range.</p>
            <button className="outlined" onClick={reset}>
              Reset filters
            </button>
          </div>
        )}
        {limit < results.length && (
          <div className="load-more">
            <button className="outlined" onClick={() => more(limit + 6)}>
              Discover more stays <ArrowDown size={15} />
            </button>
            <small>
              {Math.min(limit, results.length)} of {results.length} stays
            </small>
          </div>
        )}
      </section>
      <section id="experiences" className="experiences">
        <div className="content">
          <div className="section-head">
            <div>
              <div className="eyebrow">
                <Leaf size={14} />
                Curated experiences
              </div>
              <h2>
                Follow a feeling<span className="title-dot">.</span>
              </h2>
            </div>
            <button className="all-link" onClick={() => showAll(!allExperiences)}>
              {allExperiences ? 'Show fewer' : 'All experiences'}
              <ArrowRight size={16} />
            </button>
          </div>
          <div className="experience-grid">
            {chapters.slice(0, allExperiences ? 6 : 3).map(([label, mood, photo]) => (
              <button
                className="experience-card"
                key={label}
                onClick={() => {
                  apply({ ...defaults, mood: moods[mood] });
                  document.getElementById('stays')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <img src={stays[photo].photos[2]} alt="" loading="lazy" />
                <span>
                  {label}
                  <ArrowUpRight size={20} />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

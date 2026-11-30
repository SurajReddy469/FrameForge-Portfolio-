'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Star,
  UsersRound,
  BedDouble,
  Bath,
  Check,
  Expand,
  Mountain,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Leaf,
} from 'lucide-react';
import { stays, type Stay } from '@/lib/stays';
import { available, estimate, nights } from '@/lib/discovery';
import { useDiscovery } from '@/lib/store';
import { Dialog } from './Dialog';
import StayCard, { Favorite } from './StayCard';
import { DateFields, Stepper } from './SearchBar';
import Calendar from './Calendar';
export default function Details({ s }: { s: Stay }) {
  const f = useDiscovery((v) => v.filters),
    [a, setA] = useState(f.checkIn),
    [b, setB] = useState(f.checkOut),
    [guests, setGuests] = useState(Math.min(f.guests, s.guests)),
    [index, setIndex] = useState<number | null>(null),
    [preview, setPreview] = useState(false),
    [error, setError] = useState(''),
    [review, setReview] = useState(false);
  const total = estimate(s, a, b),
    count = nights(a, b),
    similar = stays
      .filter((x) => x.slug !== s.slug)
      .sort(
        (a, b) =>
          Number(b.region === s.region) +
          Number(b.mood === s.mood) -
          Number(a.region === s.region) -
          Number(a.mood === s.mood),
      )
      .slice(0, 3);
  useEffect(() => {
    if (index === null || s.photos.length === 0) return;
    const totalPhotos = s.photos.length;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') setIndex((index + totalPhotos - 1) % totalPhotos);
      if (e.key === 'ArrowRight') setIndex((index + 1) % totalPhotos);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [index, s.photos.length]);
  function confirm() {
    if (!a || !b) {
      setError('Choose your check-in and check-out dates.');
      return;
    }
    if (!available(s, a, b)) {
      setError(
        'These dates are unavailable. Choose a future stay of up to 30 nights outside the maintenance dates below.',
      );
      return;
    }
    setError('');
    setPreview(true);
  }
  const blocked = 1 + ((s.id * 7) % 26);
  return (
    <main id="main" className="detail-page content">
      <Link href="/#stays" className="back-link">
        <ArrowLeft size={15} />
        Back to the collection
      </Link>
      <div className="detail-head">
        <div>
          <div className="eyebrow">
            <Leaf size={13} />
            {s.type} · {s.region}
          </div>
          <h1>
            {s.name}
            <span className="title-dot">.</span>
          </h1>
          <div className="details-meta">
            <span>
              <MapPin size={15} />
              {s.location}
            </span>
            <button onClick={() => setReview(true)}>
              <Star size={14} className="star" />
              {s.rating} · {s.reviewCount} sample reviews
            </button>
          </div>
        </div>
        <Favorite s={s} />
      </div>
      <div className="gallery">
        {s.photos.map((p, i) => (
          <button
            key={p}
            onClick={() => setIndex(i)}
            aria-label={'Enlarge photograph ' + (i + 1) + ' of ' + s.name}
          >
            <img
              src={p}
              alt={
                [
                  s.name + ' — illustrated by local architecture',
                  'Architecture and atmosphere around ' + s.location,
                  'Landscape around ' + s.location,
                ][i]
              }
            />
            {i === 0 && (
              <span>
                <Expand size={14} />
                View gallery
              </span>
            )}
          </button>
        ))}
      </div>
      <div className="detail-columns">
        <div className="detail-story">
          <section>
            <div className="eyebrow">The stay</div>
            <h2>{s.summary}</h2>
            <div className="facts">
              <span>
                <UsersRound />
                {s.guests} guests
              </span>
              <span>
                <BedDouble />
                {s.bedrooms} {s.bedrooms === 1 ? 'bedroom' : 'bedrooms'}
              </span>
              <span>
                <Bath />
                {s.bathrooms} {s.bathrooms === 1 ? 'bath' : 'baths'}
              </span>
            </div>
            <p>{s.setting}</p>
          </section>
          <section>
            <h3>Make yourself at home</h3>
            <div className="amenity-grid">
              {s.amenities.map((v) => (
                <span key={v}>
                  <Check size={16} />
                  {v}
                </span>
              ))}
            </div>
          </section>
          <section>
            <div className="eyebrow">
              <Mountain size={15} />
              Local experiences
            </div>
            <h3>{s.mood}</h3>
            <p>{s.experience}</p>
          </section>
          <section>
            <h3>Location & surroundings</h3>
            <p>
              <b>{s.location}.</b> {s.summary} Your host shares a local walking route and arrival
              directions in this fictional stay guide.
            </p>
            <div className="region-pill-bar">
              <span>
                <MapPin size={14} />
                {s.region} · {stays.filter((x) => x.region === s.region).length} stays in this region
              </span>
              <Link href={'/?region=' + encodeURIComponent(s.region) + '#stays'}>
                Explore {s.region} <ArrowUpRight size={14} />
              </Link>
            </div>
          </section>
          <section className="host">
            <span className="host-initial">{s.host[0]}</span>
            <div>
              <h3>Hosted by {s.host}</h3>
              <p>Your local guide to {s.location.split(',')[0]}.</p>
            </div>
          </section>
          <button className="outlined" onClick={() => setReview(true)}>
            <Star size={15} />
            Read sample reviews
          </button>
        </div>
        <aside className="reservation" id="reservation">
          <div className="eyebrow">
            <CalendarDays size={13} />
            Stay preview
          </div>
          <div className="nightly">
            <b>${s.price}</b>
            <span> / night</span>
          </div>
          <DateFields
            a={a}
            b={b}
            change={(start, end) => {
              setA(start);
              setB(end);
              setError('');
            }}
          />
          <Calendar
            checkIn={a}
            checkOut={b}
            blockedDay={blocked}
            onChange={(start, end) => {
              setA(start);
              setB(end);
              setError('');
            }}
          />
          <div className="label-row">
            <b>Guests</b>
            <Stepper value={guests} max={s.guests} onChange={setGuests} />
          </div>
          {total > 0 && (
            <div className="cost-row">
              <span>
                {count} {count === 1 ? 'night' : 'nights'} × ${s.price}
              </span>
              <b>${total.toLocaleString()}</b>
            </div>
          )}
          <button className="primary" onClick={confirm}>
            Preview stay <ArrowRight size={16} />
          </button>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <p className="demo-note">
            Fictional listing · Demo availability
            <br />
            Maintenance nights each month: {blocked} and {blocked + 1}.
          </p>
        </aside>
      </div>
      <section className="similar">
        <div className="eyebrow">
          <span className="rule" />
          Travel a little further
        </div>
        <h2>More places to discover.</h2>
        <div className="stay-grid">
          {similar.map((v) => (
            <StayCard s={v} key={v.slug} />
          ))}
        </div>
      </section>
      <div className="mobile-reserve">
        <span>
          <b>${s.price}</b> / night
        </span>
        <a className="primary" href="#reservation">
          Check dates <ArrowUpRight size={15} />
        </a>
      </div>
      {index !== null && (
        <Dialog title={s.name} close={() => setIndex(null)} wide>
          <img
            className="lightbox-image"
            src={s.photos[index]}
            alt={'Gallery photograph ' + (index + 1) + ' of ' + s.name}
          />
          <div className="gallery-nav">
            <button
              aria-label="Previous photograph"
              className="icon-btn"
              onClick={() => setIndex((index + 2) % 3)}
            >
              <ChevronLeft />
            </button>
            <span>
              {index + 1} / {s.photos.length}
            </span>
            <button
              aria-label="Next photograph"
              className="icon-btn"
              onClick={() => setIndex((index + 1) % 3)}
            >
              <ChevronRight />
            </button>
          </div>
        </Dialog>
      )}
      {preview && (
        <Dialog title="Your stay estimate" close={() => setPreview(false)}>
          <div className="estimate">
            <img src={s.photos[0]} alt="" />
            <h3>{s.name}</h3>
            <p>{s.location}</p>
            <div className="cost-row">
              <span>Travel dates</span>
              <b>
                {a} → {b}
              </b>
            </div>
            <div className="cost-row">
              <span>
                {guests} {guests === 1 ? 'guest' : 'guests'} · {count} nights
              </span>
              <b>${s.price} / night</b>
            </div>
            <div className="cost-row">
              <strong>Estimated total</strong>
              <strong>${total.toLocaleString()} USD</strong>
            </div>
            <p className="demo-note">
              Frontend demonstration. This estimate creates no reservation or charge.
            </p>
          </div>
        </Dialog>
      )}
      {review && (
        <Dialog title="Guest field notes" close={() => setReview(false)}>
          <div className="review-score">
            <Star className="star" />
            <b>{s.rating}</b> / 5 · {s.reviewCount} sample reviews
          </div>
          <div className="review-breakdown">
            <div>
              <span>Setting &amp; view</span>
              <b>5.0</b>
            </div>
            <div>
              <span>Host warmth</span>
              <b>{s.rating}</b>
            </div>
            <div>
              <span>Local trail guide</span>
              <b>4.9</b>
            </div>
          </div>
          <blockquote>
            “The best part was slowing down in {s.location.split(',')[0]}. {s.host} made time to
            share a favourite walking route.”<cite>Alex · Sample guest review</cite>
          </blockquote>
          <blockquote>
            “We came for the setting and spent most of our time exploring on foot. I’d happily visit
            again.”<cite>Sam · Sample guest review</cite>
          </blockquote>
        </Dialog>
      )}
    </main>
  );
}

'use client';
import Link from 'next/link';
import { Heart, Star, MapPin } from 'lucide-react';
import { type Stay } from '@/lib/stays';
import { useJournal } from '@/lib/store';
export function Favorite({ s }: { s: Stay }) {
  const { saved, toggle } = useJournal(),
    yes = saved.includes(s.slug);
  return (
    <button
      className={'favorite ' + (yes ? 'is-saved' : '')}
      aria-label={
        (yes ? 'Remove ' : 'Save ') + s.name + (yes ? ' from saved stays' : ' to saved stays')
      }
      aria-pressed={yes}
      onClick={() => toggle(s.slug)}
    >
      <Heart size={17} fill={yes ? 'currentColor' : 'none'} />
    </button>
  );
}
export default function StayCard({ s }: { s: Stay }) {
  return (
    <article className="stay-card">
      <div className="photo-wrap">
        <Link href={'/stays/' + s.slug + '/'} aria-label={'Explore ' + s.name}>
          <img
            src={s.photos[0]}
            alt={s.name + ' in ' + s.location}
            loading="lazy"
            width="760"
            height="510"
          />
        </Link>
        <span className="category-tag">{s.type}</span>
        <Favorite s={s} />
        <span className="price-tag">
          <b>${s.price}</b> / night
        </span>
      </div>
      <div className="card-meta">
        <span>
          <MapPin size={12} />
          {s.location}
        </span>
        <span>
          <Star className="star" size={12} />
          {s.rating}
        </span>
      </div>
      <Link href={'/stays/' + s.slug + '/'}>
        <h3>{s.name}</h3>
      </Link>
      <p>{s.summary}</p>
    </article>
  );
}

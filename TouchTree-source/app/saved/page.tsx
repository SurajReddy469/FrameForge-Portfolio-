'use client';
import { useState } from 'react';
import { useJournal } from '@/lib/store';
import { stays } from '@/lib/stays';
import Link from 'next/link';
import { Heart, ArrowRight, NotebookPen, Trash2, Copy, Check, Scale } from 'lucide-react';
import StayCard from '@/components/StayCard';

export default function Saved() {
  const { saved, notes, setNote, clearSaved } = useJournal();
  const [comparing, setComparing] = useState(false);
  const [copied, setCopied] = useState(false);
  const list = stays.filter((s) => saved.includes(s.slug));

  async function copyItinerary() {
    const lines = [
      '# TouchTree Travel Journal',
      '',
      ...list.map((s) => {
        const blocked = 1 + ((s.id * 7) % 26);
        const note = notes[s.slug]?.trim();
        return [
          `## ${s.name} — ${s.location}`,
          `- ${s.type} · ${s.region} · $${s.price}/night · Up to ${s.guests} guests · ★ ${s.rating}`,
          `- Maintenance nights: ${blocked} & ${blocked + 1} each month`,
          ...(note ? [`- Note: ${note}`] : []),
          '',
        ].join('\n');
      }),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'touchtree-itinerary.md';
      a.click();
      URL.revokeObjectURL(url);
    }
  }

  return (
    <main id="main" className="content saved-page">
      <div className="eyebrow">
        <Heart size={14} />
        Your travel journal
      </div>
      <div className="saved-head">
        <h1>
          Saved <em>stays.</em>
        </h1>
        {list.length > 0 && (
          <div className="saved-actions">
            {list.length >= 2 && (
              <button
                type="button"
                className={'outlined' + (comparing ? ' active-toggle' : '')}
                onClick={() => setComparing(!comparing)}
              >
                <Scale size={14} />
                {comparing ? 'Hide compare' : 'Compare stays'}
              </button>
            )}
            <button type="button" className="outlined" onClick={copyItinerary}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied itinerary' : 'Export itinerary'}
            </button>
            <button type="button" className="outlined saved-clear" onClick={clearSaved}>
              <Trash2 size={14} />
              Clear all ({list.length})
            </button>
          </div>
        )}
      </div>

      {comparing && list.length >= 2 && (
        <div className="compare-wrap" role="region" aria-label="Compare saved stays">
          <table className="compare-table">
            <thead>
              <tr>
                <th>Attribute</th>
                {list.slice(0, 4).map((s) => (
                  <th key={s.slug}>
                    <Link href={'/stays/' + s.slug + '/'}>{s.name}</Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Region</td>
                {list.slice(0, 4).map((s) => (
                  <td key={s.slug}>{s.region}</td>
                ))}
              </tr>
              <tr>
                <td>Nightly rate</td>
                {list.slice(0, 4).map((s) => (
                  <td key={s.slug}>
                    <b>${s.price}</b> / night
                  </td>
                ))}
              </tr>
              <tr>
                <td>Capacity</td>
                {list.slice(0, 4).map((s) => (
                  <td key={s.slug}>
                    {s.guests} guests · {s.bedrooms} bed
                  </td>
                ))}
              </tr>
              <tr>
                <td>Rating</td>
                {list.slice(0, 4).map((s) => (
                  <td key={s.slug}>
                    ★ {s.rating} ({s.reviewCount})
                  </td>
                ))}
              </tr>
              <tr>
                <td>Mood</td>
                {list.slice(0, 4).map((s) => (
                  <td key={s.slug}>{s.mood}</td>
                ))}
              </tr>
              <tr>
                <td>Maintenance</td>
                {list.slice(0, 4).map((s) => {
                  const b = 1 + ((s.id * 7) % 26);
                  return (
                    <td key={s.slug}>
                      Days {b}–{b + 1}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td>Amenities</td>
                {list.slice(0, 4).map((s) => (
                  <td key={s.slug}>{s.amenities.join(', ')}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {list.length ? (
        <div className="stay-grid">
          {list.map((s) => (
            <div key={s.slug} className="saved-item">
              <StayCard s={s} />
              <label className="trip-note">
                <span>
                  <NotebookPen size={13} />
                  Trip note
                </span>
                <textarea
                  rows={2}
                  placeholder="Dates, packing ideas, or why this place caught your eye..."
                  value={notes[s.slug] ?? ''}
                  onChange={(e) => setNote(s.slug, e.target.value)}
                />
              </label>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty">
          <Heart size={32} />
          <h2>Where will you go first?</h2>
          <p>Tap the heart on a stay to keep it in your travel journal.</p>
          <Link className="primary" href="/#stays">
            Explore stays <ArrowRight size={16} />
          </Link>
        </div>
      )}
    </main>
  );
}

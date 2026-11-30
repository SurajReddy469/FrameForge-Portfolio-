'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Plus,
  Search,
  ArrowUpRight,
  Pencil,
  RotateCcw,
  Star,
  UsersRound,
  BedDouble,
  MapPin,
} from 'lucide-react';
import { stays as seedStays, regions, moods, propertyTypes, type Stay } from '@/lib/stays';
import { useJournal } from '@/lib/store';
import { Dialog } from '@/components/Dialog';

type AdminStay = Stay & { status: 'Published' | 'Paused' };

export default function AdminDashboard() {
  const savedCount = useJournal((s) => s.saved.length);
  const [rows, setRows] = useState<AdminStay[]>(() =>
    seedStays.map((s) => ({ ...s, status: 'Published' })),
  );
  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState('');
  const [editing, setEditing] = useState<AdminStay | null>(null);
  const [creating, setCreating] = useState(false);

  const [draftName, setDraftName] = useState('');
  const [draftLocation, setDraftLocation] = useState('');
  const [draftRegion, setDraftRegion] = useState<string>(regions[0]);
  const [draftType, setDraftType] = useState<string>(propertyTypes[0]);
  const [draftMood, setDraftMood] = useState<string>(moods[0]);
  const [draftPrice, setDraftPrice] = useState(200);
  const [draftGuests, setDraftGuests] = useState(2);
  const [draftHost, setDraftHost] = useState('');
  const [draftSummary, setDraftSummary] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (!regionFilter || r.region === regionFilter) &&
        (!q ||
          [r.name, r.location, r.host, r.type].join(' ').toLowerCase().includes(q)),
    );
  }, [rows, query, regionFilter]);

  const stats = useMemo(() => {
    const published = rows.filter((r) => r.status === 'Published');
    const avgPrice = Math.round(
      rows.reduce((sum, r) => sum + r.price, 0) / Math.max(1, rows.length),
    );
    const totalCapacity = rows.reduce((sum, r) => sum + r.guests, 0);
    const avgRating = (
      rows.reduce((sum, r) => sum + Number(r.rating), 0) / Math.max(1, rows.length)
    ).toFixed(2);
    return {
      total: rows.length,
      published: published.length,
      avgPrice,
      totalCapacity,
      avgRating,
    };
  }, [rows]);

  const regionBreakdown = useMemo(
    () =>
      regions.map((region) => ({
        region,
        count: rows.filter((r) => r.region === region).length,
      })),
    [rows],
  );

  function toggleStatus(id: number) {
    setRows((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status: r.status === 'Published' ? 'Paused' : 'Published' } : r,
      ),
    );
  }

  function saveEdit() {
    if (!editing) return;
    setRows((prev) => prev.map((r) => (r.id === editing.id ? editing : r)));
    setEditing(null);
  }

  function addStay() {
    if (!draftName.trim() || !draftLocation.trim()) return;
    const nextId = Math.max(0, ...rows.map((r) => r.id)) + 1;
    const slug = draftName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const created: AdminStay = {
      id: nextId,
      slug: slug || 'stay-' + nextId,
      name: draftName.trim(),
      location: draftLocation.trim(),
      region: draftRegion,
      type: draftType,
      price: Math.max(50, Number(draftPrice) || 180),
      rating: '4.95',
      guests: Math.max(1, Number(draftGuests) || 2),
      bedrooms: Math.ceil((Number(draftGuests) || 2) / 2),
      bathrooms: (Number(draftGuests) || 2) > 4 ? 2 : 1,
      mood: draftMood,
      amenities: ['Wi-Fi', 'Kitchen'],
      summary: draftSummary.trim() || 'A newly curated stay in the TouchTree atlas.',
      setting: 'Added through the TouchTree studio console.',
      experience: 'Explore local trails and seasonal food with your host.',
      host: draftHost.trim() || 'TouchTree Host',
      photos: ['/photos/stay-01.webp', '/photos/stay-01-a.webp', '/photos/stay-01-b.webp'],
      reviewCount: 1,
      status: 'Published',
    };
    setRows((prev) => [created, ...prev]);
    setCreating(false);
    setDraftName('');
    setDraftLocation('');
    setDraftHost('');
    setDraftSummary('');
  }

  return (
    <main id="main" className="content admin-page">
      <div className="eyebrow">
        <LayoutDashboard size={14} />
        TouchTree Studio · Admin
      </div>
      <div className="saved-head">
        <div>
          <h1>
            Atlas <em>console.</em>
          </h1>
          <p className="admin-sub">
            Manage catalog listings, nightly rates, maintenance windows, and regional balance.
          </p>
        </div>
        <div className="saved-actions">
          <button
            type="button"
            className="outlined"
            onClick={() => setRows(seedStays.map((s) => ({ ...s, status: 'Published' })))}
          >
            <RotateCcw size={14} />
            Reset catalog
          </button>
          <button type="button" className="primary" onClick={() => setCreating(true)}>
            <Plus size={15} />
            Add stay
          </button>
        </div>
      </div>

      <section className="admin-kpis" aria-label="Catalog metrics">
        <div className="kpi-card">
          <small>Catalog stays</small>
          <strong>{stats.total}</strong>
          <span>{stats.published} published</span>
        </div>
        <div className="kpi-card">
          <small>Average nightly rate</small>
          <strong>${stats.avgPrice}</strong>
          <span>USD across all regions</span>
        </div>
        <div className="kpi-card">
          <small>Total guest capacity</small>
          <strong>{stats.totalCapacity}</strong>
          <span>
            <UsersRound size={12} /> {savedCount} saved in journal
          </span>
        </div>
        <div className="kpi-card">
          <small>Mean guest rating</small>
          <strong>{stats.avgRating}</strong>
          <span>
            <Star size={12} className="star" /> out of 5.00
          </span>
        </div>
      </section>

      <section className="admin-breakdown" aria-label="Regional coverage">
        <div className="section-head">
          <div>
            <div className="eyebrow">
              <span className="rule" />
              Coverage
            </div>
            <h2>Stays by region</h2>
          </div>
        </div>
        <div className="region-bars">
          {regionBreakdown.map(({ region, count }) => (
            <button
              key={region}
              type="button"
              className={'region-bar-card' + (regionFilter === region ? ' active' : '')}
              onClick={() => setRegionFilter(regionFilter === region ? '' : region)}
            >
              <div className="region-bar-top">
                <span>
                  <MapPin size={13} /> {region}
                </span>
                <b>{count}</b>
              </div>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{ width: `${Math.min(100, (count / Math.max(1, stats.total)) * 300)}%` }}
                />
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="admin-table-section" aria-label="Listings inventory">
        <div className="admin-toolbar">
          <label className="admin-search">
            <Search size={15} />
            <input
              type="search"
              placeholder="Filter by stay, location, host, or type..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Filter catalog listings"
            />
          </label>
          <select
            aria-label="Filter by region"
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
          >
            <option value="">All regions</option>
            {regions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div className="compare-wrap">
          <table className="compare-table admin-table">
            <thead>
              <tr>
                <th>Stay</th>
                <th>Region</th>
                <th>Type</th>
                <th>Rate</th>
                <th>Capacity</th>
                <th>Maintenance</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => {
                const blocked = 1 + ((s.id * 7) % 26);
                return (
                  <tr key={s.id}>
                    <td>
                      <strong>{s.name}</strong>
                      <div className="table-sub">
                        {s.location} · Host: {s.host}
                      </div>
                    </td>
                    <td>{s.region}</td>
                    <td>{s.type}</td>
                    <td>
                      <b>${s.price}</b>/nt
                    </td>
                    <td>
                      <span className="inline-meta">
                        <UsersRound size={13} /> {s.guests} · <BedDouble size={13} /> {s.bedrooms}
                      </span>
                    </td>
                    <td>
                      Days {blocked}–{blocked + 1}
                    </td>
                    <td>
                      <button
                        type="button"
                        className={'status-pill ' + (s.status === 'Published' ? 'live' : 'paused')}
                        onClick={() => toggleStatus(s.id)}
                      >
                        {s.status}
                      </button>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={'Edit ' + s.name}
                          onClick={() => setEditing({ ...s })}
                        >
                          <Pencil size={14} />
                        </button>
                        {s.id <= seedStays.length && (
                          <Link
                            className="icon-btn"
                            href={'/stays/' + s.slug + '/'}
                            aria-label={'Open ' + s.name}
                          >
                            <ArrowUpRight size={15} />
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {editing && (
        <Dialog title={'Edit ' + editing.name} close={() => setEditing(null)}>
          <form
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault();
              saveEdit();
            }}
          >
            <label>
              Stay name
              <input
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              />
            </label>
            <div className="date-fields">
              <label>
                Nightly rate (USD)
                <input
                  type="number"
                  min={40}
                  max={2000}
                  value={editing.price}
                  onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                />
              </label>
              <label>
                Max guests
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={editing.guests}
                  onChange={(e) => setEditing({ ...editing, guests: Number(e.target.value) })}
                />
              </label>
            </div>
            <label>
              Host name
              <input
                required
                value={editing.host}
                onChange={(e) => setEditing({ ...editing, host: e.target.value })}
              />
            </label>
            <label>
              Summary
              <input
                required
                value={editing.summary}
                onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
              />
            </label>
            <button type="submit" className="primary">
              Save changes
            </button>
          </form>
        </Dialog>
      )}

      {creating && (
        <Dialog title="Add new stay" close={() => setCreating(false)}>
          <form
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault();
              addStay();
            }}
          >
            <label>
              Stay name
              <input
                required
                placeholder="e.g. Cloudline Pavilion"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
              />
            </label>
            <label>
              Location
              <input
                required
                placeholder="e.g. Wanaka, New Zealand"
                value={draftLocation}
                onChange={(e) => setDraftLocation(e.target.value)}
              />
            </label>
            <div className="date-fields">
              <label>
                Region
                <select value={draftRegion} onChange={(e) => setDraftRegion(e.target.value)}>
                  {regions.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Property type
                <select value={draftType} onChange={(e) => setDraftType(e.target.value)}>
                  {propertyTypes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="date-fields">
              <label>
                Nightly rate (USD)
                <input
                  type="number"
                  min={50}
                  max={1500}
                  value={draftPrice}
                  onChange={(e) => setDraftPrice(Number(e.target.value))}
                />
              </label>
              <label>
                Max guests
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={draftGuests}
                  onChange={(e) => setDraftGuests(Number(e.target.value))}
                />
              </label>
            </div>
            <label>
              Mood
              <select value={draftMood} onChange={(e) => setDraftMood(e.target.value)}>
                {moods.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Host name
              <input
                placeholder="e.g. Hana"
                value={draftHost}
                onChange={(e) => setDraftHost(e.target.value)}
              />
            </label>
            <label>
              Summary
              <input
                placeholder="Short editorial tagline"
                value={draftSummary}
                onChange={(e) => setDraftSummary(e.target.value)}
              />
            </label>
            <button type="submit" className="primary">
              Create stay
            </button>
          </form>
        </Dialog>
      )}
    </main>
  );
}

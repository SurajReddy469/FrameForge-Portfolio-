'use client';
import dynamic from 'next/dynamic';
import { Component, useState, useEffect, useRef, type ReactNode, type PointerEvent } from 'react';
import { Plus, Minus, RotateCcw, Move, MapPin, ArrowUpRight } from 'lucide-react';
import { regions, stays } from '@/lib/stays';
import { useDiscovery } from '@/lib/store';
const Relief = dynamic(() => import('./Relief'), { ssr: false });
class ArtBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
const pins = [
  { x: 17, y: 28, region: 0, label: 'North America' },
  { x: 25, y: 70, region: 1, label: 'Patagonia' },
  { x: 48, y: 29, region: 2, label: 'Dolomites' },
  { x: 42, y: 48, region: 3, label: 'Morocco' },
  { x: 83, y: 66, region: 4, label: 'Bali' },
  { x: 87, y: 83, region: 5, label: 'Oceania' },
];
const featured = [9, 6, 0, 1, 2, 11];
export default function Atlas() {
  const { filters, apply } = useDiscovery(),
    [zoom, setZoom] = useState(1),
    [pan, setPan] = useState({ x: 0, y: 0 }),
    [hover, setHover] = useState<number | null>(null),
    [webgl, enable] = useState(false),
    [aim, setAim] = useState({ x: 0, y: 0 });
  const frame = useRef<HTMLDivElement>(null),
    drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  useEffect(() => {
    const low =
      window.matchMedia('(prefers-reduced-motion: reduce), (max-width: 700px)').matches ||
      navigator.hardwareConcurrency < 4;
    if (low) return;
    const timer = window.setTimeout(() => {
      try {
        const can = document.createElement('canvas');
        const ctx = can.getContext('webgl2', { failIfMajorPerformanceCaveat: true });
        if (ctx) {
          ctx.getExtension('WEBGL_lose_context')?.loseContext();
          enable(true);
        }
      } catch {}
    }, 1200);
    return () => clearTimeout(timer);
  }, []);
  function bounded(x: number, y: number, z = zoom) {
    const b = frame.current?.getBoundingClientRect();
    const mx = (b?.width || 600) * ((z - 1) / 2 + 0.1),
      my = (b?.height || 370) * ((z - 1) / 2 + 0.08);
    return { x: Math.max(-mx, Math.min(mx, x)), y: Math.max(-my, Math.min(my, y)) };
  }
  function changeZoom(z: number) {
    const next = Math.max(1, Math.min(2.3, z));
    setZoom(next);
    setPan(bounded(pan.x, pan.y, next));
  }
  function pointerMove(e: PointerEvent) {
    if (drag.current) {
      setPan(
        bounded(
          drag.current.px + e.clientX - drag.current.x,
          drag.current.py + e.clientY - drag.current.y,
        ),
      );
    } else if (webgl) {
      const b = frame.current?.getBoundingClientRect();
      if (!b || !b.width || !b.height) return;
      setAim({
        x: ((e.clientX - b.left) / b.width - 0.5) * 2,
        y: ((e.clientY - b.top) / b.height - 0.5) * 2,
      });
    }
  }
  function select(i: number) {
    const p = pins[i];
    if (filters.region === regions[p.region]) {
      apply({ region: '' });
      setHover(null);
      return;
    }
    apply({ region: regions[p.region], query: '' });
    setHover(i);
    setZoom(1.12);
    const b = frame.current?.getBoundingClientRect();
    if (b) {
      setPan(bounded((50 - p.x) * b.width * 0.0015, (50 - p.y) * b.height * 0.0015, 1.12));
    }
  }
  const active =
    hover === null ? pins.findIndex((p) => regions[p.region] === filters.region) : hover;
  return (
    <div
      className="atlas"
      role="region"
      aria-label="Interactive illustrated world atlas"
      ref={frame}
    >
      <div
        className="map-viewport"
        tabIndex={0}
        aria-label="Drag the map, or use arrow keys to pan and plus or minus to zoom"
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          const delta: Record<string, [number, number]> = {
            ArrowLeft: [24, 0],
            ArrowRight: [-24, 0],
            ArrowUp: [0, 24],
            ArrowDown: [0, -24],
          };
          if (delta[e.key]) {
            e.preventDefault();
            setPan(bounded(pan.x + delta[e.key][0], pan.y + delta[e.key][1]));
          }
          if (e.key === '+') changeZoom(zoom + 0.25);
          if (e.key === '-') changeZoom(zoom - 0.25);
        }}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest('button,a')) return;
          drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={pointerMove}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onPointerLeave={() => {
          if (!drag.current) setAim({ x: 0, y: 0 });
        }}
      >
        <div
          className="map-motion"
          style={{
            transform: 'translate(' + pan.x + 'px,' + pan.y + 'px) scale(' + zoom + ')',
            transition: drag.current ? 'none' : undefined,
          }}
        >
          <div className="map-art">
            <img
              src="/atlas.webp"
              alt="A handcrafted relief atlas with miniature mountains, forests, tiny villages and sailboats."
              fetchPriority="high"
              draggable={false}
            />
            {webgl && (
              <div className="relief-layer">
                <ArtBoundary>
                  <Relief aim={aim} onLoss={() => enable(false)} />
                </ArtBoundary>
              </div>
            )}
            <svg
              viewBox="0 0 1000 540"
              preserveAspectRatio="none"
              className="map-trail"
              aria-hidden="true"
            >
              <path
                d="M480 153C528 52 670 66 703 137S760 318 830 349"
                fill="none"
                stroke="#fff9de"
                strokeWidth="1.8"
                strokeDasharray="5 5"
              />
            </svg>
            {pins.map((p, i) => (
              <button
                type="button"
                key={p.label}
                aria-label={'Explore ' + regions[p.region]}
                aria-pressed={filters.region === regions[p.region]}
                className={'pin ' + (active === i ? 'chosen' : '')}
                style={{ left: p.x + '%', top: p.y + '%' }}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                    e.preventDefault();
                    const next = (i + 1) % pins.length;
                    const buttons = e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('button.pin');
                    buttons?.[next]?.focus();
                  }
                  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    const prev = (i + pins.length - 1) % pins.length;
                    const buttons = e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('button.pin');
                    buttons?.[prev]?.focus();
                  }
                }}
                onClick={() => select(i)}
              >
                <MapPin size={30} fill="currentColor" strokeWidth={1.7} />
                <span className="pin-hole" />
                {[1, 2, 4].includes(i) && <span className="pin-label">{p.label}</span>}
              </button>
            ))}
          </div>
        </div>
      </div>
      {active >= 0 && (
        <div className="map-preview">
          <img src={stays[featured[active]].photos[0]} alt="" />
          <div>
            <small>
              {regions[pins[active].region]} ·{' '}
              {stays.filter((s) => s.region === regions[pins[active].region]).length} stays
            </small>
            <b>{stays[featured[active]].location.split(',')[0]}</b>
          </div>
          <button
            aria-label={'Show ' + regions[pins[active].region] + ' stays'}
            onClick={() => {
              apply({ region: regions[pins[active].region], query: '' });
              document.getElementById('stays')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <ArrowUpRight size={16} />
          </button>
        </div>
      )}
      <div className="map-north" aria-hidden="true">
        <b>N</b>
        <svg viewBox="0 0 30 34">
          <path d="M15 1 21 30 15 22 9 30Z" fill="#fef5df" stroke="#334a37" strokeWidth="1.3" />
          <path d="M15 1v21l6 8Z" fill="#334a37" />
        </svg>
      </div>
      <div className="map-hint">
        <Move size={13} /> Drag to explore
      </div>
      <div className="map-tools">
        <button aria-label="Zoom in" disabled={zoom >= 2.3} onClick={() => changeZoom(zoom + 0.25)}>
          <Plus />
        </button>
        <button aria-label="Zoom out" disabled={zoom <= 1} onClick={() => changeZoom(zoom - 0.25)}>
          <Minus />
        </button>
        <button
          aria-label="Reset map"
          onClick={() => {
            setZoom(1);
            setPan({ x: 0, y: 0 });
            setHover(null);
            apply({ region: '' });
          }}
        >
          <RotateCcw />
        </button>
      </div>
    </div>
  );
}

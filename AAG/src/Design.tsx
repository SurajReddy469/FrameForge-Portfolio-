import { useEffect, useState } from 'react'

export function Flame({ className = '' }: { className?: string }) {
  return <svg className={className} width="30" height="39" viewBox="0 0 32 44" aria-hidden="true" fill="currentColor"><path d="M18.5 1.1c2.6 7.1.7 11.8-3.6 17.7-3.7 5-4.5 8-2.1 11.8-6.3-2.8-6.7-8.4-3.6-14.9C3.5 21.1.9 26.4 3.1 32.4c1.8 5 6.1 8.5 11.1 9.5-2.3-2.6-3.2-6.2-1.2-9.9 1.7-3.3 4.4-5.8 5.6-9.6 1.9 4.4-.5 8.4-2.5 12.2-1.5 2.8-1.3 5.2.6 7.4 7.5-2.2 12.8-7.7 12.8-15.7 0-5.2-2-8.6-4.3-11.9.8 5.3.2 9-2.6 12.3 1-4.5-1-7.6-2.1-10.1 2.8-5 2.2-10.2-2-15.5Z"/></svg>
}

export function Wordmark() {
  return <span className="brand-lockup"><Flame className="brand-flame" /><span className="brand-lettering"><span className="brand-type">AAG</span><span className="brand-tag">The Art of Fire</span></span></span>
}

export function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return <p className={'eyebrow' + (light ? ' eyebrow-light' : '')}><span aria-hidden="true" />{children}</p>
}

export function Chevron({ direction = 'right' }: { direction?: 'left' | 'right' }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.4" style={{ transform: direction === 'left' ? 'rotate(180deg)' : undefined }}><path d="m9 5 7 7-7 7" /></svg>
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return reduced
}

export function Picture({ file, alt, className = '', loading = 'lazy' }: { file: string; alt: string; className?: string; loading?: 'eager' | 'lazy' }) {
  return <img src={'/media/' + file + '.webp'} alt={alt} width={1920} height={1080} loading={loading} decoding="async" className={className} />
}

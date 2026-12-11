import { useEffect, useRef, useState } from 'react'
import { Wordmark, useReducedMotion } from './Design'

const navigation = [
  ['Philosophy', '#philosophy'],
  ['Creations', '#creations'],
  ['Menu', '#menu'],
  ['The Space', '#space']
]

function Navigation() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [opened, setOpened] = useState(false)
  useEffect(() => {
    if (!opened) return
    const wide = window.matchMedia('(min-width: 901px)')
    const closeWide = () => { if (wide.matches) dialog.current?.close() }
    wide.addEventListener('change', closeWide)
    return () => wide.removeEventListener('change', closeWide)
  }, [opened])
  return <header className="topbar">
    <a href="#home" className="brand-link" aria-label="AAG home"><Wordmark /></a>
    <nav className="desktop-nav" aria-label="Main navigation">{navigation.map(([name, href]) => <a key={name} href={href}>{name}</a>)}</nav>
    <div className="nav-actions flex items-center">
      <a className="header-reserve" href="#reservations">Reserve a table</a>
      <button className="nav-toggle" aria-label="Open navigation" aria-controls="mobile-nav" aria-expanded={opened} onClick={() => { dialog.current?.showModal(); setOpened(true) }}><span /><span /></button>
    </div>
    <dialog id="mobile-nav" className="mobile-dialog" ref={dialog} aria-label="Site navigation" onClose={() => setOpened(false)}>
      <div className="mobile-nav-head"><Wordmark /><button className="close-menu" aria-label="Close navigation" onClick={() => dialog.current?.close()}>×</button></div>
      <nav aria-label="Mobile navigation">{[...navigation, ['The Experience', '#experience'], ['Reservations', '#reservations']].map(([name, href]) => <a href={href} key={name} onClick={() => dialog.current?.close()}>{name}</a>)}</nav>
      <p className="mobile-tag">The Art of Fire</p>
    </dialog>
  </header>
}

export function Hero() {
  const video = useRef<HTMLVideoElement>(null)
  const section = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const [saveData] = useState(() => Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData))
  const [wantsFilm, setWantsFilm] = useState(!reduced && !saveData)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const [inView, setInView] = useState(true)
  const [visible, setVisible] = useState(!document.hidden)
  useEffect(() => { if (reduced) setWantsFilm(false) }, [reduced])
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
    if (section.current) observer.observe(section.current)
    const change = () => setVisible(!document.hidden)
    document.addEventListener('visibilitychange', change)
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', change) }
  }, [])
  useEffect(() => {
    if (!video.current || failed) return
    if (wantsFilm && inView && visible) {
      video.current.play().catch(() => setPlaying(false))
    } else video.current.pause()
  }, [wantsFilm, inView, visible, failed])
  function toggleFilm() {
    if (playing) setWantsFilm(false)
    else {
      setWantsFilm(true)
      video.current?.play().catch(() => setPlaying(false))
    }
  }
  return <section className="hero" id="home" ref={section} aria-labelledby="hero-title">
    <img className="hero-poster" src="/media/hero.webp" alt="" width="1920" height="1080" fetchPriority="high" />
    {!failed && <video ref={video} className="hero-film" muted loop playsInline aria-hidden="true" preload={reduced || saveData ? 'none' : 'metadata'} poster="/media/hero.webp" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setFailed(true)}>
      <source src="/media/hero.mp4" type="video/mp4" />
    </video>}
    <div className="hero-scrim" />
    <Navigation />
    <div className="hero-main page-inset">
      <div className="hero-type">
        <h1 id="hero-title"><span>Where <em>fire</em></span><span>becomes art.</span></h1>
        <p className="hero-intro">Contemporary Indian hearth dining — rooted in India, reimagined by fire.</p>
        <a href="#reservations" className="primary-cta">Reserve your experience</a>
      </div>
    </div>
    <div className="hero-foot page-inset">
      <a className="scroll-cue" href="#philosophy"><span className="scroll-line" aria-hidden="true" />Scroll to explore</a>
      {!failed && <button className="film-control" onClick={toggleFilm} aria-label={playing ? 'Pause hearth film' : 'Play hearth film'}>
        <span className="film-label">Hearth film</span><span className="film-circle">{playing ? <svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M4.5 3.2h2v9.6h-2zm5 0h2v9.6h-2z"/></svg> : <svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="m5 3 7.5 5L5 13z" /></svg>}</span>
      </button>}
    </div>
  </section>
}

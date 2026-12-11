import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

import './styles.css'
import { Hero } from './Hero'
import { Creations, Experience, Menu, Philosophy, Space } from './Sections'
import { Footer, Reservations } from './Reservations'
import { MaitreDesk } from './MaitreDesk'

gsap.registerPlugin(ScrollTrigger)

function isAdminPath() {
  return window.location.pathname.replace(/\/+$/, '').endsWith('/admin')
}

function App() {
  const scope = useRef<HTMLDivElement>(null)
  const [adminView, setAdminView] = useState(isAdminPath)
  const [requests, setRequests] = useState('')
  const [bookingRevision, setBookingRevision] = useState(0)

  useEffect(() => {
    const sync = () => setAdminView(isAdminPath())
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  function openDesk() {
    window.history.pushState({}, '', '/admin')
    setAdminView(true)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  function exitDesk() {
    window.history.pushState({}, '', '/')
    setAdminView(false)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  useLayoutEffect(() => {
    if (adminView) return
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const reveal = gsap.timeline({ defaults: { ease: 'power2.out' } })
      reveal.from('.brand-flame', { y: 5, opacity: 0, duration: .45 })
        .from('.brand-lettering', { clipPath: 'inset(0 100% 0 0)', duration: .58 }, .06)
        .from('.hero-type h1 > span, .hero-intro, .hero-type .primary-cta', { y: 15, opacity: 0, duration: .65, stagger: .075 }, .13)
      gsap.utils.toArray<HTMLElement>('.reveal').forEach(element => {
        gsap.from(element, { y: 18, opacity: .35, duration: .65, ease: 'power2.out', scrollTrigger: { trigger: element, start: 'top 95%', once: true } })
      })
      gsap.utils.toArray<HTMLElement>('.image-mask').forEach(element => {
        gsap.from(element, { clipPath: 'inset(0 0 10% 0)', duration: .9, scrollTrigger: { trigger: element, start: 'top 90%', once: true } })
      })
      gsap.utils.toArray<HTMLElement>('.parallax-image').forEach(image => {
        gsap.fromTo(image, { yPercent: -3 }, { yPercent: 3, ease: 'none', scrollTrigger: { trigger: image.parentElement, scrub: true, start: 'top bottom', end: 'bottom top' } })
      })
    }, scope)
    media.add('(min-width: 901px) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      const lenis = new Lenis({ duration: .85, anchors: true, syncTouch: false, prevent: node => node.tagName === 'DIALOG' || node.classList.contains('dish-rail') })
      lenis.on('scroll', ScrollTrigger.update)
      const tick = (time: number) => lenis.raf(time * 1000)
      gsap.ticker.add(tick)
      return () => { gsap.ticker.remove(tick); lenis.destroy() }
    })
    return () => media.revert()
  }, [adminView])

  useEffect(() => {
    if (adminView) return
    const refresh = () => ScrollTrigger.refresh()
    const resize = new ResizeObserver(refresh)
    if (scope.current) resize.observe(scope.current)
    document.fonts.ready.then(refresh)
    return () => resize.disconnect()
  }, [adminView])

  function selectTasting() {
    setRequests(value => value.includes('hearth tasting menu') ? value : [value, 'Interested in the Chef Hearth Tasting menu.'].filter(Boolean).join('\n'))
    setBookingRevision(value => value + 1)
  }

  if (adminView) {
    return <MaitreDesk onExit={exitDesk} />
  }

  return <div ref={scope}>
    <a className="skip-link" href="#main">Skip to content</a>
    <main id="main">
      <Hero />
      <Philosophy />
      <Creations />
      <Menu onTasting={selectTasting} />
      <Space />
      <Experience />
      <Reservations revision={bookingRevision} requests={requests} setRequests={setRequests} onOpenDesk={openDesk} />
    </main>
    <Footer onOpenDesk={openDesk} />
  </div>
}

createRoot(document.getElementById('root')!).render(<App />)

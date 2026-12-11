import { useEffect, useRef, useState } from 'react'
import { chapters, dishes, gallery, inr, menuItems } from './content'
import { Chevron, Picture, useReducedMotion } from './Design'

export function Philosophy() {
  return <section id="philosophy" className="paper philosophy section-pad page-inset" aria-labelledby="philosophy-title">
    <div className="philosophy-copy">
      <h2 id="philosophy-title" className="display reveal">Born from<br />the <em>flame.</em></h2>
      <div className="prose reveal"><p>Long before there was a recipe, there was a fire. In Indian kitchens, its language is passed from hand to hand.</p>
      <p>At AAG, we work with hand-built clay ovens, slow-burning white oak embers, and stone-ground spices. A focused seasonal menu gives every technique space to breathe.</p></div>
    </div>
    <figure className="philosophy-image"><div className="image-mask"><Picture file="spice-work" alt="A cook working with whole spices by hand" className="parallax-image" /></div><figcaption>Whole spices, ground by hand before service.</figcaption></figure>
  </section>
}

export function Creations() {
  const rail = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [listed, setListed] = useState(false)
  const reduced = useReducedMotion()
  function move(index: number) {
    const item = rail.current?.children[index] as HTMLElement | undefined
    if (rail.current && item) {
      rail.current.scrollTo({ left: item.offsetLeft - (rail.current.firstElementChild as HTMLElement).offsetLeft, behavior: reduced ? 'instant' : 'smooth' })
    }
  }
  function update() {
    if (!rail.current || listed) return
    const track = rail.current
    const left = track.scrollLeft + (track.firstElementChild as HTMLElement).offsetLeft
    const nearest = [...track.children].reduce((best, child, i, children) =>
      Math.abs((child as HTMLElement).offsetLeft - left) < Math.abs((children[best] as HTMLElement).offsetLeft - left) ? i : best, 0)
    setActive(nearest)
  }
  return <section id="creations" className="creations section-pad" aria-labelledby="creations-title">
    <div className="section-head page-inset">
      <div><h2 id="creations-title" className="display reveal">Signature <em>creations.</em></h2></div>
      <div className="round-controls" hidden={listed}>
        <button className="round" disabled={active === 0} aria-label="Previous dish" onClick={() => move(active - 1)}><Chevron direction="left" /></button>
        <button className="round" disabled={active === dishes.length - 1} aria-label="Next dish" onClick={() => move(active + 1)}><Chevron /></button>
      </div>
    </div>
    <div ref={rail} className={'dish-rail' + (listed ? ' dish-list' : '')} tabIndex={listed ? undefined : 0} role="region" aria-label="Signature dishes" onScroll={update} onKeyDown={event => {
      if (!listed && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
        event.preventDefault()
        move(Math.max(0, Math.min(dishes.length - 1, active + (event.key === 'ArrowRight' ? 1 : -1))))
      }
    }}>
      {dishes.map(dish => <article className="dish-slide" key={dish.image}>
        <div className="dish-photo"><Picture file={dish.image} alt={dish.alt} /></div>
        <div className="dish-caption"><p className="small-label">{dish.accent}</p><h3>{dish.name}</h3><p className="dish-desc">{dish.description}</p></div>
      </article>)}
    </div>
    <div className="rail-foot page-inset"><span className="dish-position" aria-live="polite">{listed ? 'All five creations' : (active + 1) + ' / ' + dishes.length}</span><button className="text-button" aria-pressed={listed} onClick={() => { setListed(!listed); setActive(0); if (rail.current) rail.current.scrollLeft = 0 }}>{listed ? 'View as carousel' : 'View as list'}</button></div>
  </section>
}

const filters = ['All dishes', 'Vegetarian', 'Non-vegetarian', 'Pairings'] as const
export function Menu({ onTasting }: { onTasting: () => void }) {
  const [filter, setFilter] = useState<typeof filters[number]>('All dishes')
  const visible = menuItems.filter(dish => {
    if (filter === 'All dishes') return true
    if (filter === 'Pairings') return Boolean(dish.pairing)
    if (filter === 'Vegetarian') return dish.vegetarian && !dish.pairing
    return !dish.vegetarian && !dish.pairing
  })
  return <section className="paper menu-section section-pad page-inset" id="menu" aria-labelledby="menu-title">
    <div className="menu-lead"><h2 id="menu-title" className="display reveal">Seasonal <em>menu.</em></h2><p className="prose">From the first ember to the final fragrant spoonful, cooked to order over coal and clay.</p></div>
    <div className="menu-pages">
      <div className="filter-row" role="group" aria-label="Filter menu by dietary preference">{filters.map(value => <button key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>{value}</button>)}</div>
      <p className="sr-only" role="status">{visible.length} dishes shown</p>
      {(['Small plates', 'From the tandoor', 'In the pot', 'Sweet finish & pairings'] as const).map(group => {
        const entries = visible.filter(dish => dish.course === group)
        return entries.length > 0 && <div className="menu-group" key={group}><h3 className="small-label">{group}</h3>{entries.map(dish =>
          <article className="menu-item" key={dish.id}><div className="menu-item-head"><h4>{dish.name}</h4><span>{inr(dish.price)}</span></div><p>{dish.description}</p></article>)}</div>
      })}
      <details className="tasting"><summary><span>The hearth tasting menu</span><span className="expand-sign" aria-hidden="true" /></summary><div className="tasting-body"><p>Five courses served directly from the charcoal counter and earthen hearth. Designed for the entire table.</p>
        <dl><div><dt>Vegetarian tasting</dt><dd>{inr(2600)} per guest</dd></div><div><dt>Chef hearth tasting</dt><dd>{inr(3400)} per guest</dd></div><div><dt>Botanical & cellar pairing</dt><dd>{inr(1450)} per guest</dd></div></dl>
        <ol><li>Charred lotus stem, tamarind & toasted cumin</li><li>Smoked tellicherry pepper rasam with scallop or wild mushroom</li><li>Tandoori paneer or charcoal-smoked chicken tikka with khameeri bread</li><li>Overnight black dal with gucchi pulao or saffron lamb biryani</li><li>Rose and green pistachio kulfi</li></ol>
        <a href="#reservations" className="text-button" onClick={onTasting}>Reserve the tasting menu</a></div></details>
    </div>
  </section>
}

export function Space() {
  const [active, setActive] = useState(0)
  return <section id="space" className="space-section section-pad" aria-labelledby="space-title">
    <div className="space-heading page-inset"><h2 className="display reveal" id="space-title">Designed for the <em>senses.</em></h2></div>
    <div className="gallery-frame" role="region" aria-label="Dining room gallery" tabIndex={0} onKeyDown={event => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault()
        setActive((active + (event.key === 'ArrowRight' ? 1 : 2)) % gallery.length)
      }
    }}>
      <Picture key={gallery[active].image} file={gallery[active].image} alt={gallery[active].alt} className="gallery-image" />
    </div>
    <div className="gallery-info page-inset"><div className="gallery-tabs" role="group" aria-label="Choose a space">{gallery.map((item, i) => <button aria-pressed={active === i} onClick={() => setActive(i)} key={item.image}>{item.title}</button>)}</div>
      <div className="round-controls"><button className="round" aria-label="Previous space" onClick={() => setActive((active + gallery.length - 1) % gallery.length)}><Chevron direction="left" /></button><button className="round" aria-label="Next space" onClick={() => setActive((active + 1) % gallery.length)}><Chevron /></button></div>
    </div>
  </section>
}

export function Experience() {
  const [active, setActive] = useState(0)
  const steps = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.step)) })
    }, { rootMargin: '-28% 0px -38% 0px' })
    if (steps.current) [...steps.current.children].forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [])
  return <section className="experience paper section-pad page-inset" id="experience" aria-labelledby="experience-title">
    <h2 className="display reveal" id="experience-title">From hand to <em>hearth.</em></h2>
    <div className="journey-layout"><div className="journey-sticky" aria-hidden="true">{chapters.map((chapter, i) => <Picture key={chapter.image} file={chapter.image} alt="" className={active === i ? 'visible-step' : ''} />)}</div>
      <div ref={steps} className="journey-steps">{chapters.map((chapter, i) => <article data-step={i} key={chapter.title}><div className="mobile-step-image"><Picture file={chapter.image} alt={chapter.alt} /></div><p className="small-label">{chapter.label}</p><h3>{chapter.title}</h3><p className="prose">{chapter.text}</p></article>)}</div>
    </div>
  </section>
}

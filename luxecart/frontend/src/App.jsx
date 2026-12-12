import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Heart,
  Menu,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  UserRound,
  X
} from 'lucide-react'

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
const categories = ['All', 'Clothing', 'Bags', 'Accessories']
const money = cents => '$' + (cents / 100).toFixed(2)

const imgUrl = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=85`

const CATALOG_FALLBACK = [
  {
    id: 1,
    slug: 'everyday-tote',
    name: 'The Everyday Tote',
    category: 'Bags',
    description: 'A quietly capable carryall in heavyweight organic cotton.',
    price_cents: 6800,
    image_url: imgUrl('photo-1590874103328-eac38a683ce7'),
    color: 'Olive',
    featured: true
  },
  {
    id: 2,
    slug: 'studio-sweater',
    name: 'Studio Knit',
    category: 'Clothing',
    description: 'A relaxed merino blend, made for in-between hours.',
    price_cents: 14800,
    image_url: imgUrl('photo-1576566588028-4147f3842f27'),
    color: 'Oatmeal',
    featured: true
  },
  {
    id: 3,
    slug: 'arc-sunglasses',
    name: 'Arc Sunglasses',
    category: 'Accessories',
    description: 'Sculptural acetate frames with soft smoke lenses.',
    price_cents: 9200,
    image_url: imgUrl('photo-1511499767150-a48a237f0083'),
    color: 'Tortoise',
    featured: true
  },
  {
    id: 4,
    slug: 'weekend-shirt',
    name: 'Weekend Shirt',
    category: 'Clothing',
    description: 'An easy linen-cotton layer with a naturally lived-in feel.',
    price_cents: 11200,
    image_url: imgUrl('photo-1598033129183-c4f50c736f10'),
    color: 'Stone',
    featured: false
  },
  {
    id: 5,
    slug: 'form-crossbody',
    name: 'Form Crossbody',
    category: 'Bags',
    description: 'A compact, hands-free silhouette with considered storage.',
    price_cents: 12600,
    image_url: imgUrl('photo-1548036328-c9fa89d128fa'),
    color: 'Chestnut',
    featured: false
  },
  {
    id: 6,
    slug: 'daily-cuff',
    name: 'Daily Cuff',
    category: 'Accessories',
    description: 'A polished brass cuff with a soft brushed finish.',
    price_cents: 7400,
    image_url: imgUrl('photo-1611652022419-a9419f74343d'),
    color: 'Brushed brass',
    featured: false
  },
  {
    id: 7,
    slug: 'canvas-cap',
    name: 'Field Cap',
    category: 'Accessories',
    description: 'A six-panel cap in washed cotton canvas.',
    price_cents: 4800,
    image_url: imgUrl('photo-1588850561407-ed78c282e89b'),
    color: 'Ecru',
    featured: false
  },
  {
    id: 8,
    slug: 'relaxed-trouser',
    name: 'Relaxed Trouser',
    category: 'Clothing',
    description: 'An easy drape and a clean line, cut for everyday wear.',
    price_cents: 13800,
    image_url: imgUrl('photo-1473966968600-fa801b869a1a'),
    color: 'Espresso',
    featured: false
  }
]

function readStoredJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function App() {
  const [products, setProducts] = useState(CATALOG_FALLBACK)
  const [apiConnected, setApiConnected] = useState(false)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState('featured')
  const [cart, setCart] = useState(() => readStoredJson('luxecart_bag', {}))
  const [saved, setSaved] = useState(() => readStoredJson('luxecart_saved', []))
  const [drawer, setDrawer] = useState('')
  const [user, setUser] = useState(() => readStoredJson('luxecart_local_user', null))
  const [orders, setOrders] = useState(() => readStoredJson('luxecart_local_orders', []))
  const [notice, setNotice] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [authMode, setAuthMode] = useState('login')
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    fetch(API + '/api/products')
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(list => {
        if (Array.isArray(list) && list.length) {
          setProducts(list)
          setApiConnected(true)
        }
      })
      .catch(() => setApiConnected(false))
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem('luxecart_bag', JSON.stringify(cart))
    } catch {}
  }, [cart])

  useEffect(() => {
    try {
      localStorage.setItem('luxecart_saved', JSON.stringify(saved))
    } catch {}
  }, [saved])

  useEffect(() => {
    const token = localStorage.getItem('luxecart_token')
    if (token && apiConnected) {
      fetch(API + '/api/auth/me', { headers: { Authorization: 'Bearer ' + token } })
        .then(r => (r.ok ? r.json() : null))
        .then(me => {
          if (me) setUser(me)
        })
        .catch(() => {})
    }
  }, [apiConnected])

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Escape') {
        setDrawer('')
        setMenuOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const visible = useMemo(() => {
    let list = products.filter(
      p =>
        (category === 'All' || p.category === category) &&
        (p.name + ' ' + p.description + ' ' + p.color).toLowerCase().includes(query.toLowerCase())
    )
    if (sort === 'low') list = [...list].sort((a, b) => a.price_cents - b.price_cents)
    if (sort === 'high') list = [...list].sort((a, b) => b.price_cents - a.price_cents)
    return list
  }, [products, category, query, sort])

  const count = Object.values(cart).reduce((a, b) => a + b, 0)
  const bagItems = Object.entries(cart)
    .map(([id, qty]) => ({ product: products.find(p => p.id === Number(id)), qty }))
    .filter(x => x.product)
  const subtotal = bagItems.reduce((sum, x) => sum + x.product.price_cents * x.qty, 0)

  function flashNotice(message) {
    setNotice(message)
    window.clearTimeout(flashNotice.timer)
    flashNotice.timer = window.setTimeout(() => setNotice(''), 2600)
  }

  function add(product) {
    setCart(prev => ({ ...prev, [product.id]: (prev[product.id] || 0) + 1 }))
    flashNotice(product.name + ' added to your bag')
  }

  function quantity(id, amount) {
    setCart(prev => {
      const next = { ...prev }
      next[id] = (next[id] || 0) + amount
      if (next[id] <= 0) delete next[id]
      return next
    })
  }

  function toggleSaved(id) {
    setSaved(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))
  }

  async function openOrders() {
    if (!user) {
      setAuthMode('login')
      setDrawer('account')
      return
    }
    const token = localStorage.getItem('luxecart_token')
    if (apiConnected && token) {
      try {
        const r = await fetch(API + '/api/orders', { headers: { Authorization: 'Bearer ' + token } })
        if (r.ok) {
          setOrders(await r.json())
          setDrawer('orders')
          return
        }
      } catch {}
    }
    setOrders(readStoredJson('luxecart_local_orders', []))
    setDrawer('orders')
  }

  async function submitAuth(e) {
    e.preventDefault()
    setAuthError('')
    const data = new FormData(e.currentTarget)
    const email = String(data.get('email') || '').trim().toLowerCase()
    const password = String(data.get('password') || '')
    const name = String(data.get('name') || '').trim() || email.split('@')[0]

    if (apiConnected) {
      try {
        const payload = authMode === 'register' ? { email, password, name } : { email, password }
        const r = await fetch(API + '/api/auth/' + (authMode === 'register' ? 'register' : 'login'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
        const body = await r.json()
        if (!r.ok) throw new Error(body.detail || 'Could not sign in')
        localStorage.setItem('luxecart_token', body.access_token)
        const me = await fetch(API + '/api/auth/me', { headers: { Authorization: 'Bearer ' + body.access_token } })
        setUser(await me.json())
        setDrawer('')
        flashNotice(authMode === 'register' ? 'Welcome to LuxeCart' : 'Signed in successfully')
        return
      } catch (err) {
        setAuthError(err.message)
        return
      }
    }

    const localProfile = { name, email }
    localStorage.setItem('luxecart_local_user', JSON.stringify(localProfile))
    setUser(localProfile)
    setDrawer('')
    flashNotice(authMode === 'register' ? 'Account created for ' + name : 'Welcome back, ' + name)
  }

  async function checkout() {
    if (!user) {
      setAuthMode('login')
      setDrawer('account')
      return
    }
    const token = localStorage.getItem('luxecart_token')
    if (apiConnected && token) {
      try {
        const r = await fetch(API + '/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
          body: JSON.stringify({ items: bagItems.map(x => ({ product_id: x.product.id, quantity: x.qty })) })
        })
        const data = await r.json()
        if (!r.ok) throw new Error(data.detail || 'Could not create order')
        setCart({})
        setDrawer('')
        flashNotice('Order #' + data.id + ' confirmed')
        return
      } catch (e) {
        flashNotice(e.message)
        return
      }
    }

    const orderRef = 'LC-' + Math.random().toString(36).slice(2, 6).toUpperCase()
    const newOrder = {
      id: orderRef,
      created_at: new Date().toISOString(),
      status: 'Confirmed',
      total_cents: subtotal,
      items: bagItems.map(x => ({
        product_id: x.product.id,
        product_name: x.product.name,
        quantity: x.qty
      }))
    }
    const nextOrders = [newOrder, ...readStoredJson('luxecart_local_orders', [])]
    localStorage.setItem('luxecart_local_orders', JSON.stringify(nextOrders))
    setOrders(nextOrders)
    setCart({})
    setDrawer('orders')
    flashNotice('Order ' + orderRef + ' confirmed')
  }

  function signOut() {
    localStorage.removeItem('luxecart_token')
    localStorage.removeItem('luxecart_local_user')
    setUser(null)
    setDrawer('')
    flashNotice('You have signed out')
  }

  return (
    <>
      <div className="announcement">
        COMPLIMENTARY SHIPPING ON ORDERS OVER $150 <span aria-hidden="true">·</span> THOUGHTFULLY MADE, ALWAYS
      </div>
      <header className="header">
        <button
          type="button"
          className="icon-btn mobile-menu"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
        <a className="wordmark" href="#top">
          LUXE<span>CART</span>
          <sup>®</sup>
        </a>
        <nav className={menuOpen ? 'nav nav-open' : 'nav'} aria-label="Primary navigation">
          <a href="#shop" onClick={() => setMenuOpen(false)}>Shop</a>
          <a href="#story" onClick={() => setMenuOpen(false)}>Our story</a>
          <a href="#newsletter" onClick={() => setMenuOpen(false)}>Journal</a>
        </nav>
        <div className="header-actions">
          <button type="button" className="icon-btn account-button" aria-label="Account" onClick={() => setDrawer('account')}>
            <UserRound />
          </button>
          <button type="button" className="icon-btn" aria-label="View orders" onClick={openOrders}>
            <span className="order-word">Orders</span>
          </button>
          <button
            type="button"
            className="icon-btn bag-button"
            aria-label={'Shopping bag, ' + count + ' items'}
            onClick={() => setDrawer('bag')}
          >
            <ShoppingBag />
            <span>Bag ({count})</span>
          </button>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-photo">
            <img
              src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1800&q=90"
              alt="Friends browsing a thoughtfully curated wardrobe"
            />
            <div className="hero-overlay" />
          </div>
          <div className="hero-copy">
            <h1>
              Less, but<br />
              <em>better.</em>
            </h1>
            <p>Considered essentials for a wardrobe that moves with you, made in small batches to be worn and kept.</p>
            <a className="button dark-button" href="#shop">
              Shop the collection <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
          <a className="hero-scroll" href="#shop">
            <ArrowDown size={14} aria-hidden="true" /> SCROLL TO DISCOVER
          </a>
        </section>

        <section className="trust-strip" aria-label="Brand commitments">
          <span>MADE WITH INTENTION</span>
          <span>SMALL-BATCH PRODUCTION</span>
          <span>FREE SHIPPING OVER $150</span>
          <span>EASY 30-DAY RETURNS</span>
        </section>

        <section className="shop section-wrap" id="shop">
          <div className="section-head">
            <h2>
              Pieces for <em>real life.</em>
            </h2>
            <p>Wear-everywhere shapes, honest organic textiles, and considered finishing details built for daily rotation.</p>
          </div>
          <div className="shop-toolbar">
            <div className="filters" role="group" aria-label="Filter collection by category">
              {categories.map(c => (
                <button
                  type="button"
                  key={c}
                  className={category === c ? 'filter active' : 'filter'}
                  onClick={() => setCategory(c)}
                >
                  {c}
                </button>
              ))}
            </div>
            <div className="toolbar-right">
              <label className="search">
                <Search size={16} aria-hidden="true" />
                <input
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search pieces"
                  aria-label="Search products"
                />
              </label>
              <label className="sort-label">
                <SlidersHorizontal size={15} aria-hidden="true" />
                <select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort products">
                  <option value="featured">Featured</option>
                  <option value="low">Price: low to high</option>
                  <option value="high">Price: high to low</option>
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </label>
            </div>
          </div>

          <div className="product-grid">
            {visible.map(p => (
              <article className="product" key={p.id}>
                <div className="product-image">
                  <img src={p.image_url} alt={p.name} loading="lazy" />
                  <button
                    type="button"
                    className={saved.includes(p.id) ? 'heart saved' : 'heart'}
                    aria-label={saved.includes(p.id) ? 'Remove from saved items' : 'Save item'}
                    onClick={() => toggleSaved(p.id)}
                  >
                    <Heart size={17} fill={saved.includes(p.id) ? 'currentColor' : 'none'} />
                  </button>
                  {p.featured && <span className="badge">LUXE PICK</span>}
                  <button type="button" className="quick-add" onClick={() => add(p)}>
                    Quick add <Plus size={14} aria-hidden="true" />
                  </button>
                </div>
                <div className="product-info">
                  <div>
                    <h3>{p.name}</h3>
                    <p>
                      {p.color} <span aria-hidden="true">·</span> {p.category}
                    </p>
                  </div>
                  <strong>{money(p.price_cents)}</strong>
                </div>
              </article>
            ))}
          </div>

          {visible.length === 0 && (
            <div className="empty">No pieces found. Try clearing your search filter or choosing another category.</div>
          )}
          <div className="shop-count">
            SHOWING {visible.length} OF {products.length} PIECES
          </div>
        </section>

        <section className="story" id="story">
          <div className="story-image">
            <img
              src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=85"
              alt="Neutral wardrobe pieces arranged with care"
              loading="lazy"
            />
          </div>
          <div className="story-copy">
            <h2>
              Buy less.<br />
              <em>Wear more.</em>
            </h2>
            <p>
              Getting dressed should feel effortless. Every garment and carryall in our collection focuses on balanced proportion, durable natural yarns, and quiet utility.
            </p>
            <a className="under-link" href="#shop">
              Discover our point of view <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <span className="story-mark">L / C</span>
          </div>
        </section>

        <section className="newsletter" id="newsletter">
          <h2>
            Good things, <em>occasionally.</em>
          </h2>
          <p>Seasonal capsule releases, material notes, and archival previews sent once a month.</p>
          <form
            onSubmit={e => {
              e.preventDefault()
              flashNotice('You’re subscribed to LuxeCart notes.')
              e.currentTarget.reset()
            }}
          >
            <input type="email" required placeholder="Your email address" aria-label="Email address" />
            <button type="submit" aria-label="Subscribe">
              <ArrowRight size={18} />
            </button>
          </form>
          <small>Private distribution only. Unsubscribe at any time.</small>
        </section>
      </main>

      <footer className="footer" id="footer">
        <div className="footer-top">
          <div>
            <a className="wordmark" href="#top">
              LUXE<span>CART</span>
              <sup>®</sup>
            </a>
            <p>
              Considered essentials.<br />
              A calmer way to dress.
            </p>
          </div>
          <div className="footer-links">
            <div>
              <b>EXPLORE</b>
              <a href="#shop">Shop all</a>
              <a href="#shop" onClick={() => setCategory('Clothing')}>Clothing</a>
              <a href="#story">Our story</a>
            </div>
            <div>
              <b>CLIENT CARE</b>
              <a href="#shop" onClick={() => setDrawer('bag')}>Your bag</a>
              <a href="#footer" onClick={e => { e.preventDefault(); openOrders() }}>Order history</a>
              <a href="mailto:concierge@luxecartatelier.com">Contact atelier</a>
            </div>
            <div>
              <b>FOLLOW ALONG</b>
              <a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram ↗</a>
              <a href="https://pinterest.com" target="_blank" rel="noreferrer">Pinterest ↗</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 LUXECART ATELIER</span>
          <span>CONSCIOUS WARDROBE ESSENTIALS · WORLDWIDE SHIPPING</span>
          <a href="#top">BACK TO TOP ↑</a>
        </div>
      </footer>

      {notice && (
        <div className="toast" role="status">
          <Check size={16} aria-hidden="true" />
          <span>{notice}</span>
          <button type="button" aria-label="Dismiss notification" onClick={() => setNotice('')}>
            <X size={14} />
          </button>
        </div>
      )}

      {drawer && (
        <div className="scrim" onClick={() => setDrawer('')}>
          <aside
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-label={drawer === 'bag' ? 'Shopping bag' : drawer === 'orders' ? 'Order history' : 'Account'}
            onClick={e => e.stopPropagation()}
          >
            <div className="drawer-head">
              <h2>
                {drawer === 'bag'
                  ? 'Your bag'
                  : drawer === 'orders'
                    ? 'Order history'
                    : user
                      ? 'Your account'
                      : authMode === 'register'
                        ? 'Create account'
                        : 'Sign in'}
              </h2>
              <button type="button" className="icon-btn" aria-label="Close panel" onClick={() => setDrawer('')}>
                <X />
              </button>
            </div>

            {drawer === 'bag' && (
              <>
                {bagItems.length ? (
                  <>
                    <div className="bag-lines">
                      {bagItems.map(({ product: p, qty }) => (
                        <article className="bag-line" key={p.id}>
                          <img src={p.image_url} alt={p.name} />
                          <div className="bag-line-info">
                            <h3>{p.name}</h3>
                            <small>{p.color}</small>
                            <div className="qty">
                              <button type="button" aria-label="Decrease quantity" onClick={() => quantity(p.id, -1)}>
                                <Minus size={12} />
                              </button>
                              <span>{qty}</span>
                              <button type="button" aria-label="Increase quantity" onClick={() => quantity(p.id, 1)}>
                                <Plus size={12} />
                              </button>
                            </div>
                          </div>
                          <strong>{money(p.price_cents * qty)}</strong>
                          <button
                            type="button"
                            className="remove"
                            onClick={() =>
                              setCart(prev => {
                                const next = { ...prev }
                                delete next[p.id]
                                return next
                              })
                            }
                          >
                            Remove
                          </button>
                        </article>
                      ))}
                    </div>
                    <div className="bag-summary">
                      <p>
                        <span>Subtotal</span>
                        <strong>{money(subtotal)}</strong>
                      </p>
                      <small>
                        {subtotal >= 15000
                          ? 'Complimentary express shipping unlocked.'
                          : 'Add ' + money(15000 - subtotal) + ' more for complimentary shipping.'}
                      </small>
                      <button type="button" className="button dark-button checkout" onClick={checkout}>
                        Place order <ArrowRight size={16} aria-hidden="true" />
                      </button>
                      <span className="checkout-note">Free 30-day returns &amp; exchanges on every piece.</span>
                    </div>
                  </>
                ) : (
                  <div className="empty-bag">
                    <ShoppingBag aria-hidden="true" />
                    <h3>Your bag is currently empty.</h3>
                    <p>Explore the permanent collection to add essentials to your edit.</p>
                    <button
                      type="button"
                      className="button dark-button"
                      onClick={() => {
                        setDrawer('')
                        document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })
                      }}
                    >
                      Explore the collection <ArrowRight size={15} aria-hidden="true" />
                    </button>
                  </div>
                )}
              </>
            )}

            {drawer === 'account' &&
              (user ? (
                <div className="account-content">
                  <div className="user-badge">
                    <UserRound aria-hidden="true" />
                    <span>
                      <b>{user.name}</b>
                      <small>{user.email}</small>
                    </span>
                  </div>
                  <button type="button" className="button dark-button checkout" onClick={openOrders}>
                    View order history <ArrowRight size={16} aria-hidden="true" />
                  </button>
                  <button type="button" className="plain-button" onClick={signOut}>
                    Sign out
                  </button>
                </div>
              ) : (
                <form className="auth-form" onSubmit={submitAuth}>
                  {authMode === 'register' && (
                    <label>
                      Your name
                      <input name="name" minLength={2} required placeholder="Alex Morgan" />
                    </label>
                  )}
                  <label>
                    Email address
                    <input name="email" type="email" required placeholder="member@luxecartatelier.com" />
                  </label>
                  <label>
                    Password
                    <input name="password" type="password" minLength={8} required placeholder="At least 8 characters" />
                  </label>
                  <button type="submit" className="button dark-button checkout">
                    {authMode === 'register' ? 'Create your account' : 'Sign in'} <ArrowRight size={16} aria-hidden="true" />
                  </button>
                  {authError && <p className="auth-error">{authError}</p>}
                  <p className="auth-switch">
                    {authMode === 'register' ? 'Already have an account?' : 'New to LuxeCart?'}{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode(authMode === 'register' ? 'login' : 'register')
                        setAuthError('')
                      }}
                    >
                      {authMode === 'register' ? 'Sign in' : 'Create an account'}
                    </button>
                  </p>
                  <small>Sign in to save your wardrobe edit and view order receipts.</small>
                </form>
              ))}

            {drawer === 'orders' && (
              <div className="order-list">
                {orders.length ? (
                  orders.map(o => (
                    <article key={o.id}>
                      <div>
                        <b>Order {String(o.id).startsWith('LC-') ? o.id : '#' + o.id}</b>
                        <small>
                          {new Date(o.created_at).toLocaleDateString()} · {o.status}
                        </small>
                        {o.items.map(i => (
                          <p key={i.product_id}>
                            {i.product_name} × {i.quantity}
                          </p>
                        ))}
                      </div>
                      <strong>{money(o.total_cents)}</strong>
                    </article>
                  ))
                ) : (
                  <div className="empty-bag">
                    <h3>No orders yet</h3>
                    <p>Your confirmed orders will appear here.</p>
                    <button type="button" className="plain-button" onClick={() => setDrawer('bag')}>
                      <ArrowLeft size={14} aria-hidden="true" /> Back to bag
                    </button>
                  </div>
                )}
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  )
}

export default App

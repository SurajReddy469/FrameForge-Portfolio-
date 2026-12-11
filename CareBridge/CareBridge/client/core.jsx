import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  HeartPulse,
  Brain,
  Bone,
  Baby,
  Sparkles,
  Flower2,
  Smile,
  Eye,
  Ear,
  Stethoscope,
  Sun,
  Moon,
  Menu,
  X,
  CalendarDays,
  LogIn,
  MapPin,
  Phone,
  ChevronDown,
  CheckCircle2,
  Info,
  Hospital,
  UserRound,
  LoaderCircle,
} from 'lucide-react';
export const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'X-CareBridge-Request': '1' },
  timeout: 15000,
});
export const msg = (e) =>
  e.response?.data?.message || 'CareBridge could not connect. Please try again.';
export const money = (n) => '₹' + Number(n).toLocaleString('en-IN');
export const dateText = (s, opts = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', ...opts }).format(new Date(s));
export const timeText = (s) => dateText(s, { hour: 'numeric', minute: '2-digit', hour12: true });
export const dateKey = (s) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(s));
const icons = { HeartPulse, Brain, Bone, Baby, Sparkles, Flower2, Smile, Eye, Ear, Stethoscope };
export function DeptIcon({ name, size = 25 }) {
  const Icon = icons[name] || Stethoscope;
  return <Icon size={size} strokeWidth={1.65} />;
}
export function Brand() {
  return (
    <Link className="brand" to="/" aria-label="CareBridge home">
      <span className="brand-mark">
        <svg viewBox="0 0 44 44" aria-hidden="true">
          <path
            d="M18 3h8c2 0 3 1 3 3v9h9c2 0 3 1 3 3v8c0 2-1 3-3 3h-9v9c0 2-1 3-3 3h-8c-2 0-3-1-3-3v-9H6c-2 0-3-1-3-3v-8c0-2 1-3 3-3h9V6c0-2 1-3 3-3z"
            fill="currentColor"
          />
          <path
            d="M8 23h7l4-6 5 12 4-7h8"
            fill="none"
            stroke="white"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span>
        Care<span className="brand-teal">Bridge</span>
      </span>
    </Link>
  );
}
const Context = createContext(null);
export const useApp = () => useContext(Context);
export function Provider({ children }) {
  const [user, setUser] = useState(null),
    [loading, setLoading] = useState(true),
    [demo, setDemo] = useState(false),
    [catalog, setCatalog] = useState(null),
    [error, setError] = useState(''),
    [toast, setToast] = useState(''),
    timer = useRef();
  const [dark, setDark] = useState(() => localStorage.getItem('cb-theme') === 'dark');
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('cb-theme', dark ? 'dark' : 'light');
  }, [dark]);
  const notify = useCallback((t) => {
    setToast(t);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(''), 4000);
  }, []);
  const reload = useCallback(async () => {
    const { data } = await api.get('/catalog');
    setCatalog(data);
    return data;
  }, []);
  const boot = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [{ data }] = await Promise.all([api.get('/session'), reload()]);
      setUser(data.user);
      setDemo(data.demo);
    } catch (e) {
      setError(msg(e));
    } finally {
      setLoading(false);
    }
  }, [reload]);
  useEffect(() => {
    boot();
    return () => clearTimeout(timer.current);
  }, [boot]);
  useEffect(() => {
    const handler = api.interceptors.response.use(
      (r) => r,
      (e) => {
        if (e.response?.status === 401 && !e.config.url.startsWith('/auth')) setUser(null);
        return Promise.reject(e);
      },
    );
    return () => api.interceptors.response.eject(handler);
  }, []);
  const logout = async () => {
    await api.post('/auth/logout');
    setUser(null);
    notify('You have signed out.');
  };
  return (
    <Context.Provider
      value={{
        user,
        setUser,
        demo,
        loading,
        catalog,
        error,
        boot,
        reload,
        notify,
        logout,
        dark,
        setDark,
      }}
    >
      {children}
      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={19} />
          {toast}
        </div>
      )}
    </Context.Provider>
  );
}
export function Header() {
  const { user, dark, setDark } = useApp(),
    [open, setOpen] = useState(false),
    loc = useLocation();
  useEffect(() => {
    setOpen(false);
    if (loc.hash && loc.pathname === '/')
      setTimeout(
        () => document.getElementById(loc.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }),
        80,
      );
    else window.scrollTo(0, 0);
  }, [loc.pathname, loc.hash, loc.search]);
  const links = [
    ['Home', '/'],
    ['About Us', '/#about'],
    ['Doctors', '/doctors'],
    ['Departments', '/departments'],
    ['Services', '/#services'],
    ['Contact', '/#contact'],
  ];
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="utility">
        <div className="wrap flex items-center justify-between">
          <span>
            <MapPin size={14} /> Bengaluru, India
          </span>
          <span>
            <span className="demo-top">Demonstration hospital</span>
            <i />
            <a href="tel:112">
              <Phone size={13} /> Emergency <b>112</b>
            </a>
          </span>
        </div>
      </div>
      <header className="site-header">
        <div className="wrap nav-inner">
          <Brand />
          <nav aria-label="Main navigation" className={open ? 'navlinks open' : 'navlinks'}>
            {links.map(([name, to]) => (
              <Link key={name} className={loc.pathname + loc.hash === to ? 'active' : ''} to={to}>
                {name}
              </Link>
            ))}
          </nav>
          <div className="nav-actions">
            <button
              className="icon-btn theme"
              aria-label={dark ? 'Use light theme' : 'Use dark theme'}
              onClick={() => setDark(!dark)}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <Link className="login-link" to={user ? '/dashboard' : '/login'}>
              <UserRound size={15} />
              {user ? 'Dashboard' : 'Login'}
            </Link>
            <Link className="btn nav-book" to="/book">
              <CalendarDays size={15} />
              Book Appointment
            </Link>
            <button
              className="icon-btn burger"
              aria-expanded={open}
              aria-label="Toggle navigation"
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
export function Footer() {
  return (
    <footer id="contact">
      <div className="wrap footer-grid">
        <div>
          <Brand />
          <p>Your Health, Our Priority</p>
          <p className="small">
            Bengaluru, Karnataka, India
            <br />
            care@carebridge.example · Demo contact
          </p>
        </div>
        <div>
          <h3>Explore</h3>
          <Link to="/doctors">Find a doctor</Link>
          <Link to="/departments">Departments</Link>
          <Link to="/#services">Hospital services</Link>
        </div>
        <div>
          <h3>Patient resources</h3>
          <Link to="/book">Book an appointment</Link>
          <Link to="/dashboard">Patient dashboard</Link>
          <Link to="/#faq">Frequently asked questions</Link>
        </div>
        <div>
          <h3>Emergency assistance</h3>
          <p>For a medical emergency in India, call the national emergency number.</p>
          <a className="emergency" href="tel:112">
            <Phone size={17} /> Call 112
          </a>
        </div>
      </div>
      <div className="wrap footer-end">
        CareBridge demonstration hospital. All clinicians and testimonials are fictional. Use
        fictional details only.
      </div>
    </footer>
  );
}
export function Skeleton() {
  return (
    <div className="skeletons" aria-label="Loading" role="status">
      <i />
      <i />
      <i />
    </div>
  );
}
export function Failure({ error, retry }) {
  return (
    <div className="callout" role="alert">
      <Info size={18} />
      <span>{error}</span>
      {retry && (
        <button className="text-btn" onClick={retry}>
          Try again
        </button>
      )}
    </div>
  );
}
export function Empty({ title = 'No results', children }) {
  return (
    <div className="empty">
      <Hospital size={30} />
      <h3>{title}</h3>
      <p>{children}</p>
    </div>
  );
}
export function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}
export function Busy({ busy, children }) {
  return (
    <>
      {busy && <LoaderCircle className="spin" size={15} />} {children}
    </>
  );
}
export function Modal({ title, children, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="modal"
    >
      <div className="modal-head">
        <h2>{title}</h2>
        <button className="icon-btn" aria-label="Close dialog" onClick={onClose}>
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function requireCatalog(Component) {
  return function Ready(props) {
    const { catalog, error, boot } = useApp();
    if (error)
      return (
        <main className="wrap page">
          <Failure error={error} retry={boot} />
        </main>
      );
    return catalog ? (
      <Component {...props} />
    ) : (
      <main className="wrap page">
        <Skeleton />
      </main>
    );
  };
}

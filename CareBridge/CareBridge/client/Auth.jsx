import React, { useState } from 'react';
import { Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { Eye, EyeOff, UserRound, Stethoscope, ShieldCheck, LockKeyhole } from 'lucide-react';
import { api, useApp, msg, Field, Failure, Busy, Skeleton } from './core';
export function safeReturn(v) {
  return typeof v === 'string' && /^\/(?![/\\])/.test(v) ? v : '/dashboard';
}
export default function Auth({ mode }) {
  const { user, setUser, demo, notify } = useApp(),
    navigate = useNavigate(),
    loc = useLocation(),
    next = safeReturn(new URLSearchParams(loc.search).get('next'));
  const [visible, setVisible] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [done, setDone] = useState(false);
  const change = mode === 'reset',
    forgot = mode === 'forgot',
    register = mode === 'register';
  if (user && !change && !forgot) return <Navigate to={next} replace />;
  async function submit(e, role) {
    e?.preventDefault();
    setError('');
    setBusy(true);
    try {
      const data = e ? Object.fromEntries(new FormData(e.currentTarget)) : { role };
      if (change) data.token = new URLSearchParams(loc.hash.slice(1)).get('token') || '';
      const r = await api.post('/auth/' + (role ? 'demo' : mode), data);
      if (forgot) {
        setDone(true);
        return;
      }
      if (change) {
        setUser(null);
        notify('Password updated. Sign in with your new password.');
        navigate('/login');
        return;
      }
      setUser(r.data);
      notify(register ? 'Your patient account is ready.' : 'Welcome, ' + r.data.name + '.');
      navigate(role && role !== 'patient' ? '/dashboard' : next, { replace: true });
    } catch (e) {
      setError(msg(e));
    } finally {
      setBusy(false);
    }
  }
  const title = register
    ? 'Create a patient account'
    : forgot
      ? 'Recover your account'
      : change
        ? 'Choose a new password'
        : 'Welcome back';
  return (
    <main id="main" className="auth-layout">
      <div className="auth-card">
        <div className="auth-symbol">
          <LockKeyhole size={25} />
        </div>
        <h1>{title}</h1>
        <p>
          {register
            ? 'Manage appointments with your own patient account.'
            : forgot
              ? 'Enter the email address linked to your account.'
              : change
                ? 'Use at least 10 characters for your new password.'
                : 'Sign in to manage your CareBridge appointments.'}
        </p>
        {error && <Failure error={error} />}
        {done ? (
          <div className="callout">
            If the account is eligible, a recovery link will be sent. The link is valid for 20
            minutes.
          </div>
        ) : (
          <form onSubmit={submit} className="form-stack">
            {register && (
              <Field label="Full name">
                <input name="name" required minLength={2} maxLength={90} autoComplete="name" />
              </Field>
            )}
            {!change && (
              <Field label="Email address">
                <input
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  required
                  maxLength={254}
                  autoComplete="email"
                />
              </Field>
            )}
            {!forgot && (
              <Field label={change ? 'New password' : 'Password'}>
                <div className="password">
                  <input
                    type={visible ? 'text' : 'password'}
                    name="password"
                    required
                    minLength={register || change ? 10 : 1}
                    maxLength={72}
                    autoComplete={register || change ? 'new-password' : 'current-password'}
                  />
                  <button
                    type="button"
                    aria-label={visible ? 'Hide password' : 'Show password'}
                    onClick={() => setVisible(!visible)}
                  >
                    {visible ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </Field>
            )}
            {mode === 'login' && (
              <Link className="text-link self-end" to="/forgot">
                Forgot password?
              </Link>
            )}
            <button className="btn" disabled={busy}>
              <Busy busy={busy}>
                {register
                  ? 'Create account'
                  : forgot
                    ? 'Send recovery link'
                    : change
                      ? 'Save new password'
                      : 'Sign in'}
              </Busy>
            </button>
          </form>
        )}
        <p className="auth-foot">
          {mode === 'login' ? (
            <>
              New to CareBridge?{' '}
              <Link to={'/register?next=' + encodeURIComponent(next)}>Create an account</Link>
            </>
          ) : (
            <Link to={'/login?next=' + encodeURIComponent(next)}>Back to sign in</Link>
          )}
        </p>
        {mode === 'login' && demo && (
          <div className="demo-box">
            <strong>Explore a demo account</strong>
            <p>Development only · Fictional records</p>
            <div>
              {[
                [UserRound, 'patient'],
                [Stethoscope, 'doctor'],
                [ShieldCheck, 'admin'],
              ].map(([Icon, r]) => (
                <button
                  className="btn secondary"
                  key={r}
                  disabled={busy}
                  onClick={() => submit(null, r)}
                >
                  <Icon size={15} />
                  {r}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
export function Protected({ children }) {
  const { user, loading, error, boot } = useApp(),
    loc = useLocation();
  if (loading)
    return (
      <main className="wrap page">
        <Skeleton />
      </main>
    );
  if (error)
    return (
      <main className="wrap page">
        <Failure error={error} retry={boot} />
      </main>
    );
  return user ? (
    children
  ) : (
    <Navigate to={'/login?next=' + encodeURIComponent(loc.pathname + loc.search)} replace />
  );
}

import { tr } from "./locale";
import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  ShoppingBasket,
  MapPin,
  Package,
  CalendarDays,
  Trash2,
  Pencil,
} from "lucide-react";
import { useShop } from "./state";
import { api, demo } from "./api";
import { Crumbs, Empty, Modal, ErrorLine } from "./ui";
import { AddressFields, addressFrom } from "./Checkout";
export function Auth({ kind = "login" }) {
  const s = useShop(),
    nav = useNavigate(),
    [params] = useSearchParams(),
    [err, setErr] = useState(""),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  const login = kind === "login",
    register = kind === "register",
    forgot = kind === "forgot",
    reset = kind === "reset";
  const next = params.get("next") || "/profile";
  const redirect =
    next.startsWith("/") && !next.startsWith("//") ? next : "/profile";
  const submit = async (data, mode = kind) => {
    setBusy(true);
    setErr("");
    setMessage("");
    try {
      if (mode === "login" || mode === "register") {
        const user = await s.signIn(mode, data);
        nav(
          user.role === "admin" && redirect === "/profile"
            ? "/admin"
            : redirect,
          { replace: true },
        );
      } else {
        if (mode === "forgot") sessionStorage.removeItem("fb-demo-mail");
        const r = await api("/auth/" + mode, "POST", {
          ...data,
          token: params.get("token"),
        });
        setMessage(r.message);
      }
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="auth-page">
      <section className="auth-card">
        <span className="auth-mark">
          <ShoppingBasket size={26} />
        </span>
        <h1>
          {login
            ? tr("Welcome back")
            : register
              ? tr("Create an account")
              : forgot
                ? tr("Forgot your password?")
                : tr("Choose a new password")}
        </h1>
        <p>
          {login
            ? tr("Sign in to your FreshBasket account.")
            : register
              ? "Save your favourites and get your groceries delivered."
              : forgot
                ? "Enter the email address on your account."
                : "Use at least eight characters for your new password."}
        </p>
        <form
          className="fields"
          onSubmit={(e) => {
            e.preventDefault();
            submit(Object.fromEntries(new FormData(e.currentTarget)));
          }}
        >
          {register && (
            <label>
              {tr("Your name")}
              <input
                required
                name="name"
                autoComplete="name"
                placeholder="Full name"
              />
            </label>
          )}
          {!reset && (
            <label>
              {tr("Email address")}
              <input
                type="email"
                required
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
              />
            </label>
          )}
          {!forgot && (
            <label>
              {tr("Password")}
              <input
                type="password"
                required
                name="password"
                minLength="8"
                maxLength="72"
                autoComplete={login ? "current-password" : "new-password"}
              />
            </label>
          )}
          {login && (
            <Link className="text-button right" to="/forgot">
              {tr("Forgot password?")}
            </Link>
          )}
          <ErrorLine text={err} />
          {message && <div className="notice">{message}</div>}
          {forgot &&
            message &&
            demo &&
            sessionStorage.getItem("fb-demo-mail") && (
              <Link
                className="text-button"
                to={"/reset?token=" + sessionStorage.getItem("fb-demo-mail")}
              >
                Open simulated reset email <ArrowRight size={15} />
              </Link>
            )}
          <button disabled={busy} className="btn full">
            {busy
              ? "Please wait…"
              : login
                ? tr("Sign in")
                : register
                  ? tr("Register")
                  : forgot
                    ? "Request reset link"
                    : "Reset password"}
            <ArrowRight size={16} />
          </button>
        </form>
        <p>
          {login
            ? "New to FreshBasket? "
            : register
              ? "Already have an account? "
              : ""}
          <Link
            className="text-button"
            to={
              (login ? "/register" : "/login") +
              "?next=" +
              encodeURIComponent(redirect)
            }
          >
            {login ? tr("Create an account") : tr("Sign in")}
          </Link>
        </p>
        {demo && login && (
          <div className="demo-access">
            <b>{tr("Explore a demo account")}</b>
            <small>{tr("Local preview · use sample details only.")}</small>
            <div>
              {["shopper", "admin"].map((v) => (
                <button
                  className="btn secondary"
                  key={v}
                  disabled={busy}
                  onClick={() =>
                    submit(
                      {
                        email: v + "@freshbasket.test",
                        password: "FreshBasketDemo1",
                      },
                      "login",
                    )
                  }
                >
                  {v === "admin" ? tr("Store manager") : tr("Shopper")}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
export function Profile() {
  const s = useShop(),
    nav = useNavigate(),
    [editing, setEditing] = useState(null),
    [err, setErr] = useState(""),
    [busy, setBusy] = useState(false);
  if (!s.user)
    return (
      <Empty
        title="Your FreshBasket account"
        to="/login"
        label={tr("Sign in")}
      />
    );
  async function run(fn) {
    setBusy(true);
    setErr("");
    try {
      await fn();
      await s.refresh();
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="container page narrow">
      <Crumbs current={tr("My profile")} />
      <div className="page-head">
        <h1>{tr("My profile")}</h1>
        <button
          className="text-button"
          onClick={async () => {
            await s.logout();
            nav("/");
          }}
        >
          {tr("Sign out")}
        </button>
      </div>
      <div className="panel fields">
        <h2>{tr("Account details")}</h2>
        <p>{s.user.email}</p>
        <form
          className="inline-form"
          onSubmit={(e) => {
            e.preventDefault();
            const d = Object.fromEntries(new FormData(e.currentTarget));
            run(async () => {
              await api("/me", "PATCH", d);
              s.toast("Profile updated");
            });
          }}
        >
          <label>
            {tr("Display name")}
            <input
              required
              name="name"
              minLength="2"
              defaultValue={s.user.name}
            />
          </label>
          <button disabled={busy} className="btn secondary">
            {tr("Save changes")}
          </button>
        </form>
        <div className="actions">
          <Link className="text-button" to="/orders">
            <Package size={16} />
            {tr("Order history")}
          </Link>
          <Link className="text-button" to="/subscriptions">
            <CalendarDays size={16} />
            {tr("Subscriptions")}
          </Link>
          {s.user.role === "admin" && (
            <Link className="text-button" to="/admin">
              Admin dashboard
            </Link>
          )}
        </div>
      </div>
      <section className="panel">
        <div className="section-head">
          <h2>{tr("Delivery addresses")}</h2>
          <button
            className="text-button"
            onClick={() => {
              setEditing({});
              setErr("");
            }}
          >
            {tr("Add address")}
          </button>
        </div>
        {!s.addresses.length && <p>No saved delivery addresses.</p>}
        {s.addresses.map((a) => (
          <div className="address-row" key={a.id}>
            <MapPin size={19} />
            <div className="row-grow">
              <b>{a.name}</b>
              <p>
                {a.line} · {a.pin}
                <br />
                {a.phone}
              </p>
            </div>
            <button aria-label="Edit address" onClick={() => setEditing(a)}>
              <Pencil size={16} />
            </button>
            <button
              aria-label="Remove address"
              onClick={() => run(() => api("/addresses/" + a.id, "DELETE"))}
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </section>
      <ErrorLine text={err} />
      {editing && (
        <Modal
          title={editing.id ? "Edit address" : "Add an address"}
          onClose={() => setEditing(null)}
        >
          <form
            className="fields"
            onSubmit={(e) => {
              e.preventDefault();
              const data = addressFrom(new FormData(e.currentTarget));
              run(async () => {
                await api(
                  "/addresses" + (editing.id ? "/" + editing.id : ""),
                  editing.id ? "PUT" : "POST",
                  data,
                );
                setEditing(null);
                s.toast("Address saved");
              });
            }}
          >
            <AddressFields value={editing} pin={s.pin} />
            <ErrorLine text={err} />
            <button className="btn" disabled={busy}>
              {tr("Save address")}
            </button>
          </form>
        </Modal>
      )}
    </main>
  );
}

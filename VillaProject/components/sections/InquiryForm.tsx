"use client";
/**
 * Private viewing inquiry. Validates on blur and submit. If NEXT_PUBLIC_INQUIRY_ENDPOINT
 * is set at build time the form POSTs JSON there; otherwise it runs as a clearly
 * labelled local demonstration and nothing leaves the browser.
 */
import { useState, type FormEvent } from "react";
import { ArrowRight, Check } from "lucide-react";
import { BRAND } from "@/lib/villa";
import { Magnetic } from "@/components/ui/Magnetic";

const ENDPOINT = process.env.NEXT_PUBLIC_INQUIRY_ENDPOINT ?? "";

type Values = {
  name: string;
  email: string;
  phone: string;
  date: string;
  guests: string;
  interest: string;
  message: string;
  consent: boolean;
};
type Errors = Partial<Record<keyof Values, string>>;

const initial: Values = { name: "", email: "", phone: "", date: "", guests: "2", interest: "Primary residence", message: "", consent: false };

function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "Please enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = "Please enter a valid email address.";
  if (v.phone && !/^[+()\d\s-]{7,20}$/.test(v.phone.trim())) e.phone = "Use digits, spaces, + ( ) or -.";
  if (!v.date) e.date = "Choose a preferred date.";
  else {
    const d = new Date(v.date + "T12:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (d < today) e.date = "Choose a date from today onward.";
  }
  if (v.message.length > 800) e.message = "Please keep your note under 800 characters.";
  if (!v.consent) e.consent = "Please agree so we can reply to you.";
  return e;
}

export function InquiryForm() {
  const [v, setV] = useState<Values>(initial);
  const [touched, setTouched] = useState<Partial<Record<keyof Values, boolean>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "demo" | "error">("idle");
  const errors = validate(v);
  const show = (k: keyof Values) => (touched[k] ? errors[k] : undefined);

  const set = <K extends keyof Values>(k: K, val: Values[K]) => setV((s) => ({ ...s, [k]: val }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, email: true, phone: true, date: true, message: true, consent: true });
    if (Object.keys(errors).length) {
      const first = document.querySelector<HTMLElement>("[data-invalid='true'] input, [data-invalid='true'] select, [data-invalid='true'] textarea");
      first?.focus();
      return;
    }
    if (!ENDPOINT) {
      setStatus("demo");
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...v, property: `${BRAND.name} — ${BRAND.project}` }),
      });
      setStatus(res.ok ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  };

  const minDate = new Date().toISOString().slice(0, 10);

  return (
    <section id="viewing" className="relative z-10 bg-[#ebe6dc] text-obsidian" aria-labelledby="viewing-title">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-5 py-20 md:grid-cols-[1fr_1.3fr] md:gap-20 md:px-10 md:py-32">
        <div>
          <p className="label text-champagne">Private Viewing</p>
          <h2 id="viewing-title" className="display mt-5 text-[clamp(44px,5.6vw,84px)]">
            By invitation,
            <br />
            <em>at your pace.</em>
          </h2>
          <p className="mt-6 max-w-[420px] text-[15px] leading-relaxed text-obsidian/70">
            Viewings are hosted by our private office, one party at a time. Tell us when suits you and we will
            confirm within one working day.
          </p>
          <dl className="mt-10 grid max-w-[420px] grid-cols-2 gap-6 border-t border-obsidian/15 pt-6">
            <div>
              <dt className="label text-[10px] text-obsidian/55">Interior</dt>
              <dd className="font-serif text-[26px]">312 m²</dd>
            </div>
            <div>
              <dt className="label text-[10px] text-obsidian/55">Pool</dt>
              <dd className="font-serif text-[26px]">18 m</dd>
            </div>
            <div>
              <dt className="label text-[10px] text-obsidian/55">Cantilever</dt>
              <dd className="font-serif text-[26px]">8 m</dd>
            </div>
            <div>
              <dt className="label text-[10px] text-obsidian/55">Ceiling, living</dt>
              <dd className="font-serif text-[26px]">7 m</dd>
            </div>
          </dl>
        </div>

        <div>
          {!ENDPOINT && status !== "demo" && (
            <p className="mb-8 border-l-2 border-champagne pl-4 text-[13px] leading-relaxed text-obsidian/70">
              Demonstration form: no inquiry backend is configured, so submissions are validated here and not sent
              anywhere.
            </p>
          )}

          {status === "demo" || status === "sent" ? (
            <div className="reveal-in border border-obsidian/15 p-8 md:p-10" role="status">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-obsidian text-ivory">
                <Check size={18} strokeWidth={1.5} />
              </span>
              <h3 className="display mt-6 text-[40px]">Thank you, {v.name.split(" ")[0]}.</h3>
              {status === "sent" ? (
                <p className="mt-4 text-[15px] text-obsidian/70">
                  Your request for {new Date(v.date + "T12:00:00").toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })} has
                  been received. The private office will be in touch at {v.email}.
                </p>
              ) : (
                <p className="mt-4 text-[15px] text-obsidian/70">
                  Your details passed validation. This is a local demonstration, so nothing was sent — connect an
                  endpoint with <code className="text-[13px]">NEXT_PUBLIC_INQUIRY_ENDPOINT</code> to receive real
                  requests.
                </p>
              )}
              <button
                type="button"
                className="btn btn-dark mt-8"
                onClick={() => {
                  setV(initial);
                  setTouched({});
                  setStatus("idle");
                }}
              >
                New request
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2">
              <Field label="Full name" error={show("name")} className="sm:col-span-2">
                <input
                  autoComplete="name"
                  value={v.name}
                  onChange={(e) => set("name", e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                  aria-invalid={!!show("name")}
                  required
                />
              </Field>
              <Field label="Email" error={show("email")}>
                <input
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  value={v.email}
                  onChange={(e) => set("email", e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                  aria-invalid={!!show("email")}
                  required
                />
              </Field>
              <Field label="Phone (optional)" error={show("phone")}>
                <input
                  type="tel"
                  autoComplete="tel"
                  value={v.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
                  aria-invalid={!!show("phone")}
                />
              </Field>
              <Field label="Preferred date" error={show("date")}>
                <input
                  type="date"
                  min={minDate}
                  value={v.date}
                  onChange={(e) => set("date", e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, date: true }))}
                  aria-invalid={!!show("date")}
                  required
                />
              </Field>
              <Field label="Guests">
                <select value={v.guests} onChange={(e) => set("guests", e.target.value)}>
                  {["1", "2", "3", "4"].map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </Field>
              <Field label="Interest" className="sm:col-span-2">
                <select value={v.interest} onChange={(e) => set("interest", e.target.value)}>
                  {["Primary residence", "Second home", "Investment", "Architectural interest"].map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </Field>
              <Field label="Message (optional)" error={show("message")} className="sm:col-span-2">
                <textarea
                  value={v.message}
                  maxLength={1000}
                  onChange={(e) => set("message", e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, message: true }))}
                  aria-invalid={!!show("message")}
                />
              </Field>
              <label className="flex cursor-pointer items-start gap-3 text-[14px] text-obsidian/75 sm:col-span-2" data-invalid={!!show("consent")}>
                <input
                  type="checkbox"
                  checked={v.consent}
                  onChange={(e) => {
                    set("consent", e.target.checked);
                    setTouched((t) => ({ ...t, consent: true }));
                  }}
                  className="mt-1 h-4 w-4 accent-[#101010]"
                />
                <span>
                  I agree to be contacted about this viewing.
                  {show("consent") && <span className="mt-1 block text-[13px] text-[#9a3b2b]">{show("consent")}</span>}
                </span>
              </label>
              <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
                <Magnetic>
                  <button type="submit" className="btn btn-dark" disabled={status === "sending"}>
                    {status === "sending" ? "Sending…" : "Request a Viewing"} <ArrowRight size={14} strokeWidth={1.5} />
                  </button>
                </Magnetic>
                {status === "error" && (
                  <p className="text-[14px] text-[#9a3b2b]" role="alert">
                    We could not send your request. Please try again.
                  </p>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

function Field({ label, error, className = "", children }: { label: string; error?: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={`field ${className}`} data-invalid={!!error}>
      <span className="flabel">{label}</span>
      {children}
      {error && <span className="mt-1.5 block text-[13px] text-[#9a3b2b]">{error}</span>}
    </label>
  );
}

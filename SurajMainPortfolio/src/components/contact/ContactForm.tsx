"use client";

import { useRef, useState, type FormEvent } from "react";
import MagneticButton from "@/components/ui/MagneticButton";
import styles from "./ContactForm.module.css";

type Status = "idle" | "sending" | "success" | "drafted" | "copied" | "error";

function buildInquiryText(name: string, senderEmail: string, message: string) {
  return [
    `Name: ${name || "Not provided"}`,
    `Email: ${senderEmail || "Not provided"}`,
    "",
    "Project brief:",
    message || "",
  ].join("\n");
}

export default function ContactForm({ endpoint, email }: { endpoint: string; email: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const connected = Boolean(endpoint);
  const canMailto = !connected && Boolean(email);

  async function onCopyBrief() {
    const form = formRef.current;
    if (!form) return;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const senderEmail = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const text = buildInquiryText(name, senderEmail, message);

    try {
      await navigator.clipboard.writeText(text);
      setError("");
      setStatus("copied");
    } catch {
      setError(`Could not access clipboard. Please email ${email} directly.`);
      setStatus("error");
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;

    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get("_gotcha")) return; // honeypot: bots fill this in

    const name = String(data.get("name") ?? "").trim();
    const senderEmail = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    if (!connected) {
      if (!email) return;
      const subject = `Project inquiry from ${name || "Client"}`;
      const body = buildInquiryText(name, senderEmail, message);
      setError("");
      setStatus("drafted");
      window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      return;
    }

    setStatus("sending");
    setError("");
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: data,
      });
      if (res.ok) {
        // Only reported as sent when the server confirms it
        setStatus("success");
        form.reset();
      } else {
        const json = await res.json().catch(() => null);
        setError(json?.errors?.[0]?.message ?? "Something went wrong. Please try again, or email me directly.");
        setStatus("error");
      }
    } catch {
      setError("Network error. Please check your connection and try again.");
      setStatus("error");
    }
  }

  return (
    <form ref={formRef} className={styles.form} onSubmit={onSubmit} aria-describedby="form-status">
      <div className={styles.field}>
        <label htmlFor="cf-name"><span>01</span> What’s your name?</label>
        <input id="cf-name" name="name" type="text" autoComplete="name" required placeholder="Your name" />
      </div>
      <div className={styles.field}>
        <label htmlFor="cf-email"><span>02</span> What’s your email?</label>
        <input id="cf-email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
      </div>
      <div className={styles.field}>
        <label htmlFor="cf-message"><span>03</span> Tell me about your project</label>
        <textarea id="cf-message" name="message" rows={4} required placeholder="Scope, timeline, or goals" />
      </div>

      {/* Honeypot */}
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className={styles.hp} aria-hidden="true" />

      <div className={styles.actions}>
        <div id="form-status" className={styles.status} aria-live="polite">
          {!connected && status === "idle" && (
            <p>
              {email ? (
                <>
                  Prepares a pre-filled draft to <a href={`mailto:${email}`}>{email}</a>, or copies your project&nbsp;brief.
                </>
              ) : (
                <>
                  Direct form submissions aren’t connected yet. Add your Formspree URL in{" "}
                  <code>.env.local</code> or your email in <code>src/data/site.ts</code>.
                </>
              )}
            </p>
          )}
          {status === "drafted" && (
            <p>
              Email draft opened for <a href={`mailto:${email}`}>{email}</a>. If no mail app opened, use Copy brief.
            </p>
          )}
          {status === "copied" && <p>Project brief copied. Send it anytime to {email}.</p>}
          {status === "success" && <p>Thanks, your message was sent.</p>}
          {status === "error" && <p role="alert" className={styles.error}>{error}</p>}
        </div>

        <div className={styles.btnGroup}>
          {canMailto && (
            <button type="button" className={styles.copyBtn} onClick={onCopyBrief}>
              Copy brief
            </button>
          )}
          <MagneticButton
            type="submit"
            variant="accent"
            size={150}
            disabled={(!connected && !canMailto) || status === "sending"}
          >
            {status === "sending" ? "Sending…" : connected ? "Send" : "Open email"}
          </MagneticButton>
        </div>
      </div>
    </form>
  );
}

"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import MagneticButton from "@/components/ui/MagneticButton";
import { budgets, inquiryText, projectTypes, readInquiry } from "@/data/inquiry";
import { trackInquiry } from "@/lib/analytics";
import styles from "./ContactForm.module.css";

export default function ContactForm({ connected, email }: { connected: boolean; email: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const sending = useRef(false);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error" | "draft" | "copied">("idle");
  const [feedback, setFeedback] = useState("");

  function draft(form: HTMLFormElement) {
    const inquiry = readInquiry(Object.fromEntries(new FormData(form)));
    window.location.href = `mailto:${email}?subject=${encodeURIComponent("Project inquiry from " + inquiry.name)}&body=${encodeURIComponent(inquiryText(inquiry))}`;
    setStatus("draft");
    setFeedback("Your email draft is ready to send in your mail app.");
  }

  async function copyBrief() {
    if (!formRef.current) return;
    try {
      await navigator.clipboard.writeText(inquiryText(readInquiry(Object.fromEntries(new FormData(formRef.current)))));
      setStatus("copied");
      setFeedback(`Brief copied. You can email it to ${email}.`);
    } catch {
      setStatus("error");
      setFeedback("Clipboard access is unavailable. You can send the brief by email.");
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.get("_gotcha")) return;
    if (!connected) return draft(form);
    sending.current = true;
    setStatus("sending");
    setFeedback("Sending your brief…");
    try {
      const response = await fetch("/api/contact", { method: "POST", body: data });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.ok !== true) {
        throw new Error(result?.errors?.[0]?.message || "Delivery could not be confirmed. Your brief is still here.");
      }
      form.reset();
      setStatus("success");
      setFeedback("Thank you. Your brief was sent. I aim to reply within one business day.");
      trackInquiry();
    } catch (cause) {
      setStatus("error");
      setFeedback(cause instanceof TypeError ? "Connection interrupted. Your brief is still here. Please try again or email it." : cause instanceof Error ? cause.message : "Delivery could not be confirmed.");
    } finally {
      sending.current = false;
    }
  }

  return <form ref={formRef} className={styles.form} onSubmit={submit} action="/api/contact" method="post">
    <div className={styles.field}>
      <label htmlFor="cf-name">Your name</label>
      <input id="cf-name" name="name" autoComplete="name" maxLength={100} required />
    </div>
    <div className={styles.field}>
      <label htmlFor="cf-email">Email address</label>
      <input id="cf-email" name="email" type="email" autoComplete="email" maxLength={254} required />
    </div>
    <div className={styles.field}>
      <label htmlFor="cf-type">Project type</label>
      <select id="cf-type" name="projectType" defaultValue="">
        <option value="">Select a project type (optional)</option>
        {projectTypes.map(item => <option key={item}>{item}</option>)}
      </select>
    </div>
    <div className={styles.field}>
      <label htmlFor="cf-budget">Budget in USD</label>
      <select id="cf-budget" name="budget" defaultValue="">
        <option value="">Select a budget (optional)</option>
        {budgets.map(item => <option key={item}>{item}</option>)}
      </select>
    </div>
    <div className={styles.field}>
      <label htmlFor="cf-time">Ideal timeline (optional)</label>
      <input id="cf-time" name="timeline" maxLength={120} placeholder="A launch date or a rough window" />
    </div>
    <div className={styles.field}>
      <label htmlFor="cf-message">What should the finished site help someone do?</label>
      <textarea id="cf-message" name="message" rows={4} minLength={3} maxLength={4000} required />
    </div>
    <div className={styles.field}>
      <label htmlFor="cf-wa">WhatsApp number for a reply (optional)</label>
      <input id="cf-wa" name="whatsapp" type="tel" autoComplete="tel" maxLength={30} placeholder="Include your country code" />
    </div>
    <input name="_gotcha" aria-label="Leave empty" tabIndex={-1} autoComplete="off" className={styles.hp} aria-hidden="true" />
    <p className={styles.privacy}>I use these details to reply to your&nbsp;inquiry. <Link href="/privacy">Privacy&nbsp;policy</Link></p>
    {!connected && <p>Send your brief to <a href={`mailto:${email}`}>{email}</a> using your email app, or copy it below.</p>}
    <div className={styles.actions}>
      <div className={styles.btnGroup}>
        <MagneticButton type="submit" variant="accent" shape="pill" disabled={status === "sending"}>{status === "sending" ? "Sending…" : connected ? "Send project brief" : "Open email draft"}</MagneticButton>
        {(!connected || status === "error") && <button type="button" className={styles.copyBtn} onClick={copyBrief}>Copy brief</button>}
        {connected && status === "error" && <button type="button" className={styles.copyBtn} onClick={() => formRef.current && draft(formRef.current)}>Email this brief</button>}
      </div>
    </div>
    <p className={status === "error" ? styles.error : styles.status} role="status" aria-live="polite">{feedback}</p>
  </form>;
}

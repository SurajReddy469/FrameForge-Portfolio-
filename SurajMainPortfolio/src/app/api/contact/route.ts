import { site } from "@/data/site";
import { contactProvider } from "@/lib/contact-provider";
import { budgets, inquiryText, projectTypes, readInquiry } from "@/data/inquiry";

const maxBytes = 32_768;
const error = (message: string, status: number) => Response.json({ errors: [{ message }] }, { status });

async function boundedBody(req: Request) {
  const reader = req.body?.getReader();
  if (!reader) return new Uint8Array();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  return bytes;
}

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (origin) {
    try {
      const source = new URL(origin);
      const host = req.headers.get("host") || new URL(req.url).host;
      if (!["https:", "http:"].includes(source.protocol) || source.host !== host) {
        return error("Please send the form from the contact page.", 403);
      }
    } catch {
      return error("Invalid request origin.", 403);
    }
  }
  if (Number(req.headers.get("content-length")) > maxBytes) return error("Please shorten your brief.", 413);
  const type = req.headers.get("content-type") || "";
  if (!/^(application\/json|multipart\/form-data|application\/x-www-form-urlencoded)(;|$)/i.test(type)) {
    return error("Unsupported submission format.", 415);
  }

  let fields: Record<string, unknown>;
  try {
    const bytes = await boundedBody(req);
    if (!bytes) return error("Please shorten your brief.", 413);
    const body = new Response(bytes, { headers: { "Content-Type": type } });
    fields = type.startsWith("application/json") ? await body.json() : Object.fromEntries(await body.formData());
    if (!fields || typeof fields !== "object" || Array.isArray(fields)) return error("Invalid submission.", 400);
  } catch {
    return error("Could not read the form. Please try again.", 400);
  }
  if (fields._gotcha) return Response.json({ ok: true });

  const inquiry = readInquiry(fields);
  const { name, email, message, projectType, budget, timeline, whatsapp } = inquiry;
  if (!name || name.length > 100 || /[\r\n]/.test(name) || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 3 || message.length > 4000) {
    return error("Check your name, email and project brief (3–4,000 characters).", 400);
  }
  if ((projectType && !projectTypes.includes(projectType)) || (budget && !budgets.includes(budget)) ||
      timeline.length > 120 || (whatsapp && !/^[+\d().\s-]{6,30}$/.test(whatsapp))) {
    return error("Check the project details and include a valid phone number if requesting a WhatsApp reply.", 400);
  }

  const provider = contactProvider();
  if (provider === "formsubmit") {
    const contactUrl = new URL("/contact", site.url);
    try {
      const result = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(site.contact.email)}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Origin: contactUrl.origin,
          Referer: contactUrl.href,
        },
        body: JSON.stringify({ ...inquiry, _subject: `FStack project inquiry from ${name}`, _url: contactUrl.href }),
        signal: AbortSignal.timeout(10000),
        redirect: "error",
      });
      const reply = await result.json();
      if (result.ok && (reply?.success === true || reply?.success === "true")) {
        return Response.json({ ok: true });
      }
    } catch { /* A timeout or non-JSON reply cannot confirm delivery. */ }
    return error("Delivery could not be confirmed. Your brief is still here. Try again or send it by email.", 502);
  }

  const resend = process.env.RESEND_API_KEY;
  const target = resend ? "https://api.resend.com/emails" :
    process.env.FORMSPREE_ENDPOINT || process.env.CONTACT_WEBHOOK_URL || process.env.NEXT_PUBLIC_FORM_ENDPOINT;
  if (!target) return error("Direct delivery is unavailable. Please email your brief.", 503);
  const content = resend ? {
    from: process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>",
    to: [site.contact.email], reply_to: email, subject: `Project inquiry from ${name}`, text: inquiryText(inquiry),
  } : { ...inquiry, source: site.url };

  try {
    const result = await fetch(target, {
      method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json", ...(resend ? { Authorization: `Bearer ${resend}` } : {}) },
      body: JSON.stringify(content), signal: AbortSignal.timeout(10000), redirect: "error",
    });
    if (result.ok) return Response.json({ ok: true });
  } catch { /* Keep provider details and inquiry contents out of the response and logs. */ }
  return error("Delivery could not be confirmed. Your brief is still here. Try again or send it by email.", 502);
}

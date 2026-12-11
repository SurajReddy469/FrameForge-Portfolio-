import { NextResponse } from "next/server";
import { site } from "@/data/site";

type Payload = {
  name: string;
  email: string;
  message: string;
  gotcha: string;
};

async function readPayload(req: Request): Promise<Payload> {
  const ct = req.headers.get("content-type") ?? "";
  if (ct.includes("application/json")) {
    const body = (await req.json()) as Record<string, unknown>;
    return {
      name: String(body.name ?? "").trim(),
      email: String(body.email ?? "").trim(),
      message: String(body.message ?? "").trim(),
      gotcha: String(body._gotcha ?? "").trim(),
    };
  }
  const form = await req.formData();
  return {
    name: String(form.get("name") ?? "").trim(),
    email: String(form.get("email") ?? "").trim(),
    message: String(form.get("message") ?? "").trim(),
    gotcha: String(form.get("_gotcha") ?? "").trim(),
  };
}

export async function POST(req: Request) {
  try {
    const { name, email, message, gotcha } = await readPayload(req);
    if (gotcha) {
      return NextResponse.json({ ok: true });
    }

    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 3) {
      return NextResponse.json(
        { errors: [{ message: "Please provide a valid name, email address, and project note." }] },
        { status: 400 }
      );
    }

    const resendKey = process.env.RESEND_API_KEY;
    const formspreeUrl = process.env.FORMSPREE_ENDPOINT;
    const webhookUrl = process.env.CONTACT_WEBHOOK_URL;

    if (resendKey) {
      const from = process.env.CONTACT_FROM_EMAIL ?? "Portfolio <onboarding@resend.dev>";
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [site.contact.email],
          reply_to: email,
          subject: `Portfolio inquiry from ${name}`,
          text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
        }),
      });
      if (!res.ok) {
        return NextResponse.json(
          { errors: [{ message: "Email service rejected the request. Please email directly." }] },
          { status: 502 }
        );
      }
      return NextResponse.json({ ok: true });
    }

    const forwardTarget = formspreeUrl ?? webhookUrl;
    if (forwardTarget) {
      const res = await fetch(forwardTarget, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name, email, message, source: site.url }),
      });
      if (!res.ok) {
        return NextResponse.json(
          { errors: [{ message: "Delivery gateway returned an error. Please email directly." }] },
          { status: 502 }
        );
      }
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json(
      {
        configured: false,
        errors: [{ message: `Form delivery isn’t configured yet. Please email ${site.contact.email}.` }],
      },
      { status: 503 }
    );
  } catch {
    return NextResponse.json(
      { errors: [{ message: "Invalid submission payload." }] },
      { status: 400 }
    );
  }
}

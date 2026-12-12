import "server-only";

export function contactProvider() {
  if (process.env.RESEND_API_KEY) return "resend";
  if (process.env.FORMSPREE_ENDPOINT || process.env.CONTACT_WEBHOOK_URL || process.env.NEXT_PUBLIC_FORM_ENDPOINT) return "gateway";
  if (process.env.FORMSUBMIT_ENABLED === "true") return "formsubmit";
  return null;
}

export const projectTypes = ["Brand website", "Storefront or booking", "Custom web app", "Maintenance", "Something else"];
export const budgets = ["Under $700", "$700–$1,500", "$1,500–$3,000", "$3,000+", "I’d like guidance"];

export type Inquiry = {
  name: string;
  email: string;
  message: string;
  projectType: string;
  budget: string;
  timeline: string;
  whatsapp: string;
};

export function inquiryText(inquiry: Inquiry) {
  return [
    `Name: ${inquiry.name}`, `Email: ${inquiry.email}`,
    inquiry.projectType && `Project: ${inquiry.projectType}`, inquiry.budget && `Budget (USD): ${inquiry.budget}`,
    inquiry.timeline && `Timeline: ${inquiry.timeline}`, inquiry.whatsapp && `WhatsApp: ${inquiry.whatsapp}`,
    "", inquiry.message,
  ].filter(line => line !== "").join("\n");
}

export function readInquiry(data: Record<string, unknown>): Inquiry {
  const field = (name: string) => typeof data[name] === "string" ? data[name].trim() : "";
  return { name: field("name"), email: field("email"), message: field("message"), projectType: field("projectType"), budget: field("budget"), timeline: field("timeline"), whatsapp: field("whatsapp") };
}

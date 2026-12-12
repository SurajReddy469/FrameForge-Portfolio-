import { track } from "@vercel/analytics";

export const analyticsEnabled = process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === "true";
export function trackInquiry() {
  if (analyticsEnabled) track("Project inquiry sent");
}

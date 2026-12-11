import { ImageResponse } from "next/og";
import { site } from "@/data/site";

export const alt = `${site.name} — ${site.brand}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background: "#1C1D20",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: "24px",
            opacity: 0.85,
          }}
        >
          <span>© {site.brand}</span>
          <span
            style={{
              padding: "10px 20px",
              borderRadius: "999px",
              background: "#455CE9",
              fontSize: "18px",
              color: "#FFFFFF",
            }}
          >
            {site.projects.length} Curated Builds
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: "92px", fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 0.96 }}>
            {site.displayName}
          </div>
          <div style={{ fontSize: "34px", color: "#B8BCC2", lineHeight: 1.3 }}>
            Freelance Web Developer — Next.js, TypeScript, Interactive UI &amp; Full-Stack Apps
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.2)",
            paddingTop: "24px",
            fontSize: "22px",
            color: "#999D9E",
          }}
        >
          <span>{site.badge}</span>
          <span>{site.contact.email}</span>
        </div>
      </div>
    ),
    { ...size }
  );
}

import path from "path";
import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

export default function nextConfig(phase: string): NextConfig {
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;
  return {
    // Static export: the site is fully client-rendered 3D and deploys to any static host.
    output: "export",
    // Relative asset paths so the static export runs from any folder or host path (omitted in dev so HMR resolves cleanly).
    assetPrefix: isDev ? undefined : ".",
    images: { unoptimized: true },
    turbopack: {
      root: path.resolve(__dirname),
      rules: {
        "*.css": {
          loaders: ["@tailwindcss/turbopack"],
          as: "*.css",
        },
      },
    },
  };
}

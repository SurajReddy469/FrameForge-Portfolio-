import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: { colors: { ink: "#080808", accent: "#6366f1" } } },
  plugins: [],
} satisfies Config;

import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        stone: "#F6F7F5",
        ivory: "#FFFFFF",
        obsidian: "#0D1B1E",
        teal: {
          DEFAULT: "#0B5D63",
          light: "#E6F2F2",
          bright: "#0F766E",
          dark: "#073E42",
        },
        sage: "#E9F0EE",
        muted: "#506467",
        crimson: "#B91C1C",
      },
      fontFamily: {
        sans: ['"Figtree Variable"', "Figtree", "system-ui", "sans-serif"],
        serif: ['"Source Serif 4 Variable"', "Georgia", "serif"],
        mono: ['"JetBrains Mono Variable"', "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
} satisfies Config;

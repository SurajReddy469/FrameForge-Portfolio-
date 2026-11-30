import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  test: {
    include: ["tests/*.ui.jsx"],
    environment: "jsdom",
    setupFiles: ["./tests/setup.js"],
    testTimeout: 20000,
  },
});

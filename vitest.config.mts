import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: "jsdom",
    include: ["__tests__/**/*.test.{ts,tsx}"],
    setupFiles: ["./vitest.setup.ts"],
    // next-intl imports Next.js modules by paths that only a bundler resolves.
    server: { deps: { inline: ["next-intl"] } },
    restoreMocks: true,
    coverage: {
      provider: "v8",
      include: ["src/**"],
      // Every line and branch is tested; files with no runtime code are skipped.
      thresholds: { 100: true },
    },
  },
});

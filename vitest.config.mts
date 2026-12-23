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
    // The build defines it from `trailingSlash` in `next.config.ts`, and `next/link` ends its
    // paths with a slash by it.
    env: { __NEXT_TRAILING_SLASH: "true" },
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

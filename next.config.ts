import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  output: "export",
  // Each language has a root layout of its own, so the page of an unknown address is global:
  // https://nextjs.org/docs/app/api-reference/file-conventions/not-found#global-not-foundjs-experimental
  experimental: {
    globalNotFound: true,
  },
  // Emit `route/index.html`, so any static host serves every route at a clean URL.
  trailingSlash: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default createNextIntlPlugin()(nextConfig);

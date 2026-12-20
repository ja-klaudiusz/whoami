import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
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

export default nextConfig;

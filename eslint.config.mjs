import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import tailwind from "eslint-plugin-better-tailwindcss";
import { getDefaultSelectors } from "eslint-plugin-better-tailwindcss/defaults";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    plugins: { "better-tailwindcss": tailwind },
    settings: {
      "better-tailwindcss": {
        entryPoint: "src/app/globals.css",
        // Class lists kept in constants are named with a `Classes` suffix.
        selectors: [
          ...getDefaultSelectors(),
          { kind: "variable", name: "^\\w+Classes$", match: [{ type: "strings" }] },
        ],
      },
    },
    rules: {
      "react/no-danger": "error",
      "better-tailwindcss/enforce-canonical-classes": ["error", { rootFontSize: 16 }],
      "better-tailwindcss/no-conflicting-classes": "error",
      "better-tailwindcss/no-duplicate-classes": "error",
      "better-tailwindcss/no-unknown-classes": "error",
    },
  },
  {
    // The JSON-LD guide of Next.js writes the data this way, with `<` replaced.
    files: ["src/components/ProfilePageJsonLd.tsx"],
    rules: { "react/no-danger": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Test reports.
    "coverage/**",
    "playwright-report/**",
    "test-results/**",
  ]),
]);

export default eslintConfig;

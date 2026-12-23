import stylistic from "@stylistic/eslint-plugin";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import tailwind from "eslint-plugin-better-tailwindcss";
import { getDefaultSelectors } from "eslint-plugin-better-tailwindcss/defaults";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    plugins: { "@stylistic": stylistic, "better-tailwindcss": tailwind },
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
      // It is about the Pages Router. Here the root layout renders the head.
      "@next/next/no-head-element": "off",
      "better-tailwindcss/enforce-canonical-classes": ["error", { rootFontSize: 16 }],
      "better-tailwindcss/no-conflicting-classes": "error",
      "better-tailwindcss/no-duplicate-classes": "error",
      "better-tailwindcss/no-unknown-classes": "error",
      // Prettier keeps the blank lines it finds but never adds any, so this rule sets them apart: after declarations,
      // around blocks, and before a return. https://eslint.style/rules/padding-line-between-statements
      "@stylistic/padding-line-between-statements": [
        "error",
        { blankLine: "always", prev: ["const", "let"], next: "*" },
        { blankLine: "any", prev: ["const", "let"], next: ["const", "let"] },
        { blankLine: "always", prev: "multiline-block-like", next: "*" },
        { blankLine: "always", prev: "*", next: "multiline-block-like" },
        { blankLine: "always", prev: "*", next: "return" },
      ],
    },
  },
  {
    // The guides of Next.js write structured data and the theme script this way. The data has `<` replaced, and the
    // script is fixed in the code.
    files: ["src/components/ProfilePageJsonLd.tsx", "src/components/ThemeScript.tsx"],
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

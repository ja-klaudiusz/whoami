import stylistic from "@stylistic/eslint-plugin";
import { defineConfig, globalIgnores } from "eslint/config";
import commentLength from "eslint-plugin-comment-length";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import tailwind from "eslint-plugin-better-tailwindcss";
import { getDefaultSelectors } from "eslint-plugin-better-tailwindcss/defaults";
import tseslint from "typescript-eslint";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // The strictest shared configs of typescript-eslint, with the types of the code: what the code
  // may do, and how the types are written.
  // https://typescript-eslint.io/users/configs#recommended-configurations
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    rules: {
      // A number reads the same in any text, so it may stand in a template, as in `${size}px`.
      "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
      // An arrow such as `onClick={() => setTheme(next)}` is how React code passes a handler.
      "@typescript-eslint/no-confusing-void-expression": ["error", { ignoreArrowShorthand: true }],
      // An empty variable in the environment counts as unset, so `||` stays for strings.
      "@typescript-eslint/prefer-nullish-coalescing": ["error", { ignorePrimitives: { string: true } }],
    },
  },
  {
    files: ["__tests__/**", "e2e/**"],
    rules: {
      // An element a test expects and does not find fails the test either way.
      "@typescript-eslint/no-non-null-assertion": "off",
      // Tests check mocked methods by reference, as in `expect(scene.tick).toHaveBeenCalled()`.
      "@typescript-eslint/unbound-method": "off",
    },
  },
  {
    files: ["**/*.mjs"],
    extends: [tseslint.configs.disableTypeChecked],
  },
  // Prettier leaves comments as they are, so this plugin breaks a long one at 100 characters,
  // narrower than the code, so that the prose reads easily.
  // https://github.com/lasselupe33/eslint-plugin-comment-length
  commentLength.configs["flat/recommended"],
  {
    rules: {
      "comment-length/limit-single-line-comments": ["error", { maxLength: 100 }],
      "comment-length/limit-multi-line-comments": ["error", { maxLength: 100 }],
    },
  },
  {
    plugins: { "@stylistic": stylistic, "better-tailwindcss": tailwind },
    settings: {
      "better-tailwindcss": {
        entryPoint: "src/app/globals.css",
        // Class lists kept in constants are named with a `Classes` suffix.
        selectors: [
          ...getDefaultSelectors(),
          // classnames is not among the default callees: its strings and object keys are classes.
          // https://github.com/schoero/eslint-plugin-better-tailwindcss/blob/main/docs/configuration/advanced.md
          { kind: "callee", name: "^classNames$", match: [{ type: "strings" }, { type: "objectKeys" }] },
          { kind: "variable", name: "^\\w+Classes$", match: [{ type: "strings" }] },
        ],
      },
    },
    rules: {
      "react/no-danger": "error",
      // It is about the Pages Router. Here the root layout renders the head.
      "@next/next/no-head-element": "off",
      ...tailwind.configs["recommended-error"].rules,
      "better-tailwindcss/enforce-canonical-classes": ["error", { rootFontSize: 16 }],
      // A long list of classes breaks by its variants; a short one stays on one line. Prettier
      // keeps the breaks, since its Tailwind plugin preserves the whitespace in classes
      // (`tailwindPreserveWhitespace`).
      "better-tailwindcss/enforce-consistent-line-wrapping": ["error", { printWidth: 120, preferSingleLine: true }],
      // Prettier keeps the blank lines it finds but never adds any, so this rule sets them apart:
      // after declarations, around blocks, and before a return.
      // https://eslint.style/rules/padding-line-between-statements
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
    // The guides of Next.js write structured data and the theme script this way. The data has `<`
    // replaced, and the script is fixed in the code.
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

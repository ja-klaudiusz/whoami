import stylistic from "@stylistic/eslint-plugin";
import vitest from "@vitest/eslint-plugin";
import { defineConfig, globalIgnores } from "eslint/config";
import commentLength from "eslint-plugin-comment-length";
import jestDom from "eslint-plugin-jest-dom";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import playwright from "eslint-plugin-playwright";
import tailwind from "eslint-plugin-better-tailwindcss";
import testingLibrary from "eslint-plugin-testing-library";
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
    // The recommended rules of Vitest for the unit tests: real expectations, no focused or skipped
    // tests, and valid titles.
    // https://github.com/vitest-dev/eslint-plugin-vitest#usage
    files: ["__tests__/**"],
    plugins: { vitest },
    rules: {
      ...vitest.configs.recommended.rules,
      // The shared checks, such as `expectAccessible`, make the assertions of a test.
      "vitest/expect-expect": ["error", { assertFunctionNames: ["expect", "expect*"] }],
      // Vitest takes a message as the second argument of `expect`.
      // https://vitest.dev/api/expect.html
      "vitest/valid-expect": ["error", { maxArgs: 2 }],
    },
  },
  {
    // The rules of Testing Library for React: queries through `screen`, awaited async queries and
    // events, no manual cleanup, and no needless `act`.
    // https://github.com/testing-library/eslint-plugin-testing-library#react
    files: ["__tests__/**"],
    ...testingLibrary.configs["flat/react"],
    // Functions named render… other than the one of Testing Library, such as `renderSheet` or
    // `renderToStaticMarkup`, return values of their own, so only `render` is checked as one.
    // https://github.com/testing-library/eslint-plugin-testing-library#testing-librarycustom-renders
    settings: { "testing-library/custom-renders": "off" },
    rules: {
      ...testingLibrary.configs["flat/react"].rules,
      // The tests also check what has no role or text: the steps the cursors assemble, the shapes
      // of drawings, and the tags in the head. Those are found in the rendered markup.
      "testing-library/no-container": "off",
      "testing-library/no-node-access": "off",
    },
  },
  {
    // The component tests check the DOM with the matchers of jest-dom, which say what they check
    // and report the element when they fail.
    // https://github.com/testing-library/eslint-plugin-jest-dom#recommended-configuration
    files: ["__tests__/**/*.tsx"],
    ...jestDom.configs["flat/recommended"],
    rules: {
      ...jestDom.configs["flat/recommended"].rules,
      // The tests check the inline styles the engine writes. `toHaveStyle` reads the computed
      // style, where an opacity never set is 1 and a clip path none, so it would pass anyway.
      "jest-dom/prefer-to-have-style": "off",
      // The tests compare the whole text. `toHaveTextContent` passes on a part of it, with the
      // whitespace collapsed.
      "jest-dom/prefer-to-have-text-content": "off",
    },
  },
  {
    // The recommended rules of Playwright for the end-to-end tests: awaited actions, web-first
    // assertions that retry, and no fixed waits.
    // https://github.com/mskelton/eslint-plugin-playwright#usage
    files: ["e2e/**"],
    ...playwright.configs["flat/recommended"],
    rules: {
      ...playwright.configs["flat/recommended"].rules,
      // The shared checks, such as `expectAccessiblePage`, make the assertions of a test.
      "playwright/expect-expect": ["warn", { assertFunctionPatterns: ["^expect"] }],
      // A test may skip a browser that cannot do what it checks, and says why.
      "playwright/no-skipped-test": ["warn", { allowConditional: true }],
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
      // Every group of classes is a string on one line, so the HTML gets no stray whitespace. A
      // long list is split into groups, each its own argument of classNames, which `max-len`
      // below asks for. Wrapping inside a string is off, because it would add the line breaks.
      // https://github.com/schoero/eslint-plugin-better-tailwindcss/blob/main/docs/rules/no-unnecessary-whitespace.md
      "better-tailwindcss/enforce-consistent-line-wrapping": "off",
      "better-tailwindcss/no-unnecessary-whitespace": ["error", { allowMultiline: false }],
      // A template literal without a value inside is a plain string.
      // https://eslint.style/rules/quotes
      "@stylistic/quotes": ["error", "double", { avoidEscape: true, allowTemplateLiterals: "never" }],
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
    // Prettier breaks code at 120 characters but never splits a string, so a long list of classes
    // would pass. Comments have their own limit. Lines with a template literal, where the paths of
    // drawings are built, are left alone, and so is a string on its own line that cannot be split:
    // a path starting with `M`, or one word, such as a single class.
    // https://eslint.style/rules/max-len
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "@stylistic/max-len": [
        "error",
        {
          code: 120,
          ignoreComments: true,
          ignoreUrls: true,
          ignoreTemplateLiterals: true,
          ignorePattern: String.raw`^\s*(\w+=)?"(M\d[^"]*|[^" ]+)"[,;]?$`,
        },
      ],
    },
  },
  {
    // The guides of Next.js write structured data and the scripts that run before the page is
    // painted this way. The data has `<` replaced, and the scripts are fixed in the code.
    files: [
      "src/components/ProfilePageJsonLd.tsx",
      "src/components/ThemeScript.tsx",
      "src/components/ReadingScript.tsx",
    ],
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

"use client";

type InlineScriptProps = Readonly<{
  /**
   * The source of the script, run while the browser reads the page. It goes into the page
   * unescaped, so it must be fixed in the code, never built from the address, storage, or any
   * other input.
   */
  html: string;
}>;

/**
 * Renders a script that runs only from the HTML of the server. On the client it is plain text, so
 * React does not warn about a script it would never run, and `suppressHydrationWarning` accepts the
 * other type, as in the guide of Next.js.
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration#extracting-a-reusable-component
 */
export function InlineScript({ html }: InlineScriptProps) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

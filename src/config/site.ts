/**
 * Where the site is published. Set `SITE_URL` for the build; without it, links point at the local
 * server.
 */
export const siteUrl = new URL(process.env.SITE_URL || "http://localhost:3000");

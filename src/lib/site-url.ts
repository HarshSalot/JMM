const FALLBACK_SITE_URL =
  "https://matchmaking-match-makers1.vercel.app";

/**
 * Canonical public origin for metadata, robots.txt and the sitemap.
 * Uses APP_URL (the same variable that builds WhatsApp biodata links)
 * and falls back to the Vercel deployment URL.
 */
export function getSiteUrl(): string {
  const configured =
    process.env.APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    FALLBACK_SITE_URL;

  return configured.replace(/\/+$/, "");
}

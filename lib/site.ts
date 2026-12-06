// Canonical origin. Set NEXT_PUBLIC_SITE_URL in Vercel to override.
// Falls back to the Vercel production URL, then to the brief's placeholder domain.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://casalucia.example")
).replace(/\/$/, "");

export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID ?? "GTM-XXXXXXX";

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
/**
 * Public address used in canonical links, the sitemap and share previews.
 * A missing or localhost value on Vercel falls back to the project's production domain.
 */
function siteUrl() {
  const set = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const usable = set && !(vercel && /\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(set));
  return (usable ? set : vercel ? `https://${vercel}` : "http://localhost:3000").replace(/\/$/, "");
}
export const SITE_URL = siteUrl();

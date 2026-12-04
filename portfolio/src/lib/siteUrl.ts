import { SITE } from "@/data/site";

const clean = (u: string) => u.replace(/\/+$/, "");
const withProto = (u: string) => (/^https?:\/\//.test(u) ? u : `https://${u}`);

/**
 * The public address of this site, with no manual edits needed when you buy a domain.
 * Order: NEXT_PUBLIC_SITE_URL (optional override) → Vercel's production domain
 * (automatically becomes your custom domain once you attach one) → the request's own host → SITE.url.
 */
export function siteOrigin(req?: Request): string {
  const env = process.env.NEXT_PUBLIC_SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (env) return clean(withProto(env));
  if (req) {
    const h = req.headers;
    const host = h.get("x-forwarded-host") ?? h.get("host");
    if (host) return `${h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https")}://${host}`;
  }
  return clean(SITE.url);
}

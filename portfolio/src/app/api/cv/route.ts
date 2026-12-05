import { CV_FILENAME, buildCv, cvContact } from "@/lib/cv";
import { siteOrigin } from "@/lib/siteUrl";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The CV is generated from src/data (contact.ts, site.ts, cv.ts) on every request, so it can
 * never be out of date. The Download CV button builds the same file in the browser; this route
 * serves the plain link /Chukwuemeka_Ekine_CV.pdf (Navbar, Hero, Snapshot) and is the fallback.
 */
export async function GET(req: Request) {
  const bytes = await buildCv(cvContact(siteOrigin(req)));
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${CV_FILENAME}"`,
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}

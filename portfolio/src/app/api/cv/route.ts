import fs from "node:fs";
import path from "node:path";
import { CV_FILENAME, buildCv, cvContact } from "@/lib/cvLink";
import { siteOrigin } from "@/lib/siteUrl";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const pdf = (bytes: Uint8Array, cache: string) =>
  new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${CV_FILENAME}"`,
      "Cache-Control": cache,
    },
  });

/**
 * private/cv.pdf is never modified. Two ways to get it:
 *  - /api/cv?raw=1  the original bytes. The Download CV button fetches this, rebuilds the
 *                   contact line from src/data/contact.ts in the browser, and saves it.
 *  - /api/cv        fallback for when that fails or JS is off: same rewrite, done on the server.
 */
export async function GET(req: Request) {
  const original = fs.readFileSync(path.join(process.cwd(), "private", "cv.pdf"));
  if (new URL(req.url).searchParams.has("raw")) return pdf(original, "no-store");

  try {
    const bytes = await buildCv(original, cvContact(siteOrigin(req)));
    return pdf(bytes, "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400");
  } catch (err) {
    console.error("CV build failed, serving the original CV.", err);
    return pdf(original, "no-store");
  }
}

import fs from "node:fs";
import path from "node:path";
import { PDFArray, PDFDict, PDFDocument, PDFHexString, PDFName, PDFString } from "pdf-lib";
import { siteOrigin } from "@/lib/siteUrl";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Hosts whose links inside the CV are treated as "my portfolio" and pointed at the live site. */
const isPortfolioLink = (uri: string) => {
  try { return new URL(uri).hostname.endsWith(".vercel.app"); } catch { return false; }
};

/**
 * Serves private/cv.pdf with its portfolio link rewritten to this site's own address,
 * so the link in the CV always matches the domain the visitor downloaded it from.
 */
export async function GET(req: Request) {
  const origin = siteOrigin(req);
  const file = fs.readFileSync(path.join(process.cwd(), "private", "cv.pdf"));
  const doc = await PDFDocument.load(file);

  for (const page of doc.getPages()) {
    const annots = page.node.lookupMaybe(PDFName.of("Annots"), PDFArray);
    annots?.asArray().forEach((ref) => {
      const annot = doc.context.lookupMaybe(ref, PDFDict);
      const action = annot?.lookupMaybe(PDFName.of("A"), PDFDict);
      const uri = action?.lookupMaybe(PDFName.of("URI"), PDFString, PDFHexString);
      if (action && uri && isPortfolioLink(uri.decodeText())) action.set(PDFName.of("URI"), PDFString.of(`${origin}/`));
    });
  }

  const bytes = await doc.save();
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'inline; filename="Chukwuemeka_Ekine_CV.pdf"',
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}

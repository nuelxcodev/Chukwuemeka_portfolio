import { PDFArray, PDFDict, PDFDocument, PDFHexString, PDFName, PDFString } from "pdf-lib";

/** Filename the visitor's browser saves the CV as. */
export const CV_FILENAME = "cv.pdf";

/**
 * Links in the CV that are NOT the portfolio link. Everything else that is an http(s) link
 * is treated as the portfolio link, so this keeps working even if the CV is re-exported
 * from Word with the portfolio on a different domain (custom domain, new vercel.app URL…).
 */
const OTHER_PROFILES = /(^|\.)(github\.(com|io)|linkedin\.com|x\.com|twitter\.com)$/i;

export function isPortfolioUri(uri: string): boolean {
  try {
    const u = new URL(uri);
    if (u.protocol !== "http:" && u.protocol !== "https:") return false; // mailto:, tel: …
    return !OTHER_PROFILES.test(u.hostname);
  } catch {
    return false;
  }
}

export interface SyncResult {
  bytes: Uint8Array;
  /** How many link annotations were rewritten (always ≥ 1 on success). */
  updated: number;
}

/**
 * Loads a PDF and points the portfolio hyperlink annotation's URI action at `origin`.
 * Only the annotation's /URI entry is touched: the page content, the visible "portfolio"
 * text, the link rectangle and every other annotation are left exactly as they were.
 *
 * Works in both the browser and Node (pdf-lib has no platform dependencies).
 * Throws if `origin` is not an http(s) origin or if no portfolio link is found, so
 * callers can fall back to the unmodified file instead of shipping a wrong link.
 */
export async function syncPortfolioLink(pdf: ArrayBuffer | Uint8Array, origin: string): Promise<SyncResult> {
  const target = new URL(origin);
  if (target.protocol !== "http:" && target.protocol !== "https:") throw new Error(`Unsupported origin: ${origin}`);

  // updateMetadata:false keeps Producer / ModDate untouched
  const doc = await PDFDocument.load(pdf, { updateMetadata: false });
  let updated = 0;

  for (const page of doc.getPages()) {
    const annots = page.node.lookupMaybe(PDFName.of("Annots"), PDFArray);
    if (!annots) continue;
    for (const ref of annots.asArray()) {
      const annot = doc.context.lookupMaybe(ref, PDFDict);
      if (annot?.lookupMaybe(PDFName.of("Subtype"), PDFName) !== PDFName.of("Link")) continue;
      const action = annot.lookupMaybe(PDFName.of("A"), PDFDict);
      const uri = action?.lookupMaybe(PDFName.of("URI"), PDFString, PDFHexString);
      if (action && uri && isPortfolioUri(uri.decodeText())) {
        action.set(PDFName.of("URI"), PDFString.of(target.origin));
        updated++;
      }
    }
  }

  if (updated === 0) throw new Error("No portfolio hyperlink found in the CV");
  return { bytes: await doc.save(), updated };
}

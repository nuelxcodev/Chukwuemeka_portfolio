import {
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFName,
  PDFNumber,
  PDFRawStream,
  PDFRef,
  PDFStream,
  PDFString,
  StandardFonts,
  decodePDFRawStream,
  rgb,
} from "pdf-lib";
import { CONTACT } from "@/data/contact";

/** Filename the visitor's browser saves the CV as. */
export const CV_FILENAME = "cv.pdf";

/**
 * Where the contact line sits on page 1 of private/cv.pdf (PDF points, origin bottom-left).
 * If you re-export the CV with a different layout, update these numbers.
 */
const LAYOUT = {
  baselineY: 746.38, // text baseline of the contact line
  fontSize: 9.96,
  minFontSize: 7.5,
  centerX: 297.66,
  maxWidth: 520, // the line shrinks to fit inside this
  /** old hyperlinks whose box sits in this vertical band are removed */
  linkBand: [730, 760] as const,
};

const BLUE = rgb(0, 0.439, 0.753);
const BLACK = rgb(0, 0, 0);

export interface CvContact {
  email: string;
  phones: readonly string[];
  github: string;
  linkedin: string;
  portfolio: string;
  location: string;
}

/** Contact details straight from src/data/contact.ts. */
export function cvContact(portfolioOverride?: string): CvContact {
  return {
    email: CONTACT.email,
    phones: CONTACT.phones,
    github: CONTACT.github,
    linkedin: CONTACT.linkedin,
    portfolio: portfolioOverride ?? CONTACT.portfolio,
    location: CONTACT.location,
  };
}

function assertWebUrl(label: string, uri: string) {
  let ok = false;
  try {
    const u = new URL(uri);
    ok = u.protocol === "http:" || u.protocol === "https:";
  } catch {}
  if (!ok) throw new Error(`Invalid ${label} URL in contact.ts: ${uri}`);
}

/* ------------------------------------------------------------------ */
/* 1. Remove the old contact line (text, underlines and hyperlinks)    */
/* ------------------------------------------------------------------ */

const BASELINE = String(LAYOUT.baselineY);
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** One text run, exactly as Word's PDF export writes it: q <clip> BT ... ET Q */
const TEXT_RUN = /q\n[^\n]* re\nW\*\nn\nBT\n((?:(?!\nET\nQ)[\s\S])*?)\nET\nQ\n/g;
const ON_CONTACT_LINE = new RegExp(`\\b1 0 0 1 [\\d.]+ ${escapeRe(BASELINE)} Tm`);
/** Underline bars of the old links: "<x> <y> <w> 0.6 re / f*" just under the baseline */
const UNDERLINE = new RegExp(`^[\\d.]+ ${escapeRe(String(+(LAYOUT.baselineY - 1.68).toFixed(2)))} [\\d.]+ [\\d.]+ re\\nf\\*\\n`, "gm");

function contentStreamRefs(doc: PDFDocument, page: ReturnType<PDFDocument["getPage"]>): PDFRef[] {
  const raw = page.node.get(PDFName.of("Contents"));
  const resolved = raw instanceof PDFRef ? doc.context.lookup(raw) : raw;
  if (resolved instanceof PDFArray) {
    return resolved.asArray().filter((x): x is PDFRef => x instanceof PDFRef);
  }
  return raw instanceof PDFRef ? [raw] : [];
}

function stripOldContactLine(doc: PDFDocument, page: ReturnType<PDFDocument["getPage"]>): number {
  let removed = 0;
  for (const ref of contentStreamRefs(doc, page)) {
    const stream = doc.context.lookup(ref, PDFStream);
    const bytes =
      stream instanceof PDFRawStream ? decodePDFRawStream(stream).decode() : stream.getContents();
    const text = new TextDecoder("latin1").decode(bytes);

    let count = 0;
    const next = text
      .replace(TEXT_RUN, (whole, body: string) => {
        if (!ON_CONTACT_LINE.test(body)) return whole;
        count++;
        return "";
      })
      .replace(UNDERLINE, "");

    if (count === 0) continue;
    removed += count;
    const out = new Uint8Array(next.length);
    for (let i = 0; i < next.length; i++) out[i] = next.charCodeAt(i) & 0xff;
    doc.context.assign(ref, doc.context.flateStream(out));
  }
  return removed;
}

function removeOldLinks(doc: PDFDocument, page: ReturnType<PDFDocument["getPage"]>) {
  const annots = page.node.lookupMaybe(PDFName.of("Annots"), PDFArray);
  if (!annots) return;
  for (let i = annots.size() - 1; i >= 0; i--) {
    const annot = annots.lookupMaybe(i, PDFDict);
    if (annot?.lookupMaybe(PDFName.of("Subtype"), PDFName) !== PDFName.of("Link")) continue;
    const rect = annot.lookupMaybe(PDFName.of("Rect"), PDFArray);
    if (!rect) continue;
    const y1 = rect.lookup(1, PDFNumber).asNumber();
    const y2 = rect.lookup(3, PDFNumber).asNumber();
    if (y1 >= LAYOUT.linkBand[0] && y2 <= LAYOUT.linkBand[1]) annots.remove(i);
  }
}

/* ------------------------------------------------------------------ */
/* 2. Draw the new contact line                                        */
/* ------------------------------------------------------------------ */

type Seg = { text: string; href?: string };

function segments(c: CvContact): Seg[] {
  const sep: Seg = { text: " | " };
  return [
    { text: c.phones.join(", ") },
    sep,
    { text: c.email, href: `mailto:${c.email}` },
    sep,
    { text: "Portfolio", href: c.portfolio },
    sep,
    { text: "GitHub", href: c.github },
    sep,
    { text: "LinkedIn", href: c.linkedin },
    sep,
    { text: c.location.split(",")[0].trim() },
  ];
}

/**
 * Returns a copy of the CV whose contact line (phones, email, portfolio, GitHub, LinkedIn,
 * location) is rebuilt from `contact`. The original file is never modified.
 */
export async function buildCv(
  pdf: ArrayBuffer | Uint8Array,
  contact: CvContact = cvContact()
): Promise<Uint8Array> {
  assertWebUrl("portfolio", contact.portfolio);
  assertWebUrl("GitHub", contact.github);
  assertWebUrl("LinkedIn", contact.linkedin);

  const doc = await PDFDocument.load(pdf, { updateMetadata: false });
  const page = doc.getPage(0);

  if (stripOldContactLine(doc, page) === 0) {
    throw new Error(
      "Contact line not found in the CV. If you re-exported the CV, update LAYOUT in src/lib/cvLink.ts."
    );
  }
  removeOldLinks(doc, page);

  const font = await doc.embedFont(StandardFonts.Helvetica);
  const segs = segments(contact);

  // Shrink the type a little if long details would run off the page.
  let size = LAYOUT.fontSize;
  const width = (s: number) => segs.reduce((w, g) => w + font.widthOfTextAtSize(g.text, s), 0);
  while (width(size) > LAYOUT.maxWidth && size > LAYOUT.minFontSize) size -= 0.1;

  let x = LAYOUT.centerX - width(size) / 2;
  const y = LAYOUT.baselineY;
  const links: PDFRef[] = [];

  for (const seg of segs) {
    const w = font.widthOfTextAtSize(seg.text, size);
    page.drawText(seg.text, { x, y, size, font, color: seg.href ? BLUE : BLACK });

    if (seg.href) {
      page.drawRectangle({ x, y: y - 1.68, width: w, height: 0.6, color: BLUE, borderWidth: 0 });
      const link = doc.context.obj({
        Type: "Annot",
        Subtype: "Link",
        Rect: [x, y - 3, x + w, y + size],
        Border: [0, 0, 0],
        A: { Type: "Action", S: "URI", URI: PDFString.of(seg.href) },
      });
      links.push(doc.context.register(link));
    }
    x += w;
  }

  let annots = page.node.lookupMaybe(PDFName.of("Annots"), PDFArray);
  if (!annots) {
    annots = doc.context.obj([]) as PDFArray;
    page.node.set(PDFName.of("Annots"), annots);
  }
  for (const ref of links) annots.push(ref);

  return doc.save();
}

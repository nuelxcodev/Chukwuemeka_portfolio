import {
  PDFArray,
  PDFDocument,
  PDFFont,
  PDFName,
  PDFString,
  StandardFonts,
  rgb,
} from "pdf-lib";
import { CONTACT } from "@/data/contact";
import { CV } from "@/data/cv";
import { EARLIER_WORK, EDUCATION, EXPERIENCE, PROJECTS, SITE, STACK } from "@/data/site";

/** Filename the visitor's browser saves the CV as. */
export const CV_FILENAME = "cv.pdf";

export interface CvContact {
  email: string;
  phones: readonly string[];
  github: string;
  linkedin: string;
  portfolio: string;
  location: string;
}

/** Contact details straight from src/data/contact.ts (portfolio can be overridden with the live address). */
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

/* ------------------------------------------------------------------ */
/* Design tokens                                                       */
/* ------------------------------------------------------------------ */

const PAGE_W = 595.32; // A4
const PAGE_H = 841.92;
const M = { left: 40, right: 40, top: 38, bottom: 34 };
const LEFT = M.left;
const RIGHT = PAGE_W - M.right;
const WIDTH = RIGHT - LEFT;

const ACCENT = rgb(0.08, 0.2, 0.4); // deep navy, used sparingly
const INK = rgb(0.1, 0.1, 0.11);
const MUTED = rgb(0.38, 0.39, 0.42);
const HAIR = rgb(0.8, 0.82, 0.85);
const TINT = rgb(0.94, 0.95, 0.97);

/* ------------------------------------------------------------------ */
/* Small layout engine: rows -> blocks (kept together) -> pages        */
/* ------------------------------------------------------------------ */

type Page = ReturnType<PDFDocument["getPage"]>;
interface Row {
  h: number;
  draw: (page: Page, top: number) => void;
}
type Block = Row[];

interface Fonts {
  regular: PDFFont;
  bold: PDFFont;
  italic: PDFFont;
}

/** Standard PDF fonts only draw WinAnsi characters; anything else becomes "?" instead of crashing. */
function makeSafe(font: PDFFont) {
  const ok = new Set(font.getCharacterSet());
  return (s: string) =>
    Array.from(s.replace(/\u00a0/g, " "))
      .map((ch) => (ok.has(ch.codePointAt(0)!) ? ch : "?"))
      .join("");
}

function wrap(text: string, font: PDFFont, size: number, firstW: number, restW: number): string[] {
  const lines: string[] = [];
  let line = "";
  let limit = firstW;
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (line && font.widthOfTextAtSize(next, size) > limit) {
      lines.push(line);
      line = word;
      limit = restW;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [""];
}

const host = (url: string) => url.replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/+$/, "");
const dates = (s: string) => s.replace(/\s*[—–-]\s*/g, " – ");

function addUriLink(doc: PDFDocument, page: Page, rect: [number, number, number, number], uri: string) {
  const link = doc.context.obj({
    Type: "Annot",
    Subtype: "Link",
    Rect: rect,
    Border: [0, 0, 0],
    A: { Type: "Action", S: "URI", URI: PDFString.of(uri) },
  });
  let annots = page.node.lookupMaybe(PDFName.of("Annots"), PDFArray);
  if (!annots) {
    annots = doc.context.obj([]) as PDFArray;
    page.node.set(PDFName.of("Annots"), annots);
  }
  annots.push(doc.context.register(link));
}

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */

/** Projects to show, in the order set in cv.ts (or site order when none is set). */
function chosenProjects() {
  if (!CV.projectIds) return [...PROJECTS];
  return CV.projectIds.flatMap((id) => PROJECTS.filter((p) => p.id === id));
}

interface Options {
  size: number; // body font size
  earlierWork: boolean;
  projectCount: number;
}

function buildBlocks(doc: PDFDocument, f: Fonts, contact: CvContact, o: Options): Block[] {
  const safe = makeSafe(f.regular);
  const S = o.size;
  const lead = S * 1.3;

  const draw = (page: Page, s: string, x: number, y: number, font: PDFFont, size: number, color = INK) =>
    page.drawText(safe(s), { x, y, size, font, color });
  const base = (top: number, size: number, leading: number) => top - size * 0.8 - (leading - size) / 2;
  const widthOf = (font: PDFFont, size: number, s: string) => font.widthOfTextAtSize(safe(s), size);

  const drawRight = (page: Page, s: string, y: number, font: PDFFont, size: number, color = MUTED) => {
    const w = widthOf(font, size, s);
    draw(page, s, RIGHT - w, y, font, size, color);
  };

  const drawLink = (page: Page, label: string, url: string, y: number, size: number, rightAligned: boolean, xLeft = 0) => {
    const w = widthOf(f.regular, size, label);
    const x = rightAligned ? RIGHT - w : xLeft;
    draw(page, label, x, y, f.regular, size, ACCENT);
    addUriLink(doc, page, [x, y - 2.5, x + w, y + size], url);
    return w;
  };

  const gap = (h: number): Row => ({ h, draw: () => {} });

  /** Wrapped paragraph; `label` is a bold lead-in; `hang` indents continuation lines under the label. */
  const para = (
    text: string,
    font: PDFFont,
    size: number,
    x: number,
    color = INK,
    leading = lead,
    label?: string,
    hang = false
  ): Row[] => {
    const labelW = label ? widthOf(f.bold, size, label) : 0;
    const lines = wrap(safe(text), font, size, RIGHT - x - labelW, RIGHT - x - (hang ? labelW : 0));
    return lines.map((line, i) => ({
      h: leading,
      draw: (page, top) => {
        const y = base(top, size, leading);
        if (i === 0) {
          if (label) draw(page, label, x, y, f.bold, size, INK);
          draw(page, line, x + labelW, y, font, size, color);
        } else {
          draw(page, line, x + (hang ? labelW : 0), y, font, size, color);
        }
      },
    }));
  };

  const bullets = (items: readonly string[]): Row[] =>
    items.flatMap((text) =>
      wrap(safe(text), f.regular, S, RIGHT - (LEFT + 14), RIGHT - (LEFT + 14)).map<Row>((line, i) => ({
        h: lead,
        draw: (page, top) => {
          const y = base(top, S, lead);
          if (i === 0) draw(page, "\u2022", LEFT + 4, y, f.regular, S, MUTED);
          draw(page, line, LEFT + 14, y, f.regular, S);
        },
      }))
    );

  const section = (title: string, items: Block[]): Block[] => {
    const heading: Row[] = [
      {
        h: S * 1.15 + 9,
        draw: (page, top) => {
          const size = S + 0.5;
          draw(page, title, LEFT, top - size - 1.5, f.bold, size, ACCENT);
          page.drawRectangle({ x: LEFT, y: top - size - 5, width: WIDTH, height: 0.6, color: HAIR, borderWidth: 0 });
        },
      },
    ];
    return items.map((b, i) => (i === 0 ? [...heading, ...b] : b));
  };

  const blocks: Block[] = [];

  /* ---- header ---- */
  const header: Block = [];
  header.push({
    h: 31,
    draw: (page, top) => draw(page, SITE.fullName, LEFT, top - 24, f.bold, 26, ACCENT),
  });
  header.push({
    h: S * 1.9,
    draw: (page, top) => draw(page, CV.headline, LEFT, top - S * 1.2 - 1, f.regular, S + 2.4, INK),
  });

  type Seg = { text: string; href?: string };
  const phone = contact.phones.join("  |  ");
  const segs: Seg[] = [
    { text: CV.locationLine },
    { text: phone },
    { text: contact.email, href: `mailto:${contact.email}` },
    { text: host(contact.linkedin), href: contact.linkedin },
    { text: host(contact.github), href: contact.github },
    { text: host(contact.portfolio), href: contact.portfolio },
  ];
  // Flow segments onto lines separated by " | ", wrapping between segments.
  const sepW = widthOf(f.regular, S, "  |  ");
  const lines: Seg[][] = [[]];
  let used = 0;
  for (const seg of segs) {
    const w = widthOf(f.regular, S, seg.text);
    const add = (lines[lines.length - 1].length ? sepW : 0) + w;
    if (lines[lines.length - 1].length && used + add > WIDTH) {
      lines.push([seg]);
      used = w;
    } else {
      lines[lines.length - 1].push(seg);
      used += add;
    }
  }
  lines.forEach((line) =>
    header.push({
      h: lead + 0.5,
      draw: (page, top) => {
        const y = base(top, S, lead);
        let x = LEFT;
        line.forEach((seg, i) => {
          if (i > 0) {
            draw(page, "  |  ", x, y, f.regular, S, MUTED);
            x += sepW;
          }
          if (seg.href) x += drawLink(page, seg.text, seg.href, y, S, false, x);
          else {
            draw(page, seg.text, x, y, f.regular, S, INK);
            x += widthOf(f.regular, S, seg.text);
          }
        });
      },
    })
  );
  if (SITE.openToWork) {
    header.push({
      h: lead + 0.5,
      draw: (page, top) => draw(page, SITE.statusText, LEFT, base(top, S, lead), f.italic, S, MUTED),
    });
  }
  header.push(gap(7));
  if (CV.highlights.length) {
    const text = CV.highlights.join("   \u2022   ");
    // never let the strip run past the box: shrink the type until it fits
    let stripSize = S;
    while (stripSize > 7 && widthOf(f.bold, stripSize, text) > WIDTH - 20) stripSize -= 0.2;
    header.push({
      h: lead + 10,
      draw: (page, top) => {
        page.drawRectangle({ x: LEFT, y: top - lead - 8, width: WIDTH, height: lead + 8, color: TINT, borderWidth: 0 });
        draw(page, text, LEFT + 10, base(top - 4, stripSize, lead), f.bold, stripSize, ACCENT);
      },
    });
    header.push(gap(4));
  }
  blocks.push(header);

  /* ---- summary ---- */
  blocks.push(...section("PROFESSIONAL SUMMARY", [[...para(CV.summary, f.regular, S, LEFT), gap(6)]]));

  /* ---- skills ---- */
  blocks.push(
    ...section("TECHNICAL SKILLS", [
      [
        ...(CV.skills ?? STACK).flatMap((g) => para(g.items.join(", "), f.regular, S, LEFT, INK, lead, `${g.group}: `, true)),
        gap(6),
      ],
    ])
  );

  /* ---- experience ---- */
  const jobs: Block[] = EXPERIENCE.map((job) => {
    const rows: Row[] = [];
    rows.push({
      h: lead + 1,
      draw: (page, top) => {
        const y = base(top, S + 0.6, lead + 1);
        draw(page, job.role, LEFT, y, f.bold, S + 0.6, INK);
        drawRight(page, dates(job.period), y, f.regular, S, MUTED);
      },
    });
    rows.push({
      h: lead,
      draw: (page, top) => {
        const y = base(top, S, lead);
        draw(page, job.company, LEFT, y, f.bold, S, ACCENT);
        const w = widthOf(f.bold, S, job.company);
        draw(page, `  |  ${job.location}`, LEFT + w, y, f.regular, S, MUTED);
      },
    });
    rows.push(...bullets(CV.experience?.[job.company] ?? job.points));
    if (CV.showJobTechnologies && job.tags.length) {
      rows.push(...para(job.tags.join(", "), f.italic, S, LEFT, MUTED, lead, "Technologies: ", true));
    }
    rows.push(gap(7));
    return rows;
  });
  blocks.push(...section("PROFESSIONAL EXPERIENCE", jobs));

  /* ---- projects ---- */
  const chosen = chosenProjects().slice(0, o.projectCount);
  const projectBlocks: Block[] = chosen.map((p) => {
    const rows: Row[] = [];
    rows.push({
      h: lead + 1,
      draw: (page, top) => {
        const y = base(top, S + 0.6, lead + 1);
        draw(page, p.title, LEFT, y, f.bold, S + 0.6, INK);
        const tw = widthOf(f.bold, S + 0.6, p.title);
        draw(page, `  |  ${p.role}`, LEFT + tw, y, f.regular, S, MUTED);
        if (p.href) drawLink(page, host(p.href), p.href, y, S, true);
      },
    });
    rows.push({
      h: lead,
      draw: (page, top) => draw(page, p.kicker, LEFT, base(top, S, lead), f.italic, S, MUTED),
    });
    rows.push(...bullets(p.highlights));
    rows.push(...para(p.stack.join(", "), f.italic, S, LEFT, MUTED, lead, "Technologies: ", true));
    rows.push(gap(7));
    return rows;
  });

  if (o.earlierWork && CV.showEarlierWork && EARLIER_WORK.length) {
    const rows: Row[] = [
      {
        h: lead + 1,
        draw: (page, top) => draw(page, "Earlier projects", LEFT, base(top, S, lead + 1), f.bold, S, ACCENT),
      },
    ];
    EARLIER_WORK.forEach((e) => {
      rows.push({
        h: lead + 1,
        draw: (page, top) => {
          const y = base(top, S + 0.6, lead + 1);
          draw(page, e.title, LEFT, y, f.bold, S + 0.6, INK);
          const tw = widthOf(f.bold, S + 0.6, e.title);
          draw(page, `  |  ${e.role}, ${e.year}`, LEFT + tw, y, f.regular, S, MUTED);
          if (e.href) drawLink(page, host(e.href), e.href, y, S, true);
        },
      });
      rows.push(...para(`${e.summary}`, f.regular, S, LEFT));
      rows.push(...para(e.stack.replace(/\s*·\s*/g, ", "), f.italic, S, LEFT, MUTED, lead, "Technologies: ", true));
      rows.push(gap(5));
    });
    projectBlocks.push(rows);
  }
  if (projectBlocks.length) blocks.push(...section("PROJECTS", projectBlocks));

  /* ---- education ---- */
  blocks.push(
    ...section("EDUCATION", [
      [
        {
          h: lead + 1,
          draw: (page, top) => {
            const y = base(top, S + 0.6, lead + 1);
            draw(page, EDUCATION.school, LEFT, y, f.bold, S + 0.6, INK);
            drawRight(page, EDUCATION.status, y, f.regular, S, INK);
          },
        },
        {
          h: lead,
          draw: (page, top) => draw(page, EDUCATION.program, LEFT, base(top, S, lead), f.italic, S, MUTED),
        },
      ],
    ])
  );

  return blocks;
}

/** Places blocks on pages top to bottom; a block never splits across pages. */
function paginate(blocks: Block[]) {
  const placements: { page: number; top: number; row: Row }[] = [];
  const top0 = PAGE_H - M.top;
  let page = 0;
  let y = top0;
  for (const block of blocks) {
    const height = block.reduce((s, r) => s + r.h, 0);
    if (y !== top0 && y - height < M.bottom) {
      page++;
      y = top0;
    }
    for (const row of block) {
      placements.push({ page, top: y, row });
      y -= row.h;
    }
  }
  return { pages: page + 1, placements };
}

/* ------------------------------------------------------------------ */
/* Build                                                               */
/* ------------------------------------------------------------------ */

/**
 * Builds the whole CV from src/data (contact.ts, site.ts, cv.ts). Single column, real text,
 * standard fonts, standard section headings: what applicant tracking systems parse best.
 */
export async function buildCv(contact: CvContact = cvContact()): Promise<Uint8Array> {
  for (const [label, url] of [["portfolio", contact.portfolio], ["GitHub", contact.github], ["LinkedIn", contact.linkedin]]) {
    let ok = false;
    try {
      const u = new URL(url);
      ok = u.protocol === "http:" || u.protocol === "https:";
    } catch {}
    if (!ok) throw new Error(`Invalid ${label} URL in contact.ts: ${url}`);
  }

  const doc = await PDFDocument.create();
  const f: Fonts = {
    regular: await doc.embedFont(StandardFonts.Helvetica),
    bold: await doc.embedFont(StandardFonts.HelveticaBold),
    italic: await doc.embedFont(StandardFonts.HelveticaOblique),
  };

  // Try the full CV at a comfortable size; shrink the type a little; only then drop optional items.
  const total = chosenProjects().length;
  const attempts: Omit<Options, "size">[] = [{ earlierWork: true, projectCount: total }, { earlierWork: false, projectCount: total }];
  for (let n = total - 1; n >= 1; n--) attempts.push({ earlierWork: false, projectCount: n });

  let plan: ReturnType<typeof paginate> | undefined;
  search: for (const a of attempts) {
    for (let size = 10; size >= 8.4; size -= 0.2) {
      const p = paginate(buildBlocks(doc, f, contact, { ...a, size }));
      if (p.pages <= CV.maxPages) {
        plan = p;
        break search;
      }
    }
  }
  if (!plan) throw new Error(`The CV does not fit in ${CV.maxPages} pages.`);

  const pages = Array.from({ length: plan.pages }, () => doc.addPage([PAGE_W, PAGE_H]));
  for (const { page, top, row } of plan.placements) row.draw(pages[page], top);

  // Metadata recruiters' systems and search tools read.
  doc.setTitle(`${SITE.fullName} - CV`);
  doc.setAuthor(SITE.fullName);
  doc.setSubject(`${SITE.role} CV`);
  doc.setKeywords((CV.skills ?? STACK).flatMap((g) => [...g.items]));
  doc.setCreator("Portfolio CV builder");
  doc.setProducer("pdf-lib");
  doc.catalog.set(PDFName.of("Lang"), PDFString.of("en-US"));
  try {
    doc.catalog.getOrCreateViewerPreferences().setDisplayDocTitle(true);
  } catch {}

  return doc.save();
}

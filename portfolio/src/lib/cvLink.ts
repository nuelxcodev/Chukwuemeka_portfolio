import {
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFHexString,
  PDFName,
  PDFString,
} from "pdf-lib";

/** Filename the visitor's browser saves the CV as. */
export const CV_FILENAME = "cv.pdf";

export interface ProfileLinks {
  portfolio: string;
  github: string;
}

export interface SyncResult {
  bytes: Uint8Array;
  updated: number;
  portfolioUpdated: number;
  githubUpdated: number;
}

/**
 * Validates an HTTP/HTTPS URL.
 */
function isValidWebUrl(uri: string): boolean {
  try {
    const url = new URL(uri);
    return (
      url.protocol === "http:" ||
      url.protocol === "https:"
    );
  } catch {
    return false;
  }
}

/**
 * Identifies GitHub hyperlinks.
 */
export function isGitHubUri(uri: string): boolean {
  try {
    const url = new URL(uri);

    return (
      (url.protocol === "http:" ||
        url.protocol === "https:") &&
      /(^|\.)github\.com$/i.test(url.hostname)
    );
  } catch {
    return false;
  }
}

/**
 * Identifies portfolio hyperlinks.
 *
 * GitHub, LinkedIn, Twitter and other known
 * social profiles are excluded.
 */
export function isPortfolioUri(uri: string): boolean {
  try {
    const url = new URL(uri);

    if (
      url.protocol !== "http:" &&
      url.protocol !== "https:"
    ) {
      return false;
    }

    const excludedProfiles =
      /(^|\.)((github\.com|github\.io)|linkedin\.com|x\.com|twitter\.com)$/i;

    return !excludedProfiles.test(url.hostname);
  } catch {
    return false;
  }
}

/**
 * Synchronizes Portfolio and GitHub hyperlinks
 * inside an existing CV PDF.
 *
 * Only hyperlink URI values are modified.
 * Visible text, page content and link positions
 * remain unchanged.
 */
export async function syncProfileLinks(
  pdf: ArrayBuffer | Uint8Array,
  profiles: ProfileLinks
): Promise<SyncResult> {
  // Validate portfolio URL.
  if (!isValidWebUrl(profiles.portfolio)) {
    throw new Error(
      `Invalid portfolio URL: ${profiles.portfolio}`
    );
  }

  // Validate GitHub URL.
  if (!isValidWebUrl(profiles.github)) {
    throw new Error(
      `Invalid GitHub URL: ${profiles.github}`
    );
  }

  const portfolioUrl = new URL(
    profiles.portfolio
  ).origin;

  const githubUrl = new URL(
    profiles.github
  ).href;

  // Load existing PDF without updating metadata.
  const doc = await PDFDocument.load(pdf, {
    updateMetadata: false,
  });

  let updated = 0;
  let portfolioUpdated = 0;
  let githubUpdated = 0;

  // Scan every page.
  for (const page of doc.getPages()) {
    const annotations = page.node.lookupMaybe(
      PDFName.of("Annots"),
      PDFArray
    );

    if (!annotations) continue;

    // Scan every annotation.
    for (const ref of annotations.asArray()) {
      const annotation = doc.context.lookupMaybe(
        ref,
        PDFDict
      );

      // Only process clickable links.
      if (
        annotation?.lookupMaybe(
          PDFName.of("Subtype"),
          PDFName
        ) !== PDFName.of("Link")
      ) {
        continue;
      }

      const action = annotation.lookupMaybe(
        PDFName.of("A"),
        PDFDict
      );

      const uri = action?.lookupMaybe(
        PDFName.of("URI"),
        PDFString,
        PDFHexString
      );

      if (!action || !uri) continue;

      const currentUri = uri.decodeText();

      // Synchronize GitHub hyperlink.
      if (isGitHubUri(currentUri)) {
        action.set(
          PDFName.of("URI"),
          PDFString.of(githubUrl)
        );

        githubUpdated++;
        updated++;

        continue;
      }

      // Synchronize Portfolio hyperlink.
      if (isPortfolioUri(currentUri)) {
        action.set(
          PDFName.of("URI"),
          PDFString.of(portfolioUrl)
        );

        portfolioUpdated++;
        updated++;
      }
    }
  }

  // Ensure both expected links were found.
  if (portfolioUpdated === 0) {
    throw new Error(
      "Portfolio hyperlink not found in CV."
    );
  }

  if (githubUpdated === 0) {
    throw new Error(
      "GitHub hyperlink not found in CV."
    );
  }

  // Return modified PDF.
  return {
    bytes: await doc.save(),
    updated,
    portfolioUpdated,
    githubUpdated,
  };
}
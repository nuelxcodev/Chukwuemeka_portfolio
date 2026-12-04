"use client";

import type { MouseEvent, ReactNode } from "react";
import { CV_FILENAME, syncPortfolioLink } from "@/lib/cvLink";

/** Pristine, unmodified CV (the file in private/ is never changed). */
const ORIGINAL_CV_URL = "/api/cv?raw=1";

function save(href: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = CV_FILENAME;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/**
 * Download CV button. On click it loads the original CV, points its Portfolio hyperlink at
 * window.location.origin, and downloads the result as cv.pdf, so the link always matches the
 * domain the visitor is on. If anything fails it falls back to the plain link (/Chukwuemeka_Ekine_CV.pdf),
 * which the server serves with the same rewrite, so the visitor always gets a CV.
 */
export function DownloadCvButton({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  async function onClick(e: MouseEvent<HTMLAnchorElement>) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    try {
      const res = await fetch(ORIGINAL_CV_URL, { cache: "no-store" });
      if (!res.ok) throw new Error(`CV request failed: ${res.status}`);
      const { bytes } = await syncPortfolioLink(await res.arrayBuffer(), window.location.origin);
      const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" }));
      save(url);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      console.error("Could not sync CV link in the browser, using server copy instead.", err);
      save(href);
    }
  }

  return <a href={href} download={CV_FILENAME} onClick={onClick} className={className}>{children}</a>;
}

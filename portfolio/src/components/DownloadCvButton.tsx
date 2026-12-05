"use client";

import type { MouseEvent, ReactNode } from "react";
import { CV_FILENAME, buildCv, cvContact } from "@/lib/cvLink";

/** Pristine, unmodified CV. */
const ORIGINAL_CV_URL = "/api/cv?raw=1";

function save(href: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = CV_FILENAME;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function DownloadCvButton({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  async function onClick(e: MouseEvent<HTMLAnchorElement>) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();

    let objectUrl: string | undefined;
    try {
      const res = await fetch(ORIGINAL_CV_URL, { cache: "no-store" });
      if (!res.ok) throw new Error(`CV request failed: ${res.status}`);

      // Contact details come from src/data/contact.ts; the portfolio link is the address
      // the visitor is on right now.
      const bytes = await buildCv(await res.arrayBuffer(), cvContact(window.location.origin));

      objectUrl = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" }));
      save(objectUrl);
    } catch (err) {
      console.error("Could not build the CV in the browser. Using the server copy instead.", err);
      save(href);
    } finally {
      if (objectUrl) window.setTimeout(() => URL.revokeObjectURL(objectUrl!), 1000);
    }
  }

  return (
    <a href={href} download={CV_FILENAME} onClick={onClick} className={className}>
      {children}
    </a>
  );
}

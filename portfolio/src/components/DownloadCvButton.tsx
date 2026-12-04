"use client";

import type { MouseEvent, ReactNode } from "react";
import { CV_FILENAME, syncProfileLinks } from "@/lib/cvLink";

/** Pristine, unmodified CV. */
const ORIGINAL_CV_URL = "/api/cv?raw=1";

/**
 * GitHub profile URL.
 * Update this whenever your GitHub profile changes.
 */
export const GITHUB_URL = "https://github.com/nuelxcodev";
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
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return;
    }

    e.preventDefault();

    let objectUrl: string | undefined;

    try {
      const res = await fetch(ORIGINAL_CV_URL, {
        cache: "no-store",
      });

      if (!res.ok) {
        throw new Error(`CV request failed: ${res.status}`);
      }

      const originalPdf = await res.arrayBuffer();

      const { bytes } = await syncProfileLinks(
        originalPdf,
        {
          portfolio: window.location.origin,
          github: GITHUB_URL,
        }
      );

      objectUrl = URL.createObjectURL(
        new Blob([bytes as BlobPart], {
          type: "application/pdf",
        })
      );

      save(objectUrl);

    } catch (err) {
      console.error(
        "Could not synchronize CV links. Using server copy instead.",
        err
      );

      save(href);

    } finally {
      if (objectUrl) {
        window.setTimeout(() => {
          URL.revokeObjectURL(objectUrl!);
        }, 1000);
      }
    }
  }

  return (
    <a
      href={href}
      download={CV_FILENAME}
      onClick={onClick}
      className={className}
    >
      {children}
    </a>
  );
}
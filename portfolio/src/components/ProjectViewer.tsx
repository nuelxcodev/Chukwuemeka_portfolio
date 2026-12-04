"use client";

import Image from "next/image";
import { useState } from "react";
import type { Shots } from "@/data/site";

type Mode = "desktop" | "mobile";

/** Screenshot viewer: Desktop / Mobile toggle, arrows, thumbnails, arrow-key support. */
export function ProjectViewer({ title, shots }: { title: string; shots: Shots }) {
  const modes = (["desktop", "mobile"] as Mode[]).filter((m) => shots[m]?.length);
  const [mode, setMode] = useState<Mode>(modes[0]);
  const [i, setI] = useState(0);
  const list = shots[mode]!;
  const cur = list[i];
  const tall = cur.height / cur.width > 1.9; /* modern full-screen iPhone ratio vs 16:9 screenshots */
  const go = (n: number) => setI((n + list.length) % list.length);
  const pick = (m: Mode) => { setMode(m); setI(0); };
  const ctl = "border border-ink px-3 py-1.5 text-sm transition-colors hover:bg-ink hover:text-paper";

  return (
    <div
      role="group" aria-label={`${title} screenshots`}
      onKeyDown={(e) => { if (e.key === "ArrowRight") go(i + 1); if (e.key === "ArrowLeft") go(i - 1); }}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        {modes.length > 1 ? (
          <div className="inline-flex border border-ink" role="group" aria-label="Screen size">
            {modes.map((m) => (
              <button key={m} type="button" onClick={() => pick(m)} aria-pressed={mode === m}
                className={`px-4 py-1.5 text-sm capitalize transition-colors ${mode === m ? "bg-ink text-paper" : "bg-paper hover:bg-wash"}`}>
                {m === "desktop" ? "Wide screen" : "Mobile"}
              </button>
            ))}
          </div>
        ) : <span className="text-sm text-mute">{mode === "desktop" ? "Wide screen" : "Mobile"} view</span>}
        {list.length > 1 && (
          <div className="flex items-center gap-2">
            <span className="text-sm tabular-nums text-mute" aria-live="polite">{i + 1} / {list.length}</span>
            <button type="button" className={ctl} onClick={() => go(i - 1)} aria-label="Previous image">Prev</button>
            <button type="button" className={ctl} onClick={() => go(i + 1)} aria-label="Next image">Next</button>
          </div>
        )}
      </div>

      {mode === "desktop" ? (
        <div className="flex aspect-[16/11] flex-col bg-paper">
          <div className="flex h-8 shrink-0 items-center gap-2 px-3" aria-hidden>
            <span className="size-2 rounded-full border border-ink" /><span className="size-2 rounded-full border border-ink" />
            <span className="ml-3 truncate text-xs text-mute">{shots.host}</span>
          </div>
          <div className="relative min-h-0 flex-1">
            <Image key={cur.src} src={cur.src} alt={cur.alt} fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover object-top" />
          </div>
        </div>
      ) : (
        <div className="flex justify-center py-3">
          {/* iPhone: titanium rim, side buttons, Dynamic Island, home indicator */}
          <div className="relative w-[13.5rem]">
            {[["left", 76, 20], ["left", 112, 36], ["left", 158, 36], ["right", 124, 58]].map(([side, top, h]) => (
              <span key={`${side}${top}`} aria-hidden style={{ top, height: h }}
                className={`absolute w-[3px] bg-[#4a4a4e] ${side === "left" ? "-left-[3px] rounded-l" : "-right-[3px] rounded-r"}`} />
            ))}
            <div className="rounded-[2.2rem] p-[2px] bg-[linear-gradient(180deg,#6b6b70,#2b2b2d_50%,#6b6b70)]">
              <div className={`relative rounded-[2.1rem] bg-black ${tall ? "p-[7px]" : "px-[7px] pb-[30px] pt-[34px]"}`}>
                <span aria-hidden className={`absolute left-1/2 z-10 h-[22px] w-[34%] -translate-x-1/2 rounded-full bg-black ${tall ? "top-[15px]" : "top-[8px]"}`} />
                <div className="relative overflow-hidden rounded-[1.7rem] bg-paper" style={{ aspectRatio: `${cur.width} / ${cur.height}` }}>
                  <Image key={cur.src} src={cur.src} alt={cur.alt} fill sizes="220px" className="object-cover object-top" />
                  {tall && <span aria-hidden className="absolute bottom-[7px] left-1/2 h-1 w-[34%] -translate-x-1/2 rounded-full bg-white mix-blend-difference" />}
                </div>
                {!tall && <span aria-hidden className="absolute bottom-[11px] left-1/2 h-1 w-[34%] -translate-x-1/2 rounded-full bg-white/50" />}
              </div>
            </div>
          </div>
        </div>
      )}

      {cur.label && <p className="mt-3 text-center text-sm font-medium">{cur.label}</p>}
      {list.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {list.map((s, n) => (
            <button key={s.src} type="button" onClick={() => setI(n)} aria-label={`Show image ${n + 1}`} aria-current={n === i}
              className={`relative overflow-hidden border ${mode === "mobile" ? "h-16 w-8" : "h-14 w-20"} ${n === i ? "border-2 border-ink" : "border-line opacity-60 hover:opacity-100"}`}>
              <Image src={s.src} alt="" fill sizes="80px" className="object-cover object-top" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

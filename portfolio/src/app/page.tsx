import { ABOUT, EDUCATION, EARLIER_WORK, EXPERIENCE, EXPERIENCE_VISIBLE, PROJECTS_VISIBLE, HERO, PROJECTS, SITE, STACK } from "@/data/site";
import { GALLERY, PORTRAIT } from "@/data/photos";
import { Photo } from "@/components/Photo";
import { ProjectViewer } from "@/components/ProjectViewer";
import { DownloadCvButton } from "@/components/DownloadCvButton";
import { ThemeToggle } from "@/components/ThemeToggle";

const wrap = "mx-auto w-full max-w-6xl px-6 md:px-10";
const h2 = "font-display text-4xl font-semibold tracking-tight md:text-6xl";
const btn = "inline-flex items-center justify-center border border-ink px-6 py-3 text-sm font-medium transition-colors";

export default function Page() {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
        <nav className={`${wrap} flex h-16 items-center justify-between`} aria-label="Primary">
          <a href="#top" className="font-display text-lg font-semibold">CE.</a>
          <ul className="hidden gap-8 text-sm md:flex">
            {["about", "work", "experience", "stack", "contact"].map((s) => (
              <li key={s}><a href={`#${s}`} className="capitalize hover:underline underline-offset-8">{s}</a></li>
            ))}
          </ul>
          <div className="flex items-stretch gap-3">
            <ThemeToggle />
            <DownloadCvButton href={SITE.cv} className={`${btn} bg-ink text-paper hover:bg-paper hover:text-ink py-2`}>Download CV</DownloadCvButton>
          </div>
        </nav>
      </header>

      <main id="main">
        {/* HERO */}
        <section id="top" className={`${wrap} grid gap-12 pb-20 pt-14 [&>*]:min-w-0 md:grid-cols-[1.25fr_1fr] md:items-end md:pt-24`}>
          <div className="@container">
            {SITE.openToWork && (
              <p className="mb-8 inline-flex items-center gap-2 border border-ink px-3 py-1 text-sm">
                <span className="size-2 rounded-full bg-ink" aria-hidden />{SITE.statusText}
              </p>
            )}
            <h1 className="font-display text-[clamp(2.4rem,11.5vw,4rem)] font-semibold leading-[.95] tracking-tight md:text-[13cqw]">
              Chukwuemeka<br />Ekine
            </h1>
            <p className="mt-8 max-w-xl text-xl leading-snug md:text-2xl">
              {HERO.line}
            </p>
            <p className="mt-4 text-mute">Currently {EXPERIENCE[0].role} at {SITE.company}, {SITE.location}.</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href="#work" className={`${btn} bg-ink text-paper hover:bg-paper hover:text-ink`}>See my work</a>
              <a href={`mailto:${SITE.email}`} className={`${btn} hover:bg-ink hover:text-paper`}>Email me</a>
            </div>
          </div>
          <Photo {...PORTRAIT} priority className="aspect-[4/5] w-full" />
        </section>

        {/* FACT BAR */}
        <section aria-label="At a glance" className="border-y border-ink">
          <dl className={`${wrap} grid grid-cols-2 gap-px md:grid-cols-4`}>
            {[
              ["5+", "years building"], ["5", "engineering teams"],
              ["3", "platforms: web, mobile, desktop"], ["WAT", "Lagos, Nigeria (UTC+1)"],
            ].map(([v, l]) => (
              <div key={l} className="py-6 md:py-8"><dt className="font-display text-4xl font-semibold">{v}</dt><dd className="text-sm text-mute">{l}</dd></div>
            ))}
          </dl>
        </section>

        {/* ABOUT + PHOTOS */}
        <section id="about" className={`${wrap} py-24 md:py-32`}>
          <h2 className={h2}>Mobile first,<br />full-stack capable.</h2>
          <div className="mt-12 grid gap-10 md:grid-cols-[1fr_1.2fr]">
            <p className="text-sm text-mute">{EDUCATION.program}, {EDUCATION.short} ({EDUCATION.status.toLowerCase()})</p>
            <div className="max-w-prose space-y-5 text-lg leading-relaxed">
              {ABOUT.paragraphs.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}
            </div>
          </div>
          <div className="mt-16 grid grid-cols-1 gap-3 sm:grid-cols-3" aria-label="Photos">
            {GALLERY.map((g) => (
              <figure key={g.file} className="relative">
                <Photo file={g.file} alt={g.alt} className="aspect-[4/5] w-full" />
                <figcaption className="absolute bottom-0 left-0 bg-paper px-3 py-1 text-xs font-medium">{g.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* WORK */}
        <section id="work" className="border-t border-ink bg-wash py-24 md:py-32">
          <div className={wrap}>
            <h2 className={h2}>Selected work</h2>
            <div className="mt-12 border-t border-ink">
              {PROJECTS.map((p, i) => {
                const title = (
                  <span>
                    <span className="flex items-center gap-3">
                      <span className="font-display text-2xl font-semibold md:text-4xl">{p.title}</span>
                      {p.badge && <span className="border border-ink px-2 py-0.5 text-xs">{p.badge}</span>}
                    </span>
                    <span className="mt-1 block text-sm text-mute">{p.kicker}</span>
                  </span>
                );
                const body = (
                  <div className={`grid gap-10 pb-12 pt-6 [&>*]:min-w-0 ${p.shots ? "md:grid-cols-2" : ""}`}>
                    {p.shots && <ProjectViewer title={p.title} shots={p.shots} />}
                    <div className="max-w-2xl">
                      <p className="leading-relaxed">{p.summary}</p>
                      <ul className="mt-5 space-y-2 border-t border-ink pt-5 text-sm">
                        {p.highlights.map((h) => <li key={h}>{h}</li>)}
                      </ul>
                      <p className="mt-5 text-sm text-mute">{p.stack.join(", ")}</p>
                      {p.href && <a href={p.href} target="_blank" rel="noreferrer" className={`${btn} mt-6 hover:bg-ink hover:text-paper`}>Visit live site</a>}
                    </div>
                  </div>
                );
                /* the three most recent projects are always open; older ones fold away */
                return i < PROJECTS_VISIBLE ? (
                  <div key={p.id} className="border-b border-line pt-8">
                    {title}
                    {body}
                  </div>
                ) : (
                  <details key={p.id} className="group border-b border-line">
                    <summary className="flex items-center justify-between gap-4 py-6 hover:bg-paper">
                      {title}
                      <span className="plus text-3xl" aria-hidden>+</span>
                    </summary>
                    {body}
                  </details>
                );
              })}
            </div>
            <h3 className="mt-24 font-display text-2xl font-semibold">Earlier work</h3>
            <div className="mt-4 border-t border-ink">
              {EARLIER_WORK.map((w) => (
                <details key={w.title} className="border-b border-line">
                  <summary className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-4 hover:bg-paper md:grid-cols-[2fr_1.5fr_auto_auto] md:gap-4">
                    <span className="font-medium">{w.title}</span>
                    <span className="plus text-2xl md:order-last" aria-hidden>+</span>
                    <span className="text-sm text-mute md:text-base">{w.role}</span>
                    <span className="text-sm md:text-base">{w.year}</span>
                  </summary>
                  <div className="max-w-2xl pb-6 pt-1">
                    {"summary" in w && <p className="leading-relaxed">{w.summary}</p>}
                    <p className="mt-3 text-sm text-mute">{w.stack}</p>
                    <a href={w.href} target="_blank" rel="noreferrer" className={`${btn} mt-5 hover:bg-ink hover:text-paper`}>Visit live site</a>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* EXPERIENCE */}
        <section id="experience" className={`${wrap} py-24 md:py-32`}>
          <h2 className={h2}>Experience</h2>
          <div className="mt-12 border-t border-ink">
            {EXPERIENCE.map((j, i) => {
              const head = (
                <>
                  <span className="text-sm text-mute">{j.period}</span>
                  <span><span className="block font-display text-2xl font-semibold">{j.role}</span><span className="text-mute">{j.company}, {j.location}</span></span>
                </>
              );
              const body = (
                <div className="mt-5 md:ml-[33.333%] md:max-w-2xl">
                  <p className="leading-relaxed">{j.summary}</p>
                  <ul className="mt-4 list-disc space-y-2 pl-5 text-sm">{j.points.map((x) => <li key={x}>{x}</li>)}</ul>
                </div>
              );
              const grid = "grid items-start gap-2 md:grid-cols-[1fr_2fr_2rem] md:gap-8";
              /* the two most recent roles are always open; older ones fold away */
              return i < EXPERIENCE_VISIBLE ? (
                <div key={j.role + j.company} className="border-b border-line py-6">
                  <div className={grid}>{head}</div>
                  {body}
                </div>
              ) : (
                <details key={j.role + j.company} className="border-b border-line py-6">
                  <summary className={grid}>{head}<span className="plus hidden justify-self-end text-2xl md:block" aria-hidden>+</span></summary>
                  {body}
                </details>
              );
            })}
          </div>
        </section>

        {/* STACK */}
        <section id="stack" className="border-t border-ink">
          <div className={`${wrap} py-24 md:py-32`}>
            <h2 className={h2}>Stack</h2>
            <dl className="mt-12 border-t border-ink">
              {STACK.map((g) => (
                <div key={g.group} className="grid gap-2 border-b border-line py-5 md:grid-cols-[1fr_3fr] md:gap-8">
                  <dt className="font-medium">{g.group}</dt>
                  <dd className="flex flex-wrap gap-2">{g.items.map((it) => <span key={it} className="border border-ink px-3 py-1 text-sm">{it}</span>)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact" className="on-ink bg-ink text-paper">
          <div className={`${wrap} py-24 md:py-32`}>
            <h2 className="font-display text-[clamp(2.4rem,11vw,3.5rem)] font-semibold leading-[.95] tracking-tight sm:text-6xl md:text-8xl">Let&apos;s build<br />something great.</h2>
            <p className="mt-8 max-w-xl text-lg text-paper/80">Hiring for a junior or mid-level mobile or full-stack role, or have something worth building? Email is the fastest way to reach me.</p>
            <a href={`mailto:${SITE.email}`} className="mt-10 inline-block break-all border-b-2 border-paper pb-1 font-display text-2xl md:text-4xl">{SITE.email}</a>
            <div className="mt-12 flex flex-wrap gap-3 text-sm">
              <a href={SITE.socials.linkedin} target="_blank" rel="noreferrer" className="border border-paper px-5 py-2 hover:bg-paper hover:text-ink">LinkedIn</a>
              <a href={SITE.socials.github} target="_blank" rel="noreferrer" className="border border-paper px-5 py-2 hover:bg-paper hover:text-ink">GitHub</a>
              <DownloadCvButton href={SITE.cv} className="border border-paper px-5 py-2 hover:bg-paper hover:text-ink">Download CV</DownloadCvButton>
            </div>
          </div>
        </section>
      </main>
      <footer className="bg-ink text-paper/60"><p className={`${wrap} border-t border-paper/20 py-6 text-sm`}>© {new Date().getFullYear()} {SITE.fullName}. {SITE.location}.</p></footer>
    </>
  );
}

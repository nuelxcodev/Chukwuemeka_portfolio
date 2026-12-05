import { CONTACT } from "./contact";

/**
 * CV-only settings. Everything else on the CV (experience, projects, skills, education,
 * contact details) is read from site.ts and contact.ts, so editing those updates the CV too.
 */
export const CV = {
  /** Line under your name. Keep it to the roles you want to be hired for. */
  headline: "Backend Engineer · Full-Stack · Mobile",

  /** Shown next to the city. Recruiters filter by time zone. */
  locationLine: `${CONTACT.location} · WAT (UTC+1)`,

  /** Professional summary: 3 to 5 lines work best. Put your strongest, most relevant facts first. */
  summary:
    "Backend-focused software engineer with 5+ years of experience across five engineering teams, building secure REST APIs and full-stack web, mobile and desktop products. Currently leading backend development at Nuel Technologies: Node.js and Express services, MySQL database design, authentication and role-based access control, and the code-review standards the team works to. Also ships React and Next.js interfaces and cross-platform mobile apps in React Native and Flutter. Comfortable owning work end to end, from schema design to deployment, and mentoring other developers.",

  /** Show a "Technologies:" line under each job (helps recruiter keyword searches). */
  showJobTechnologies: true,

  /** Project ids (from PROJECTS in site.ts) to show. Leave undefined to show all of them. */
  projectIds: undefined as readonly string[] | undefined,

  /** Show the compact "Earlier projects" list (dropped automatically if the CV would pass 2 pages). */
  showEarlierWork: true,

  /** Hard limit. The CV shrinks its type a little, then drops optional items, to stay within it. */
  maxPages: 2,
} as const;

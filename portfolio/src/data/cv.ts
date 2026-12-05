import { CONTACT } from "./contact";

export interface CvSettings {
  headline: string;
  locationLine: string;
  /** One-line "at a glance" strip under the contact details. */
  highlights: readonly string[];
  summary: string;
  /** Replace the skill groups from site.ts (order matters). Leave undefined to use STACK as is. */
  skills?: readonly { group: string; items: readonly string[] }[];
  /** Tailored bullets per employer (key = company name in site.ts). Missing keys use the bullets from site.ts. */
  experience?: Readonly<Record<string, readonly string[]>>;
  showJobTechnologies: boolean;
  /** Project ids from PROJECTS in site.ts, in the order they should appear. Leave undefined to show all in site order. */
  projectIds?: readonly string[];
  showEarlierWork: boolean;
  /** Hard limit. The CV shrinks its type a little, then drops optional items, to stay within it. */
  maxPages: number;
}

/**
 * CV-only settings. Contact details come from contact.ts and the rest (jobs, projects, skills,
 * education) from site.ts, so editing those updates the CV too. Where this file overrides
 * something (skills, experience bullets), edit it here instead.
 */
export const CV: CvSettings = {
  headline: "Mobile & Full-Stack Developer · React Native · Flutter",

  locationLine: `${CONTACT.location} · WAT (UTC+1)`,

  highlights: [
    "5+ years experience",
    "5 engineering teams",
    "Android, iOS & web",
    "React Native · Flutter · Node.js",
  ],

  summary:
    "Mobile and full-stack developer with 5+ years of experience building cross-platform apps for Android and iOS in React Native and Flutter, plus the web interfaces and REST APIs behind them (React, Next.js, Node.js, Express, MySQL). Built and shipped a React Native sports-betting app as the sole mobile developer at Carrot Suit, and built GigHive, a location-based service marketplace in Flutter. Currently a Backend Engineer at Nuel Technologies, building secure APIs, authentication and role-based access control. Dependable in small, fast-moving teams: comfortable owning a feature from first screen to release, and keen to keep learning.",

  skills: [
    {
      group: "Mobile",
      items: [
        "React Native",
        "Flutter (Dart)",
        "Android & iOS",
        "State management",
        "Real-time data",
        "REST API integration",
        "Authentication & payments",
      ],
    },
    { group: "Languages", items: ["JavaScript (ES6)", "TypeScript", "Dart", "Python", "C#"] },
    { group: "Web & desktop", items: ["React", "Next.js", "Tailwind CSS", "Electron", "Three.js"] },
    {
      group: "Backend & APIs",
      items: ["Node.js", "Express.js", "REST APIs", "Auth & RBAC", "Django", "ASP.NET Core"],
    },
    { group: "Data", items: ["MySQL", "SQL Server", "MongoDB", "Redis"] },
    { group: "Tooling", items: ["Docker", "CI/CD", "Git", "GitHub", "GitLab", "Netlify", "Vercel"] },
  ],

  experience: {
    "Nuel Technologies": [
      "Build and maintain the backend for Nuel's web and mobile products, from database design to production-ready APIs.",
      "Build secure, maintainable RESTful APIs with Node.js and Express.js.",
      "Design and optimise MySQL databases for performance and scalability.",
      "Implement authentication, authorisation and role-based access control.",
      "Plan backend architecture with frontend and mobile developers so APIs and requirements are agreed early.",
    ],
    "iHealth and Wellness": [
      "Built the frontend of an internal admin dashboard with React and Tailwind CSS.",
      "Built role-based interfaces and data-visualisation components that stay responsive on large datasets.",
      "Integrated secure APIs with backend engineers.",
    ],
    "Carrot Suit": [
      "Sole mobile developer: built a sports-betting app from scratch in React Native, shipped to Android and iOS.",
      "Owned the app's architecture, navigation and core user experiences.",
      "Displayed live match data, betting odds and markets from backend APIs, with efficient state management and real-time updates.",
      "Built bet-slip and wager-selection workflows.",
      "Integrated authentication and payments with the backend team, optimised cross-platform performance, and took part in testing, deployment and bug fixing.",
    ],
    "Ochefi Technologies": [
      "Built and maintained full-stack web applications on the MERN stack, including RESTful APIs and their frontend integrations.",
      "Took part in code reviews and followed clean-code practices.",
    ],
    "Naving Technologies": [
      "Built web and mobile applications with React.js, React Native and Node.js.",
      "Helped build and integrate RESTful APIs and worked across the full software development lifecycle.",
    ],
  },

  showJobTechnologies: true,

  // Mobile work first.
  projectIds: ["gighive", "nufy-movies", "matchmind", "nux-express", "data-desktop"],

  showEarlierWork: true,
  maxPages: 2,
};

# Chukwuemeka Ekine: Portfolio v3 (black & white)

Next.js 15 · React 19 · Tailwind v4. No client JS libraries, no WebGL: fast and recruiter-friendly.

    npm install && npm run dev      # http://localhost:3000
    npm run build && npm start

## Add your photos
Drop files into `public/images/` using the names in `src/data/photos.ts`:
`portrait.jpg` (hero, 4:5), `photo-1.jpg` … `photo-4.jpg` (gallery under About).
Missing files show a labelled placeholder. Rename, add or remove gallery slots in `photos.ts`.
Photos render in greyscale to keep the palette strictly black and white.

## Edit content
All copy lives in `src/data/site.ts` (unchanged from v2). Replace `public/Chukwuemeka_Ekine_CV.pdf` to update the CV.

## The CV (generated, never edited by hand)
`cv.pdf` is generated from your site data every time it is downloaded, so it cannot go out of date:

| CV part | Edit it in |
|---|---|
| Name, role, skills, jobs, projects, earlier projects, education | `src/data/site.ts` |
| Email, phones, GitHub, LinkedIn, portfolio, city | `src/data/contact.ts` |
| Headline, summary, which projects to show, job "Technologies" lines | `src/data/cv.ts` |

The generator is `src/lib/cv.ts`. The Download CV button builds the PDF in the browser
(`src/components/DownloadCvButton.tsx`, portfolio link = the address the visitor is on); the plain link
`/Chukwuemeka_Ekine_CV.pdf` (Navbar, Hero, Snapshot) is served by `src/app/api/cv/route.ts`.

Built for applicant tracking systems: one column, real selectable text, standard headings (Professional Summary,
Technical Skills, Professional Experience, Projects, Education), no tables, images or icons, visible URLs plus
clickable links, document title/author/keywords set. It is limited to 2 A4 pages (`maxPages` in `cv.ts`): if the
content grows it shrinks the type slightly, then drops the earlier-projects list, then the last projects.

`private/cv-original-backup.pdf` is your old hand-made CV, kept for reference. Nothing reads it.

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

## CV and your domain
The CV lives in `private/cv.pdf` and is never modified. When a visitor clicks **Download CV**
(`src/components/DownloadCvButton.tsx`) the browser fetches the original (`/api/cv?raw=1`), points the
CV's Portfolio hyperlink at `window.location.origin` using pdf-lib (`src/lib/cvLink.ts`), and saves it as `cv.pdf`.
Change or add a domain and the next download picks it up, with nothing to edit.

If that fails (or JS is off) the plain link `/Chukwuemeka_Ekine_CV.pdf` serves the same rewrite from the server
(`src/app/api/cv/route.ts`, origin from `NEXT_PUBLIC_SITE_URL` → Vercel production URL → request host).
The Portfolio link is the CV's one external web link that isn't mailto/GitHub/LinkedIn, so re-exporting the CV
from Word with any portfolio URL still works. To update the CV, replace `private/cv.pdf`.

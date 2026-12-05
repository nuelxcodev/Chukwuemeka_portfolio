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

## Contact details and the CV
Edit **`src/data/contact.ts`** and nothing else: email, phone numbers, GitHub, LinkedIn, portfolio URL and location.
The website reads it (via `src/data/site.ts`) and so does the CV. The CV lives in `private/cv.pdf` and is never modified.
On download, `buildCv()` in `src/lib/cvLink.ts` removes the old contact line from page 1 and draws a new one
(phones | email | Portfolio | GitHub | LinkedIn | city) with working links. It runs in the browser from
`src/components/DownloadCvButton.tsx`, and on the server in `src/app/api/cv/route.ts` for the plain link
`/Chukwuemeka_Ekine_CV.pdf` (Navbar, Hero, Snapshot). The Portfolio link uses the address the visitor is on, so a
new domain needs no edit.

If you re-export the CV with a different layout, update `LAYOUT` at the top of `src/lib/cvLink.ts`
(position of the contact line). Replace `private/cv.pdf` to change the rest of the CV. Do not put a copy of the CV in `public/`.

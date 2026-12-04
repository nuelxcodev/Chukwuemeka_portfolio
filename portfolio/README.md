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
The CV lives in `private/cv.pdf` and is served at `/Chukwuemeka_Ekine_CV.pdf` by `src/app/api/cv/route.ts`,
which rewrites the "portfolio" link inside the PDF to this site's address on every download.
When you attach a custom domain in Vercel nothing needs editing. To force a specific address, set the
`NEXT_PUBLIC_SITE_URL` environment variable (for example `https://yourname.com`). To update the CV, replace `private/cv.pdf`.

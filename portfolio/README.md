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

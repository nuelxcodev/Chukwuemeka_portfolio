# Design notes (v3)
Black and white only (#000 / #fff plus neutral greys), in two themes: light (the original) and dark (the same palette inverted, with lighter greys so small text stays readable). Bricolage Grotesque for headlines, Hanken Grotesk for body.
Layout: hero with portrait, fact bar, about + photo gallery, alternating case studies, ruled experience and stack, inverted contact block.
Photos live in public/images (see src/data/photos.ts). Motion is limited to hover and open/close states; reduced-motion is respected.

Theme: colours are the CSS variables in src/app/globals.css. `:root[data-theme="dark"]` swaps `--white` and `--black`, so every `ink`/`paper` class flips on its own. The toggle is src/components/ThemeToggle.tsx; the no-flash script that picks the first theme (saved choice, then device setting, then light) is src/lib/themeScript.ts and runs in the layout head.
Experience: the first two roles (EXPERIENCE_VISIBLE in site.ts) are always open, the rest fold away.

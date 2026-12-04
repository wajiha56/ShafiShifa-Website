# Time-Press reference screenshots

Visual baselines for the Gazette and home page, kept as WebP (quality 85) since 5 Dec 2026:
21 files, 11 MB of PNG down to about 2 MB. The original PNGs are in git history: `git show ba494b8:docs/time-press/<name>.png > <name>.png`.

| Screenshot | Shows | Component |
|---|---|---|
| `mobile-top.webp` | Home page, top of a 390 px phone | `src/components/Header.tsx`, `src/components/PageChrome.tsx` |
| `search-phone.webp`, `search-desktop.webp` | Department and doctor search | `src/components/ClinicianSearchPanel.tsx`, `src/components/TopVerifiedSpecialistsRadialHub.tsx` |
| `kits.webp` | Home-care kits | `src/components/ShafiFarmShowcase.tsx` |
| `ten-phone.webp`, `ten-desktop.webp`, `ten-occupational.webp` | Ten dimensions of health | `src/components/TenDimensions.tsx` |
| `bee-phone.webp`, `bee-desktop.webp`, `bee-urdu.webp` | Bee sign, English and Urdu | `src/components/BeeSign.tsx` |
| `plate.webp`, `plate-prism.webp` | Opening press plate | `src/eras/PressPlate.tsx` |
| `1854.webp`, `1975.webp`, `echo-1854.webp`, `echo-1947.webp`, `today.webp` | Editions of the Time-Press | `src/eras/Edition.tsx`, `src/eras/EditionDial.tsx` |
| `roots.webp`, `m-roots.webp` | Roots spread, desktop and phone | `src/eras/RootsSpread.tsx` |
| `gama-comic.webp`, `comic-art.webp` | Gama comic | `src/eras/GamaComic.tsx` |

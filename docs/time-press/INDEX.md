# Time-Press reference screenshots

Visual baselines for the home page "editions" (src/eras/) and nearby sections. Each PNG now has a WebP copy
beside it (AUDIT-49): 10.7 MB of PNG → 1.7 MB of WebP. The PNGs are kept as the originals; link the WebP in
docs and reviews. Sizes are width × height in pixels.

| Screenshot | Size | What it shows | Code |
|---|---|---|---|
| 1854.webp | 1440×900 | 1854 colonial broadsheet edition (hero, Gate of Gujranwala) | src/eras/Edition.tsx, src/components/GatewayTicket.tsx |
| echo-1854.webp | 1440×900 | The 1854 edition's "echo" | src/eras/ |
| echo-1947.webp | 1440×900 | The 1947 edition's "echo" | src/eras/ |
| 1975.webp | 1440×900 | 1975 tabloid edition (pilot areas by tehsil) | src/components/RegionalPresenceNodesSection.tsx |
| today.webp | 1440×900 | Today edition in full colour | src/App.tsx (Edition id "today") |
| plate.webp | 1440×900 | Press plate | src/eras/PressPlate.tsx |
| plate-prism.webp | 1280×800 | Press plate with the prism | src/eras/PressPlate.tsx, src/components/PrismOfShifa.tsx |
| gama-comic.webp | 1440×900 | Gama comic in the 1934 pictorial | src/eras/GamaComic.tsx |
| comic-art.webp | 898×682 | Gama comic artwork | src/eras/GamaComic.tsx |
| roots.webp | 1440×900 | Rooted here: 172 years in four numbers (desktop) | src/eras/RootsSpread.tsx |
| m-roots.webp | 390×844 | Rooted here on a phone | src/eras/RootsSpread.tsx |
| mobile-top.webp | 390×844 | First screen on a phone | src/App.tsx (triage-first) |
| search-desktop.webp | 1024×899 | Doctor search, desktop | src/components/ClinicianSearchPanel.tsx |
| search-phone.webp | 390×965 | Doctor search, phone | src/components/ClinicianSearchPanel.tsx |
| kits.webp | 1024×1380 | Shafi Farm care kits | src/components/ShafiFarmShowcase.tsx |
| bee-desktop.webp | 1024×1718 | Bee sign, desktop | src/components/BeeSign.tsx |
| bee-phone.webp | 390×3466 | Bee sign, phone | src/components/BeeSign.tsx |
| bee-urdu.webp | 1024×1711 | Bee sign in Urdu | src/components/BeeSign.tsx |
| ten-desktop.webp | 1024×1184 | Ten dimensions of health, desktop | src/components/TenDimensions.tsx |
| ten-occupational.webp | 1024×1184 | Ten dimensions with Occupational open | src/components/TenDimensions.tsx |
| ten-phone.webp | 390×1377 | Ten dimensions, phone | src/components/TenDimensions.tsx |

The "What it shows" column was worked out from the file names and the components they match. Correct it if a
screenshot shows something else.

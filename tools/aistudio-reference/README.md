# AI Studio reference files (not served, not scanned)

Kept for reference only. Files here are not part of the website: they are not in `public/`, so
shafishifa.com does not serve them, and the brand/pilot guard test does not scan `tools/`.

- `shafi_shifa_ai_studio_master_prompt_code_package_add4262d.md` — AI Studio master prompt and code
  package (FastAPI, Vercel, 36-node seed). Moved from `public/assets/aistudio/` on 2026-12-05 because it
  was publicly downloadable and uses the old Urdu spelling "شفیع شفا". The correct brand is **شافی شفا**.
  It also describes a different stack (FastAPI, Vercel) from the live app; do not copy code from it
  without checking it against PROMPT 0.
- `HB-PACK-26_sign-of-the-bee_change-pack_2026-12-05.md` — AI Studio change pack that moved Sign of the Bee and
  Prism & Hive to `/sign-of-the-bee` (applied in commit 18bced7). Moved here from `public/assets/aistudio/`
  (originally `Paste_December_05__2026_-_7_13PM_e8cc736a`) so it is not downloadable from the website.

**Note for AI Studio:** AI Studio keeps its own copy of `public/assets/aistudio/` and puts these files back on
its next push. Delete that folder inside AI Studio too, or keep AI Studio packs out of `public/`. The
brand/pilot guard test fails the build while any of them sit in `public/`.

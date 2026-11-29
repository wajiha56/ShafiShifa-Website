# AI Studio Change Packs: run-book

**Goal:** Gemini Flash-Lite in AI Studio only *applies* code. It never writes or designs code, so no tokens are spent on that. Every claim it makes is checked by a machine, not taken on trust.

```
 Claude / you write the code ──► git commit ──► make_pack.py ──► PACK-XX.prompt.md ──► AI Studio (Flash-Lite applies)
                                                      │                                         │
                                                      └── expected SHA-256 hashes ──► PackVerifier (?verify=PACK-XX)
                                                                                      verify-pack.mjs / GitHub Action
```

## What is in each prompt
| Section | Purpose | Who produces it |
|---|---|---|
| Header + **manifest seal** | 12-character fingerprint of the expected result | generator |
| YOUR JOB | Strict applier rules: copy exactly, no extra edits, no installs, stop on failure | fixed text |
| NET CHANGES table + diffs | The real net change (+/− lines per file), computed by **git** | generator |
| FILES | All code: `FULL` (whole file), `PATCH` (SEARCH/REPLACE blocks, each proven to apply cleanly), `DELETE` | generator |
| File 1 = `src/dev/packs/PACK-XX.json` | Expected hashes, kept **inside the code** | generator |
| Last file = `docs/aistudio-packs/PACK-XX.md` | In-repo changelog of the net change | generator |
| REPORT CONTRACT | Fixed answer shape. The model may only list what it wrote or skipped. It cannot claim "verified". | fixed text |

## The genuine-report mechanism (why it can't be faked)
1. The model's message is labelled **SELF-REPORT (unverified)**. It is not allowed to contain hashes, percentages or "all good".
2. **Truth = the verifier.** Open the AI Studio preview URL with `?verify=PACK-XX` (or `?verify=latest`). The page reads the project's real files, hashes them in your browser, and gives each file a verdict:
   - `APPLIED`: identical to the target
   - `NOT_APPLIED`: still the old file (the model skipped it)
   - `DRIFT`: neither old nor new (partial, wrong or extra edits). Shows the first 25-line block that differs.
   - `MISSING` / `STILL_PRESENT` / `DELETED_OK` for created or deleted files
   - `UNREADABLE`: the preview can't read that path (e.g. `.github/`). Check it with the command line.
3. Compare the **seal** on the page with the seal in the prompt. They must match.
4. Press **Copy report** and paste it back into AI Studio (or to Claude) as the audited record.
5. Second, independent check: `node scripts/verify-pack.mjs PACK-XX --diff` on exported code, or the **GitHub Action** on every push. It prints the same verdicts **plus the actual `git diff`**: the true net change, taken from the code itself.

The verifier only runs in the dev preview (`import.meta.env.DEV`). Production builds of shafishifa.com don't include it or the source text it reads.

## Workflow per pack (pathways)
- A. **AI Studio applies** (paste the prompt). Uses Flash-Lite tokens, mostly for copying.
- ⭐ **B. Middle way: AI Studio applies, then you verify in the preview, and the GitHub Action re-verifies after AI Studio pushes to GitHub.** Two independent machine checks.
- C. **Zero tokens:** `python3 tools/aistudio-pack/apply_prompt.py prompts/PACK-XX.prompt.md` applies the pack locally with no AI. Then push to GitHub and import into AI Studio.

Order: **PACK-00 first** (installs the verifier). Then 01 → 08 in order. One pack per AI Studio turn.

| Pack | Content |
|---|---|
| 00 | Change-pack verifier (`?verify=`) |
| 01 | Brand spelling, Gazette tokens, dismissible 1122 banner, 6-Stage Hospital Flow |
| 02 | 9 Dimensions honeycomb (An-Nahl), classic 9 Pillars kept |
| 03 | ShafiPharm links, Honeybee onboarding gateway |
| 04 | **Honeybee Lock**: signed launch gate and doctor profile landing |
| 05 | Gazette + 7-Neon themes, new crest and icons (PNG icons: upload from GitHub) |
| 06 | Prism of Shifa (default view of the 9 Dimensions) |
| 07 | Bilingual memory, Urdu typography, mobile and Chromebook layout |
| 08 | Neon border polish |

If the verifier says FAIL: send AI Studio only the failed file(s) again (copy that FILE section from the prompt), or run pathway C for that pack.

## Making the next pack (for Claude or a developer)
```bash
# 1. write the code and commit it (one commit = one pack)
git commit -am "PACK-04 code: <what>"
# 2. generate the prompt + manifest + changelog
python3 tools/aistudio-pack/make_pack.py --pack PACK-04 --title "<what>" --base HEAD~1 --target HEAD --out tools/aistudio-pack/prompts
git add -A && git commit -m "PACK-04: manifest + changelog"
# 3. self-test: apply the prompt to a clean copy and verify
git worktree add /tmp/t HEAD~2 && (cd /tmp/t && python3 ../<repo>/tools/aistudio-pack/apply_prompt.py <prompt> && node scripts/verify-pack.mjs PACK-04)
```
`--mode auto` (default, ⭐ middle way) sends small or heavily changed files whole and large lightly edited files as PATCH blocks. `--mode full` is the most robust for weak models. `--mode patch` uses the fewest tokens.

## Hashing rules (identical in Python, Node and the browser)
CRLF→LF, strip whitespace at the end of the file, add one `\n`, then SHA-256 of UTF-8. Line endings and a missing final newline never cause false failures. Anything else does.

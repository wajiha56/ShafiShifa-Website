# AI workflow: Gemini writes, GitHub checks, Claude reviews

Goal: keep Claude usage low while keeping main safe. Gemini (free chat or AI Studio) writes the code,
GitHub's free checks catch rule breaks, and Claude only looks at work that has already passed.

## Three pathways (middle way marked)

| | Steps | Claude used | Safety |
|---|---|---|---|
| A. Gemini + GitHub checks only | Gemini writes → AI Studio pushes to a side branch → checks pass → you merge | none | rule breaks caught; logic mistakes can slip through |
| ⭐ **B. Middle way** | A, then one line to Claude: `review branch <name> for task <id>` | about 3–6 requests per task | good |
| C. Full Claude | paste Gemini's answer to Claude; Claude applies, fixes, tests | about 10–20 requests per task | best |

Use C for anything touching money, patient data, login, the database schema or deploys.
Use B for everything else.

## Step by step (pathway B)

1. **Task prompt.** Ask Claude once for a task prompt, or reuse the template below.
2. **Gemini writes the code.** Free Gemini chat or AI Studio.
3. **Push to a side branch, never main.** In AI Studio's GitHub sync choose a branch such as `aistudio`
   (or `gemini/<task-id>`). Never sync straight to main.
4. **Wait for the free checks.** GitHub → Actions → "Build and test" on that branch.
   - Red: copy the error from the failed step back to Gemini ("fix this, full files again"). No Claude needed.
   - Green: go to step 5.
5. **One line to Claude:** `review branch aistudio for task T-12` (paste the task text if Claude has not seen it).
   Claude reads only what changed, checks it against the task and PROMPT 0, fixes small things, and merges.

## What the free checks already catch

Type errors, failing tests, build size, the wrong Urdu brand spelling, out-of-pilot place names,
Hindi (Devanagari) characters, invented provider data (fees, PMDC "verified", timings), and fake
"saved/booked" confirmations. Add a test with each new rule so the checks keep growing.

## Gemini task template (copy, fill the TASK part)

```
You are writing code for the Shafi Shifa website (GitHub wajiha56/ShafiShifa-Website):
React 19 + Vite + TypeScript + Tailwind 4, one Express server (server/), Firebase Auth + Firestore,
Supabase Postgres. Vitest + Testing Library for tests.

HARD RULES (any break = rejected):
1. No stack change, no new packages.
2. Brand: English "Shafi Shifa", Urdu "شافی شفا" exactly.
3. Domain shafishifa.com only.
4. Pilot = Gujranwala District, only the tehsils listed in src/data/pilotZones.ts.
5. No invented data: no sample names, PMDC numbers, fees, phones, ratings, "verified" labels, counts.
6. Urdu in Nastaliq script only. No Roman Urdu, no Hindi/Devanagari characters (write \u escapes as ASCII).
7. No secrets in code; new settings go in .env.example with an empty value.
8. No fees, commissions or per-booking payments.
9. No diagnosis and no automatic urgency/triage decisions.
10. Never tell a user something was saved/booked/sent unless the server confirmed it.
11. Add or update tests for every change.

TASK: <what to build, which files, attach the current content of each file you want changed>

OUTPUT: for every file a line === FILE: <path> (FULL) === then the COMPLETE file in one code block.
Never "...". Then "Changed files and why". Last line: === END OF ANSWER ===
If cut off I will type CONTINUE: resume at the start of the file you were writing.
```

## Habits that save Claude tokens

- **One task per chat.** Start a new Claude chat for each task; every request re-reads the whole chat.
- **Short messages.** "go", "done", "review branch X" are enough.
- **Do small clicks yourself.** Settings pages, copying a value: 3 minutes by hand beats a browser session.
- **Paste errors, not screenshots.** Text is cheaper and clearer than images.

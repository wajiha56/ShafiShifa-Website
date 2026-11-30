#!/usr/bin/env python3
"""
AI Studio Change-Pack generator.

One git commit = one pack = one prompt for Gemini (Flash-Lite) in AI Studio Build.
The prompt carries ALL the code (nothing left for the model to invent), the real net change
(computed by git, not described by a model), expected SHA-256 hashes, and a reporting contract.
Truth is checked afterwards by src/dev/PackVerifier.tsx (?verify=PACK-XX in the preview),
scripts/verify-pack.mjs, or the GitHub Action, never by the model's own words.

Usage:
  python3 tools/aistudio-pack/make_pack.py --pack PACK-01 --title "Brand hygiene + 6-stage flow" \
      --base HEAD~1 --target HEAD [--mode auto|full|patch] [--out prompts/]

What it writes:
  src/dev/packs/<PACK>.json          manifest of expected hashes (goes into the prompt as file #1)
  docs/aistudio-packs/<PACK>.md      in-repo changelog of the net change (goes into the prompt)
  <out>/<PACK>.prompt.md             the prompt to paste into AI Studio
  <out>/<PACK>.diff                  full unified diff, for human review / audit
Then commit the two in-repo files on top of the target commit (the generator prints the command).
"""
import argparse
import datetime as dt
import difflib
import hashlib
import json
import os
import re
import subprocess
import sys

CHUNK_LINES = 25
EXCLUDE_PREFIXES = ("tools/", "docs/GAZETTE_MIGRATION_MANIFEST.md", "prompts/")
FULL_IF_TARGET_LINES_AT_MOST = 120   # small files: always send whole file
FULL_IF_CHANGED_RATIO_ABOVE = 0.35   # heavily edited files: send whole file
PATCH_CONTEXT = 3  # overridable with --context


def git(*args, check=True):
    return subprocess.run(["git", *args], capture_output=True, text=True, check=check).stdout


class Binary(Exception):
    pass


def show(rev, path):
    r = subprocess.run(["git", "show", f"{rev}:{path}"], capture_output=True)
    if r.returncode != 0:
        return None
    try:
        return r.stdout.decode("utf-8")
    except UnicodeDecodeError:
        raise Binary(path)


def norm(t):
    return re.sub(r"\s+$", "", t.replace("\r\n", "\n").replace("\r", "\n")) + "\n"


def sha(s):
    return hashlib.sha256(s.encode("utf-8")).hexdigest()


def file_sha(t):
    return sha(norm(t))


def chunk_hashes(t):
    lines = norm(t).split("\n")[:-1]
    return [sha("\n".join(lines[i:i + CHUNK_LINES]))[:10] for i in range(0, len(lines), CHUNK_LINES)]


def line_count(t):
    return len(norm(t).split("\n")) - 1


def fence_for(text):
    longest = max((len(m) for m in re.findall(r"`+", text)), default=0)
    return "`" * max(3, longest + 1)


def lang_of(path):
    ext = os.path.splitext(path)[1].lstrip(".")
    return {"tsx": "tsx", "ts": "ts", "mjs": "js", "js": "js", "css": "css", "json": "json",
            "md": "markdown", "html": "html", "yml": "yaml", "yaml": "yaml", "py": "python"}.get(ext, "")


def patch_blocks(base, target):
    """SEARCH/REPLACE blocks that turn base into target. Returns None if not provably safe."""
    a = norm(base).split("\n")[:-1]
    b = norm(target).split("\n")[:-1]
    sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
    blocks = []
    for group in sm.get_grouped_opcodes(PATCH_CONTEXT):  # noqa
        a1, a2 = group[0][1], group[-1][2]
        b1, b2 = group[0][3], group[-1][4]
        # widen until SEARCH is unique in base and non-empty
        while True:
            search = "\n".join(a[a1:a2])
            if a2 > a1 and "\n".join(a).count(search) == 1:
                break
            if a1 == 0 and a2 == len(a):
                return None
            if a1 > 0:
                a1 -= 1
                b1 -= 1
            if a2 < len(a):
                a2 += 1
                b2 += 1
        blocks.append(("\n".join(a[a1:a2]), "\n".join(b[b1:b2])))
    # prove: applying blocks in order to base reproduces target exactly
    cur = "\n".join(a)
    for s, r in blocks:
        if cur.count(s) != 1:
            return None
        cur = cur.replace(s, r, 1)
    if norm(cur) != norm(target):
        return None
    return blocks


def changed_ratio(base, target):
    a = norm(base).split("\n")
    b = norm(target).split("\n")
    sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
    return 1 - sm.ratio()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pack", required=True)
    ap.add_argument("--title", required=True)
    ap.add_argument("--base", required=True)
    ap.add_argument("--target", default="HEAD")
    ap.add_argument("--mode", choices=["auto", "full", "patch"], default="auto")
    ap.add_argument("--out", default="prompts")
    ap.add_argument("--notes", default="", help="markdown: WHY THIS PACK (shown in the prompt and the changelog)")
    ap.add_argument("--repair", default="", help="markdown: conditional, idempotent repair steps the model does BEFORE the files")
    ap.add_argument("--checks", default="", help="markdown: human acceptance checks to do in the preview after applying")
    ap.add_argument("--created", default="", help="fix the createdAt timestamp (to cut a FULL-mode twin of an existing pack with the same seal)")
    ap.add_argument("--manifest-only-out", action="store_true", help="write prompt only; do not rewrite the in-repo manifest/changelog")
    ap.add_argument("--context", type=int, default=3, help="context lines around PATCH blocks (smaller = more robust to drift)")
    args = ap.parse_args()
    global PATCH_CONTEXT
    PATCH_CONTEXT = max(0, args.context)
    read_md = lambda f: open(f, encoding="utf-8").read().strip() if f else ""
    repair_md, checks_md = read_md(args.repair), read_md(args.checks)

    base_commit = git("rev-parse", "--short", args.base).strip()
    target_commit = git("rev-parse", "--short", args.target).strip()
    status = git("diff", "--name-status", "--no-renames", args.base, args.target).strip().splitlines()

    entries, payloads, binaries = [], [], []
    for row in status:
        code, path = row.split("\t", 1)
        if path.startswith(EXCLUDE_PREFIXES) or path.startswith("src/dev/packs/") or path.startswith("docs/aistudio-packs/"):
            continue
        try:
            base = show(args.base, path)
            target = show(args.target, path)
        except Binary:
            binaries.append((code[0], path))
            continue
        action = {"A": "create", "M": "modify", "D": "delete"}[code[0]]
        entry = {
            "path": path,
            "action": action,
            "baseSha256": file_sha(base) if base is not None else None,
            "targetSha256": file_sha(target) if target is not None else None,
            "targetLines": line_count(target) if target is not None else 0,
            "chunkHashes": chunk_hashes(target) if target is not None else [],
        }
        mode, blocks = "FULL", None
        if action == "delete":
            mode = "DELETE"
        elif action == "modify" and args.mode != "full":
            small = line_count(target) <= FULL_IF_TARGET_LINES_AT_MOST
            heavy = changed_ratio(base, target) > FULL_IF_CHANGED_RATIO_ABOVE
            if args.mode == "patch" or not (small or heavy):
                blocks = patch_blocks(base, target)
                mode = "PATCH" if blocks else "FULL"
        diff = "".join(difflib.unified_diff(
            norm(base).splitlines(True) if base is not None else [],
            norm(target).splitlines(True) if target is not None else [],
            fromfile=f"a/{path}" if base is not None else "/dev/null",
            tofile=f"b/{path}" if target is not None else "/dev/null", n=3))
        plus = sum(1 for l in diff.splitlines() if l.startswith("+") and not l.startswith("+++"))
        minus = sum(1 for l in diff.splitlines() if l.startswith("-") and not l.startswith("---"))
        entries.append(entry)
        payloads.append({"entry": entry, "mode": mode, "blocks": blocks, "target": target,
                         "diff": diff, "plus": plus, "minus": minus})

    if not entries:
        sys.exit("No changed files between base and target.")

    pack = args.pack
    created = args.created or dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat()

    # ---- in-repo changelog (small on purpose: the model has to type it) ----
    total_plus = sum(p["plus"] for p in payloads)
    total_minus = sum(p["minus"] for p in payloads)
    notes = open(args.notes, encoding="utf-8").read().strip() if args.notes else ""
    cl = [f"# {pack} — {args.title}", "",
          f"Cut from commit `{base_commit}` → `{target_commit}` on {created}.",
          f"Net change: {len(entries)} files, +{total_plus} / −{total_minus} lines (computed by git).", ""]
    if notes:
        cl += [notes, ""]
    cl += ["| File | Action | Mode | +/− | Target SHA-256 (12) |", "|---|---|---|---|---|"]
    for p in payloads:
        e = p["entry"]
        cl.append(f"| {e['path']} | {e['action']} | {p['mode']} | +{p['plus']}/−{p['minus']} | {(e['targetSha256'] or '-')[:12]} |")
    cl += ["", "Real line-by-line net change: `node scripts/verify-pack.mjs " + pack + " --diff`, "
           "or the GitHub Action job summary. Verification: open the preview with `?verify=" + pack + "`."]
    changelog_path = f"docs/aistudio-packs/{pack}.md"
    changelog = "\n".join(cl) + "\n"
    os.makedirs("docs/aistudio-packs", exist_ok=True)
    open(changelog_path, "w", encoding="utf-8").write(changelog)
    cl_entry = {"path": changelog_path, "action": "create", "baseSha256": None,
                "targetSha256": file_sha(changelog), "targetLines": line_count(changelog),
                "chunkHashes": chunk_hashes(changelog)}

    # ---- manifest (excludes itself; includes the changelog) ----
    manifest = {"packId": pack, "title": args.title, "baseCommit": base_commit,
                "targetCommit": target_commit, "createdAt": created, "files": entries + [cl_entry]}
    manifest_path = f"src/dev/packs/{pack}.json"
    # compact layout: one file entry per line (the model must type this file, so keep it short)
    head = {k: v for k, v in manifest.items() if k != "files"}
    rows = [json.dumps(f, ensure_ascii=False, separators=(",", ":")) for f in manifest["files"]]
    manifest_text = ("{\n" + "".join(f"  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)},\n" for k, v in head.items())
                     + '  "files": [\n    ' + ",\n    ".join(rows) + "\n  ]\n}\n")
    json.loads(manifest_text)  # must stay valid JSON
    os.makedirs("src/dev/packs", exist_ok=True)
    open(manifest_path, "w", encoding="utf-8").write(manifest_text)
    seal = file_sha(manifest_text)[:12]

    # ---- prompt ----
    files_in_order = ([{"path": manifest_path, "mode": "FULL", "target": manifest_text, "blocks": None}]
                      + [{"path": p["entry"]["path"], "mode": p["mode"], "target": p["target"], "blocks": p["blocks"]}
                         for p in payloads]
                      + [{"path": changelog_path, "mode": "FULL", "target": changelog, "blocks": None}])
    n = len(files_in_order)
    out = []
    out.append(f"# AI STUDIO CHANGE PACK {pack} — {args.title}\n")
    out.append(f"Manifest seal: **{seal}** · Base commit: `{base_commit}` · Files: {n}\n")
    if notes:
        out.append("## WHY THIS PACK (context, read once)\n\n" + notes + "\n")
    out.append("""## YOUR JOB (read fully before acting)
You are an APPLIER, not a designer. All code is final and already written below.
1. Write every file in the FILES section, in order, exactly as given. Copy character for character.
   - `MODE: FULL`: replace the whole file with the block (create the file and folders if missing).
   - `MODE: PATCH`: in the existing file, find each SEARCH text (it occurs exactly once) and replace it with the REPLACE text. Change nothing else.
   - `MODE: DELETE`: delete the file.
2. Do NOT reformat, re-indent, rename, translate, "improve", add comments, add imports, or touch any file that is not listed.
3. Do NOT install packages. Do NOT run fixes for warnings that are unrelated to these files.
4. If a SEARCH text is not found, or a file cannot be written: STOP on that file, leave it unchanged, and say so in your report. Do not improvise a substitute.
5. Your final message must follow the REPORT CONTRACT at the end. You cannot compute hashes, so never claim the pack is "verified", "tested" or "working". The verifier page decides that.
""")
    if any(p["entry"]["path"] == "server.ts" or p["entry"]["path"].startswith("server/") for p in payloads):
        out.append("6. This pack changes SERVER code. After writing the files, restart the preview / dev server so the new API routes load (AI Studio: use the restart or refresh-preview control).\n")
    if repair_md:
        out.append("## CONDITIONAL REPAIR (do this first; it is safe to do twice)\n\n" + repair_md + "\nReport each repair step as DONE, ALREADY OK, or COULD NOT in your final message.\n")
    out.append("## NET CHANGES (computed by git, for reference: do not type these diffs anywhere)\n")
    out.append("| # | File | Action | Mode | +/− |\n|---|---|---|---|---|")
    out.append(f"| 1 | {manifest_path} | create | FULL | manifest |")
    for i, p in enumerate(payloads, start=2):
        e = p["entry"]
        out.append(f"| {i} | {e['path']} | {e['action']} | {p['mode']} | +{p['plus']}/−{p['minus']} |")
    out.append(f"| {n} | {changelog_path} | create | FULL | changelog |\n")
    for p in payloads:
        # PATCH blocks already show the net change; diffs are only added where the file is sent whole
        if p["entry"]["action"] == "modify" and p["mode"] == "FULL":
            fz = fence_for(p["diff"])
            out.append(f"<details><summary>diff: {p['entry']['path']}</summary>\n\n{fz}diff\n{p['diff']}{fz}\n</details>\n")
    if binaries:
        out.append("## BINARY FILES (not in this prompt: upload these by hand from the GitHub branch, or sync from GitHub)\n")
        for code, path in binaries:
            out.append(f"- `{path}` ({ {'A': 'new', 'M': 'changed', 'D': 'deleted'}.get(code, code) })")
        out.append("These are not hash-checked by this pack. The app works without them; they only change icons.\n")
    out.append("## FILES\n")
    for i, f in enumerate(files_in_order, start=1):
        out.append(f"### FILE {i}/{n} — `{f['path']}` — MODE: {f['mode']}\n")
        if f["mode"] == "DELETE":
            out.append("Delete this file.\n")
        elif f["mode"] == "PATCH":
            for j, (s, r) in enumerate(f["blocks"], start=1):
                body = f"<<<<<<< SEARCH\n{s}\n=======\n{r}\n>>>>>>> REPLACE"
                fz = fence_for(body)
                out.append(f"Block {j}/{len(f['blocks'])}:\n{fz}{lang_of(f['path'])}\n{body}\n{fz}\n")
        else:
            body = norm(f["target"])
            fz = fence_for(body)
            out.append(f"{fz}{lang_of(f['path'])}\n{body}{fz}\n")
    if checks_md:
        out.append("## HUMAN CHECKS AFTER APPLYING (for the person, not the model)\n\n" + checks_md + "\n")
    out.append(f"""## REPORT CONTRACT (your final message, exactly this shape)
```
PACK {pack} — APPLIER SELF-REPORT (unverified until the verifier page is pasted below)
Files written as instructed: <list the FILE numbers you wrote, e.g. 1,2,3>
Files NOT written or only partly written: <list with the reason, or NONE>
PATCH blocks I could not locate: <file + block number, or NONE>
Edits I made that were NOT in this pack: <must be NONE; if not NONE, list every one>
Packages installed: <must be NONE>
Conditional repair steps: <DONE / ALREADY OK / COULD NOT for each, or NONE IN THIS PACK>
Next step for the human: open the preview URL with ?verify={pack} and paste the VERIFIER REPORT here.
Expected manifest seal: {seal}
```
Rules: no percentages, no "all good", no hash values, no summary of features. Only the facts above.
""")
    os.makedirs(args.out, exist_ok=True)
    prompt = "\n".join(out)
    prompt_path = os.path.join(args.out, f"{pack}.prompt.md")
    open(prompt_path, "w", encoding="utf-8").write(prompt)
    full_diff = git("diff", args.base, args.target, "--", *[e["path"] for e in entries])
    open(os.path.join(args.out, f"{pack}.diff"), "w", encoding="utf-8").write(full_diff)

    print(f"{pack}: {n} files, seal {seal}, ~{len(prompt)//4:,} tokens ({len(prompt):,} chars)")
    for p in payloads:
        print(f"   {p['mode']:6} {p['entry']['action']:6} +{p['plus']}/-{p['minus']}  {p['entry']['path']}")
    print(f"   wrote {prompt_path}, {manifest_path}, {changelog_path}")
    print(f"   now: git add {manifest_path} {changelog_path} && git commit -m '{pack}: manifest + changelog'")


if __name__ == "__main__":
    main()

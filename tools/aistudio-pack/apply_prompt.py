#!/usr/bin/env python3
"""
Apply a change-pack prompt WITHOUT any AI (zero tokens), or test that a prompt is self-sufficient.

  python3 tools/aistudio-pack/apply_prompt.py prompts/PACK-01.prompt.md [--root .] [--skip FILE_NO,...]

Reads the FILES section of the prompt and performs exactly what the model is asked to do:
FULL = write file, PATCH = SEARCH/REPLACE (must match exactly once), DELETE = remove.
--skip is for testing the verifier (simulates a model that silently skipped files).
"""
import argparse
import os
import re
import sys

HEADER = re.compile(r"^### FILE (\d+)/(\d+) — `([^`]+)` — MODE: (FULL|PATCH|DELETE)\s*$", re.M)


def fenced_blocks(text):
    """Yield the contents of each fenced code block (fence of 3+ backticks, matched by length)."""
    i = 0
    while True:
        m = re.search(r"^(`{3,})[^\n]*\n", text[i:], re.M)
        if not m:
            return
        fence = m.group(1)
        start = i + m.end()
        end = text.find("\n" + fence + "\n", start - 1)
        if end == -1:
            end = text.find("\n" + fence, start - 1)
        yield text[start:end + 1] if end >= start else ""
        i = end + len(fence) + 1


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("prompt")
    ap.add_argument("--root", default=".")
    ap.add_argument("--skip", default="")
    a = ap.parse_args()
    skip = {int(x) for x in a.skip.split(",") if x}
    text = open(a.prompt, encoding="utf-8").read()
    files_part = text[text.index("## FILES"):text.index("## REPORT CONTRACT")]
    heads = list(HEADER.finditer(files_part))
    ok = True
    for k, h in enumerate(heads):
        no, path, mode = int(h.group(1)), h.group(3), h.group(4)
        body = files_part[h.end(): heads[k + 1].start() if k + 1 < len(heads) else len(files_part)]
        dest = os.path.join(a.root, path)
        if no in skip:
            print(f"SKIPPED  {no:>2} {path}")
            continue
        if mode == "DELETE":
            if os.path.exists(dest):
                os.remove(dest)
            print(f"DELETED  {no:>2} {path}")
            continue
        blocks = list(fenced_blocks(body))
        if mode == "FULL":
            os.makedirs(os.path.dirname(dest) or ".", exist_ok=True)
            open(dest, "w", encoding="utf-8").write(blocks[0])
            print(f"WROTE    {no:>2} {path}")
            continue
        cur = open(dest, encoding="utf-8").read()
        for j, blk in enumerate(blocks, start=1):
            m = re.match(r"<<<<<<< SEARCH\n(.*?)\n=======\n(.*?)\n?>>>>>>> REPLACE\n?$", blk, re.S)
            search, replace = m.group(1), m.group(2)
            if cur.count(search) != 1:
                print(f"FAILED   {no:>2} {path} block {j}: SEARCH found {cur.count(search)} times")
                ok = False
                break
            cur = cur.replace(search, replace, 1)
        else:
            open(dest, "w", encoding="utf-8").write(cur)
            print(f"PATCHED  {no:>2} {path} ({len(blocks)} blocks)")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()

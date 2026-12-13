"""Validate an edit file against its worksheet.
Usage: python3 -I check_edits.py edit-in/<course>.json edit-out/<course>.json"""
import json, re, sys
src = {r["path"]: r for r in json.load(open(sys.argv[1]))["rows"]}
out = json.load(open(sys.argv[2]))
bad = []
BANNED = re.compile(r"\b(seamless|curated|immersive|dive in|your journey|unlock|empower|elevate|delve|tapestry|embark|unleash|vibrant|crucial|pivotal|robust|leverage|game.changer|journey)\b", re.I)
applied = {}
for i, e in enumerate(out.get("edits", [])):
    p, old, new = e.get("path"), e.get("old"), e.get("new")
    r = src.get(p)
    if not r: bad.append((i, p, "unknown path")); continue
    if not r.get("edit"): bad.append((i, p, "row is read-only (claim or title)")); continue
    t = applied.get(p, r["text"])
    if not old or t.count(old) != 1: bad.append((i, p, "old text must occur exactly once in the current text")); continue
    if re.search(r"\s[-–—]\s|[–—]", new): bad.append((i, p, "dash used as punctuation")); continue
    if BANNED.search(new): bad.append((i, p, "banned word: " + BANNED.search(new).group(0)))
    nums_old = re.findall(r"\d+(?:\.\d+)?", old); nums_new = re.findall(r"\d+(?:\.\d+)?", new)
    if sorted(nums_old) != sorted(nums_new): bad.append((i, p, f"numbers changed {nums_old} -> {nums_new}"))
    applied[p] = t.replace(old, new)
for f in out.get("flags", []):
    if f.get("path") not in src: bad.append(("flag", f.get("path"), "unknown path"))
print("edits", len(out.get("edits", [])), "flags", len(out.get("flags", [])), "problems", len(bad))
for b in bad[:40]: print(b)
sys.exit(1 if bad else 0)

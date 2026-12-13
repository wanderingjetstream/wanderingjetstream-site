"""Tidy text that described a drawing in the PDF, which the site does not show.

Usage: python3 -I fix_figures.py ../source/*.json   (rewrites the files in place)

- Removes the "Practice drawing" caption label and chart axis labels that the PDF
  printed beside a drawing, and keeps any full sentences that describe the drawing.
- Marks a field that still depends on a drawing with <field>_figure: true, so the
  app can say that the drawing is not on the site yet.
- Turns the "New evidence •" label inside geology case studies into a sentence.
Idempotent: running it twice changes nothing more.
"""
import json
import re
import sys

FIG = re.compile(r"\b(Green|Clay|Ochre) (is|shows)\b|\b(is|are) (green|clay|ochre)\b|Each (circle|dot|filled block|surrounding line) |Colors separate|represents|the drawing|the left|at right|the right panel")
HAND = {
    "Which image conceals the crossing? West Cloud East Center Year 1 Year 5 Year 9 Year 12 Image dates • What happened between them?":
        ("Which image conceals the crossing? What happened between them?", True),
    "Which panels acquired a visible band between pictures? A B C D Later view • Compare the band with each joint.":
        ("Which panels acquired a visible band between pictures? Compare the band with each joint.", True),
}


def sentences_only(t):
    # keep text from the first capitalized word that starts a real sentence (ends in punctuation)
    parts = re.findall(r"[^.?!]+[.?!]", t)
    keep = []
    for p in parts:
        p = p.strip()
        words = p.split()
        # drop leading axis labels: runs of capitalized or single-letter tokens before the sentence starts
        while len(words) > 3 and re.fullmatch(r"[A-Z][a-z]*|[A-Z]|\d+", words[0]) and re.fullmatch(r"[A-Z][a-z]*|[A-Z]|\d+", words[1]) and words[1] not in ("A", "I"):
            words = words[1:]
        keep.append(" ".join(words))
    return " ".join(keep)


def fix(t):
    if t in HAND:
        return HAND[t]
    if "Practice drawing" not in t:
        return t, False
    before, after = t.split("Practice drawing", 1)
    before = before.strip().rstrip("•").strip()
    after = after.strip().lstrip("•").strip()
    if before and not before.endswith((".", "?", "!")):
        before += "."
    after = sentences_only(after)
    fig = bool(FIG.search(after)) or not after
    if fig:
        # keep only the sentences that make sense without the drawing
        after = " ".join(p.strip() for p in re.findall(r"[^.?!]+[.?!]", after) if not FIG.search(p))
    out = (before + " " + after).strip()
    return out, fig


def walk(o):
    n = 0
    if isinstance(o, dict):
        for k in list(o.keys()):
            v = o[k]
            if isinstance(v, str) and k not in ("id", "mark"):
                new, fig = fix(v)
                if k == "text" and "New evidence •" in new:
                    new = new.replace("New evidence • ", "Then new evidence comes in. ")
                if new != v:
                    o[k] = new
                    n += 1
                if fig:
                    o[k + "_figure"] = True
            else:
                n += walk(v)
    elif isinstance(o, list):
        for v in o:
            n += walk(v)
    return n


for path in sys.argv[1:]:
    s = json.load(open(path, encoding="utf-8"))
    n = walk(s["units"]) + walk(s["walk"])
    figs = json.dumps(s["units"]).count("_figure")
    json.dump(s, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(path, n, "fields tidied,", figs, "still refer to a drawing")

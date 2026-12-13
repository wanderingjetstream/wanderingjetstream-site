"""Second copy pass on ../source/<id>.json: write editing worksheets, check edits, apply them.

    python3 -I voice_pass.py extract <source.json> <worksheet.json>
    python3 -I voice_pass.py check   <worksheet.json> <edits.json>
    python3 -I voice_pass.py apply   <source.json> <edits.json>

A worksheet lists every learner-facing string by its JSON path. Rows with "edit": false
(titles, sourced claims, tables) are there for context only. An edits file is
{"course": id, "edits": [{"path", "old", "new"}], "notes": "..."}; "old" must occur once
in the row's current text. The check refuses edits that touch read-only rows, change a
number, add a dash used as punctuation, add a banned word or a label lead-in.
"""
import json, re, sys

EDITABLE = {"intro", "subtitle", "prompt", "notebook", "opening_answer", "clue_task", "task", "check",
            "answer", "recap", "flashback", "flashback_answer", "case_answer", "boss", "boss_answer",
            "hook_text", "x", "text"}
CONTEXT = {"title", "t", "sub"}
BANNED = ["seamless", "curated", "immersive", "dive in", "your journey", "empower", "elevate", "delve",
          "tapestry", "embark", "vibrant", "leverage", "game-changer", "unlock your", "crucial", "pivotal",
          "robust", "journey", "magic", "magical", "amazing", "incredible", "fascinating", "secret",
          "meet", "met", "friend", "friends"]
DASH = re.compile(r"[–—]| - | -- ")
LEADIN = re.compile(r"^(Tip|Note|Pro tip|Remember|Important|Hint):", re.I)
NUM = re.compile(r"\d+(?:[.,]\d+)*")


def rows(d):
    out = []

    def walk(o, p):
        if isinstance(o, dict):
            if "mark" in o and "src" in o:
                out.append({"path": "/".join(map(str, p)), "text": o.get("text", ""), "edit": False, "claim": True})
                return
            for k, v in o.items():
                if not p and k in ("sources", "review", "imported_from", "id"):
                    continue
                walk(v, p + [k])
        elif isinstance(o, list):
            for i, v in enumerate(o):
                walk(v, p + [i])
        elif isinstance(o, str):
            key = [x for x in p if isinstance(x, str)][-1]
            if key in EDITABLE:
                # case.text is prose; claim text is caught above
                out.append({"path": "/".join(map(str, p)), "text": o, "edit": True})
            elif key in CONTEXT:
                out.append({"path": "/".join(map(str, p)), "text": o, "edit": False})
    walk(d, [])
    return out


def resolve(d, path):
    parts = path.split("/")
    o = d
    for k in parts[:-1]:
        o = o[int(k)] if isinstance(o, list) else o[k]
    last = parts[-1]
    return o, (int(last) if isinstance(o, list) else last)


def problems_for(old_text, new_text, where):
    bad = []
    if sorted(NUM.findall(old_text)) != sorted(NUM.findall(new_text)):
        bad.append("%s: numbers changed" % where)
    if DASH.search(new_text) and not DASH.search(old_text):
        bad.append("%s: dash used as punctuation" % where)
    low = new_text.lower()
    for w in BANNED:
        pat = r"\b" + re.escape(w) + r"\b"
        if re.search(pat, low) and not re.search(pat, old_text.lower()):
            bad.append("%s: added word '%s'" % (where, w))
    if LEADIN.match(new_text.strip()):
        bad.append("%s: label lead-in" % where)
    return bad


def check(ws, ed):
    rmap = {r["path"]: r for r in ws["rows"]}
    cur = {p: r["text"] for p, r in rmap.items()}
    bad = []
    for i, e in enumerate(ed["edits"]):
        where = "edit %d %s" % (i, e.get("path"))
        r = rmap.get(e.get("path"))
        if r is None:
            bad.append(where + ": no such row"); continue
        if not r["edit"]:
            bad.append(where + ": read-only row"); continue
        t = cur[e["path"]]
        if not e.get("old") or t.count(e["old"]) != 1:
            bad.append(where + ": 'old' must occur exactly once"); continue
        cur[e["path"]] = t.replace(e["old"], e["new"])
    for p, t in cur.items():
        if t != rmap[p]["text"]:
            bad += problems_for(rmap[p]["text"], t, p)
    return bad


def main():
    cmd = sys.argv[1]
    if cmd == "extract":
        d = json.load(open(sys.argv[2]))
        ws = {"course": d["id"], "title": d["title"], "rows": rows(d)}
        json.dump(ws, open(sys.argv[3], "w"), ensure_ascii=False, indent=1)
        print(sum(r["edit"] for r in ws["rows"]), "editable rows of", len(ws["rows"]))
    elif cmd == "check":
        bad = check(json.load(open(sys.argv[2])), json.load(open(sys.argv[3])))
        for b in bad:
            print(b)
        print("problems", len(bad))
        sys.exit(1 if bad else 0)
    elif cmd == "apply":
        d = json.load(open(sys.argv[2]))
        ed = json.load(open(sys.argv[3]))
        ws = {"rows": rows(d)}
        bad = check(ws, ed)
        if bad:
            print("\n".join(bad)); sys.exit(1)
        for e in ed["edits"]:
            o, k = resolve(d, e["path"])
            o[k] = o[k].replace(e["old"], e["new"])
        txt = json.dumps(d, ensure_ascii=False, indent=1) + "\n"
        open(sys.argv[2], "w").write(txt)
        print("applied", len(ed["edits"]))


if __name__ == "__main__":
    main()

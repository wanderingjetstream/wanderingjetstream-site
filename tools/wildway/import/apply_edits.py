"""Apply validated edit-out worksheets to clean.json -> edited.json, collect fact flags.
Usage: python3 -I apply_edits.py clean.json edit-out-dir edited.json flags.json"""
import json, sys, os
d = json.load(open(sys.argv[1])); od = sys.argv[2]
EDIT_U = ("prompt", "notebook", "clue_task", "before", "boss", "return", "boss_answer", "case_answer", "opening_answer", "notebook_answer", "answer_pre")
allflags = []; counts = {}
for c in d["courses"]:
    out = json.load(open(os.path.join(od, c["id"] + ".json")))
    units = {u["code"]: u for u in c["units"]}
    def get(path):
        p = path.split("/")
        u = units[p[0]]
        if len(p) == 2:
            if p[1] == "case": return u["case"], "text"
            return u, p[1]
        l = next(x for x in u["lessons"] if x["code"] == p[1])
        return l, p[2]
    n = 0
    for e in out["edits"]:
        obj, key = get(e["path"])
        t = obj[key]
        assert t.count(e["old"]) == 1, (c["id"], e["path"], e["old"])
        obj[key] = t.replace(e["old"], e["new"]); n += 1
    counts[c["id"]] = n
    for f in out.get("flags", []):
        f = dict(f); f["course"] = c["id"]; allflags.append(f)
    c["edit_notes"] = out.get("notes", "")
json.dump(d, open(sys.argv[3], "w"), ensure_ascii=False, indent=1)
json.dump(allflags, open(sys.argv[4], "w"), ensure_ascii=False, indent=1)
print(counts, sum(counts.values()), "flags", len(allflags))

"""Strip repeated boilerplate into flags, and write per-course edit worksheets.
Usage: python3 -I prep_edit.py src.json clean.json outdir"""
import json, re, sys, os
d = json.load(open(sys.argv[1])); outdir = sys.argv[3]; os.makedirs(outdir, exist_ok=True)
BOILER = {  # sentence -> flag it becomes (the app words the instruction once)
    "Write your first answer, then defend a different one.": ("boss_two_answers", True),
    "Underline the observation that would help you choose between them.": ("boss_two_answers", True),
    "What would you keep from your first guess?": ("return_to_guess", True),
    "Circle one detail you would look for next time.": ("return_to_guess", True),
    "Write one guess in pencil.": ("before_guess", True),
    "Leave a space beside it for the observation that could change your mind.": ("before_guess", True),
    "Return to this page after the Boss question.": ("before_guess", True),
    "The drawings are schematic.": ("schematic", True),
    "Write your prediction before the lessons.": ("table_prediction", True),
    "Leave room for a second record.": ("table_prediction", True),
    "Draw a line under the best evidence for your choice.": ("table_prediction", True),
    "Return to this table for the case study.": ("table_prediction", True),
}
removed = {}
def strip(text, flags):
    if not isinstance(text, str): return text
    t = text.replace("Practice record • Invented data", "").replace("Invented record", "")
    if t != text: flags["invented"] = True
    for s, (f, v) in BOILER.items():
        if s in t:
            t = t.replace(s, ""); flags[f] = v; removed[s] = removed.get(s, 0) + 1
    return re.sub(r"\s{2,}", " ", t).strip()
for c in d["courses"]:
    for u in c["units"]:
        fl = {}
        for k in ("prompt", "notebook", "clue_task", "before", "boss", "return", "boss_answer", "case_answer", "opening_answer", "notebook_answer"):
            if k in u: u[k] = strip(u[k], fl)
        if "case" in u: u["case"]["text"] = strip(u["case"].get("text", ""), fl)
        for l in u["lessons"]:
            lf = {}
            for k in ("task", "hook_text", "check", "flashback", "answer", "flashback_answer"):
                if k in l: l[k] = strip(l[k], lf)
            if lf: l["flags"] = lf
        if not u.get("before"): u.pop("before", None)
        if not u.get("return"): u.pop("return", None)
        u["flags"] = fl
json.dump(d, open(sys.argv[2], "w"), ensure_ascii=False, indent=1)
print("removed", removed)
EDIT_U = ("prompt", "notebook", "clue_task", "before", "boss", "return", "boss_answer", "case_answer", "opening_answer", "notebook_answer", "answer_pre")
EDIT_L = ("task", "hook_text", "check", "flashback", "answer", "flashback_answer")
for c in d["courses"]:
    rows = []
    for u in c["units"]:
        rows.append({"path": f"{u['code']}/title", "text": u["title"], "edit": False})
        for k in EDIT_U:
            if u.get(k): rows.append({"path": f"{u['code']}/{k}", "text": u[k], "edit": True})
        if u.get("case", {}).get("text"): rows.append({"path": f"{u['code']}/case", "text": u["case"]["text"], "edit": True})
        for cl in u.get("clue", []): rows.append({"path": f"{u['code']}/clue/{cl['id']}", "text": cl["text"], "edit": False, "claim": True})
        for l in u["lessons"]:
            rows.append({"path": f"{u['code']}/{l['code']}/title", "text": l["title"], "edit": False})
            for k in ("big", "hook", "points"):
                for cl in l.get(k, []): rows.append({"path": f"{u['code']}/{l['code']}/{k}/{cl['id']}", "text": cl["text"], "edit": False, "claim": True, "mark": cl["mark"]})
            for k in EDIT_L:
                if l.get(k): rows.append({"path": f"{u['code']}/{l['code']}/{k}", "text": l[k], "edit": True})
    json.dump({"course": c["id"], "title": c["title"], "rows": rows}, open(os.path.join(outdir, c["id"] + ".json"), "w"), ensure_ascii=False, indent=0)
    print(c["id"], len(rows), sum(len(r["text"].split()) for r in rows if r["edit"]), "editable words")

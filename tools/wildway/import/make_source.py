"""Write one source file per course from the import pipeline's outputs.

Usage: python3 -I make_source.py edited.json extras.json flags.json ../source

The source files are what a person edits from now on. build_catalog.py turns them
into the site's catalog and lesson bundles. Nothing here rewords the text.
"""
import json
import os
import sys

edited, extras, flags, outdir = sys.argv[1:5]
E = json.load(open(edited))
X = json.load(open(extras))
F = json.load(open(flags))


def claim(c):
    return {"id": c["id"], "mark": c["mark"], "text": c["text"], "src": c.get("src", [])}


def lesson(l):
    o = {"code": l["code"], "title": l["title"],
         "big": [claim(c) for c in l.get("big", [])],
         "hook": [claim(c) for c in l.get("hook", [])]}
    if l.get("hook_text"): o["hook_text"] = l["hook_text"]
    o["points"] = [claim(c) for c in l.get("points", [])]
    for k in ("task", "check", "answer", "flashback", "flashback_answer"):
        if l.get(k): o[k] = l[k]
    if l.get("flags"): o["flags"] = l["flags"]
    return o


def unit(u):
    o = {"code": u["code"], "kind": u["kind"], "title": u["title"], "pdf_page": u["page"], "prompt": u["prompt"]}
    for k in ("notebook", "notebook_table", "notebook_answer", "opening_answer", "clue_task"):
        if u.get(k): o[k] = u[k]
    if u.get("notebook_invented"): o["notebook_invented"] = True
    if u.get("clue"): o["clue"] = [claim(c) for c in u["clue"]]
    o["lessons"] = [lesson(l) for l in u["lessons"]]
    case = u.get("case", {})
    text = case.get("text") or " ".join(" ".join(p[1]) for p in case.get("other", []))
    o["case"] = {"title": case.get("title", ""), "text": text}
    if case.get("claims"): o["case"]["claims"] = [claim(c) for c in case["claims"]]
    if case.get("table"): o["case"]["table"] = case["table"]
    o["case_answer"] = u["case_answer"]
    o["recap"] = [c["id"] for c in u.get("recap", [])]
    o["boss"] = u["boss"]
    o["boss_answer"] = u["boss_answer"]
    for k in ("unit_flashback", "unit_flashback_answer"):
        if u.get(k): o[k] = u[k]
    o["flags"] = u.get("flags", {})
    return o


os.makedirs(outdir, exist_ok=True)
for c in E["courses"]:
    x = X[c["id"]]
    walk = {"field": x["walk"][0], "seated": x["walk"][1]} if len(x["walk"]) > 1 else {"field": x["walk"][0]}
    src = {
        "id": c["id"],
        "title": c["title"],
        "subtitle": x["intro"]["sub"],
        "intro": x["intro"]["x"],
        "imported_from": {"file": E["source"], "pages": c["pages"]},
        "units": [unit(u) for u in c["units"]],
        "walk": walk,
        "sources": x["sources"],
        "review": {
            "edit_pass": c.get("edit_notes", ""),
            "fact_flags": [{k: f[k] for k in ("path", "text", "concern", "confidence")} for f in F if f["course"] == c["id"]],
        },
    }
    json.dump(src, open(os.path.join(outdir, c["id"] + ".json"), "w"), ensure_ascii=False, indent=1)
    print(c["id"], len(src["units"]), sum(len(u["lessons"]) for u in src["units"]), len(src["sources"]), "sources", len(src["review"]["fact_flags"]), "flags")

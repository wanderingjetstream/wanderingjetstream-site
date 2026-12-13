import json, re, sys, warnings
warnings.filterwarnings("ignore")
import pymupdf as fitz
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from extract import code_split, clean
doc = fitz.open(sys.argv[1]); d = json.load(open(sys.argv[2]))
g = [c for c in d["courses"] if c["id"] == "geology"][0]
for u in g["units"]:
    miss = [l for l in u["lessons"] if not l.get("answer")]
    if not miss: continue
    # key page is the page after the case page: find by scanning pages after the unit opener
    for pn in range(u["page"], u["page"] + 7):
        t = doc[pn - 1].get_text("text")
        if re.search(r"/\s+REVIEW", t) and "Answer key" in t:
            lines = [clean(x) for x in t.split("\n")]
            body = " ".join(x for x in lines if x)
            body = body.split("Answer key", 1)[1]
            # stop at the next heading
            body = re.split(r"\s(?:Case study|Flashback|One possible Boss answer|Two ways through the Boss)\s", body)[0]
            body = re.sub(r"\sWILDWAY / GEOLOGY \d+", " ", body)
            res, pre = code_split(body, [l["code"] for l in u["lessons"]])
            for l in u["lessons"]:
                if l["code"] in res: l["answer"] = res[l["code"]]
            u["notebook_answer"] = pre[len("Notebook"):].strip() if pre.startswith("Notebook") else pre
            break
json.dump(d, open(sys.argv[2], "w"), ensure_ascii=False, indent=1)
print(sum(1 for u in g["units"] for l in u["lessons"] if not l.get("answer")))
print(json.dumps([(l["code"], l["answer"]) for l in g["units"][7]["lessons"]], ensure_ascii=False)[:800], g["units"][7]["notebook_answer"])

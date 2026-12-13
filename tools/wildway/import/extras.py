"""Parse each course's Walk (final assessment, field and seated) and its source list from the PDF.
Usage: python3 -I extras.py in.pdf edited.json out.json"""
import pymupdf, re, json, sys
doc = pymupdf.open(sys.argv[1]); E = json.load(open(sys.argv[2]))
JUNK = re.compile(r"^(W I L D W A Y|F I E L D|WILDWAY|FINAL ASSESSMENT|YOUR WALK|APPENDIX|\d+$)")
TERM = tuple('.?!"”’)')
def lines_of(pno):
    out = []
    for b in doc[pno].get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            t = "".join(s["text"] for s in l["spans"]).strip()
            if t: out.append((t, l["bbox"]))
    return out
def walk_page(pno):
    tabs = doc[pno].find_tables().tables
    boxes = [pymupdf.Rect(t.bbox) for t in tabs]
    raw = [(t, bb) for t, bb in lines_of(pno) if not JUNK.match(t) and not re.fullmatch(r"Window [A-Z]", t)]
    ls, tab_at = [], {}
    for t, bb in raw:
        hit = [i for i, b in enumerate(boxes) if b.intersects(pymupdf.Rect(bb))]
        if hit:
            tab_at.setdefault(len(ls), hit[0]); continue
        ls.append(t)
    ls = [t for t in ls if not t.startswith("Practice drawing")]
    # rejoin practice-drawing captions that wrapped ("are schematic.")
    ls = [t for t in ls if not re.fullmatch(r"(are )?schematic\.", t)]
    title, rest = ls[0], ls[1:]
    secs, cur, intro = [], None, []
    prev_end = True
    for i, t in enumerate(rest):
        if (i + 1) in tab_at and cur is not None:
            cur["table"] = [[re.sub(r"\s+", " ", c or "").strip() for c in r] for r in tabs[tab_at[i + 1]].extract()]
        head = len(t) < 64 and not t.endswith(TERM) and prev_end
        if head:
            cur = {"t": t, "x": []}; secs.append(cur)
        else:
            (cur["x"] if cur else intro).append(t)
        prev_end = t.endswith(TERM)
    j = lambda a: re.sub(r"\s+", " ", " ".join(a)).strip()
    parts = []
    for s in secs:
        m = re.match(r"(.+?)\s*•\s*(.+)$", s["t"])
        p = {"t": m.group(1) if m else s["t"], "sub": m.group(2) if m else "", "x": j(s["x"])}
        if s.get("table"): p["table"] = s["table"]
        parts.append(p)
    return {"title": title, "intro": j(intro), "parts": parts}
def sources(pages):
    src = {}; order = []
    for pno in pages:
        ls = lines_of(pno)
        links = [(pymupdf.Rect(l["from"]), l["uri"]) for l in doc[pno].get_links() if l.get("uri")]
        cur = None
        for t, bb in ls:
            m = re.match(r"^([SGE]\d{2,3})\b\s*(.*)$", t)
            if m:
                cur = m.group(1); src[cur] = {"text": m.group(2), "url": ""}; order.append(cur)
            elif cur and not JUNK.match(t) and not t.startswith(("Sources and Further", "Retrieved", "Sources S")) and not re.match(r"^www\.|^[a-z0-9.-]+\.(gov|org|edu|com|net)(\.[a-z]{2})?$", t):
                src[cur]["text"] = (src[cur]["text"] + " " + t).strip()
            if cur:
                r = pymupdf.Rect(bb)
                for lr, u in links:
                    if lr.intersects(r) and not src[cur]["url"]: src[cur]["url"] = u
    for k in src:
        t = re.sub(r"(\s+(?:[CB]\d{2}\.\d+[a-z]?|[A-Z]\d))+\s*$", "", src[k]["text"])
        src[k]["text"] = re.sub(r"\s*•\s*", " • ", t).strip(" •")
    return src
out = {}
for c in E["courses"]:
    fa = [x["page"] - 1 for x in c["back"] if "FINAL ASSESSMENT" in x["label"] or "YOUR WALK" in x["label"]]
    sp = [x["page"] - 1 for x in c["back"] if "Sources and Further Reading" in doc[x["page"] - 1].get_text()]
    w = [walk_page(p) for p in fa]
    while len(w) > 2:  # a seated version spread over two pages: the later page's title becomes a part
        extra = w.pop(); w[1]["parts"].append({"t": extra["title"], "sub": "", "x": extra["intro"]}); w[1]["parts"] += extra["parts"]
    out[c["id"]] = {"walk": w, "sources": sources(sp)}
json.dump(out, open(sys.argv[3], "w"), ensure_ascii=False, indent=1)
for k, v in out.items():
    print(k, len(v["walk"]), [ (w["title"], [p["t"] for p in w["parts"]]) for w in v["walk"]], len(v["sources"]), sum(1 for s in v["sources"].values() if s["url"]))
def intro(pno, title):
    ls = [t for t, _ in lines_of(pno) if not JUNK.match(t) and not t.startswith("NATURAL HISTORY")]
    i = next(k for k, t in enumerate(ls) if t.lower() == title.lower())
    sub, body = ls[i + 1], []
    for t in ls[i + 2:]:
        if len(t) < 64 and not t.endswith(TERM) and (not body or body[-1].endswith(TERM)): break
        body.append(t)
    return {"sub": sub, "x": re.sub(r"\s+", " ", " ".join(body)).strip()}
for c in E["courses"]:
    out[c["id"]]["intro"] = intro(c["front"][0]["page"] - 1, c["title"])
json.dump(out, open(sys.argv[3], "w"), ensure_ascii=False, indent=1)

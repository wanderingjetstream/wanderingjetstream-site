"""Extract the Wildway collected edition PDF into structured course source data.

Usage: python3 -I extract.py <pdf> <out.json>

The PDF bookmarks give the skeleton (course > unit > lesson, with page numbers).
Page text comes from PyMuPDF blocks with the running header and footer removed;
tables come from PyMuPDF's table finder. Nothing is reworded here: this step only
moves the author's text into fields. Editing happens in a later, separate step.
"""
import json
import re
import sys
import warnings

warnings.filterwarnings("ignore")
import pymupdf as fitz  # noqa: E402

COURSE_IDS = {
    "Plants": "plants", "Fish": "fish", "Fungi": "fungi",
    "Insects and other invertebrates": "invertebrates", "Mammals": "mammals",
    "Reptiles and amphibians": "herps", "Marine life": "marine",
    "Geology": "geology", "Ecology": "ecology",
}
MARKS = {"✔": "supported", "◆": "disputed", "❝": "popular"}
HEADS = ["Big Ideas recap", "Big Idea", "Hook", "Key points", "Quick check", "Flashback",
         "Boss question", "Answer key", "Opening exercise", "Case study", "Two ways through the Boss",
         "One possible Boss answer", "Return to your notebook", "Lessons", "Your notebook",
         "A clue to test", "Before you begin", "Notebook"]
SRC = r"(?:[A-Z]\d{2,3})"
CID = r"(?:[A-Z]{0,2}\d+(?:\.\d+)?[a-z]?|[A-Z]\d+)"
CLAIM = re.compile(r"([✔◆❝])\s*(.+?[.?!”\"’)])\s+(" + CID + r")((?:\s+" + SRC + r")+)(?=\s|$)", re.S)
TOP, BOTTOM = 52, 790


def clean(s):
    s = s.replace("­", "").replace("ﬁ", "fi").replace("ﬂ", "fl")
    s = re.sub(r"[ \t]+", " ", s)
    return s.strip()


def page_lines(page):
    """Return (section_label, lines) for a page, excluding header, footer and table cells."""
    tabs = page.find_tables().tables
    tboxes = [fitz.Rect(t.bbox) for t in tabs]
    lines, label = [], None
    for b in page.get_text("blocks", sort=True):
        x0, y0, x1, y1, txt = b[:5]
        if y1 < TOP or y0 > BOTTOM or b[6] != 0:
            continue
        r = fitz.Rect(x0, y0, x1, y1)
        if any(tb.intersects(r) and (r & tb).get_area() > 0.5 * r.get_area() for tb in tboxes):
            continue
        for ln in txt.split("\n"):
            ln = clean(ln)
            if not ln:
                continue
            if label is None:
                label = ln
                continue
            lines.append(ln)
    tables = [[[clean(c or "") for c in row] for row in t.extract()] for t in tabs]
    return label, lines, tables


def is_axis_noise(ln):
    return bool(re.fullmatch(r"[\d\s.,%–-]+", ln))


def split_heads(lines):
    out, head, cur = [], None, []
    for ln in lines:
        h = next((h for h in HEADS if ln == h or ln.startswith(h + " • ")), None)
        if h:
            out.append((head, cur))
            head, cur = h, [ln[len(h):].lstrip(" •")] if ln != h else []
        else:
            cur.append(ln)
    out.append((head, cur))
    return out


def items(lines):
    """Split a run of lines into claims and prose. Claims keep mark, text, claim id and sources."""
    text = " ".join(ln for ln in lines if ln and not is_axis_noise(ln))
    text = re.sub(r"\s+", " ", text).strip()
    out, pos = [], 0
    for m in CLAIM.finditer(text):
        pre = text[pos:m.start()].strip()
        if pre:
            out.append(pre)
        out.append({"mark": MARKS[m.group(1)], "text": m.group(2).strip(), "id": m.group(3),
                    "src": m.group(4).split()})
        pos = m.end()
    rest = text[pos:].strip()
    if rest:
        # a mark with no recognisable id: keep it as a claim without an id
        if rest[0] in MARKS:
            out.append({"mark": MARKS[rest[0]], "text": rest[1:].strip(), "id": None, "src": []})
        else:
            out.append(rest)
    return out


def prose(its):
    return " ".join(x for x in its if isinstance(x, str)).strip()


def claims(its):
    return [x for x in its if isinstance(x, dict)]


def code_split(text, codes):
    """Split answer-key text on known lesson codes. Returns {code: text} and leftover prefix."""
    pat = re.compile(r"(?:(?<=\s)|^)(Flashback\s+)?(" + "|".join(re.escape(c) for c in sorted(codes, key=len, reverse=True)) + r")(?=\s)")
    res, last, lastkey, pre = {}, 0, None, ""
    for m in pat.finditer(text):
        seg = text[last:m.start()].strip()
        if lastkey is None:
            pre = seg
        else:
            res[lastkey] = (res.get(lastkey, "") + " " + seg).strip()
        lastkey = ("flashback:" if m.group(1) else "") + m.group(2)
        last = m.end()
    if lastkey is not None:
        res[lastkey] = (res.get(lastkey, "") + " " + text[last:].strip()).strip()
    else:
        pre = text.strip()
    return res, pre


def unit_code(title, label, n_core):
    m = re.match(r"^(C\d+|B\d+|\d+)\s+(.*)$", title.strip())
    raw, name = m.group(1), m.group(2).strip()
    bonus = raw.startswith("B") or ("BONUS" in (label or ""))
    if raw.startswith("C"):
        num = int(raw[1:])
    elif raw.startswith("B"):
        num = int(raw[1:])
    else:
        num = int(raw)
        if bonus and num > n_core:
            num -= n_core
    return ("B%02d" % num if bonus else "C%02d" % num), name, raw


def parse_lessons(lines, lesson_entries):
    """lesson_entries: [(code, title)] in order. Return {code: lesson}."""
    titles = {c: t for c, t in lesson_entries}
    out, cur, buf = {}, None, []

    def start_of(i):
        ln = lines[i]
        for c, t in lesson_entries:
            if ln == c and i + 1 < len(lines) and lines[i + 1].startswith(t[:12]):
                return c, 2
            if ln.startswith(c + " ") and ln[len(c) + 1:].startswith(t[:12]):
                return c, 1
        return None, 0

    i = 0
    while i < len(lines):
        c, skip = start_of(i)
        if c:
            if cur:
                out[cur] = buf
            cur, buf = c, []
            # title may wrap onto following lines; consume until it is complete
            got = lines[i + skip - 1] if skip == 2 else lines[i][len(c) + 1:]
            i += skip
            while len(got) < len(titles[c]) and i < len(lines) and titles[c].startswith((got + " " + lines[i])[:len(got) + 1 + len(lines[i])]):
                got += " " + lines[i]
                i += 1
            continue
        if cur:
            buf.append(lines[i])
        i += 1
    if cur:
        out[cur] = buf
    res = {}
    for c, ls in out.items():
        L = {"code": c, "title": titles[c]}
        for h, part in split_heads(ls):
            its = items(part)
            if h == "Big Idea":
                L["big"] = claims(its)
                if prose(its):
                    L["big_text"] = prose(its)
            elif h == "Hook":
                L["hook"] = claims(its)
                L["hook_text"] = prose(its)
            elif h == "Key points":
                L["points"] = claims(its)
                L["task"] = prose(its)
            elif h == "Quick check":
                L["check"] = prose(its)
            elif h == "Flashback":
                L["flashback"] = prose(its)
            elif h is None:
                if its:
                    L["lead"] = its
            else:
                L.setdefault("other", []).append([h, its])
        res[c] = L
    return res


def main(pdf, outp):
    doc = fitz.open(pdf)
    toc = doc.get_toc()
    npages = doc.page_count
    pages = {}

    def P(pn):
        if pn not in pages:
            pages[pn] = page_lines(doc[pn - 1])
        return pages[pn]

    # course ranges
    tops = [(t[1].strip(), t[2]) for t in toc if t[0] == 1]
    courses = []
    for k, (name, start) in enumerate(tops):
        if name not in COURSE_IDS:
            continue
        end = tops[k + 1][1] - 1 if k + 1 < len(tops) else npages
        courses.append((COURSE_IDS[name], name, start, end))

    data = {"source": "Wildway-Complete.pdf", "courses": []}
    for cid, name, a, b in courses:
        entries = [t for t in toc if a <= t[2] <= b and t[0] >= 2]
        # group units
        units, cur = [], None
        n_core = 0
        for t in entries:
            lvl, title, pn = t
            if lvl == 2 and re.match(r"^(C\d+|B\d+|\d+)\s+\S", title.strip()) and not title.startswith("Walk"):
                cur = {"toc": title, "page": pn, "lessons": [], "case_page": None, "key_page": None}
                units.append(cur)
            elif lvl == 2:
                cur = None
            elif lvl == 3 and cur is not None:
                tt = title.strip()
                m = re.match(r"^((?:[BC])?\d+\.\d+)\s+(.*)$", tt)
                if m:
                    cur["lessons"].append((m.group(1), m.group(2).strip(), pn))
                elif tt.startswith("Case"):
                    cur["case_page"] = pn
                elif tt.startswith("Answers"):
                    cur["key_page"] = pn
        # number of core units: units whose opener label is not a bonus label
        labels = [P(u["page"])[0] or "" for u in units]
        n_core = sum(1 for lab, u in zip(labels, units) if "BONUS" not in lab and not re.match(r"^B\d+\s", u["toc"]))
        C = {"id": cid, "title": name, "pages": [a, b], "units": [], "front": [], "back": []}
        unit_pages = set()
        for u, lab in zip(units, labels):
            code, uname, raw = unit_code(u["toc"], lab, n_core)
            U = {"code": code, "kind": "bonus" if code.startswith("B") else "core", "title": uname,
                 "pdf_number": raw, "page": u["page"]}
            # opener page
            _, ol, otabs = P(u["page"])
            unit_pages.add(u["page"])
            parts = split_heads(ol)
            head = items(parts[0][1])
            hp = [x for x in head if isinstance(x, str)]
            U["prompt"] = " ".join(hp).replace(uname, "", 1).strip() if hp else ""
            for h, part in parts[1:]:
                its = items(part)
                if h == "Your notebook":
                    nb = prose(its)
                    if nb.startswith("Invented record"):
                        U["notebook_invented"] = True
                        nb = nb[len("Invented record"):].strip()
                    # drop chart axis captions that trail the prompt ("A • B" with no sentence end)
                    m = re.match(r"^(.*[.?!])\s+([^.?!]*•[^.?!]*)$", nb)
                    if m:
                        nb = m.group(1)
                    U["notebook"] = nb
                    if otabs:
                        U["notebook_table"] = otabs[0]
                elif h == "A clue to test":
                    U["clue"] = claims(its)
                    U["clue_task"] = prose(its)
                elif h == "Before you begin":
                    U["before"] = prose(its)
                elif h == "Lessons":
                    pass
                elif its:
                    U.setdefault("opener_other", []).append([h, its])
            if otabs and "notebook_table" not in U:
                U["notebook_table"] = otabs[0]
            # lesson pages: from first lesson page to page before case page
            lp = sorted({pn for _, _, pn in u["lessons"]})
            lines = []
            ltabs = []
            for pn in lp:
                unit_pages.add(pn)
                _, ls, tb = P(pn)
                lines += ls
                ltabs += tb
            ents = [(c, t) for c, t, _ in u["lessons"]]
            L = parse_lessons(lines, ents)
            U["lessons"] = [L.get(c, {"code": c, "title": t, "missing": True}) for c, t in ents]
            if ltabs:
                U["lesson_tables"] = ltabs
            # case and boss
            if u["case_page"]:
                unit_pages.add(u["case_page"])
                _, cl, ctabs = P(u["case_page"])
                cparts = split_heads(cl)
                first = cparts[0][1]
                ctitle = first[0] if first and first[0][:1] not in MARKS else ""
                its = items(first[1:] if ctitle else first)
                strs = [x for x in its if isinstance(x, str)]
                case = {"title": ctitle, "text": " ".join(strs), "claims": claims(its)}
                for h, part in cparts[1:]:
                    pi = items(part)
                    if h == "Big Ideas recap":
                        U["recap"] = claims(pi)
                    elif h == "Boss question":
                        U["boss"] = prose(pi)
                    elif h == "Flashback":
                        U["unit_flashback"] = prose(pi)
                    else:
                        case.setdefault("other", []).append([h, pi])
                if ctabs:
                    case["table"] = ctabs[0]
                U["case"] = case
            # answer key
            if u["key_page"]:
                unit_pages.add(u["key_page"])
                _, kl, _ = P(u["key_page"])
                codes = [c for c, _ in ents]
                for h, part in split_heads(kl):
                    txt = prose(items(part))
                    if h in ("Answer key", "Notebook"):
                        if h == "Notebook":
                            txt = "Notebook " + txt
                        res, pre = code_split(txt, codes)
                        if pre.startswith("Notebook"):
                            U["notebook_answer"] = pre[len("Notebook"):].strip()
                        elif pre:
                            U["answer_pre"] = pre
                        for k, v in res.items():
                            if k.startswith("flashback:"):
                                for l in U["lessons"]:
                                    if l["code"] == k.split(":")[1]:
                                        l["flashback_answer"] = v
                            else:
                                for l in U["lessons"]:
                                    if l["code"] == k:
                                        if v.startswith(l["title"]):
                                            v = v[len(l["title"]):].strip()
                                        l["answer"] = v
                    elif h == "Opening exercise":
                        U["opening_answer"] = txt
                    elif h == "Case study":
                        U["case_answer"] = txt
                    elif h in ("Two ways through the Boss", "One possible Boss answer"):
                        U["boss_answer"] = txt
                    elif h == "Return to your notebook":
                        U["return"] = txt
                    elif h == "Flashback":
                        U["unit_flashback_answer"] = txt
                    elif txt:
                        U.setdefault("key_other", []).append([h, txt])
            C["units"].append(U)
        # everything else (intro, walk, appendices) kept as page text for review
        for pn in range(a, b + 1):
            if pn in unit_pages:
                continue
            lab, ls, tb = P(pn)
            rec = {"page": pn, "label": lab, "items": items(ls) if ls else []}
            if tb:
                rec["tables"] = tb
            first_unit = min((u["page"] for u in units), default=b + 1)
            (C["front"] if pn < first_unit else C["back"]).append(rec)
        data["courses"].append(C)
    json.dump(data, open(outp, "w"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])

#!/usr/bin/env python3
"""Check Wildway's generated catalog and the Course Packs it loads. Exits 1 on any problem.

Run from the repo root:  python3 -I tools/wildway/validate.py

Checks the schema, ids, tags against the vocabulary, that each pack under wildway/packs/
matches tools/wildway/packs.lock.json, that the catalog and each pack agree, that every claim's
source code is in the pack's source list, the access rules (a paid course never ships its
lessons in the static site), and the house copy rules on the text the page shows.

It also runs the style checker in style/check.py (the rules in STYLE.md) on every lesson
course. A course with "style": "strict" in catalog.config.json fails on any style problem.
The others are counted and printed, so the rollout can switch them on one at a time.
Pass --style-detail to list every style problem in the courses that are not yet strict.
"""
import hashlib
import json
import os
import re
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "style"))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import check as style  # noqa: E402
import packs  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = os.path.join(ROOT, "wildway")
problems = []


def bad(where, msg):
    problems.append("%s: %s" % (where, msg))


def read_js(path):
    s = open(path, encoding="utf-8").read()
    if "Do not edit" not in s.splitlines()[0]:
        bad(path, "missing generated header")
    return json.loads(s[re.search(r"=\s*\{", s).end() - 1:s.rindex("}") + 1])


BANNED = ["seamless", "curated", "immersive", "dive in", "your journey", "empower", "elevate", "delve",
          "tapestry", "embark", "vibrant", "leverage", "game-changer", "unlock your"]
DASH = re.compile(r"[–—]| - | -- ")
BRITISH = re.compile(r"\b(colour\w*|(kilo|centi|milli)?metres?|centres?|programmes?|labell(ed|ing)|organis(er|ers|ed|ing|ation)|grey(ish)?|signalling|crystallised|favourite\w*|neighbour\w*|behaviour\w*)\b", re.I)
LEADIN = re.compile(r"^(Tip|Note|Pro tip|Remember|Important):", re.I)
MARKS = {"supported", "disputed", "popular"}
ID = re.compile(r"^[a-z]+(/[A-Z]\d{2}(/\d+)?)?$")


# A sourced claim may use a banned word in its technical sense. Each exception is listed with its reason.
ALLOW = {}


def text_ok(where, t, claim=""):
    if not isinstance(t, str):
        return
    if DASH.search(t):
        bad(where, "dash used as punctuation: " + t[max(0, DASH.search(t).start() - 30):][:70])
    low = t.lower()
    for w in BANNED:
        if re.search(r"\b" + re.escape(w) + r"\b", low) and (w, claim) not in ALLOW:
            bad(where, "banned word '%s'" % w)
    m = BRITISH.search(t)
    if m:
        bad(where, "British spelling '%s'" % m.group(0))
    if LEADIN.match(t):
        bad(where, "label lead-in")
    if re.search(r"https?://", t):
        bad(where, "web address in lesson text")


SOUND_LICENCES = ("CC0-1.0", "CC-BY-4.0")


def walk_text(where, o, claim=""):
    if isinstance(o, str):
        text_ok(where, o, claim)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            walk_text("%s[%d]" % (where, i), v)
    elif isinstance(o, dict):
        if "mark" in o and "id" in o:
            claim = "%s:%s" % (where.split("/")[1].split(".")[0], o["id"])
        for k, v in o.items():
            if k in ("id", "src", "mark", "flags", "url", "species", "licence"):
                continue
            walk_text(where + "." + k, v, claim)


def main():
    cfg = json.load(open(os.path.join(ROOT, "tools", "wildway", "catalog.config.json"), encoding="utf-8"))
    strict = {c["id"] for c in cfg["courses"] if c.get("style") == "strict"}
    style_counts = {}
    cat = read_js(os.path.join(SITE, "catalog.js"))
    regions = read_js(os.path.join(SITE, "regions.js"))
    V = cat["vocab"]
    if cat.get("schema") != 1:
        bad("catalog", "unknown schema %r" % cat.get("schema"))
    if cat["regions"] != [r["id"] for r in regions["regions"]]:
        bad("catalog", "region list differs from regions.js")
    lock = json.load(open(os.path.join(ROOT, "tools", "wildway", "packs.lock.json"), encoding="utf-8"))
    locked = {x["id"]: x for x in lock["packs"]}
    if not re.match(r"^[0-9a-f]{40}$", lock.get("commit", "")):
        bad("packs.lock.json", "no bird-data commit")
    if set(locked) != {c["id"] for c in cat["courses"]}:
        bad("packs.lock.json", "the locked packs and the catalog's courses differ")
    seen = set()
    for c in cat["courses"]:
        w = "catalog/" + c["id"]
        for k in ("id", "title", "author", "edition", "access", "tags", "units", "counts", "bundle", "format"):
            if k not in c:
                bad(w, "missing " + k)
        if c["id"] in seen:
            bad(w, "duplicate course id")
        seen.add(c["id"])
        a = c["access"]
        if a["tier"] not in V["access"]:
            bad(w, "access tier %r" % a["tier"])
        if c["author"]["kind"] not in V["author"]:
            bad(w, "author kind")
        t = c["tags"]
        for r in t["regions"]:
            if r != "anywhere" and r not in cat["regions"]:
                bad(w, "unknown region " + r)
        for k in ("habitat", "setting", "season"):
            for x in t[k]:
                if x not in V[k]:
                    bad(w, "%s tag %r not in vocabulary" % (k, x))
        if t["level"] not in V["level"]:
            bad(w, "level tag")
        ids = set()
        for u in c["units"]:
            if not ID.match(u["id"]) or u["id"] in ids:
                bad(w, "bad or duplicate unit id " + u["id"])
            ids.add(u["id"])
            for l in u["lessons"]:
                if l["id"] in ids:
                    bad(w, "duplicate lesson id " + l["id"])
                ids.add(l["id"])
        if set(a["open_units"]) - {u["code"] for u in c["units"]}:
            bad(w, "open_units names a unit that does not exist")
        n = sum(len(u["lessons"]) for u in c["units"])
        if c["counts"]["lessons"] != n or c["counts"]["units"] != len(c["units"]):
            bad(w, "counts do not match units")
        walk_text(w, {k: c.get(k) for k in ("title", "subtitle", "intro")})
        # Lessons of a paid course are served by the app after purchase, never from this static site.
        if a["tier"] == "paid":
            bad(w, "a paid course must not ship a lesson bundle on the static site")
        if c["format"] == "stops":
            continue
        path = os.path.join(SITE, c["bundle"]["src"])
        data = open(path, "rb").read()
        if len(data) != c["bundle"]["bytes"] or hashlib.sha256(data).hexdigest()[:16] != c["bundle"]["sha256"]:
            bad(w, "bundle size or hash is stale; run build_catalog.py")
        wb = "pack/" + c["id"]
        if c["bundle"]["src"] != "packs/%s.js" % c["id"]:
            bad(w, "bundle is not packs/%s.js" % c["id"])
        if "Do not edit" not in data.decode("utf-8").splitlines()[0]:
            bad(wb, "missing generated header")
        pk = packs.read_pack_js(path)
        if pk.get("format") != packs.FORMAT or pk.get("format_version") != packs.FORMAT_VERSION:
            bad(wb, "not a %s v%d pack" % (packs.FORMAT, packs.FORMAT_VERSION))
        lk = locked.get(c["id"], {})
        if hashlib.sha256(packs.dump(pk).encode("utf-8")).hexdigest() != lk.get("json_sha256"):
            bad(wb, "pack differs from packs.lock.json; run import_packs.py")
        if pk["pack"]["id"] != c["id"] or pk["pack"].get("version") != lk.get("version"):
            bad(wb, "pack id or version differs from the lock")
        b = packs.to_bundle(pk)
        if b["id"] != c["id"] or b["edition"] != c["edition"]:
            bad(wb, "id or edition differs from catalog")
        if [u["id"] for u in b["units"]] != [u["id"] for u in c["units"]]:
            bad(wb, "units differ from catalog")
        src = b["sources"]
        for code, sv in src.items():
            if not re.match(r"^[A-Z][A-Z0-9]*(-[A-Z0-9]+)*$", code) or not sv.get("text"):
                bad(wb, "bad source " + code)
            if sv.get("url") and not sv["url"].startswith("https://"):
                bad(wb, "source %s is not https" % code)

        def claim(where, cl):
            if cl.get("mark") not in MARKS:
                bad(where, "claim mark %r" % cl.get("mark"))
            if not cl.get("text") or not cl.get("id"):
                bad(where, "claim without text or id")
            for s in cl.get("src", []):
                if s not in src:
                    bad(where, "claim %s cites %s, which is not in the source list" % (cl.get("id"), s))
        for u, cu in zip(b["units"], c["units"]):
            wu = "%s/%s" % (wb, u["code"])
            for k in ("title", "prompt", "lessons"):
                if not u.get(k):
                    bad(wu, "missing " + k)
            for k, ka in (("case", "case_answer"), ("boss", "boss_answer")):
                if bool(u.get(k)) != bool(u.get(ka)):
                    bad(wu, "%s without its answer" % k)
            if bool(u.get("boss")) != bool(cu.get("boss")):
                bad(wu, "boss question differs from catalog")
            if u["title"] != cu["t"]:
                bad(wu, "title differs from catalog")
            for cl in u.get("clue", []) + (u.get("case") or {}).get("claims", []):
                claim(wu, cl)
            if [l["id"] for l in u["lessons"]] != [l["id"] for l in cu["lessons"]]:
                bad(wu, "lesson ids differ from catalog")
            for l in u["lessons"]:
                wl = "%s/%s" % (wu, l["code"])
                for k in ("title", "big", "task", "check", "answer"):
                    if not l.get(k):
                        bad(wl, "missing " + k)
                if bool(l.get("flashback")) != bool(l.get("flashback_answer")):
                    bad(wl, "flashback without its answer")
                for k in ("big", "points"):
                    for cl in l.get(k, []):
                        claim(wl, cl)
                for x in l.get("contrast", []):
                    for sc in x["src"]:
                        if sc not in src:
                            bad(wl, "contrast cites %s, which is not in the source list" % sc)
                for x in l.get("sounds", []):
                    if not x.get("credit") or x.get("licence") not in SOUND_LICENCES:
                        bad(wl, "recording without a credit or a CC0 / CC BY licence (D320)")
                    if not x.get("url", "").startswith("https://"):
                        bad(wl, "recording without an https link to its original")
                for t in l.get("species", []):
                    if t not in {sp["id"] for sp in b["species"]}:
                        bad(wl, "names %s, which is not in the pack's species" % t)
            walk_text(wu, u)
        if b["walk"]:
            if not b["walk"].get("field", {}).get("parts"):
                bad(wb, "walk has no field parts")
            walk_text(wb + ".walk", b["walk"])
        for sp in b["species"]:
            ws = "%s/%s" % (wb, sp["id"])
            for x in sp.get("field_marks", []) + sp.get("lookalikes", []) + sp.get("range", []):
                if not x.get("src"):
                    bad(ws, "unsourced field mark, look-alike or range row")
                for sc in x.get("src", []):
                    if sc not in src:
                        bad(ws, "cites %s, which is not in the source list" % sc)
            walk_text(ws, {"common": sp["common"], "marks": [m["text"] for m in sp.get("field_marks", [])],
                           "lookalikes": [x["text"] for x in sp.get("lookalikes", [])]})
        sb = dict(b, title=c["title"], subtitle=c.get("subtitle", ""), intro=c.get("intro", ""))
        rep, grades = style.check_course(sb)
        if c["id"] in strict:
            for where, kind, msg in rep.items:
                bad("style/" + where, "%s: %s" % (kind, msg))
        else:
            style_counts[c["id"]] = rep
            if "--style-detail" in sys.argv:
                for where, kind, msg in rep.items:
                    print("style (not yet strict) %s: %s: %s" % (where, kind, msg))
        if grades:
            print("style %-14s %-6s reading grade %.1f, %d problems" % (c["id"], "strict" if c["id"] in strict else "count", sum(grades) / len(grades), len(rep.items)))
    for cid, rep in sorted(style_counts.items()):
        print("style %s not yet strict: %d problems %s" % (cid, len(rep.items), json.dumps(rep.by_kind())))
    app_checks()
    for p in problems[:200]:
        print(p)
    print("courses %d, lessons %d, problems %d" % (len(cat["courses"]), sum(c["counts"]["lessons"] for c in cat["courses"]), len(problems)))
    sys.exit(1 if problems else 0)


CONTACT = re.compile(r"https?://|www\.|@[a-z0-9-]+\.|\(?\b\d{3}\)?[ .-]\d{3}[ .-]\d{4}\b", re.I)


def strip_sources(o):
    if isinstance(o, dict):
        return {k: strip_sources(v) for k, v in o.items() if k not in ("sources", "src", "unverified")}
    if isinstance(o, list):
        return [strip_sources(v) for v in o]
    return o


def app_checks():
    """The app layer: app-data.js, the garden bundles and the plain JSON for the iOS app."""
    import glob, hashlib
    app = read_js(os.path.join(SITE, "app-data.js"))
    for it in app.get("local", []):
        w = "local/" + it.get("id", "?")
        if it.get("example") is not True:
            bad(w, "local item not marked as an example")
        for k in ("url", "website", "phone", "email", "address"):
            if k in it or k in it.get("listing", {}) or k in it.get("author", {}):
                bad(w, "contact field '%s' on an example" % k)
        blob = json.dumps(it, ensure_ascii=False)
        if CONTACT.search(blob):
            bad(w, "contact detail in an example: " + CONTACT.search(blob).group(0))
        walk_text(w, strip_sources(it))
    walk_text("garden.flow", strip_sources(app.get("garden", {}).get("flow", {})))
    walk_text("garden.principles", strip_sources(app.get("garden", {}).get("principles", [])))
    for f in sorted(glob.glob(os.path.join(SITE, "garden", "*.js"))):
        G = read_js(f)
        rid = G.get("region")
        if rid + ".js" != os.path.basename(f):
            bad(f, "garden bundle region does not match its file name")
        if True:
            for p in G.get("plants", []):
                walk_text("garden/%s/%s" % (rid, p.get("id")), strip_sources({k: v for k, v in p.items() if k in ("common", "notes")}))
            walk_text("garden/%s.practices" % rid, strip_sources(G.get("practices", [])))
    man_path = os.path.join(SITE, "data", "manifest.json")
    if not os.path.exists(man_path):
        bad("data", "manifest.json missing")
        return
    man = json.load(open(man_path, encoding="utf-8"))
    for f in man.get("files", []):
        fp = os.path.join(SITE, "data", f["path"])
        if not os.path.exists(fp):
            bad("data/" + f["path"], "listed in manifest but missing")
        elif hashlib.sha256(open(fp, "rb").read()).hexdigest() != f["sha256"]:
            bad("data/" + f["path"], "hash does not match manifest")


if __name__ == "__main__":
    main()

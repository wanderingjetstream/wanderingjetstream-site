"""Builds the example course links, the three-card deck links and /postlet/examples/.

Links follow the app's CourseLink v1 / DeckLink v1 payloads (STORES/Lessons/CourseLink.swift,
DeckLink.swift): JSON, raw DEFLATE, base64url without padding, after "#v1." or "#k1.".
The app regenerates lessons from recipeID + recipeVersion + seed, so the checks below mirror
RecipeEligibility and RecipeEngine.chunkItems to make sure each one builds.
"""
import base64, json, uuid, zlib, math, html, re
from examples_data import EXAMPLES, HOME, SUBJECTS

LEX = "/home/claude/wayword/RESOURCES"
RECIPES = "/home/claude/wayword/RESOURCES/Recipes"
SEED = 20261210
NS = uuid.UUID("5f0a6c1e-2b7d-4e0a-9a51-0e7d2d1c0b10")
LINK_BASE = "https://wanderingjetstream.com/postlet/c/#"
PACK = set()
import os
PACK = {f[:-4] for f in os.listdir("/home/claude/wanderingjetstream-site/postlet/pack") if f.endswith(".png")}


def b64(raw):
    return base64.urlsafe_b64encode(raw).decode().rstrip("=")


def frag(prefix, payload):
    js = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode()
    c = zlib.compressobj(9, zlib.DEFLATED, -15)
    return prefix + b64(c.compress(js) + c.flush())


def decode(fragment):
    body = fragment[3:]
    return json.loads(zlib.decompress(base64.urlsafe_b64decode(body + "=" * (-len(body) % 4)), -15))


def chunk_count(n, size=None):
    if size:
        return math.ceil(n / max(size, 1))
    if n <= 6:
        return 1 if n else 0
    count = math.ceil(n / 5)
    if count > 1 and n // count < 4 and math.ceil(n / (count - 1)) <= 6:
        count -= 1
    return count


def recipe(id_):
    d = json.load(open(f"{RECIPES}/recipe_{id_}.json"))
    d.setdefault("version", 1)
    return d


def check(ex, items, relations):
    kind = ex.get("kind")
    r = recipe("quiz" if kind == "quiz" else ex["recipe"])
    needs = r["needs"]
    n = len(items)
    assert n >= needs["minItems"], (ex["slug"], "too few items")
    for facet in needs["facets"]:
        if facet == "gloss":
            assert sum(1 for it in items if it.get("g")) >= needs["minItems"], (ex["slug"], "gloss")
    if needs.get("minItemsWithDetail"):
        assert sum(1 for it in items if it.get("d")) >= needs["minItemsWithDetail"], (ex["slug"], "detail")
    if needs.get("minPrecedesChain"):
        chain = sum(1 for rel in relations if rel["k"] == "precedes") + 1
        assert chain - 1 >= needs["minPrecedesChain"], (ex["slug"], "chain")
    if needs.get("minTaxonomyTargets"):
        targets = {}
        for rel in relations:
            if rel["k"] == "isA":
                targets.setdefault(rel["o"], []).append(rel["f"])
        ok = [t for t, m in targets.items() if len(m) >= needs.get("minMembersPerTarget", 2)]
        assert len(ok) >= needs["minTaxonomyTargets"], (ex["slug"], "taxonomy")
    for it in items:
        assert it["l"].strip()
        if it.get("p"):
            assert it["p"] in PACK, (ex["slug"], it["p"])
        if it.get("d") and r["id"] in ("concepts", "quiz"):
            assert it["l"].lower() in it["d"].lower(), (ex["slug"], "cloze", it["l"])
    assert ex["cover"] in PACK
    return r


def course_link(ex):
    cid = uuid.uuid5(NS, "postlet.example." + ex["slug"])
    items = []
    for i, (label, gloss, detail, sticker) in enumerate(ex["items"]):
        iid = uuid.uuid5(NS, f"postlet.example.{ex['slug']}.{i}")
        it = {"i": b64(iid.bytes), "l": label, "g": gloss}
        if detail: it["d"] = detail
        if sticker: it["p"] = sticker
        items.append(it)
    labels = [it["l"] for it in items]
    relations = []
    if ex.get("chain"):
        relations = [{"f": i, "k": "precedes", "o": i + 1} for i in range(len(items) - 1)]
    for a, b in ex.get("isa", []):
        relations.append({"f": labels.index(a), "k": "isA", "o": labels.index(b)})
    r = check(ex, items, relations)
    quiz = ex.get("kind") == "quiz"
    lang = ex.get("language")
    if quiz:
        lessons = 1
    else:
        chunks = chunk_count(len(items), ex.get("per_lesson"))
        lessons = chunks + (1 if chunks > 1 and not ex.get("per_lesson") else 0)
    p = {"v": 1, "courseID": str(cid).upper(), "title": ex["title"], "author": "Postlet",
         "summary": ex["summary"], "cover": ex["cover"],
         "isLanguageCourse": bool(lang), "accentSensitive": False,
         "items": items, "relations": relations,
         "recipeID": r["id"], "recipeVersion": r["version"], "seed": SEED,
         "meta": {"lessonCount": lessons, "itemCount": len(items)}}
    if lang:
        p["language"] = lang
        p["answerLanguage"] = "en"
    else:
        p["speechLocale"] = "en-US"
    if ex.get("per_lesson"):
        p["itemsPerLesson"] = ex["per_lesson"]
    if ex.get("lesson_titles"):
        p["lessonTitleOverrides"] = ex["lesson_titles"]
    if quiz:
        p["kind"] = "quiz"
        p["questionCount"] = ex["questions"]
    f = frag("v1.", p)
    assert decode(f) == p
    url = LINK_BASE + f
    assert len(url) <= 8000, (ex["slug"], len(url))
    return url, lessons, len(items), len(url) <= 2000 + len("https://wanderingjetstream.com/postlet/c/#") - 0


LANGS = [("en", "English"), ("es", "Español"), ("fr", "Français"), ("de", "Deutsch"), ("it", "Italiano"), ("pt", "Português")]
LANG_EN = {"en": "English", "es": "Spanish", "fr": "French", "de": "German", "it": "Italian", "pt": "Portuguese"}


def three_cards(code):
    words = sorted(json.load(open(f"{LEX}/lexicon_{code}.json")), key=lambda w: w["frequency"])[:3]
    cards = [{"f": w["word"], "b": w["translation"]} for w in words]
    p = {"v": 1, "title": f"The three most common {LANG_EN[code]} words", "isLanguageDeck": True,
         "language": code, "answerLanguage": "en", "cards": cards}
    f = frag("k1.", p)
    assert decode(f) == p
    return LINK_BASE + f, [w["word"] for w in words]


LINKS = {}
for ex in EXAMPLES:
    LINKS[ex["slug"]] = course_link(ex)
CARDS = {code: three_cards(code) for code, _ in LANGS}

if __name__ == "__main__":
    for ex in EXAMPLES:
        url, lessons, n, qr = LINKS[ex["slug"]]
        print(f"{ex['slug']:16} {lessons} lessons {n} items  link {len(url)} chars")
    for code, (url, words) in CARDS.items():
        print(code, words, len(url))

#!/usr/bin/env python3
"""Wildway style checker: the rules in tools/wildway/STYLE.md that a program can test.

validate.py imports this and runs it on every lesson course. A course listed with
"style": "strict" in catalog.config.json fails the build on any problem. Every other
course is only counted, so the rollout can switch courses on one at a time.

It can also run on its own, on a source file or on one unit:
    python3 -I tools/wildway/style/check.py tools/wildway/source/ecology.json
    python3 -I tools/wildway/style/check.py path/to/C01.json --unit
It prints every problem and the reading grades, and exits 1 if there are problems.
"""
import json
import os
import re
import statistics
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
STANDARDS = json.load(open(os.path.join(HERE, "standards.json"), encoding="utf-8"))["codes"]

# Reading grade (Flesch-Kincaid) for one lesson's prose, and for the course as a whole.
LESSON_GRADE = (9.0, 13.5)
COURSE_GRADE = (10.0, 12.0)

QUESTION_START = re.compile(r"^(what|who|whom|whose|where|when|why|how|which|can|could|would|should|shall|will|did|does|do|is|are|was|were|has|have|had|may|might|must)\b", re.I)

# Phrases that make a lesson sound like a game show or a greeting card. Matched case-insensitively on word edges.
BANNED = [
    "imagine", "let's", "let us", "you'll love", "you will love", "ever wondered", "have you ever", "picture this",
    "guess what", "spoiler", "secret", "magic", "magical", "amazing", "awesome", "superpower", "super power",
    "detective", "mystery", "adventure", "fun fact", "cool", "buddy", "meet the", "say hello", "hidden world",
    "drama", "believe it or not", "it turns out", "here's the thing", "the trick is", "as you can see",
    "you guessed it", "you might be surprised", "you may be surprised", "take a moment", "think about it",
    "go ahead", "ready to", "time to", "dig in", "let me", "pretty much", "kind of like", "sort of like", "kinda", "sorta", "stuff",
    "things like", "a lot of", "lots of", "big deal", "wow", "whoa", "yay", "oops", "nature's",
    "mother nature", "little guys", "critters", "superstar", "hero", "villain", "sneaky", "clever trick",
    "your journey", "dive in", "deep dive", "unlock", "unleash", "explore the wonders", "wonders of",
]
OPENERS = re.compile(r"(^|[.:]\s+)(So|Now|Okay|OK|Well|Alright|Remember|Look|Picture|Notice how),?\s", re.M)
SECOND = re.compile(r"\b(you|your|yours|yourself)\b", re.I)
VERBS = {"analyze", "apply", "calculate", "classify", "compare", "construct", "contrast", "define", "describe",
         "design", "determine", "distinguish", "estimate", "evaluate", "explain", "identify", "interpret",
         "justify", "model", "predict", "propose", "quantify", "recognize", "relate", "use", "assess", "infer"}


def syllables(word):
    w = word.lower()
    if re.search(r"\d", w):
        return max(1, len(re.findall(r"\d+", w)))
    w = re.sub(r"[^a-z]", "", w)
    if not w:
        return 0
    if len(w) <= 3:
        return 1
    w = re.sub(r"(?:[^laeiouy]es|ed|[^laeiouy]e)$", "", w)
    w = re.sub(r"^y", "", w)
    n = len(re.findall(r"[aeiouy]{1,2}", w))
    return max(1, n)


def counts(text):
    sents = [s for s in re.split(r"(?<=[.!?])\s+(?=[A-Z0-9\"“])", text.strip()) if re.search(r"[A-Za-z]", s)]
    words = re.findall(r"[A-Za-z0-9][A-Za-z0-9'’.%-]*", text)
    words = [w.rstrip(".") for w in words if w.rstrip(".")]
    return len(sents), len(words), sum(syllables(w) for w in words)


def grade(text):
    s, w, y = counts(text)
    if not s or not w:
        return None
    return 0.39 * w / s + 11.8 * y / w - 15.59


def claims_text(cl):
    return " ".join(c.get("text", "") for c in cl or [])


def lesson_prose(l):
    parts = [l.get("concept", ""), claims_text(l.get("points")), l.get("example", ""), l.get("check", ""),
             " ".join(o.get("text", "") + ". " + o.get("why", "") for o in l.get("options", [])),
             l.get("answer", ""), l.get("task", ""), claims_text(l.get("big"))]
    return " ".join(p.strip() for p in parts if p and p.strip())


class Report:
    def __init__(self):
        self.items = []

    def add(self, where, kind, msg):
        self.items.append((where, kind, msg))

    def by_kind(self):
        out = {}
        for _, k, _ in self.items:
            out[k] = out.get(k, 0) + 1
        return dict(sorted(out.items()))


def banned_in(text):
    low = text.lower().replace("’", "'")
    return [b for b in BANNED if re.search(r"(?<![a-z])" + re.escape(b) + r"(?![a-z])", low)]


def prose(r, where, text, impersonal=False, no_question=False):
    if not isinstance(text, str) or not text:
        return
    for b in banned_in(text):
        r.add(where, "banned phrase", "'%s'" % b)
    if "!" in text:
        r.add(where, "exclamation", text[:60])
    if OPENERS.search(text):
        r.add(where, "chatty opener", OPENERS.search(text).group(2))
    if impersonal and SECOND.search(text):
        r.add(where, "second person", text[max(0, SECOND.search(text).start() - 25):][:60])
    if no_question and "?" in text:
        r.add(where, "rhetorical question", text[:60])


def title(r, where, t):
    if not t:
        r.add(where, "missing title", "")
        return
    if t.strip().endswith("?") or QUESTION_START.match(t.strip()):
        r.add(where, "question title", t)
    if len(t) > 70:
        r.add(where, "long title", t)
    prose(r, where, t, impersonal=True)


def claim_list(r, where, cl, lo, hi, name):
    cl = cl or []
    if not lo <= len(cl) <= hi:
        r.add(where, "lesson shape", "%s needs %d to %d claims, has %d" % (name, lo, hi, len(cl)))
    for c in cl:
        prose(r, "%s.%s" % (where, c.get("id", "?")), c.get("text", ""), impersonal=True, no_question=True)
        if not c.get("src"):
            r.add(where, "uncited claim", c.get("id", "?"))


def check_lesson(r, where, l):
    title(r, where + ".title", l.get("title"))
    obj = l.get("objectives") or []
    if not 1 <= len(obj) <= 2:
        r.add(where, "objectives", "needs one or two learning objectives, has %d" % len(obj))
    for i, o in enumerate(obj):
        w = "%s.objectives[%d]" % (where, i)
        t = (o or {}).get("text", "")
        first = t.split(" ", 1)[0].lower() if t else ""
        if first not in VERBS:
            r.add(w, "objectives", "should open with a measurable verb, opens with '%s'" % first)
        prose(r, w, t, impersonal=True, no_question=True)
        codes = (o or {}).get("codes") or []
        if not codes:
            r.add(w, "topic mapping", "no standard codes")
        for c in codes:
            if c not in STANDARDS:
                r.add(w, "topic mapping", "unknown code %r" % c)
        if not any(c.startswith("AP") for c in codes):
            r.add(w, "topic mapping", "no College Board AP code")
    terms = l.get("terms") or []
    if not 1 <= len(terms) <= 3:
        r.add(where, "terms", "needs one to three defined terms, has %d" % len(terms))
    con = l.get("concept", "")
    if not con:
        r.add(where, "lesson shape", "missing concept")
    for t in terms:
        term, d = t.get("term", ""), t.get("def", "")
        if not term or not d:
            r.add(where, "terms", "term without a definition")
        elif term.lower() not in (con + " " + l.get("title", "")).lower():
            r.add(where, "terms", "'%s' is not used in the concept or title" % term)
        prose(r, where + ".terms", d, impersonal=True, no_question=True)
    prose(r, where + ".concept", con, impersonal=True, no_question=True)
    claim_list(r, where + ".points", l.get("points"), 1, 3, "evidence")
    claim_list(r, where + ".big", l.get("big"), 1, 1, "key idea")
    if l.get("hook") or l.get("hook_text"):
        r.add(where, "lesson shape", "old hook is still present")
    ex = l.get("example", "")
    if not ex:
        r.add(where, "lesson shape", "missing worked example")
    prose(r, where + ".example", ex, impersonal=True, no_question=True)
    if not l.get("check", "").strip().endswith("?") and not l.get("check", "").strip().endswith("."):
        r.add(where, "check", "stem should end with a question mark or full stop")
    prose(r, where + ".check", l.get("check", ""))
    opts = l.get("options") or []
    if not 3 <= len(opts) <= 4:
        r.add(where, "check", "needs three or four options, has %d" % len(opts))
    if sum(1 for o in opts if o.get("correct") is True) != 1:
        r.add(where, "check", "needs exactly one correct option")
    for i, o in enumerate(opts):
        w = "%s.options[%d]" % (where, i)
        if not o.get("text"):
            r.add(w, "check", "option without text")
        why = o.get("why", "")
        if len(why.split()) < 8:
            r.add(w, "check", "feedback must explain the option in a full sentence")
        prose(r, w, o.get("text", ""))
        prose(r, w + ".why", why, no_question=True)
    prose(r, where + ".answer", l.get("answer", ""), no_question=True)
    if not l.get("task"):
        r.add(where, "lesson shape", "missing field task")
    prose(r, where + ".task", l.get("task", ""))
    g = grade(lesson_prose(l))
    if g is None or not LESSON_GRADE[0] <= g <= LESSON_GRADE[1]:
        r.add(where, "reading grade", "%s outside %.1f to %.1f" % ("none" if g is None else "%.1f" % g, *LESSON_GRADE))
    return g


def check_unit(r, where, u):
    title(r, where + ".title", u.get("title"))
    p = u.get("prompt", "")
    prose(r, where + ".prompt", p, impersonal=True, no_question=True)
    prose(r, where + ".clue_task", u.get("clue_task", ""))
    for c in u.get("clue", []):
        prose(r, where + ".clue", c.get("text", ""), impersonal=True, no_question=True)
    case = u.get("case") or {}
    if case:
        title(r, where + ".case.title", case.get("title"))
    prose(r, where + ".case", case.get("text", ""))
    for c in case.get("claims", []):
        prose(r, where + ".case.claims", c.get("text", ""), impersonal=True, no_question=True)
    for k in ("case_answer", "boss_answer"):
        prose(r, where + "." + k, u.get(k, ""), no_question=True)
    prose(r, where + ".boss", u.get("boss", ""))
    grades = []
    for i, l in enumerate(u.get("lessons", []), 1):
        g = check_lesson(r, "%s/%s" % (where, l.get("code", i)), l)
        if g is not None:
            grades.append(g)
    return grades


def check_course(c, units_key="units"):
    """c is a source file or a built bundle. Returns (report, grades)."""
    r = Report()
    cid = c.get("id", "?")
    for k in ("title", "subtitle"):
        if c.get(k):
            title(r, "%s.%s" % (cid, k), c[k])
    prose(r, cid + ".intro", c.get("intro", ""), impersonal=True, no_question=True)
    grades = []
    for u in c.get(units_key, []):
        grades += check_unit(r, "%s/%s" % (cid, u.get("code")), u)
    for mode, w in (c.get("walk") or {}).items():
        title(r, "%s.walk.%s" % (cid, mode), w.get("title"))
        prose(r, "%s.walk.%s.intro" % (cid, mode), w.get("intro", ""), no_question=True)
        for i, p in enumerate(w.get("parts", [])):
            prose(r, "%s.walk.%s[%d]" % (cid, mode, i), p.get("x", ""))
    if grades:
        m = statistics.mean(grades)
        if not COURSE_GRADE[0] <= m <= COURSE_GRADE[1]:
            r.add(cid, "reading grade", "course mean %.1f outside %.1f to %.1f" % (m, *COURSE_GRADE))
    return r, grades


def main(argv):
    if not argv:
        print(__doc__)
        return 2
    data = json.load(open(argv[0], encoding="utf-8"))
    if "--unit" in argv:
        r, grades = Report(), []
        units = data if isinstance(data, list) else [data]
        for u in units:
            grades += check_unit(r, u.get("code", "?"), u)
    else:
        r, grades = check_course(data)
    for w, k, m in r.items:
        print("%s: %s: %s" % (w, k, m))
    if grades:
        print("lessons %d, reading grade mean %.1f, min %.1f, max %.1f" % (len(grades), statistics.mean(grades), min(grades), max(grades)))
    print("problems %d %s" % (len(r.items), json.dumps(r.by_kind())))
    return 1 if r.items else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))

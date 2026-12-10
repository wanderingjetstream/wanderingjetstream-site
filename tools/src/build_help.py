import re, os, html
from build import page, pagehero
SRC = "/home/claude/wayword/DOCS/WEBSITE_HELP/wayword"
def rename(t):
    t = t.replace("/wayword/", "/postlet/").replace("Wayword", "Postlet")
    return t
pages = [("help/", f"{SRC}/help/index.html"), ("features/", f"{SRC}/features/index.html")]
for sec in sorted(os.listdir(f"{SRC}/help")):
    p = f"{SRC}/help/{sec}/index.html"
    if os.path.isfile(p): pages.append((f"help/{sec}/", p))
for path, src in pages:
    t = open(src).read()
    title = re.search(r"<title>(.*?)</title>", t, re.S).group(1)
    inner = re.search(r'<main class="help">\n(.*)\n</main>', t, re.S).group(1)
    inner = re.sub(r'<p class="langs">.*?</p>\n', "", inner, flags=re.S)
    inner = rename(inner)
    title = rename(html.unescape(title))
    # The crumbs, h1 and first summary become the page band; the rest is the body.
    crumbs = re.search(r'<p class="crumbs">.*?</p>\n', inner, re.S).group(0)
    inner = inner.replace(crumbs, "", 1)
    h1 = re.search(r"<h1>(.*?)</h1>\n", inner, re.S)
    inner = inner.replace(h1.group(0), "", 1)
    lead = ""
    first = re.match(r'<p class="summary">(.*?)</p>\n', inner, re.S)
    if first:
        lead = first.group(1); inner = inner[len(first.group(0)):]
    desc = re.sub(r"<[^>]+>", "", html.unescape(lead or h1.group(1))).replace("**", "")[:180]
    eyebrow = "Help" if path.startswith("help/") else "What Postlet does"
    if path == "help/":
        # The section list becomes a grid of cards.
        inner = inner.replace('<ul class="sections">', '<ul class="sections help-grid">', 1)
    body = pagehero(eyebrow, h1.group(1), lead) + f'<section class="block"><div class="narrow help">\n{crumbs}{inner}\n</div></section>'
    page(path, title + ": Postlet" if "Postlet" not in title else title, desc, body, current=path if path in ("help/", "features/") else "help/")
print("help ok", len(pages))

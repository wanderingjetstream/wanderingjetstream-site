import re, os, html
from build import page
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
    first = re.search(r'<p class="summary">(.*?)</p>', inner, re.S)
    desc = re.sub(r"<[^>]+>", "", html.unescape(first.group(1))) if first else title
    desc = desc.replace("**", "")[:180]
    body = f'<div class="narrow help">\n{inner}\n</div>'
    page(path, title + ": Postlet" if "Postlet" not in title else title, desc, body, current=path if path in ("help/", "features/") else "help/")
print("help ok", len(pages))

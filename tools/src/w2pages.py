import re, hashlib, base64, os, shutil
ROOT = "/home/claude/wanderingjetstream-site"
APP_ID = "6784230698"

def sha(s): return "'sha256-" + base64.b64encode(hashlib.sha256(s.encode()).digest()).decode() + "'"

BASECSS = """
  body { margin: 0; font: 16px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; color: #191b23; background: #fff; }
  a { color: #153aee; }
  a:focus-visible, button:focus-visible, input:focus-visible, [role=button]:focus-visible { outline: 3px solid #3763ff; outline-offset: 3px; }
  .top { border-bottom: 1px solid #dfe1e8; }
  .top .in { max-width: 62rem; margin: 0 auto; padding: 0 1.25rem; min-height: 64px; display: flex; align-items: center; }
  .brand { font-size: 1.35rem; font-weight: 770; letter-spacing: -.065em; display: inline-flex; align-items: center; gap: .55rem; color: #191b23; text-decoration: none; }
  .brand i { position: relative; display: inline-block; width: 27px; height: 19px; background: #153aee; overflow: hidden; border-radius: 2px; }
  .brand i::after { content: ''; position: absolute; border: 2px solid #fff; width: 21px; height: 21px; top: -16px; left: 1px; transform: rotate(45deg); }
"""
HEADER = '<header class="top"><div class="in"><a class="brand" href="/postlet/"><i aria-hidden="true"></i>Postlet</a></div></header>\n'

def patch(src, kind):
    s = src
    def rep(a, b, n=None):
        nonlocal s
        c = s.count(a)
        assert c >= 1, ("missing", a)
        if n: assert c == n, (a, c, n)
        s = s.replace(a, b)
    # app id / campaign token
    rep("<APP_ID>", APP_ID); rep("'<APP_ID>'", "'" + APP_ID + "'") if "'<APP_ID>'" in s else None
    s = s.replace("?pt=<PT>&amp;ct=", "?ct=").replace("?pt=<PT>&ct=", "?ct=").replace("'?pt=' + PT + '&ct=", "'?ct=")
    s = s.replace("affiliate-data=pt=<PT>&ct=course-link", "").replace("affiliate-data=pt=<PT>&ct=report-link", "")
    s = re.sub(r'(<meta name="apple-itunes-app" content="app-id=\d+), *"', r'\1"', s)
    s = re.sub(r"\n  const PT = '<PT>';", "", s)
    assert "<PT>" not in s and "+ PT" not in s
    # name, paths, platform
    s = s.replace("a .wayword file", "a file")
    s = s.replace("/wayword/pack/", "/postlet/pack/")
    s = s.replace("iPhone, iPad and Mac", "iPhone and iPad")
    s = s.replace("el('p', 'by', 'From ' +", "el('p', 'by', 'A postlet from ' +")
    s = s.replace("Made by its author, not by Wayword.", "Made by its author. Postlet doesn’t host or review what people send.")
    s = s.replace("Wayword", "Postlet")
    # visual style: self-contained, Postlet palette, no external stylesheet
    s = s.replace('<link rel="stylesheet" href="/style.css">\n', '<link rel="icon" type="image/png" sizes="32x32" href="/postlet/favicon-32.png">\n<link rel="apple-touch-icon" href="/postlet/apple-touch-icon.png">\n')
    s = s.replace('font-family: Georgia, "Times New Roman", serif; ', "letter-spacing: -.04em; ")
    s = s.replace("#E85A40", "#153aee").replace("#f3efe9", "#f2f4fa").replace("#6b6b6b", "#555a68")
    s = s.replace(".practice .card", ".practice .pcard").replace("el('div', 'card'", "el('div', 'pcard'")
    s = s.replace("const card = el('div', 'card');", "const card = el('div', 'pcard');")
    s = s.replace("stage.appendChild(card);", "stage.appendChild(card);")
    # inline style: prepend base css
    s = s.replace("<style>\n", "<style>" + BASECSS, 1)
    s = s.replace("<body>\n", "<body>\n" + HEADER, 1)
    s = s.replace("<title>A Postlet course</title>", "<title>A postlet</title>").replace("<title>A Postlet progress report</title>", "<title>A Postlet progress report</title>")
    # CSP: recompute hashes
    sc = re.search(r"<script>(.*?)</script>", s, re.S).group(1)
    st = re.search(r"<style>(.*?)</style>", s, re.S).group(1)
    s = re.sub(r"script-src '[^']+'", "script-src " + sha(sc), s, count=1)
    s = re.sub(r"style-src 'self' '[^']+'", "style-src " + sha(st), s, count=1)
    return s

pack_src = "/home/claude/wayword/DOCS/website/wayword/pack"
for kind in ("c", "r"):
    out = patch(open(f"/home/claude/lp/ref/{kind}.html").read(), kind)
    for base in ("postlet", "wayword"):
        d = f"{ROOT}/{base}/{kind}"; os.makedirs(d, exist_ok=True)
        open(f"{d}/index.html", "w").write(out)
if not os.path.isdir(f"{ROOT}/postlet/pack"):
    shutil.copytree(pack_src, f"{ROOT}/postlet/pack")
print("pages ok", len(os.listdir(f"{ROOT}/postlet/pack")))

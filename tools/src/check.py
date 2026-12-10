import re, os, sys
from playwright.sync_api import sync_playwright
B="http://localhost:8123"
pages=["/postlet/","/postlet/examples/","/postlet/word-lists/","/postlet/tutors/","/postlet/plans/","/postlet/open/","/postlet/support/","/postlet/press/","/postlet/privacy/","/postlet/terms/","/postlet/switch/","/postlet/qr/","/postlet/ai/","/postlet/help/","/postlet/features/","/postlet/help/sharing/","/postlet/help/plans/","/"]
bad=[]
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h,tag in [(1280,900,"d"),(390,844,"m")]:
        pg=b.new_page(viewport={"width":w,"height":h})
        reqs=[]
        pg.on("request",lambda r:reqs.append(r.url))
        for u in pages:
            reqs.clear()
            pg.goto(B+u,wait_until="load")
            ext=[r for r in reqs if not r.startswith(B)]
            if ext: bad.append((u,"external",ext))
            sw=pg.evaluate("document.documentElement.scrollWidth")
            if sw>w+1: bad.append((u,tag,"h-overflow",sw))
            ls=pg.evaluate("localStorage.length+sessionStorage.length+document.cookie.length")
            if ls: bad.append((u,"storage"))
            if u.startswith("/postlet/") and tag=="d" or u=="/postlet/" or u in("/postlet/plans/","/postlet/tutors/"):
                pg.screenshot(path=f"s_{tag}_{u.strip('/').replace('/','_') or 'home'}.png",full_page=True)
        pg.close()
    b.close()
print(bad or "clean")
# link check
import glob
broken=[]
for f in [f for f in glob.glob("/home/claude/wanderingjetstream-site/**/*.html",recursive=True) if "/pack/" not in f]:
    s=open(f).read()
    for m in re.finditer(r'(?:href|src)="(/[^"#]*)(#[^"]*)?"',s):
        path=m.group(1)
        t="/home/claude/wanderingjetstream-site"+path
        if path.endswith("/"): t+="index.html"
        if not os.path.exists(t): broken.append((f.split("site/")[1],path))
print("broken:",broken)

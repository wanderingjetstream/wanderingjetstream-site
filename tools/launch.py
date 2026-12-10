#!/usr/bin/env python3
"""Postlet launch-day switch for wanderingjetstream.com. Run from the repo root.

  python3 tools/launch.py --live          # "Coming soon" -> "Get Postlet on the App Store" button
  python3 tools/launch.py --pt 123456     # add the App Store Connect campaign provider token
  python3 tools/launch.py --check         # report what is set, change nothing

Both can be given at once. The script is idempotent: running it twice changes nothing more.
After --pt it recomputes the Content-Security-Policy hashes of the course and report pages,
because their inline script changes. Commit and push the result; GitHub Pages deploys it.
"""
import argparse, base64, glob, hashlib, re, sys

APP_ID = "6784230698"
STORE = f"https://apps.apple.com/app/id{APP_ID}"
SOON = '<span class="soon">Coming soon to the App Store</span>'
LIVE = f'<a class="btn" href="{STORE}">Get Postlet on the App Store</a>'
LINK_PAGES = ["postlet/c/index.html", "postlet/r/index.html", "wayword/c/index.html", "wayword/r/index.html"]


def sha(body):
    return "sha256-" + base64.b64encode(hashlib.sha256(body.encode()).digest()).decode()


def rehash(t):
    scripts = re.findall(r"<script>(.*?)</script>", t, re.S)
    styles = re.findall(r"<style>(.*?)</style>", t, re.S)
    t = re.sub(r"script-src [^;]*;", "script-src " + " ".join(f"'{sha(s)}'" for s in scripts) + ";", t, count=1)
    t = re.sub(r"style-src [^;]*;", "style-src " + " ".join(f"'{sha(s)}'" for s in styles) + ";", t, count=1)
    return t


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--live", action="store_true")
    ap.add_argument("--pt", help="campaign provider token (digits)")
    ap.add_argument("--check", action="store_true")
    a = ap.parse_args()
    if a.pt and not re.fullmatch(r"\d{4,12}", a.pt):
        sys.exit("The provider token is digits only (App Store Connect > Apps > App Analytics > Acquisition > Campaigns).")
    pages = sorted(glob.glob("postlet/**/index.html", recursive=True))
    soon = [p for p in pages if SOON in open(p).read()]
    with_pt = [p for p in LINK_PAGES if "pt=" in open(p).read()]
    if a.check or not (a.live or a.pt):
        print(f"'Coming soon' on {len(soon)} page(s): {', '.join(soon) or 'none'}")
        print(f"campaign token on {len(with_pt)} of {len(LINK_PAGES)} link pages")
        return
    if a.live:
        for p in soon:
            t = open(p).read().replace(SOON, LIVE)
            open(p, "w").write(t)
        print(f"live: {len(soon)} page(s) switched")
    if a.pt:
        changed = 0
        for p in LINK_PAGES:
            t = open(p).read()
            if "pt=" in t:
                continue
            changed += 1
            t = t.replace("?ct=", f"?pt={a.pt}&ct=")
            t = re.sub(r'href="([^"]*)"', lambda m: 'href="' + m.group(1).replace(f"pt={a.pt}&ct=", f"pt={a.pt}&amp;ct=") + '"', t)
            t = t.replace(f'content="app-id={APP_ID}"',
                          f'content="app-id={APP_ID}, affiliate-data=pt={a.pt}&amp;ct={"report" if "/r/" in p else "course"}-link"')
            open(p, "w").write(rehash(t))
        print(f"token added to {changed} link page(s); CSP hashes recomputed")


if __name__ == "__main__":
    main()

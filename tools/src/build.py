import os, html
from build_examples import LINKS, CARDS, LANGS as CARD_LANGS
from examples_data import EXAMPLES as EXAMPLE_COURSES, SUBJECTS
ROOT = "/home/claude/wanderingjetstream-site"
BASE = "https://wanderingjetstream.com/postlet/"
SOON = '<span class="soon">Coming soon to the App Store</span>'
# At launch replace SOON with Apple's self-hosted badge inside a link to the App Store page.

NAV = [("examples/", "Examples"), ("word-lists/", "Word lists"), ("tutors/", "For tutors"), ("plans/", "Plans"), ("help/", "Help")]
FOOT = [("plans/", "Plans"), ("help/", "Help"), ("switch/", "Switch apps"), ("qr/", "Homework without links"), ("ai/", "Write with AI"), ("privacy/", "Privacy"), ("support/", "Support"), ("press/", "Press"), ("terms/", "Terms")]

def page(path, title, desc, body, current=None, hero=None, head_extra="", tail=""):
    nav = "".join(
        f'<a href="/postlet/{p}"{" aria-current=\"page\"" if current == p else ""}>{t}</a>' for p, t in NAV)
    foot = "".join(
        f'<a href="/postlet/{p}"{" aria-current=\"page\"" if current == p else ""}>{t}</a>' for p, t in FOOT)
    url = BASE + path
    out = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{url}">
<link rel="icon" type="image/png" sizes="32x32" href="/postlet/favicon-32.png">
<link rel="apple-touch-icon" href="/postlet/apple-touch-icon.png">
<meta property="og:site_name" content="Postlet">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}assets/icon-512.png">
<meta name="theme-color" content="#153aee">
<link rel="stylesheet" href="/postlet/lp.css">
{head_extra}</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <div class="wrap">
    <a class="brand" href="/postlet/"{" aria-current=\"page\"" if current == "" else ""}><i aria-hidden="true"></i>Postlet</a>
    <nav aria-label="Postlet" style="display:contents">{nav}</nav>
    <a class="invite" href="/postlet/open/"{" aria-current=\"page\"" if current == "open/" else ""}>Open a postlet</a>
  </div>
</header>
<main id="main">
{body}
</main>
<footer class="foot">
  <div class="wrap">
    <nav aria-label="Postlet footer">{foot}</nav>
    <span class="fine">&copy; 2026 Wandering Jetstream LLC &middot; <a href="/">A Wandering Jetstream app</a></span>
  </div>
</footer>
{tail}</body>
</html>
'''
    d = os.path.join(ROOT, "postlet", path)
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w").write(out)

def pagehero(eyebrow, h1, lead, extra=""):
    return f'''<section class="page-hero"><div class="wrap">
  <div class="eyebrow">{eyebrow}</div>
  <h1>{h1}</h1>
  <p class="lead">{lead}</p>
  {extra}
</div></section>'''

# ---------------- Home, Word lists, Tutors, Plans (content_main.py) ----------------
import content_main as cm
page("", *cm.HOME_META, cm.home, current="")
page("word-lists/", *cm.WL_META, cm.word_lists(pagehero), current="word-lists/")
page("tutors/", *cm.TU_META, cm.tutors(pagehero), current="tutors/")
page("plans/", *cm.PL_META, cm.plans(pagehero), current="plans/")

# ---------------- Open ----------------
op = pagehero("Open a postlet", "Open your postlet.", "Your tutor sent you a link, a QR code or a file.") + f'''
<section class="block"><div class="narrow">
  <div class="card wash open-box" id="open-box" hidden>
    <label for="open-link"><strong>Paste the link you were sent</strong></label>
    <textarea id="open-link" rows="3" autocomplete="off" spellcheck="false" placeholder="https://wanderingjetstream.com/postlet/c/#v1."></textarea>
    <button class="btn" type="button" id="open-go">Open</button>
    <p class="muted" id="open-msg" aria-live="polite">The link stays in your browser. Nothing is sent to us.</p>
  </div>
  <p style="margin-top:1rem">Nothing to open yet? <a href="{html.escape(LINKS["coffee"][0])}">Try the free Spanish sample</a> or <a href="/postlet/examples/">browse the examples</a>.</p>
  <h2 style="margin-top:2.2rem">With the app</h2>
  <p style="margin-top:1rem">Tap the link, or scan the QR code with the Camera app. A file opens in Postlet from Files, Mail or AirDrop.</p>
  <h2 style="margin-top:2.2rem">Without the app</h2>
  <p style="margin-top:1rem">The link opens a course page. Tap Get Postlet and we copy the link for you; after installing, open the app and tap Paste.</p>
  <h2 style="margin-top:2.2rem">No iPhone or iPad?</h2>
  <p style="margin-top:1rem">Practice right on the course page, in any browser.</p>
</div></section>'''
OPEN_JS = r'''<script>
(function () {
  var box = document.getElementById("open-box");
  var input = document.getElementById("open-link");
  var msg = document.getElementById("open-msg");
  function go() {
    var text = input.value.replace(/\s+/g, "");
    var hash = text.lastIndexOf("#");
    var frag = hash === -1 ? text : text.slice(hash + 1);
    frag = frag.replace(/[^A-Za-z0-9_\-]+$/, "");
    var m = /^([a-z]{1,8}[1-9][0-9]{0,3})\.[A-Za-z0-9_\-]+$/.exec(frag);
    if (!m) { msg.textContent = "That doesn\u2019t look like a postlet link. Copy the whole link from the message, then paste it here."; return; }
    var page = m[1] === "r1" ? "/postlet/r/" : "/postlet/c/";
    window.location.href = page + "#" + frag;
  }
  document.getElementById("open-go").addEventListener("click", go);
  input.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); go(); } });
  box.hidden = false;
})();
</script>'''
page("open/", "Open a postlet: Postlet", "Your tutor sent you a link, a QR code or a file. Paste the link here, open it with the Postlet app, or practice in any browser without it.", op, current="open/", tail=OPEN_JS)

# ---------------- Support ----------------
su = '''<article class="doc"><div class="narrow">
  <div class="eyebrow">Support</div>
  <h1>Postlet support</h1>
  <p class="lead" style="margin-top:0">Write to us. We read every message and usually reply within a few days; privacy requests get an answer within 30 days.</p>
  <p class="email-big"><a href="mailto:support@wanderingjetstream.com">support@wanderingjetstream.com</a></p>
  <p class="muted">When reporting a bug, it helps to include your iPhone or iPad model, your iOS version, and the Postlet version shown in Settings. Say what you were doing, what you expected and what happened; a screenshot helps.</p>
  <h2 id="restore">How do I restore Pro or Creator?</h2>
  <p>Open Settings in Postlet and tap Restore Purchases while signed in to the Apple Account you bought it with. Pro and Creator are one-time purchases, so restoring never costs anything. If a family member bought it and shares purchases through Family Sharing, Restore Purchases brings it to your device too.</p>
  <h2 id="refunds">Refunds?</h2>
  <p>Apple handles them: <a href="https://reportaproblem.apple.com">reportaproblem.apple.com</a>.</p>
  <h2 id="delete">How do I delete my data?</h2>
  <p>Delete the app. Everything Postlet stores is on your device, so that removes all of it unless your device backup includes it. We hold no copy. If you have emailed us and want that correspondence deleted, ask and we will.</p>
  <p class="muted">Step-by-step answers for every part of the app are in <a href="/postlet/help/">Help</a>. How Postlet handles data is in the <a href="/postlet/privacy/">privacy policy</a>; the rules are in the <a href="/postlet/terms/">terms of use</a>.</p>
</div></article>'''
page("support/", "Support: Postlet", "Get help with Postlet. Email support@wanderingjetstream.com. Restore purchases, refunds and deleting your data.", su, current="support/")

# ---------------- Press ----------------
pr = f'''<article class="doc"><div class="narrow">
  <div class="eyebrow">Press</div>
  <h1>Press</h1>
  <h2 style="margin-top:1.4rem">About Postlet</h2>
  <blockquote class="blurb"><p>{cm.PRESS_BLURB}</p></blockquote>
  <h2>Icon</h2>
  <p><img src="/postlet/assets/icon-512.png" width="128" height="128" alt="The Postlet icon: a blue envelope with an open-book seal"></p>
  <p><a href="/postlet/assets/icon-512.png">Download the icon (512 &times; 512 PNG)</a></p>
  <h2>Contact</h2>
  <p><a href="mailto:support@wanderingjetstream.com">support@wanderingjetstream.com</a></p>
</div></article>'''
page("press/", "Press: Postlet", "Press blurb, icon and contact for Postlet, an iPhone and iPad app for making your own bite-size lessons.", pr, current="press/")

# ---------------- Privacy ----------------
pv = '''<article class="doc"><div class="narrow">
  <div class="eyebrow">Postlet &middot; Legal</div>
  <h1>Privacy policy</h1>
  <p class="updated">Last updated: December 10, 2026</p>
  <p>This privacy policy applies to the Postlet app for iPhone and iPad and to these Postlet pages. Both are published by Wandering Jetstream LLC, a District of Columbia limited liability company (&ldquo;we,&rdquo; &ldquo;us&rdquo;), which is the controller for the purposes of the UK and EU General Data Protection Regulation. You can reach us about anything in this policy at <a href="mailto:support@wanderingjetstream.com">support@wanderingjetstream.com</a>.</p>
  <h2>The short version</h2>
  <p>No accounts, no ads and no data collection. Apart from purchases through Apple, Postlet makes no network requests of its own, and it keeps everything you do in it on your device.</p>
  <h2>What Postlet collects: nothing</h2>
  <p>Postlet has no server, no account system, no analytics, and no crash reporting of its own. It does not send your decks, your progress, your courses, or anything else to us or to anyone else. We do not collect your name, your email address, or any other personal information through the app.</p>
  <p>Separately from Postlet, iOS lets you choose whether to share crash and usage information with app developers. If you have turned that on, Apple may give us crash reports that do not identify you. You control this in iOS Settings, under Privacy &amp; Security &rarr; Analytics &amp; Improvements.</p>
  <h2>What stays on your device</h2>
  <p>Postlet stores the following on your iPhone or iPad, and only there:</p>
  <ul>
    <li>your decks and the cards in them, including lists you import and any pictures or recordings you add;</li>
    <li>the courses you build or open, and your progress through them;</li>
    <li>your review history and spaced-repetition schedule;</li>
    <li>your progress counts, streaks and statistics;</li>
    <li>your settings, such as the language you are studying and your appearance and audio preferences;</li>
    <li>whether you have bought Pro or Creator.</li>
  </ul>
  <p>None of this is backed up to us, shared with us, or visible to us. It is included in your own device or iCloud backup only if you have turned that on in iOS, which is a matter between you and Apple. Deleting the app deletes it unless a backup holds it.</p>
  <h2>Sharing courses, reports and Snapshots</h2>
  <p>Postlet only shares something when you do. When you share a course, a quiz, a student report or a Snapshot, it goes as a link, a QR code or a file, wherever you choose to send it: Messages, Mail, AirDrop, the Files app, another app, or the screen in front of someone. It travels through that service, under that service&rsquo;s terms, to the people or places you pick. It never passes through us, and we cannot see it.</p>
  <p>In a course or report link, the course or report comes after the <code>#</code>, which browsers never send to a server. A shared course contains only what its author put in it. A tutor sees only what a student chooses to send.</p>
  <h2>No ads, no tracking</h2>
  <p>Postlet shows no ads. It does not use the Advertising Identifier, never asks for tracking permission, and does not track you across other companies&rsquo; apps or websites.</p>
  <h2>Purchases</h2>
  <p>Pro and Creator are one-time in-app purchases; there are no subscriptions. Apple processes every purchase, including purchases shared through Family Sharing. Postlet checks them on your device, and we receive no payment details or purchase history about you. Apple&rsquo;s handling of your information is governed by <a href="https://www.apple.com/legal/privacy/">Apple&rsquo;s Privacy Policy</a>.</p>
  <h2>Email you send us</h2>
  <p>If you email us for support, we receive your email address and whatever you choose to include. We use it only to answer you. We do not add you to a mailing list or share your message with anyone. We keep these emails only as long as needed to answer you, and delete them within 12 months of our last exchange or sooner on request. Email to our support address is routed by Cloudflare Email Routing.</p>
  <h2>Do not sell or share</h2>
  <p>We do not sell your personal information, and we do not share it for cross-context behavioral advertising, as those terms are defined by the California Consumer Privacy Act as amended by the CPRA. We have never done so. Postlet shows no ads, so there is nothing to opt out of, and no &ldquo;Do Not Sell or Share My Personal Information&rdquo; mechanism is required.</p>
  <h2>Children</h2>
  <p>Postlet is not directed to children under 13, and we do not knowingly collect personal information from children under 13. If you believe a child has sent us personal information, email <a href="mailto:support@wanderingjetstream.com">support@wanderingjetstream.com</a> and we will delete it.</p>
  <h2>Your rights</h2>
  <p>If you are in the EEA, the UK, or Switzerland, you have the right to access, correct, delete, restrict, or object to the processing of your personal data, the right to data portability, and the right to lodge a complaint with your local supervisory authority. California residents have equivalent rights to know, delete, and correct, and to opt out of sale or sharing under the CCPA as amended, and we will not discriminate against you for exercising them.</p>
  <p>Postlet holds no personal data about you on any system we control, so the quickest way to delete your Postlet data is to delete the app, which removes all of it from your device. If you have emailed us, we can delete that correspondence.</p>
  <p>To make a request of us, email <a href="mailto:support@wanderingjetstream.com">support@wanderingjetstream.com</a>. We will respond within 30 days.</p>
  <h2>This website</h2>
  <p>This website is a set of static pages. It sets no cookies, saves nothing in your browser, loads no third-party code, and runs no analytics or tracking scripts of its own. It has no forms and collects nothing from you.</p>
  <p>The course and report pages run a small script in your browser to display a course or report from the link and let you practice it. The course or report is never sent to us or anyone else.</p>
  <p>The course page loads each sticker&rsquo;s thumbnail from this site, so the hosting logs described below can show which stickers a viewed course uses: sticker names from the course, never its words, title or author. The page keeps its own address, and with it the course, out of those requests.</p>
  <p>The site is hosted on GitHub Pages and served through Cloudflare. As part of delivering the page to you, both GitHub, Inc. and Cloudflare, Inc. receive and log your IP address, the page you requested, and your browser&rsquo;s user-agent string, and Cloudflare may run automated bot-detection for security. Neither we nor they use this for advertising, and we do not have access to raw server logs. See <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub&rsquo;s Privacy Statement</a> and <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare&rsquo;s Privacy Policy</a>.</p>
  <h2>Changes to this policy</h2>
  <p>If this policy changes, we will update this page and revise the &ldquo;last updated&rdquo; date above. If a change materially affects how your information is handled, we will say so in the app&rsquo;s release notes for the version that introduces it.</p>
  <h2>Governing law</h2>
  <p>This policy and any dispute arising from it are governed by the laws of the District of Columbia, United States, without regard to its conflict-of-laws rules. Nothing in this section removes any right you have under the mandatory consumer-protection or data-protection law of your own country of residence.</p>
</div></article>'''
page("privacy/", "Privacy policy: Postlet", "Postlet has no accounts, no ads and no data collection. Your decks, courses and progress stay on your device. Read the full privacy policy.", pv, current="privacy/")

# ---------------- Terms ----------------
tm = '''<article class="doc"><div class="narrow">
  <div class="eyebrow">Postlet &middot; Legal</div>
  <h1>Terms of use</h1>
  <p class="updated">Last updated: December 10, 2026</p>
  <p>These terms apply to the Postlet app for iPhone and iPad, published by Wandering Jetstream LLC, a District of Columbia limited liability company (&ldquo;we,&rdquo; &ldquo;us&rdquo;). By downloading or using Postlet you agree to them. They sit alongside Apple&rsquo;s standard Licensed Application End User License Agreement, which also applies.</p>
  <h2 id="license">License</h2>
  <p>We grant you a personal, non-exclusive, non-transferable, revocable license to use Postlet on Apple devices you own or control. You may not copy, redistribute, sell, rent, sublicense, reverse-engineer, or extract the app&rsquo;s word lists, audio, or other built-in content for use outside the app, except where the law does not allow that restriction. Postlet, its design, code, audio and curated word lists belong to Wandering Jetstream LLC, apart from third-party material used under license, such as the <a href="/postlet/word-lists/#sources">corpus data credited here</a>.</p>
  <h2 id="acceptable-use">Acceptable use</h2>
  <p>Do not use Postlet unlawfully, or to harass, deceive, or harm anyone. Do not put anything in a course that you do not have the right to share, and do not try to interfere with or get around any part of the app, including its purchase mechanism.</p>
  <h2 id="your-content">Your content and shared courses</h2>
  <p>Anything you add to Postlet, including lists you import, pictures and recordings, and the courses you build, is your content and your responsibility. You must have the right to use it, and it must not infringe anyone&rsquo;s rights or break any law. It stays on your device: we never receive it, never review it, and cannot recover it if it is lost.</p>
  <p>When you share a course, you decide who receives it and you are responsible for what it contains. Courses that other people share with you are their authors&rsquo; responsibility, not ours: we do not host, review, or moderate shared courses. Open courses only from people you trust.</p>
  <h2 id="no-warranty">No warranty on educational accuracy</h2>
  <p>Postlet&rsquo;s translations, part-of-speech labels, levels, and audio are provided for learning and offered &ldquo;as is.&rdquo; Language is ambiguous and varies by region, and we make no warranty that any entry is accurate, complete, or suitable for professional, academic, legal, medical, or safety-critical use. The same applies to courses written by other people. If you find an error in Postlet&rsquo;s own content, please <a href="/postlet/support/">tell us</a>.</p>
  <h2 id="liability">Limitation of liability</h2>
  <p>To the fullest extent permitted by law, Wandering Jetstream LLC is not liable for indirect, incidental, special, consequential, or punitive damages, or for lost data, lost profits, or loss of goodwill, arising out of your use of Postlet or of any course. Our total liability for any claim relating to Postlet is limited to the amount you paid us for it, which for the free version is zero. Some jurisdictions do not allow these limitations, in which case they apply only to the extent permitted, and nothing here limits liability for death, personal injury, or fraud.</p>
  <h2 id="governing-law">Governing law</h2>
  <p>These terms are governed by the laws of the District of Columbia, United States, without regard to its conflict-of-laws rules, and nothing here removes any mandatory right you have under the consumer-protection law of your own country of residence.</p>
  <h2 id="apple">Apple</h2>
  <p>Apple is not a party to these terms and has no obligation to provide support for Postlet. Apple and its subsidiaries are third-party beneficiaries of these terms and may enforce them against you.</p>
  <h2 id="changes">Changes</h2>
  <p>We may update these terms; the date above will change, and continuing to use Postlet after that means you accept the update. This license ends automatically if you breach these terms.</p>
  <p class="muted">Questions about these terms? Email <a href="mailto:support@wanderingjetstream.com">support@wanderingjetstream.com</a>. How Postlet handles data is covered by the <a href="/postlet/privacy/">privacy policy</a>.</p>
</div></article>'''
page("terms/", "Terms of use: Postlet", "Terms of use for the Postlet app for iPhone and iPad, from Wandering Jetstream LLC.", tm, current="terms/")
print("ok")

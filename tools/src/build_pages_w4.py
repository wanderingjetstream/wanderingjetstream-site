import html, re
from build import page, pagehero, ROOT
from build_examples import LINKS
from examples_data import EXAMPLES, SUBJECTS

# ---------------- Examples ----------------
cards = []
for ex in EXAMPLES:
    url, lessons, n, _ = LINKS[ex["slug"]]
    count = f"Quiz &middot; {ex['questions']} questions" if ex.get("kind") == "quiz" else f"{lessons} lesson{'s' if lessons != 1 else ''} &middot; {n} items"
    words = " ".join([ex["title"], ex["subject"], ex["goal"], ex["summary"]] + [i[0] for i in ex["items"]] + [i[1] for i in ex["items"]])
    cards.append(f'''<li data-subject="{html.escape(ex["subject"])}" data-words="{html.escape(words.lower())}">
<img src="/postlet/pack/{ex["cover"]}.png" alt="" width="56" height="56" loading="lazy">
<span class="tag">{html.escape(ex["subject"])}{" &middot; Beta" if ex.get("beta") else ""}</span><h3>{html.escape(ex["title"])}</h3>
<p>{html.escape(ex["summary"])}</p><span class="count">{count}</span>
<a class="more" href="{html.escape(url)}">Practice this example</a></li>''')
filters = '<li><button type="button" data-filter="" aria-pressed="true">All</button></li>' + "".join(
    f'<li><button type="button" data-filter="{html.escape(s)}" aria-pressed="false">{html.escape(s)}</button></li>' for s in SUBJECTS)
script = r'''<script>
(function () {
  var input = document.getElementById("ex-search");
  var buttons = Array.prototype.slice.call(document.querySelectorAll(".filters button"));
  var items = Array.prototype.slice.call(document.querySelectorAll(".ex-grid li"));
  var none = document.getElementById("ex-none");
  var subject = "";
  function apply() {
    var q = input.value.trim().toLowerCase();
    var shown = 0;
    items.forEach(function (li) {
      var ok = (!subject || li.getAttribute("data-subject") === subject) && (!q || li.getAttribute("data-words").indexOf(q) !== -1);
      li.hidden = !ok;
      if (ok) shown++;
    });
    none.hidden = shown !== 0;
  }
  buttons.forEach(function (b) {
    b.addEventListener("click", function () {
      subject = b.getAttribute("data-filter");
      buttons.forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
      apply();
    });
  });
  input.addEventListener("input", apply);
  document.getElementById("ex-tools").hidden = false;
  document.getElementById("ex-filters").hidden = false;
})();
</script>'''
body = pagehero("Examples", "Example postlets.", "Courses we made to show what a postlet can hold. Search by subject, or open one and practice it in your browser. A tutor&rsquo;s own courses are usually shorter and more particular than these.") + f'''
<section class="block"><div class="wrap">
  <div class="ex-tools" id="ex-tools" hidden><label for="ex-search">Search examples by title, subject or goal</label><input id="ex-search" type="search" autocomplete="off"></div>
  <ul class="filters" id="ex-filters" aria-label="Filter by subject" hidden>{filters}</ul>
  <ul class="ex-grid">{"".join(cards)}</ul>
  <p id="ex-none" hidden>No examples match. Try another subject or word.</p>
  <p class="muted" style="margin-top:2rem;max-width:68ch">Examples are made by Postlet. Real courses travel from person to person as links, QR codes or files, and are never published here.</p>
</div></section>'''
page("examples/", "Examples: Postlet", "Example postlets: short courses and a quiz in languages, science, math, arts, music, cooking, practical skills, business and logic. Open one and practice it in your browser.", body, current="examples/", tail=script)

# ---------------- Help FAQ (prepended to the generated Help index) ----------------
FAQ = [
 ("How do I open a postlet?", 'Tap the link, scan the QR code with the Camera app, or open the file. In the app, Library &rarr; Open a link or file also reads a screenshot of a QR code.'),
 ("Is it free for students?", "Yes. Every course and quiz sent to you plays in full, with review."),
 ("Do I need an account?", "No. There is nothing to sign up for."),
 ("Where is my progress stored?", "On your device, and in your device&rsquo;s own backup. Settings &rarr; Back up &amp; restore makes a file you can move yourself. Progress doesn&rsquo;t sync between devices."),
 ("Can I use it on Android or a computer?", "The app runs on iPhone and iPad. On any other device, a course link opens a page where you can practice in the browser."),
 ("I deleted the app. Is my progress gone?", "Not if your device backup includes Postlet or you made a backup file."),
 ("How do I redeem a code?", "Settings &rarr; Purchases &rarr; Redeem a code, or Have a code? on an offer."),
 ("Refunds?", 'Apple handles them: <a href="https://reportaproblem.apple.com">reportaproblem.apple.com</a>.'),
 ("How do I switch from another app?", 'Export your list as plain text, then paste or import it. See <a href="/postlet/switch/">Coming from another app?</a>'),
]
faq = '<h2 id="common">Common questions</h2>\n<dl class="faq">' + "".join(f"<dt>{q}</dt><dd>{a}</dd>" for q, a in FAQ) + "</dl>\n<h2>Every topic</h2>\n"
p = f"{ROOT}/postlet/help/index.html"
t = open(p).read()
assert 'id="common"' not in t
assert '<ul class="sections help-grid">' in t
t = t.replace('<ul class="sections help-grid">', faq + '<ul class="sections help-grid">', 1)
open(p, "w").write(t)
print("w4 ok")

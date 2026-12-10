import re as _re, html
from build import page

md = open("/home/claude/wayword/DOCS/WEBSITE_AI_COURSE_PROMPT.md").read()

def fix(t):
    t = t.replace("Wayword is an iPhone app that", "Postlet is an iPhone and iPad app that").replace("Wayword", "Postlet")
    return t

blocks = _re.findall(r"```(text|wayword)\n(.*?)\n```", md, _re.S)
main_prompt = fix(blocks[0][1])
ex_titles = _re.findall(r"## (Example \d) — (.*)", md)
ex_blocks = [b[1] for b in blocks if b[0] == "wayword"]
examples = [(f"{a}: {b}", fix(t)) for (a, b), t in zip(ex_titles, ex_blocks)]
tpl_titles = _re.findall(r"### (.*)\n\n```text", md)
tpls = list(zip(tpl_titles, [fix(b[1]) for b in blocks[1:] if b[0] == "text"]))
assert len(examples) == 3 and len(tpls) == 5, (len(examples), len(tpls))

n = [0]
PRE_STYLE = "white-space:pre-wrap;background:#f2f4fa;border:1px solid #dfe1e8;border-radius:8px;padding:1rem;overflow-x:auto;font-size:.9rem;line-height:1.45;max-width:none"

def prompt_block(title, text):
    n[0] += 1
    i = f"p{n[0]}"
    return (f'<h3>{html.escape(title)}</h3>\n'
            f'<pre id="{i}" tabindex="0" style="{PRE_STYLE}">{html.escape(text)}</pre>\n'
            f'<p><button type="button" class="btn secondary" data-copy="{i}">Copy</button> '
            f'<span class="muted" data-done="{i}" role="status"></span></p>')

ai_body = f'''<article class="doc"><div class="narrow">
  <div class="eyebrow">Write with AI</div>
  <h1>Write a first draft with your own AI</h1>
  <p class="lead" style="margin-top:0">If you already use an AI assistant, these prompts make it write a list in the format Postlet pastes. Postlet itself has no AI in it, so check every line before you send a course to a student.</p>
  <p>Copy the AI&rsquo;s answer. In Postlet, tap New and choose Course or Quiz. At the Items step, tap Paste a list, paste, and tap Add. Each line becomes an item, and Generate lessons builds the lessons from them.</p>
  <h2>The prompt</h2>
  <p>Replace the words in angle brackets, then paste it into any AI assistant.</p>
  {prompt_block("General prompt", main_prompt)}
  <h2>Examples of the format</h2>
  <p>These show what a good answer looks like. Each one pastes straight into Postlet.</p>
  {"".join(prompt_block(t, x) for t, x in examples)}
  <h2>Prompt templates</h2>
  <p>Each template asks for the same paste format.</p>
  {"".join(prompt_block(t, x) for t, x in tpls)}
  <p class="muted">SAT, ACT, LSAT and MCAT are trademarks of their respective owners, who are not affiliated with Postlet and do not endorse it.</p>
</div></article>'''

AI_JS = """<script>
(function () {
  document.querySelectorAll('button[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var id = b.getAttribute('data-copy');
      var text = document.getElementById(id).textContent;
      var note = document.querySelector('[data-done="' + id + '"]');
      var w = null;
      try { if (navigator.clipboard && navigator.clipboard.writeText) w = navigator.clipboard.writeText(text); } catch (e) { w = null; }
      if (w) w.then(function () { note.textContent = 'Copied'; }, function () { note.textContent = 'Select the text above and copy it.'; });
      else note.textContent = 'Select the text above and copy it.';
    });
  });
})();
</script>
"""
page("ai/", "Write a first draft with your own AI: Postlet",
     "Prompts and examples for asking your own AI assistant to write a list in Postlet's paste format. Postlet itself uses no AI.",
     ai_body, current="ai/", tail=AI_JS)

sw = '''<article class="doc"><div class="narrow">
  <div class="eyebrow">Switch</div>
  <h1>Coming from another app?</h1>
  <p class="lead" style="margin-top:0">Export your lists as plain text, one item per line with a tab between term and meaning, then paste them into Postlet or import them as a deck. The steps for each app are below.</p>
  <h2 id="quizlet">Quizlet</h2>
  <ol>
    <li>Open the set, tap the three dots, then Export.</li>
    <li>Keep Tab between term and definition and New line between rows, then tap Copy text.</li>
    <li>In Postlet, tap New and choose Course (or Quiz). At the Items step, tap Paste a list, paste, then tap Add.</li>
  </ol>
  <p>What the export looks like, one item per line:</p>
  <pre>la manzana&lt;TAB&gt;apple</pre>
  <h2 id="plain-text">Another flashcard app&rsquo;s Notes in Plain Text export</h2>
  <p>This works with the open-source desktop flashcard app that exports Notes in Plain Text.</p>
  <ol>
    <li>Choose File, then Export, then Notes in Plain Text (.txt).</li>
    <li>Tick all of these boxes: Include HTML and media references, Include tags, Include deck name, Include notetype name and Include unique identifier.</li>
    <li>Open the .txt file and copy everything.</li>
    <li>In Postlet, tap New and choose Course (or Quiz). At the Items step, tap Paste a list, paste, then tap Add.</li>
  </ol>
  <p>Those boxes make the export write header lines that Postlet reads. It skips the identifier, note type and deck columns, takes the first remaining field as the label, the second as the meaning and the third as the note, and turns the tags column into tags. HTML is read as text. If you leave the tags box unticked, the tags arrive as an extra field that Postlet drops and counts.</p>
  <p>What the export looks like, with a Tab between fields:</p>
  <pre style="white-space:pre-wrap">AbcDEf12&lt;TAB&gt;Basic&lt;TAB&gt;Spanish::Food&lt;TAB&gt;la manzana&lt;TAB&gt;apple&lt;TAB&gt;&lt;i&gt;Una manzana al d&iacute;a.&lt;/i&gt;&lt;TAB&gt;food A1</pre>
  <h2 id="typed">Notes you typed</h2>
  <p>A lesson chat or a Google Doc works too. Write one item per line as <code>label = meaning</code>. A Tab, <code> - </code>, <code> : </code>, <code>==</code> or <code>++</code> also work between the two. Add a note after <code>|</code>, tags after a second <code>|</code> as <code>#tag</code>, and relations as <code>A -&gt; is a -&gt; B</code>. Bullets and numbering are stripped. The full format is on the <a href="/postlet/ai/">Write with AI</a> page.</p>
  <h2 id="decks">Decks</h2>
  <p>The same exports can make a deck of your own instead: tap New, choose Deck, then Import flashcards, and paste the text or pick the file. Importing into a deck you already have is part of Pro.</p>
  <p class="muted">No account needed. Nothing is sent to us: what you paste goes straight into Postlet.</p>
</div></article>'''
page("switch/", "Coming from another app? Postlet",
     "Move your lists into Postlet in a minute. Export as plain text from Quizlet or another flashcard app, then paste or import it.",
     sw, current="switch/")

qr = '''<article class="doc"><div class="narrow">
  <div class="eyebrow">For tutors</div>
  <h1>Homework without links</h1>
  <p class="lead" style="margin-top:0">Some tutoring sites block links in chat. A QR code on your screen works anywhere. At the start of the next lesson, the student shows their report as a QR code.</p>
  <h2 id="show">Show a course as a QR code</h2>
  <ol>
    <li>In Postlet, open the course or quiz and tap Share, then Show QR code.</li>
    <li>Tap Show full screen and share your screen at the end of the lesson.</li>
    <li>The student points their camera at the screen. Or they take a screenshot of the call and open it in Postlet (see the next section).</li>
  </ol>
  <p>A QR code holds up to about 2,000 characters, roughly 12 to 15 text items. Longer courses go as a link or a file.</p>
  <h2 id="open">Open a QR code from a screenshot or photo</h2>
  <p>In Postlet, tap New, then Have one already?, then From a photo or screenshot. Postlet asks for no camera permission.</p>
  <h2 id="report">Get a report back</h2>
  <p>When a student finishes, they tap Send to my tutor, then Show as QR. It is a compact report: counts, scores and the 10 most-missed items for each course. You open it with Open a link or file, then From a photo or screenshot, or by pointing your camera at it. The link opens in Postlet, or on a report page if you do not have the app. With Creator, the report is saved in Students.</p>
  <p class="muted">Nothing is sent to us: the course or report is inside the code itself.</p>
</div></article>'''
page("qr/", "Homework without links: Postlet",
     "A QR code on your screen works on any tutoring site. Show a course as a QR code, open one from a screenshot, and get the student's report back.",
     qr, current="qr/")
print("w2 ok")

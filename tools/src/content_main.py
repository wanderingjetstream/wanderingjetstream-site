# Home, Word lists, Tutors and Plans. Imported by build.py in place of its old inline sections.
import html
from build_examples import LINKS, CARDS, LANGS as CARD_LANGS

SOON = '<span class="soon">Coming soon to the App Store</span>'

# ---------------- Home ----------------
EXAMPLES = [
 ("sauce", "beurre-blanc", "Make a beurre blanc", "Cooking", "Your sauce split when the pan got too hot. Put the eight steps in order, then tell me at which two of them the heat matters most.", "A saucepan with a whisk and cubes of butter"),
 ("drum", "steady-beat", "Keep a steady beat", "Music", "Your first bar was steady. Tap four bars before our next lesson and listen for whether beat four starts to rush.", "Snare drum with two drumsticks"),
 ("charcoal", "light", "Draw light and shadow", "Arts", "You found the highlight. Draw the pear again and give the shadow on the table a different value from the shadow on the fruit.", "A pear and a charcoal drawing of it"),
 ("chess", "italian-game", "Chess: the Italian Game", "Chess &middot; Beta", "Your knight came out before your bishop again. Play through the first four moves until the order is automatic, then we look at what to do when Black plays 3&hellip;Nf6.", "A chessboard with three pawns beside an orange knight"),
]
ex = "".join(f'''<li><img src="/postlet/assets/{k}.webp" alt="{a}" width="1050" height="700" loading="lazy">
<div class="txt"><span class="tag">Example &middot; {tag}</span><h3>{t}</h3><p>&ldquo;{note}&rdquo;</p><a class="more" href="{html.escape(LINKS[slug][0])}">Practice this example</a></div></li>''' for k, slug, t, tag, note, a in EXAMPLES)
cards3 = " &middot; ".join(f'<a href="{html.escape(CARDS[c][0])}" lang="{c}">{n}</a>' for c, n in CARD_LANGS)

CAPS = [
 ("Courses from a document", "Open a textbook page, a handout or a photo of a worksheet. Postlet finds the pairs, tables, bold terms, definitions and numbered steps on it, and you tick what to keep."),
 ("Nine kinds of step", "Meet a word, read a note, pick an answer, tell two sounds apart, type it, fill in the blank, match pairs, put things in order, sort them into groups."),
 ("Recipes", "Vocabulary, Concepts, Sequence, Taxonomy, Listening or Mixed. Tell Postlet which items come before which, or which belong to what, and the lessons put them in order or into groups."),
 ("Quizzes", "Questions only, with a score at the end. Up to 30 questions, and the ones you missed can go straight into review."),
 ("Pictures and sound", "A sticker from a set of 260, an emoji or one of your own photos on any item. A recording of your voice, or your device&rsquo;s voice in any language it can speak."),
 ("Review that holds", "Today gathers everything that is due into one session. Each word comes back on its own schedule, whether it came from a word list, a deck of your own or a course you finished."),
 ("Six languages built in", "Word lists ranked by how often each word is used, with meanings, levels from A1 to C2 and audio. Similar Sounds trains your ear on words that are easy to confuse."),
 ("Made for teaching", "Recap a lesson in four taps, show the QR code, and get back a report of what the student kept missing. Creator keeps those reports in Students, with a review lesson for the class in one tap."),
]
caps = "".join(f"<li><h3>{h}</h3><p>{p}</p></li>" for h, p in CAPS)

home = f'''<section class="hero"><div class="wrap hero-grid">
  <div class="hero-copy">
    <div class="eyebrow">For iPhone and iPad</div>
    <h1>Make a lesson. Send it. Learn it.</h1>
    <p class="lead">Postlet turns a list or a document into short lessons, brings each item back for review before you forget it, and sends the lesson to a student as a link or a QR code. For yourself, or for the people you teach.</p>
    <p>{SOON}</p>
  </div>
  <img src="/postlet/assets/envelope.webp" width="753" height="359" alt="A sketch of a pear tucked in a blue envelope, labeled Light and shadow">
</div></section>
<section class="cards-up"><div class="wrap split">
  <div class="card"><h2 style="font-size:1.6rem">Did someone send you a postlet?</h2>
    <p>Open it and practice in short steps. Courses sent to you are always free, and there is no account to make.</p>
    <a class="btn" href="/postlet/open/">Open a postlet</a></div>
  <div class="card wash"><h2 style="font-size:1.6rem">Teaching someone?</h2>
    <p>Turn what a student needs to practice into a lesson or a quiz, hand it over with a QR code at the end of the session, and get a report back.</p>
    <a class="btn secondary" href="/postlet/tutors/">For tutors</a></div>
</div></section>
<section class="block"><div class="wrap">
  <h2>What&rsquo;s in a postlet</h2>
  <p class="muted" style="margin:.6rem 0 1.8rem;max-width:62ch">A postlet is a short course. Make one for a student, or for yourself, from Spanish verbs to the parts of a cell.</p>
  <ol class="steps">
    <li><h3>Make it.</h3><p>Paste a list, one item per line, or open a PDF, a photo of a handout or a worksheet. Postlet picks out the terms and builds the lessons by fixed rules. There is no AI in it.</p></li>
    <li><h3>Send it.</h3><p>As a link, a QR code or a file. Whoever gets it plays it free, and there is nothing to sign up for on either side.</p></li>
    <li><h3>Learn it.</h3><p>Nine kinds of step teach and check each item. Then spaced review brings it back just before you would forget it.</p></li>
  </ol>
</div></section>
<section class="block"><div class="wrap">
  <h2>More than flashcards</h2>
  <p class="muted" style="margin:.6rem 0 1.8rem;max-width:62ch">Flashcards and the word lists are one part of Postlet. The rest is for making and teaching.</p>
  <ul class="caps">{caps}</ul>
  <p style="margin-top:1.4rem"><a href="/postlet/features/">Everything the app does, in one list</a></p>
</div></section>
<section class="block"><div class="wrap">
  <h2>What a tutor might send</h2>
  <p class="muted" style="margin:.6rem 0 1.8rem;max-width:62ch">Example postlets we made to show what one can hold. Each opens as a course page you can practice in your browser. The notes are the kind of thing a tutor might write; there are no real students behind them.</p>
  <ul class="examples">{ex}</ul>
  <p style="margin-top:1.4rem"><a class="btn secondary" href="/postlet/examples/">See all examples</a></p>
</div></section>
<section class="block"><div class="wrap split3">
  <div class="card"><span class="tag">Free Spanish sample</span><h2 style="font-size:1.5rem;margin-top:.4rem">Order your first coffee.</h2>
    <p>Six phrases for ordering in a caf&eacute;. Match them, type them, then put your order together.</p>
    <a class="btn" href="{html.escape(LINKS["coffee"][0])}">Try the lesson</a></div>
  <div class="card wash"><span class="tag">Word lists</span><h2 style="font-size:1.5rem;margin-top:.4rem">Your first 1,500 words are free.</h2>
    <p>The 1,500 most common words in English, Spanish, French, German, Italian and Portuguese come with the app.</p>
    <p class="muted">Try three cards: {cards3}</p>
    <a class="btn secondary" href="/postlet/word-lists/">See the word lists</a></div>
  <div class="card"><span class="tag">Privacy</span><h2 style="font-size:1.5rem;margin-top:.4rem">No account. No ads.</h2>
    <p>What you study and make stays on your iPhone or iPad, and nothing is sent to us. Free to start; pay once if you want more.</p>
    <a class="btn secondary" href="/postlet/plans/">See the plans</a></div>
</div></section>'''

HOME_META = ("Postlet: make a lesson, send it, learn it",
             "Postlet turns a list or a document into short lessons with spaced review, and sends them to a student as a link or a QR code. For iPhone and iPad. No account, no ads.")

# ---------------- Word lists ----------------
def word_lists(pagehero):
    tiles = "".join(f'<li><span lang="{c}">{n}</span><a class="more" href="{html.escape(CARDS[c][0])}">Try three cards</a></li>' for c, n in CARD_LANGS)
    return pagehero("Built-in word lists", "The 1,500 most common words, free.",
                    "In English, Spanish, French, German, Italian and Portuguese. Pro unlocks about 5,000 words per language.") + f'''
<section class="block"><div class="narrow">
  <ul class="langs" style="margin-bottom:1.2rem">{tiles}</ul>
  <p class="muted" style="margin-bottom:1.6rem">Try three cards opens the first three words of a list on a practice page in your browser, so you can see what a card looks like before you install anything.</p>
  <p>The words are ranked by how often they appear in real text, so the ones you will meet first come first. Each has its meaning in English, its part of speech and a level from A1 to C2, and your device reads it aloud. Meanings stay in English whatever language the app itself is set to.</p>
  <h2 style="margin-top:2.2rem">How you work through a list</h2>
  <p style="margin-top:1.2rem">Learn Vocab shows new words one at a time. The ones you already know are set aside, and the rest go to Review, which brings each card back just before you would forget it. Today puts everything that is due into one session with an estimate of how long it will take.</p>
  <p style="margin-top:1.1rem">Words lists every card with filters by status and by category. Similar Sounds plays pairs of words that sound almost alike, so you learn to tell them apart. Progress keeps your streak, the week&rsquo;s totals, the reviews coming up and an estimate of your level, which you can share as a snapshot.</p>
  <p style="margin-top:1.1rem">Your own decks work the same way. Import a list from a file or paste it, or let Postlet pick the words out of a PDF or a photo of a page.</p>
</div></section>
<section class="block"><div class="narrow" id="sources">
  <h2>Where the words come from</h2>
  <p style="margin-top:1.2rem">The core word lists are built from real language. Source texts are drawn from Project Gutenberg (via the Gutendex API) and the Leipzig Corpora Collection, both open, well documented, and licensed for redistribution including commercial use.</p>
  <p style="margin-top:1.1rem">Leipzig Corpora Collection data is used under the Creative Commons Attribution license (CC BY). We gratefully acknowledge Universit&auml;t Leipzig, the S&auml;chsische Akademie der Wissenschaften zu Leipzig, and InfAI as the source of corpus data used in building these word lists.</p>
  <p style="margin-top:1.1rem">No corpus text is included in the app, only frequency-ranked headwords and our own editorial enrichment.</p>
</div></section>'''

WL_META = ("Word lists: Postlet", "The 1,500 most common words in English, Spanish, French, German, Italian and Portuguese are free in Postlet, with meanings, levels and audio. Pro unlocks about 5,000 per language.")

# ---------------- Tutors ----------------
def tutors(pagehero):
    return pagehero("For tutors", "Lessons from your notes. Homework by QR code.",
                    "Turn what a student needs to practice into a lesson or a quiz, show a QR code at the end of the session, and get a report back next time. Students never pay and never sign up.",
                    f'<div class="actions">{SOON}</div>') + f'''
<section class="block"><div class="wrap feature-row">
  <img src="/postlet/assets/charcoal.webp" width="1050" height="700" alt="A pear and a charcoal drawing of it, for the example postlet Draw light and shadow" loading="lazy">
  <div><div class="eyebrow">Example postlet</div><h2>Draw light and shadow</h2>
  <ul class="plain-list" style="margin-top:1.2rem"><li>Lesson 1, Light on a form</li><li>Lesson 2, Drawing terms</li></ul>
  <p style="margin-top:1.2rem"><a class="btn secondary" href="{html.escape(LINKS["light"][0])}">See an example</a></p></div>
</div></section>
<section class="block"><div class="wrap">
  <h2>How it works</h2>
  <ol class="steps" style="margin-top:1.4rem">
    <li><h3>Recap the lesson.</h3><p>After the lesson, paste your notes. Recap a lesson opens with the paste field ready, one item per line, and makes a one-lesson course in about four taps.</p></li>
    <li><h3>Show the QR code.</h3><p>Put the code on your screen while you are still on the call, or send a link or a file. Some tutoring sites block links in chat; a code on your screen works anywhere.</p></li>
    <li><h3>Get the report back.</h3><p>When the student has done the work, they send a report, or show it to you as a QR code at the start of the next lesson. You see their scores and the items they kept missing.</p></li>
  </ol>
</div></section>
<section class="block"><div class="narrow">
  <h2>What you can make</h2>
  <ul class="plain-list" style="margin-top:1.2rem">
    <li>Courses from a list, from a chat with a student, or from a PDF, a textbook photo or a worksheet. Postlet finds the terms and the steps; you tick what to keep.</li>
    <li>Quizzes of up to 30 questions, with a score at the end.</li>
    <li>Lessons that put things in order or sort them into groups. Tell Postlet which item comes before which, or which belongs to what, and the right kinds of step appear.</li>
    <li>Pictures on any item, from a set of 260 stickers, from emoji or from your own photos, and recordings of your own voice.</li>
    <li>Courses in any language your device can speak. Typed answers forgive capitals, spacing and a missing article, and a one-letter slip counts as &ldquo;Almost&rdquo; rather than wrong.</li>
    <li>A certificate the student can share when they finish a course.</li>
  </ul>
  <h2 style="margin-top:2.2rem">What your students get</h2>
  <p style="margin-top:1.2rem">Every course and quiz you send plays in full, free, with no account. The words from each lesson go into the student&rsquo;s own review, so they come back until they stick. The app runs on iPhone and iPad; on any other device, the link opens a course page where the student can practice in the browser.</p>
  <p style="margin-top:1.1rem"><strong>Teaching on a site that blocks links?</strong> A QR code on your screen works anywhere. <a href="/postlet/qr/">Homework without links</a></p>
  <h2 style="margin-top:2.2rem">Free or Creator</h2>
  <p style="margin-top:1.2rem">Anyone can make and share courses of up to 3 lessons and quizzes of up to 10 questions. Creator ($9.99, once) raises that to 40 lessons and 30 questions, and keeps the reports students send you in Students, with a timeline for each student, the items your class misses most, and a review lesson for them in one tap.</p>
  <p style="margin-top:1.1rem" class="muted">Tell another teacher: &ldquo;I use Postlet for homework. It&rsquo;s free for students.&rdquo;</p>
  <p style="margin-top:1.2rem"><a class="btn secondary" href="/postlet/plans/">Compare plans</a></p>
</div></section>'''

TU_META = ("For tutors: Postlet", "Turn what a student needs to practice into a lesson or a quiz from your notes or a document, hand it over with a QR code, and get a report back. Free for students, no accounts.")

# ---------------- Plans ----------------
ROWS = [
 ("Word lists", "The 1,500 most common words in each of six languages", "About 5,000 per language", "The 1,500 most common words"),
 ("Decks of your own", "1", "Up to 100", "1"),
 ("Courses and quizzes people send you", "Play in full, with review", "Same", "Same"),
 ("Make and share", "Courses up to 3 lessons, quizzes up to 10 questions", "Same as Free", "Courses up to 40 lessons, quizzes up to 30 questions"),
 ("Import into any deck", "No", "Yes", "No"),
 ("Snapshots", "With a small mark", "No mark", "With a small mark"),
 ("Keep students&rsquo; reports in Students", "No", "No", "Yes"),
]

def plans(pagehero):
    tb = "".join(f'<tr><th scope="row">{a}</th><td>{b}</td><td>{c}</td><td>{d}</td></tr>' for a, b, c, d in ROWS)
    return pagehero("Plans", "Free to start. Pay once if you want more.",
                    "There are no subscriptions. Pro is for learners and Creator is for tutors, and each is a separate one-time purchase.") + f'''
<section class="block"><div class="wrap">
  <div class="table-wrap"><table>
    <caption>What each plan includes</caption>
    <thead><tr><th scope="col"><span class="sr-only">Feature</span></th>
      <th scope="col">Free</th>
      <th scope="col">Pro<span class="price">$4.99 once, for learners</span></th>
      <th scope="col">Creator<span class="price">$9.99 once, for tutors</span></th></tr></thead>
    <tbody>{tb}</tbody></table></div>
  <p class="muted" style="margin-top:1.2rem;max-width:68ch">Creator doesn&rsquo;t include Pro, and Pro doesn&rsquo;t include Creator; owning both gives you everything. Family Sharing is on for both. Prices are in US dollars; the App Store shows yours. Students never pay to play a course.</p>
</div></section>'''

PL_META = ("Plans: Postlet", "Postlet is free to start. Pro is $4.99 once for learners, Creator is $9.99 once for tutors. One-time purchases, no subscriptions, Family Sharing on.")

PRESS_BLURB = "Postlet is an iPhone and iPad app for making your own bite-size lessons. It turns a list or a document into short lessons built from nine kinds of step, brings each item back for spaced review, and sends lessons from person to person as a link, a QR code or a file. Tutors use it for homework: students play free, with no account, and send back a report of what they kept missing. Word lists for six languages are built in. No ads, nothing collected, one-time purchases. Made by Wandering Jetstream LLC, Washington, DC."

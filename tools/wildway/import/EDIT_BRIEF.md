# Wildway copy edit brief (one course per editor)

You are editing the learner-facing prose of one Wildway nature course before it goes into the Wildway iPhone app and its web demo. The author wrote it; your job is a line edit so it reads like one careful human wrote it, not like generated text. You are not rewriting the course.

## Input
`edit-in/<course>.json` has `rows`. Each row has `path`, `text`, and `edit` (true = you may edit; false = read-only). Read-only rows are unit and lesson titles and sourced claims (`claim: true`). Claims are tied to a source and a claim id, so their wording must not change. Read them for context and for fact checking only.

Repeated boilerplate (the Boss "write your first answer, then defend a different one" instructions, the "what would you keep from your first guess" closer, "write one guess in pencil", "the drawings are schematic", the invented-data labels and the "write your prediction before the lessons" table instructions) has already been removed. The app shows each of those once. Do not add them back.

## What to fix
1. Repeated distinctive words. The whole corpus leans hard on a few verbs and nouns: compare (845 uses), separate (561), record (702), keep (573), distinguish (217), trace (207), defend (174), underline (160), favor, observation, evidence, view, interval, boundary. Within one unit, if the same one of these appears more than about three times in editable prose, or twice in one row, reword some uses with plain, exact alternatives that keep the meaning (for example "set side by side", "check against", "tell apart", "follow", "note", "write down", "hold on to", "which supports"). Do not swap in fancier words. Leave a word alone when it is the precise technical term.
2. Stock phrasing. Vary sentence openings where several rows in a unit open the same way ("What would you...", "Imagine...", "You can...", "Keep the...", "Ask for..."). Break up chains of three or more imperatives that all start the same way.
3. Clumsy or abstract sentences. Make them concrete and plain. Prefer the shorter sentence when two say the same thing. Merge a fragment into a full sentence.
4. Do not shorten answers so much that the reasoning goes. Answers explain why; keep the why.

## House rules (hard)
- Plain, complete sentences. No dashes used as punctuation (no " - ", "–", "—"). Hyphens inside words are fine.
- No bold or label-style lead-ins ("Tip:", "Note:").
- No marketing or filler words: seamless, curated, immersive, dive in, your journey, unlock, empower, elevate, delve, tapestry, embark, vibrant, crucial, pivotal, robust, leverage.
- Keep every number, unit, named person, place and species exactly. The validator rejects an edit whose numbers change.
- Keep the question each row asks. A Quick check must still ask the same thing; its answer row must still answer it.
- Keep the teaching order and meaning. If you are unsure an edit keeps the meaning, skip it.
- US spelling is used in this course text (color, behavior); keep it consistent.
- Fewer good edits beat many cosmetic ones. Typical: 80 to 200 edits for a course.

## Fact check (flag, never fix)
While reading, note any claim or prose that looks factually doubtful or overstated to a working naturalist: species facts, ranges, mechanisms, dates, attributions. Do not edit it. Add a flag with the row path, the exact text, your concern in one sentence, and your confidence (low, medium, high). Only flag what you would raise with the author; skip style concerns here.

## Output
Write `edit-out/<course>.json`:
```
{"course": "<id>",
 "edits": [{"path": "C03/3.2/task", "old": "<exact substring of the current text>", "new": "<replacement>"}],
 "flags": [{"path": "C05/5.4/points/5.4c", "text": "<exact text>", "concern": "<one sentence>", "confidence": "medium"}],
 "notes": "<two or three sentences on the main patterns you fixed>"}
```
`old` must occur exactly once in that row's text at the time the edit applies (edits to the same row apply in order). Keep `old` as short as makes it unique; a whole sentence is usually right.

Then run: `python3 -I tools/wildway/import/check_edits.py <edit-in file> <edit-out file>` and fix every problem it reports until it prints `problems 0`.

Do not call any tool whose name starts with mcp__hearthbot__. Do not touch any git repository. Work only in the files named here.

# Wildway voice pass brief (second copy pass)

The first copy edit (EDIT_BRIEF.md) removed repeated words. This pass makes the courses sound like the person who owns Wildway. He asked for copy that is "more factual and pithy and less AI slop and hokey". You are line editing, not rewriting the course.

## His voice, from his own book draft

- He opens with the concrete case, then the point. "Consider the case of parking." "Flying foxes, slain by the sky high temperatures, littered the streets and filled dumpsters."
- Facts carry numbers, names and places. Specifics beat adjectives.
- Plain verbs, declarative sentences, mostly of middle length. Short questions are fine: "How do we actually implement it?"
- A dry aside is allowed when it is earned, once in a while, never cute.
- He does not explain what he is about to say, does not narrate the reader's feelings and does not cheer the reader on.

## What to fix

1. Hokey or twee wording. Animals and plants are not "met", "friends" or "neighbours we get to know". Nothing is "magical", "amazing", "a secret" or "a journey". No "let's", no "you'll love", no exclamation marks.
2. Framing and padding. Cut lines that announce the next thing ("Here is the idea", "In this lesson you will", "Now for the fun part", "Think of it this way"). Cut throat-clearing openers ("It's worth noting that", "Interestingly,"). If a sentence restates the one before it, keep the better one.
3. Abstraction. Replace "observation", "evidence", "record" and "view" with the actual thing (the photo, the count, the leaf, the field note) where the row makes clear what it is.
4. Stacked imperatives. Three or more commands in a row that all start the same way: merge or vary them.
5. Long sentences that hold two ideas: split them. Two short sentences that hold one idea: merge them.

## What not to touch

- Rows with "edit": false: titles, sourced claims (`claim: true`) and table cells. Claims are tied to a source by id and must stay word for word. Read them for context.
- Every number, unit, named person, place, species and date stays exactly as it is. The checker rejects an edit whose numbers change.
- The question a row asks. A check still asks the same thing and its answer still answers it, including the reasoning ("why").
- US spelling (color, behavior).
- Safety lines in walks (stay back from water, leave everything in place, never touch or eat a fungus) stay as strong as they are.

## House rules (hard)

- Plain complete sentences. No dashes used as punctuation (" - ", "–", "—"). Hyphens inside words are fine.
- No label lead-ins ("Tip:", "Note:"). No bold.
- None of these words: seamless, curated, immersive, dive in, journey, empower, elevate, delve, tapestry, embark, vibrant, leverage, crucial, pivotal, robust, magic, amazing, incredible, fascinating, secret, meet or met (for animals and plants), friend.

## Size

Fewer good edits beat many cosmetic ones. Expect 100 to 250 edits per course. Spend them where a reader would notice: course intro and subtitle first, then unit prompts, lesson tasks, checks and answers, recaps, cases and the walk.

## Output

Write the edits file for each course:

```
{"course": "<id>",
 "edits": [{"path": "<row path>", "old": "<exact substring of the current text>", "new": "<replacement>"}],
 "notes": "<two or three sentences on what you changed>"}
```

`old` must occur exactly once in the row's text at the time the edit applies (edits to one row apply in order). Then run

    python3 -I /home/user/site/tools/wildway/import/voice_pass.py check <worksheet> <edits>

and fix every problem until it prints `problems 0`.

# Wildway course style guide

This guide sets how every Wildway course is written. The reader is a student in AP Biology or AP Environmental Science, or an adult who wants that depth. The text should be informative, exact and technically correct, and it should stay readable. Nothing in it should sound like a children's show or an advertisement.

The rules that a program can test are enforced by `style/check.py`, which `validate.py` runs. A course marked `"style": "strict"` in `catalog.config.json` fails the build on any problem. The other courses are counted until each one is rewritten and switched on.

## Register

Write the way a good AP textbook or a careful science journalist writes: complete sentences, the proper term, a number where there is one, and the reason behind every conclusion. The model is the voice of the book draft *Not Cooked Yet*: dense with evidence, specific about who measured what, and plain about what the evidence does and does not show. Take its habit of naming the study and its numbers. Leave out its rhetorical questions and asides, which suit an essay but not a lesson.

Openings state the subject. "A quadrat is a square frame of fixed area used to sample organisms" is an opening. "Three blooms sit exactly on the pencil line" is a hook, and hooks are out.

## Titles

- A title names the concept: "Quadrat sampling and population density", "Ecotones and patch boundaries", "The 10 percent rule".
- A title is never a question, and never opens with a question word such as What, Why, How, Can or Would.
- Use sentence case and keep titles under 70 characters.
- Unit titles name the unit's field of study: "Sampling design", "Detection and occupancy", "Population growth and carrying capacity".

## Words

- Use the proper term and define it on first use, in the concept text. Each lesson lists its one to three key terms with a one-sentence definition.
- Concept text, worked examples, evidence and key ideas are impersonal. They never say "you" or "your". Field tasks and check questions may address the student directly, because they are instructions.
- No exclamation marks, and no rhetorical questions in concept text, evidence or worked examples.
- No hokey or chatty words. The checker bans, among others: imagine, let's, you'll love, ever wondered, have you ever, picture this, secret, magic, amazing, awesome, superpower, detective, mystery, adventure, fun fact, cool, meet the, say hello, hidden world, drama, it turns out, believe it or not, the trick is, as you can see, think about it, ready to, time to, kind of like, sort of like, stuff, lots of, wow, critters, hero, villain. Do not say that a student "meets" an organism.
- No openers such as So, Now, Okay, Well or Remember at the start of a sentence.
- House rules still hold: no dashes as punctuation, no bold lead-in labels, no marketing words (seamless, curated, immersive, dive in, your journey and the rest of the list in `validate.py`), US spelling, and no web addresses in lesson text.

## Reading level

Aim for grades 10 to 12. The checker computes the Flesch-Kincaid grade of each lesson's prose (concept, evidence, worked example, check, feedback, answer, task and key idea). Each lesson must fall between 9.0 and 13.5, and the course mean must fall between 10.0 and 12.0. Short, choppy sentences score low and read as childish. One long sentence after another scores high and reads as a wall. Vary sentence length, and let the vocabulary carry the level rather than piling up clauses.

## Learning objectives and standards

Every lesson states one or two learning objectives. Each objective:

- opens with a measurable verb: analyze, apply, assess, calculate, classify, compare, construct, contrast, define, describe, design, determine, distinguish, estimate, evaluate, explain, identify, infer, interpret, justify, model, predict, propose, quantify, recognize, relate or use;
- names something a student could be tested on;
- lists the codes it serves, drawn from `style/standards.json`. At least one code must be a College Board code: an AP Environmental Science topic (APES 1.1 to 9.10) or practice (APES SP1 to SP7), or an AP Biology topic (APBIO 7.x, 8.x) or practice (APBIO SP1 to SP6). Use a topic code wherever the content fits one, and add the NGSS high school performance expectation (HS-LS2-2 and so on) where it applies.

A lesson that teaches nothing an objective could name gets merged into its neighbor or cut. Its id is then retired, never reused.

## The shape of a lesson

Each lesson moves through the same steps, and the app shows them in this order.

1. Concept: The title, the objectives, and two to five sentences that define the concept and its term and say why it matters in ecology.
2. Evidence: One to three claims from a real study, dataset or reference text. Every claim carries a mark (`supported`, `disputed` or `popular`) and at least one source code from the course's source list. A claim may be restated more precisely than before, but it must say no more than its source supports. A new fact needs a new source in the list, checked before it is added.
3. Worked example: A short calculation, prediction or identification carried through step by step, with numbers where the topic has them. Invented records are labeled as invented in the unit's notebook. The worked example may use reasoning and arithmetic, but it adds no new facts about the world.
4. Check: One question with three or four options and exactly one correct answer. Every option has feedback in a full sentence. For a wrong option, the feedback says why it is wrong, naming the misconception. For the right option, it says why it is right. The `answer` field restates the correct answer with its reason, and it is the back of the review card.
5. Field task: Something to do outside or at a window, with a stated measurement or record.
6. Key idea: One claim, the sentence the student should keep.

An optional look back to an earlier unit can sit between the field task and the key idea.

## Units

- The unit title names the field of study.
- The unit `prompt` is a one or two sentence statement of what the unit covers and the question it answers, written as a statement, not as a question.
- Case studies and boss questions are analysis questions, and they may be questions. Model answers give the reasoning, not just the conclusion.
- Case study titles name the problem, such as "Inconsistent boundary rules between observers".

## Buttons and labels in the app

A button says what it does: "Next: Worked example", "Lesson 3 of 6", "Begin Unit 1", "Finish the lesson". A bare "Start" or "Go" is not allowed.

## Before and after

| Before | After |
| --- | --- |
| Where Does a Patch End? | Sampling design and boundaries |
| Who owns the edge? | Boundary rules for quadrat counts |
| Which patch looks fuller? | Population density |
| How Many Can Live Here? | Population growth and carrying capacity |
| Pull One Thread | Trophic cascades and food webs |
| You can define a sample by counting within a square called a quadrat. | A quadrat is a square frame of fixed area within which organisms are counted to sample a population. |

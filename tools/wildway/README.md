# Wildway course data

This folder builds the files the website loads from Wildway Course Packs. Since December 2026 every course on the site, birds included, is read from a Course Pack (format `wildway.course-pack` version 1) that the bird-data repo generates and validates. The nine courses imported from Wildway-Complete.pdf (plants, fish, fungi, invertebrates, mammals, reptiles and amphibians, marine life, geology and ecology) are still written here in `source/`, and bird-data turns them into packs. The Birds course is written in bird-data.

## What is here

| Path | What it is |
| --- | --- |
| `source/<id>.json` | The text of one of the nine imported courses. bird-data's `birddata course-pack from-site` reads these files to build their packs, so an edit here reaches the site only through a new pack. |
| `import_packs.py` | Copies the Course Packs from a bird-data commit into `wildway/packs/<id>.js` and records the commit and each pack's hash in `packs.lock.json`. |
| `packs.lock.json` | The bird-data commit the site's packs came from, with each pack's version and SHA-256. |
| `packs.py` | Reads a pack and turns it into the bundle shape the demo plays. |
| `catalog.config.json` | What the text doesn't say: tier, tags, artwork and the tag vocabulary. |
| `build_catalog.py` | Writes `wildway/catalog.js` from the packs. Same input, same bytes out. |
| `validate.py` | Checks the built files. Run it before every commit. |
| `build_app_data.py` | Writes `wildway/app-data.js`, the lazy garden bundles in `wildway/garden/` and the plain JSON in `wildway/data/`. Run it after `build_catalog.py`. |
| `design/`, `garden/`, `place/`, `local/` | The data behind Review, Near me and Garden. `design/README.md` explains it. |
| `test/` | Node scripts that play through the demo with no packages. |
| `import/` | The scripts that pulled the PDF apart and applied the copy edit, kept so the import can be audited or rerun. `import/EDIT_BRIEF.md` is the brief the copy edit followed. |

```
python3 -I tools/wildway/import_packs.py --bird-data ../bird-data --ref origin/main
python3 -I tools/wildway/build_catalog.py
python3 -I tools/wildway/build_app_data.py
python3 -I tools/wildway/validate.py
node tools/wildway/test/play.js
node tools/wildway/test/sweep.js
node tools/wildway/test/srs.js
```

To change a course, change its text (here in `source/`, or in bird-data for Birds), open a bird-data PR that regenerates the pack, and once it merges run the commands above against that commit.

The validator checks the schema, that every id is unique and well formed, that every tag is in the vocabulary, that each pack file matches `packs.lock.json` and its format version, that the catalog and each pack agree (including byte size and hash), that every claim points to a listed source with an https link, the access rule below, and the house copy rules (no dashes as punctuation, no banned marketing words, no label lead-ins, US spelling). It also checks the app layer: local examples carry no contact details and are marked as examples, garden and local text follows the same copy rules, and every file in `wildway/data/` matches its hash in the manifest. It exits non-zero on any problem.

## How the website uses it

`wildway/index.html` loads `regions.js`, `catalog.js` and then `app.js`. The catalog is about 130 KB and holds every course's outline: units, lesson titles, tags and access. A course's Course Pack sits in `wildway/packs/<id>.js` (about 0.6 MB for each imported course, 1.3 MB for Birds, which carries its species) and loads only when someone opens that course or the Field Guide, from the same site, with the content hash in the address so a changed file is never served stale. Nothing loads from anywhere else.

The Field Guide under Review lists the Birds pack's species, with their field marks, look-alikes and range by region and season, each with its source, and the Mid-Atlantic garden plants. "Review these" puts the listed species in a Field Guide deck and opens it in Due.

## The shape of the data

### Ids

Every course, unit and lesson has a stable id: `plants`, `plants/C03`, `plants/C03/4`. Core units are `C01` to `C13` and bonus units `B01` to `B08`. Progress, review cards and any future purchase are keyed on these ids, so an id is never reused or renumbered. If a lesson is rewritten it keeps its id. If one is removed its id is retired.

### A catalog entry

| Field | Meaning |
| --- | --- |
| `id`, `title`, `subtitle`, `intro` | What the course is called and how it opens. |
| `author` | `kind` is `wildway` or `naturalist`. `drafted` and `review` say how it was written and checked. Today every course is `wildway`, drafted by AI and checked by automated review. |
| `edition` | The release the text belongs to, such as `2026.12`. |
| `access` | `tier` is `free` or `paid`. `open_units` lists the units anyone can open before the Level 2 unlock. |
| `tags` | `regions`, `habitat`, `setting`, `season` and `level`, each from the vocabulary. |
| `units` | The outline: id, code, core or bonus, label, title, level and lesson titles. |
| `counts` | Units, core, bonus and lessons, checked against the outline. |
| `walk` | The closing walk's title and its seated version's title. |
| `bundle` | Where the full text is, with its byte size and hash. |

### Inside a bundle

A unit has an opening prompt, an optional notebook exercise (with a table and a note when its records are invented), an optional clue, six lessons, a case study, a boss question and their model answers. A Birds unit has six lessons and no case study or boss question.

A lesson written to `STYLE.md` (today, every lesson in the nine imported courses) has `objectives` (one or two, each with College Board and NGSS codes from `style/standards.json`), `terms` with definitions, a `concept`, evidence claims in `points`, a worked `example`, a `check` with three or four `options` (each with `correct` and `why`) and its `answer`, a field `task`, an optional look back at an earlier unit, and one key-idea claim in `big`. Birds lessons can also carry a `contrast` step that compares two similar species. The app shows those steps in that order and names the next step on each button. A review card is the lesson's `check` on the front and its `answer` on the back.

Every factual statement is a claim: `{id, mark, text, src}`. `mark` is `supported`, `disputed` or `popular`, and the app labels the last two so a learner can see where the record is less settled. `src` lists source codes from the course's `sources`, each with a title and a link. The December 2026 style pass restated every claim in the nine imported courses impersonally and precisely, keeping its id, mark and sources, and removed none. It added 171 claims in ecology and 246 across the other eight courses, each checked on its listed source page. The supporting sentences, and the claims a reviewer should look at again, are in `review/<course>-2026-12/`.

The PDF repeated the same instructions in most units ("Write one guess in pencil", "Write your first answer, then defend a different one" and so on, 154 times in all). The edit took those out of the text and turned them into flags on the unit: `before_guess`, `boss_two_answers`, `return_to_guess`, `table_prediction`, `invented` and `schematic`. The app words each instruction once, where it belongs. A field ending in `_figure` (30 of them) means the exercise depended on a practice drawing that isn't on the website yet, and the app says so.

## Style

`STYLE.md` sets the register, titles, learning objectives, lesson shape and reading level for every course. `validate.py` runs `style/check.py` on every lesson course. A course with `"style": "strict"` in `catalog.config.json` fails the build on any style problem. The others are counted and printed, and `python3 -I tools/wildway/validate.py --style-detail` lists each problem. The rollout rewrites one course and then marks it strict, so the old patterns cannot come back.

The checker can also run on one source file or one unit while a course is being rewritten:

```
python3 -I tools/wildway/style/check.py tools/wildway/source/ecology.json
python3 -I tools/wildway/style/check.py path/to/C01.json --unit
```

## Free and paid

The rule is simple: **the website only ever carries free lessons.** A paid course can appear in the catalog, with its title, outline, tags and author, so people can find it, but its lessons are never in this repo. `validate.py` fails if a paid course has a bundle on the site.

Paid lessons would be delivered by the iPhone app after an App Store purchase, from app storage or from a small server that checks the receipt before sending the bundle. Entitlements, prices and receipts belong there, never on this static site, which stays free of payment code, accounts and third-party requests.

Courses Wildway drafts with AI are `author.kind: wildway`. Courses by named naturalists would be `author.kind: naturalist`, with the author's name and a real review record. How naturalists' courses, walks and local listings are funded, and whether some cost money, isn't decided yet. The page and the demo say exactly that, and the two fields can hold either answer.

In the demo, Level 2 sits behind a one-tap unlock that costs nothing. That screen is where a paid course would ask for an upgrade, so the flow is already in place.

## Fact check, December 2026

The PDF came with 25 claims flagged as possibly wrong. Each was checked on 2026-12-13. Two were kept because they hold up: the maple samara claim in plants and the trout's 51 kilometers in fish (spelled out in US form). One was a wrong cross reference, fixed: plants C08 lesson 8.4 now looks back to Unit 1. The other 22 were removed, together with one claim that repeated a removed image, 23 in all. Where a removed claim was a lesson's only hook, the lesson now opens with a plain `hook_text` question. Where a task, answer or title leaned on a removed claim, it was rewritten so it no longer does.

Every course's `review.fact_flags` is now empty. `review.fact_flag_log` lists each item with its path, what was done and why, so nothing was dropped silently.

## Unit art

`catalog.config.json` can give a unit an image under `unit_art`, as `{course: {unit code: image number}}`. The build copies it onto the unit as `art`, and the app shows it on the unit page with the label "AI illustration". Images 87 to 101 in `wildway/img/` are AI illustrations cut from five sheets, each as WebP at 400 and 800 pixels on the long edge. They are used in plants and ecology for now. A course entry there can also set `subtitle`, which replaces the pack's own on the site. Birds uses it because the pack's subtitle promises sound, and this page plays none.

## Tags and place

`regions` holds region ids from `regions.js`, or `anywhere`. The nine new courses are tagged `anywhere` because they teach ways of looking that work in any patch, so the region card on the map lists them for every region. Birds stays regional through `regions.js`. A future local course, for example a naturalist's course on Southwest desert plants, would list `southwest`, and the map would offer it only there. Gray parts of the map become regions when a course needs them.

`habitat` shows on each course card in Learn and is kept for a filter later. (The old Explore tab filtered on it; Near me replaced that tab.) The habitat tags on the nine courses are editorial picks made while importing them, not something the PDF states. `setting` (outdoor, window, seated) and `season` are in the data for filters later. Every course is `season: any` for now.

`regions.js` is generated in bird-data by `birddata course-pack site-map` and copied here. Each region card counts the Birds course species with a regular season in that region, from the Birds pack's range rows. Plants and fish are no longer counted.

## Moving to the iPhone app

The same data works in the app with no change of shape:

1. Ship `catalog` and the free bundles inside the app so every free course works offline.
2. Check for a newer `edition` of the catalog when online, and fetch only the bundles whose hash changed.
3. Download a paid bundle after purchase, verify it against the hash in the catalog and keep it in app storage.
4. Key progress and spaced review on the stable ids.
5. Bump `schema` for any breaking change. An app that meets a newer schema than it knows keeps its current data.

`build_app_data.py` also writes the same content as plain JSON in `wildway/data/`, with a manifest of hashes. See `design/README.md`.

## Where this pipeline should end up

The courses now come from bird-data as Course Packs, and `regions.js` is generated there by `birddata course-pack site-map`. The site no longer uses `course.js` or `wildway/courses/`. The `source/` files and the build scripts could move into bird-data next, so a course is written in one place.

## Known gaps

- 30 exercises mention a practice drawing that isn't on the site yet.
- The PDF's Notes on Accuracy and Who's Who sections aren't imported.
- The walks were imported as written and not line-edited, apart from the ecology walk's titles and introductions.
- All nine imported courses are written to `STYLE.md` and marked strict. The Birds course is written to the same style but is not strict yet: three of its lessons fall outside the reading grade range.
- Near me and Garden run on made-up examples. Real local lessons, walks and listings, and garden plant lists outside the Mid-Atlantic, are not built.
- The site carries three bird illustrations (Blue Jay, Northern Cardinal, Black-capped Chickadee) and five painted lesson scenes. The pack's 125 species illustrations and 49 recordings are not on the site: they are on the Mac that makes the app's media. A lesson with recordings lists each one's credit, licence and original, and says the page has no audio. Birds questions that need a recording are left out. The Birds pack has no closing walk.
- `source/` keeps the wording the nine courses had before bird-data reworded four fungi and marine claims, because bird-data's import checks its fixes against that wording. The site shows the reworded claims from the packs.

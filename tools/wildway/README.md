# Wildway course data

This folder is where the Wildway courses live as data, and where the files the website loads are built from. It covers the nine courses imported from Wildway-Complete.pdf (plants, fish, fungi, invertebrates, mammals, reptiles and amphibians, marine life, geology and ecology). The bird course still comes from the private bird-data repo, as before.

## What is here

| Path | What it is |
| --- | --- |
| `source/<id>.json` | The source of truth for one course: every unit, lesson, claim, walk and source. Edit these, never the built files. |
| `catalog.config.json` | What the text doesn't say: tier, tags, artwork and the tag vocabulary. |
| `build_catalog.py` | Writes `wildway/catalog.js` and `wildway/courses/<id>.js`. Same input, same bytes out. |
| `validate.py` | Checks the built files. Run it before every commit. |
| `import/` | The scripts that pulled the PDF apart and applied the copy edit, kept so the import can be audited or rerun. `import/EDIT_BRIEF.md` is the brief the copy edit followed. |

```
python3 -I tools/wildway/build_catalog.py
python3 -I tools/wildway/validate.py
```

The validator checks the schema, that every id is unique and well formed, that every tag is in the vocabulary, that the catalog and each bundle agree (including byte size and hash), that every claim points to a listed source with an https link, the access rule below, and the house copy rules (no dashes as punctuation, no banned marketing words, no label lead-ins). It exits non-zero on any problem.

## How the website uses it

`wildway/index.html` loads `regions.js`, `course.js`, `catalog.js` and then `app.js`. The catalog is about 100 KB and holds every course's outline: units, lesson titles, tags and access. A course's full text sits in `wildway/courses/<id>.js` (130 to 180 KB each) and loads only when someone opens that course, from the same site, with the content hash in the address so a changed file is never served stale. Nothing loads from anywhere else.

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

A unit has an opening prompt, an optional notebook exercise (with a table and a note when its records are invented), an optional clue, six lessons, a case study, a boss question and their model answers. A lesson has a hook, key points, a task, a quick check with its answer, an optional look back at an earlier unit, and its big idea.

Every factual statement is a claim: `{id, mark, text, src}`. `mark` is `supported`, `disputed` or `popular`, and the app labels the last two so a learner can see where the record is less settled. `src` lists source codes from the course's `sources`, each with a title and a link. Claims are kept word for word from the PDF. The copy edit only touched the prose around them.

The PDF repeated the same instructions in most units ("Write one guess in pencil", "Write your first answer, then defend a different one" and so on, 154 times in all). The edit took those out of the text and turned them into flags on the unit: `before_guess`, `boss_two_answers`, `return_to_guess`, `table_prediction`, `invented` and `schematic`. The app words each instruction once, where it belongs. A field ending in `_figure` (30 of them) means the exercise depended on a practice drawing that isn't on the website yet, and the app says so.

## Free and paid

The rule is simple: **the website only ever carries free lessons.** A paid course can appear in the catalog, with its title, outline, tags and author, so people can find it, but its lessons are never in this repo. `validate.py` fails if a paid course has a bundle on the site.

Paid lessons would be delivered by the iPhone app after an App Store purchase, from app storage or from a small server that checks the receipt before sending the bundle. Entitlements, prices and receipts belong there, never on this static site, which stays free of payment code, accounts and third-party requests.

The planned direction maps onto two fields. Courses Wildway drafts with AI are `author.kind: wildway` and `access.tier: free`. Courses by named naturalists are `author.kind: naturalist` and can be `paid`, with the author's name and a real review record. One thing to settle: the "Coming later" section on the Wildway page still says naturalists' courses would be free to learners. That text is unchanged until the decision is made.

In the demo, Level 2 sits behind a one-tap free unlock. That screen is where a paid course would ask for an upgrade, so the flow is already in place.

## Tags and place

`regions` holds region ids from `regions.js`, or `anywhere`. The nine new courses are tagged `anywhere` because they teach ways of looking that work in any patch, so the region card on the map lists them for every region. Birds stays regional through `regions.js`. A future local course, for example a naturalist's course on Southwest desert plants, would list `southwest`, and the map would offer it only there. Grey parts of the map become regions when a course needs them.

`habitat` drives the "Courses by place" filter in Explore. The habitat tags on the nine courses are editorial picks made while importing them, not something the PDF states. `setting` (outdoor, window, seated) and `season` are in the data for filters later. Every course is `season: any` for now.

`regions.js` still counts places for the old plants and fish courses. Those counts no longer match anything, so the region card no longer shows those two rows. The next time bird-data's `build_site_map.py` runs, it should drop plants and fish, or count from the catalog instead.

## Moving to the iPhone app

The same data works in the app with no change of shape:

1. Ship `catalog` and the free bundles inside the app so every free course works offline.
2. Check for a newer `edition` of the catalog when online, and fetch only the bundles whose hash changed.
3. Download a paid bundle after purchase, verify it against the hash in the catalog and keep it in app storage.
4. Key progress and spaced review on the stable ids.
5. Bump `schema` for any breaking change. An app that meets a newer schema than it knows keeps its current data.

For the app it would be tidier to emit plain JSON beside the `.js` files. That is a small addition to `build_catalog.py`, not done yet.

## Where this pipeline should end up

`course.js` and `regions.js` are generated in the private bird-data repo by `export_site_course.py` and `build_site_map.py`, and this change doesn't touch them. This folder should move to bird-data beside those scripts once that repo can be opened in a task. At that point `export_site_course.py` can stop writing the old plants and fish courses, which the site no longer shows.

## Known gaps

- 30 exercises mention a practice drawing that isn't on the site yet.
- The PDF's Notes on Accuracy and Who's Who sections aren't imported.
- 25 claims are flagged as possibly wrong in each course's `review.fact_flags`. They are word for word from the PDF and were not corrected.
- The walks were imported as written and not line-edited.
- The course text uses US spelling and the rest of the site uses British spelling.

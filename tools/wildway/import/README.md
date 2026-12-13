# Importing Wildway-Complete.pdf

These scripts were run once, in this order, to turn the PDF into `../source/<id>.json`. They need PyMuPDF (`pip install pymupdf`). The PDF itself is not in the repo.

1. `extract.py` reads the PDF's bookmarks and pages into one JSON file of courses, units, lessons, claims and answers.
2. `fix_geo_keys.py` fills in geology answers that sit on a later page.
3. `freq.py` counts words and repeated phrases, which set the targets for the copy edit.
4. `prep_edit.py` splits each course into an editing file and turns the instructions the PDF repeated in most units into flags.
5. The copy edit followed `EDIT_BRIEF.md`. `check_edits.py` checks an edited file against its original: claims unchanged, no dashes, no banned words.
6. `apply_edits.py` merges the edits back. `extras.py` adds the walks, intros and source lists.
7. `make_source.py` writes `../source/<id>.json`, then `fix_figures.py` removes captions for drawings the site doesn't have and marks the exercises that relied on one.

After that, `../source/` is edited directly and these scripts are not needed for day-to-day changes.

# Wildway app layer: cards, decks, place and garden

This note explains the data and logic behind the Review, Near me and Garden tabs. The website demo runs all of it. The iPhone app should be able to take the same files and the same rules and get the same answers.

Everything here is built by `tools/wildway/build_app_data.py`, after `build_catalog.py`:

```
python3 -I tools/wildway/build_catalog.py
python3 -I tools/wildway/build_app_data.py
python3 -I tools/wildway/validate.py
node tools/wildway/test/srs.js
node tools/wildway/test/play.js
node tools/wildway/test/sweep.js
```

The three node scripts need no packages. They load the built files into a small stand-in for the browser, click through the demo and fail on any error, any `undefined` or `NaN` on screen, or any request to another site. `sweep.js` opens every lesson in every course, every local example, every plant page and 40 garden answer sets.

## What was borrowed from Wayword

The Wayword repo was read, never changed. Two ideas came from it.

1. Cards are content and decks are lists of card ids. A card's review schedule is stored once, by card id, so a card that sits in three decks is reviewed once and its progress counts in all three. Wayword does the same with its word cards.
2. The scheduler is a port of Wayword's `SRS/Scheduler.swift`. A new card answered Again comes back in 1 minute, Hard in 5 minutes, Good in 1 day and Easy in 2 days. After that, Good multiplies the gap by 1.8 and Easy by 2.5, both scaled by a strength bonus that grows as you get the card right. Hard cuts the gap to 15 percent, Again resets it to 1 minute, and no gap goes past a year. `test/srs.js` checks these numbers.

A card counts as learned once its gap reaches 21 days. That threshold is a choice, not something from Wayword.

## Cards, decks and sets

| Card id | What it is |
| --- | --- |
| `lesson:<course>/<unit>/<n>` | A lesson's check question and its answer |
| `quiz:<bird lesson id>/<n>` | One question from a bird lesson |
| `taxon:<genus>-<species>` | A species: a garden plant, or one of four birds for now |

A set is a ready-made group of cards you can add in one tap: a unit (`set:unit:plants/C03`), a whole course (`set:course:fungi`), a garden region's plants (`set:garden:mid-atlantic`), one layer of them, its keystone plants, or your own garden plan (`set:plan`). Adding a set copies its card ids into the deck you pick or into a new deck named after the set. Single cards are added from a plant page the same way.

Every finished lesson drops its card into an automatic deck called From lessons, so review works without setting anything up.

`wildway/data/sets.json` lists every set with its cards in full. In the demo, lesson unit and course sets are worked out from the catalog to keep `app-data.js` small.

## Place

The courses are written to work anywhere, so place is a layer on top, not part of a course. Content says where it applies with a list of place keys, and a person's place is a list of keys too. Content shows when any of its keys is among the person's.

| Key | Meaning |
| --- | --- |
| `world` | Anywhere |
| `country:US` | ISO 3166-1 country |
| `region:mid-atlantic` | One of the ten display regions on the map |
| `sub:US-DC` | ISO 3166-2 state or province |
| `eco:us-l3-64` | EPA Level III ecoregion (North America). `eco:resolve-<n>` is reserved for RESOLVE ecoregions elsewhere. |

Ecoregions matter because two people in the same state can live on different ground. An oak walk on the Piedmont isn't much use on the Coastal Plain. Only the six Mid-Atlantic ecoregions are listed so far, in `place/places.json`.

### Local items

`local/<region>.example.json` holds local lessons, walks, events, groups and listings. Each item says where it applies, which units, courses or themes it extends, and who wrote it. Walks and events carry a repeating rule ("second Saturday, 8 AM") so the next date is always worked out, never stale. Walks carry distance, terrain, seating, restrooms and pace, because those decide whether someone can go.

Every item in the file is made up and marked `example: true`. The validator refuses an example with a web address, email, phone number or street address, so nothing real can slip in by accident. The four landscaper and nursery listings each carry a made-up first-visit offer to show where a discount would sit.

After a lesson, the demo shows what fits it nearby: the best local lesson (a unit match counts 3, a course match 2, a shared theme 1), the next walk or event in the next 60 days, and for plant, invertebrate and ecology lessons a plant from the region's list that is in bloom this month. Where nothing local exists, it falls back to the course's own field mission.

`design/concepts.json` gives every unit a short concept and themes from a list of 20, which is how a local item can say it extends "decomposition" without naming a course.

## Garden

The question flow is in `garden/flow.json`: space, size, sun, soil moisture, goals (songbirds, seed eaters, hummingbirds, butterflies and moths, monarchs, native bees) and limits (deer, little upkeep, renting). The rules that turn answers into a plan live in the same file, so they can change without touching code.

1. Space and size set how many trees, shrubs, perennials, grasses and sedges, ferns and vines to pick. Containers and window boxes only take plants up to 4 ft. Renting means no trees and at most one shrub. Little upkeep means about 30 percent fewer perennials.
2. Plants that don't suit the sun or moisture are dropped. Plants with no sun or moisture data are skipped and the plan says how many.
3. Each plant scores 2 for every goal it serves and 3 if it is a keystone plant. With deer as a limit, Rutgers ratings add or take away points.
4. Monarchs need a milkweed and hummingbirds need a hummingbird plant. If none fits, the plan says so in plain words.
5. Up to three more plants fill months from March to October with nothing in bloom.
6. The plan adds the care practices that serve the chosen goals, each with its cited claims and links to the lessons that teach the idea.

A region with no plant list gets the general practices and a note that a native plant society or extension office can name the plants.

### Mid-Atlantic pilot data

`garden/plants/mid-atlantic.json` has 61 native plants for the area around Washington DC. Every field names its sources: the Lady Bird Johnson Wildflower Center for native range, sun, moisture, height and bloom; the National Wildlife Federation for keystone status; Rutgers for deer; Xerces Society guides for monarch plants; and the US Fish and Wildlife Service Chesapeake guide as a second check on native status. `garden/guidance/mid-atlantic.json` has 12 practices and their claims, with 26 sources.

Things to know about this data:

- Native status comes from Lady Bird Johnson range text checked against DC, Maryland, Virginia and Delaware. Purple coneflower was left out because its native range doesn't reach the area. Two other plants were dropped for thin wildlife evidence.
- Clustered mountainmint and Appalachian sedge have no sun or moisture data in the source, so the plan skips them.
- The DC hardiness zone (7b to 8a) wasn't read from the USDA lookup itself.
- The chickadee figure is worded as "at least 70 percent of the plant biomass", following the University of Delaware and Smithsonian summaries. The PNAS paper itself wasn't read.
- `unverified` in the guidance file lists every other gap found while gathering sources.

## Plain JSON for the iPhone app

`wildway/data/` holds the same content as plain JSON, with a `manifest.json` that lists every file with its size and SHA-256:

| File | What it holds |
| --- | --- |
| `catalog.json` | Every course outline |
| `packs/<id>.json` | One course's Course Pack, unchanged, birds included |
| `concepts.json` | Unit concepts and themes |
| `places.json` | Place keys, regions, states and ecoregions |
| `local.json` | Local examples |
| `sets.json` | Every ready-made set and its cards |
| `garden/flow.json` | Garden questions and rules |
| `garden/<region>.json` | A region's plants and practices |

The app can ship these, check the manifest for changes when online and fetch only files whose hash changed. The validator checks every hash.

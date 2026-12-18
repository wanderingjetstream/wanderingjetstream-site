// Plays through the Wildway demo in node. Run from the repo root: node tools/wildway/test/play.js
const H = require('./harness.js');
const ok = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok  ', m); };

// setup
H.click('ob-next'); H.click('interest', { id: 'plants' }); H.click('interest', { id: 'fungi' }); H.click('interest', { id: 'birds' }); H.click('ob-next');
H.click('level', { i: 0 }); H.click('ob-next'); H.click('ob-next'); H.click('map-pick', { id: 'mid-atlantic' }); H.click('ob-next');
H.click('ob-start', { id: 'plants' });
ok(/Lessons/.test(H.html), 'plants unit opens');
H.click('clesson', { c: 'plants', u: 'C01', i: 0 });
for (let i = 0; i < 12 && (H.find('c-next') || H.find('c-ans', { i: 0 })); i++) { if (H.find('c-ans', { i: 0 })) H.click('c-ans', { i: 0 }); else H.click('c-next'); }
ok(/Lesson complete/.test(H.html), 'lesson completes');
ok(/Near you/.test(H.html), 'Near you shows after a lesson');
let S = H.state();
ok(S.decks[0].cards.includes('lesson:plants/C01/1'), 'lesson card lands in From lessons');
// review
H.tab('review');
ok(/1 due/.test(H.html), 'one card due');
H.click('flip'); ok(/data-act="rate"/.test(H.html) && /1 day/.test(H.html), 'rating buttons show next gaps');
H.click('rate', { i: 2 }); S = H.state();
ok(S.sched['lesson:plants/C01/1'] && S.sched['lesson:plants/C01/1'].iv === 1440, 'Good on a new card gives one day');
ok(/Nothing due/.test(H.html), 'nothing due after rating');
// an ecology lesson written to STYLE.md: objectives, steps named on the buttons, a check with feedback
H.tab('learn'); H.click('cunit', { c: 'ecology', u: 'C01' }, { soft: true }) || (H.click('cunit-nav', { c: 'ecology', u: 'C01' }, { soft: true }));
if (!H.find('clesson', { c: 'ecology', u: 'C01', i: 0 })) { H.boot(Object.assign({}, H.state(), { tab: 'learn', route: [{ k: 'cunit', c: 'ecology', u: 'C01' }] })); }
ok(/Unit focus/.test(H.html) && /Sampling design and boundaries/.test(H.html), 'ecology unit shows its focus statement and concept title');
H.click('clesson', { c: 'ecology', u: 'C01', i: 0 });
ok(/Learning objectives/.test(H.html) && /APES SP4/.test(H.html) && /<dt>quadrat<\/dt>/.test(H.html), 'concept step shows objectives, codes and terms');
ok(/Next: Evidence/.test(H.html) && !/>Continue</.test(H.html), 'button names the next step');
let guard = 0; while (!H.find('c-ans', { i: 0 }) && guard++ < 6) H.click('c-next');
ok(/Check your understanding/.test(H.html) && !H.find('c-next'), 'check waits for an answer');
H.click('c-ans', { i: 1 });
ok(/Your answer, and not correct/.test(H.html) && /class="why"/.test(H.html) && H.find('c-next'), 'wrong answer gets feedback on every option');
guard = 0; while (H.find('c-next') && guard++ < 6) H.click('c-next');
ok(/Lesson complete/.test(H.html), 'ecology lesson completes');
ok(!/>Start</.test(H.html), 'no bare Start label');
// add a unit set to a new deck, then the whole fungi course to From lessons
H.tab('learn'); H.click('cunit', { c: 'plants', u: 'C02' }, { soft: true }) || H.click('cunit-nav', { c: 'plants', u: 'C02' });
H.click('pick', { id: 'set:unit:plants/C02' }); H.click('pick-new', { id: 'set:unit:plants/C02' });
S = H.state(); ok(S.decks.length === 2 && S.decks[1].cards.length === 6, 'unit set makes a deck of 6');
H.click('pick', { id: 'set:unit:plants/C02' }); H.click('pick-deck', { d: 'from-lessons', id: 'set:unit:plants/C02' });
S = H.state(); ok(S.decks[0].cards.filter(c => c.startsWith('lesson:plants/C02/')).length === 6, 'same cards can sit in a second deck');
H.tab('review'); H.click('rv', { v: 'decks' });
H.click('pick', { id: 'set:course:fungi' }); H.click('pick-new', { id: 'set:course:fungi' });
S = H.state(); ok(S.decks[2].cards.length === 126, 'whole fungi course is 126 cards');
// review everything once through, mixing ratings
H.click('rv', { v: 'due' });
let n = 0;
while (H.find('flip') && n < 400) { H.click('flip'); H.click('rate', { i: [3, 2, 3, 1, 0][n % 5] }); n++; }
ok(n >= 130, 'reviewed ' + n + ' cards with no errors');
// field guide and garden data
H.click('rv', { v: 'guide' }); H.click('gf', { v: 'plants' });
ok(/Quercus alba/.test(H.html), 'plants show in the Field Guide');
H.click('taxon', { id: 'taxon:quercus-alba' });
ok(/Keystone/.test(H.html) && /Source:/.test(H.html), 'plant page shows keystone and sources');
H.click('seen', { id: 'taxon:quercus-alba' }); H.click('pick', { id: 'taxon:quercus-alba' }); H.click('pick-deck', { d: 'from-lessons', id: 'taxon:quercus-alba' });
S = H.state(); ok(S.seen['taxon:quercus-alba'] && S.decks[0].cards.includes('taxon:quercus-alba'), 'seen flag and single add');
// Near me
H.tab('near');
ok(/Example/.test(H.html) && /Walks and events/.test(H.html) && /Store/.test(H.html), 'Near me lists examples for the region');
ok(!/Winter identification of white and red oaks/.test(H.html), 'ecoregion-only lesson hidden before a landscape is picked');
H.click('p-edit'); H.click('p-sub', { id: 'sub:US-DC' }); H.click('p-eco', { id: 'eco:us-l3-64' }); H.click('p-done');
ok(/Winter identification of white and red oaks/.test(H.html), 'Piedmont shows the oak lesson');
H.click('local', { id: 'local:mid-atlantic/creek-morning-walk' });
ok(/Restrooms/.test(H.html) && /made up/.test(H.html), 'walk page shows access facts and the example note');
// Garden
H.tab('garden');
H.click('g-ans', { q: 'space', id: 'yard' }); H.click('g-ans', { q: 'size', id: 'medium' });
H.click('g-ans', { q: 'sun', id: 'full' }); H.click('g-ans', { q: 'sun', id: 'part' }); H.click('g-next');
H.click('g-ans', { q: 'moisture', id: 'average' }); H.click('g-next');
['songbirds', 'monarchs', 'hummingbirds', 'bees'].forEach(g => H.click('g-ans', { q: 'goals', id: g })); H.click('g-next');
H.click('g-ans', { q: 'limits', id: 'deer' }); H.click('g-next');
ok(/plants for/.test(H.html) && /Milkweed/i.test(H.html), 'plan lists plants and a milkweed for monarchs');
ok(/In bloom, month by month/.test(H.html) && /Care practices/.test(H.html), 'plan has bloom calendar and practices');
H.click('pick', { id: 'set:plan' }); H.click('pick-new', { id: 'set:plan' });
S = H.state(); ok(S.decks[S.decks.length - 1].name === 'My garden plan' && S.decks[S.decks.length - 1].cards.length > 10, 'plan becomes a deck');
// a region with no data
H.click('g-restart'); H.tab('near'); H.click('p-edit'); H.click('p-region', { id: 'rockies' }); H.click('p-done');
ok(/Nothing local is listed/.test(H.html), 'Near me falls back where nothing is listed');
H.tab('garden'); ok(/no plant list for your area yet/i.test(H.html), 'Garden falls back where there is no plant list');
// You tab and old saves
H.tab('you'); ok(/Reset this demo/.test(H.html), 'You tab renders');
H.tab('learn'); H.click('view', { v: 'map' }); ok(/90 of 125 species in the bird course are regular here/.test(H.html), 'region card counts the bird course species regular there');
// a bird lesson from the birds Course Pack: stops, a contrast step, a sourced card
H.tab('learn'); H.boot(Object.assign({}, H.state(), { region: 'mid-atlantic', psub: '', peco: '', tab: 'learn', route: [{ k: 'cunit', c: 'birds', u: 'U01' }] }));
ok(/class="kind">[^<]+<\/p>/.test(H.html) && H.find('clesson', { c: 'birds', u: 'U01', i: 0 }), 'birds unit opens with its stops');
H.click('clesson', { c: 'birds', u: 'U01', i: 0 });
let sawContrast = false, sawSound = false; guard = 0;
while ((H.find('c-next') || H.find('c-ans', { i: 0 })) && guard++ < 14) { if (/Contrast · Lesson/.test(H.html)) sawContrast = true; if (/This page has no audio/.test(H.html) && /Recording by/.test(H.html) && /creativecommons\.org\/publicdomain\/zero\/1\.0\/" rel="noopener noreferrer">Licence/.test(H.html) && /Original recording/.test(H.html)) sawSound = true; if (H.find('c-ans', { i: 0 })) H.click('c-ans', { i: 0 }); else H.click('c-next'); }
ok(sawContrast, 'bird lesson shows its contrast step');
ok(sawSound, 'bird lesson credits each recording with its licence and original, and says the page has no audio');
ok(/Lesson complete/.test(H.html) && /Near you/.test(H.html), 'bird lesson completes with Near you');
S = H.state(); ok(S.decks[0].cards.includes('lesson:birds/U01/1'), 'bird lesson card added');
H.boot(Object.assign({}, H.state(), { cs: 0, route: [{ k: 'clesson', c: 'birds', u: 'U01', i: 4 }] }));
ok(/class="scene" src="img\/p59-800\.webp"/.test(H.html) && /Illustrative scene · AI illustration/.test(H.html), 'a bird lesson shows its painted scene');
// the Field Guide reads birds from the pack
H.tab('review'); H.click('rv', { v: 'guide' }); H.click('gf', { v: 'birds' });
ok(/Blue Jay/.test(H.html) && /Review these/.test(H.html), 'birds show in the Field Guide with Review these');
ok(/img\/p85-card\.webp/.test(H.html) && /img\/p85-chick\.webp/.test(H.html), 'Field Guide rows show the site\'s bird illustrations');
H.click('taxon', { id: 'taxon:blue-jay' });
ok(/Field marks/.test(H.html) && /Where and when/.test(H.html) && /Source:/.test(H.html), 'bird page shows marks, range and sources');
ok(/src="img\/p83-800\.webp" alt="Painted Blue Jay"/.test(H.html) && /AI illustration/.test(H.html), 'bird page shows the site\'s illustration');
H.click('seen', { id: 'taxon:blue-jay' }); S = H.state(); ok(S.seen['taxon:blue-jay'], 'a bird can be marked as seen');
console.log('requests', H.requests.length, 'problems', H.bad.length); H.bad.slice(0, 10).forEach(b => console.log(b));
if (H.bad.length) process.exitCode = 1;

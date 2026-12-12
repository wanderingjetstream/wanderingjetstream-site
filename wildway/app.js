/* Wildway walkthrough — a clickable mock of the iPhone app's five tabs.
   Everything runs in this page. Progress is kept in this browser only (localStorage) and can be reset from You.
   No network requests, no analytics. */
(function () {
  'use strict';
  var KEY = 'wildway-demo-v3';
  var img = function (n) { return 'img/p' + (n < 10 ? '0' : '') + n + '-800.webp'; };
  var thumb = function (n) { return 'img/p' + (n < 10 ? '0' : '') + n + '-400.webp'; };

  /* ---------- content ---------- */
  var SUBJECTS = [
    { id: 'birds', name: 'Birds', plate: 74, live: true },
    { id: 'plants', name: 'Plants', plate: 76, live: true },
    { id: 'fish', name: 'Fish', plate: 73, live: true },
    { id: 'fungi', name: 'Fungi', plate: 75, safety: true,
      intro: 'Most of a fungus lives out of sight, as a web of fine threads called mycelium inside wood or soil. The mushrooms and shelves you see are its fruiting bodies.',
      mission: { title: 'A closer look at a log', time: 10, where: 'A wooded path', steps: ['Find fallen wood you can see from the path.', 'Compare two shapes growing on it, without touching them.', 'Note where each one meets the wood.'], alt: 'Use the fungi plate above and do the same from home.', prompt: 'What could someone else find from your description?' } },
    { id: 'insects', name: 'Insects', plate: 77,
      intro: 'Insects have six legs and three body parts: head, thorax and abdomen. Spiders have eight legs, so they are not insects.',
      mission: { title: 'Watch a flower visitor', time: 5, where: 'A garden, park bed or window box', steps: ['Pick one flower in sun.', 'Watch it for five minutes.', 'Note who lands, for how long, and which part of the flower they visit.'], alt: 'A potted plant by an open window works too.', prompt: 'Which visitor stayed longest?' } },
    { id: 'mammals', name: 'Mammals', plate: 62,
      intro: 'Many mammals are most active at dawn, dusk or night, so their tracks, trails and chew marks are often easier to find than the animals themselves.',
      mission: { title: 'Look for tracks and traces', time: 10, where: 'Mud, snow, sand or a dusty path', steps: ['Walk slowly along an edge: path, fence or water.', 'Look down for prints, and at plants for nibbled tips.', 'Sketch one sign. Leave it as you found it.'], alt: 'From a window, look for worn paths across a lawn or along a fence.', prompt: 'What made the sign you found, as far as you can tell?' } },
    { id: 'herps', name: 'Reptiles & amphibians', plate: 64,
      intro: 'Frogs and salamanders are amphibians, with thin, moist skin. Snakes, lizards and turtles are reptiles, with dry, scaly skin.',
      mission: { title: 'Compare shelter sites', time: 10, where: 'A park edge or garden', steps: ['Find a sunny rock and a shady patch of leaf litter.', 'Feel the air above each with your hand. Look only: never lift, handle or wade.', 'Note which would warm up first in the morning.'], alt: 'Compare the sunny and shady side of a wall or balcony.', prompt: 'Which spot would you choose to warm up, and which to stay damp?' } },
    { id: 'marine', name: 'Marine life', plate: 67,
      intro: 'Tide pools are rock basins that keep seawater when the tide goes out. Animals in them cope with changing temperature and saltiness until the sea returns.',
      mission: { title: 'Read a tide pool', time: 20, where: 'A rocky shore at low tide, from above the tide line', steps: ['Check the tide times first. Never turn your back on the waves.', 'Stay on dry rock above the water and look down into one pool.', 'Count the different shapes you can see without touching.'], alt: 'Use the marine plate above: count the shapes from home.', prompt: 'Which shape moved, and which stayed put?' } },
    { id: 'geology', name: 'Geology', plate: 66,
      intro: 'Many rocks form in layers. In undisturbed layers, the ones lower down are generally older than the ones above.',
      mission: { title: 'Read the exposed layers', time: 10, where: 'A road cut seen from the sidewalk, or a stone wall', steps: ['Stand somewhere safe, back from traffic or edges.', 'Count the bands you can see.', 'Note which is thickest and which is a different colour.'], alt: 'Building stone and countertops often show layers too.', prompt: 'Which layer would you guess is oldest?' } },
    { id: 'ecology', name: 'Ecology', plate: 65,
      intro: 'A microhabitat is a small patch with its own conditions. The shady side of a wall can be cooler and damper than the sunny side a step away.',
      mission: { title: 'Compare two microhabitats', time: 10, where: 'Any wall, tree or fence with a sunny and a shady side', steps: ['Stand on the sunny side, then the shady side.', 'Compare warmth, dampness and what is growing.', 'Write one difference you could test again next week.'], alt: 'Two windowsills, one sunny and one shady, work too.', prompt: 'What grew on one side and not the other?' } }
  ];
  var BIRD_MISSION = { title: 'Listen in layers', time: 10, where: 'A woodland edge, courtyard or park', steps: ['Settle at a comfortable distance from trees or shrubs.', 'Listen for one repeating phrase, then a different call.', 'Count phrases silently. Let sounds you are unsure of stay unnamed.'], alt: 'Open a window for ten minutes and do the same.', prompt: 'How did the sound change when you listened a second time?' };
  var SPECIES = [
    { id: 'blja', name: 'Blue Jay', sci: 'Cyanocitta cristata', pic: { n: 83 }, marks: ['Crest', 'Black necklace', 'Barred blue wings', 'White wing patches'], look: 'Northern Cardinal. It also has a crest, but it is red, with a thick orange-red bill and no necklace.' },
    { id: 'noca', name: 'Northern Cardinal', sci: 'Cardinalis cardinalis', pic: { n: 85, crop: 'card' }, marks: ['Crest', 'Thick orange-red bill', 'Black face (male)'], look: 'Summer Tanager. Males are also red, but they have no crest and no black face.' },
    { id: 'bcch', name: 'Black-capped Chickadee', sci: 'Poecile atricapillus', pic: { n: 85, crop: 'chick' }, marks: ['Black cap and bib', 'White cheeks', 'Grey back'], look: 'Carolina Chickadee. The two are very similar, but a Black-capped shows brighter white edges on its wing feathers.' },
    { id: 'lbdo', name: 'Long-billed Dowitcher', sci: 'Limnodromus scolopaceus', pic: { n: 86 }, marks: ['Long straight bill', 'Rusty underparts in breeding plumage', 'White wedge up the back in flight'], look: 'Short-billed Dowitcher. The two look nearly identical, and the call is the surest way to tell them apart.' }
  ];
  var RG = window.WILDWAY_REGIONS || { regions: [], totals: {} };
  function reg(id) { return RG.regions.filter(function (r) { return r.id === id; })[0]; }
  var C = window.WILDWAY_COURSE || { birds: [], plants: [], fish: [], play: {} };
  ['plants', 'fish'].forEach(function (k) { (C[k] || []).forEach(function (u) { u.stops.forEach(function (st) { st.lessons.forEach(function (l) { l.id = k + ':' + l.id; }); }); }); });
  var KIND = { arrive: 'Arrive', listen: 'Listen', look: 'Look', discover: 'Think first', rule: 'How it works', story: 'How we know', pin: 'Your turn' };
  var RANKS = [['Backyard Listener', [1]], ['Field Listener', [2, 3]], ['Hawk Watcher', [4]], ['Song Student', [5]], ['Nest Finder', [6]], ['Migration Tracker', [7]], ['Shore Naturalist', [8]], ['Field Naturalist', [9, 10]]];
  var START = [1, 1, 5, 7];
  var START_WHY = ['The course starts in the backyard, with listening.', 'Start in the backyard, or skip ahead whenever you like.', 'You can skip the basics. Song School is where the course turns from naming birds to how they work.', 'Every unit is open and every fact shows its source. Migration is a good place to judge the depth.'];
  var ART = { 'L-1B-2': 59, 'L-1C-1': 59, 'L-5B-1': 74, 'L-7B-2': 58, 'L-10B-2': 57 };
  var BANNER = { birds: 59, plants: 56, fish: 58 };
  var WALK = { title: 'The bird walk', time: '45–90 minutes', where: 'Any park, street or shoreline path', items: [
    ['Hear one bird make two different sounds.', 'From an open window.', 1],
    ['Find one bird on a trunk and one in the canopy.', 'From a window: one bird low, one high.', 2],
    ['Watch a bird feed at water. Does it dabble, dive or stab?', 'Watch any bird feed, and name how.', 3],
    ['Compare two wing shapes overhead.', 'Sky from a window or bench counts.', 4],
    ['Pick one song. Count how many times it repeats in a minute.', 'Same, from a doorway.', 5],
    ['Spot a nest, or a bird carrying material. Keep your distance.', 'A ledge, gutter or hedge you can see from home.', 6],
    ['Name one bird here that leaves for part of the year.', 'Use the Field Guide\'s range notes.', 7],
    ['Watch a flock turn, or birds share a perch.', 'Pigeons and sparrows count.', 9]] };

  /* ---------- state ---------- */
  var S;
  function fresh() {
    return { onboard: 0, tab: 'learn', route: [], view: 'map', subject: 'birds', interests: ['birds'], level: 0, minutes: 10, home: false, region: '', mapSel: '',
      done: {}, pts: 0, unlocked: false, li: 0, lq: 0, lans: {}, walk: {}, walkDone: false, mission: 'none', journal: [], seen: {}, met: {}, review: 0, flipped: false, guide: 'Ruby-throated Hummingbird' };
  }
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s === 'object') return Object.assign(fresh(), s); } catch (e) {} return fresh(); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  S = load();

  /* ---------- helpers ---------- */
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pic(p, alt) {
    if (p.crop) return '<span class="crop"><img src="img/p85-' + p.crop + '.webp" alt="' + esc(alt) + '"></span>';
    return '<img src="' + img(p.n) + '" alt="' + esc(alt) + '" style="border-radius:12px;width:100%">';
  }
  function subj(id) { return SUBJECTS.filter(function (s) { return s.id === id; })[0]; }
  function sp(id) { return SPECIES.filter(function (s) { return s.id === id; })[0]; }
  function top() { return S.route[S.route.length - 1]; }
  function go(r) { S.route.push(r); }
  function back() { S.route.pop(); }
  function backBtn(label) { return '<button class="back" data-act="back">‹ ' + (label || 'Back') + '</button>'; }
  function mins(t) { return t + ' min'; }
  function state(id) { return S.seen[id] ? 'Seen in the wild' : (id === 'blja' && S.learnedJay) ? 'Learned' : S.met[id] ? 'Met' : 'Not met'; }
  function units(sid) { return C[sid] || []; }
  function lessonsOf(u) { var a = []; u.stops.forEach(function (s) { s.lessons.forEach(function (l) { a.push(l); }); }); return a; }
  function playable(u) { return lessonsOf(u).filter(function (l) { return C.play[l.id]; }); }
  function unitDone(u) { var p = playable(u); return p.length > 0 && p.every(function (l) { return S.done[l.id]; }); }
  function doneCount(u) { return lessonsOf(u).filter(function (l) { return S.done[l.id]; }).length; }
  function rank() { var r = null; RANKS.forEach(function (k) { if (k[1].every(function (n) { var u = units('birds')[n - 1]; return u && unitDone(u); })) r = k[0]; }); return r; }
  function levelOf(n) { return n <= 2 ? 1 : 2; }
  function ptsStrip() { var r = rank(); return '<div class="pts"><span><b>' + S.pts + '</b> field points</span><span>' + (r ? '★ ' + r : 'No rank yet') + '</span></div>'; }
  function dueCards() { var a = []; Object.keys(C.play).forEach(function (id) { if (S.done[id]) C.play[id].qs.forEach(function (q) { a.push({ q: q.p, a: q.o[q.a], l: C.play[id].t }); }); }); return a; }

  function mapHtml(sel) {
    var r = reg(sel), t = '';
    if (r) {
      var b = r.box, k = Math.max(1, Math.min(2.6, 0.62 * Math.min(RG.w / (b[2] - b[0]), RG.h / (b[3] - b[1])))),
        cx = Math.min(RG.w - RG.w / (2 * k), Math.max(RG.w / (2 * k), (b[0] + b[2]) / 2)),
        cy = Math.min(RG.h - RG.h / (2 * k), Math.max(RG.h / (2 * k), (b[1] + b[3]) / 2));
      t = ' style="transform:scale(' + k.toFixed(2) + ') translate(' + ((RG.w / 2 - cx) / RG.w * 100).toFixed(1) + '%,' + ((RG.h / 2 - cy) / RG.h * 100).toFixed(1) + '%)"';
    }
    var h = '<div class="map"><div class="in"' + t + '><img src="img/map-na-800.webp" alt="Painted map of North America. Regions with courses are in colour; the rest is grey."><svg viewBox="0 0 ' + RG.w + ' ' + RG.h + '" data-act="map-miss">';
    RG.regions.forEach(function (x) { h += '<path class="rg' + (x.id === sel ? ' on' : '') + '" d="' + x.d + '" data-act="map-pick" data-id="' + x.id + '" role="button" tabindex="0" aria-label="' + esc(x.name) + '" aria-pressed="' + (x.id === sel) + '"><title>' + esc(x.name) + '</title></path>'; });
    return h + '</svg></div>' + (r ? '<button class="map-out" data-act="map-clear">Whole map</button>' : '') + '</div>';
  }
  function regionCard(r) {
    var h = '<div class="card region"><img src="' + r.cover + '-800.webp" alt="Painted landscape of the ' + esc(r.name) + '"><div class="pad2"><div class="p-h" style="margin:0">' + esc(r.name) + '</div><p class="p-sm">' + esc(r.about) + '</p>';
    [['birds', 'bird'], ['plants', 'plant'], ['fish', 'fish']].forEach(function (j) {
      var n = r.n[j[0]], t = RG.totals[j[0]];
      if (n) h += '<button class="card row" data-act="subject" data-id="' + j[0] + '"><img src="' + thumb(subj(j[0]).plate) + '" alt=""><div><b>' + subj(j[0]).name + '</b><span>' + (n === t ? 'All ' + t : n + ' of ' + t) + ' places in the ' + j[1] + ' course have their species here</span></div></button>';
    });
    h += S.region === r.id ? '<p class="p-sm"><b>This is your region.</b> Right Now shows what is around here this month.</p>' : '<button class="btn ghost" data-act="my-region" data-id="' + r.id + '">Make this my region</button>';
    return h + '</div></div>';
  }

  /* ---------- screens ---------- */
  var V = {};
  V.onboard = function () {
    var n = S.onboard, h = '<div class="pad"><div class="progress"><i style="width:' + (n * 20) + '%"></i></div>';
    if (n === 1) {
      h += '<div class="p-h">What do you want to learn?</div><p class="p-sm">Pick any. Previews give you a taste and one field mission.</p><div class="grid2">';
      SUBJECTS.forEach(function (s) {
        var on = S.interests.indexOf(s.id) > -1;
        h += '<button class="sub-tile" data-act="interest" data-id="' + s.id + '" aria-pressed="' + on + '" style="' + (on ? 'outline:3px solid var(--forest)' : '') + '"><img src="' + thumb(s.plate) + '" alt=""><span>' + s.name + (s.live ? '' : ' <i class="tag">Preview</i>') + '</span></button>';
      });
      h += '</div><button class="btn" data-act="ob-next">Continue</button><button class="btn ghost" data-act="ob-skip">Skip setup</button>';
    } else if (n === 2) {
      h += '<div class="p-h">How much do you know already?</div>';
      ['Complete beginner', 'Casual nature enthusiast', 'Experienced naturalist', 'Professional or educator'].forEach(function (l, i) {
        h += '<button class="choice" data-act="level" data-i="' + i + '" aria-pressed="' + (S.level === i) + '">' + l + '</button>';
      });
      h += '<button class="btn" data-act="ob-next">Continue</button>';
    } else if (n === 3) {
      h += '<div class="p-h">Time and access</div><p class="p-sm">How long is a good session?</p>';
      [5, 10, 20].forEach(function (m) { h += '<button class="choice" data-act="minutes" data-m="' + m + '" aria-pressed="' + (S.minutes === m) + '">' + m + ' minutes</button>'; });
      h += '<label class="switch">I\'ll mostly do missions from home or seated<input type="checkbox" data-act="home"' + (S.home ? ' checked' : '') + '></label><button class="btn" data-act="ob-next">Continue</button>';
    } else if (n === 4) {
      var rr = reg(S.region);
      h += '<div class="p-h">Where are you, roughly?</div><p class="p-sm">Tap your region on the map. You choose it yourself, and Wildway never reads your location.</p>' + mapHtml(S.region);
      h += '<p class="p-sm">' + (rr ? '<b>' + esc(rr.name) + '.</b> Right Now will show what is around there each month.' : 'Coloured regions have courses. Somewhere else? Skip this, and every course still works.') + '</p>';
      h += '<button class="btn" data-act="ob-next">' + (rr ? 'Continue' : 'Skip for now') + '</button>';
    } else {
      var su = units('birds')[START[S.level] - 1];
      h += '<div class="p-h">Your course</div><p class="p-sm">The bird course has ten units. It starts in the backyard and ends with conservation, and you can take it in any order.</p><div class="card">';
      units('birds').forEach(function (u) { h += '<div class="list-row' + (u.n === su.n ? ' pick' : '') + '"><span>' + u.n + '. ' + esc(u.t) + '</span>' + (u.n === su.n ? '<b class="tag live">Start</b>' : '') + '</div>'; });
      h += '</div><p><b>Suggested start: Unit ' + su.n + ', ' + esc(su.t) + '.</b> ' + START_WHY[S.level] + '</p><button class="btn" data-act="ob-start">Open Unit ' + su.n + '</button><button class="btn ghost" data-act="ob-done">See the whole course</button>';
    }
    return h + '</div>';
  };
  V.welcome = function () {
    return '<div class="pad"><div class="full"><img src="' + img(78) + '" alt="A painted trail toward a mountain valley"></div><div class="p-h">Wildway</div><p>Learn what lives around you, then go outside and find it.</p><button class="btn" data-act="ob-next">Get started</button><p class="p-sm" style="text-align:center">Free. No account. Works offline.</p></div>';
  };

  V.learn = function () {
    var s = subj(S.subject), us = units(s.id), start = START[S.level], h = '<div class="pad"><div class="seg" style="grid-template-columns:1fr 1fr 1fr" role="group" aria-label="Learn view"><button data-act="view" data-v="map" aria-pressed="' + (S.view === 'map') + '">Map</button><button data-act="view" data-v="now" aria-pressed="' + (S.view === 'now') + '">Right Now</button><button data-act="view" data-v="trail" aria-pressed="' + (S.view === 'trail') + '">Trail</button></div>';
    if (S.view === 'map') {
      var sel = S.mapSel || S.region;
      h += '<div class="p-h" style="margin-top:0">Where to learn</div>' + mapHtml(sel);
      if (reg(sel)) h += regionCard(reg(sel));
      else h += '<p>Tap a region to see what you can learn there. The coloured regions have courses. The grey ones don\'t have any yet.</p><p class="p-sm">Every course also works from anywhere, and each field mission has a version you can do at home.</p>';
      return h + '</div>';
    }
    if (S.view === 'now') {
      var su = units('birds')[start - 1];
      h += '<div class="p-h">Right now</div><div class="p-h2" style="margin-top:0">' + (S.pts ? 'Pick up your course' : 'Start here') + '</div>';
      h += '<button class="card row" data-act="unit" data-s="birds" data-n="' + start + '"><span class="mark">' + start + '</span><div><b>' + esc(su.t) + '</b><span>Birds · Unit ' + start + ' of 10 · ' + START_WHY[S.level] + '</span></div></button>';
      h += '<div class="p-h2">Out there now' + (reg(S.region) ? ' in the ' + esc(reg(S.region).name) : '') + '</div><button class="card row" data-act="lesson" data-id="L-1B-2"><img src="' + thumb(83) + '" alt=""><div><b>Red and blue</b><span>Garden hedge and lawn · Blue Jays are around all year in much of eastern North America.</span></div></button>';
      var due = dueCards().length;
      h += '<div class="p-h2">Today\'s review</div><button class="card row" data-act="tab" data-t="review"><img src="' + thumb(74) + '" alt=""><div><b>' + (due ? due + ' cards due' : 'Nothing due yet') + '</b><span>' + (due ? 'About two minutes' : 'Finish a lesson and it shows up here') + '</span></div></button>';
      if (S.mission === 'deferred') h += '<div class="p-h2">Finish what you started</div><button class="card row" data-act="open-mission" data-id="birds"><img src="' + thumb(59) + '" alt=""><div><b>' + BIRD_MISSION.title + '</b><span>Field mission · ' + mins(BIRD_MISSION.time) + '</span></div></button>';
      h += '<div class="p-h2">Any time</div><button class="card row" data-act="subject" data-id="plants"><img src="' + thumb(76) + '" alt=""><div><b>Looking at Plants</b><span>Plants · Unit 1 · works in any season</span></div></button>';
      return h + '</div>';
    }
    var nl = 0; us.forEach(function (u) { nl += lessonsOf(u).length; });
    h += '<div class="banner"><img src="' + img(BANNER[s.id]) + '" alt=""><div class="cap"><span class="p-sm">The whole course</span><b>' + esc(s.name) + '</b><span class="p-sm">' + us.length + ' units · ' + us.length * 3 + ' places · ' + nl + ' lessons</span></div></div>';
    if (s.id === 'birds') h += ptsStrip();
    h += '<button class="pillbtn" data-act="sheet">Change subject ▾</button>';
    var lv = 0;
    h += '<div class="trail">';
    us.forEach(function (u) {
      var L = levelOf(u.n), locked = L === 2 && !S.unlocked, d = doneCount(u), tot = lessonsOf(u).length, fin = unitDone(u);
      if (L !== lv) { lv = L; h += '<div class="lvl"><b>Level ' + L + ' · ' + (L === 1 ? 'Foundation' : 'Course') + '</b><span>' + (L === 1 ? 'Open to everyone' : locked ? 'Tap any unit to unlock it, free' : 'Unlocked') + '</span></div>'; }
      var isStart = s.id === 'birds' && u.n === start && !S.pts;
      h += '<button class="tstop unit' + (fin ? ' done' : '') + (locked ? ' later' : '') + '" data-act="unit" data-s="' + s.id + '" data-n="' + u.n + '"><span class="mark">' + (fin ? '✓' : locked ? '🔒' : u.n) + '</span><div>' + (isStart ? '<span class="tag live">Suggested start</span>' : '') + '<b>' + esc(u.t) + '</b><span class="p-sm">' + u.stops.map(function (x) { return esc(x.t); }).join(' · ') + '</span><span class="p-sm">' + d + ' of ' + tot + ' lessons' + (s.id === 'birds' && playable(u).length ? ' · ' + playable(u).length + ' playable here' : '') + '</span></div><span class="chev">›</span></button>';
    });
    h += '<div class="lvl"><b>Level 3 · Walk</b><span>The course ends outside</span></div>';
    h += '<button class="tstop unit' + (S.walkDone ? ' done' : '') + '" data-act="' + (s.id === 'birds' ? 'walk' : 'toast') + '" data-msg="Each course ends with its own walk. The demo plays the bird walk."><span class="mark">' + (S.walkDone && s.id === 'birds' ? '✓' : '★') + '</span><div><b>' + (s.id === 'birds' ? WALK.title : 'The ' + s.name.toLowerCase() + ' walk') + '</b><span class="p-sm">Self-guided · 45–90 minutes · at-home option for every step</span></div><span class="chev">›</span></button>';
    h += '</div><p class="p-sm">You can take the units in order or jump to whichever one interests you. Points only keep score.</p><div class="p-h2">All subjects</div>';
    SUBJECTS.forEach(function (x) {
      h += '<button class="card row" data-act="subject" data-id="' + x.id + '"><img src="' + thumb(x.plate) + '" alt=""><div><b>' + x.name + '</b><span>' + (x.live ? 'Live · ' + units(x.id).length + ' units' : 'Preview · one field mission') + '</span></div></button>';
    });
    return h + '</div>';
  };
  V.unit = function (r) {
    var u = units(r.s)[r.n - 1], s = subj(r.s), h = '<div class="pad">' + backBtn(s.name + ' course') + '<p class="p-sm" style="margin:6px 0 0">' + s.name + ' · Level ' + levelOf(u.n) + ' · Unit ' + u.n + ' of ' + units(r.s).length + '</p><div class="p-h">' + esc(u.t) + '</div>';
    if (r.s === 'birds') { var rk = RANKS.filter(function (k) { return k[1].indexOf(u.n) > -1; })[0]; if (rk) h += '<p class="p-sm" style="margin-top:0">Finish this unit' + (rk[1].length > 1 ? ' and Unit ' + rk[1].filter(function (n) { return n !== u.n; })[0] : '') + ' to earn <b>' + rk[0] + '</b>.</p>'; }
    if (r.s === 'birds') h += '<p class="note">' + (playable(u).length ? '▶ marks the lessons you can play in this web demo. The rest are in the app.' : 'This unit\'s lessons are in the app. Units 1, 5, 7 and 10 have lessons you can play here.') + '</p>';
    else h += '<p class="note">The ' + s.name.toLowerCase() + ' lessons are in the app. The web demo plays five bird lessons.</p>';
    u.stops.forEach(function (st, i) {
      h += '<div class="p-h2">' + (i + 1) + '. ' + esc(st.t) + '</div>';
      st.lessons.forEach(function (l) {
        var can = !!C.play[l.id], dn = S.done[l.id];
        h += '<button class="card row lesson" data-act="' + (can ? 'lesson' : 'toast') + '" data-id="' + l.id + '" data-msg="This lesson is in the app. The web demo plays five bird lessons. Look for the play button."><span class="mark' + (dn ? ' gold' : can ? '' : ' dim') + '">' + (dn ? '✓' : can ? '▶' : '·') + '</span><div><b>' + esc(l.t) + '</b><span>' + l.cards + ' cards · ' + (dn ? 'Done · +10' : can ? 'Play' : 'In the app') + '</span></div></button>';
      });
    });
    var n = u.n, len = units(r.s).length;
    h += '<div class="two" style="margin-top:14px">' + (n > 1 ? '<button class="btn ghost" data-act="unit-nav" data-s="' + r.s + '" data-n="' + (n - 1) + '">‹ Unit ' + (n - 1) + '</button>' : '<span></span>') + (n < len ? '<button class="btn ghost" data-act="unit-nav" data-s="' + r.s + '" data-n="' + (n + 1) + '">Unit ' + (n + 1) + ' ›</button>' : '<span></span>') + '</div>';
    return h + '</div>';
  };
  V.unlock = function (r) {
    var u = units(r.s)[r.n - 1], tot = units(r.s).length;
    return V.learn() + '<div class="sheet" data-act="close-sheet"><div role="dialog" aria-label="Unlock the course" data-stop="1"><span class="tag beta">Demo</span><div class="p-h" style="margin-top:8px">Level 2 · The full course</div><p>Units 3 to ' + tot + ', every field mission, and the walk that ends the course. You were opening <b>' + esc(u.t) + '</b>.</p><p class="note">In a paid version, this is where you\'d upgrade. Wildway is free.</p><button class="btn" data-act="do-unlock" data-s="' + r.s + '" data-n="' + r.n + '">Unlock free</button><button class="btn ghost" data-act="close-sheet">Not now</button></div></div>';
  };
  V.lesson = function (r) {
    var L = C.play[r.id], n = L.cards.length, tot = n + L.qs.length + 1, h = '<div class="pad">' + backBtn('Unit ' + L.unit) + '<div class="progress"><i style="width:' + Math.round(((S.li + S.lq + 1) / tot) * 100) + '%"></i></div>';
    if (S.li < n) {
      var c = L.cards[S.li];
      h += '<p class="kind">' + (KIND[c.k] || 'Card') + ' · ' + esc(L.stop) + '</p>';
      if (c.k === 'arrive') h += '<img class="scene" src="' + img(ART[r.id]) + '" alt=""><p class="p-sm" style="margin:4px 0 0">Illustrative scene · AI illustration</p><div class="p-h">' + esc(L.t) + '</div>';
      if (r.id === 'L-1B-2' && S.li === 3) h += pic({ n: 83 }, 'Painted Blue Jay feeding');
      if (r.id === 'L-1B-2' && S.li === 5) h += '<div class="two">' + pic({ n: 85, crop: 'jay' }, 'Painted Blue Jay') + pic({ n: 85, crop: 'card' }, 'Painted Northern Cardinal') + '</div>';
      if (c.k === 'listen') { var bars = ''; for (var i = 0; i < 48; i++) bars += '<i style="height:' + (18 + Math.round(70 * Math.abs(Math.sin((i + S.li * 7) * 0.7) * Math.cos(i * 0.23)))) + '%"></i>'; h += '<div class="wave" aria-hidden="true">' + bars + '</div>'; }
      h += '<p class="ctext' + (c.k === 'discover' ? ' q' : '') + '">' + esc(c.x) + '</p>';
      if (c.cap) h += '<p class="p-sm"><b>What you\'d hear:</b> ' + esc(c.cap) + ' The app plays a real, credited recording; this page has no audio.</p>';
      if (c.s.length) h += '<p class="src">Source: ' + c.s.map(esc).join(', ') + '</p>';
      return h + '<button class="btn" data-act="l-next">' + (c.k === 'arrive' ? 'Begin' : 'Continue') + '</button></div>';
    }
    if (S.lq < L.qs.length) {
      var Q = L.qs[S.lq], a = S.lans[S.lq];
      h += '<p class="kind">Recall ' + (S.lq + 1) + ' of ' + L.qs.length + '</p><p class="ctext q">' + esc(Q.p) + '</p>';
      Q.o.forEach(function (o, i) { h += '<button class="choice' + (a === undefined ? '' : i === Q.a ? ' right' : a === i ? ' wrong' : '') + '" data-act="l-ans" data-i="' + i + '"' + (a !== undefined ? ' disabled' : '') + '>' + esc(o) + '</button>'; });
      if (a !== undefined) h += '<button class="btn" data-act="l-qnext">Continue</button>';
      return h + '</div>';
    }
    var rk = rank();
    return h + '<div class="gold"><div class="medal">★</div><div class="p-h" style="margin:0">Lesson complete</div><p>+10 field points' + (L.birds.length ? ' · met ' + L.birds.map(esc).join(' and ') : '') + '</p>' + (rk ? '<p><b>Rank: ' + rk + '</b><br><span class="p-sm">In the app a rank takes the whole unit. This demo counts the lessons you can play here.</span></p>' : '') + '</div><button class="btn" data-act="open-mission" data-id="birds">Do the field mission</button><button class="btn ghost" data-act="l-exit">Back to Unit ' + L.unit + '</button></div>';
  };
  V.walk = function () {
    var n = 0, h = '<div class="pad">' + backBtn('Birds course') + '<p class="kind">Level 3 · Walk</p><div class="p-h">' + WALK.title + '</div><p class="p-sm" style="margin-top:0">' + WALK.time + ' · ' + WALK.where + ' · self-guided, offline</p><p>There are eight things to find, one from each part of the course, and you can do them in any order. Each has a version for home or a seat.</p>';
    WALK.items.forEach(function (it, i) {
      var on = !!S.walk[i]; if (on) n++;
      h += '<button class="card row check" data-act="walk-tick" data-i="' + i + '" aria-pressed="' + on + '"><span class="mark' + (on ? ' gold' : ' dim') + '">' + (on ? '✓' : i + 1) + '</span><div><b>' + it[0] + '</b><span>Unit ' + it[2] + ' · At home: ' + it[1] + '</span></div></button>';
    });
    h += '<p class="p-sm">Stay on paths, keep back from nests and water edges, and let anything you\'re unsure of stay unnamed.</p>';
    h += S.walkDone ? '<div class="gold"><div class="medal">★</div><div class="p-h" style="margin:0">Course complete</div><p>+25 field points. Your walk is in the journal.</p></div>' : '<button class="btn" data-act="walk-done"' + (n < 5 ? ' disabled' : '') + '>' + (n < 5 ? 'Tick at least five (' + n + ' so far)' : 'Finish the walk') + '</button>';
    return h + '</div>';
  };
  V.sheet = function () {
    var h = '<div class="sheet" data-act="close-sheet"><div role="dialog" aria-label="Subjects" data-stop="1"><div class="p-h2" style="margin-top:0">Subjects</div><div class="grid2">';
    SUBJECTS.forEach(function (s) {
      h += '<button class="sub-tile" data-act="subject" data-id="' + s.id + '"><img src="' + thumb(s.plate) + '" alt=""><span>' + s.name + (s.live ? '' : ' <i class="tag">Preview</i>') + '</span></button>';
    });
    return h + '</div><button class="btn ghost" data-act="close-sheet">Close</button></div></div>';
  };
  V.preview = function (id) {
    var s = subj(id), h = '';
    if (s.safety && !S['safe_' + id]) {
      return '<div class="pad">' + backBtn() + '<div class="safety"><h3>Look, don\'t touch or taste</h3><p>Wildway teaches how fungi live and grow. It never tells you whether a fungus is safe to eat, and no picture can.</p><button class="btn" data-act="safe" data-id="' + id + '">I understand</button></div></div>';
    }
    h += '<div class="pad">' + backBtn() + '<img src="' + img(s.plate) + '" alt="Painted ' + esc(s.name.toLowerCase()) + ' plate" style="border-radius:14px;width:100%"><div class="p-h">' + s.name + ' <span class="tag">Preview</span></div><p>' + s.intro + '</p>';
    h += '<button class="card row" data-act="open-mission" data-id="' + id + '"><img src="' + thumb(s.plate) + '" alt=""><div><b>' + s.mission.title + '</b><span>Field mission · ' + mins(s.mission.time) + '</span></div></button>';
    return h + '<p class="p-sm">A preview has one mission and a journal prompt. </p></div>';
  };

  function missionCard(m, id) {
    var h = '<div class="p-h2" style="margin-top:0">Field mission</div><div class="card"><div class="p-h" style="font-size:21px">' + m.title + '</div><p class="p-sm" style="margin-top:0">' + mins(m.time) + ' · ' + m.where + '</p><ol>' + m.steps.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol><p style="background:var(--sage);border-radius:10px;padding:8px 10px;font-size:15px"><b>At home or seated:</b> ' + m.alt + '</p></div>';
    h += '<button class="btn" data-act="mission-done" data-id="' + id + '">I did it</button><button class="btn ghost" data-act="mission-defer" data-id="' + id + '">Do it later</button>';
    return h + '<p class="p-sm">You keep the lesson either way. Nothing is uploaded.</p>';
  }
  V.mission = function (id) {
    var m = id === 'birds' ? BIRD_MISSION : subj(id).mission;
    return '<div class="pad">' + backBtn() + missionCard(m, id) + '</div>';
  };
  V.reflect = function (id) {
    var m = id === 'birds' ? BIRD_MISSION : subj(id).mission;
    return '<div class="pad"><div class="p-h">Nice work</div><p>' + m.prompt + '</p><textarea id="jr" rows="3" maxlength="200" aria-label="One line for your journal" placeholder="One line is enough"></textarea><button class="btn" data-act="journal-save" data-id="' + id + '">Save to journal</button><button class="btn ghost" data-act="journal-skip">Skip</button></div>';
  };

  V.review = function () {
    var h = '<div class="pad"><div class="p-h">Review</div>', cards = dueCards();
    if (!cards.length) return h + '<div class="card"><p style="margin-top:0"><b>Nothing due yet.</b></p><p class="p-sm">Finish a lesson in Learn. Its birds, sounds and ideas come back here on a spaced schedule.</p><button class="btn" data-act="tab" data-t="learn">Go to Learn</button></div></div>';
    if (S.review >= cards.length) return h + '<div class="card flip"><div class="p-h" style="font-size:22px">Done for today</div><p class="p-sm">These come back in a few days, then less and less often. A bird counts as learned in the Field Guide once it has come back right.</p><button class="btn small ghost" data-act="review-reset">Go again</button></div></div>';
    var c = cards[S.review];
    h += '<p class="p-sm">' + (S.review + 1) + ' of ' + cards.length + ' · from ' + esc(c.l) + '</p><div class="card flip"><p><b>' + esc(c.q) + '</b></p>' + (S.flipped ? '<p class="ans">' + esc(c.a) + '</p>' : '<button class="btn small" data-act="flip">Show answer</button>') + '</div>';
    if (S.flipped) h += '<div class="rate">' + ['Again', 'Hard', 'Good', 'Easy'].map(function (r, i) { return '<button data-act="rate" data-i="' + i + '">' + r + '</button>'; }).join('') + '</div>';
    return h + '</div>';
  };
  V.guide = function () {
    var h = '<div class="pad"><div class="p-h">Field Guide</div><div class="seg" style="grid-template-columns:1fr 1fr"><button aria-pressed="true">All</button><button aria-pressed="false" data-act="toast" data-msg="This demo shows four birds. The app holds every illustrated species.">Birds</button></div>';
    SPECIES.forEach(function (s) {
      var st = state(s.id);
      h += '<button class="card row" data-act="species" data-id="' + s.id + '"><span style="width:64px;flex:none">' + pic(s.pic, '') + '</span><div><b>' + s.name + '</b><span' + (st === 'Seen in the wild' ? ' style="color:var(--gold-text);font-weight:700"' : '') + '>' + st + '</span></div></button>';
    });
    return h + '</div>';
  };
  V.species = function (id) {
    var s = sp(id), seen = !!S.seen[id];
    S.met[id] = 1;
    return '<div class="pad">' + backBtn('Field Guide') + pic(s.pic, 'Painted ' + s.name) + '<div class="p-h" style="margin-top:12px">' + s.name + '</div><p style="margin-top:0"><i>' + s.sci + '</i> · ' + state(id) + '</p><div class="p-h2">Field marks</div><div class="chips">' + s.marks.map(function (m) { return '<span class="chip">' + m + '</span>'; }).join('') + '</div><div class="p-h2">Look-alike</div><p>' + s.look + '</p><p class="src">Source: Cornell Lab of Ornithology, All About Birds. AI illustration.</p><button class="btn' + (seen ? ' ghost' : '') + '" data-act="seen" data-id="' + id + '">' + (seen ? '★ Seen in the wild' : 'I\'ve seen one in the wild') + '</button></div>';
  };

  var GUIDES = {
    walks: ['Walks and field trips', 'Nature centres, park systems, bird clubs and native plant societies run walks, and many are free. Before you go, ask: how far and how steep? Is there seating and a restroom? What\'s the pace? Is it right for beginners? What does it cost?'],
    classes: ['Classes', 'Many US states run Master Naturalist programmes through university extension: a set of classes plus volunteer hours. Nature centres, botanic gardens and community colleges run shorter courses.'],
    stays: ['Stays and reserves', 'Field stations, reserves and research projects sometimes host volunteers. Ask what the work is, what is provided, who pays for travel, and what a typical day looks like.'],
    gear: ['Gear basics', 'Binoculars are labelled like 8×42: 8 times magnification, 42 mm front lenses. An 8× pair is steadier in the hand and shows a wider view than 10×. Divide the second number by the first for the exit pupil (42 ÷ 8 ≈ 5 mm): bigger looks brighter in dim light. If you want butterflies and dragonflies, check the close-focus distance. A first pair doesn\'t need to be expensive.']
  };
  V.explore = function () {
    var h = '<div class="pad"><div class="p-h">Explore</div><div class="p-h2" style="margin-top:0">Guides</div>';
    [['walks', 19], ['classes', 42], ['stays', 12], ['gear', 18]].forEach(function (g) {
      h += '<button class="card row" data-act="guide" data-id="' + g[0] + '"><img src="' + thumb(g[1]) + '" alt=""><div><b>' + GUIDES[g[0]][0] + '</b><span>Written guide</span></div></button>';
    });
    h += '<div class="p-h2">Missions</div>';
    var ms = [['birds', BIRD_MISSION, 59]].concat(SUBJECTS.filter(function (s) { return s.mission; }).map(function (s) { return [s.id, s.mission, s.plate]; }));
    ms.forEach(function (m) {
      h += '<button class="card row" data-act="open-mission" data-id="' + m[0] + '"><img src="' + thumb(m[2]) + '" alt=""><div><b>' + m[1].title + '</b><span>' + mins(m[1].time) + (m[0] === 'birds' && S.mission === 'deferred' ? ' · saved for later' : '') + '</span></div></button>';
    });
    h += '<div class="p-h2">Courses by naturalists <span class="tag beta">Coming later</span></div>';
    [['Woodland fungi, from the path', 'Field mycologist', 40], ['Warblers by ear', 'Migration educator', 74]].forEach(function (c) {
      h += '<div class="card row" style="cursor:default"><img src="' + thumb(c[2]) + '" alt=""><div><b>' + c[0] + '</b><span>SAMPLE · ' + c[1] + '<br>Free to learners</span></div></div>';
    });
    h += '<div class="p-h2">Community <span class="tag beta">Coming later</span></div>';
    [['Saturday field circle', 'All ages, step-free route', 79], ['Binocular lending shelf', 'Borrow a pair for a month', 18]].forEach(function (c) {
      h += '<div class="card row" style="cursor:default"><img src="' + thumb(c[2]) + '" alt=""><div style="flex:1"><b>' + c[0] + '</b><span>SAMPLE · ' + c[1] + '</span></div><button class="btn small ghost" data-act="toast" data-msg="This is a preview, so nothing is sent.">Join</button></div>';
    });
    return h + '</div>';
  };
  V.guidepage = function (id) {
    var g = GUIDES[id];
    return '<div class="pad">' + backBtn('Explore') + '<div class="p-h">' + g[0] + '</div><p>' + g[1] + '</p><p class="p-sm">Guidance only: Wildway lists no shops and earns nothing from links.</p></div>';
  };

  V.you = function () {
    var r = rank(), h = '<div class="pad"><div class="p-h">You</div>' + ptsStrip() + '<div class="card"><div class="list-row"><span>Guide bird</span><b>' + S.guide + '</b></div><div class="list-row"><span>Experience</span><b>' + ['Beginner', 'Casual', 'Experienced', 'Professional'][S.level] + '</b></div><div class="list-row"><span>Region</span><b>' + (reg(S.region) ? esc(reg(S.region).name) : 'Not set') + '</b></div><div class="list-row" style="border:0"><span>Sessions</span><b>' + S.minutes + ' min' + (S.home ? ' · home or seated' : '') + '</b></div></div>';
    h += '<div class="p-h2">Naturalist ranks</div><div class="card">';
    RANKS.forEach(function (k, i) { var got = k[1].every(function (n) { return unitDone(units('birds')[n - 1]); }); h += '<div class="list-row"' + (i === RANKS.length - 1 ? ' style="border:0"' : '') + '><span>' + (got ? '★ ' : '') + k[0] + '</span><b class="p-sm">Unit' + (k[1].length > 1 ? 's ' : ' ') + k[1].join(' and ') + '</b></div>'; });
    h += '</div><p class="p-sm">A lesson earns 10 points, a review card earns 5 and the walk earns 25. Points and ranks only show how far you have come. They never lock anything.</p>';
    h += '<div class="p-h2">Journal</div>';
    if (!S.journal.length) h += '<p class="p-sm">Lines you write after a field mission or walk land here. They never leave the phone.</p>';
    S.journal.slice().reverse().forEach(function (j) { h += '<div class="card"><b>' + esc(j.t) + '</b><p class="p-sm" style="margin:4px 0 0">' + esc(j.m) + ' · ' + esc(j.d) + '</p></div>'; });
    return h + '<button class="btn ghost" data-act="replay">Replay setup</button><button class="btn ghost" data-act="reset">Reset this demo</button><p class="p-sm">Resetting also locks Level 2 again, so the free unlock can be shown from the start. Wildway is a free, provisional proof of concept. Its facts carry sources and are checked by automated review, not by a named expert. The illustrations are AI illustrations.</p></div>';
  };

  /* ---------- render ---------- */
  var phone = document.getElementById('phone'), screen = document.getElementById('p-screen'), tabs = document.getElementById('p-tabs'), toastT;
  function render() {
    var h, r = top();
    if (S.onboard < 6) h = S.onboard === 0 ? V.welcome() : V.onboard();
    else if (r) h = r.k === 'sheet' ? V.learn() + V.sheet() : V[r.k](r.k === 'unit' || r.k === 'unlock' || r.k === 'lesson' ? r : r.id);
    else h = V[S.tab]();
    screen.innerHTML = h;
    var quiet = S.onboard < 6 || (r && (r.k === 'lesson' || r.k === 'mission' || r.k === 'reflect' || r.k === 'walk'));
    phone.classList.toggle('quiet', !!quiet);
    Array.prototype.forEach.call(tabs.querySelectorAll('button'), function (b) { b.setAttribute('aria-current', b.dataset.t === S.tab ? 'page' : 'false'); });
    save();
  }
  function toast(msg) {
    var t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    phone.appendChild(t); clearTimeout(toastT); toastT = setTimeout(function () { t.remove(); }, 2800);
  }
  function scrollTop() { screen.scrollTop = 0; }
  function openUnit(s, n) {
    S.tab = 'learn'; S.subject = s; S.view = 'trail'; S.route = [];
    if (levelOf(n) === 2 && !S.unlocked) go({ k: 'unlock', s: s, n: n }); else go({ k: 'unit', s: s, n: n });
  }
  function finishLesson(id) {
    if (!S.done[id]) { S.done[id] = 1; S.pts += 10; S.review = 0; if (id === 'L-1B-2') { S.met.blja = 1; S.met.noca = 1; } }
  }

  phone.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]'); if (!el || !phone.contains(el)) return;
    if (el.dataset.stop && e.target === el) return;
    var a = el.dataset.act, d = el.dataset, keep = false;
    if (a === 'home') return;
    switch (a) {
      case 'ob-next': S.onboard++; break;
      case 'ob-skip': S.onboard = 6; S.tab = 'learn'; S.view = 'map'; S.route = []; break;
      case 'ob-done': S.onboard = 6; S.tab = 'learn'; S.view = 'trail'; S.subject = 'birds'; S.route = []; break;
      case 'ob-start': S.onboard = 6; openUnit('birds', START[S.level]); break;
      case 'interest': var i = S.interests.indexOf(d.id); if (i > -1) S.interests.splice(i, 1); else S.interests.push(d.id); keep = true; break;
      case 'level': S.level = +d.i; keep = true; break;
      case 'minutes': S.minutes = +d.m; keep = true; break;
      case 'map-pick': if (S.onboard < 6) S.region = d.id; else S.mapSel = d.id; break;
      case 'map-miss': toast('No course here yet. Tap one of the coloured regions.'); return;
      case 'map-clear': S.mapSel = ''; if (S.onboard < 6) S.region = ''; else if (S.region) S.mapSel = '-'; break;
      case 'my-region': S.region = d.id; toast('Saved. Right Now follows this region.'); break;
      case 'tab': S.tab = d.t; S.route = []; break;
      case 'view': S.view = d.v; break;
      case 'sheet': go({ k: 'sheet' }); break;
      case 'close-sheet': if (e.target !== el && !e.target.closest('.btn')) return; back(); keep = true; break;
      case 'subject': S.route = []; S.subject = d.id; var s = subj(d.id); S.tab = 'learn';
        if (s.live) { S.view = 'trail'; } else { S.subject = 'birds'; go({ k: 'preview', id: d.id }); } break;
      case 'safe': S['safe_' + d.id] = 1; break;
      case 'unit': openUnit(d.s, +d.n); break;
      case 'unit-nav': back(); go({ k: 'unit', s: d.s, n: +d.n }); break;
      case 'do-unlock': S.unlocked = true; S.route = [{ k: 'unit', s: d.s, n: +d.n }]; toast('Level 2 unlocked. No charge, no account.'); break;
      case 'lesson': var L = C.play[d.id]; S.tab = 'learn'; S.subject = 'birds'; if (!top() || top().k !== 'unit') S.route = [{ k: 'unit', s: 'birds', n: L.unit }];
        go({ k: 'lesson', id: d.id }); S.li = 0; S.lq = 0; S.lans = {}; break;
      case 'l-next': S.li++; if (S.li >= C.play[top().id].cards.length && !C.play[top().id].qs.length) finishLesson(top().id); break;
      case 'l-ans': if (S.lans[S.lq] === undefined) S.lans[S.lq] = +d.i; keep = true; break;
      case 'l-qnext': S.lq++; if (S.lq >= C.play[top().id].qs.length) finishLesson(top().id); break;
      case 'l-exit': back(); break;
      case 'walk': S.route = [{ k: 'walk' }]; break;
      case 'walk-tick': S.walk[d.i] = !S.walk[d.i]; keep = true; break;
      case 'walk-done': S.walkDone = true; S.pts += 25; S.journal.push({ t: 'Finished the bird walk.', m: WALK.title, d: new Date().toLocaleDateString() }); keep = true; break;
      case 'open-mission': go({ k: 'mission', id: d.id }); break;
      case 'mission-defer': if (d.id === 'birds') S.mission = 'deferred'; back(); toast('Saved for later. You keep the lesson.'); break;
      case 'mission-done': if (d.id === 'birds') S.mission = 'done'; back(); go({ k: 'reflect', id: d.id }); break;
      case 'journal-save':
        var v = (document.getElementById('jr').value || '').trim().slice(0, 200);
        var m = d.id === 'birds' ? BIRD_MISSION : subj(d.id).mission;
        if (v) S.journal.push({ t: v, m: m.title, d: new Date().toLocaleDateString() });
        back(); toast(v ? 'Saved to your journal (in You).' : 'Nothing to save.'); break;
      case 'journal-skip': back(); break;
      case 'flip': S.flipped = true; keep = true; break;
      case 'rate': if (+d.i > 1) S.pts += 5; S.review++; S.flipped = false; if (S.review >= dueCards().length && S.done['L-1B-2']) S.learnedJay = 1; break;
      case 'review-reset': S.review = 0; break;
      case 'species': go({ k: 'species', id: d.id }); break;
      case 'seen': S.seen[d.id] = !S.seen[d.id]; keep = true; break;
      case 'guide': go({ k: 'guidepage', id: d.id }); break;
      case 'toast': toast(d.msg); return;
      case 'back': back(); break;
      case 'replay': S.onboard = 1; S.route = []; break;
      case 'reset': S = fresh(); toast('Demo reset.'); break;
    }
    render(); if (!keep) scrollTop();
  });
  phone.addEventListener('keydown', function (e) {
    var el = e.target; if ((e.key === 'Enter' || e.key === ' ') && el.getAttribute && el.getAttribute('role') === 'button' && el.dataset.act) { e.preventDefault(); el.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  });
  phone.addEventListener('change', function (e) { if (e.target.dataset.act === 'home') { S.home = e.target.checked; save(); } });
  tabs.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (S.onboard < 6) S.onboard = 6;
    S.tab = b.dataset.t; S.route = []; render(); scrollTop();
  });
  render();
})();

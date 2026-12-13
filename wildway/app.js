/* Wildway walkthrough — a clickable mock of the iPhone app's five tabs.
   Everything runs in this page. Progress is kept in this browser only (localStorage) and can be reset from You.
   No network requests, no analytics. */
(function () {
  'use strict';
  var KEY = 'wildway-demo-v4';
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
    { id: 'invertebrates', name: 'Invertebrates', plate: 77,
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
  var BIRD_MISSION = { title: 'Listen in layers', time: 10, where: 'A woodland edge, courtyard or park', steps: ['Stand or sit a few metres from trees or shrubs.', 'Listen for one phrase that repeats, then for a different call.', 'Count the phrases. Leave any sound you can\'t place unnamed.'], alt: 'Open a window for ten minutes and do the same.', prompt: 'How did the sound change when you listened a second time?' };
  var SPECIES = [
    { id: 'blja', name: 'Blue Jay', sci: 'Cyanocitta cristata', pic: { n: 83 }, marks: ['Crest', 'Black necklace', 'Barred blue wings', 'White wing patches'], look: 'Northern Cardinal. It also has a crest, but it is red, with a thick orange-red bill and no necklace.' },
    { id: 'noca', name: 'Northern Cardinal', sci: 'Cardinalis cardinalis', pic: { n: 85, crop: 'card' }, marks: ['Crest', 'Thick orange-red bill', 'Black face (male)'], look: 'Summer Tanager. Males are also red, but they have no crest and no black face.' },
    { id: 'bcch', name: 'Black-capped Chickadee', sci: 'Poecile atricapillus', pic: { n: 85, crop: 'chick' }, marks: ['Black cap and bib', 'White cheeks', 'Grey back'], look: 'Carolina Chickadee. The two are very similar, but a Black-capped shows brighter white edges on its wing feathers.' },
    { id: 'lbdo', name: 'Long-billed Dowitcher', sci: 'Limnodromus scolopaceus', pic: { n: 86 }, marks: ['Long straight bill', 'Rusty underparts in breeding plumage', 'White wedge up the back in flight'], look: 'Short-billed Dowitcher. The two look nearly identical, and the call is the surest way to tell them apart.' }
  ];
  var RG = window.WILDWAY_REGIONS || { regions: [], totals: {} };
  function reg(id) { return RG.regions.filter(function (r) { return r.id === id; })[0]; }
  var C = window.WILDWAY_COURSE || { birds: [], plants: [], fish: [], play: {} };
  var CAT = window.WILDWAY_CATALOG || { courses: [] };
  function course(id) { return CAT.courses.filter(function (c) { return c.id === id && c.format === 'lessons'; })[0]; }
  SUBJECTS.forEach(function (s) { if (course(s.id)) s.live = true; });
  ['plants', 'fish'].forEach(function (k) { (C[k] || []).forEach(function (u) { u.stops.forEach(function (st) { st.lessons.forEach(function (l) { l.id = k + ':' + l.id; }); }); }); });
  var KIND = { arrive: 'Arrive', listen: 'Listen', look: 'Look', discover: 'Think first', rule: 'How it works', story: 'How we know', pin: 'Your turn' };
  var RANKS = [['Backyard Listener', [1]], ['Field Listener', [2, 3]], ['Hawk Watcher', [4]], ['Song Student', [5]], ['Nest Finder', [6]], ['Migration Tracker', [7]], ['Shore Naturalist', [8]], ['Field Naturalist', [9, 10]]];
  var START = [1, 1, 5, 7];
  var START_WHY = ['The course starts in the backyard, with listening.', 'Start in the backyard, or skip ahead whenever you like.', 'You can skip the basics. Song School is where the course turns from naming birds to how they work.', 'Every unit is open and every fact shows its source. Migration is a good place to judge the depth.'];
  var ART = { 'L-1B-2': 59, 'L-1C-1': 59, 'L-5B-1': 74, 'L-7B-2': 58, 'L-10B-2': 57 };
  var BANNER = { birds: 59, plants: 56, fish: 58 };
  /* Plant and ecology art added 2026-12: plate number to alt text. */
  var ART_ALT = { 87: 'Painted oak tree in open grassland', 88: 'Painted maple leaf with paired winged fruits', 89: 'Painted maple leaf beside a twig with buds', 90: 'Painted purple coneflower with a monarch butterfly', 91: 'Painted purple coneflower with a bumblebee', 92: 'Painted coneflower, black-eyed Susan and aster with a monarch', 93: 'Painted sunflower with a honeybee', 94: 'Painted dandelion seed head releasing seeds', 95: 'Painted dandelion, maple fruit and acorn', 96: 'Painted seedling with its roots in soil', 97: 'Painted bean seedling growing from its seed', 98: 'Painted white trillium on a woodland floor', 99: 'Painted woodland floor with ferns, trillium and fungi on a log', 100: 'Painted oak leaves turning red and orange', 101: 'Painted pea plant with tendrils, flowers and a pod' };
  var START_WHY_C = ['Unit 1 starts with the basics.', 'Start at Unit 1, or skip ahead whenever you like.', 'You can skip the first two units. Unit 3 is where Level 2 begins.', 'Every unit is open and every fact shows its source. Unit 3 is a fair test of the depth.'];
  var WALK = { title: 'The bird walk', time: '45 to 90 minutes', where: 'Any park, street or shoreline path', items: [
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
    return { onboard: 0, tab: 'learn', route: [], view: 'map', subject: '', interests: [], level: 0, minutes: 10, home: false, region: '', mapSel: '',
      done: {}, pts: 0, unlocked: false, li: 0, lq: 0, lans: {}, walk: {}, walkDone: false, mission: 'none', journal: [], seen: {}, studied: {}, review: 0, flipped: false, cs: 0, pendingUnit: null, cshow: {}, cwalk: {}, walkMode: 'field', hab: '' };
  }
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s === 'object') return Object.assign(fresh(), s); } catch (e) {} return fresh(); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  S = load();
  S.interests = S.interests.filter(function (id) { return SUBJECTS.some(function (x) { return x.id === id; }); });
  if (!SUBJECTS.some(function (x) { return x.id === S.subject; })) S.subject = S.interests[0] || '';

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
  function state(id) { return S.seen[id] ? 'Seen in the wild' : (id === 'blja' && S.learnedJay) ? 'Learned' : S.studied[id] ? 'Studied' : 'Not studied'; }
  function units(sid) { return C[sid] || []; }
  function lessonsOf(u) { var a = []; u.stops.forEach(function (s) { s.lessons.forEach(function (l) { a.push(l); }); }); return a; }
  function playable(u) { return lessonsOf(u).filter(function (l) { return C.play[l.id]; }); }
  function unitDone(u) { var p = playable(u); return p.length > 0 && p.every(function (l) { return S.done[l.id]; }); }
  function doneCount(u) { return lessonsOf(u).filter(function (l) { return S.done[l.id]; }).length; }
  function rank() { var r = null; RANKS.forEach(function (k) { if (k[1].every(function (n) { var u = units('birds')[n - 1]; return u && unitDone(u); })) r = k[0]; }); return r; }
  function levelOf(n) { return n <= 2 ? 1 : 2; }
  function ptsStrip() { var r = rank(); return '<div class="pts"><span><b>' + S.pts + '</b> field points</span><span>' + (r ? '★ ' + r : picked('birds') ? 'No bird rank yet' : '') + '</span></div>'; }
  function picked(id) { return S.interests.indexOf(id) > -1; }
  /* The first course the person picked, then the rest in the order they picked them. */
  function picks() { return S.interests.filter(function (id) { return subj(id); }); }
  function startCode(c) { var core = c.units.filter(function (u) { return u.kind === 'core'; }); return (S.level >= 2 && core[2] ? core[2] : core[0]).code; }
  function nextCUnit(c) {
    var started = c.units.some(function (u) { return cdone(u) || S.done[u.id + '/boss']; });
    if (!started) return cunitMeta(c.id, startCode(c));
    return c.units.filter(function (u) { return !(cdone(u) === u.lessons.length && S.done[u.id + '/boss']); })[0] || c.units[0];
  }
  function dueCards() {
    var a = []; Object.keys(C.play).forEach(function (id) { if (S.done[id]) C.play[id].qs.forEach(function (q) { a.push({ q: q.p, a: q.o[q.a], l: C.play[id].t }); }); });
    CAT.courses.forEach(function (c) {
      if (c.format !== 'lessons' || !c.units.some(function (u) { return cdone(u); })) return;
      var b = bundle(c.id); if (!b) return;
      b.units.forEach(function (u) { u.lessons.forEach(function (l) { if (S.done[l.id]) a.push({ q: l.check, a: l.answer, l: l.title }); }); });
    });
    return a;
  }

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
    [['birds', 'bird']].forEach(function (j) {
      var n = r.n[j[0]], t = RG.totals[j[0]];
      if (n) h += '<button class="card row" data-act="subject" data-id="' + j[0] + '"><img src="' + thumb(subj(j[0]).plate) + '" alt=""><div><b>' + subj(j[0]).name + '</b><span>' + (n === t ? 'All ' + t : n + ' of ' + t) + ' places in the ' + j[1] + ' course have their species here</span></div></button>';
    });
    var any = CAT.courses.filter(function (c) { return c.format === 'lessons' && (c.tags.regions.indexOf(r.id) > -1 || c.tags.regions.indexOf('anywhere') > -1); });
    if (any.length) h += '<p class="p-sm" style="margin:10px 0 4px">These ' + any.length + ' courses work here and anywhere else:</p><div class="chips">' + any.map(function (c) { return '<button class="chip" data-act="subject" data-id="' + c.id + '">' + esc(subj(c.id) ? subj(c.id).name : c.title) + '</button>'; }).join('') + '</div>';
    h += S.region === r.id ? '<p class="p-sm"><b>This is your region.</b> Right Now uses it for what is around this month.</p>' : '<button class="btn ghost" data-act="my-region" data-id="' + r.id + '">Make this my region</button>';
    return h + '</div></div>';
  }

  /* ---------- screens ---------- */
  var V = {};
  V.onboard = function () {
    var n = S.onboard, h = '<div class="pad"><div class="progress"><i style="width:' + (n * 20) + '%"></i></div>';
    if (n === 1) {
      h += '<div class="p-h">What do you want to learn?</div><p class="p-sm">Pick one or more. You start with the first one you pick.</p><div class="grid2">';
      SUBJECTS.forEach(function (s) {
        var on = S.interests.indexOf(s.id) > -1;
        h += '<button class="sub-tile" data-act="interest" data-id="' + s.id + '" aria-pressed="' + on + '" style="' + (on ? 'outline:3px solid var(--forest)' : '') + '"><img src="' + thumb(s.plate) + '" alt=""><span>' + s.name + (S.interests[0] === s.id ? ' <i class="tag live">First</i>' : '') + (s.live ? '' : ' <i class="tag">Preview</i>') + '</span></button>';
      });
      h += '</div>' + (S.interests.length ? '<button class="btn" data-act="ob-next">Continue</button>' : '<button class="btn" disabled>Pick at least one</button>') + '<button class="btn ghost" data-act="ob-skip">Skip setup</button>';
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
      h += '<p class="p-sm">' + (rr ? '<b>' + esc(rr.name) + '.</b> Right Now will use it for what is around each month.' : 'Coloured regions have a regional bird course. Every other course works anywhere, so you can skip this.') + '</p>';
      h += '<button class="btn" data-act="ob-next">' + (rr ? 'Continue' : 'Skip for now') + '</button>';
    } else {
      var first = picks()[0] || 'birds', rest = picks().slice(1), fc = course(first);
      if (fc) {
        var sc = cunitMeta(first, startCode(fc)), core = fc.units.filter(function (u) { return u.kind === 'core'; });
        h += '<div class="p-h">Your course</div><p class="p-sm">' + esc(fc.title) + ' has ' + core.length + ' units, ' + (fc.units.length - core.length) + ' optional bonus units and a closing walk. You can take the units in any order.</p><div class="card">';
        core.forEach(function (u) { h += '<div class="list-row' + (u.code === sc.code ? ' pick' : '') + '"><span>' + u.n + '. ' + esc(u.t) + '</span>' + (u.code === sc.code ? '<b class="tag live">Start</b>' : '') + '</div>'; });
        h += '</div><p><b>Suggested start: Unit ' + sc.n + ', ' + esc(sc.t) + '.</b> ' + START_WHY_C[S.level] + '</p>';
        h += '<button class="btn" data-act="ob-start" data-id="' + first + '" data-u="' + sc.code + '">Open Unit ' + sc.n + '</button>';
      } else {
        var su = units('birds')[START[S.level] - 1];
        h += '<div class="p-h">Your course</div><p class="p-sm">The bird course has ten units. It starts in the backyard and ends with conservation, and you can take it in any order.</p><div class="card">';
        units('birds').forEach(function (u) { h += '<div class="list-row' + (u.n === su.n ? ' pick' : '') + '"><span>' + u.n + '. ' + esc(u.t) + '</span>' + (u.n === su.n ? '<b class="tag live">Start</b>' : '') + '</div>'; });
        h += '</div><p><b>Suggested start: Unit ' + su.n + ', ' + esc(su.t) + '.</b> ' + START_WHY[S.level] + '</p><button class="btn" data-act="ob-start" data-id="birds">Open Unit ' + su.n + '</button>';
      }
      h += '<button class="btn ghost" data-act="ob-done" data-id="' + first + '">See the whole course</button>';
      if (rest.length) h += '<p class="p-sm">You also picked ' + rest.map(function (id) { return subj(id).name.toLowerCase(); }).join(' and ') + '. Each has its own row in Right Now.</p>';
    }
    return h + '</div>';
  };
  V.welcome = function () {
    return '<div class="pad"><div class="full"><img src="' + img(78) + '" alt="A painted trail toward a mountain valley"></div><div class="p-h">Wildway</div><p>Get back out into the real world. Learn what lives around you, then go and find it.</p><button class="btn" data-act="ob-next">Get started</button><p class="p-sm" style="text-align:center">No account. Works offline.</p></div>';
  };

  V.learn = function () {
    var s = subj(S.subject), us = s ? units(s.id) : [], start = START[S.level], h = '<div class="pad"><div class="seg" style="grid-template-columns:1fr 1fr 1fr" role="group" aria-label="Learn view"><button data-act="view" data-v="map" aria-pressed="' + (S.view === 'map') + '">Map</button><button data-act="view" data-v="now" aria-pressed="' + (S.view === 'now') + '">Right Now</button><button data-act="view" data-v="trail" aria-pressed="' + (S.view === 'trail') + '">Trail</button></div>';
    if (S.view === 'map') {
      var sel = S.mapSel || S.region;
      h += '<div class="p-h" style="margin-top:0">Where to learn</div>' + mapHtml(sel);
      if (reg(sel)) h += regionCard(reg(sel));
      else h += '<p>Tap a region to see what you can learn there. The coloured regions have courses. The grey ones don\'t have any yet.</p><p class="p-sm">Every course also works from anywhere, and each field mission has a version you can do at home.</p>';
      return h + '</div>';
    }
    if (S.view === 'now') {
      var pk = picks();
      h += '<div class="p-h">Right now</div><div class="p-h2" style="margin-top:0">' + (S.pts ? 'Pick up where you left off' : 'Start here') + '</div>';
      if (!pk.length) h += '<div class="card"><p style="margin-top:0">You haven\'t picked a course yet.</p><button class="btn" data-act="sheet">Choose a course</button></div>';
      pk.forEach(function (id) {
        var x = subj(id), cx = course(id);
        if (cx) {
          var nu = nextCUnit(cx), core = cx.units.filter(function (u) { return u.kind === 'core'; }).length;
          h += '<button class="card row" data-act="cunit" data-c="' + id + '" data-u="' + nu.code + '"><img' + (nu.art ? ' class="art"' : '') + ' src="' + thumb(nu.art || cx.plate) + '" alt=""><div><b>' + esc(nu.t) + '</b><span>' + esc(x.name) + ' · ' + (nu.kind === 'bonus' ? nu.label : 'Unit ' + nu.n + ' of ' + core) + ' · ' + cdone(nu) + ' of ' + nu.lessons.length + ' lessons done</span></div></button>';
        } else if (id === 'birds') {
          var su = units('birds')[start - 1];
          if (su) h += '<button class="card row" data-act="unit" data-s="birds" data-n="' + start + '"><img src="' + thumb(x.plate) + '" alt=""><div><b>' + esc(su.t) + '</b><span>Birds · Unit ' + start + ' of ' + units('birds').length + ' · ' + doneCount(su) + ' of ' + lessonsOf(su).length + ' lessons done</span></div></button>';
        } else {
          h += '<button class="card row" data-act="subject" data-id="' + id + '"><img src="' + thumb(x.plate) + '" alt=""><div><b>' + esc(x.name) + '</b><span>Preview · one field mission</span></div></button>';
        }
      });
      if (picked('birds')) h += '<div class="p-h2">Out there now' + (reg(S.region) ? ' in the ' + esc(reg(S.region).name) : '') + '</div><button class="card row" data-act="lesson" data-id="L-1B-2"><img src="' + thumb(83) + '" alt=""><div><b>Red and blue</b><span>Garden hedge and lawn · Blue Jays are around all year in much of eastern North America.</span></div></button>';
      var due = dueCards().length;
      h += '<div class="p-h2">Today\'s review</div><button class="card row" data-act="tab" data-t="review"><img src="' + thumb(74) + '" alt=""><div><b>' + (due ? due + ' cards due' : 'Nothing due yet') + '</b><span>' + (due ? 'About two minutes' : 'Finish a lesson and its questions show up here') + '</span></div></button>';
      if (S.mission === 'deferred') h += '<div class="p-h2">Finish what you started</div><button class="card row" data-act="open-mission" data-id="birds"><img src="' + thumb(59) + '" alt=""><div><b>' + BIRD_MISSION.title + '</b><span>Field mission · ' + mins(BIRD_MISSION.time) + '</span></div></button>';
      return h + '</div>';
    }
    if (!s) {
      h += '<div class="p-h" style="margin-top:0">Pick a course</div><p class="p-sm">Every course works anywhere. Birds is also set in ten regions of North America.</p>';
    } else if (s.id !== 'birds' && course(s.id)) {
      h = learnCatalog(s, course(s.id), h);
    } else {
    var nl = 0; us.forEach(function (u) { nl += lessonsOf(u).length; });
    h += '<div class="banner"><img src="' + img(BANNER[s.id]) + '" alt=""><div class="cap"><span class="p-sm">The whole course</span><b>' + esc(s.name) + '</b><span class="p-sm">' + us.length + ' units · ' + us.length * 3 + ' places · ' + nl + ' lessons</span></div></div>';
    if (s.id === 'birds') h += ptsStrip();
    h += '<button class="pillbtn" data-act="sheet">Change subject ▾</button>';
    var lv = 0;
    h += '<div class="trail">';
    us.forEach(function (u) {
      var L = levelOf(u.n), locked = L === 2 && !S.unlocked, d = doneCount(u), tot = lessonsOf(u).length, fin = unitDone(u);
      if (L !== lv) { lv = L; h += '<div class="lvl"><b>Level ' + L + ' · ' + (L === 1 ? 'Foundation' : 'Course') + '</b><span>' + (L === 1 ? 'Open to everyone' : locked ? 'Tap any unit to unlock it' : 'Unlocked') + '</span></div>'; }
      var isStart = s.id === 'birds' && u.n === start && !S.pts;
      h += '<button class="tstop unit' + (fin ? ' done' : '') + (locked ? ' later' : '') + '" data-act="unit" data-s="' + s.id + '" data-n="' + u.n + '"><span class="mark">' + (fin ? '✓' : locked ? '🔒' : u.n) + '</span><div>' + (isStart ? '<span class="tag live">Suggested start</span>' : '') + '<b>' + esc(u.t) + '</b><span class="p-sm">' + u.stops.map(function (x) { return esc(x.t); }).join(' · ') + '</span><span class="p-sm">' + d + ' of ' + tot + ' lessons' + (s.id === 'birds' && playable(u).length ? ' · ' + playable(u).length + ' playable here' : '') + '</span></div><span class="chev">›</span></button>';
    });
    h += '<div class="lvl"><b>Level 3 · Walk</b><span>The course ends outside</span></div>';
    h += '<button class="tstop unit' + (S.walkDone ? ' done' : '') + '" data-act="' + (s.id === 'birds' ? 'walk' : 'toast') + '" data-msg="Each course ends with its own walk. The demo plays the bird walk."><span class="mark">' + (S.walkDone && s.id === 'birds' ? '✓' : '★') + '</span><div><b>' + (s.id === 'birds' ? WALK.title : 'The ' + s.name.toLowerCase() + ' walk') + '</b><span class="p-sm">Self-guided · 45–90 minutes · at-home option for every step</span></div><span class="chev">›</span></button>';
    h += '</div><p class="p-sm">You can take the units in order or jump to whichever one interests you. Points only keep score.</p>';
    }
    h += '<div class="p-h2">All subjects</div>';
    SUBJECTS.forEach(function (x) {
      var cx = x.id !== 'birds' && course(x.id);
      h += '<button class="card row" data-act="subject" data-id="' + x.id + '"><img src="' + thumb(x.plate) + '" alt=""><div><b>' + x.name + '</b><span>' + (cx ? (cx.access.tier === 'paid' ? 'Paid · ' : '') + cx.counts.core + ' units and ' + cx.counts.bonus + ' bonus units' : x.live ? units(x.id).length + ' units' : 'Preview · one field mission') + '</span></div></button>';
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
    var cm = r.c && cunitMeta(r.c, r.u), u = cm ? { t: cm.t } : units(r.s)[r.n - 1], tot = cm ? course(r.c).counts.core : units(r.s).length;
    var go2 = cm ? 'data-c="' + r.c + '" data-u="' + r.u + '"' : 'data-s="' + r.s + '" data-n="' + r.n + '"';
    return V.learn() + '<div class="sheet" data-act="close-sheet"><div role="dialog" aria-label="Unlock the course" data-stop="1"><span class="tag beta">Demo</span><div class="p-h" style="margin-top:8px">Level 2 · The full course</div><p>Units 3 to ' + tot + (cm ? ', the bonus units' : '') + ', every field mission, and the walk that ends the course. You were opening <b>' + esc(u.t) + '</b>.</p><p class="note">If a course ever costs money, this is where you would be asked. In this demo the unlock costs nothing.</p><button class="btn" data-act="do-unlock" ' + go2 + '>Unlock</button><button class="btn ghost" data-act="close-sheet">Not now</button></div></div>';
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
    return h + '<div class="gold"><div class="medal">★</div><div class="p-h" style="margin:0">Lesson complete</div><p>+10 field points.' + (L.birds.length ? ' ' + L.birds.map(esc).join(' and ') + (L.birds.length > 1 ? ' are' : ' is') + ' now in the Field Guide.' : '') + '</p>' + (rk ? '<p><b>Rank: ' + rk + '</b><br><span class="p-sm">In the app a rank takes the whole unit. This demo counts the lessons you can play here.</span></p>' : '') + '</div><button class="btn" data-act="open-mission" data-id="birds">Do the field mission</button><button class="btn ghost" data-act="l-exit">Back to Unit ' + L.unit + '</button></div>';
  };
  V.walk = function () {
    var n = 0, h = '<div class="pad">' + backBtn('Birds course') + '<p class="kind">Level 3 · Walk</p><div class="p-h">' + WALK.title + '</div><p class="p-sm" style="margin-top:0">' + WALK.time + ' · ' + WALK.where + ' · self-guided, offline</p><p>There are eight things to find, one from each part of the course, and you can do them in any order. Each has a version for home or a seat.</p>';
    WALK.items.forEach(function (it, i) {
      var on = !!S.walk[i]; if (on) n++;
      h += '<button class="card row check" data-act="walk-tick" data-i="' + i + '" aria-pressed="' + on + '"><span class="mark' + (on ? ' gold' : ' dim') + '">' + (on ? '✓' : i + 1) + '</span><div><b>' + it[0] + '</b><span>Unit ' + it[2] + ' · At home: ' + it[1] + '</span></div></button>';
    });
    h += '<p class="p-sm">Stay on paths, keep back from nests and water edges, and leave anything you can\'t identify unnamed.</p>';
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
    return '<div class="pad"><div class="p-h">Mission done</div><p>' + m.prompt + '</p><textarea id="jr" rows="3" maxlength="200" aria-label="One line for your journal" placeholder="One line is enough"></textarea><button class="btn" data-act="journal-save" data-id="' + id + '">Save to journal</button><button class="btn ghost" data-act="journal-skip">Skip</button></div>';
  };

  V.review = function () {
    var h = '<div class="pad"><div class="p-h">Review</div>', cards = dueCards();
    if (!cards.length) return h + '<div class="card"><p style="margin-top:0"><b>Nothing due yet.</b></p><p class="p-sm">Finish a lesson in Learn and its questions come back here on a spaced schedule.</p><button class="btn" data-act="tab" data-t="learn">Go to Learn</button></div></div>';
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
    S.studied[id] = 1;
    return '<div class="pad">' + backBtn('Field Guide') + pic(s.pic, 'Painted ' + s.name) + '<div class="p-h" style="margin-top:12px">' + s.name + '</div><p style="margin-top:0"><i>' + s.sci + '</i> · ' + state(id) + '</p><div class="p-h2">Field marks</div><div class="chips">' + s.marks.map(function (m) { return '<span class="chip">' + m + '</span>'; }).join('') + '</div><div class="p-h2">Look-alike</div><p>' + s.look + '</p><p class="src">Source: Cornell Lab of Ornithology, All About Birds. AI illustration.</p><button class="btn' + (seen ? ' ghost' : '') + '" data-act="seen" data-id="' + id + '">' + (seen ? '★ Seen in the wild' : 'I\'ve seen one in the wild') + '</button></div>';
  };

  var GUIDES = {
    walks: ['Walks and field trips', 'Nature centres, park systems, bird clubs and native plant societies run walks. A listing usually gives the distance, terrain, pace and any fee. If it doesn\'t say whether the walk suits beginners or has restrooms on the route, ask the organiser.'],
    classes: ['Classes', 'Many US states run Master Naturalist programmes through university extension: a set of classes plus volunteer hours. Nature centres, botanic gardens and community colleges run shorter courses.'],
    stays: ['Stays and reserves', 'Field stations, reserves and research projects sometimes host volunteers. Ask what the work is, what is provided, who pays for travel, and what a typical day looks like.'],
    gear: ['Gear basics', 'Binoculars are labelled like 8×42: 8 times magnification, 42 mm front lenses. An 8× pair is steadier in the hand and shows a wider view than 10×. Divide the second number by the first for the exit pupil (42 ÷ 8 ≈ 5 mm): bigger looks brighter in dim light. If you want butterflies and dragonflies, check the close-focus distance. A first pair doesn\'t need to be expensive.']
  };
  var LANDSCAPERS = [
    ['Native plant garden design', 'Plans and plants beds of local species for birds and pollinators', '10% off a first design visit', 90],
    ['Lawn to meadow', 'Converts part of a lawn to native grasses and wildflowers', 'Free site assessment', 92],
    ['Tree planting and care', 'Plants native trees and checks on them for the first two years', '15% off a first tree', 87]];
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
    var habs = []; CAT.courses.forEach(function (c) { c.tags.habitat.forEach(function (x) { if (habs.indexOf(x) < 0) habs.push(x); }); });
    habs.sort(function (a, b) { return CAT.vocab.habitat.indexOf(a) - CAT.vocab.habitat.indexOf(b); });
    if (habs.length) {
      var hs = habs.indexOf(S.hab) > -1 ? S.hab : habs[0];
      h += '<div class="p-h2">Courses by place</div><div class="chips" role="group" aria-label="Pick a kind of place">' + habs.map(function (x) { return '<button class="chip" data-act="hab" data-h="' + x + '" aria-pressed="' + (x === hs) + '">' + (HAB[x] || x) + '</button>'; }).join('') + '</div>';
      CAT.courses.filter(function (c) { return c.tags.habitat.indexOf(hs) > -1; }).forEach(function (c) {
        h += '<button class="card row" data-act="subject" data-id="' + c.id + '"><img src="' + thumb(c.plate) + '" alt=""><div><b>' + esc(c.title) + '</b><span>' + (c.access.tier === 'paid' ? 'Paid · ' : '') + esc(c.subtitle || '') + '</span></div></button>';
      });
    }
    h += '<div class="p-h2">Courses by naturalists <span class="tag beta">Coming later</span></div>';
    [['Woodland fungi, from the path', 'Field mycologist', 40], ['Warblers by ear', 'Migration educator', 74]].forEach(function (c) {
      h += '<div class="card row" style="cursor:default"><img src="' + thumb(c[2]) + '" alt=""><div><b>' + c[0] + '</b><span>Example · ' + c[1] + '</span></div></div>';
    });
    h += '<div class="p-h2">Local garden help <span class="tag beta">Examples</span></div><p class="p-sm" style="margin-top:0">These businesses are made up. They show how local landscapers could list a discount here. None is real, and Wildway has no business partners.</p>';
    LANDSCAPERS.forEach(function (c) {
      h += '<div class="card row" style="cursor:default"><img src="' + thumb(c[3]) + '" alt=""><div style="flex:1"><b>' + c[0] + '</b><span>Example · ' + c[1] + '<br>' + c[2] + '</span></div></div>';
    });
    h += '<div class="p-h2">Community <span class="tag beta">Coming later</span></div>';
    [['Saturday field circle', 'All ages, step-free route', 79], ['Binocular lending shelf', 'Borrow a pair for a month', 18]].forEach(function (c) {
      h += '<div class="card row" style="cursor:default"><img src="' + thumb(c[2]) + '" alt=""><div style="flex:1"><b>' + c[0] + '</b><span>Example · ' + c[1] + '</span></div><button class="btn small ghost" data-act="toast" data-msg="This is a preview, so nothing is sent.">Join</button></div>';
    });
    return h + '</div>';
  };
  V.guidepage = function (id) {
    var g = GUIDES[id];
    return '<div class="pad">' + backBtn('Explore') + '<div class="p-h">' + g[0] + '</div><p>' + g[1] + '</p><p class="p-sm">This guide names no shops and has no paid links.</p></div>';
  };

  V.you = function () {
    var r = rank(), h = '<div class="pad"><div class="p-h">You</div>' + ptsStrip() + '<div class="card"><div class="list-row"><span>Courses</span><b>' + (picks().length ? picks().map(function (id) { return subj(id).name; }).join(', ') : 'None yet') + '</b></div><div class="list-row"><span>Experience</span><b>' + ['Beginner', 'Casual', 'Experienced', 'Professional'][S.level] + '</b></div><div class="list-row"><span>Region</span><b>' + (reg(S.region) ? esc(reg(S.region).name) : 'Not set') + '</b></div><div class="list-row" style="border:0"><span>Sessions</span><b>' + S.minutes + ' min' + (S.home ? ' · home or seated' : '') + '</b></div></div>';
    if (picked('birds') || r) {
      h += '<div class="p-h2">Bird course ranks</div><div class="card">';
      RANKS.forEach(function (k, i) { var got = k[1].every(function (n) { return unitDone(units('birds')[n - 1]); }); h += '<div class="list-row"' + (i === RANKS.length - 1 ? ' style="border:0"' : '') + '><span>' + (got ? '★ ' : '') + k[0] + '</span><b class="p-sm">Unit' + (k[1].length > 1 ? 's ' : ' ') + k[1].join(' and ') + '</b></div>'; });
      h += '</div>';
    }
    h += '<p class="p-sm">A lesson earns 10 points, a review card earns 5 and a walk earns 25. Points and ranks only keep score. They never lock anything.</p>';
    h += '<div class="p-h2">Journal</div>';
    if (!S.journal.length) h += '<p class="p-sm">Lines you write after a field mission or walk land here. They never leave the phone.</p>';
    S.journal.slice().reverse().forEach(function (j) { h += '<div class="card"><b>' + esc(j.t) + '</b><p class="p-sm" style="margin:4px 0 0">' + esc(j.m) + ' · ' + esc(j.d) + '</p></div>'; });
    return h + '<button class="btn ghost" data-act="replay">Replay setup</button><button class="btn ghost" data-act="reset">Reset this demo</button><p class="p-sm">Resetting also locks Level 2 again, so the unlock can be shown from the start. Wildway is a provisional proof of concept. Its facts carry sources and are checked by automated review, not by a named expert. The illustrations are AI illustrations.</p></div>';
  };

  /* ---------- catalog courses (generated by tools/wildway/build_catalog.py) ----------
     catalog.js lists every course with its tier, tags and unit outline. Each course's full text
     sits in courses/<id>.js and loads only when someone opens that course, from this same site. */
  var LOADING = {}, FAILED = {};
  function bundle(cid) {
    var B = window.WILDWAY_BUNDLES || {}, c = course(cid);
    if (B[cid]) return B[cid];
    if (!c || !c.bundle || c.bundle.global || c.access.tier !== 'free') return null;
    if (!LOADING[cid] && !FAILED[cid]) {
      if (!/^courses\/[a-z]+\.js$/.test(c.bundle.src)) { FAILED[cid] = 1; return null; }
      LOADING[cid] = 1;
      var sc = document.createElement('script');
      sc.src = c.bundle.src + '?v=' + c.bundle.sha256;
      sc.onload = function () { LOADING[cid] = 0; if (!(window.WILDWAY_BUNDLES || {})[cid]) FAILED[cid] = 1; render(); };
      sc.onerror = function () { LOADING[cid] = 0; FAILED[cid] = 1; render(); };
      document.head.appendChild(sc);
    }
    return null;
  }
  function waiting(cid) {
    return '<div class="pad">' + backBtn() + '<p class="p-sm">' + (FAILED[cid] ? 'This course didn\'t load. Check your connection, then go back and open it again.' : 'Opening the course.') + '</p></div>';
  }
  function cunits(cid) { var c = course(cid); return c ? c.units : []; }
  function cunitMeta(cid, code) { return cunits(cid).filter(function (u) { return u.code === code; })[0]; }
  function cunitBody(cid, code) { var b = bundle(cid); return b ? b.units.filter(function (u) { return u.code === code; })[0] : null; }
  function cmark(u) { return u.kind === 'bonus' ? 'B' + u.n : String(u.n); }
  function cdone(u) { return u.lessons.filter(function (l) { return S.done[l.id]; }).length; }
  function clocked(u) { return u.level === 2 && !S.unlocked; }
  function srcName(cid, code) { var b = bundle(cid), s = b && b.sources[code]; return s ? s.text.replace(/ • /g, ', ') : code; }
  var EV = { disputed: 'Disputed or revised', popular: 'Popular account' };
  function claims(cid, list, cls) {
    return (list || []).map(function (c) {
      return '<div class="claim"><p class="' + (cls || 'ctext') + '">' + (EV[c.mark] ? '<span class="ev ev-' + c.mark + '">' + EV[c.mark] + '</span> ' : '') + esc(c.text) + '</p><p class="src">Source: ' + c.src.map(function (s) { return esc(srcName(cid, s)); }).join('; ') + '</p></div>';
    }).join('');
  }
  function table(rows) {
    if (!rows || !rows.length) return '';
    var h = '<div class="tbl"><table><thead><tr>' + rows[0].map(function (x) { return '<th>' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>';
    rows.slice(1).forEach(function (r) { h += '<tr>' + r.map(function (x) { return '<td>' + esc(x) + '</td>'; }).join('') + '</tr>'; });
    return h + '</tbody></table></div>';
  }
  function reveal(key, label, text) {
    return S.cshow[key] ? '<div class="note reveal"><p class="kind">' + label + '</p><p style="margin:0">' + esc(text) + '</p></div>' : '<button class="btn ghost" data-act="cshow" data-key="' + esc(key) + '">Show ' + label.toLowerCase() + '</button>';
  }
  var FIGURE = '<p class="p-sm">This exercise comes with a practice drawing that isn\'t on the website yet. Sketch your own from the description.</p>';
  var HAB = { garden: 'Gardens', park: 'Parks', street: 'Streets', woodland: 'Woodland', meadow: 'Meadows', wetland: 'Wetlands', freshwater: 'Rivers and lakes', coast: 'Coasts', ocean: 'Open sea', rock: 'Rock and stone' };
  function placeLine(c) {
    var r = c.tags.regions.indexOf('anywhere') > -1 ? 'Works anywhere' : 'Ten regions of North America';
    return r + ' · ' + c.tags.habitat.map(function (h) { return HAB[h] || h; }).join(', ');
  }

  function learnCatalog(s, c, h) {
    var core = c.units.filter(function (u) { return u.kind === 'core'; }).length, bonus = c.units.length - core;
    bundle(c.id);
    h += '<div class="banner"><img src="' + img(c.banner || c.plate) + '" alt=""><div class="cap"><span class="p-sm">The whole course</span><b>' + esc(c.title) + '</b><span class="p-sm">' + esc(c.subtitle) + '</span><span class="p-sm">' + core + ' units · ' + bonus + ' bonus units · ' + c.counts.lessons + ' lessons</span></div></div>';
    h += '<p class="p-sm" style="margin-top:0">' + (c.access.tier === 'paid' ? '<span class="tag beta">Paid</span> ' : '') + esc(placeLine(c)) + '</p>';
    h += '<button class="pillbtn" data-act="sheet">Change subject ▾</button>';
    var lv = 0, bonusShown = false;
    h += '<div class="trail">';
    c.units.forEach(function (u) {
      var locked = clocked(u), d = cdone(u), fin = d === u.lessons.length && S.done[u.id + '/boss'];
      if (u.kind === 'core' && u.level !== lv) { lv = u.level; h += '<div class="lvl"><b>Level ' + lv + ' · ' + (lv === 1 ? 'Foundation' : 'Course') + '</b><span>' + (lv === 1 ? 'Open to everyone' : locked ? 'Tap any unit to unlock it' : 'Unlocked') + '</span></div>'; }
      if (u.kind === 'bonus' && !bonusShown) { bonusShown = true; h += '<div class="lvl"><b>Bonus units</b><span>Optional, in any order</span></div>'; }
      h += '<button class="tstop unit' + (fin ? ' done' : '') + (locked ? ' later' : '') + '" data-act="cunit" data-c="' + c.id + '" data-u="' + u.code + '"><span class="mark">' + (fin ? '✓' : locked ? '🔒' : cmark(u)) + '</span><div><b>' + esc(u.t) + '</b><span class="p-sm">' + u.label + ' · ' + d + ' of ' + u.lessons.length + ' lessons</span></div><span class="chev">›</span></button>';
    });
    var wd = S.cwalk[c.id];
    h += '<div class="lvl"><b>Level 3 · Walk</b><span>The course ends outside</span></div>';
    h += '<button class="tstop unit' + (wd ? ' done' : '') + '" data-act="cwalk" data-c="' + c.id + '"><span class="mark">' + (wd ? '✓' : '★') + '</span><div><b>' + esc(c.walk.title) + '</b><span class="p-sm">Self-guided · 45 to 90 minutes · or seated: ' + esc(c.walk.seated) + '</span></div><span class="chev">›</span></button>';
    h += '</div><p class="p-sm">Every fact in this course shows its source. A few are marked as disputed or as a popular account, so you can see where the record is less settled. The course was drafted with AI and checked by automated review, not by a named expert.</p><button class="btn ghost" data-act="csources" data-c="' + c.id + '">All sources for this course</button>';
    return h;
  }

  V.cunit = function (r) {
    var c = course(r.c), m = cunitMeta(r.c, r.u), u = cunitBody(r.c, r.u);
    if (!u) return waiting(r.c);
    var f = u.flags || {}, all = cunits(r.c), i = all.indexOf(m), core = all.filter(function (x) { return x.kind === 'core'; }).length;
    var h = '<div class="pad">' + backBtn(c.title + ' course') + (m.art ? '<img class="uart" src="' + img(m.art) + '" alt="' + esc(ART_ALT[m.art] || '') + '"><p class="p-sm" style="margin:4px 0 0">AI illustration</p>' : '') + '<p class="p-sm" style="margin:6px 0 0">' + esc(c.title) + ' · ' + (m.kind === 'bonus' ? m.label + ', optional' : 'Level ' + m.level + ' · Unit ' + m.n + ' of ' + core) + '</p><div class="p-h">' + esc(u.title) + '</div>';
    h += '<p class="kind">Before the lessons</p><p class="ctext q">' + esc(u.prompt) + '</p>';
    if (f.before_guess) h += '<p class="note">Write one guess in pencil and leave room beside it for the observation that could change your mind. You come back to it after the boss question.</p>';
    if (u.notebook || u.notebook_table) {
      h += '<div class="p-h2">Your notebook</div><div class="card">' + (u.notebook_invented || f.invented ? '<p class="kind">Invented record for practice</p>' : '');
      if (u.notebook) h += '<p style="margin-top:0">' + esc(u.notebook) + '</p>';
      if (u.notebook_figure) h += FIGURE;
      h += table(u.notebook_table);
      if (f.table_prediction) h += '<p class="p-sm">Write your prediction before the lessons and leave room for a second record. You come back to this table in the case study.</p>';
      h += '</div>';
      if (u.notebook_answer) h += reveal(u.id + '/nb', 'Notebook answer', u.notebook_answer);
    }
    if (u.opening_answer) h += reveal(u.id + '/open', 'Model answer', u.opening_answer);
    if ((u.clue && u.clue.length) || u.clue_task) {
      h += '<div class="p-h2">A clue</div>' + claims(r.c, u.clue, 'p-body');
      if (u.clue_task) h += '<p>' + esc(u.clue_task) + '</p>';
      if (u.clue_task_figure) h += FIGURE;
    }
    h += '<div class="p-h2">Lessons</div>';
    u.lessons.forEach(function (l, j) {
      var dn = S.done[l.id];
      h += '<button class="card row" data-act="clesson" data-c="' + r.c + '" data-u="' + r.u + '" data-i="' + j + '"><span class="mark' + (dn ? ' gold' : '') + '">' + (dn ? '✓' : j + 1) + '</span><div><b>' + esc(l.title) + '</b><span>' + (dn ? 'Done · +10' : 'About five minutes') + '</span></div></button>';
    });
    h += '<div class="p-h2">Put it together</div>';
    h += '<button class="card row" data-act="ccase" data-c="' + r.c + '" data-u="' + r.u + '"><span class="mark' + (S.done[u.id + '/case'] ? ' gold' : ' dim') + '">' + (S.done[u.id + '/case'] ? '✓' : '?') + '</span><div><b>' + esc(u.case.title) + '</b><span>Case study</span></div></button>';
    h += '<button class="card row" data-act="cboss" data-c="' + r.c + '" data-u="' + r.u + '"><span class="mark' + (S.done[u.id + '/boss'] ? ' gold' : ' dim') + '">' + (S.done[u.id + '/boss'] ? '✓' : '★') + '</span><div><b>Boss question</b><span>One question that draws on the whole unit</span></div></button>';
    var p = all[i - 1], n = all[i + 1];
    h += '<div class="two" style="margin-top:14px">' + (p ? '<button class="btn ghost" data-act="cunit-nav" data-c="' + r.c + '" data-u="' + p.code + '">‹ ' + p.label + '</button>' : '<span></span>') + (n ? '<button class="btn ghost" data-act="cunit-nav" data-c="' + r.c + '" data-u="' + n.code + '">' + n.label + ' ›</button>' : '<span></span>') + '</div>';
    return h + '</div>';
  };

  function csteps(l) { var a = ['hook', 'points', 'task', 'check']; if (l.flashback) a.push('flashback'); a.push('big'); return a; }
  V.clesson = function (r) {
    var u = cunitBody(r.c, r.u);
    if (!u) return waiting(r.c);
    var l = u.lessons[r.i], st = csteps(l), k = st[S.cs], h = '<div class="pad">' + backBtn(cunitMeta(r.c, r.u).label);
    h += '<div class="progress"><i style="width:' + Math.round(Math.min(S.cs + 1, st.length) / st.length * 100) + '%"></i></div>';
    if (S.cs >= st.length) {
      var nx = u.lessons[r.i + 1];
      return h + '<div class="gold"><div class="medal">★</div><div class="p-h" style="margin:0">Lesson complete</div><p>+10 field points. Its quick check now comes back in Review.</p></div>' + (nx ? '<button class="btn" data-act="clesson" data-c="' + r.c + '" data-u="' + r.u + '" data-i="' + (r.i + 1) + '">Next: ' + esc(nx.title) + '</button>' : '<button class="btn" data-act="ccase" data-c="' + r.c + '" data-u="' + r.u + '">Go to the case study</button>') + '<button class="btn ghost" data-act="back">Back to ' + cunitMeta(r.c, r.u).label + '</button></div>';
    }
    var label = { hook: 'Start here', points: 'What we know', task: 'Your turn', check: 'Quick check', flashback: 'Looking back', big: 'The big idea' }[k];
    h += '<p class="kind">' + label + ' · Lesson ' + (r.i + 1) + ' of ' + u.lessons.length + '</p>';
    if (k === 'hook') {
      h += '<div class="p-h">' + esc(l.title) + '</div>' + (l.hook.length ? claims(r.c, l.hook) : '<p class="ctext">' + esc(l.hook_text || '') + '</p>');
      h += '<p class="note">Pause here and predict what comes next before you go on.</p>';
    } else if (k === 'points') h += claims(r.c, l.points);
    else if (k === 'task') h += '<p class="ctext">' + esc(l.task) + '</p><p class="p-sm">Paper and pencil are enough. Nothing you write leaves this page.</p>';
    else if (k === 'check') h += '<p class="ctext q">' + esc(l.check) + '</p><p class="p-sm">Answer in your head or on paper first.</p>' + reveal(l.id + '/check', 'Answer', l.answer);
    else if (k === 'flashback') h += '<p class="ctext q">' + esc(l.flashback) + '</p>' + reveal(l.id + '/fb', 'Answer', l.flashback_answer);
    else h += claims(r.c, l.big, 'ctext q');
    return h + '<button class="btn" data-act="c-next">' + (k === 'big' ? 'Finish the lesson' : 'Continue') + '</button></div>';
  };

  function bigIdea(u, id) { var c = null; u.lessons.forEach(function (l) { l.big.forEach(function (b) { if (b.id === id) c = b; }); }); return c; }
  V.ccase = function (r) {
    var u = cunitBody(r.c, r.u);
    if (!u) return waiting(r.c);
    var h = '<div class="pad">' + backBtn(cunitMeta(r.c, r.u).label) + '<p class="kind">Case study</p><div class="p-h">' + esc(u.case.title) + '</div>';
    if ((u.flags || {}).invented) h += '<p class="p-sm" style="margin-top:0">The records in this case are invented for practice.</p>';
    h += '<p class="ctext">' + esc(u.case.text) + '</p>' + claims(r.c, u.case.claims) + table(u.case.table);
    var rc = (u.recap || []).map(function (id) { return bigIdea(u, id); }).filter(Boolean);
    if (rc.length) h += '<div class="p-h2">What this unit gave you</div><div class="card"><ul class="recap">' + rc.map(function (c) { return '<li>' + esc(c.text) + '</li>'; }).join('') + '</ul></div>';
    h += '<p class="p-sm">Write your answer before you open the model answer.</p>' + reveal(u.id + '/case', 'Model answer', u.case_answer);
    return h + '<button class="btn" data-act="c-mark" data-key="' + u.id + '/case">' + (S.done[u.id + '/case'] ? 'Back to the unit' : 'Mark the case done') + '</button></div>';
  };
  V.cboss = function (r) {
    var u = cunitBody(r.c, r.u);
    if (!u) return waiting(r.c);
    var f = u.flags || {}, h = '<div class="pad">' + backBtn(cunitMeta(r.c, r.u).label) + '<p class="kind">Boss question</p><p class="ctext q">' + esc(u.boss) + '</p>';
    if (f.boss_two_answers) h += '<p class="note">Write your first answer, then defend a different one. Underline the observation that would help you choose between them.</p>';
    h += reveal(u.id + '/boss', 'Model answer', u.boss_answer);
    if (f.return_to_guess) h += '<p class="p-sm">Now go back to the guess you wrote at the start of the unit. What would you keep from it, and which detail would you look for next time?</p>';
    if (u.unit_flashback) {
      var m = /^(Unit \d+|Bonus \d+) (.*)$/.exec(u.unit_flashback);
      h += '<div class="p-h2">Looking back' + (m ? ' to ' + m[1] : '') + '</div><p>' + esc(m ? m[2] : u.unit_flashback) + '</p>' + reveal(u.id + '/ufb', 'Answer', u.unit_flashback_answer);
    }
    return h + '<button class="btn" data-act="c-mark" data-key="' + u.id + '/boss">' + (S.done[u.id + '/boss'] ? 'Back to the unit' : 'Finish the unit') + '</button></div>';
  };
  V.cwalk = function (r) {
    var c = course(r.c), b = bundle(r.c);
    if (!b) return waiting(r.c);
    var mode = S.walkMode === 'seated' ? 'seated' : 'field', w = b.walk[mode], h = '<div class="pad">' + backBtn(c.title + ' course') + '<p class="kind">Level 3 · Walk</p>';
    h += '<div class="seg" role="group" aria-label="Walk version"><button data-act="walk-mode" data-m="field" aria-pressed="' + (mode === 'field') + '">Outside</button><button data-act="walk-mode" data-m="seated" aria-pressed="' + (mode === 'seated') + '">Seated</button></div>';
    h += '<div class="p-h">' + esc(w.title) + '</div>' + (w.intro ? '<p>' + esc(w.intro) + '</p>' : '');
    if (mode === 'seated') h += '<p class="p-sm" style="margin-top:0">The seated version uses invented records, so you can do it at a table.</p>';
    w.parts.forEach(function (p, i) {
      h += '<div class="card"><p class="kind" style="margin:0 0 4px">' + (i + 1) + '. ' + esc(p.sub || '') + '</p><b class="walk-t">' + esc(p.t) + '</b><p style="margin-bottom:0">' + esc(p.x) + '</p>' + table(p.table) + '</div>';
    });
    h += S.cwalk[r.c] ? '<div class="gold"><div class="medal">★</div><div class="p-h" style="margin:0">Course complete</div><p>+25 field points. Your walk is in the journal.</p></div>' : '<button class="btn" data-act="cwalk-done" data-c="' + r.c + '">I finished the walk</button>';
    return h + '</div>';
  };
  V.csources = function (r) {
    var c = course(r.c), b = bundle(r.c);
    if (!b) return waiting(r.c);
    var h = '<div class="pad">' + backBtn(c.title + ' course') + '<div class="p-h">Sources</div><p class="p-sm" style="margin-top:0">Every fact in ' + esc(c.title.toLowerCase()) + ' points to one of these. Links open the original page.</p><div class="card">';
    Object.keys(b.sources).forEach(function (k, i, a) {
      var s = b.sources[k];
      h += '<div class="list-row"' + (i === a.length - 1 ? ' style="border:0"' : '') + '><span>' + (s.url ? '<a href="' + esc(s.url) + '" rel="noopener noreferrer">' + esc(s.text.replace(/ • /g, ', ')) + '</a>' : esc(s.text)) + '</span></div>';
    });
    return h + '</div></div>';
  };
  V.safety = function (id) {
    return '<div class="pad">' + backBtn() + '<div class="safety"><h3>Look, don\'t touch or taste</h3><p>Wildway teaches how fungi live and grow. It never tells you whether a fungus is safe to eat, and no picture can.</p><button class="btn" data-act="safe" data-id="' + id + '">I understand</button></div></div>';
  };

  /* ---------- render ---------- */
  var phone = document.getElementById('phone'), screen = document.getElementById('p-screen'), tabs = document.getElementById('p-tabs'), toastT;
  function render() {
    var h, r = top();
    if (S.onboard < 6) h = S.onboard === 0 ? V.welcome() : V.onboard();
    else if (r) h = r.k === 'sheet' ? V.learn() + V.sheet() : V[r.k](/^(unit|unlock|lesson|cunit|clesson|ccase|cboss|cwalk|csources)$/.test(r.k) ? r : r.id);
    else h = V[S.tab]();
    screen.innerHTML = h;
    var quiet = S.onboard < 6 || (r && /^(lesson|clesson|mission|reflect|walk)$/.test(r.k));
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
  function openCUnit(c, code) {
    var m = cunitMeta(c, code); if (!m) return;
    S.tab = 'learn'; S.subject = c; S.view = 'trail'; S.route = [];
    go(clocked(m) ? { k: 'unlock', c: c, u: code } : { k: 'cunit', c: c, u: code });
  }
  function finishLesson(id) {
    if (!S.done[id]) { S.done[id] = 1; S.pts += 10; S.review = 0; if (id === 'L-1B-2') { S.studied.blja = 1; S.studied.noca = 1; } }
  }

  phone.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]'); if (!el || !phone.contains(el)) return;
    if (el.dataset.stop && e.target === el) return;
    var a = el.dataset.act, d = el.dataset, keep = false;
    if (a === 'home') return;
    switch (a) {
      case 'ob-next': S.onboard++; break;
      case 'ob-skip': S.onboard = 6; S.tab = 'learn'; S.view = 'map'; S.route = []; break;
      case 'ob-done': S.onboard = 6; S.tab = 'learn'; S.view = 'trail'; S.subject = d.id; S.route = []; break;
      case 'ob-start': S.onboard = 6;
        if (d.id === 'birds') openUnit('birds', START[S.level]);
        else if (subj(d.id).safety && !S['safe_' + d.id]) { S.tab = 'learn'; S.subject = d.id; S.view = 'trail'; S.route = []; S.pendingUnit = { c: d.id, u: d.u }; go({ k: 'safety', id: d.id }); }
        else openCUnit(d.id, d.u); break;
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
      case 'subject': S.route = []; S.tab = 'learn'; var s = subj(d.id);
        if (!picked(d.id)) S.interests.push(d.id);
        S.subject = d.id; S.view = 'trail';
        if (s.safety && !S['safe_' + d.id]) go({ k: 'safety', id: d.id });
        else if (!s.live) go({ k: 'preview', id: d.id }); break;
      case 'safe': S['safe_' + d.id] = 1; var pu = S.pendingUnit; S.pendingUnit = null;
        if (pu && pu.c === d.id) openCUnit(pu.c, pu.u);
        else if (top() && top().k === 'safety') { S.route = []; S.subject = d.id; S.view = 'trail'; } break;
      case 'cunit': if (subj(d.c) && subj(d.c).safety && !S['safe_' + d.c]) { S.route = []; S.tab = 'learn'; S.pendingUnit = { c: d.c, u: d.u }; go({ k: 'safety', id: d.c }); } else openCUnit(d.c, d.u); break;
      case 'cunit-nav': back(); if (clocked(cunitMeta(d.c, d.u))) go({ k: 'unlock', c: d.c, u: d.u }); else go({ k: 'cunit', c: d.c, u: d.u }); break;
      case 'clesson': if (top() && top().k === 'clesson') back(); go({ k: 'clesson', c: d.c, u: d.u, i: +d.i }); S.cs = 0; break;
      case 'c-next': var cl = top(), cu = cunitBody(cl.c, cl.u); S.cs++; if (cu && S.cs >= csteps(cu.lessons[cl.i]).length) finishLesson(cu.lessons[cl.i].id); break;
      case 'cshow': S.cshow[d.key] = 1; keep = true; break;
      case 'ccase': if (top() && top().k === 'clesson') back(); go({ k: 'ccase', c: d.c, u: d.u }); break;
      case 'cboss': go({ k: 'cboss', c: d.c, u: d.u }); break;
      case 'c-mark': S.done[d.key] = 1; back(); break;
      case 'cwalk': S.route = []; S.tab = 'learn'; go({ k: 'cwalk', c: d.c }); break;
      case 'walk-mode': S.walkMode = d.m; break;
      case 'cwalk-done': if (!S.cwalk[d.c]) { S.cwalk[d.c] = 1; S.pts += 25; S.journal.push({ t: 'Finished the ' + course(d.c).title.toLowerCase() + ' walk.', m: bundle(d.c).walk[S.walkMode === 'seated' ? 'seated' : 'field'].title, d: new Date().toLocaleDateString() }); } keep = true; break;
      case 'csources': go({ k: 'csources', c: d.c }); break;
      case 'hab': S.hab = d.h; keep = true; break;
      case 'unit': openUnit(d.s, +d.n); break;
      case 'unit-nav': back(); go({ k: 'unit', s: d.s, n: +d.n }); break;
      case 'do-unlock': S.unlocked = true; S.route = [d.c ? { k: 'cunit', c: d.c, u: d.u } : { k: 'unit', s: d.s, n: +d.n }]; toast('Level 2 unlocked. No charge, no account.'); break;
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

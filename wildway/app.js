/* Wildway walkthrough: a clickable mock of the iPhone app's five tabs.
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
      intro: 'Most of a fungus lies out of sight as mycelium, a network of fine threads that grows through wood or soil. Mushrooms and shelf fungi are its fruiting bodies.',
      mission: { title: 'Fungi on fallen wood', time: 10, where: 'A wooded path', steps: ['Find a fallen log or branch that is visible from the path.', 'Compare two different growth forms on it without touching either one.', 'Record where and how each one attaches to the wood.'], alt: 'From home, make the same comparison using a photograph of fungi on wood.', prompt: 'Describe one growth form precisely enough that another observer could find it.' } },
    { id: 'invertebrates', name: 'Invertebrates', plate: 77,
      intro: 'Insects have six legs and three body parts: head, thorax and abdomen. Spiders have eight legs, so they are not insects.',
      mission: { title: 'Flower visitor observation', time: 5, where: 'A garden, park bed or window box', steps: ['Choose one flower in full sun.', 'Watch it for five minutes.', 'Record each visitor that lands, how long it stays and which part of the flower it visits.'], alt: 'A flowering potted plant by an open window can be used instead.', prompt: 'Which visitor stayed longest, and which part of the flower did it visit?' } },
    { id: 'mammals', name: 'Mammals', plate: 62,
      intro: 'Many mammals are most active at dawn, dusk or night, so their tracks, trails and chew marks are often easier to find than the animals themselves.',
      mission: { title: 'Tracks and other signs', time: 10, where: 'Mud, snow, sand or a dusty path', steps: ['Walk slowly along an edge, such as a path, fence line or shoreline.', 'Look on the ground for prints and on plants for chewed tips.', 'Sketch one sign and leave it as you found it.'], alt: 'From a window, look for worn paths across a lawn or along a fence.', prompt: 'Which animal most likely made the sign, and what evidence supports that identification?' } },
    { id: 'herps', name: 'Reptiles & amphibians', plate: 64,
      intro: 'Frogs and salamanders are amphibians, with thin, moist skin. Snakes, lizards and turtles are reptiles, with dry, scaly skin.',
      mission: { title: 'Shelter site comparison', time: 10, where: 'A park edge or garden', steps: ['Find a sunny rock and a shady patch of leaf litter.', 'Hold a hand above each to compare the air temperature. Observe only: do not lift, handle or wade.', 'Record which site would warm first in the morning.'], alt: 'Compare the sunny and shady sides of a wall or balcony.', prompt: 'Which site would warm first, and which would stay damp longer?' } },
    { id: 'marine', name: 'Marine life', plate: 67,
      intro: 'Tide pools are rock basins that keep seawater when the tide goes out. Animals in them cope with changing temperature and saltiness until the sea returns.',
      mission: { title: 'Tide pool survey', time: 20, where: 'A rocky shore at low tide, from above the tide line', steps: ['Check the tide table before you go, and keep the waves in view at all times.', 'Stay on dry rock above the water and look down into one pool.', 'Count the distinct body forms you can see without touching anything.'], alt: 'From home, count the distinct body forms in a photograph of a tide pool.', prompt: 'Which organisms moved during your observation, and which stayed attached?' } },
    { id: 'geology', name: 'Geology', plate: 66,
      intro: 'Many rocks form in layers. In undisturbed layers, the ones lower down are generally older than the ones above.',
      mission: { title: 'Layers in exposed rock', time: 10, where: 'A road cut seen from the sidewalk, or a stone wall', steps: ['Stand somewhere safe, back from traffic or edges.', 'Count the distinct layers you can see.', 'Record which layer is thickest and which differs most in color.'], alt: 'Building stone and countertops often show layers too.', prompt: 'Which layer is probably the oldest, and what is your reasoning?' } },
    { id: 'ecology', name: 'Ecology', plate: 65,
      intro: 'A microhabitat is a small patch with its own conditions. The shady side of a wall can be cooler and damper than the sunny side a step away.',
      mission: { title: 'Microhabitat comparison', time: 10, where: 'Any wall, tree or fence with a sunny and a shady side', steps: ['Stand on the sunny side, then the shady side.', 'Compare warmth, dampness and what is growing.', 'Record one difference that you could measure again next week.'], alt: 'Two windowsills, one sunny and one shady, can be used instead.', prompt: 'Which organisms grew on one side but not on the other?' } }
  ];
  var BIRD_MISSION = { title: 'Repeated phrases in bird song', time: 10, where: 'A woodland edge, courtyard or park', steps: ['Stand or sit a few meters from trees or shrubs.', 'Listen for one phrase that repeats, then for a different call.', 'Count the phrases. Leave any sound you cannot identify unnamed.'], alt: 'Open a window for ten minutes and do the same.', prompt: 'Which sounds did you notice on the second listen that you missed on the first?' };
  var SPECIES = [
    { id: 'blja', name: 'Blue Jay', sci: 'Cyanocitta cristata', pic: { n: 83 }, marks: ['Crest', 'Black necklace', 'Barred blue wings', 'White wing patches'], look: 'Northern Cardinal. It also has a crest, but it is red, with a thick orange-red bill and no necklace.' },
    { id: 'noca', name: 'Northern Cardinal', sci: 'Cardinalis cardinalis', pic: { n: 85, crop: 'card' }, marks: ['Crest', 'Thick orange-red bill', 'Black face (male)'], look: 'Summer Tanager. Males are also red, but they have no crest and no black face.' },
    { id: 'bcch', name: 'Black-capped Chickadee', sci: 'Poecile atricapillus', pic: { n: 85, crop: 'chick' }, marks: ['Black cap and bib', 'White cheeks', 'Gray back'], look: 'Carolina Chickadee. The two are very similar, but a Black-capped shows brighter white edges on its wing feathers.' },
    { id: 'lbdo', name: 'Long-billed Dowitcher', sci: 'Limnodromus scolopaceus', pic: { n: 86 }, marks: ['Long straight bill', 'Rusty underparts in breeding plumage', 'White wedge up the back in flight'], look: 'Short-billed Dowitcher. The two look nearly identical, and the call is the surest way to tell them apart.' }
  ];
  var RG = window.WILDWAY_REGIONS || { regions: [], totals: {} };
  function reg(id) { return RG.regions.filter(function (r) { return r.id === id; })[0]; }
  var C = window.WILDWAY_COURSE || { birds: [], plants: [], fish: [], play: {} };
  var CAT = window.WILDWAY_CATALOG || { courses: [] };
  function course(id) { return CAT.courses.filter(function (c) { return c.id === id && c.format === 'lessons'; })[0]; }
  SUBJECTS.forEach(function (s) { if (course(s.id)) s.live = true; });
  ['plants', 'fish'].forEach(function (k) { (C[k] || []).forEach(function (u) { u.stops.forEach(function (st) { st.lessons.forEach(function (l) { l.id = k + ':' + l.id; }); }); }); });
  var KIND = { arrive: 'Setting', listen: 'Listen', look: 'Look', discover: 'Prediction', rule: 'Mechanism', story: 'Evidence', pin: 'Field task' };
  var RANKS = [['Backyard Listener', [1]], ['Field Listener', [2, 3]], ['Hawk Watcher', [4]], ['Song Student', [5]], ['Nest Finder', [6]], ['Migration Tracker', [7]], ['Shore Naturalist', [8]], ['Field Naturalist', [9, 10]]];
  var START = [1, 1, 5, 7];
  var START_WHY = ['Unit 1 begins at a backyard feeder, with listening.', 'Unit 1 begins at a backyard feeder. The units can be taken in any order.', 'Experienced birders can skip the basics. Song School is where the course moves from naming birds to how birds work.', 'Every unit is open, and every fact cites its source. Unit 7, Migration, shows the depth of the course.'];
  var ART = { 'L-1B-2': 59, 'L-1C-1': 59, 'L-5B-1': 74, 'L-7B-2': 58, 'L-10B-2': 57 };
  var BANNER = { birds: 59, plants: 56, fish: 58 };
  /* Plant and ecology art added 2026-12: plate number to alt text. */
  var ART_ALT = { 87: 'Painted oak tree in open grassland', 88: 'Painted maple leaf with paired winged fruits', 89: 'Painted maple leaf beside a twig with buds', 90: 'Painted purple coneflower with a monarch butterfly', 91: 'Painted purple coneflower with a bumblebee', 92: 'Painted coneflower, black-eyed Susan and aster with a monarch', 93: 'Painted sunflower with a honeybee', 94: 'Painted dandelion seed head releasing seeds', 95: 'Painted dandelion, maple fruit and acorn', 96: 'Painted seedling with its roots in soil', 97: 'Painted bean seedling growing from its seed', 98: 'Painted white trillium on a woodland floor', 99: 'Painted woodland floor with ferns, trillium and fungi on a log', 100: 'Painted oak leaves turning red and orange', 101: 'Painted pea plant with tendrils, flowers and a pod' };
  var START_WHY_C = ['Unit 1 introduces the foundations of the subject.', 'Unit 1 introduces the foundations. The units can be taken in any order.', 'Experienced learners can skip the first two units. Level 2 begins at Unit 3.', 'Every unit is open, and every fact cites its source. Unit 3 is a representative sample of the course.'];
  var WALK = { title: 'The bird walk', time: '45 to 90 minutes', where: 'Any park, street or shoreline path', items: [
    ['Hear one bird make two different sounds.', 'Listen from an open window.', 1],
    ['Find one bird on a trunk and one in the canopy.', 'From a window, find one bird low and one high.', 2],
    ['Watch a bird feed at water and record whether it dabbles, dives or stabs.', 'Watch any bird feed and describe its method.', 3],
    ['Compare two wing shapes overhead.', 'Watch the sky from a window or bench.', 4],
    ['Choose one song and count how many times it repeats in one minute.', 'Do the same from a doorway.', 5],
    ['Find a nest, or a bird carrying nest material, and watch from a distance.', 'Check a ledge, gutter or hedge visible from home.', 6],
    ['Identify one bird here that leaves for part of the year.', 'Use the range notes in the Field Guide.', 7],
    ['Watch a flock turn, or birds share a perch.', 'Pigeons and sparrows qualify.', 9]] };

  /* ---------- state ---------- */
  var S;
  function fresh() {
    return { onboard: 0, tab: 'learn', route: [], view: 'map', subject: '', interests: [], level: 0, minutes: 10, home: false, region: '', mapSel: '',
      done: {}, pts: 0, unlocked: false, li: 0, lq: 0, lans: {}, walk: {}, walkDone: false, mission: 'none', journal: [], seen: {}, flipped: false, cs: 0, pendingUnit: null, cshow: {}, cwalk: {}, walkMode: 'field', hab: '',
      sched: {}, decks: [], log: [], rv: 'due', rdeck: '', gf: 'all', psub: '', peco: '', pedit: false, gq: {}, gs: 0, gplan: null };
  }
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s === 'object') return Object.assign(fresh(), s); } catch (e) {} return fresh(); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  S = load();
  S.interests = S.interests.filter(function (id) { return SUBJECTS.some(function (x) { return x.id === id; }); });
  if (!SUBJECTS.some(function (x) { return x.id === S.subject; })) S.subject = S.interests[0] || '';
  /* Older saves: Field Guide and Explore were tabs, and Seen was keyed by a short bird code. */
  if (S.tab === 'guide') { S.tab = 'review'; S.rv = 'guide'; }
  if (S.tab === 'explore') S.tab = 'near';
  ['blja', 'noca', 'bcch', 'lbdo'].forEach(function (k) { var t = { blja: 'taxon:cyanocitta-cristata', noca: 'taxon:cardinalis-cardinalis', bcch: 'taxon:poecile-atricapillus', lbdo: 'taxon:limnodromus-scolopaceus' }[k]; if (S.seen[k]) { S.seen[t] = 1; delete S.seen[k]; } });
  if (['learn', 'review', 'near', 'garden', 'you'].indexOf(S.tab) < 0) S.tab = 'learn';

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

  function mapHtml(sel) {
    var r = reg(sel), t = '';
    if (r) {
      var b = r.box, k = Math.max(1, Math.min(2.6, 0.62 * Math.min(RG.w / (b[2] - b[0]), RG.h / (b[3] - b[1])))),
        cx = Math.min(RG.w - RG.w / (2 * k), Math.max(RG.w / (2 * k), (b[0] + b[2]) / 2)),
        cy = Math.min(RG.h - RG.h / (2 * k), Math.max(RG.h / (2 * k), (b[1] + b[3]) / 2));
      t = ' style="transform:scale(' + k.toFixed(2) + ') translate(' + ((RG.w / 2 - cx) / RG.w * 100).toFixed(1) + '%,' + ((RG.h / 2 - cy) / RG.h * 100).toFixed(1) + '%)"';
    }
    var h = '<div class="map"><div class="in"' + t + '><img src="img/map-na-800.webp" alt="Painted map of North America. Regions with courses are in color; the rest is gray."><svg viewBox="0 0 ' + RG.w + ' ' + RG.h + '" data-act="map-miss">';
    RG.regions.forEach(function (x) { h += '<path class="rg' + (x.id === sel ? ' on' : '') + '" d="' + x.d + '" data-act="map-pick" data-id="' + x.id + '" role="button" tabindex="0" aria-label="' + esc(x.name) + '" aria-pressed="' + (x.id === sel) + '"><title>' + esc(x.name) + '</title></path>'; });
    return h + '</svg></div>' + (r ? '<button class="map-out" data-act="map-clear">Show the whole map</button>' : '') + '</div>';
  }
  function regionCard(r) {
    var h = '<div class="card region"><img src="' + r.cover + '-800.webp" alt="Painted landscape of the ' + esc(r.name) + '"><div class="pad2"><div class="p-h" style="margin:0">' + esc(r.name) + '</div><p class="p-sm">' + esc(r.about) + '</p>';
    [['birds', 'bird']].forEach(function (j) {
      var n = r.n[j[0]], t = RG.totals[j[0]];
      if (n) h += '<button class="card row" data-act="subject" data-id="' + j[0] + '"><img src="' + thumb(subj(j[0]).plate) + '" alt=""><div><b>' + subj(j[0]).name + '</b><span>' + (n === t ? 'All ' + t : n + ' of ' + t) + ' places in the ' + j[1] + ' course have their species here</span></div></button>';
    });
    var any = CAT.courses.filter(function (c) { return c.format === 'lessons' && (c.tags.regions.indexOf(r.id) > -1 || c.tags.regions.indexOf('anywhere') > -1); });
    if (any.length) h += '<p class="p-sm" style="margin:10px 0 4px">These ' + any.length + ' courses apply in this region and in every other:</p><div class="chips">' + any.map(function (c) { return '<button class="chip" data-act="subject" data-id="' + c.id + '">' + esc(subj(c.id) ? subj(c.id).name : c.title) + '</button>'; }).join('') + '</div>';
    h += S.region === r.id ? '<p class="p-sm">This is your region. Near me and Garden use it.</p>' : '<button class="btn ghost" data-act="my-region" data-id="' + r.id + '">Make this my region</button>';
    return h + '</div></div>';
  }

  /* ---------- screens ---------- */
  var V = {};
  V.onboard = function () {
    var n = S.onboard, h = '<div class="pad"><div class="progress"><i style="width:' + (n * 20) + '%"></i></div>';
    if (n === 1) {
      h += '<div class="p-h">Subjects</div><p class="p-sm">Choose one or more subjects. The course for the first one you choose opens first.</p><div class="grid2">';
      SUBJECTS.forEach(function (s) {
        var on = S.interests.indexOf(s.id) > -1;
        h += '<button class="sub-tile" data-act="interest" data-id="' + s.id + '" aria-pressed="' + on + '" style="' + (on ? 'outline:3px solid var(--forest)' : '') + '"><img src="' + thumb(s.plate) + '" alt=""><span>' + s.name + (S.interests[0] === s.id ? ' <i class="tag live">First</i>' : '') + (s.live ? '' : ' <i class="tag">Preview</i>') + '</span></button>';
      });
      h += '</div>' + (S.interests.length ? '<button class="btn" data-act="ob-next">Next: Experience level</button>' : '<button class="btn" disabled>Choose at least one subject</button>') + '<button class="btn ghost" data-act="ob-skip">Skip setup</button>';
    } else if (n === 2) {
      h += '<div class="p-h">Experience level</div>';
      ['Beginner', 'Casual observer', 'Experienced naturalist', 'Professional or educator'].forEach(function (l, i) {
        h += '<button class="choice" data-act="level" data-i="' + i + '" aria-pressed="' + (S.level === i) + '">' + l + '</button>';
      });
      h += '<button class="btn" data-act="ob-next">Next: Session length and access</button>';
    } else if (n === 3) {
      h += '<div class="p-h">Session length and access</div><p class="p-sm">Choose a typical session length.</p>';
      [5, 10, 20].forEach(function (m) { h += '<button class="choice" data-act="minutes" data-m="' + m + '" aria-pressed="' + (S.minutes === m) + '">' + m + ' minutes</button>'; });
      h += '<label class="switch">I will do most field missions from home or seated<input type="checkbox" data-act="home"' + (S.home ? ' checked' : '') + '></label><button class="btn" data-act="ob-next">Next: Region</button>';
    } else if (n === 4) {
      var rr = reg(S.region);
      h += '<div class="p-h">Region</div><p class="p-sm">Select your region on the map. Wildway never reads your location; the region is set only by your choice. Near me and Garden use it.</p>' + mapHtml(S.region);
      h += '<p class="p-sm">' + (rr ? esc(rr.name) + ' is selected. Near me and Garden will use it.' : 'The colored regions have a regional bird course. Every course can be taken in any region, so this step is optional.') + '</p>';
      h += '<button class="btn" data-act="ob-next">' + (rr ? 'Next: First unit' : 'Skip the region for now') + '</button>';
    } else {
      var first = picks()[0] || 'birds', rest = picks().slice(1), fc = course(first);
      if (fc) {
        var sc = cunitMeta(first, startCode(fc)), core = fc.units.filter(function (u) { return u.kind === 'core'; });
        h += '<div class="p-h">Your course</div><p class="p-sm">' + esc(fc.title) + ' has ' + core.length + ' units, ' + (fc.units.length - core.length) + ' optional bonus units and a closing walk. The units can be taken in any order.</p><div class="card">';
        core.forEach(function (u) { h += '<div class="list-row' + (u.code === sc.code ? ' pick' : '') + '"><span>' + u.n + '. ' + esc(u.t) + '</span>' + (u.code === sc.code ? '<b class="tag live">First unit</b>' : '') + '</div>'; });
        h += '</div><p>The suggested first unit is Unit ' + sc.n + ', ' + esc(sc.t) + '. ' + START_WHY_C[S.level] + '</p>';
        h += '<button class="btn" data-act="ob-start" data-id="' + first + '" data-u="' + sc.code + '">Open Unit ' + sc.n + '</button>';
      } else {
        var su = units('birds')[START[S.level] - 1];
        h += '<div class="p-h">Your course</div><p class="p-sm">The bird course has ten units. It begins at a backyard feeder and ends with conservation, and the units can be taken in any order.</p><div class="card">';
        units('birds').forEach(function (u) { h += '<div class="list-row' + (u.n === su.n ? ' pick' : '') + '"><span>' + u.n + '. ' + esc(u.t) + '</span>' + (u.n === su.n ? '<b class="tag live">First unit</b>' : '') + '</div>'; });
        h += '</div><p>The suggested first unit is Unit ' + su.n + ', ' + esc(su.t) + '. ' + START_WHY[S.level] + '</p><button class="btn" data-act="ob-start" data-id="birds">Open Unit ' + su.n + '</button>';
      }
      h += '<button class="btn ghost" data-act="ob-done" data-id="' + first + '">View the course outline</button>';
      if (rest.length) h += '<p class="p-sm">You also chose ' + rest.map(function (id) { return subj(id).name.toLowerCase(); }).join(' and ') + '. Each one has its own row in Right Now.</p>';
    }
    return h + '</div>';
  };
  V.welcome = function () {
    return '<div class="pad"><div class="full"><img src="' + img(78) + '" alt="A painted trail toward a mountain valley"></div><div class="p-h">Wildway</div><p>Get back out into the real world. Short lessons on the organisms, rocks and ecosystems around you, each followed by a field task outdoors or at a window.</p><button class="btn" data-act="ob-next">Set up your courses</button><p class="p-sm" style="text-align:center">No account is required, and the app works offline.</p></div>';
  };

  V.learn = function () {
    var s = subj(S.subject), us = s ? units(s.id) : [], start = START[S.level], h = '<div class="pad"><div class="seg" style="grid-template-columns:1fr 1fr 1fr" role="group" aria-label="Learn view"><button data-act="view" data-v="map" aria-pressed="' + (S.view === 'map') + '">Map</button><button data-act="view" data-v="now" aria-pressed="' + (S.view === 'now') + '">Right Now</button><button data-act="view" data-v="trail" aria-pressed="' + (S.view === 'trail') + '">Trail</button></div>';
    if (S.view === 'map') {
      var sel = S.mapSel || S.region;
      h += '<div class="p-h" style="margin-top:0">Course map</div>' + mapHtml(sel);
      if (reg(sel)) h += regionCard(reg(sel));
      else h += '<p>Select a region to see the courses available there. Colored regions have courses; gray regions have none yet.</p><p class="p-sm">Every course can also be taken from any location, and each field mission has a version that can be done at home.</p>';
      return h + '</div>';
    }
    if (S.view === 'now') {
      var pk = picks();
      h += '<div class="p-h">Right Now</div><div class="p-h2" style="margin-top:0">' + (S.pts ? 'Units in progress' : 'Suggested first unit') + '</div>';
      if (!pk.length) h += '<div class="card"><p style="margin-top:0">No course is selected yet.</p><button class="btn" data-act="sheet">Choose a course</button></div>';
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
      if (picked('birds')) h += '<div class="p-h2">In season' + (reg(S.region) ? ' in the ' + esc(reg(S.region).name) : '') + '</div><button class="card row" data-act="lesson" data-id="L-1B-2"><img src="' + thumb(83) + '" alt=""><div><b>Red and blue</b><span>Garden hedge and lawn · Blue Jays are present all year in much of eastern North America.</span></div></button>';
      var due = dueIds('').length;
      h += '<div class="p-h2">Today\'s review</div><button class="card row" data-act="tab" data-t="review"><img src="' + thumb(74) + '" alt=""><div><b>' + (due ? due + ' cards due' : 'Nothing due yet') + '</b><span>' + (due ? 'From ' + decks().length + (decks().length === 1 ? ' deck' : ' decks') : 'Each finished lesson adds its check question here') + '</span></div></button>';
      if (S.mission === 'deferred') h += '<div class="p-h2">Saved field mission</div><button class="card row" data-act="open-mission" data-id="birds"><img src="' + thumb(59) + '" alt=""><div><b>' + BIRD_MISSION.title + '</b><span>Field mission · ' + mins(BIRD_MISSION.time) + '</span></div></button>';
      return h + '</div>';
    }
    if (!s) {
      h += '<div class="p-h" style="margin-top:0">Courses</div><p class="p-sm">Every course can be taken in any region. The bird course is also set in ten regions of North America.</p>';
    } else if (s.id !== 'birds' && course(s.id)) {
      h = learnCatalog(s, course(s.id), h);
    } else {
    var nl = 0; us.forEach(function (u) { nl += lessonsOf(u).length; });
    h += '<div class="banner"><img src="' + img(BANNER[s.id]) + '" alt=""><div class="cap"><span class="p-sm">Course overview</span><b>' + esc(s.name) + '</b><span class="p-sm">' + us.length + ' units · ' + us.length * 3 + ' places · ' + nl + ' lessons</span></div></div>';
    if (s.id === 'birds') h += ptsStrip();
    h += '<button class="pillbtn" data-act="sheet">Change subject ▾</button>';
    var lv = 0;
    h += '<div class="trail">';
    us.forEach(function (u) {
      var L = levelOf(u.n), locked = L === 2 && !S.unlocked, d = doneCount(u), tot = lessonsOf(u).length, fin = unitDone(u);
      if (L !== lv) { lv = L; h += '<div class="lvl"><b>Level ' + L + ' · ' + (L === 1 ? 'Foundation' : 'Course') + '</b><span>' + (L === 1 ? 'Open to everyone' : locked ? 'Select any unit to unlock this level' : 'Unlocked') + '</span></div>'; }
      var isStart = s.id === 'birds' && u.n === start && !S.pts;
      h += '<button class="tstop unit' + (fin ? ' done' : '') + (locked ? ' later' : '') + '" data-act="unit" data-s="' + s.id + '" data-n="' + u.n + '"><span class="mark">' + (fin ? '✓' : locked ? '🔒' : u.n) + '</span><div>' + (isStart ? '<span class="tag live">Suggested first unit</span>' : '') + '<b>' + esc(u.t) + '</b><span class="p-sm">' + u.stops.map(function (x) { return esc(x.t); }).join(' · ') + '</span><span class="p-sm">' + d + ' of ' + tot + ' lessons' + (s.id === 'birds' && playable(u).length ? ' · ' + playable(u).length + ' available in this demo' : '') + '</span></div><span class="chev">›</span></button>';
    });
    h += '<div class="lvl"><b>Level 3 · Walk</b><span>A closing field walk</span></div>';
    h += '<button class="tstop unit' + (S.walkDone ? ' done' : '') + '" data-act="' + (s.id === 'birds' ? 'walk' : 'toast') + '" data-msg="Each course ends with its own walk. The demo plays the bird walk."><span class="mark">' + (S.walkDone && s.id === 'birds' ? '✓' : '★') + '</span><div><b>' + (s.id === 'birds' ? WALK.title : 'The ' + s.name.toLowerCase() + ' walk') + '</b><span class="p-sm">Self-guided · 45 to 90 minutes · every step has an at-home version</span></div><span class="chev">›</span></button>';
    h += '</div><p class="p-sm">The units can be taken in order or in any sequence. Points record progress and lock nothing.</p>';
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
    if (setBy('set:unit:birds/U' + (u.n < 10 ? '0' : '') + u.n)) h += '<button class="btn small ghost" data-act="pick" data-id="set:unit:birds/U' + (u.n < 10 ? '0' : '') + u.n + '">Add this unit\'s quiz cards to a deck</button>';
    var n = u.n, len = units(r.s).length;
    h += '<div class="two" style="margin-top:14px">' + (n > 1 ? '<button class="btn ghost" data-act="unit-nav" data-s="' + r.s + '" data-n="' + (n - 1) + '">‹ Unit ' + (n - 1) + '</button>' : '<span></span>') + (n < len ? '<button class="btn ghost" data-act="unit-nav" data-s="' + r.s + '" data-n="' + (n + 1) + '">Unit ' + (n + 1) + ' ›</button>' : '<span></span>') + '</div>';
    return h + '</div>';
  };
  V.unlock = function (r) {
    var cm = r.c && cunitMeta(r.c, r.u), u = cm ? { t: cm.t } : units(r.s)[r.n - 1], tot = cm ? course(r.c).counts.core : units(r.s).length;
    var go2 = cm ? 'data-c="' + r.c + '" data-u="' + r.u + '"' : 'data-s="' + r.s + '" data-n="' + r.n + '"';
    return V.learn() + '<div class="sheet" data-act="close-sheet"><div role="dialog" aria-label="Unlock the course" data-stop="1"><span class="tag beta">Demo</span><div class="p-h" style="margin-top:8px">Level 2 · The full course</div><p>Level 2 contains Units 3 to ' + tot + (cm ? ', the bonus units' : '') + ', every field mission and the closing walk. The unit you selected is <b>' + esc(u.t) + '</b>.</p><p class="note">If a course is ever sold, payment would be requested on this screen. In this demo the unlock is free.</p><button class="btn" data-act="do-unlock" ' + go2 + '>Unlock Level 2 at no cost</button><button class="btn ghost" data-act="close-sheet">Not now</button></div></div>';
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
      if (c.cap) h += '<p class="kind">Sound</p><p class="p-sm" style="margin-top:0">' + esc(c.cap) + ' The app plays a real, credited recording; this page has no audio.</p>';
      if (c.s.length) h += '<p class="src">Source: ' + c.s.map(esc).join(', ') + '</p>';
      return h + '<button class="btn" data-act="l-next">' + (c.k === 'arrive' ? 'Begin the lesson' : 'Next card') + '</button></div>';
    }
    if (S.lq < L.qs.length) {
      var Q = L.qs[S.lq], a = S.lans[S.lq];
      h += '<p class="kind">Recall ' + (S.lq + 1) + ' of ' + L.qs.length + '</p><p class="ctext q">' + esc(Q.p) + '</p>';
      Q.o.forEach(function (o, i) { h += '<button class="choice' + (a === undefined ? '' : i === Q.a ? ' right' : a === i ? ' wrong' : '') + '" data-act="l-ans" data-i="' + i + '"' + (a !== undefined ? ' disabled' : '') + '>' + esc(o) + '</button>'; });
      if (a !== undefined) h += '<button class="btn" data-act="l-qnext">' + (S.lq + 1 < L.qs.length ? 'Next question' : 'Finish the lesson') + '</button>';
      return h + '</div>';
    }
    var rk = rank();
    return h + '<div class="gold"><div class="medal">★</div><div class="p-h" style="margin:0">Lesson complete</div><p>+10 field points.' + (L.birds.length ? ' ' + L.birds.map(esc).join(' and ') + (L.birds.length > 1 ? ' are' : ' is') + ' now in the Field Guide.' : '') + '</p>' + (rk ? '<p><b>Rank: ' + rk + '</b><br><span class="p-sm">In the app, a rank requires every lesson in the unit. This demo counts only the lessons available here.</span></p>' : '') + '</div>' + nearBox('birds/U' + (L.unit < 10 ? '0' : '') + L.unit, 'birds') + '<button class="btn" data-act="open-mission" data-id="birds">Open the field mission</button><button class="btn ghost" data-act="l-exit">Back to Unit ' + L.unit + '</button></div>';
  };
  V.walk = function () {
    var n = 0, h = '<div class="pad">' + backBtn('Birds course') + '<p class="kind">Level 3 · Walk</p><div class="p-h">' + WALK.title + '</div><p class="p-sm" style="margin-top:0">' + WALK.time + ' · ' + WALK.where + ' · self-guided, offline</p><p>The walk lists eight observations, each drawn from a different unit, to complete in any order. Each has a version that can be done at home or seated.</p>';
    WALK.items.forEach(function (it, i) {
      var on = !!S.walk[i]; if (on) n++;
      h += '<button class="card row check" data-act="walk-tick" data-i="' + i + '" aria-pressed="' + on + '"><span class="mark' + (on ? ' gold' : ' dim') + '">' + (on ? '✓' : i + 1) + '</span><div><b>' + it[0] + '</b><span>Unit ' + it[2] + ' · At home: ' + it[1] + '</span></div></button>';
    });
    h += '<p class="p-sm">Stay on paths, keep back from nests and water edges, and leave anything you cannot identify unnamed.</p>';
    h += S.walkDone ? '<div class="gold"><div class="medal">★</div><div class="p-h" style="margin:0">Course complete</div><p>+25 field points. The walk is recorded in your journal.</p></div>' : '<button class="btn" data-act="walk-done"' + (n < 5 ? ' disabled' : '') + '>' + (n < 5 ? 'Check off at least five (' + n + ' so far)' : 'Finish the walk') + '</button>';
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
      return '<div class="pad">' + backBtn() + '<div class="safety"><h3>Fungi are for observation only</h3><p>The fungi course covers how fungi live and grow. It never states whether a fungus is safe to eat, and no picture can establish that.</p><button class="btn" data-act="safe" data-id="' + id + '">I understand</button></div></div>';
    }
    h += '<div class="pad">' + backBtn() + '<img src="' + img(s.plate) + '" alt="Painted ' + esc(s.name.toLowerCase()) + ' plate" style="border-radius:14px;width:100%"><div class="p-h">' + s.name + ' <span class="tag">Preview</span></div><p>' + s.intro + '</p>';
    h += '<button class="card row" data-act="open-mission" data-id="' + id + '"><img src="' + thumb(s.plate) + '" alt=""><div><b>' + s.mission.title + '</b><span>Field mission · ' + mins(s.mission.time) + '</span></div></button>';
    return h + '<p class="p-sm">A preview contains one field mission and a journal prompt.</p></div>';
  };

  function missionCard(m, id) {
    var h = '<div class="p-h2" style="margin-top:0">Field mission</div><div class="card"><div class="p-h" style="font-size:21px">' + m.title + '</div><p class="p-sm" style="margin-top:0">' + mins(m.time) + ' · ' + m.where + '</p><ol>' + m.steps.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol><div style="background:var(--sage);border-radius:10px;padding:8px 10px;font-size:15px"><p class="kind" style="margin:0">At home or seated</p><p style="margin:2px 0 0">' + m.alt + '</p></div></div>';
    h += '<button class="btn" data-act="mission-done" data-id="' + id + '">Mark the mission done</button><button class="btn ghost" data-act="mission-defer" data-id="' + id + '">Save the mission for later</button>';
    return h + '<p class="p-sm">The lesson stays complete either way. Nothing is uploaded.</p>';
  }
  V.mission = function (id) {
    var m = id === 'birds' ? BIRD_MISSION : subj(id).mission;
    return '<div class="pad">' + backBtn() + missionCard(m, id) + '</div>';
  };
  V.reflect = function (id) {
    var m = id === 'birds' ? BIRD_MISSION : subj(id).mission;
    return '<div class="pad"><div class="p-h">Mission complete</div><p>' + m.prompt + '</p><textarea id="jr" rows="3" maxlength="200" aria-label="One line for your journal" placeholder="One line"></textarea><button class="btn" data-act="journal-save" data-id="' + id + '">Save to the journal</button><button class="btn ghost" data-act="journal-skip">Skip the journal</button></div>';
  };

  var GUIDES = {
    walks: ['Walks and field trips', 'Nature centers, park systems, bird clubs and native plant societies lead guided walks. A listing usually states the distance, terrain, pace and any fee. If it does not say whether the walk suits beginners or has restrooms on the route, ask the organizer.'],
    classes: ['Classes', 'Many US states run Master Naturalist programs through university extension services. Each program combines a series of classes with volunteer hours. Nature centers, botanic gardens and community colleges offer shorter courses.'],
    stays: ['Stays and reserves', 'Field stations, reserves and research projects sometimes host volunteers. Before committing, ask what the work involves, what is provided, who pays for travel and what a typical day includes.'],
    gear: ['Binoculars', 'Binoculars are specified by two numbers, such as 8×42: a magnification of 8 times and front lenses 42 mm across. An 8× pair is steadier in the hand and gives a wider field of view than a 10× pair. The exit pupil is the second number divided by the first (42 ÷ 8 ≈ 5 mm), and a larger exit pupil gives a brighter image in dim light. For butterflies and dragonflies, check the close-focus distance. A first pair does not need to be expensive.']
  };
  V.guidepage = function (id) {
    var g = GUIDES[id];
    return '<div class="pad">' + backBtn('Near me') + '<div class="p-h">' + g[0] + '</div><p>' + g[1] + '</p><p class="p-sm">This guide names no shops and has no paid links.</p></div>';
  };

  V.you = function () {
    var r = rank(), h = '<div class="pad"><div class="p-h">You</div>' + ptsStrip() + '<div class="card"><div class="list-row"><span>Courses</span><b>' + (picks().length ? picks().map(function (id) { return subj(id).name; }).join(', ') : 'None yet') + '</b></div><div class="list-row"><span>Experience</span><b>' + ['Beginner', 'Casual', 'Experienced', 'Professional'][S.level] + '</b></div><div class="list-row"><span>Region</span><b>' + (reg(S.region) ? esc(reg(S.region).name) : 'Not set') + '</b></div><div class="list-row" style="border:0"><span>Sessions</span><b>' + S.minutes + ' min' + (S.home ? ' · home or seated' : '') + '</b></div></div>';
    if (picked('birds') || r) {
      h += '<div class="p-h2">Bird course ranks</div><div class="card">';
      RANKS.forEach(function (k, i) { var got = k[1].every(function (n) { return unitDone(units('birds')[n - 1]); }); h += '<div class="list-row"' + (i === RANKS.length - 1 ? ' style="border:0"' : '') + '><span>' + (got ? '★ ' : '') + k[0] + '</span><b class="p-sm">Unit' + (k[1].length > 1 ? 's ' : ' ') + k[1].join(' and ') + '</b></div>'; });
      h += '</div>';
    }
    h += '<p class="p-sm">A lesson earns 10 points, a review card rated Good or Easy earns 5 and a walk earns 25. Points and ranks record progress only and never lock content.</p>';
    h += '<div class="p-h2">Journal</div>';
    if (!S.journal.length) h += '<p class="p-sm">Journal entries written after a field mission or walk appear here. They are stored only on this device.</p>';
    S.journal.slice().reverse().forEach(function (j) { h += '<div class="card"><b>' + esc(j.t) + '</b><p class="p-sm" style="margin:4px 0 0">' + esc(j.m) + ' · ' + esc(j.d) + '</p></div>'; });
    return h + '<button class="btn ghost" data-act="replay">Run setup again</button><button class="btn ghost" data-act="reset">Reset this demo</button><p class="p-sm">A reset also locks Level 2 again, so that the unlock screen can be shown from the beginning. Wildway is a provisional proof of concept. Its facts carry sources and are checked by automated review, not by a named expert. The illustrations are AI illustrations.</p></div>';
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
    return '<div class="pad">' + backBtn() + '<p class="p-sm">' + (FAILED[cid] ? 'This course did not load. Check your connection, then go back and open it again.' : 'Opening the course.') + '</p></div>';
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
  var FIGURE = '<p class="p-sm">This exercise uses a practice drawing that is not on the website yet. Sketch your own from the description.</p>';
  var HAB = { garden: 'Gardens', park: 'Parks', street: 'Streets', woodland: 'Woodland', meadow: 'Meadows', wetland: 'Wetlands', freshwater: 'Rivers and lakes', coast: 'Coasts', ocean: 'Open sea', rock: 'Rock and stone' };
  function placeLine(c) {
    var r = c.tags.regions.indexOf('anywhere') > -1 ? 'Any region' : 'Ten regions of North America';
    return r + ' · ' + c.tags.habitat.map(function (h) { return HAB[h] || h; }).join(', ');
  }

  function learnCatalog(s, c, h) {
    var core = c.units.filter(function (u) { return u.kind === 'core'; }).length, bonus = c.units.length - core;
    bundle(c.id);
    h += '<div class="banner"><img src="' + img(c.banner || c.plate) + '" alt=""><div class="cap"><span class="p-sm">Course overview</span><b>' + esc(c.title) + '</b><span class="p-sm">' + esc(c.subtitle) + '</span><span class="p-sm">' + core + ' units · ' + bonus + ' bonus units · ' + c.counts.lessons + ' lessons</span></div></div>';
    h += '<p class="p-sm" style="margin-top:0">' + (c.access.tier === 'paid' ? '<span class="tag beta">Paid</span> ' : '') + esc(placeLine(c)) + '</p>';
    h += '<button class="pillbtn" data-act="sheet">Change subject ▾</button>';
    var lv = 0, bonusShown = false;
    h += '<div class="trail">';
    c.units.forEach(function (u) {
      var locked = clocked(u), d = cdone(u), fin = d === u.lessons.length && S.done[u.id + '/boss'];
      if (u.kind === 'core' && u.level !== lv) { lv = u.level; h += '<div class="lvl"><b>Level ' + lv + ' · ' + (lv === 1 ? 'Foundation' : 'Course') + '</b><span>' + (lv === 1 ? 'Open to everyone' : locked ? 'Select any unit to unlock this level' : 'Unlocked') + '</span></div>'; }
      if (u.kind === 'bonus' && !bonusShown) { bonusShown = true; h += '<div class="lvl"><b>Bonus units</b><span>Optional, in any order</span></div>'; }
      h += '<button class="tstop unit' + (fin ? ' done' : '') + (locked ? ' later' : '') + '" data-act="cunit" data-c="' + c.id + '" data-u="' + u.code + '"><span class="mark">' + (fin ? '✓' : locked ? '🔒' : cmark(u)) + '</span><div><b>' + esc(u.t) + '</b><span class="p-sm">' + u.label + ' · ' + d + ' of ' + u.lessons.length + ' lessons</span></div><span class="chev">›</span></button>';
    });
    var wd = S.cwalk[c.id];
    h += '<div class="lvl"><b>Level 3 · Walk</b><span>A closing field walk</span></div>';
    h += '<button class="tstop unit' + (wd ? ' done' : '') + '" data-act="cwalk" data-c="' + c.id + '"><span class="mark">' + (wd ? '✓' : '★') + '</span><div><b>' + esc(c.walk.title) + '</b><span class="p-sm">Self-guided · 45 to 90 minutes · or seated: ' + esc(c.walk.seated) + '</span></div><span class="chev">›</span></button>';
    h += '</div><p class="p-sm">Every fact in this course cites its source. Claims that are disputed, or that rest on a popular account, are labeled as such, so the less settled parts of the record are visible. The course was drafted with AI and checked by automated review, not by a named expert.</p><button class="btn ghost" data-act="pick" data-id="set:course:' + c.id + '">Add the whole course to a deck</button><button class="btn ghost" data-act="csources" data-c="' + c.id + '">View all sources for this course</button>';
    return h;
  }

  V.cunit = function (r) {
    var c = course(r.c), m = cunitMeta(r.c, r.u), u = cunitBody(r.c, r.u);
    if (!u) return waiting(r.c);
    var f = u.flags || {}, all = cunits(r.c), i = all.indexOf(m), core = all.filter(function (x) { return x.kind === 'core'; }).length;
    var h = '<div class="pad">' + backBtn(c.title + ' course') + (m.art ? '<img class="uart" src="' + img(m.art) + '" alt="' + esc(ART_ALT[m.art] || '') + '"><p class="p-sm" style="margin:4px 0 0">AI illustration</p>' : '') + '<p class="p-sm" style="margin:6px 0 0">' + esc(c.title) + ' · ' + (m.kind === 'bonus' ? m.label + ', optional' : 'Level ' + m.level + ' · Unit ' + m.n + ' of ' + core) + '</p><div class="p-h">' + esc(u.title) + '</div>';
    h += /\?\s*$/.test(u.prompt) ? '<p class="kind">Before the lessons</p><p class="ctext q">' + esc(u.prompt) + '</p>' : '<p class="kind">Unit focus</p><p class="ctext">' + esc(u.prompt) + '</p>';
    if (f.before_guess) h += '<p class="note">Write one prediction in pencil, with space beside it for the observation that could change it. The unit returns to this prediction after the boss question.</p>';
    if (u.notebook || u.notebook_table) {
      h += '<div class="p-h2">Notebook exercise</div><div class="card">' + (u.notebook_invented || f.invented ? '<p class="kind">Invented records for practice</p>' : '');
      if (u.notebook) h += '<p style="margin-top:0">' + esc(u.notebook) + '</p>';
      if (u.notebook_figure) h += FIGURE;
      h += table(u.notebook_table);
      if (f.table_prediction) h += '<p class="p-sm">Write your prediction before the lessons and leave room for a second record. The case study returns to this table.</p>';
      h += '</div>';
      if (u.notebook_answer) h += reveal(u.id + '/nb', 'Notebook answer', u.notebook_answer);
    }
    if (u.opening_answer) h += reveal(u.id + '/open', 'Model answer', u.opening_answer);
    if ((u.clue && u.clue.length) || u.clue_task) {
      h += '<div class="p-h2">Clue</div>' + claims(r.c, u.clue, 'p-body');
      if (u.clue_task) h += '<p>' + esc(u.clue_task) + '</p>';
      if (u.clue_task_figure) h += FIGURE;
    }
    h += '<div class="p-h2">Lessons</div>';
    u.lessons.forEach(function (l, j) {
      var dn = S.done[l.id];
      h += '<button class="card row" data-act="clesson" data-c="' + r.c + '" data-u="' + r.u + '" data-i="' + j + '"><span class="mark' + (dn ? ' gold' : '') + '">' + (dn ? '✓' : j + 1) + '</span><div><b>' + esc(l.title) + '</b><span>' + (dn ? 'Done · +10' : 'Lesson ' + (j + 1) + ' of ' + u.lessons.length + (l.objectives ? ' · about ten minutes' : ' · about five minutes')) + '</span></div></button>';
    });
    h += '<button class="btn small ghost" data-act="pick" data-id="set:unit:' + m.id + '">Add this unit\'s ' + u.lessons.length + ' cards to a deck</button>';
    h += '<div class="p-h2">Synthesis</div>';
    h += '<button class="card row" data-act="ccase" data-c="' + r.c + '" data-u="' + r.u + '"><span class="mark' + (S.done[u.id + '/case'] ? ' gold' : ' dim') + '">' + (S.done[u.id + '/case'] ? '✓' : '?') + '</span><div><b>' + esc(u.case.title) + '</b><span>Case study</span></div></button>';
    h += '<button class="card row" data-act="cboss" data-c="' + r.c + '" data-u="' + r.u + '"><span class="mark' + (S.done[u.id + '/boss'] ? ' gold' : ' dim') + '">' + (S.done[u.id + '/boss'] ? '✓' : '★') + '</span><div><b>Boss question</b><span>One question that draws on the whole unit</span></div></button>';
    var p = all[i - 1], n = all[i + 1];
    h += '<div class="two" style="margin-top:14px">' + (p ? '<button class="btn ghost" data-act="cunit-nav" data-c="' + r.c + '" data-u="' + p.code + '">‹ ' + p.label + '</button>' : '<span></span>') + (n ? '<button class="btn ghost" data-act="cunit-nav" data-c="' + r.c + '" data-u="' + n.code + '">' + n.label + ' ›</button>' : '<span></span>') + '</div>';
    return h + '</div>';
  };

  /* Lessons written to STYLE.md carry objectives and follow concept, evidence, worked example, check,
     field task and key idea. Older lessons keep the hook, points, task and check shape until their course is rewritten. */
  function csteps(l) {
    if (l.objectives) { var b = ['concept']; if (l.points && l.points.length) b.push('points'); if (l.example) b.push('example'); b.push('check', 'task'); if (l.flashback) b.push('flashback'); b.push('big'); return b; }
    var a = ['hook', 'points', 'task', 'check']; if (l.flashback) a.push('flashback'); a.push('big'); return a;
  }
  var STEP_OLD = { hook: 'Opening question', points: 'Evidence', task: 'Field task', check: 'Check question', flashback: 'Connection to an earlier unit', big: 'Key idea' };
  var STEP_NEW = { concept: 'Concept', points: 'Evidence', example: 'Worked example', check: 'Check your understanding', task: 'Field task', flashback: 'Connection to an earlier unit', big: 'Key idea' };
  function cmcq(l) {
    var a = (S.cpick || {})[l.id], h = '<p class="ctext q">' + esc(l.check) + '</p>';
    l.options.forEach(function (o, i) {
      var cls = a === undefined ? '' : o.correct ? ' right' : a === i ? ' wrong' : '';
      h += '<button class="choice' + cls + '" data-act="c-ans" data-i="' + i + '"' + (a !== undefined ? ' disabled' : '') + '>' + esc(o.text) + (a !== undefined ? '<span class="why">' + (o.correct ? 'Correct. ' : a === i ? 'Your answer, and not correct. ' : 'Not correct. ') + esc(o.why) + '</span>' : '') + '</button>';
    });
    if (a === undefined) h += '<p class="p-sm">Choose an answer to see the feedback on every option.</p>';
    return h;
  }
  V.clesson = function (r) {
    var u = cunitBody(r.c, r.u);
    if (!u) return waiting(r.c);
    var l = u.lessons[r.i], st = csteps(l), k = st[S.cs], h = '<div class="pad">' + backBtn(cunitMeta(r.c, r.u).label);
    h += '<div class="progress"><i style="width:' + Math.round(Math.min(S.cs + 1, st.length) / st.length * 100) + '%"></i></div>';
    if (S.cs >= st.length) {
      var nx = u.lessons[r.i + 1];
      return h + '<div class="gold"><div class="medal">★</div><div class="p-h" style="margin:0">Lesson complete</div><p>+10 field points. The lesson\'s check question is now in the From lessons deck in Review.</p></div>' + nearBox(r.c + '/' + r.u, r.c) + (nx ? '<button class="btn" data-act="clesson" data-c="' + r.c + '" data-u="' + r.u + '" data-i="' + (r.i + 1) + '">Next: ' + esc(nx.title) + '</button>' : '<button class="btn" data-act="ccase" data-c="' + r.c + '" data-u="' + r.u + '">Open the case study</button>') + '<button class="btn ghost" data-act="back">Back to ' + cunitMeta(r.c, r.u).label + '</button></div>';
    }
    var NAMES = l.objectives ? STEP_NEW : STEP_OLD, label = NAMES[k];
    h += '<p class="kind">' + label + ' · Lesson ' + (r.i + 1) + ' of ' + u.lessons.length + '</p>';
    if (l.objectives) {
      if (k === 'concept') {
        h += '<div class="p-h">' + esc(l.title) + '</div><div class="card"><p class="kind" style="margin-top:0">Learning objectives</p><ul class="recap">' + l.objectives.map(function (o) { return '<li>' + esc(o.text) + '<span class="codes">' + esc(o.codes.join(' · ')) + '</span></li>'; }).join('') + '</ul></div>';
        h += '<p class="ctext">' + esc(l.concept) + '</p>';
        if (l.terms && l.terms.length) h += '<dl class="terms">' + l.terms.map(function (t) { return '<dt>' + esc(t.term) + '</dt><dd>' + esc(t.def) + '</dd>'; }).join('') + '</dl>';
      } else if (k === 'points') h += claims(r.c, l.points);
      else if (k === 'example') h += '<p class="ctext">' + esc(l.example) + '</p>';
      else if (k === 'check') h += cmcq(l);
      else if (k === 'task') h += '<p class="ctext">' + esc(l.task) + '</p><p class="p-sm">Paper and pencil are sufficient. Nothing you write leaves this page.</p>';
      else if (k === 'flashback') h += '<p class="ctext q">' + esc(l.flashback) + '</p>' + reveal(l.id + '/fb', 'Answer', l.flashback_answer);
      else h += claims(r.c, l.big, 'ctext q');
      if (k === 'check' && (S.cpick || {})[l.id] === undefined) return h + '</div>';
      return h + '<button class="btn" data-act="c-next">' + (S.cs + 1 >= st.length ? 'Finish the lesson' : 'Next: ' + NAMES[st[S.cs + 1]]) + '</button></div>';
    }
    if (k === 'hook') {
      h += '<div class="p-h">' + esc(l.title) + '</div>' + (l.hook.length ? claims(r.c, l.hook) : '<p class="ctext">' + esc(l.hook_text || '') + '</p>');
      h += '<p class="note">Write a prediction before moving to the next step.</p>';
    } else if (k === 'points') h += claims(r.c, l.points);
    else if (k === 'task') h += '<p class="ctext">' + esc(l.task) + '</p><p class="p-sm">Paper and pencil are sufficient. Nothing you write leaves this page.</p>';
    else if (k === 'check') h += '<p class="ctext q">' + esc(l.check) + '</p><p class="p-sm">Write an answer on paper before you reveal the model answer.</p>' + reveal(l.id + '/check', 'Answer', l.answer);
    else if (k === 'flashback') h += '<p class="ctext q">' + esc(l.flashback) + '</p>' + reveal(l.id + '/fb', 'Answer', l.flashback_answer);
    else h += claims(r.c, l.big, 'ctext q');
    return h + '<button class="btn" data-act="c-next">' + (S.cs + 1 >= st.length ? 'Finish the lesson' : 'Next: ' + NAMES[st[S.cs + 1]].toLowerCase()) + '</button></div>';
  };

  function bigIdea(u, id) { var c = null; u.lessons.forEach(function (l) { l.big.forEach(function (b) { if (b.id === id) c = b; }); }); return c; }
  V.ccase = function (r) {
    var u = cunitBody(r.c, r.u);
    if (!u) return waiting(r.c);
    var h = '<div class="pad">' + backBtn(cunitMeta(r.c, r.u).label) + '<p class="kind">Case study</p><div class="p-h">' + esc(u.case.title) + '</div>';
    if ((u.flags || {}).invented) h += '<p class="p-sm" style="margin-top:0">The records in this case are invented for practice.</p>';
    h += '<p class="ctext">' + esc(u.case.text) + '</p>' + claims(r.c, u.case.claims) + table(u.case.table);
    var rc = (u.recap || []).map(function (id) { return bigIdea(u, id); }).filter(Boolean);
    if (rc.length) h += '<div class="p-h2">Key ideas from this unit</div><div class="card"><ul class="recap">' + rc.map(function (c) { return '<li>' + esc(c.text) + '</li>'; }).join('') + '</ul></div>';
    h += '<p class="p-sm">Write your answer before you open the model answer.</p>' + reveal(u.id + '/case', 'Model answer', u.case_answer);
    return h + '<button class="btn" data-act="c-mark" data-key="' + u.id + '/case">' + (S.done[u.id + '/case'] ? 'Back to the unit' : 'Mark the case study done') + '</button></div>';
  };
  V.cboss = function (r) {
    var u = cunitBody(r.c, r.u);
    if (!u) return waiting(r.c);
    var f = u.flags || {}, h = '<div class="pad">' + backBtn(cunitMeta(r.c, r.u).label) + '<p class="kind">Boss question</p><p class="ctext q">' + esc(u.boss) + '</p>';
    if (f.boss_two_answers) h += '<p class="note">Write your first answer, then defend a different one. Underline the observation that would help you choose between them.</p>';
    h += reveal(u.id + '/boss', 'Model answer', u.boss_answer);
    if (f.return_to_guess) h += '<p class="p-sm">Return to the prediction you wrote at the start of the unit. Decide what to keep from it and which detail to look for next time.</p>';
    if (u.unit_flashback) {
      var m = /^(Unit \d+|Bonus \d+) (.*)$/.exec(u.unit_flashback);
      h += '<div class="p-h2">Connection' + (m ? ' to ' + m[1] : ' to an earlier unit') + '</div><p>' + esc(m ? m[2] : u.unit_flashback) + '</p>' + reveal(u.id + '/ufb', 'Answer', u.unit_flashback_answer);
    }
    return h + '<button class="btn" data-act="c-mark" data-key="' + u.id + '/boss">' + (S.done[u.id + '/boss'] ? 'Back to the unit' : 'Finish the unit') + '</button></div>';
  };
  V.cwalk = function (r) {
    var c = course(r.c), b = bundle(r.c);
    if (!b) return waiting(r.c);
    var mode = S.walkMode === 'seated' ? 'seated' : 'field', w = b.walk[mode], h = '<div class="pad">' + backBtn(c.title + ' course') + '<p class="kind">Level 3 · Walk</p>';
    h += '<div class="seg" role="group" aria-label="Walk version"><button data-act="walk-mode" data-m="field" aria-pressed="' + (mode === 'field') + '">Outside</button><button data-act="walk-mode" data-m="seated" aria-pressed="' + (mode === 'seated') + '">Seated</button></div>';
    h += '<div class="p-h">' + esc(w.title) + '</div>' + (w.intro ? '<p>' + esc(w.intro) + '</p>' : '');
    if (mode === 'seated') h += '<p class="p-sm" style="margin-top:0">The seated version uses invented records, so it can be done at a table.</p>';
    w.parts.forEach(function (p, i) {
      h += '<div class="card"><p class="kind" style="margin:0 0 4px">' + (i + 1) + '. ' + esc(p.sub || '') + '</p><b class="walk-t">' + esc(p.t) + '</b><p style="margin-bottom:0">' + esc(p.x) + '</p>' + table(p.table) + '</div>';
    });
    h += S.cwalk[r.c] ? '<div class="gold"><div class="medal">★</div><div class="p-h" style="margin:0">Course complete</div><p>+25 field points. The walk is recorded in your journal.</p></div>' : '<button class="btn" data-act="cwalk-done" data-c="' + r.c + '">Mark the walk complete</button>';
    return h + '</div>';
  };
  V.csources = function (r) {
    var c = course(r.c), b = bundle(r.c);
    if (!b) return waiting(r.c);
    var h = '<div class="pad">' + backBtn(c.title + ' course') + '<div class="p-h">Sources</div><p class="p-sm" style="margin-top:0">Every fact in the ' + esc(c.title.toLowerCase()) + ' course cites one of these sources. Each link opens the original page.</p><div class="card">';
    Object.keys(b.sources).forEach(function (k, i, a) {
      var s = b.sources[k];
      h += '<div class="list-row"' + (i === a.length - 1 ? ' style="border:0"' : '') + '><span>' + (s.url ? '<a href="' + esc(s.url) + '" rel="noopener noreferrer">' + esc(s.text.replace(/ • /g, ', ')) + '</a>' : esc(s.text)) + '</span></div>';
    });
    return h + '</div></div>';
  };
  V.safety = function (id) {
    return '<div class="pad">' + backBtn() + '<div class="safety"><h3>Fungi are for observation only</h3><p>The fungi course covers how fungi live and grow. It never states whether a fungus is safe to eat, and no picture can establish that.</p><button class="btn" data-act="safe" data-id="' + id + '">I understand</button></div></div>';
  };

  /* ---------- cards, decks and review ----------
     A card is content only, with a stable id. The schedule is kept once per card id, so a card
     reviewed in one deck counts in every deck that holds it. Decks hold card ids and nothing else.
     The scheduler follows the one in Wayword: ratings Again, Hard, Good and Easy, intervals in minutes. */
  var APP = window.WILDWAY_APP || { cards: { learned_days: 21 }, concepts: {}, themes: [], places: { regions: [], rank: [] }, local: [], garden: { flow: { questions: [], quotas: {}, rules: {} }, regions: {}, principles: [] }, sets: [] };
  var DAYM = 1440, LEARNED = (APP.cards.learned_days || 21) * DAYM, MAXM = 365 * DAYM;
  var BIRD_TAXA = { blja: 'taxon:cyanocitta-cristata', noca: 'taxon:cardinalis-cardinalis', bcch: 'taxon:poecile-atricapillus', lbdo: 'taxon:limnodromus-scolopaceus' };
  function nextInterval(iv, ms, reps, r) {
    if (iv <= 0 || reps <= 0) return [1, 5, DAYM, 2 * DAYM][r];
    var b = 1 + ms / 1000;
    if (r === 0) return 1;
    if (r === 1) return Math.max(1, iv * 0.15);
    if (r === 2) return iv < DAYM ? Math.max(iv * 1.8 * b, DAYM) : Math.max(iv * 1.8 * b, 1);
    return iv < 120 ? Math.max(iv * 2.5 * b, 4 * DAYM) : Math.max(iv * 2.5 * b, 2 * DAYM);
  }
  function rateCard(c, r, now) {
    c = c || { st: 'new', iv: 0, ms: 0, rp: 0, lp: 0 };
    var iv = Math.min(MAXM, Math.max(1, nextInterval(c.iv, c.ms, c.rp, r)));
    var n = { st: c.st, iv: Math.round(iv * 100) / 100, ms: Math.min(100, Math.max(0, c.ms + [-20, -10, 5, 15][r])), rp: c.rp, lp: c.lp, due: Math.round(now + iv * 60000) };
    if (r === 0) { n.lp++; n.rp = 0; n.st = c.st === 'review' ? 'relearning' : 'learning'; }
    else if (r === 1) { n.rp++; if (c.st === 'new') n.st = 'learning'; }
    else if (r === 2) { n.rp++; n.st = n.rp >= 2 ? 'review' : 'learning'; }
    else { n.rp++; n.st = 'review'; }
    return n;
  }

  /* Garden bundles load the same way as course bundles: from this site, when first needed. */
  var GLOADING = {}, GFAILED = {};
  function garden(rid) {
    var B = window.WILDWAY_GARDEN || {}, g = APP.garden.regions[rid];
    if (B[rid]) return B[rid];
    if (!g || !/^garden\/[a-z-]+\.js$/.test(g.src)) return null;
    if (!GLOADING[rid] && !GFAILED[rid]) {
      GLOADING[rid] = 1;
      var sc = document.createElement('script');
      sc.src = g.src + '?v=' + g.sha256;
      sc.onload = function () { GLOADING[rid] = 0; if (!(window.WILDWAY_GARDEN || {})[rid]) GFAILED[rid] = 1; render(); };
      sc.onerror = function () { GLOADING[rid] = 0; GFAILED[rid] = 1; render(); };
      document.head.appendChild(sc);
    }
    return null;
  }
  function gardens() { return Object.keys(APP.garden.regions).map(garden).filter(Boolean); }
  function plant(id) { var p = null; gardens().forEach(function (g) { g.plants.forEach(function (x) { if (x.id === id) p = x; }); }); return p; }
  function birdOf(id) { var k = Object.keys(BIRD_TAXA).filter(function (x) { return BIRD_TAXA[x] === id; })[0]; return k ? sp(k) : null; }
  var MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  var MONN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var LAYER = { tree: 'Trees', 'small-tree': 'Small trees', shrub: 'Shrubs', vine: 'Vines', perennial: 'Flowers', 'grass-sedge': 'Grasses and sedges', fern: 'Ferns' };
  var LAYER1 = { tree: 'Tree', 'small-tree': 'Small tree', shrub: 'Shrub', vine: 'Vine', perennial: 'Flower', 'grass-sedge': 'Grass or sedge', fern: 'Fern' };
  var SUP = { caterpillars: 'caterpillars', 'native-bees': 'native bees', 'bumble-bees': 'bumble bees', 'specialist-bees': 'specialist bees', butterflies: 'butterflies', 'monarch-host': 'monarch caterpillars', hummingbirds: 'hummingbirds', 'seed-birds': 'seed-eating birds', 'fruit-birds': 'fruit-eating birds', 'nesting-cover': 'nesting birds' };
  function v(o) { return o && o.v; }
  function months(list) {
    if (!list || !list.length) return '';
    var ix = list.map(function (m) { return MON.indexOf(m); }).sort(function (a, b) { return a - b; });
    return MONN[ix[0]] + (ix.length > 1 ? ' to ' + MONN[ix[ix.length - 1]] : '');
  }
  function andList(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }

  function card(id) {
    var k = id.split(':')[0], rest = id.slice(k.length + 1);
    if (k === 'lesson') {
      var cid = rest.split('/')[0], b = bundle(cid);
      if (!course(cid)) return null;
      if (!b) return { id: id, wait: cid };
      var u = b.units.filter(function (x) { return x.code === rest.split('/')[1]; })[0], l = u && u.lessons.filter(function (x) { return x.id === rest; })[0];
      return l ? { id: id, front: l.check, back: l.answer, from: course(cid).title + ': ' + l.title } : null;
    }
    if (k === 'quiz') {
      var p = rest.split('/'), L = C.play[p[0]], q = L && L.qs[+p[1]];
      return q ? { id: id, front: q.p, back: q.o[q.a], from: 'Birds: ' + L.t } : null;
    }
    if (k === 'taxon') {
      var s = birdOf(id);
      if (s) return { id: id, front: 'Which bird has these marks? ' + andList(s.marks.map(function (m) { return m.toLowerCase(); })) + '.', back: s.name + ', ' + s.sci + '.', from: 'Field Guide' };
      var pl = plant(id);
      if (!pl) return Object.keys(APP.garden.regions).some(function (r) { return !GFAILED[r]; }) ? { id: id, wait: 'garden' } : null;
      var sup = (v(pl.supports) || []).map(function (x) { return SUP[x]; });
      return { id: id, front: pl.common + ': state its growth form and the wildlife it feeds.', back: pl.sci + '. ' + LAYER1[pl.layer] + (v(pl.bloom) ? ', in bloom ' + months(v(pl.bloom)) : '') + '. ' + (sup.length ? 'Feeds ' + andList(sup) + '.' : ''), from: 'Field Guide' };
    }
    return null;
  }
  function decks() { if (!S.decks.length) S.decks.push({ id: 'from-lessons', name: 'From lessons', cards: [], auto: 1 }); return S.decks; }
  function deckBy(id) { return decks().filter(function (d) { return d.id === id; })[0]; }
  function addCards(d, ids) { var n = 0; ids.forEach(function (x) { if (d.cards.indexOf(x) < 0) { d.cards.push(x); n++; } }); return n; }
  function inDeck(id) { return decks().some(function (d) { return d.cards.indexOf(id) > -1; }); }
  function setBy(id) {
    var s = APP.sets.filter(function (x) { return x.id === id; })[0], m;
    if (s) return s;
    gardens().forEach(function (g) { (g.sets || []).forEach(function (x) { if (x.id === id) s = x; }); });
    if (s) return s;
    if ((m = /^set:unit:([a-z]+)\/([A-Z]\d\d)$/.exec(id))) {
      var u = cunitMeta(m[1], m[2]);
      return u ? { id: id, kind: 'unit', title: course(m[1]).title + ', ' + u.label + ': ' + u.t, cards: u.lessons.map(function (l) { return 'lesson:' + l.id; }) } : null;
    }
    if ((m = /^set:course:([a-z]+)$/.exec(id)) && course(m[1])) return { id: id, kind: 'course', title: 'The whole ' + course(m[1]).title.toLowerCase() + ' course', parts: cunits(m[1]).map(function (u) { return 'set:unit:' + u.id; }) };
    if (id === 'set:plan' && S.gplan) return { id: id, kind: 'garden', title: 'My garden plan', cards: S.gplan };
    return null;
  }
  function setCards(s) {
    if (!s) return [];
    if (s.cards) return s.cards;
    var a = []; (s.parts || []).forEach(function (p) { setCards(setBy(p)).forEach(function (x) { if (a.indexOf(x) < 0) a.push(x); }); });
    return a;
  }
  function deckCards(did) {
    var a = []; decks().forEach(function (d) { if (!did || d.id === did) d.cards.forEach(function (x) { if (a.indexOf(x) < 0) a.push(x); }); });
    return a;
  }
  function dueIds(did) { var now = Date.now(); return deckCards(did).filter(function (id) { var s = S.sched[id]; return !s || s.due <= now; }); }
  function cardState(id) { var s = S.sched[id]; return !s && !inDeck(id) ? 'Not studied' : s && s.iv >= LEARNED ? 'Learned' : 'Studied'; }
  function ivLabel(m) { return m < 60 ? Math.max(1, Math.round(m)) + ' min' : m < DAYM ? Math.round(m / 60) + ' h' : Math.round(m / DAYM) + (Math.round(m / DAYM) === 1 ? ' day' : ' days'); }

  /* ---------- place ---------- */
  function placeRegion() { return APP.places.regions.filter(function (r) { return r.id === S.region; })[0]; }
  function placeKeys() {
    var r = placeRegion(); if (!r) return ['world'];
    var k = r.keys.slice(); if (S.psub) k.push(S.psub); if (S.peco) k.push(S.peco); return k;
  }
  function placeName() {
    var r = placeRegion(); if (!r) return '';
    var a = [reg(r.id).name];
    r.subs.forEach(function (x) { if (x.key === S.psub) a.push(x.name); });
    r.ecoregions.forEach(function (x) { if (x.key === S.peco) a.push(x.name); });
    return a.join(', ');
  }
  function fine(x) { var mine = placeKeys(), best = 99; x.where.forEach(function (k) { if (mine.indexOf(k) > -1) best = Math.min(best, APP.places.rank.indexOf(k.split(':')[0])); }); return best; }
  function localFor(kinds) {
    return APP.local.filter(function (x) { return kinds.indexOf(x.kind) > -1 && fine(x) < 99; }).sort(function (a, b) { return fine(a) - fine(b) || (a.title < b.title ? -1 : 1); });
  }
  function nextDate(w) {
    var now = new Date(), t = w.time.split(':');
    for (var m = 0; m < 3; m++) {
      var d = new Date(now.getFullYear(), now.getMonth() + m, 1);
      d.setDate(1 + (w.weekday - d.getDay() + 7) % 7 + (w.nth - 1) * 7); d.setHours(+t[0], +t[1], 0, 0);
      if (d >= now) return d;
    }
    return null;
  }
  function when(x) {
    var d = x.when && nextDate(x.when); if (!d) return '';
    var h = d.getHours(), mm = d.getMinutes();
    return MONN[d.getMonth()] + ' ' + d.getDate() + ', ' + ((h + 11) % 12 + 1) + (mm ? ':' + (mm < 10 ? '0' : '') + mm : '') + (h < 12 ? ' AM' : ' PM');
  }
  function bySoonest(a) { return a.slice().sort(function (x, y) { return nextDate(x.when) - nextDate(y.when); }); }
  function exTag() { return ' <span class="tag beta">Example</span>'; }
  function localRow(x) {
    var sub = x.kind === 'listing' ? x.listing.offer : x.when ? when(x) + ' · ' + x.when.repeat : x.author.name;
    return '<button class="card row" data-act="local" data-id="' + esc(x.id) + '"><span class="mark dim">' + { lesson: '✎', walk: '⛰', event: '◷', group: '☺', listing: '%', place: '◎' }[x.kind] + '</span><div><b>' + esc(x.title) + '</b><span>Example · ' + esc(sub) + '</span></div></button>';
  }
  /* After a lesson: at most one local lesson, one walk or event in the next 60 days, and one thing to find. */
  function nearAfter(unit, cid) {
    var th = (APP.concepts[unit] || []).slice(1);
    function score(x) { var s = 0; x.extends.forEach(function (e) { if (e === 'unit:' + unit) s += 3; else if (e === 'course:' + cid) s += 2; else if (e.indexOf('theme:') === 0 && th.indexOf(e.slice(6)) > -1) s += 1; }); return s; }
    function best(list) { return list.filter(function (x) { return score(x) > 0; }).sort(function (a, b) { return score(b) - score(a) || fine(a) - fine(b); })[0]; }
    var soon = Date.now() + 60 * DAYM * 60000;
    var out = { lesson: best(localFor(['lesson'])), walk: best(bySoonest(localFor(['walk', 'event'])).filter(function (x) { return nextDate(x.when) <= soon; })), find: null };
    if (['plants', 'invertebrates', 'ecology'].indexOf(cid) > -1 && placeRegion() && APP.garden.regions[S.region]) {
      var g = garden(S.region), mo = MON[new Date().getMonth()];
      if (g) out.find = g.plants.filter(function (p) { return (v(p.bloom) || []).indexOf(mo) > -1 || p.layer === 'tree'; }).sort(function (a, b) { return (v(b.keystone) ? 1 : 0) - (v(a.keystone) ? 1 : 0) || (a.sci < b.sci ? -1 : 1); })[0] || null;
    }
    return out;
  }
  function nearBox(unit, cid) {
    var n = nearAfter(unit, cid), h = '';
    if (n.lesson) h += localRow(n.lesson);
    if (n.walk) h += localRow(n.walk);
    if (n.find) h += '<button class="card row" data-act="taxon" data-id="' + n.find.id + '"><span class="mark dim">⌕</span><div><b>Find ' + esc(n.find.common.toLowerCase()) + '</b><span>' + (v(n.find.bloom) && v(n.find.bloom).indexOf(MON[new Date().getMonth()]) > -1 ? 'In bloom this month' : 'Recognizable all year') + ' · ' + esc(n.find.sci) + '</span></div></button>';
    if (!h) {
      var m = subj(cid) && subj(cid).mission || (cid === 'birds' ? BIRD_MISSION : null);
      if (m) h = '<button class="card row" data-act="open-mission" data-id="' + cid + '"><span class="mark dim">★</span><div><b>' + esc(m.title) + '</b><span>Field mission · ' + mins(m.time) + ' · any location</span></div></button>';
      if (h) h = '<p class="p-sm" style="margin-top:0">' + (placeRegion() ? 'Nothing local is listed for ' + esc(placeName()) + ' yet. This field mission works in any location.' : 'Set your place in Near me to see local lessons and walks. This field mission works in any location.') + '</p>' + h;
    }
    return h ? '<div class="p-h2">Near you</div>' + h : '';
  }

  /* ---------- garden plan ---------- */
  function gardenPlan(a, G) {
    var F = APP.garden.flow, R = F.rules, goalQ = F.questions.filter(function (q) { return q.id === 'goals'; })[0];
    var goals = (a.goals && a.goals.length ? a.goals : goalQ.options.map(function (o) { return o.id; }));
    var sup = {}; goalQ.options.forEach(function (o) { sup[o.id] = o.supports; });
    var lim = a.limits || [], shape = a.space === 'containers' || a.space === 'window' ? a.space : (a.size || 'small');
    var quota = Object.assign({}, F.quotas[shape]);
    if (lim.indexOf('renting') > -1) { quota.tree = 0; quota['small-tree'] = 0; quota.shrub = Math.min(1, quota.shrub || 0); }
    if (lim.indexOf('upkeep') > -1) quota.perennial = Math.max(2, Math.round(quota.perennial * 0.7));
    var sun = a.sun && a.sun.length ? a.sun : ['full', 'part', 'shade'], wet = a.moisture && a.moisture.length ? a.moisture : ['average'];
    var skipped = [];
    function fits(p) {
      if (!v(p.sun) || !v(p.moisture)) { skipped.push(p); return false; }
      if (!v(p.sun).some(function (x) { return sun.indexOf(x) > -1; }) || !v(p.moisture).some(function (x) { return wet.indexOf(x) > -1; })) return false;
      if ((shape === 'containers' || shape === 'window') && !(v(p.height) && v(p.height)[1] <= R.containers_max_height_ft)) return false;
      return true;
    }
    function why(p) {
      var w = [], s = v(p.supports) || [];
      goals.forEach(function (g) { var hit = s.filter(function (x) { return sup[g].indexOf(x) > -1; }); if (hit.length) w.push(SUP[hit[0]]); });
      return w.filter(function (x, i) { return w.indexOf(x) === i; });
    }
    function score(p) {
      var s = 0, t = v(p.supports) || [];
      goals.forEach(function (g) { if (t.some(function (x) { return sup[g].indexOf(x) > -1; })) s += 2; });
      if (v(p.keystone)) s += R.keystone_bonus;
      if (lim.indexOf('deer') > -1) s += R.deer_score[v(p.deer) || 'unknown'];
      return s;
    }
    var cands = G.plants.filter(fits);
    function order(list) { return list.slice().sort(function (x, y) { return score(y) - score(x) || (x.sci < y.sci ? -1 : 1); }); }
    var picks = [], missing = [];
    Object.keys(LAYER).forEach(function (ly) { order(cands.filter(function (p) { return p.layer === ly; })).slice(0, quota[ly] || 0).forEach(function (p) { picks.push(p); }); });
    Object.keys(R.must_have).forEach(function (g) {
      var tag = R.must_have[g];
      if (goals.indexOf(g) < 0 || picks.some(function (p) { return (v(p.supports) || []).indexOf(tag) > -1; })) return;
      var add = order(cands.filter(function (p) { return (v(p.supports) || []).indexOf(tag) > -1 && (quota[p.layer] || 0) > 0; }))[0];
      if (add) picks.push(add); else missing.push(g);
    });
    var extra = 0;
    R.bloom_months.forEach(function (m) {
      if (extra >= 3 || picks.some(function (p) { return (v(p.bloom) || []).indexOf(m) > -1; })) return;
      var add = order(cands.filter(function (p) { return picks.indexOf(p) < 0 && (v(p.bloom) || []).indexOf(m) > -1 && (quota[p.layer] || 0) > 0; }))[0];
      if (add) { picks.push(add); extra++; }
    });
    var cover = {}; R.bloom_months.forEach(function (m) { cover[m] = picks.filter(function (p) { return (v(p.bloom) || []).indexOf(m) > -1; }).length; });
    var prac = G.practices.filter(function (p) { return p.goals.some(function (g) { return goals.indexOf(g) > -1; }); });
    return { picks: picks.map(function (p) { return { p: p, why: why(p) }; }), cover: cover, practices: prac, skipped: skipped.length, goals: goals, missing: missing };
  }

  /* ---------- Review: due cards, decks and the Field Guide ---------- */
  function rvSeg() {
    return '<div class="seg" style="grid-template-columns:1fr 1fr 1fr" role="group" aria-label="Review view">' + [['due', 'Due'], ['decks', 'Decks'], ['guide', 'Field Guide']].map(function (x) { return '<button data-act="rv" data-v="' + x[0] + '" aria-pressed="' + (S.rv === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>';
  }
  V.review = function () {
    var h = '<div class="pad"><div class="p-h">Review</div>' + rvSeg();
    if (S.rv === 'decks') return h + decksHtml() + '</div>';
    if (S.rv === 'guide') return h + guideHtml() + '</div>';
    var dk = S.rdeck && deckBy(S.rdeck), ids = dueIds(dk ? dk.id : ''), c = null, waitFor = '';
    for (var i = 0; i < ids.length && !c; i++) { var x = card(ids[i]); if (x && x.wait) waitFor = waitFor || x.wait; else if (x) c = x; }
    if (dk) h += '<p class="p-sm" style="margin-top:0">Reviewing ' + esc(dk.name) + ' only. <button class="link" data-act="rdeck" data-id="">Review every deck</button></p>';
    if (!c && waitFor) return h + '<p class="p-sm">Loading your cards.</p></div>';
    if (!c) {
      if (!deckCards().length) return h + '<div class="card"><p style="margin-top:0"><b>No cards yet.</b></p><p class="p-sm">Each finished lesson adds its check question here. Whole units, courses and plant sets can also be added from Decks.</p><button class="btn" data-act="rv" data-v="decks">Open Decks</button></div></div>';
      return h + '<div class="card flip"><div class="p-h" style="font-size:22px">Nothing due</div><p class="p-sm">Each card returns after an interval that lengthens with every correct answer. A card counts as learned once that interval reaches ' + Math.round(LEARNED / DAYM) + ' days.</p></div></div>';
    }
    h += '<p class="p-sm">' + ids.length + ' due · from ' + esc(c.from) + '</p><div class="card flip"><p><b>' + esc(c.front) + '</b></p>' + (S.flipped ? '<p class="ans">' + esc(c.back) + '</p>' : '<button class="btn small" data-act="flip">Show answer</button>') + '</div>';
    if (S.flipped) {
      var now = Date.now(), cur = S.sched[c.id];
      h += '<div class="rate">' + ['Again', 'Hard', 'Good', 'Easy'].map(function (r, i) { return '<button data-act="rate" data-id="' + esc(c.id) + '" data-i="' + i + '">' + r + '<small>' + ivLabel(rateCard(cur, i, now).iv) + '</small></button>'; }).join('') + '</div>';
    }
    return h + '</div>';
  };
  function decksHtml() {
    var h = '<div class="p-h2" style="margin-top:0">Decks</div>';
    decks().forEach(function (d) {
      h += '<button class="card row" data-act="deck" data-id="' + esc(d.id) + '"><span class="mark dim">' + d.cards.length + '</span><div><b>' + esc(d.name) + '</b><span>' + d.cards.length + ' cards · ' + dueIds(d.id).length + ' due' + (d.auto ? ' · finished lessons are added here' : '') + '</span></div></button>';
    });
    h += '<button class="btn ghost" data-act="new-deck">New empty deck</button>';
    h += '<div class="p-h2">Ready-made sets</div><p class="p-sm" style="margin-top:0">A whole course or plant set can be added in one step. A card can belong to any number of decks, and its review progress is shared across all of them.</p>';
    var list = [];
    picks().forEach(function (id) { var s = setBy('set:course:' + id); if (s) list.push(s); });
    gardens().forEach(function (g) { (g.sets || []).forEach(function (s) { list.push(s); }); });
    if (!list.length) CAT.courses.slice(0, 3).forEach(function (c) { var s = setBy('set:course:' + c.id); if (s) list.push(s); });
    list.forEach(function (s) { h += setRow(s); });
    h += '<p class="p-sm">Each unit also has its own set, on the unit page.</p>';
    return h;
  }
  function setRow(s) {
    var n = setCards(s).length;
    return '<div class="card row" style="cursor:default"><div style="flex:1"><b>' + esc(s.title) + '</b><span>' + n + ' cards</span></div><button class="btn small ghost" data-act="pick" data-id="' + esc(s.id) + '">Add to a deck</button></div>';
  }
  V.deck = function (id) {
    var d = deckBy(id); if (!d) return '<div class="pad">' + backBtn('Decks') + '<p>This deck was deleted.</p></div>';
    var h = '<div class="pad">' + backBtn('Decks') + '<div class="p-h">' + esc(d.name) + '</div><p class="p-sm" style="margin-top:0">' + d.cards.length + ' cards · ' + dueIds(d.id).length + ' due</p>';
    if (d.cards.length) h += '<button class="btn" data-act="rdeck" data-id="' + esc(d.id) + '">Review this deck</button>';
    var shown = 0;
    d.cards.slice(0, 40).forEach(function (cid) {
      var c = card(cid); if (!c) return; shown++;
      h += '<div class="card row" style="cursor:default"><div style="flex:1"><b>' + esc(c.wait ? 'Loading' : c.front.length > 90 ? c.front.slice(0, 88) + '…' : c.front) + '</b><span>' + esc(c.from || '') + ' · ' + cardState(cid) + '</span></div><button class="btn small ghost" data-act="deck-rm" data-d="' + esc(d.id) + '" data-id="' + esc(cid) + '" aria-label="Remove from this deck">Remove</button></div>';
    });
    if (d.cards.length > 40) h += '<p class="p-sm">' + (d.cards.length - 40) + ' more cards are not shown.</p>';
    if (!d.cards.length) h += '<p class="p-sm">This deck is empty. Add cards from a lesson, a unit page, the Field Guide or a garden plan.</p>';
    if (!d.auto) h += '<button class="btn ghost" data-act="deck-del" data-id="' + esc(d.id) + '">Delete this deck</button><p class="p-sm">Deleting a deck keeps each card\'s progress.</p>';
    return h + '</div>';
  };
  V.pick = function (id) {
    var s = setBy(id), ids = s ? setCards(s) : [id], c = !s && card(id), name = s ? s.title : c && !c.wait ? c.from : 'this card';
    var h = '<div class="pad">' + backBtn() + '<div class="p-h">Add to a deck</div><p class="p-sm" style="margin-top:0">' + esc(name) + ' · ' + ids.length + (ids.length === 1 ? ' card' : ' cards') + '</p>';
    decks().forEach(function (d) {
      var have = ids.filter(function (x) { return d.cards.indexOf(x) > -1; }).length;
      h += '<button class="card row" data-act="pick-deck" data-d="' + esc(d.id) + '" data-id="' + esc(id) + '"' + (have === ids.length ? ' disabled' : '') + '><span class="mark dim">' + d.cards.length + '</span><div><b>' + esc(d.name) + '</b><span>' + (have === ids.length ? 'Already has ' + (ids.length === 1 ? 'it' : 'all of them') : have ? 'Has ' + have + ' already' : d.cards.length + ' cards') + '</span></div></button>';
    });
    return h + '<button class="btn ghost" data-act="pick-new" data-id="' + esc(id) + '">Create a new deck' + (s ? ' called ' + esc(s.title) : '') + '</button></div>';
  };
  function guideHtml() {
    var f = S.gf || 'all', h = '<div class="seg" style="grid-template-columns:1fr 1fr 1fr" role="group" aria-label="Field Guide filter">' + [['all', 'All'], ['birds', 'Birds'], ['plants', 'Plants']].map(function (x) { return '<button data-act="gf" data-v="' + x[0] + '" aria-pressed="' + (f === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>';
    if (f !== 'plants') SPECIES.forEach(function (s) { h += taxonRow(BIRD_TAXA[s.id], s.name, s.sci, pic(s.pic, '')); });
    if (f !== 'birds') {
      var rs = Object.keys(APP.garden.regions), g = rs.length && garden(rs[0]);
      if (g) g.plants.forEach(function (p) { h += taxonRow(p.id, p.common, p.sci, '<span class="mark dim">' + LAYER1[p.layer].charAt(0) + '</span>'); });
      else if (rs.length) h += '<p class="p-sm">Loading the plant list.</p>';
    }
    return h + '<p class="p-sm">Not studied, Studied and Learned reflect your review history. Mark a species as Seen after you observe it outside.</p>';
  }
  function taxonRow(id, name, sci, art) {
    var st = cardState(id), seen = S.seen[id];
    return '<button class="card row" data-act="taxon" data-id="' + id + '"><span style="width:56px;flex:none">' + art + '</span><div><b>' + esc(name) + '</b><span><i>' + esc(sci) + '</i> · ' + st + (seen ? ' · <span style="color:var(--gold-text);font-weight:700">Seen</span>' : '') + '</span></div></button>';
  }
  V.taxon = function (id) {
    var s = birdOf(id), h = '<div class="pad">' + backBtn(), seen = !!S.seen[id], st = cardState(id);
    if (s) {
      h += pic(s.pic, 'Painted ' + s.name) + '<div class="p-h" style="margin-top:12px">' + s.name + '</div><p style="margin-top:0"><i>' + s.sci + '</i> · ' + st + (seen ? ' · Seen' : '') + '</p><div class="p-h2">Field marks</div><div class="chips">' + s.marks.map(function (m) { return '<span class="chip">' + m + '</span>'; }).join('') + '</div><div class="p-h2">Similar species</div><p>' + s.look + '</p><p class="src">Source: Cornell Lab of Ornithology, All About Birds. AI illustration.</p>';
    } else {
      var p = plant(id), g = gardens()[0];
      if (!p) return h + '<p class="p-sm">Loading the plant list.</p></div>';
      var src = function (o) { return o && o.src ? '<p class="src">Source: ' + o.src.map(function (k) { return esc(g.sources[k] ? g.sources[k].text.replace(/ • /g, ', ') : k); }).join('; ') + '</p>' : ''; };
      var sup = (v(p.supports) || []).map(function (x) { return SUP[x]; });
      h += '<p class="kind">' + LAYER1[p.layer] + ' · ' + esc(p.family) + '</p><div class="p-h">' + esc(p.common) + '</div><p style="margin-top:0"><i>' + esc(p.sci) + '</i> · ' + st + (seen ? ' · Seen' : '') + '</p><div class="card">';
      var rows = [['Native', v(p.native) ? (p.native.note || 'Yes') : 'Not native here', p.native], ['Sun', (v(p.sun) || []).map(function (x) { return { full: 'Full sun', part: 'Part sun', shade: 'Shade' }[x]; }).join(', ') || 'No data', p.sun], ['Soil', (v(p.moisture) || []).join(', ') || 'No data', p.moisture], ['Height', v(p.height) ? (v(p.height)[0] ? v(p.height)[0] + ' to ' : 'Up to ') + v(p.height)[1] + ' feet' : 'No data', p.height], ['In bloom', months(v(p.bloom)) || 'No data', p.bloom], ['Feeds', sup.length ? andList(sup) : 'No data', p.supports], ['Deer', v(p.deer) ? { rarely: 'Rarely damaged', seldom: 'Seldom badly damaged', occasionally: 'Sometimes badly damaged', frequently: 'Often badly damaged' }[v(p.deer)] : 'No rating', p.deer]];
      if (v(p.keystone)) rows.push(['Keystone', 'Yes; it hosts more caterpillar species than most plants', p.keystone]);
      rows.forEach(function (r, i) { h += '<div class="list-row"' + (i === rows.length - 1 ? ' style="border:0;display:block"' : ' style="display:block"') + '><span>' + r[0] + '</span> <b>' + esc(r[1]) + '</b>' + src(r[2]) + '</div>'; });
      h += '</div>' + claims2(p.notes, g);
    }
    h += '<button class="btn' + (seen ? ' ghost' : '') + '" data-act="seen" data-id="' + id + '">' + (seen ? 'Seen; select to undo' : 'Mark as seen outside') + '</button>';
    return h + '<button class="btn ghost" data-act="pick" data-id="' + id + '">Add to a deck</button></div>';
  };
  function claims2(list, g) {
    return (list || []).map(function (c) { return '<div class="claim"><p class="ctext">' + esc(c.text) + '</p><p class="src">Source: ' + c.src.map(function (k) { return esc(g.sources[k] ? g.sources[k].text.replace(/ • /g, ', ') : k); }).join('; ') + '</p></div>'; }).join('');
  }

  /* ---------- Near me ---------- */
  function placePicker() {
    var r = placeRegion(), h = '<div class="card"><p class="p-sm" style="margin-top:0">Choose your region. Wildway never reads your location.</p><div class="chips">' + APP.places.regions.map(function (x) { return '<button class="chip" data-act="p-region" data-id="' + x.id + '" aria-pressed="' + (x.id === S.region) + '">' + esc(reg(x.id).name) + '</button>'; }).join('') + '</div>';
    if (r) {
      h += '<p class="p-sm">State or province (optional):</p><div class="chips">' + r.subs.map(function (x) { return '<button class="chip" data-act="p-sub" data-id="' + x.key + '" aria-pressed="' + (x.key === S.psub) + '">' + esc(x.name) + '</button>'; }).join('') + '</div>';
      if (r.ecoregions.length) h += '<p class="p-sm">Ecoregion (optional). Choosing one narrows the list further.</p><div class="chips">' + r.ecoregions.map(function (x) { return '<button class="chip" data-act="p-eco" data-id="' + x.key + '" aria-pressed="' + (x.key === S.peco) + '">' + esc(x.name) + '</button>'; }).join('') + '</div>';
    }
    return h + '<button class="btn small" data-act="p-done">Save this place</button></div>';
  }
  V.near = function () {
    var h = '<div class="pad"><div class="p-h">Near me</div>';
    if (!placeRegion() || S.pedit) h += placePicker();
    else h += '<p class="p-sm" style="margin-top:0">' + esc(placeName()) + ' · <button class="link" data-act="p-edit">Change place</button></p>';
    var L = localFor(['lesson']), W = bySoonest(localFor(['walk', 'event'])), G = localFor(['group']), B = localFor(['listing']);
    if (placeRegion() && (L.length || W.length || G.length || B.length)) {
      h += '<p class="note">Every item below is a made-up example showing how local naturalists, groups and businesses could list lessons, walks and offers. None of it is real.</p>';
      if (L.length) { h += '<div class="p-h2">Lessons by local naturalists' + exTag() + '</div>'; L.forEach(function (x) { h += localRow(x); }); }
      if (W.length) { h += '<div class="p-h2">Walks and events' + exTag() + '</div>'; W.forEach(function (x) { h += localRow(x); }); }
      if (G.length) { h += '<div class="p-h2">Groups' + exTag() + '</div>'; G.forEach(function (x) { h += localRow(x); }); }
      if (B.length) { h += '<div class="p-h2">Store' + exTag() + '</div><p class="p-sm" style="margin-top:0">Local businesses with an offer for Wildway users. Wildway has no business partners yet.</p>'; B.forEach(function (x) { h += localRow(x); }); }
    } else if (placeRegion()) {
      h += '<div class="card"><p style="margin-top:0"><b>Nothing local is listed for ' + esc(placeName()) + ' yet.</b></p><p class="p-sm" style="margin-bottom:0">Local lessons, walks and listings are added one area at a time. Everything below works in any location.</p></div>';
    }
    h += '<div class="p-h2">Any location</div>';
    var ms = [['birds', BIRD_MISSION, 59]].concat(SUBJECTS.filter(function (s) { return s.mission; }).map(function (s) { return [s.id, s.mission, s.plate]; }));
    ms.filter(function (m) { return !picks().length || picked(m[0]); }).forEach(function (m) {
      h += '<button class="card row" data-act="open-mission" data-id="' + m[0] + '"><img src="' + thumb(m[2]) + '" alt=""><div><b>' + m[1].title + '</b><span>Field mission · ' + mins(m[1].time) + (m[0] === 'birds' && S.mission === 'deferred' ? ' · saved for later' : '') + '</span></div></button>';
    });
    picks().forEach(function (id) { var c = course(id); if (c) h += '<button class="card row" data-act="cwalk" data-c="' + id + '"><img src="' + thumb(c.plate) + '" alt=""><div><b>' + esc(c.walk.title) + '</b><span>Closing walk of the ' + esc(c.title.toLowerCase()) + ' course</span></div></button>'; });
    h += '<div class="p-h2">Guides</div>';
    [['walks', 19], ['classes', 42], ['stays', 12], ['gear', 18]].forEach(function (g) {
      h += '<button class="card row" data-act="guide" data-id="' + g[0] + '"><img src="' + thumb(g[1]) + '" alt=""><div><b>' + GUIDES[g[0]][0] + '</b><span>Guide</span></div></button>';
    });
    return h + '<p class="p-sm">Courses by working naturalists, the walks they lead and local listings are planned for the app. How these are funded, and whether some will cost money, is not decided yet.</p></div>';
  };
  V.local = function (id) {
    var x = APP.local.filter(function (y) { return y.id === id; })[0];
    if (!x) return '<div class="pad">' + backBtn() + '<p>This listing is no longer available.</p></div>';
    var h = '<div class="pad">' + backBtn() + '<p class="kind">' + { lesson: 'Local lesson', walk: 'Walk', event: 'Event', group: 'Group', listing: 'Store', place: 'Place' }[x.kind] + exTag() + '</p><div class="p-h">' + esc(x.title) + '</div><p class="p-sm" style="margin-top:0">' + esc(x.author.name) + '</p><p>' + esc(x.summary) + '</p>';
    if (x.when) h += '<div class="card"><div class="list-row"><span>Next</span><b>' + esc(when(x)) + '</b></div><div class="list-row"' + (x.walk ? '' : ' style="border:0"') + '><span>Repeats</span><b>' + esc(x.when.repeat) + '</b></div>' + (x.walk ? [['Distance', x.walk.distance_km ? x.walk.distance_km + ' km (' + (Math.round(x.walk.distance_km * 6.2137) / 10) + ' miles)' : 'No walking required'], ['Terrain', x.walk.terrain], ['Seating', x.walk.seating], ['Restrooms', x.walk.restrooms], ['Pace', x.walk.pace], ['Cost', x.walk.cost_note]].map(function (r, i, a) { return '<div class="list-row"' + (i === a.length - 1 ? ' style="border:0"' : '') + '><span>' + r[0] + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('') : '') + '</div>';
    if (x.listing) h += '<div class="card"><div class="list-row" style="border:0"><span>Offer</span><b>' + esc(x.listing.offer) + '</b></div></div>';
    (x.taxa || []).forEach(function (t) { var p = plant(t); if (p) h += '<button class="card row" data-act="taxon" data-id="' + t + '"><span class="mark dim">⌕</span><div><b>' + esc(p.common) + '</b><span>In the Field Guide</span></div></button>'; });
    if (x.taxa) gardens();
    h += '<p class="note">This is an example. The person, group or business is made up, so there is nothing to book or contact.</p>';
    return h + '</div>';
  };

  /* ---------- Garden ---------- */
  V.garden = function () {
    var F = APP.garden.flow, h = '<div class="pad"><div class="p-h">Garden</div>';
    if (!placeRegion() || S.pedit) return h + '<p class="p-sm" style="margin-top:0">Garden asks a short series of questions about a yard, balcony or window box, then builds a native planting plan for birds, bees and butterflies. The first step is to set the location.</p>' + placePicker() + '</div>';
    var hasData = !!APP.garden.regions[S.region], G = hasData && garden(S.region);
    if (!hasData) {
      h += '<p class="p-sm" style="margin-top:0">' + esc(placeName()) + ' · <button class="link" data-act="p-edit">Change</button></p><div class="card"><p style="margin-top:0"><b>' + esc(F.fallback.split('. ')[0]) + '.</b></p><p class="p-sm" style="margin-bottom:0">' + esc(F.fallback.split('. ').slice(1).join('. ')) + '</p></div><div class="p-h2">Practices that apply in most regions</div>';
      APP.garden.principles.forEach(function (p) { h += principle(p, null); });
      return h + '</div>';
    }
    if (!G) return h + '<p class="p-sm">' + (GFAILED[S.region] ? 'The plant list did not load. Check your connection and open Garden again.' : 'Loading the plant list.') + '</p></div>';
    var qs = F.questions.filter(function (q) { return !q.skip_if || !Object.keys(q.skip_if).some(function (k) { return q.skip_if[k].indexOf(S.gq[k]) > -1; }); });
    if (S.gs >= qs.length) return h + planHtml(G) + '</div>';
    var q = qs[S.gs], a = S.gq[q.id];
    h += '<div class="progress"><i style="width:' + Math.round((S.gs + 1) / (qs.length + 1) * 100) + '%"></i></div><p class="kind">Question ' + (S.gs + 1) + ' of ' + qs.length + ' · ' + esc(placeName()) + '</p><div class="p-h">' + esc(q.q) + '</div>' + (q.hint ? '<p class="p-sm" style="margin-top:0">' + esc(q.hint) + '</p>' : '');
    q.options.forEach(function (o) {
      var on = q.type === 'one' ? a === o.id : (a || []).indexOf(o.id) > -1;
      h += '<button class="choice" data-act="g-ans" data-q="' + q.id + '" data-id="' + o.id + '" aria-pressed="' + on + '">' + esc(o.label) + (o.hint ? '<br><span class="p-sm">' + esc(o.hint) + '</span>' : '') + '</button>';
    });
    if (q.type === 'many') h += '<button class="btn" data-act="g-next"' + (!q.optional && !(a && a.length) ? ' disabled' : '') + '>' + (q.optional && !(a && a.length) ? 'None of these' : 'Next question') + '</button>';
    if (S.gs > 0) h += '<button class="btn ghost" data-act="g-back">Previous question</button>';
    return h + '</div>';
  };
  function principle(p, G) {
    var h = '<div class="card"><b>' + esc(p.title) + '</b><p class="p-sm" style="margin:4px 0 0">' + esc(p.summary) + '</p>';
    if (G) h += claims2(p.claims, G);
    var ls = p.lessons.map(function (u) { var c = u.split('/')[0], m = cunitMeta(c, u.split('/')[1]); return m ? '<button class="chip" data-act="cunit" data-c="' + c + '" data-u="' + m.code + '">' + esc(course(c).title + ': ' + m.t) + '</button>' : ''; }).join('');
    return h + (ls ? '<p class="p-sm" style="margin:8px 0 4px">Related lessons:</p><div class="chips">' + ls + '</div>' : '') + '</div>';
  }
  function planHtml(G) {
    var P = gardenPlan(S.gq, G), h = '<p class="kind">Planting plan · ' + esc(placeName()) + '</p>';
    S.gplan = P.picks.map(function (x) { return x.p.id; });
    if (!P.picks.length) return h + '<div class="card"><p style="margin-top:0"><b>No plants on the list fit those answers.</b></p><p class="p-sm">Adding another sun or soil option may produce a plan.</p></div><button class="btn" data-act="g-restart">Change the answers</button>';
    h += '<div class="p-h">' + P.picks.length + ' plants for ' + esc(andList(P.goals.map(function (g) { return { songbirds: 'songbirds', 'seed-birds': 'seed eaters', hummingbirds: 'hummingbirds', butterflies: 'butterflies and moths', monarchs: 'monarchs', bees: 'native bees' }[g]; }))) + '</div>';
    h += '<p class="p-sm" style="margin-top:0">All are native to the region. Keystone plants are listed first because they host the most caterpillar species, and most songbirds feed caterpillars to their young.</p>';
    Object.keys(LAYER).forEach(function (ly) {
      var ps = P.picks.filter(function (x) { return x.p.layer === ly; }); if (!ps.length) return;
      h += '<div class="p-h2">' + LAYER[ly] + '</div>';
      ps.forEach(function (x) {
        h += '<button class="card row" data-act="taxon" data-id="' + x.p.id + '"><span class="mark' + (v(x.p.keystone) ? ' gold' : ' dim') + '">' + (v(x.p.keystone) ? 'K' : LAYER1[ly].charAt(0)) + '</span><div><b>' + esc(x.p.common) + '</b><span>' + (x.why.length ? 'Feeds ' + esc(andList(x.why)) : esc(x.p.sci)) + (v(x.p.bloom) ? ' · blooms ' + months(v(x.p.bloom)) : '') + '</span></div></button>';
      });
    });
    var MISS = { monarchs: 'Monarch caterpillars eat only milkweed, and no milkweed on the list fits your sun, soil and space. Butterfly weed and common milkweed need full sun. Swamp milkweed tolerates part sun but needs damp soil and room to grow about 5 ft tall.', hummingbirds: 'No hummingbird nectar plant on the list fits your sun, soil and space.' };
    (P.missing || []).forEach(function (g) { h += '<div class="card"><p class="p-sm" style="margin:0">' + MISS[g] + '</p></div>'; });
    h += '<div class="p-h2">In bloom, month by month</div><div class="bloom">' + Object.keys(P.cover).map(function (m) { var n = P.cover[m]; return '<span class="' + (n ? 'on' : 'gap') + '" style="--n:' + Math.min(n, 6) + '"><b>' + MONN[MON.indexOf(m)] + '</b>' + n + '</span>'; }).join('') + '</div>';
    var gaps = Object.keys(P.cover).filter(function (m) { return !P.cover[m]; });
    if (gaps.length) h += '<p class="p-sm">Nothing on the list fits your answers and blooms in ' + andList(gaps.map(function (m) { return MONN[MON.indexOf(m)]; })) + '.</p>';
    h += '<button class="btn" data-act="pick" data-id="set:plan">Add these plants to a deck</button>';
    h += '<div class="p-h2">Care practices</div>';
    P.practices.forEach(function (p) { h += principle(p, G); });
    h += '<div class="p-h2">Buying plants</div><div class="card"><p class="p-sm" style="margin:0">Ask the nursery for the straight species rather than a named cultivar, and ask whether the plants were treated with neonicotinoids. Each plant\'s page cites the sources for its sun and soil requirements.' + (P.skipped ? ' ' + P.skipped + ' plants on the list were left out because a source gave no sun or soil range for them.' : '') + '</p></div>';
    var B = localFor(['listing']);
    if (B.length) { h += '<div class="p-h2">Local help' + exTag() + '</div><p class="p-sm" style="margin-top:0">Made-up examples of how local businesses could list an offer here.</p>'; B.forEach(function (x) { h += localRow(x); }); }
    return h + '<button class="btn ghost" data-act="g-restart">Change the answers</button><p class="p-sm">Every fact in this plan cites its source. The plant list covers the Mid-Atlantic and was compiled with AI from the sources shown, then checked by automated review, not by a named expert.</p>';
  }

  /* Reference for the iOS app and the tests: the same scheduler and garden plan the demo uses. */
  window.WILDWAY_REF = { rate: rateCard, next: nextInterval, gardenPlan: gardenPlan };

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
    if (S.done[id]) return;
    S.done[id] = 1; S.pts += 10;
    var d = decks()[0], L = C.play[id];
    if (L) { addCards(d, L.qs.map(function (q, i) { return 'quiz:' + id + '/' + i; })); if (id === 'L-1B-2') addCards(d, [BIRD_TAXA.blja, BIRD_TAXA.noca]); }
    else addCards(d, ['lesson:' + id]);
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
      case 'map-miss': toast('This region has no course yet. Select one of the colored regions.'); return;
      case 'map-clear': S.mapSel = ''; if (S.onboard < 6) S.region = ''; else if (S.region) S.mapSel = '-'; break;
      case 'my-region': S.region = d.id; S.psub = ''; S.peco = ''; toast('Region saved. Near me and Garden now use it.'); break;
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
      case 'clesson': if (top() && top().k === 'clesson') back(); go({ k: 'clesson', c: d.c, u: d.u, i: +d.i }); S.cs = 0; if (S.cpick) delete S.cpick[d.c + '/' + d.u + '/' + (+d.i + 1)]; break;
      case 'c-ans': var ql = top(), qu = cunitBody(ql.c, ql.u), qx = qu && qu.lessons[ql.i]; if (qx) { S.cpick = S.cpick || {}; if (S.cpick[qx.id] === undefined) S.cpick[qx.id] = +d.i; } keep = true; break;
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
      case 'do-unlock': S.unlocked = true; S.route = [d.c ? { k: 'cunit', c: d.c, u: d.u } : { k: 'unit', s: d.s, n: +d.n }]; toast('Level 2 is unlocked, with no charge and no account.'); break;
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
      case 'mission-defer': if (d.id === 'birds') S.mission = 'deferred'; back(); toast('Mission saved for later. The lesson stays complete.'); break;
      case 'mission-done': if (d.id === 'birds') S.mission = 'done'; back(); go({ k: 'reflect', id: d.id }); break;
      case 'journal-save':
        var v = (document.getElementById('jr').value || '').trim().slice(0, 200);
        var m = d.id === 'birds' ? BIRD_MISSION : subj(d.id).mission;
        if (v) S.journal.push({ t: v, m: m.title, d: new Date().toLocaleDateString() });
        back(); toast(v ? 'Saved to the journal in You.' : 'Nothing to save.'); break;
      case 'journal-skip': back(); break;
      case 'flip': S.flipped = true; keep = true; break;
      case 'rate': var now = Date.now(); S.sched[d.id] = rateCard(S.sched[d.id], +d.i, now); S.log.push([d.id, +d.i, now]); if (S.log.length > 500) S.log.shift(); if (+d.i > 1) S.pts += 5; S.flipped = false; break;
      case 'rv': S.rv = d.v; S.route = []; S.tab = 'review'; break;
      case 'rdeck': S.rdeck = d.id; S.rv = 'due'; S.tab = 'review'; S.route = []; S.flipped = false; break;
      case 'gf': S.gf = d.v; keep = true; break;
      case 'deck': go({ k: 'deck', id: d.id }); break;
      case 'new-deck': var nd = { id: 'd' + Date.now().toString(36), name: 'Deck ' + decks().length, cards: [] }; S.decks.push(nd); go({ k: 'deck', id: nd.id }); break;
      case 'deck-rm': var dk = deckBy(d.d); if (dk) dk.cards = dk.cards.filter(function (x) { return x !== d.id; }); keep = true; break;
      case 'deck-del': S.decks = S.decks.filter(function (x) { return x.id !== d.id || x.auto; }); if (S.rdeck === d.id) S.rdeck = ''; back(); break;
      case 'pick': go({ k: 'pick', id: d.id }); break;
      case 'pick-deck': case 'pick-new':
        var ps = setBy(d.id), ids = ps ? setCards(ps) : [d.id], tgt = deckBy(d.d);
        if (a === 'pick-new') { tgt = { id: 'd' + Date.now().toString(36), name: ps ? ps.title : 'Deck ' + decks().length, cards: [] }; S.decks.push(tgt); }
        var added = addCards(tgt, ids); back(); toast(added ? 'Added ' + added + (added === 1 ? ' card' : ' cards') + ' to ' + tgt.name + '.' : 'Already in ' + tgt.name + '.'); break;
      case 'taxon': case 'species': go({ k: 'taxon', id: d.id.indexOf(':') > -1 ? d.id : BIRD_TAXA[d.id] }); break;
      case 'local': go({ k: 'local', id: d.id }); break;
      case 'p-region': if (S.region !== d.id) { S.region = d.id; S.psub = ''; S.peco = ''; S.gs = 0; } S.pedit = true; keep = true; break;
      case 'p-sub': S.psub = S.psub === d.id ? '' : d.id; keep = true; break;
      case 'p-eco': S.peco = S.peco === d.id ? '' : d.id; keep = true; break;
      case 'p-done': S.pedit = false; break;
      case 'p-edit': S.pedit = true; break;
      case 'g-ans': var gq = APP.garden.flow.questions.filter(function (q) { return q.id === d.q; })[0];
        if (gq.type === 'one') { S.gq[d.q] = d.id; S.gs++; }
        else { var ga = S.gq[d.q] || []; S.gq[d.q] = ga.indexOf(d.id) > -1 ? ga.filter(function (x) { return x !== d.id; }) : ga.concat([d.id]); keep = true; } break;
      case 'g-next': S.gs++; break;
      case 'g-back': S.gs = Math.max(0, S.gs - 1); break;
      case 'g-restart': S.gs = 0; break;
      case 'seen': if (S.seen[d.id]) delete S.seen[d.id]; else S.seen[d.id] = 1; keep = true; break;
      case 'guide': go({ k: 'guidepage', id: d.id }); break;
      case 'toast': toast(d.msg); return;
      case 'back': back(); break;
      case 'replay': S.onboard = 1; S.route = []; break;
      case 'reset': S = fresh(); toast('The demo has been reset.'); break;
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

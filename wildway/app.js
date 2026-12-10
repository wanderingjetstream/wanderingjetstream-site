/* Wildway walkthrough — a clickable mock of the iPhone app's five tabs.
   Everything runs in this page. Progress is kept in this browser only (localStorage) and can be reset from You.
   No network requests, no analytics. */
(function () {
  'use strict';
  var KEY = 'wildway-demo-v1';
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
    { id: 'blja', name: 'Blue Jay', sci: 'Cyanocitta cristata', pic: { n: 83 }, marks: ['Crest', 'Black necklace', 'Barred blue wings', 'White wing patches'], look: 'Northern Cardinal — also crested, but red, with a thick orange-red bill and no necklace.' },
    { id: 'noca', name: 'Northern Cardinal', sci: 'Cardinalis cardinalis', pic: { n: 85, crop: 'card' }, marks: ['Crest', 'Thick orange-red bill', 'Black face (male)'], look: 'Summer Tanager — also red in males, but no crest and no black face.' },
    { id: 'bcch', name: 'Black-capped Chickadee', sci: 'Poecile atricapillus', pic: { n: 85, crop: 'chick' }, marks: ['Black cap and bib', 'White cheeks', 'Grey back'], look: 'Carolina Chickadee — very similar; Black-capped shows brighter white edges on the wing feathers.' },
    { id: 'lbdo', name: 'Long-billed Dowitcher', sci: 'Limnodromus scolopaceus', pic: { n: 86 }, marks: ['Long straight bill', 'Rusty underparts in breeding plumage', 'White wedge up the back in flight'], look: 'Short-billed Dowitcher — nearly identical; the call is the surest clue.' }
  ];
  var STOP_STEPS = ['arrive', 'notice', 'name', 'contrast', 'sense', 'recall', 'gold', 'mission'];

  /* ---------- state ---------- */
  var S;
  function fresh() {
    return { onboard: 0, tab: 'learn', route: [], view: 'now', subject: 'birds', interests: ['birds'], level: 0, minutes: 10, home: false, region: 0,
      step: 0, q: 0, answers: {}, stopDone: false, mission: 'none', journal: [], seen: {}, met: {}, review: 0, flipped: false, guide: 'Ruby-throated Hummingbird' };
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
      h += '<div class="p-h">Where are you, roughly?</div><p class="p-sm">Picked by you, never sensed. It decides what shows in Right Now.</p>';
      ['Eastern North America', 'Western North America', 'Somewhere else'].forEach(function (r, i) {
        h += '<button class="choice" data-act="region" data-i="' + i + '" aria-pressed="' + (S.region === i) + '">' + r + '</button>';
      });
      h += '<button class="btn" data-act="ob-next">Continue</button>';
    } else {
      h += '<div class="full"><img src="' + img(78) + '" alt="A painted trail toward a mountain valley"></div><div class="p-h">Your first path</div><p>Backyard and feeder: one bird, one field mark, and something to listen for when you go outside.</p><button class="btn" data-act="ob-done">Start</button>';
    }
    return h + '</div>';
  };
  V.welcome = function () {
    return '<div class="pad"><div class="full"><img src="' + img(78) + '" alt="A painted trail toward a mountain valley"><div class="over"><h3>Wildway</h3><p style="margin:0">Learn what lives around you, then go outside and find it.</p></div></div><button class="btn" data-act="ob-next">Get started</button><p class="p-sm" style="text-align:center">Free. No account. Works offline.</p></div>';
  };

  V.learn = function () {
    var s = subj(S.subject), h = '<div class="pad"><div class="seg" role="group" aria-label="Learn view"><button data-act="view" data-v="now" aria-pressed="' + (S.view === 'now') + '">Right Now</button><button data-act="view" data-v="map" aria-pressed="' + (S.view === 'map') + '">Trail</button></div>';
    if (S.view === 'now') {
      h += '<div class="p-h">Right now</div><div class="p-h2" style="margin-top:0">Out there now</div>';
      h += '<button class="card row" data-act="open-stop"><img src="' + thumb(83) + '" alt=""><div><b>Backyard and feeder</b><span>Blue Jays are around all year in much of eastern North America.</span></div></button>';
      h += '<div class="p-h2">Today\'s review</div><button class="card row" data-act="tab" data-t="review"><img src="' + thumb(74) + '" alt=""><div><b>' + (S.stopDone ? '3 cards due' : 'Nothing due yet') + '</b><span>' + (S.stopDone ? 'About two minutes' : 'Finish a stop and it shows up here') + '</span></div></button>';
      if (S.mission === 'deferred') h += '<div class="p-h2">Finish what you started</div><button class="card row" data-act="open-mission" data-id="birds"><img src="' + thumb(59) + '" alt=""><div><b>' + BIRD_MISSION.title + '</b><span>Field mission · ' + mins(BIRD_MISSION.time) + '</span></div></button>';
      h += '<div class="p-h2">Any time</div><button class="card row" data-act="subject" data-id="plants"><img src="' + thumb(76) + '" alt=""><div><b>Read a twig, leaf by leaf</b><span>Plants · works in any season</span></div></button>';
      return h + '</div>';
    }
    var trail = s.id === 'birds' ? [['Backyard and feeder', 'Blue Jay, Northern Cardinal', 'Listen in layers', 'open-stop'], ['Woodland edge', 'Woodpeckers and nuthatches', 'Bark and branch', ''], ['Pond and marsh', 'Herons and red-winged blackbirds', 'Read the reeds', '']]
      : s.id === 'plants' ? [['Read a twig, leaf by leaf', 'Opposite and alternate leaves', 'Three trees, three textures', ''], ['Flowers and their visitors', 'Petals, sepals and pollinators', 'Watch one flower', ''], ['A tree between seasons', 'Buds, bark and twigs', 'A seasonal twig diary', '']]
      : [['Where the current slows', 'Stream habitat', 'Read the water from shore', ''], ['Shade beside the stream', 'Riparian cover', 'Two patches of shade', ''], ['Who lives in the pool', 'Sunfish and minnows', 'Watch from the bank', '']];
    h += '<div class="full" style="margin-top:0"><img src="' + img(s.id === 'fish' ? 58 : s.id === 'plants' ? 56 : 59) + '" alt="" style="aspect-ratio:16/9"><div class="over"><p class="p-sm" style="margin:0;color:#3a3f39">Your learning trail</p><h3>' + esc(s.name) + '</h3></div></div>';
    h += '<div class="trail">';
    trail.forEach(function (t, i) {
      var done = s.id === 'birds' && i === 0 && S.stopDone, open = i === 0 || (s.id === 'birds' && i === 1 && S.stopDone);
      var act = t[3] ? 'data-act="' + t[3] + '"' : 'data-act="toast" data-msg="' + (open ? 'This stop is live in the app. The demo plays Backyard and feeder.' : 'Stops open one after another.') + '"';
      h += '<div class="tstop' + (done ? ' done' : '') + (open ? '' : ' later') + '"><span class="mark">' + (done ? '✓' : i + 1) + '</span><div><span class="p-sm">' + (done ? 'Completed' : open ? 'Up next' : 'Later') + '</span><b>' + t[0] + '</b><span class="p-sm">' + t[1] + ' · field mission: ' + t[2] + '</span><button class="btn small' + (open ? '' : ' ghost') + '" ' + act + '>' + (done ? 'Revisit' : open ? 'Start' : 'Preview') + '</button></div></div>';
    });
    h += '</div><div class="p-h2">All subjects</div>';
    SUBJECTS.forEach(function (x) {
      h += '<button class="card row" data-act="subject" data-id="' + x.id + '"><img src="' + thumb(x.plate) + '" alt=""><div><b>' + x.name + '</b><span>' + (x.live ? 'Live · ' + (x.id === 'birds' ? (S.stopDone ? '1' : '0') : '0') + ' of 3 stops' : 'Preview · one field mission') + '</span></div></button>';
    });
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
    return h + '<p class="p-sm">A preview has one mission and a journal prompt. Full lessons come later.</p></div>';
  };

  V.stop = function () {
    var st = STOP_STEPS[S.step], sp1 = sp('blja'), h = '<div class="pad">' + backBtn('Map') + '<div class="progress"><i style="width:' + Math.round(((S.step + 1) / STOP_STEPS.length) * 100) + '%"></i></div>';
    if (st === 'arrive') {
      return '<div class="pad"><div class="full"><img src="' + img(59) + '" alt="Painted deciduous woodland with a stream"><div class="over"><h3>Backyard and feeder</h3><p style="margin:0">A loud call cuts across the yard. Something blue moves in the oak.</p></div></div><button class="btn" data-act="next">Begin</button>' + backBtn('Map') + '</div>';
    }
    if (st === 'notice') {
      h += '<div class="p-h2" style="margin-top:0">Notice</div><p>Three birds on the rail. Tap the one with barred blue wings.</p><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">';
      ['jay', 'card', 'chick'].forEach(function (c, i) {
        var a = S.answers.notice, cls = a === undefined ? '' : (i === 0 ? ' right' : (a === i ? ' wrong' : ''));
        h += '<button class="choice' + cls + '" style="padding:4px" data-act="notice" data-i="' + i + '" aria-label="Bird ' + (i + 1) + '">' + pic({ n: 85, crop: c }, '') + '</button>';
      });
      h += '</div>' + (S.answers.notice === 0 ? '<p>Yes — the left bird.</p><button class="btn" data-act="next">Continue</button>' : S.answers.notice !== undefined ? '<p class="p-sm">Not that one. Look at the wings.</p>' : '');
      return h + '</div>';
    }
    if (st === 'name') {
      S.met.blja = 1;
      return h + pic(sp1.pic, 'Painted Blue Jay feeding') + '<div class="p-h" style="margin-top:12px">' + sp1.name + '</div><p style="margin:0"><i>' + sp1.sci + '</i></p><p><b>Crest up, necklace on.</b></p><div class="chips">' + sp1.marks.map(function (m) { return '<span class="chip">' + m + '</span>'; }).join('') + '</div><p class="src">Field marks: Cornell Lab of Ornithology, All About Birds.</p><button class="btn" data-act="next">Continue</button></div>';
    }
    if (st === 'contrast') {
      var a = S.answers.contrast;
      h += '<div class="p-h2" style="margin-top:0">Contrast</div><p>Both can raise a crest. Which is the jay?</p><div class="two">';
      [['jay', 0], ['card', 1]].forEach(function (c) {
        var cls = a === undefined ? '' : (c[1] === 0 ? ' right' : (a === 1 ? ' wrong' : ''));
        h += '<button class="choice' + cls + '" style="padding:4px" data-act="contrast" data-i="' + c[1] + '" aria-label="' + (c[1] === 0 ? 'Left bird' : 'Right bird') + '">' + pic({ n: 85, crop: c[0] }, '') + '</button>';
      });
      h += '</div>';
      if (a !== undefined) {
        S.met.noca = 1;
        h += '<p>' + (a === 0 ? 'Right. ' : 'That\'s the cardinal. ') + 'The jay has barred blue wings and a black necklace; the cardinal has a thick orange-red bill.</p><button class="btn" data-act="next">Continue</button>';
      }
      return h + '</div>';
    }
    if (st === 'sense') {
      var bars = ''; for (var i = 0; i < 48; i++) { bars += '<i style="height:' + (18 + Math.round(70 * Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.23)))) + '%"></i>'; }
      return h + '<div class="p-h2" style="margin-top:0">Listen</div><p>Blue Jays are loud. Listen for a harsh, repeated <i>jeer</i>.</p><div class="wave" aria-hidden="true">' + bars + '</div><p class="p-sm">In the app this plays a real recording, credited to its recordist. This page has no audio.</p><button class="btn" data-act="next">Continue</button></div>';
    }
    if (st === 'recall') {
      var Q = [['Which combination fits a Blue Jay?', ['Barred blue wing and black necklace', 'Solid grey back and red breast', 'Long yellow legs and a curved bill'], 0],
               ['A feeding jay flattens its crest. Which clue still helps?', ['The nearest flower', 'The wing pattern', 'The height of the clouds'], 1]][S.q];
      var r = S.answers['q' + S.q];
      h += '<div class="p-h2" style="margin-top:0">Recall ' + (S.q + 1) + ' of 2</div><p>' + Q[0] + '</p>';
      Q[1].forEach(function (o, i) {
        var cls = r === undefined ? '' : (i === Q[2] ? ' right' : (r === i ? ' wrong' : ''));
        h += '<button class="choice' + cls + '" data-act="recall" data-i="' + i + '"' + (r !== undefined ? ' disabled' : '') + '>' + o + '</button>';
      });
      if (r !== undefined) h += '<button class="btn" data-act="' + (S.q === 0 ? 'q-next' : 'next') + '">Continue</button>';
      return h + '</div>';
    }
    if (st === 'gold') {
      S.stopDone = true;
      return h + '<div class="gold"><div class="medal">★</div><div class="p-h" style="margin:0">Stop complete</div><p>A jay\'s blue isn\'t pigment. Tiny structures in the feather scatter blue light, so a feather seen with the light behind it looks grey-brown.</p><p class="src">Source: Cornell Lab of Ornithology, All About Birds.</p></div><button class="btn" data-act="next">One more thing</button></div>';
    }
    return h + missionCard(BIRD_MISSION, 'birds') + '</div>';
  };
  function missionCard(m, id) {
    var h = '<div class="p-h2" style="margin-top:0">Field mission</div><div class="card"><div class="p-h" style="font-size:21px">' + m.title + '</div><p class="p-sm" style="margin-top:0">' + mins(m.time) + ' · ' + m.where + '</p><ol>' + m.steps.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol><p style="background:var(--sage);border-radius:10px;padding:8px 10px;font-size:15px"><b>At home or seated:</b> ' + m.alt + '</p></div>';
    h += '<button class="btn" data-act="mission-done" data-id="' + id + '">I did it</button><button class="btn ghost" data-act="mission-defer" data-id="' + id + '">Do it later</button>';
    return h + '<p class="p-sm">You keep the stop either way. Nothing is uploaded.</p>';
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
    var h = '<div class="pad"><div class="p-h">Review</div>';
    if (!S.stopDone) return h + '<div class="card"><p style="margin-top:0"><b>Nothing due yet.</b></p><p class="p-sm">Finish a stop in Learn. Its bird, sound and fact come back here on a spaced schedule.</p><button class="btn" data-act="tab" data-t="learn">Go to Learn</button></div></div>';
    var cards = [
      { q: 'Name this bird.', p: { n: 83 }, a: 'Blue Jay' },
      { q: 'Jay or cardinal: which has a black necklace?', a: 'The Blue Jay' },
      { q: 'Why can a Blue Jay look grey-brown with the light behind it?', a: 'Its blue comes from feather structure, not pigment.' }];
    if (S.review >= cards.length) return h + '<div class="card flip"><div class="p-h" style="font-size:22px">Done for today</div><p class="p-sm">Blue Jay now counts as learned in the Field Guide. These cards come back in a few days, then less and less often.</p><button class="btn small ghost" data-act="review-reset">Go again</button></div></div>';
    var c = cards[S.review];
    h += '<p class="p-sm">' + (S.review + 1) + ' of ' + cards.length + '</p><div class="card flip">' + (c.p ? pic(c.p, 'A painted bird to name') : '') + '<p><b>' + c.q + '</b></p>' + (S.flipped ? '<p style="color:var(--forest);font-weight:700">' + c.a + '</p>' : '<button class="btn small" data-act="flip">Show answer</button>') + '</div>';
    if (S.flipped) h += '<div class="rate">' + ['Again', 'Hard', 'Good', 'Easy'].map(function (r) { return '<button data-act="rate">' + r + '</button>'; }).join('') + '</div>';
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
    h += '<div class="p-h2">Courses <span class="tag beta">Beta</span></div>';
    [['Woodland fungi, from the path', 'Field mycologist', 40], ['Warblers by ear', 'Migration educator', 74]].forEach(function (c) {
      h += '<div class="card row" style="cursor:default"><img src="' + thumb(c[2]) + '" alt=""><div><b>' + c[0] + '</b><span>SAMPLE · ' + c[1] + '<br>Free during beta. Pricing comes later.</span></div></div>';
    });
    h += '<div class="p-h2">Community <span class="tag beta">Beta</span></div>';
    [['Saturday field circle', 'All ages, step-free route', 79], ['Binocular lending shelf', 'Borrow a pair for a month', 18]].forEach(function (c) {
      h += '<div class="card row" style="cursor:default"><img src="' + thumb(c[2]) + '" alt=""><div style="flex:1"><b>' + c[0] + '</b><span>SAMPLE · ' + c[1] + '</span></div><button class="btn small ghost" data-act="toast" data-msg="Preview — nothing is sent.">Join</button></div>';
    });
    return h + '</div>';
  };
  V.guidepage = function (id) {
    var g = GUIDES[id];
    return '<div class="pad">' + backBtn('Explore') + '<div class="p-h">' + g[0] + '</div><p>' + g[1] + '</p><p class="p-sm">Guidance only: Wildway lists no shops and earns nothing from links.</p></div>';
  };

  V.you = function () {
    var h = '<div class="pad"><div class="p-h">You</div><div class="card"><div class="list-row"><span>Guide bird</span><b>' + S.guide + '</b></div><div class="list-row"><span>Region</span><b>' + ['Eastern North America', 'Western North America', 'Somewhere else'][S.region] + '</b></div><div class="list-row" style="border:0"><span>Sessions</span><b>' + S.minutes + ' min' + (S.home ? ' · home or seated' : '') + '</b></div></div>';
    h += '<div class="p-h2">Journal</div>';
    if (!S.journal.length) h += '<p class="p-sm">Lines you write after a field mission land here. They never leave the phone.</p>';
    S.journal.slice().reverse().forEach(function (j) { h += '<div class="card"><b>' + esc(j.t) + '</b><p class="p-sm" style="margin:4px 0 0">' + esc(j.m) + ' · ' + esc(j.d) + '</p></div>'; });
    h += '<div class="p-h2">Plans <span class="tag beta">Beta</span></div>';
    [['Free', 'Everything in Wildway today.', 0], ['Plus', 'Deeper review and more regional packs.', 1], ['Expert courses', 'Courses by working naturalists.', 1]].forEach(function (p) {
      h += '<div class="card"><b>' + p[0] + '</b><p class="p-sm" style="margin:4px 0 0">' + p[1] + (p[2] ? ' Free during beta. Pricing comes later.' : '') + '</p></div>';
    });
    return h + '<button class="btn ghost" data-act="replay">Replay setup</button><button class="btn ghost" data-act="reset">Reset this demo</button><p class="p-sm">Wildway is a free, provisional proof of concept: facts carry sources and are checked by automated review, not a named expert. Credits: illustrations are AI illustration. Field facts from the Cornell Lab of Ornithology.</p></div>';
  };

  /* ---------- render ---------- */
  var phone = document.getElementById('phone'), screen = document.getElementById('p-screen'), tabs = document.getElementById('p-tabs'), toastT;
  function render() {
    var h, r = top();
    if (S.onboard < 6) h = S.onboard === 0 ? V.welcome() : V.onboard();
    else if (r) h = r.k === 'sheet' ? V[S.tab === 'learn' ? 'learn' : S.tab]() + V.sheet() : V[r.k](r.id);
    else h = V[{ learn: 'learn', review: 'review', guide: 'guide', explore: 'explore', you: 'you' }[S.tab]]();
    screen.innerHTML = h;
    var quiet = S.onboard < 6 || (r && (r.k === 'stop' || r.k === 'mission' || r.k === 'reflect'));
    phone.classList.toggle('quiet', !!quiet);
    Array.prototype.forEach.call(tabs.querySelectorAll('button'), function (b) { b.setAttribute('aria-current', b.dataset.t === S.tab ? 'page' : 'false'); });
    save();
  }
  function toast(msg) {
    var t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    phone.appendChild(t); clearTimeout(toastT); toastT = setTimeout(function () { t.remove(); }, 2600);
  }
  function scrollTop() { screen.scrollTop = 0; }

  phone.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]'); if (!el || !phone.contains(el)) return;
    if (el.dataset.stop && e.target === el) return;
    var a = el.dataset.act, d = el.dataset;
    if (a === 'home') return;
    switch (a) {
      case 'ob-next': S.onboard++; break;
      case 'ob-skip': case 'ob-done': S.onboard = 6; S.tab = 'learn'; S.route = []; if (a === 'ob-done') { go({ k: 'stop' }); S.step = 0; } break;
      case 'interest': var i = S.interests.indexOf(d.id); if (i > -1) S.interests.splice(i, 1); else S.interests.push(d.id); break;
      case 'level': S.level = +d.i; break;
      case 'minutes': S.minutes = +d.m; break;
      case 'region': S.region = +d.i; break;
      case 'tab': S.tab = d.t; S.route = []; break;
      case 'view': S.view = d.v; break;
      case 'sheet': go({ k: 'sheet' }); break;
      case 'close-sheet': if (e.target !== el && !e.target.closest('.btn')) return; back(); break;
      case 'subject': S.route = []; S.subject = d.id; var s = subj(d.id); S.tab = 'learn';
        if (s.live) { S.view = 'map'; } else { go({ k: 'preview', id: d.id }); } break;
      case 'safe': S['safe_' + d.id] = 1; break;
      case 'open-stop': S.tab = 'learn'; S.subject = 'birds'; go({ k: 'stop' }); S.step = 0; S.q = 0; S.answers = {}; break;
      case 'next': S.step = Math.min(S.step + 1, STOP_STEPS.length - 1); break;
      case 'q-next': S.q = 1; break;
      case 'notice': if (S.answers.notice !== 0) S.answers.notice = +d.i; break;
      case 'contrast': if (S.answers.contrast === undefined) S.answers.contrast = +d.i; break;
      case 'recall': if (S.answers['q' + S.q] === undefined) S.answers['q' + S.q] = +d.i; break;
      case 'open-mission': go({ k: 'mission', id: d.id }); break;
      case 'mission-defer': if (d.id === 'birds') S.mission = 'deferred'; S.route = []; S.tab = d.id === 'birds' ? 'learn' : S.tab; toast('Saved for later. You keep the stop.'); break;
      case 'mission-done': if (d.id === 'birds') S.mission = 'done'; S.route = [{ k: 'reflect', id: d.id }]; break;
      case 'journal-save':
        var v = (document.getElementById('jr').value || '').trim().slice(0, 200);
        var m = d.id === 'birds' ? BIRD_MISSION : subj(d.id).mission;
        if (v) S.journal.push({ t: v, m: m.title, d: new Date().toLocaleDateString() });
        S.route = []; toast(v ? 'Saved to your journal (in You).' : 'Nothing to save.'); break;
      case 'journal-skip': S.route = []; break;
      case 'flip': S.flipped = true; break;
      case 'rate': S.review++; S.flipped = false; if (S.review >= 3) S.learnedJay = 1; break;
      case 'review-reset': S.review = 0; break;
      case 'species': go({ k: 'species', id: d.id }); break;
      case 'seen': S.seen[d.id] = !S.seen[d.id]; break;
      case 'guide': go({ k: 'guidepage', id: d.id }); break;
      case 'toast': toast(d.msg); return;
      case 'back': back(); break;
      case 'replay': S.onboard = 1; S.route = []; break;
      case 'reset': S = fresh(); toast('Demo reset.'); break;
    }
    render(); if (a !== 'interest' && a !== 'seen' && a !== 'notice' && a !== 'contrast' && a !== 'recall' && a !== 'flip') scrollTop();
  });
  phone.addEventListener('change', function (e) { if (e.target.dataset.act === 'home') { S.home = e.target.checked; save(); } });
  tabs.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (S.onboard < 6) S.onboard = 6;
    S.tab = b.dataset.t; S.route = []; render(); scrollTop();
  });
  render();
})();

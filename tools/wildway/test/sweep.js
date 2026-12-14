// Opens every lesson, local example, plant page and 40 garden answer sets. Run: node tools/wildway/test/sweep.js
const H = require('./harness.js');
const CAT = window.WILDWAY_CATALOG, APP = window.WILDWAY_APP;
let fails = 0; const fail = m => { fails++; console.log('FAIL', m); };
const base = { onboard: 6, unlocked: 1, interests: ['plants'], region: 'mid-atlantic' };
CAT.courses.filter(c => c.id !== 'birds').forEach(c => { base['safe_' + c.id] = 1; });
let lessons = 0, units = 0;
CAT.courses.forEach(c => {
  if (!c.units || c.id === 'birds') return;
  c.units.forEach(u => {
    units++;
    H.boot(Object.assign({}, base, { tab: 'learn', route: [{ k: 'cunit', c: c.id, u: u.code }] }));
    const nL = (H.html.match(/data-act="clesson"/g) || []).length;
    if (!nL) { fail('no lessons ' + c.id + '/' + u.code); return; }
    if (!/data-act="pick"/.test(H.html)) fail('no add button ' + c.id + '/' + u.code);
    for (let i = 0; i < nL; i++) {
      H.click('clesson', { c: c.id, u: u.code, i });
      let k = 0; while ((H.find('c-next') || H.find('c-ans', { i: 0 })) && k++ < 20) { if (H.find('c-ans', { i: 0 })) { if (!/Choose an answer/.test(H.html)) fail('check without prompt ' + c.id + '/' + u.code + '/' + i); H.click('c-ans', { i: 0 }); if (!/class="why"/.test(H.html)) fail('no feedback ' + c.id + '/' + u.code + '/' + i); } else H.click('c-next'); }
      if (!/Lesson complete/.test(H.html)) fail('lesson did not finish ' + c.id + '/' + u.code + '/' + i);
      lessons++;
      H.click('back', {}, { soft: true });
    }
    ['ccase', 'cboss'].forEach(a => { H.boot(Object.assign({}, base, { tab: 'learn', route: [{ k: 'cunit', c: c.id, u: u.code }] })); H.click(a, { c: c.id, u: u.code }, { soft: true }); });
  });
  H.boot(Object.assign({}, base, { tab: 'learn', route: [{ k: 'csources', c: c.id }] }));
  H.boot(Object.assign({}, base, { tab: 'learn', route: [{ k: 'cwalk', c: c.id }] }));
});
Object.keys(window.WILDWAY_COURSE.play).forEach(id => {
  const L = window.WILDWAY_COURSE.play[id];
  H.boot(Object.assign({}, base, { tab: 'learn', interests: ['birds'], route: [{ k: 'unit', s: 'birds', n: L.unit }] }));
  if (!H.click('lesson', { id }, { soft: true })) { fail('no bird lesson button ' + id); return; }
  let k = 0; while (H.find('l-next') && k++ < 40) H.click('l-next');
  k = 0; while (H.find('l-ans', { i: 0 }) && k++ < 40) { H.click('l-ans', { i: 0 }); H.click('l-qnext'); }
  if (!/Lesson complete/.test(H.html)) fail('bird lesson did not finish ' + id); lessons++;
});
console.log('units', units, 'lessons', lessons);
// every local item, in every region, every tab
APP.local.forEach(it => { H.boot(Object.assign({}, base, { tab: 'near', route: [{ k: 'local', id: it.id }] })); if (!H.html.includes('Example')) fail('no example mark ' + it.id); });
CAT.regions.forEach(r => ['learn', 'review', 'near', 'garden', 'you'].forEach(t => H.boot(Object.assign({}, base, { region: r, tab: t }))));
H.boot(Object.assign({}, base, { region: '', tab: 'near' })); H.boot(Object.assign({}, base, { region: '', tab: 'garden' }));
// every taxon page
H.boot(Object.assign({}, base, { tab: 'garden' }));
const G = window.WILDWAY_GARDEN['mid-atlantic'];
G.plants.forEach(p => { H.boot(Object.assign({}, base, { tab: 'review', rv: 'guide', route: [{ k: 'taxon', id: p.id }] })); if (!/Source:/.test(H.html)) fail('no sources ' + p.id); });
['taxon:cyanocitta-cristata', 'taxon:cardinalis-cardinalis', 'taxon:poecile-atricapillus', 'taxon:limnodromus-scolopaceus'].forEach(id => H.boot(Object.assign({}, base, { tab: 'review', route: [{ k: 'taxon', id }] })));
// garden flow, many answer sets
const Q = APP.garden.flow.questions; let plans = 0;
const pickOne = (q, j) => q.options[j % q.options.length].id;
for (let j = 0; j < 40; j++) {
  const gq = {};
  Q.forEach((q, qi) => {
    if (q.type === 'one') gq[q.id] = pickOne(q, j + qi);
    else gq[q.id] = q.options.filter((o, oi) => ((j >> oi) + qi) % 3 === 0).map(o => o.id);
  });
  if (!gq.goals.length) gq.goals = ['bees'];
  H.boot(Object.assign({}, base, { tab: 'garden', gq, gs: 99 }));
  if (!/In bloom, month by month/.test(H.html)) fail('no plan for ' + JSON.stringify(gq)); else plans++;
  const plan = window.WILDWAY_REF.gardenPlan(gq, G);
  const picks = plan.picks || []; 
  if (gq.limits && gq.limits.includes('renting') && picks.some(p => /tree/.test(p.p.layer))) fail('tree for renter');
  if (/containers|window/.test(gq.space) && picks.some(p => p.p.height && p.p.height.v[0] > 4)) fail('tall plant in a pot');
  if (gq.goals.includes('monarchs') && picks.length && !picks.some(p => /^Asclepias/.test(p.p.sci)) && !(plan.missing||[]).includes('monarchs')) fail('no milkweed ' + JSON.stringify(gq));
}
console.log('plans', plans);
// old save migration
H.boot({ onboard: 6, tab: 'guide', seen: { blja: 1 }, studied: { x: 1 } }); if (!/Field Guide/.test(H.html)) fail('old guide tab');
H.boot({ onboard: 6, tab: 'explore' }); H.boot({ onboard: 6, tab: 'nonsense' });
console.log('fails', fails, 'problems', H.bad.length, 'requests', H.requests.filter(r => !/^(courses|garden)\//.test(r)).length);
H.bad.slice(0, 15).forEach(b => console.log(b));
console.log('text hits', Object.keys(H.TXT).length); Object.keys(H.TXT).slice(0, 40).forEach(x => console.log('  ' + x));
process.exitCode = (fails || H.bad.length) ? 1 : 0;

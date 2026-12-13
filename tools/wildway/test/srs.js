// Checks the review scheduler against the numbers ported from Wayword. Run: node tools/wildway/test/srs.js
require('./harness.js');
const R = window.WILDWAY_REF; let f = 0; const eq = (a, b, m) => { if (!(Math.abs(a - b) <= 0.01 + 1e-9 * Math.abs(b)) || a === undefined) { f++; console.log('FAIL', m, a, b); } };
const now = 0;
eq(R.rate(null, 0, now).iv, 1, 'new again'); eq(R.rate(null, 1, now).iv, 5, 'new hard'); eq(R.rate(null, 2, now).iv, 1440, 'new good'); eq(R.rate(null, 3, now).iv, 2880, 'new easy');
let c = R.rate(null, 2, now); eq(c.ms, 5, 'strength +5'); eq(c.rp, 1, 'rp 1');
c = R.rate(c, 2, now); eq(c.iv, 1440 * 1.8 * 1.005, 'good grows by 1.8 times strength bonus'); if (c.st !== 'review') { f++; console.log('FAIL status', c.st); }
let d = R.rate(c, 0, now); eq(d.iv, 1, 'again resets'); eq(d.lp, 1, 'lapse'); eq(d.ms, 0, 'strength -20 clamps at 0'); if (d.st !== 'relearning') { f++; console.log('FAIL relearn', d.st); }
eq(R.rate(c, 1, now).iv, c.iv * 0.15, 'hard shrinks');
let e = { iv: 60, rp: 1, ms: 0, st: 'learning' }; eq(R.rate(e, 3, now).iv, 5760, 'easy under two hours jumps to four days');
let g = { iv: 30, rp: 1, ms: 0, st: 'learning' }; eq(R.rate(g, 2, now).iv, 1440, 'good under a day goes to a day');
let m = { iv: 400000, rp: 9, ms: 100, st: 'review' }; eq(R.rate(m, 3, now).iv, 525600, 'capped at a year');
eq(Math.round(R.rate(c, 2, now).due / 60000), Math.round(R.rate(c, 2, now).iv), 'due is now plus interval');
console.log('srs fails', f); process.exitCode = f ? 1 : 0;

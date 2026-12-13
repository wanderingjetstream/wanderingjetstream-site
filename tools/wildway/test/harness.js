// Minimal DOM stand-in to play the Wildway demo in node. No packages, no network.
const fs = require('fs'), path = require('path'), vm = require('vm');
const SITE = process.env.WILDWAY_SITE || path.join(__dirname, '..', '..', '..', 'wildway');
const store = {}, queue = [], requests = [];
let html = '', clickH = null, tabH = null, toasts = [];
const el = (o) => Object.assign({ addEventListener(t, f) { if (t === 'click') this._click = f; }, classList: { toggle() {} }, contains: () => true, appendChild(t) { toasts.push(t.textContent); }, querySelectorAll: () => [], setAttribute() {} }, o);
const screen = el({ scrollTop: 0 }); Object.defineProperty(screen, 'innerHTML', { set(v) { html = v; }, get() { return html; } });
const phone = el({}), tabs = el({});
global.window = global;
global.localStorage = { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = String(v); } };
global.MouseEvent = function () {};
global.document = {
  getElementById: id => ({ phone, 'p-screen': screen, 'p-tabs': tabs }[id] || (id === 'jr' ? { value: 'A line' } : null)),
  createElement: () => ({ remove() {}, setAttribute() {} }),
  head: { appendChild(sc) { requests.push(sc.src); queue.push(sc); } },
};
function load(f) { vm.runInThisContext(fs.readFileSync(path.join(SITE, f), 'utf8'), { filename: f }); }
['regions.js', 'course.js', 'catalog.js', 'app-data.js', 'app.js'].forEach(load);
function flush() { while (queue.length) { const sc = queue.shift(); const f = sc.src.split('?')[0]; if (!/^(courses|garden)\/[a-z-]+\.js$/.test(f)) throw new Error('unexpected request ' + sc.src); load(f); sc.onload(); } }
function attrs(tag) { const d = {}; tag.replace(/([\w-]+)="([^"]*)"/g, (m, k, v) => { d[k] = v.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); }); return d; }
function els() { return (html.match(/<[a-z]+\b[^>]*data-act="[^"]*"[^>]*>/g) || []).map(t => ({ tag: t, a: attrs(t) })); }
function find(act, want = {}) { return els().find(e => e.a['data-act'] === act && Object.keys(want).every(k => e.a['data-' + k] === String(want[k])) && !/\sdisabled[\s>]/.test(e.tag)); }
function click(act, want = {}, opt = {}) {
  const e = find(act, want);
  if (!e) { if (opt.soft) return false; throw new Error('no element ' + act + ' ' + JSON.stringify(want) + '\n' + html.slice(0, 1500)); }
  const dataset = {}; Object.keys(e.a).forEach(k => { if (k.startsWith('data-')) dataset[k.slice(5).replace(/-(\w)/g, (m, c) => c.toUpperCase())] = e.a[k]; });
  const target = { dataset, closest: () => target, getAttribute: k => e.a[k] };
  phone._click({ target });
  flush(); check(); return true;
}
function tab(t) { tabs._click({ target: { closest: () => ({ dataset: { t } }) } }); flush(); check(); }
const bad = [];
const TXT = {};
function check() {
  const t = html.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ');
  [/\s[\u2014\u2013]\s|\u2014/, /\bseamless|\bcurated|\bimmersive|dive in|your journey|\bunlock your|\bembark/i, /\b(colour|metre|centre|programme|labelled|organiser|grey)s?\b/i].forEach(re => { const m = t.match(new RegExp('.{0,50}' + re.source + '.{0,30}', re.flags)); if (m) TXT[m[0].trim()] = 1; });
  if (/undefined|NaN|\[object Object\]|null<|>null/.test(html)) bad.push('bad text: ' + html.match(/.{0,80}(undefined|NaN|\[object Object\]|null<|>null).{0,40}/)[0]);
  (html.match(/(src|href)="[^"]*"/g) || []).forEach(a => { if (/src="(https?:)?\/\//.test(a)) bad.push('external src ' + a); });
}
function boot(state) { for (const k in store) delete store[k]; if (state) store['wildway-demo-v4'] = JSON.stringify(state); load('app.js'); flush(); check(); }
module.exports = { TXT, boot, load, click, tab, find, els, get html() { return html; }, store, requests, toasts, bad, flush, state: () => JSON.parse(store['wildway-demo-v4']) };

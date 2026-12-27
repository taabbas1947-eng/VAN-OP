/* BUILD 2026-12-26f (D-489, R-093). Tahir, 26 Dec 2026, option 2: what is odd stands at the top of the 4 approval sheets, and each point is looked at before
   the approval. The whole app is loaded and the real sheets run; names and numbers are invented.
   Fails on the 26e build. Run: node apps/o2s/tests/lookfirst1226f.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, eq, report, html } = H;
const els = {};
function stub() { const f = function () { return stub(); };
  return new Proxy(f, { get(t, k) { if (k === Symbol.toPrimitive || k === 'toString' || k === 'valueOf') return () => ''; if (k === 'length') return 0; if (k === 'then') return undefined;
    if (k === 'children' || k === 'childNodes') return []; if (k === 'value' || k === 'innerHTML' || k === 'textContent' || k === 'id') return ''; return stub(); }, set() { return true; }, apply() { return stub(); } }); }
let open = true;
function app() {
  const el = id => els[id] || (els[id] = { id, value: '', innerHTML: '', textContent: '', style: {}, dataset: {}, classList: { add() { if (id === 'modalBg') open = true; }, remove(k) { if (id === 'modalBg' && k === 'open') open = false; }, contains: () => id === 'modalBg' && open, toggle() {} }, setAttribute() {}, removeAttribute() {}, addEventListener() {}, querySelectorAll: () => [], querySelector: () => null, focus() {}, scrollIntoView() {}, closest: () => null });
  const doc = new Proxy({}, { get(t, k) { if (k === 'getElementById') return el; if (k === 'querySelectorAll') return () => []; if (k === 'querySelector') return () => null; return stub(); }, set() { return true; } });
  const c = { console: { log() {}, warn() {}, error() {}, info() {} }, Math, JSON, Date, Object, Array, String, Number, Boolean, RegExp, Error, Set, Map, Promise, parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent, Intl, Symbol, WeakMap,
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0, queueMicrotask() {}, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    fetch: () => new Promise(() => {}), navigator: { userAgent: 't', onLine: true }, location: { href: 'http://x/o2s', pathname: '/o2s', search: '', hash: '', reload() {} }, history: { replaceState() {}, pushState() {} }, alert() {}, confirm: () => true, prompt: () => null,
    Blob: function () {}, URL: { createObjectURL: () => '', revokeObjectURL() {} }, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }), getComputedStyle: () => stub(), Chart: function () { return stub(); }, crypto: { randomUUID: () => 'u' + Math.random(), getRandomValues: a => a } };
  c.document = doc; c.window = c; c.self = c; c.globalThis = c; vm.createContext(c);
  const re = /<script(?![^>]*\bsrc=)(?![^>]*id="sysdocData")[^>]*>([\s\S]*?)<\/script>/g; let m; while ((m = re.exec(html))) { try { vm.runInContext(m[1], c); } catch (e) {} }
  vm.runInContext('var __t=[], __saves=0; save=function(){ __saves++; }; render=function(){ _plMemo=null; }; toast=function(x){ __t.push(String(x)); }; unitOf=function(){ return "Kg"; };', c);
  return c; }
(async () => { try {
const w = app(), run = x => vm.runInContext(x, w), J = x => JSON.parse(run('JSON.stringify(' + x + ')'));
const NAME = 'Look at this first (2026-12-26f)';
if (run('typeof apPts') === 'undefined') { ok('O2S has the points to look at', false); report(NAME); process.exit(1); }
const U = { fahim: ['Plant Manager', 'Fahim Asghar'], yawar: ['CFO', 'Yawar Hussain'], tahir: ['COO', 'Tahir Abbas'], saad: ['Supply Chain', 'Saad Jamal'], jawad: ['Production', 'Jawad Naseer'] };
const as = u => { w.__a = { role: U[u][0], name: U[u][1], username: u }; run('state.role=__a.role; state.currentUser=__a; __t.length=0;'); };
run('TODAY=new Date("2026-12-26T07:00:00Z"); may=function(){return true;}');   // the rights are tested elsewhere
const L = (id, brand, ordered, x) => Object.assign({ id, brand, base: brand, pack: 10, ordered, produced: 0, packed: 0, dispatched: 0, delivered: 0, price: 4321 }, x || {});
const O = (id, po, client, lines, x) => Object.assign({ id, po, client, received: '2026-11-0' + id.slice(-1), acknowledged: true, erpSo: 'SO-' + id, lines }, x || {});
const base = () => ({ currentUser: null, shipments: [], prs: [], rmChecks: [], actionLog: [],
  orders: [
    O('o1', 'PO-1', 'D1 | Alpha Agri', [L('l1', 'Basic', 50000, { dispatched: 28000, delivered: 28000, shortClose: { requestedBy: 'Saad Jamal', requestedAt: '2026-12-26T05:00:00Z', reasonCode: 'customer_cancelled', reason: 'new PO', stock: { choice: 'none' } },
      shortCloseHistory: [1, 2, 3, 4].map(i => ({ id: 'S' + i, requestedAt: '2026-09-20T05:00:00Z', refusedAt: i < 4 ? '2026-09-26T05:00:00Z' : '2026-12-22T05:00:00Z', refusedBy: 'Fahim Asghar', refusedWhy: i < 4 ? 'order is <b>active' : 'fix the 15 Kg' })) })]),
    O('o2', 'PO-2', 'D1 | Alpha Agri Ltd', [L('l2', 'Basic', 80000, { dispatched: 20000 })]),
    O('o3', 'PO-3', 'D2 | Beta Agri', [L('l3', 'Basic', 5000)]) ] });
const load = (st, u) => { w.__s = JSON.parse(JSON.stringify(st || base())); run('state=Object.assign({},state,{batches:[],packingLog:[],inspections:[],productionLog:[],corrections:[]},__s); __saves=0;'); as(u || 'tahir'); els.modal && (els.modal.innerHTML = ''); open = false; };
const said = () => run('__t[__t.length-1]||""'), sheet = () => els.modal.innerHTML, txt = () => sheet().replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const pts = (k, a, b) => J('apPts(' + [k, a, b || ''].map(x => JSON.stringify(x)).join() + ').map(function(p){return p.t})');
/* the green button of the sheet, run as the browser runs it */
const green = () => { const m = [...sheet().matchAll(/<button class="green" onclick="([^"]*)"/g)].pop(); if (!m) return false; run(m[1].replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&')); return true; };
const look = () => { let n = 0; const c = J('apSeen.L.length'); for (let i = 0; i < c; i++) { run('apLook(' + i + ')'); n++; } return n; };
const logged = () => J('state.actionLog.map(function(a){return a.what})').filter(x => /^Looked at before/.test(x));

/* close short */
load(null, 'fahim'); let p = pts('close', 'o1', 'l1');
eq('close short: 2 points', p.length, 2);
ok('...each refusal once, with day, name and reason', /^Refused before, 2 times: 26 Sep 2026 by Fahim Asghar, .order is <b>active.; 22 Dec 2026 by/.test(p[0]));
ok('...the other PO with what is still to send', p[1] === 'The same product is also open on PO PO-2 of 2 Nov 2026 (Basic, 60,000 Kg to send).');
run('openShortCloseReview("o1","l1")'); let h = sheet();
ok('...they stand above the facts', h.indexOf('Look at this first') > 0 && h.indexOf('Look at this first') < h.indexOf('Asked by'));
ok('...typed text is shown as text', !/<b>active/.test(h) && /&lt;b&gt;active/.test(h));
green(); ok('approve without looking: refused', /Look at the 2 yellow boxes/.test(said()) && !run('state.orders[0].lines[0].shortClose.approvedAt') && open);
run('apLook(0)'); green(); ok('1 of 2 looked at: still refused', /Look at the yellow box/.test(said()) && !run('state.orders[0].lines[0].shortClose.approvedAt'));
eq('...the pressed one stays pressed', run('Object.keys(apSeen.ok).length'), 1);
run('apLook(1)'); green(); ok('both looked at: approved', !!run('state.orders[0].lines[0].shortClose.approvedAt') && !open);
ok('...the action log keeps what was looked at', logged().length === 1 && /close short PO-1 Basic: Refused before/.test(logged()[0]));
load(null, 'fahim'); run('openShortCloseReview("o1","l1")'); look(); run('openShortCloseReview("o1","l1")'); green(); ok('opened again: asked again', !run('state.orders[0].lines[0].shortClose.approvedAt'));
look(); run('state.orders[1].lines[0].dispatched=30000'); green(); ok('fewer Kg left on the same PO is not a new question', !!run('state.orders[0].lines[0].shortClose.approvedAt'));
load(null, 'fahim'); run('openShortCloseReview("o1","l1")'); look(); run('state.orders.push(JSON.parse(JSON.stringify(state.orders[1])));state.orders[3].id="o9";state.orders[3].po="PO-9"'); green(); ok('another PO came in meanwhile: asked about it', !run('state.orders[0].lines[0].shortClose.approvedAt') && /PO PO-9/.test(txt()));
{ const s = base(); s.orders[1].lines[0].dispatched = 80000; delete s.orders[0].lines[0].shortCloseHistory; load(s, 'fahim'); eq('nothing odd: no point', pts('close', 'o1', 'l1').join('|'), ''); run('openShortCloseReview("o1","l1")'); ok('...no box', !/Look at this first/.test(sheet())); green(); ok('...approved with 1 press', !!run('state.orders[0].lines[0].shortClose.approvedAt') && !logged().length); }
{ const s = base(); s.orders[0].lines[0].shortCloseHistory = [{ requestedAt: '2026-12-26T05:00:00Z', refusedAt: '2026-12-26T06:00:00Z', refusedWhy: 'x' }]; load(s, 'fahim'); eq('a refusal after this request is not "before"', pts('close', 'o1', 'l1').length, 1); }

/* what counts as another open PO */
for (const [n, f] of [['closed short', s => { s.orders[1].lines[0].shortClose = { approvedAt: '2026-12-20T00:00:00Z', approvedBy: 'x', requestedAt: '2026-12-19T00:00:00Z', kg: 60000 }; }], ['cancelled', s => { s.orders[1].cancelled = true; }], ['another product', s => { s.orders[1].lines[0].brand = 'Other'; }], ['another customer', s => { s.orders[1].client = 'D9 | Alpha Agri'; }], ['a repeat that waits to be closed', s => { s.orders[1].acknowledged = false; s.orders[1].repeatOf = { po: 'PO-1' }; }]]) {
  const s = base(); f(s); load(s, 'fahim'); ok('not another open PO: ' + n, !pts('close', 'o1', 'l1').some(x => /also open/.test(x))); }

/* release a truck */
const truck = x => { const s = base(); s.shipments = [Object.assign({ id: 'S1', dispId: 'D1', dc: '7001', po: 'PO-1', lid: 'l1', brand: 'Basic', kg: 8000, pack: 10, client: 'D1 | Alpha Agri', stage: 'loading', gatePass: 'GP-1', dcStatus: 'pending', dispatch: '2026-12-26', qa: { pass: true }, scReview: { by: 'Saad Jamal', at: '2026-12-26' }, plannedByUser: 'zain' }, x || {})]; return s; };
load(truck(), 'fahim'); eq('release: the other open PO', pts('truck', 'D1').join('|'), 'This truck is for PO PO-1. The same product is also open on PO PO-2 of 2 Nov 2026 (Basic, 60,000 Kg to send).');
run('openTruckSign("D1","release")'); h = txt();
ok('...ordered, sent before, this truck, left', /Ordered 50,000 Kg Sent before 28,000 Kg This truck 8,000 Kg Left after it 14,000 Kg/.test(h)); ok('...no price', !/4,?321|PKR/.test(h));
eq('...the other PO is said once', (h.match(/also open on/g) || []).length, 1);
green(); eq('release without looking: refused', run('state.shipments[0].stage'), 'loading'); look(); green(); ok('looked at: released', run('state.shipments[0].stage') !== 'loading'); ok('...logged with the DC', /DC 7001/.test(logged()[0] || ''));
load(truck({ kg: 30000 }), 'fahim'); ok('more sent than ordered is a point', pts('truck', 'D1').some(x => x === 'Basic on PO PO-1: with this truck, 8,000 Kg more than ordered is sent.')); run('openTruckSign("D1","release")'); ok('...and in the numbers', /Left after it 8,000 Kg too much/.test(txt()));
{ const s = truck(); s.shipments.push(Object.assign({}, s.shipments[0], { id: 'S2', po: 'PO-2', lid: 'l2', kg: 500 })); load(s, 'fahim'); eq('both POs are on the truck: nothing to ask', pts('truck', 'D1').join('|'), ''); }
load(truck({ dispCounted: true, kg: 8000 }), 'fahim'); eq('a truck already counted is not counted twice', J('apTruckLines(shipRowsOf("D1"))[0].before'), 20000);
{ const s = truck(); s.shipments[0].scReview.poCheck = [{ po: 'PO-1', others: ['PO-2'] }]; load(s, 'fahim'); run('openTruckSign("D1","release")'); ok('...without a button', /Saad Jamal said/.test(txt()) && !/I have looked at it/.test(txt())); green(); ok('...and without a press', run('state.shipments[0].stage') !== 'loading'); }
{ const s = truck(); s.orders[0].lines[0].shortClose = { requestedAt: '2026-12-20T00:00:00Z', approvedAt: '2026-12-21T00:00:00Z', approvedBy: 'x', kg: 22000 }; load(s, 'fahim'); run('openTruckSign("D1","release")'); ok('a line closed short has nothing left', /Left after it 0, the rest is closed short/.test(txt())); }
{ const s = truck(); s.shipments.push(Object.assign({}, s.shipments[0], { id: 'S2', dispId: 'D2', kg: 15000 }), Object.assign({}, s.shipments[0], { id: 'S3', dispId: 'D3', kg: 900, dispCounted: true, stage: 'in_transit', dcStatus: 'approved' })); load(s, 'fahim'); ok('another truck not released yet counts', pts('truck', 'D1').some(x => x === 'Basic on PO PO-1: with this truck and the other trucks not released yet, 1,000 Kg more than ordered is sent.')); run('openTruckSign("D1","release")'); ok('...and stands in the numbers', /Other trucks 15,000 Kg, not released yet/.test(txt())); }
{ const s = truck(); s.shipments[0].scReview.poCheck = [{ po: 'PO-1', others: ['PO-2'] }]; s.orders.push(O('o9', 'PO-9', 'D1 | Alpha Agri', [L('l9', 'Basic', 700)])); load(s, 'fahim'); run('openTruckSign("D1","release")'); green(); ok('a PO that came after the review: the answer does not cover it', run('state.shipments[0].stage') === 'loading' && !/Saad Jamal said/.test(txt())); }
{ const s = truck(); s.shipments[0].qa = null; load(s, 'fahim'); run('openTruckSign("D1","release")'); look(); green(); run('state.shipments[0].qa={pass:true}; state.shipments[0].sentBack={at:"2026-12-26T09:00",fixedAt:"2026-12-26T10:00"}'); run('openTruckSign("D1","release")'); green(); eq('refused by O2S, sent back and fixed: looked at again', run('state.shipments[0].stage'), 'loading'); }
{ load(null, 'fahim'); run('openShortCloseReview("o1","l1")'); look(); run('apSeen.keep=true; state.orders[0].lines[0].shortClose.requestedAt="2026-12-26T09:00:00Z"'); run('openShortCloseReview("o1","l1")'); green(); ok('a new close request: looked at again', !run('state.orders[0].lines[0].shortClose.approvedAt')); }
{ const s = truck(); s.shipments[0].qa = null; load(s, 'fahim'); run('openTruckSign("D1","release")'); look(); green(); ok('O2S refuses the release: no log line', run('state.shipments[0].stage') === 'loading' && !logged().length, said()); run('openTruckSign("D1","release")'); ok('...and nothing to press again', !/I have looked at it</.test(sheet())); run('state.shipments[0].qa={pass:true}'); green(); ok('...then released, logged once', run('state.shipments[0].stage') !== 'loading' && logged().length === 1); run('openTruckSign("D1","release")'); }
{ const s = truck(); s.orders[0].lines.push(L('l9', 'Other', 500)); s.orders[1].lines.push(L('l8', 'Other', 700)); s.shipments.push(Object.assign({}, s.shipments[0], { id: 'S2', lid: 'l9', brand: 'Other', kg: 100 })); load(s, 'fahim'); eq('2 products, 1 other PO: 1 point', pts('truck', 'D1').join('|'), 'This truck is for PO PO-1. The same product is also open on PO PO-2 of 2 Nov 2026 (Basic, 60,000 Kg; Other, 700 Kg to send).'); }
load(null, 'fahim'); run('openShortCloseReview("o1","l1")'); run('state.orders[0].lines[0].shortCloseHistory=[]; apLook(0)'); eq('the press counts for the point that was drawn', run('Object.keys(apSeen.ok)[0].slice(0,3)'), 'ref');
load(truck(), 'saad'); run('openTruckSign("D1","review")'); ok('the review sheet keeps its own question', !/Look at this first/.test(sheet()));

load(truck({ scReview: { by: 'Saad Jamal', at: '2026-12-26', poCheck: [{ po: 'PO-1', others: ['PO-2'] }] } }), 'fahim'); ok('the reviewer already answered: the answer stand there', /^Saad Jamal said: this truck is for PO PO-1\. The same product is also open/.test(pts('truck', 'D1')[0]));

/* acknowledge a PO */
const po = f => { const s = base(); s.orders[1].lines[0].dispatched = 80000; s.orders[0].lines[0].dispatched = 50000; delete s.orders[0].lines[0].shortClose; s.orders.push(O('o4', 'PO-4', 'D1 | Alpha Agri', [L('l4', 'Basic', 60000)], { acknowledged: false })); f && f(s.orders[3], s); return s; };
load(po(), 'saad'); eq('a normal order: no point', pts('po', 'o4').join('|'), ''); run('openAckSheet("o4")'); ok('...the sheet shows what was ordered before', /What this customer ordered before Basic biggest order 80,000 Kg \(PO PO-2, 2 Nov 2026\), packs of 10 Kg/.test(txt())); ok('...no price', !/4,?321|PKR/.test(txt())); green(); ok('...acknowledged with 1 press', run('state.orders[3].acknowledged') === true, said());
load(po(o => { o.lines[0].pack = 5; }), 'saad'); eq('a pack never ordered before', pts('po', 'o4').join('|'), 'Basic: a pack of 5 Kg. This customer ordered it before in 10 Kg.'); run('openAckSheet("o4")'); green(); ok('...not acknowledged before it is looked at', !run('state.orders[3].acknowledged')); look(); green(); ok('...then it is', run('state.orders[3].acknowledged') === true, said());
load(po(o => { o.lines[0].ordered = 400000; }), 'saad'); ok('5 times the biggest order', pts('po', 'o4').some(x => /400,000 Kg is 5 times/.test(x)));
load(po((o, s) => { s.orders[1].lines[0].dispatched = 0; }), 'saad'); ok('the product is still open on another PO', pts('po', 'o4').some(x => /also open on PO PO-2/.test(x)));
load(po((o, s) => { o.lines[0].brand = 'Potash'; o.lines[0].pack = 3; s.orders[2].client = 'D1 | Alpha Agri'; s.orders[2].lines[0] = L('l3', 'Potash', 1500, { pack: 1, shortClose: { requestedAt: '2026-12-01T00:00:00Z', approvedAt: '2026-12-02T00:00:00Z', approvedBy: 'x' } }); }), 'saad'); eq('a wrong entry that was closed with nothing sent is not "before"', pts('po', 'o4').join('|'), '');
load(po((o, s) => { o.lines[0].pack = 5; s.orders[0].received = s.orders[1].received = '2026-12-20'; }), 'saad'); eq('a later order is not "before"', pts('po', 'o4').join('|'), '');
load(po(o => { o.lines[0].brand = 'New One'; }), 'saad'); eq('a product new to the customer is not odd', pts('po', 'o4').join('|'), ''); run('openAckSheet("o4")'); ok('...the sheet says so', /New One no order before/.test(txt()));

/* purchase request */
const pr = (r, c) => Object.assign(base(), { prs: [Object.assign({ id: 'P1', src: 'mat', rm: 'Clay', qtyRequired: 5000, receipts: [], status: 'open', date: '2026-12-26', at: '2026-12-26T05:00:00Z', byName: 'Saad Jamal' }, r || {})], rmChecks: [{ id: 'c1', at: (c || {}).at || '2026-12-24T05:00:00Z', by: 'Saad Jamal', mats: [{ m: 'Clay', k: 'part', kg: 3000, need: 12000, nKg: 4000, nDt: '2026-12-29' }] }] });
load(pr(), 'yawar'); eq('a normal request: no point', pts('pr', 'P1').join('|'), ''); run('openPRSheet("pr","P1")'); h = txt();
ok('...need, stock, truck, to buy, who counted', /Needed for open orders 12,000 Kg\/L At the plant 3,000 Kg\/L On a truck 4,000 Kg\/L, due 29 Dec 2026 Still missing 5,000 Kg\/L Counted by Saad Jamal, 24 Dec 2026/.test(h)); green(); ok('...approved with 1 press', !!run('state.prs[0].cfoApproved'));
load(pr({ qtyRequired: 50000, refusals: [{ at: '2026-12-20T05:00:00Z', by: 'Yawar Hussain', why: 'Too much', fixNote: 'needed', fixedBy: 'Saad Jamal' }] }, { at: '2026-12-15T05:00:00Z' }), 'yawar');
p = pts('pr', 'P1'); eq('3 points', p.length, 3); ok('...refused before, with the answer', /Refused before: 20 Dec 2026 by Yawar Hussain, .Too much.\. Then Saad Jamal wrote: .needed./.test(p[0])); ok('...more than is missing', /for 50,000 Kg\/L, but by the last count only 5,000 is missing/.test(p[1])); ok('...an old count', /counted 11 days ago, on 15 Dec 2026/.test(p[2]));
run('openPRSheet("pr","P1")'); green(); ok('not approved before', !run('state.prs[0].cfoApproved')); look(); green(); ok('...then approved', !!run('state.prs[0].cfoApproved'));

/* another person on the same computer */
load(null, 'fahim'); run('openShortCloseReview("o1","l1")'); look(); as('tahir'); green(); ok('what 1 person looked at does not count for the next', !run('state.orders[0].lines[0].shortClose.approvedAt'));
ok('the Guide has the rule', /Look at this first/.test(html) && run('SYSDOC_RULE_IDS["Look at this first"]') === 'R-093');
report(NAME);
} catch (e) { ok('ran to the end: ' + (e && e.stack || e), false); report('Look at this first (2026-12-26f)'); } })();

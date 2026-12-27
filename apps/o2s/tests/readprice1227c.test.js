/* BUILD 2026-12-27c (D-492, R-096). Tahir, 27 Dec 2026, option 2: Finance reads the prices of an order, on the order sheet, the order panel and the
   sent-back sheet; the other roles see nothing new. The whole app is loaded and the real sheets run; names and numbers are invented.
   Fails on the 27b build. Run: node apps/o2s/tests/readprice1227c.test.js */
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
const NAME = 'Finance reads the prices of an order (2026-12-27c)';
if (run('typeof poPricesHTML') === 'undefined') { ok('O2S shows the prices of an order to Finance', false); report(NAME); process.exit(1); }
const ROLES = J('MONEY_ROLES.concat(INVOICE_ROLES)'); const as = r => { w.__a = { role: r, name: r, username: r.toLowerCase().replace(/ /g, '.') }; run('state.role=__a.role; state.currentUser=__a; __t.length=0;'); };
run('TODAY=new Date("2026-12-27T07:00:00Z"); may=function(){return true;};');
const L = (id, brand, ordered, pack, inv, x) => Object.assign({ id, brand, base: brand, pack, ordered, produced: 0, packed: 0, dispatched: 0, delivered: 0, invoicePrice: inv, invoicePack: Math.round(inv * pack * 100) / 100, printPrice: 0 }, x || {});
const O = (id, client, lines, x) => { const o = Object.assign({ id, po: 'PO-' + id, client, received: '2026-12-20', promised: '2027-01-10', erpSo: 'SO', fedMode: 'Exclusive', printDecision: 'yes', lines }, x || {}); if (o.grandTotal === undefined) { const v = lines.reduce((a, l) => a + l.ordered * l.invoicePrice, 0); o.grandTotal = o.fedMode === 'Exclusive' ? v * 1.05 : v; } return o; };
const base = () => ({ customers: [{ code: 'D1', name: 'Alpha Agri', kam: 'KAM' }, { code: 'D2', name: 'Beta Agri', kam: 'Another' }], orders: [O('1', 'D1 | Alpha Agri', [L('a', 'Basic', 24000, 8, 137, { printPrice: 3230 }), L('b', 'Extra', 3000, 3, 616.1905, { printPrice: 2900 })]), O('2', 'D2 | Beta Agri', [L('c', 'Basic', 1000, 20, 509)], { printDecision: 'list', fedMode: 'Inclusive' })], shipments: [], batches: [], packingLog: [], inspections: [], productionLog: [], corrections: [], actionLog: [] });
const load = (st, r) => { w.__s = JSON.parse(JSON.stringify(st || base())); run('state=Object.assign({},state,__s); state.masters=Object.assign({},state.masters,{kamNames:["KAM","Another"]}); __saves=0;'); as(r); ['modal', 'drawer'].forEach(k => els[k] && (els[k].innerHTML = '')); };
const plain = x => String(x).replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').replace(/ ([.,])/g, '$1');
const sheet = () => plain(els.modal.innerHTML), panel = () => plain(els.drawer.innerHTML), prices = i => plain(run('poPricesHTML(state.orders[' + i + '])')), has = (t, x) => t.indexOf(x) > -1;

/* the order sheet, as each person opens it */
['Finance Desk Officer', 'Finance', 'CFO', 'COO', 'Plant Manager', 'KAM'].forEach(r => { load(null, r); run('openOrderSheet("1")'); const t = sheet();
  ok(r + ': the order sheet shows each price', has(t, 'Basic 24,000 Kg, packs of 8 Kg PKR 137 a Kg, PKR 1,096 a pack Printed on the pack: PKR 3,230') && has(t, 'PKR 616.1905 a Kg, PKR 1,848.57 a pack Printed on the pack: PKR 2,900'));
  ok('...and the total with FED', has(t, 'The prices are before FED. Order total: PKR 5,393,400, with FED.')); ok('...before the papers, 1 time', t.split('Order total:').length === 2 && (t.indexOf('Papers') < 0 || t.indexOf('Order total:') < t.indexOf('Papers'))); });
eq('the 6 roles are the money roles and Finance', ROLES.slice().sort().join(), ['CFO', 'COO', 'Finance', 'Finance Desk Officer', 'KAM', 'Plant Manager'].join());
const others = J('(typeof SYS_ROLES!=="undefined"?SYS_ROLES:[]).map(function(r){return r.name||r})').concat(['Supply Chain', 'Supply Chain Officer', 'Production Manager', 'Production', 'Warehouse', 'QCM', 'AQCM', 'Lab Rep', 'QA Inspector', '', 'finance', 'System Administrator']).filter((r, i, A) => ROLES.indexOf(r) < 0 && A.indexOf(r) === i);
others.forEach(r => { load(null, r); run('openOrderSheet("1")'); const a = sheet(); run('openOrder("1")'); const b = panel(); run('state.orders[0].ackReturn={id:"R",by:"X",at:"2026-12-26T05:00:00Z",why:"look again"}; openPoReturn("1")'); const c = sheet();
  ok('"' + r + '" sees no price on the 3 sheets', a.length > 100 && b.length > 100 && c.length > 100 && [a, b, c].every(t => !/PKR|1,096|616\.19|\b137\b|5,393|Order total/.test(t))); });
load(null, 'KAM'); eq('KAM: not on the order of another KAM\u2019s client', prices(1), ''); load(null, 'Finance Desk Officer'); run('openOrder("1")'); ok('the order panel shows them too', has(panel(), 'PKR 1,096 a pack') && has(panel(), 'Order total: PKR 5,393,400, with FED'));

/* an order sent back */
const back = r => { load(null, r); run('state.orders[0].ackReturn={id:"R",by:"Yawar Hussain",at:"2026-12-26T05:00:00Z",why:"The price of Basic is wrong",toRole:"Finance Desk Officer"}; openPoReturn("1")'); return sheet(); };
let t = back('Finance Desk Officer'); ok('sent back: Finance reads the prices beside the reason', has(t, 'The price of Basic is wrong') && has(t, 'PKR 137 a Kg, PKR 1,096 a pack') && has(t, 'Order total: PKR 5,393,400')); ok('...and can still correct the order', has(t, 'Correct the order'));
t = back('COO'); ok('the COO does not read the price 2 times', t.split('PKR 137').length === 2 && !/Committed Price/.test(t)); t = back('Supply Chain'); ok('Supply Chain reads the reason only', has(t, 'The price of Basic is wrong') && !has(t, 'PKR'));
load(null, 'COO'); run('openAckSheet("1")'); ok('acknowledge: the price column of the money roles stays', /Committed Price/.test(sheet())); load(null, 'Finance Desk Officer'); run('openAckSheet("1")'); ok('...and stays hidden for the others', !/Committed Price/.test(sheet()));

/* each way an order can be */
load(null, 'Finance'); ok('prices with FED inside, list price on the pack', has(prices(1), 'Printed on the pack: VAN\u2019s list price') && has(prices(1), 'The prices include FED. Order total: PKR 509,000, with FED.'));
const one = (x, l) => { load({ ...base(), orders: [O('1', 'D1 | Alpha Agri', [L('a', 'Basic', 1000, 20, 100, l)], x)] }, 'Finance'); return prices(0); };
ok('free of charge', has(one({ foc: true }), 'Free of charge') && !has(prices(0), 'PKR')); ok('no price on the pack', has(one({ printDecision: 'no' }), 'Printed on the pack: no price')); ok('no answer, but a printed price: the price', has(one({ printDecision: null }, { printPrice: 2500 }), 'Printed on the pack: PKR 2,500')); ok('not answered', has(one({ printDecision: null }), 'Printed on the pack: not answered')); ok('yes, but none written', has(one({}), 'a price, but none is written'));
t = one({ grandTotal: 0 }, { invoicePrice: 0, invoicePack: 0 }); ok('no invoice price: said, no total of 0', has(t, 'No invoice price is written on this product.') && !has(t, 'Order total'));
t = one({ fedMode: undefined, grandTotal: 100000 }); ok('no FED: no word about it', has(t, 'Order total: PKR 100,000.') && !has(t, 'FED')); t = one({}, { pack: null }); ok('no pack size: the price per Kg only', has(t, 'PKR 100 a Kg') && !has(t, 'a pack Printed') && !/NaN|undefined|Infinity/.test(t));
t = one({ grandTotal: 90000 }); ok('a saved total that does not fit is said', has(t, 'The total saved with this order is PKR 90,000. The products above make PKR 105,000. Ask the CFO which one is right before you invoice.')); as('CFO'); ok('...the CFO is not told to ask the CFO', has(prices(0), 'The products above make PKR 105,000.') && !has(prices(0), 'Ask the CFO')); ok('a total that fits is not a question', !has(one({}), 'The total saved'));
t = one({}, { invoicePack: 1500 }); ok('a saved pack price that does not fit is not shown', has(t, 'PKR 2,000 a pack')); t = one({ lines: [] }); ok('an order with no products does not fail', has(t, 'Prices') && !/NaN|undefined/.test(t));
run('state.orders[0].lines=[' + JSON.stringify(L('a', '<b>Bad</b>', 10, 1, 5)) + ']'); ok('typed text is shown as text', !/<b>Bad/.test(run('poPricesHTML(state.orders[0])')));

load({ ...base(), orders: [O('1', 'D1 | Alpha Agri', [L('a', 'Basic', 1000, 20, 100), L('b', 'Extra', 1000, 20, 0)])] }, 'Finance'); ok('the total says which product it leaves out', has(prices(0), 'PKR 105,000, with FED, without Extra.'));
ok('closed short is said', has(one({}, { shortClose: { requestedAt: '2026-12-20T05:00:00Z', approvedAt: '2026-12-21T05:00:00Z' } }), 'Closed short. The order total still counts all of it.') && !has(one({}), 'Closed short')); ok('Finance: invoice what is on the DC', has(prices(0), 'Invoice only what is on the DC. If a price is wrong, tell the CFO.'));
load({ ...base(), priceFixes: [{ id: 'F1', lid: 'a', from: 120, to: 130, at: '2026-12-24T05:00:00Z' }, { id: 'F2', lid: 'a', from: 130, to: 137, at: '2026-12-26T05:00:00Z' }] }, 'Finance'); ok('a corrected price says the last one before it, on its product only', has(prices(0), 'PKR 137 a Kg, PKR 1,096 a pack Corrected on 26 Dec 2026, was PKR 130.') && prices(0).split('Corrected on').length === 2);
load({ ...base(), orders: [O('1', 'D1 | Alpha Agri', [L('a', 'Basic', 1000, 20, 100)], { grandTotal: 90000, ackReturn: { id: 'R', by: 'X', at: '2026-12-26T05:00:00Z', why: 'price' } })] }, 'Finance Desk Officer'); run('openPoReturn("1")'); ok('sent back: not told to ask or tell the CFO', has(sheet(), 'The products above make PKR 105,000.') && !/(ask|tell) the CFO/i.test(sheet()));
/* a sheet left open when the session ends */
{ let gone = 0; const parentNode = { removeChild() { gone++; } }; w.__q = [{ parentNode }, { parentNode }]; const src = run('poPricesClear.toString()'); const c = vm.createContext({ document: { querySelectorAll: s => s === '.poprices' ? w.__q : [] } }); vm.runInContext(src + ';poPricesClear()', c); eq('the prices are taken off an open sheet', gone, 2);
  ok('...at each way a session ends or changes', /poPricesClear\(\);/.test(run('setSession.toString()')) && /poPricesClear\(\);/.test(run('stopSession.toString()'))); load(null, 'Finance'); ok('...all of the part is in that box', /^<div class="poprices">[\s\S]*<\/div>$/.test(run('poPricesHTML(state.orders[0])')) && run('poPricesHTML(state.orders[0])').split('<div').length === run('poPricesHTML(state.orders[0])').split('</div>').length); }

/* to read only, and nothing else opened */
load(null, 'Finance Desk Officer'); const b0 = run('JSON.stringify(state.orders)'); run('openOrderSheet("1"); openOrder("1")'); ok('reading changes and saves nothing', run('JSON.stringify(state.orders)') === b0 && run('__saves') === 0);
ok('no button to change a price for Finance', !/openCorrect\('orderLine'/.test(run('openOrderSheet("1"), document.getElementById("modal").innerHTML')) && !run("correctMayField('orderLine','invoicePrice')"));
['Finance', 'Finance Desk Officer'].forEach(r => { load(null, r); run('state.screen="today"'); ok(r + ' is still no money role elsewhere', run('mayMoney()') === false); run('__t.length=0; printPO("PO-1")'); ok('...the printed PO stays closed', /money roles only/.test(run('__t[0]||""'))); ok('...and its button is not on the sheet', !/printPO\(/.test(run('ordDocsHTML(state.orders[0])'))); run('state.screen="reports"; rpCur="invoicing"; __t.length=0; printPO("PO-1")'); ok('...nor while the Invoicing sheet is on screen', run('mayMoney()') === true && /money roles only/.test(run('__t[0]||""')) && !/printPO\(/.test(run('ordDocsHTML(state.orders[0])')) && !run('state.orders[0].printed')); });
load(null, 'CFO'); ok('the CFO keeps the PO button', /printPO\(/.test(run('ordDocsHTML(state.orders[0])')));

/* the Guide */
as('Finance Desk Officer'); ok('Guide, my job', /the prices of an order/.test(run('guideMyJob()'))); as('Warehouse'); ok('...not for the Warehouse', !/the prices of an order/.test(run('guideMyJob()'))); ok('Guide, the rule', /Who reads the prices of an order/.test(run('guideRules()')) && run("SYSDOC_RULE_IDS['Who reads the prices of an order']") === 'R-096');
report(NAME);
} catch (e) { console.log('FAIL  stopped: ' + e.stack); process.exit(1); } })();

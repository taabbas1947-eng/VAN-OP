/* BUILD 2026-12-26a (E19, D-484, R-067). Tahir, 26 Dec 2026, option 2: a product ordered for more than 3 times the biggest order of it before is asked
   about when the order is read back; from PKR 500,000 the CFO checks the order first. The whole app is loaded and the real sheets run; names and
   numbers are invented. Fails on the 25h build. Run: node apps/o2s/tests/orderjump1226a.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, eq, report, html } = H;
const els = {};
function stub() { const f = function () { return stub(); };
  return new Proxy(f, { get(t, k) { if (k === Symbol.toPrimitive || k === 'toString' || k === 'valueOf') return () => ''; if (k === 'length') return 0; if (k === 'then') return undefined;
    if (k === 'children' || k === 'childNodes') return []; if (k === 'value' || k === 'innerHTML' || k === 'textContent' || k === 'id') return ''; return stub(); }, set() { return true; }, apply() { return stub(); } }); }
function app() {
  const el = id => els[id] || (els[id] = { id, value: '', innerHTML: '', textContent: '', style: {}, dataset: {}, classList: { add() {}, remove() {}, contains: () => false, toggle() {} }, setAttribute() {}, removeAttribute() {}, addEventListener() {}, querySelectorAll: () => [], querySelector: () => null, focus() {}, closest: () => null });
  const doc = new Proxy({}, { get(t, k) { if (k === 'getElementById') return el; if (k === 'querySelectorAll') return () => []; if (k === 'querySelector') return () => null; return stub(); }, set() { return true; } });
  const c = { console: { log() {}, warn() {}, error() {}, info() {} }, Math, JSON, Date, Object, Array, String, Number, Boolean, RegExp, Error, Set, Map, Promise, parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent, Intl, Symbol, WeakMap,
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0, queueMicrotask() {}, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    fetch: () => new Promise(() => {}), navigator: { userAgent: 't', onLine: true }, location: { href: 'http://x/o2s', pathname: '/o2s', search: '', hash: '', reload() {} }, history: { replaceState() {}, pushState() {} }, alert() {}, confirm: () => true, prompt: () => null,
    Blob: function () {}, URL: { createObjectURL: () => '', revokeObjectURL() {} }, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }), getComputedStyle: () => stub(), Chart: function () { return stub(); }, crypto: { randomUUID: () => 'u' + Math.random(), getRandomValues: a => a } };
  c.document = doc; c.window = c; c.self = c; c.globalThis = c; vm.createContext(c);
  const re = /<script(?![^>]*\bsrc=)(?![^>]*id="sysdocData")[^>]*>([\s\S]*?)<\/script>/g; let m; while ((m = re.exec(html))) { try { vm.runInContext(m[1], c); } catch (e) {} }
  vm.runInContext('var __t=[]; save=function(){}; __oldRender=render; render=function(){ _plMemo=null; }; toast=function(x){ __t.push(String(x)); }; TODAY=new Date(); unitOf=function(b){ return /^VL-/.test(String(b))?"L":"Kg"; }; mayRole=function(r,code){ var m={"Finance Desk Officer":["order.create"],"Supply Chain":["order.acknowledge","po.shortclose_request","case.notlift_raise","shipment.plan"],"Warehouse":["case.notlift_raise","shipment.plan"],"CFO":["order.create"]}; return r==="COO"||(m[r]||[]).indexOf(code)>-1; };', c);   /* the rights as ticked in the live data of 22 Dec */
  return c; }
(async () => { try {
const w = app(), run = x => vm.runInContext(x, w), $ = id => w.document.getElementById(id);
const today = run('evToday()'), ago = n => { const d = new Date(today + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };
const line = (id, brand, ord, packed, x) => Object.assign({ id, brand, base: brand, pack: 1, ordered: ord, produced: packed, packed, dispatched: 0, delivered: 0, invoicePrice: 1321.9, rmCheck: ago(40), rmStatus: 'full', rmReady: ago(40), committed: '2099-01-01' }, x || {});
const order = (id, po, client, lines, x) => Object.assign({ id, po, client, channel: 'Distributor', received: ago(30), acknowledged: true, ackDate: ago(30), promised: '2099-01-01', erpSo: 'SAL-ORD-2026-00001', lines }, x || {});
const U = { ismail: ['Finance Desk Officer', 'Muhammad Ismail'], yawar: ['CFO', 'Yawar Hussain'], saad: ['Supply Chain', 'Saad Jamal'], shoaib: ['Warehouse', 'Muhammad Shoaib'], fahim: ['Plant Manager', 'Fahim Asghar'], tahir: ['COO', 'Tahir Abbas'] };
const as = u => { w.__r = U[u][0]; w.__u = U[u][1]; w.__n = u; run('state.role=__r; state.currentUser={name:__u,username:__n,role:__r}; __t.length=0; _plMemo=null;'); };
const load = (st, u) => { w.__st = JSON.parse(JSON.stringify(st)); run("var __k=state; state=Object.assign({},__k,{orders:[],batches:[],packingLog:[],shipments:[],inspections:[],productionLog:[],shiftEntries:[],prs:[],poMoves:[],nlCases:[],audit:[],corrections:[],actionLog:[]},__st); entryFixReset();"); as(u); };
const jobs = l => JSON.parse(run('JSON.stringify(actionItems().filter(function(x){return x.label===' + JSON.stringify(l) + '}).map(function(x){return {role:x.role,also:x.alsoRoles||[],not:x.notWho||[],what:x.what,esc:acEscalation(x),d:(actTiming(x)||{}).days}}))'));
const said = () => run("__t.join(' | ')"), sheet = () => els.modal.innerHTML, O = i => JSON.parse(run('JSON.stringify(state.orders[' + i + '])'));
const type = f => { const d = Object.assign({ client: 'LION', po: 'PO-0138', pack: 1, qty: 500, inv: 1848.57, so: 'SAL-ORD-2026-00367', why: 'Special Price' }, f || {}); w.__f = d;
  run("entryChannel='Distributor'; entryClient=__f.client; entryFOC=false; entryPrintOn='no'; entryTerms='Advance'; entryErpSo=__f.so; entryLines=[{brand:'VL-Potash',qty:String(__f.qty),pack:String(__f.pack),inv:String(__f.inv),invPack:String(__f.inv*__f.pack),priceReason:__f.why}];");
  $('e_po').value = d.po; $('e_recv').value = today; $('e_prom').value = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10); $('e_kam').value = 'Tahir Abbas'; $('e_pri').value = 'Normal'; };

const NAME = 'A new order far bigger than before (2026-12-26a)';
if (run('typeof poQtyJumps') === 'undefined') { ok('O2S compares the quantity', false); report(NAME); process.exit(1); }
const L = (q, x) => line('x' + Math.random(), (x && x.brand) || 'Basic', q, q, Object.assign({ pack: 25, dispatched: q, delivered: q, invoicePrice: 100 }, x || {}));
const plain = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const S0 = more => ({ orders: [order('A1', 'OLD-1', 'RUD', [L(9000)]), order('A2', 'OLD-2', 'RUD', [L(500)]), order('A3', 'OLD-3', 'BIG', [L(200000), L(1000, { brand: 'Humi' })])].concat(more || []) });
const typeQ = f => { type(Object.assign({ client: 'RUD', po: 'NEW-' + Math.random(), pack: 25, qty: 100000, inv: 100, why: '' }, f || {})); run("entryLines[0].brand=__f.brand||'Basic'; if(__f.l2) entryLines.push(Object.assign({priceReason:''},entryLines[0],__f.l2)); if(__f.foc) entryFOC=true; entryFEDover='Exclusive';"); };
const go = async (f, more) => { load(S0(more), 'ismail'); typeQ(f); run('submitPO()'); const h = plain(sheet()); await run('entryReadOk()'); return { h, o: O(0), n: run('state.orders.length') }; };

/* the slip */
{ const r = await go(); ok('10 times too much: asked about on the line, with the earlier order', /100,000 Kg is 11 times the biggest order of this customer, sent or still open \(9,000 Kg, OLD-1, [^)]+\)\./.test(r.h) && /Is the quantity right\?/.test(r.h));
  ok('the order value and the value of the line are shown', /Order value PKR 10,500,000, with FED/.test(r.h) && /This line: PKR 10,000,000, before FED/.test(r.h));
  ok('it says the order gets a second check, and why', /gets a second check before Supply Chain sees it\. Basic: 100,000 Kg is 11 times/.test(r.h)); eq('saved with that 1 reason', r.n + '/' + r.o.entryCheck.why.length, '4/1');
  ok('the CFO has the job, Supply Chain does not', jobs('Check new order').length === 1 && jobs('Check new order')[0].role === 'CFO' && !jobs('Acknowledge').length);
  as('yawar'); run('openPoCheck(state.orders[0].id)'); ok('the CFO reads the same reason and the value', /11 times the biggest order/.test(plain(sheet())) && /Order value PKR 10,500,000, with FED/.test(plain(sheet())) && /poCheckOk\(\)/.test(sheet()));
  run("poCkForm.back=true; poCkForm.why='The PO says 10,000 Kg'"); await run('poCheckBack()'); as('ismail'); run('openEntryFix(state.orders[0].id)'); run("entryLines[0].qty='10000'; submitPO()"); ok('corrected: no question on the quantity any more', !/Is the quantity right/.test(sheet()) && /10,000 Kg/.test(plain(sheet()))); await run('entryReadOk()'); eq('the same order, once', run('state.orders.length') + '/' + O(0).lines[0].ordered, '4/10000'); }
/* the limits */
{ const r = await go({ qty: 27000 }); ok('exactly 3 times: nothing', !/times the biggest/.test(r.h) && !r.o.entryCheck); }
{ const r = await go({ qty: 27025 }); ok('just above 3 times: the CFO', /is more than 3 times the biggest/.test(r.h) && !!r.o.entryCheck); }
{ const r = await go({ brand: 'Humi', client: 'BIG', qty: 4975 }); ok('PKR 497,500: only asked about', /4\.9 times.*Is the quantity right/.test(r.h) && !r.o.entryCheck && !/second check/.test(r.h)); }
{ const r = await go({ brand: 'Humi', client: 'BIG', qty: 5000 }); ok('PKR 500,000: the CFO', !!r.o.entryCheck); }
{ const r = await go({ qty: 14000, l2: { qty: '14000' } }); ok('the same product on 2 lines counts together, 1 reason', /28,000 Kg on 2 lines together is 3\.1 times/.test(r.h) && r.o.entryCheck.why.length === 1); }
/* whose orders */
{ const r = await go({ client: 'RUD', brand: 'Humi', qty: 6000 }); ok('never bought by this customer: compared with any customer, by name', /6 times the biggest order of any customer, sent or still open \(1,000 Kg, OLD-3, BIG,/.test(r.h) && !!r.o.entryCheck); }
{ const r = await go({ brand: 'Brand New', qty: 90000 }); ok('never ordered at all: nothing to compare', !/times the biggest/.test(r.h)); }
{ const r = await go({ client: 'BIG', qty: 200000 }); ok('a customer who always orders much is not asked', !/times the biggest/.test(r.h) && !r.o.entryCheck); }
/* what does not count as before */
{ const r = await go({}, [order('H', 'HELD', 'RUD', [L(90000, { delivered: 0, dispatched: 0 })], { acknowledged: false, entryCheck: { why: ['x'], at: 'x', by: 'Z', role: 'Finance' } })]); ok('an order nobody checked yet does not hide the next slip', /11 times/.test(r.h)); }
{ const r = await go({}, [order('C', 'SHORT', 'RUD', [L(90000, { packed: 0, delivered: 0, dispatched: 0, shortClose: { approvedAt: ago(3) + 'T05:00:00Z' } })])]); ok('nor a line closed short with nothing sent', /11 times/.test(r.h)); }
{ const r = await go({}, [order('F', 'FREE', 'RUD', [L(90000)], { foc: true })]); ok('nor a free sample', /11 times/.test(r.h)); }
{ const r = await go({}, [order('G', 'GOOD', 'RUD', [L(40000)])]); ok('a real big order does', !/times the biggest/.test(r.h)); }
/* the review of 26 Dec */
{ const r = await go({}, [order('PS', 'PART', 'RUD', [L(100001, { packed: 9500, delivered: 9500, dispatched: 9500, shortClose: { approvedAt: ago(3) + 'T05:00:00Z' } })])]); ok('partly sent, then closed short: only what was sent counts, so the same slip is caught again', /11 times the biggest order of this customer, sent or still open \(9,500 Kg, PART/.test(r.h) && !!r.o.entryCheck); }
{ const r = await go({ brand: 'Humi', client: 'BIG', qty: 4000 }); ok('only asked about: the question is at the top, before the facts', r.h.indexOf('Is the quantity right? Humi: 4,000 Kg is 4 times') > -1 && r.h.indexOf('Is the quantity right? Humi') < r.h.indexOf('PO number') && !r.o.entryCheck); }
{ const r = await go({ brand: 'Humi', client: 'BIG', qty: 4000, so: '000' }); ok('checked for another reason: the CFO reads about the quantity too', r.o.entryCheck.why.length === 2 && /4 times the biggest/.test(r.o.entryCheck.why[1])); }
{ const r = await go({ inv: 1, why: 'typed' }); ok('a price typed too low does not hide a big jump', r.o.entryCheck.why.some(x => /11 times/.test(x))); }
{ load({ orders: [order('D1', 'DL-1', 'DLR-7 | Old Name', [L(400)])] }, 'ismail'); typeQ({ client: 'DLR-7 | New Name', qty: 20000 }); run('submitPO()'); ok('a dealer whose name changed is the same dealer', /50 times the biggest order of this customer, sent or still open \(400 Kg, DL-1/.test(plain(sheet()))); }
{ load(S0(), 'ismail'); typeQ({ qty: 5000 }); run("entryLines.push({brand:'',qty:'90000',pack:'25',inv:'100',priceReason:''}); submitPO()"); ok('a row whose product was taken off is not in the order value', /Order value PKR 525,000, with FED/.test(plain(sheet()))); await run('entryReadOk()'); ok('nor in the saved total', O(0).grandTotal === 525000 && O(0).lines.length === 1); }
{ load(S0(), 'ismail'); typeQ({ qty: 27025, inv: 19 }); run("entryLines[0].priceReason='typed'; entryFEDover='Inclusive'; submitPO()"); ok('an order with FED in the price: no "before FED" on the line', /This line: PKR 513,475 /.test(plain(sheet())) && !/before FED/.test(plain(sheet()))); }
ok('the documentation date follows the build', (html.match(/var BUILD_ID='(\d{4}-\d\d-\d\d)/)||[])[1] === (html.match(/SYSDOC_DATE='(\d{4}-\d\d-\d\d)'/)||[])[1]);
/* free samples, names */
{ const r = await go({ foc: true, inv: 0 }); ok('a free sample far too big: checked by its last price, no value shown', /11 times/.test(r.h) && !!r.o.entryCheck && !/Order value|This line/.test(r.h)); }
{ load({ orders: [order('Z', 'OLD<b>', 'X | O\'Neil <i>', [L(100)])] }, 'ismail'); typeQ({ client: 'RUD' }); run('submitPO()'); ok('names are escaped', !/OLD<b>|Neil <i>/.test(sheet()) && /Neil/.test(sheet())); }
ok('Guide, change log, D-484', /more than 3 times the biggest order of it before/.test(html) && /ver:'2026-12-26a'/.test(html) && html.includes('"id":"D-484"'));
report(NAME);
} catch (e) { console.log(e); process.exit(1); } })();

/* BUILD 2026-12-23f (D-466, R-070). Tahir, 23 Dec: option 1 (E6). The SO # on a truck comes from the order; nobody types it. If it is wrong, the
   CFO or the COO corrects the order and the sheet follows. Cobo, and an order without a proper ERP number, are still typed. The whole app is
   loaded and the real sheets and save functions run.
   Fails on the build before 23f. Run: node apps/o2s/tests/truckso1223f.test.js */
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
  vm.runInContext('var __t=[]; save=function(){}; render=function(){ _plMemo=null; }; toast=function(x){ __t.push(String(x)); }; mayRole=function(){ return true; }; nlTkStart=function(){ __tk=(typeof __tk==="undefined"?0:__tk)+1; return false; }; state=Object.assign(state||{},{masters:{shifts:["Morning"],incharges:["Faisal Nadeem"]},role:"Production",currentUser:{name:"J N",username:"jawad",role:"Production"}});', c);
  return c; }
const w = app(), run = x => vm.runInContext(x, w), sheet = () => els.modal.innerHTML;
const text = () => sheet().replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/ +/g, ' ');
const said = () => run('__t.splice(0).join(" // ")');
const day = run('evToday()');
const line = (id, x) => Object.assign({ id, brand: 'Naya S Urea', base: 'Sulfur Coated Urea', pack: 25, ordered: 200000, produced: 0, packed: 0, dispatched: 0, delivered: 0, printPrice: 8800, invoicePrice: 100 }, x);
const ord = (id, po, ls, x) => Object.assign({ id, po, client: 'Syngenta', acknowledged: true, received: '2026-11-20', printDecision: 'yes', printOnPack: true, lines: ls }, x || {});
const lot = (id, po, lid, kg, x) => Object.assign({ id, po, lid, brand: 'Naya S Urea', baseBatchNo: 'VU-' + id, brandBatchNo: 'BB-' + id, kg, packSize: 25, insKg: kg, shipKg: 0, date: day }, x || {});
const closed = x => ({ requestedAt: '2026-11-06T00:00:00Z', approvedAt: '2026-11-07T09:00:00Z', approvedBy: 'F', reasonCode: 'customer_cancelled', stock: x });
const base = () => ({
  orders: [ord('O2', '6595010662', [line('B2')]), ord('O3', '6595010663', [line('B3')]), ord('O4', '6595010664', [line('B4', { packed: 100000, produced: 100000 })]),
    ord('O5', '6595010522', [line('B5', { ordered: 5000, packed: 1000, produced: 1000, shortClose: closed() })], { received: '2026-08-05' })],
  batches: [{ id: 'V1', batchNo: 'VU26206', base: 'Sulfur Coated Urea', kind: 'base', plannedKg: 5000, actualKg: 5000, packedKg: 0, date: '2026-12-01', status: 'closed', coa: { overall: 'FIT' } }],
  packingLog: [lot('P4', '6595010664', 'B4', 10000), lot('P5', '6595010522', 'B5', 1000, { date: '2026-11-01' })], shipments: [], inspections: [] });
const load = s => { w.__st = JSON.parse(JSON.stringify(s)); run("var __k=__k||state; state=Object.assign({},__k,{orders:[],batches:[],packingLog:[],shipments:[],inspections:[],productionLog:[],shiftEntries:[],prs:[],poMoves:[],nlCases:[],audit:[],corrections:[],actionLog:[],dcFixes:[],fixNotices:[],invoiceTicks:[],shipSerial:0},__st); batchLabApproved=function(){ return true; }; unitOf=function(){ return 'Kg'; }; batchPackableKg=function(b){ return Math.max(0,(+b.actualKg||0)-(+b.packedKg||0)); }; __t.length=0; _plMemo=null;"); };
const mod = f => { const s = base(); f(s); return s; };
const first = (f, linked) => { load(mod(f || (() => {}))); w.__lk = linked; const r = run("packFirst(poLinesForBrand('Naya S Urea'),__lk)"); return r ? r.o.po + ' ' + r.why : ''; };

const SO4 = 'SAL-ORD-2026-00315', BAD = 'SAL-ORD-2026-00325', LOCK = 'From the order. Is it wrong? Do not send the truck: ask the CFO or the COO to correct the order.';
const truck = "{transportType:'VAN-delivered',vehicle:'TLA 90',driver:'Akram',driverContact:'0300-1234567',dest:'Sundar',date:evToday()}";
const W = (so, x) => mod(s => { s.orders[2].erpSo = s.orders[2].so = so; Object.assign(s.orders[2], x || {}); });
const open1 = (so, x) => { load(W(so, x)); run("openDispatch('O4'); dispLineToggle(0); Object.assign(dispForm," + truck + ')'); };
const typed = () => /<input type="text" value="[^"]*" oninput="(dispSet\('so'|mpOrderSet\(\d+,'so')/.test(sheet());
const n = () => run('state.shipments.length'), saved = () => run('state.shipments[0].so');

/* 1. the order's own number */
const own = (o) => { w.__o = o; return run('orderOwnSo(__o)'); };
eq('a proper number is the order’s own', own({ erpSo: SO4 }), SO4); eq('...with a suffix too', own({ erpSo: SO4 + '-1' }), SO4 + '-1');
eq('small letters and spaces are put right', own({ erpSo: ' sal-ord-2026-00315 ' }), SO4); eq('kept only in so: used too', own({ so: SO4 }), SO4);
eq('none for Cobo, zeros, a short form, the PO number, empty, no order', [{ channel: 'Cobo', erpSo: SO4 }, { erpSo: '0000000000' }, { erpSo: '2026-00324' }, { erpSo: '23311' }, {}, null].map(own).join('|'), '|||||');

/* 2. truck for 1 PO */
open1(SO4); run('renderDispatchModal()'); ok('the number is shown and cannot be typed; what to do when it is wrong', !typed() && sheet().includes('<div class="solock">' + SO4 + '</div>') && text().includes(LOCK));
run("dispForm.so='" + BAD + "'; saveDispatch()"); ok('another number in the form is replaced by the order’s', new RegExp('SO # ' + SO4).test(text()) && !text().includes(BAD) && !/Which is right/.test(text()));
run("saveDispatch('read')"); eq('...and the truck is saved with it', n() + ' ' + saved(), '1 ' + SO4);
open1(SO4); run("saveDispatch(); state.orders[2].erpSo=state.orders[2].so='SAL-ORD-2026-00400'; __t.length=0; saveDispatch('read')"); ok('the CFO corrects the order after the read back: nothing is saved, it is read again with the new number', n() === 0 && /SO # SAL-ORD-2026-00400/.test(text()) && /changed after you read it/.test(said()));
run("saveDispatch('read')"); eq('...then saved with the new number', n() + ' ' + saved(), '1 SAL-ORD-2026-00400');
open1(''); run('renderDispatchModal()'); ok('an order without a number: it is typed', typed() && !text().includes(LOCK)); run('saveDispatch()'); ok('...and needed', n() === 0 && /SO # \(sales order\) is required/.test(said()));
run("dispForm.so='" + BAD + "'; saveDispatch(); saveDispatch('read')"); eq('...and saved as typed', n() + ' ' + saved(), '1 ' + BAD);
open1('2026-00324'); run("renderDispatchModal()"); ok('a short form on the order: typed', typed()); run("dispForm.so='SAL-ORD-2026-00324'; saveDispatch()"); ok('...and the check page still asks which is right', /The order has 2026-00324/.test(text()));
open1('0000000000', { channel: 'Cobo' }); run("renderDispatchModal()"); ok('Cobo: typed, the box asks for the MAT-STE number and zeros are not filled in', typed() && run('dispForm.so') === '' && /Stock entry number \(MAT-STE\)/.test(text())); run("dispForm.so='MAT-STE-2026-02221'; saveDispatch()"); ok('...the check page does not doubt the MAT-STE number', /SO # MAT-STE-2026-02221/.test(text()) && !/Which is right/.test(text()));
run("saveDispatch('read')"); eq('...and it is saved', n() + ' ' + saved(), '1 MAT-STE-2026-02221');

open1(SO4); run("saveDispatch(); state.orders[2].erpSo=state.orders[2].so=''; __t.length=0; saveDispatch('read')"); ok('the order loses its number after the read back: the old one is not saved, the box is open again', n() === 0 && typed() && run('dispForm.so') === '' && /PO 6595010664 has no SO # in O2S any more/.test(said()));
run("dispForm.so='" + BAD + "'; saveDispatch(); saveDispatch('read')"); eq('...typed, read again and saved', n() + ' ' + saved(), '1 ' + BAD);

open1(SO4); run("state.orders[2].erpSo=state.orders[2].so=''; __t.length=0; renderDispatchModal()"); ok('the number is lost, then the sheet is redrawn: the box opens empty and it says so', typed() && run('dispForm.so') === '' && /no SO # in O2S any more/.test(said()));
run("dispForm.so='" + BAD + "'; saveDispatch(); saveDispatch('read')"); eq('...what is typed then is kept and saved at once', n() + ' ' + saved(), '1 ' + BAD);
open1('0', { channel: 'Cobo' }); run('saveDispatch()'); ok('Cobo without a number: it asks for the MAT-STE number', n() === 0 && /The stock entry number \(MAT-STE\) is required/.test(said()));

/* 3. truck for several POs: 1 with a number, 1 without */
const openM = so => { load(W(so)); run("mpStart('Syngenta')"); };
openM(SO4); const cards = sheet().split('class="dwoc"').slice(1);
ok('each PO on its own: shown for the PO that has a number, typed for the one that has none', cards.length === 2 && cards.filter(c => c.includes('<b class="solock">' + SO4 + '</b>') && !/mpOrderSet\(\d+,'so'/.test(c)).length === 1 && cards.filter(c => /mpOrderSet\(\d+,'so'/.test(c) && !c.includes('solock')).length === 1);
const k = run("mpForm.orders.findIndex(function(o){ return o.po==='6595010664'; })"); w.__k9 = k;
run("mpLineToggle(__k9,0); mpForm.orders[__k9].so='" + BAD + "'; mpGo(2); Object.assign(mpForm," + truck + ",{truckSize:TRUCK_SIZES[3].k}); mpGo(3); mpGo(4)"); ok('another number in the form is replaced here too', run('mpForm.step') === 4 && text().includes('SO # ' + SO4) && !text().includes(BAD), said());
run("state.orders[2].erpSo=state.orders[2].so='SAL-ORD-2026-00400'; __t.length=0; mpCreate()"); ok('corrected by the CFO meanwhile: read again', n() === 0 && /SO # SAL-ORD-2026-00400/.test(text()) && /changed after you read it/.test(said()));
run('mpCreate()'); eq('...then saved with the new number', n() + ' ' + saved(), '1 SAL-ORD-2026-00400');

openM(SO4); run("mpLineToggle(__k9,0); mpGo(2); Object.assign(mpForm," + truck + ",{truckSize:TRUCK_SIZES[3].k}); mpGo(3); mpGo(4); state.orders[2].erpSo=state.orders[2].so=''; __t.length=0; mpCreate()"); ok('the order loses its number: back to step 1, nothing saved', n() === 0 && run('mpForm.step') === 1 && run('mpForm.orders[__k9].so') === '' && /PO 6595010664 has no SO # in O2S any more/.test(said()));
load(mod(s => { s.orders[2].erpSo = SO4; s.orders[3].erpSo = 'SAL-ORD-2026-00302'; })); run("mpStart('Syngenta')"); eq('2 POs with a number: the help line stands once', sheet().split(LOCK).length - 1, 1);

const step4 = "Object.assign(mpForm," + truck + ",{truckSize:TRUCK_SIZES[3].k}); mpGo(3); mpGo(4); __t.length=0;", w5 = "mpForm.orders.findIndex(function(o){ return o.po==='6595010522'; })";
openM(SO4); run('mpLineToggle(__k9,0); mpGo(2); ' + step4 + " state.orders[3].erpSo=''; mpForm.orders[" + w5 + "].soOwn=true; mpCreate()"); eq('a PO that is not ticked loses its number: the truck is not held up', n(), 1);
openM(SO4); run('__x5=' + w5 + '; mpLineToggle(__k9,0); mpLineToggle(__x5,0); mpForm.orders[__x5].lines[0].shortWhy="Syngenta asked"; mpForm.orders[__x5].so="SO-5"; mpGo(2); ' + step4 + " state.orders=state.orders.filter(function(o){ return o.po!=='6595010664'; }); mpCreate()"); { const m = said(); ok('a PO removed from O2S meanwhile: it says so, not that its SO # is missing', n() === 0 && /PO 6595010664 is no longer in O2S and is off this truck/.test(m) && !/SO # in O2S|SO # is required/.test(m), m); }

/* 4. Correct on a shipment */
const cor = (so, po, x) => { load(W(SO4, x)); w.__v = so; return run("(CORRECT_ENTITY.shipment.fields.find(function(f){return f.k==='so';}).checkIf({po:'" + po + "',kg:10,delivered:'2026-12-01'},__v))||''"); };
ok('it refuses any number but the order’s, and says who corrects the order', /PO 6595010664 has SO # SAL-ORD-2026-00315.*the CFO or the COO corrects it on the order/.test(cor(BAD, '6595010664')) && !!cor('', '6595010664'));
eq('...takes the order’s own, and any number for an order without one or for Cobo', cor(SO4, '6595010664') + cor('sal-ord-2026-00315', '6595010664') + cor(BAD, '6595010663') + cor('MAT-STE-2026-02221', '6595010664', { channel: 'Cobo' }), '');

/* 5. records */
ok('Guide, change log, D-466', /ver:'2026-12-23f'/.test(html) && html.includes('"id":"D-466"') && html.includes('The SO # of a truck comes <b>from the order</b>') && html.includes('New on 23 Dec: the SO # comes from the order.') && html.includes('New on 23 Dec: trucks take the SO # from the order.') && html.includes('already planned keeps the old number') && !/Supply Chain corrects the shipment/.test(html));
report('The SO # on a truck comes from the order (2026-12-23f)');

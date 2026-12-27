/* BUILD 2026-12-27e (D-494, R-095). Tahir, 27 Dec 2026: 'Fix stock moves' - a stock move and Supplied on the wrong PO go by the price the packed bags carry, when an
   answer about them stands, not only by what the 2 POs say. Whole app loaded; names and numbers invented. Fails on 27d. Run: node apps/o2s/tests/bagmove1227e.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, report, html } = H, eq = (t, a, b) => H.eq(t, JSON.stringify(a), JSON.stringify(b));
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


const NAME = 'Packed stock goes to a PO by the price its bags carry (2026-12-27e)';
if (run('typeof bagMoveWhy') === 'undefined') { ok('a stock move looks at the price the bags carry', false); report(NAME); process.exit(1); }
const plain = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').replace(/ ([.,])/g, '$1').trim(), has = (t, s) => String(t).indexOf(s) >= 0;
run("may=function(){ return true; }; screenEditOK=function(){ return true; }; maySign=function(){ return true; }; nlTkCanFetch=function(){ return false; }; srvUpToDate=async function(){ return true; };");
const ln = (id, x) => line(id, 'Humi', 1000, 0, Object.assign({ pack: 10, invoicePrice: 100, printPrice: 3230 }, x || {}));
const pk = (id, po, lid, kg, x) => Object.assign({ id, lid, po, brand: 'Humi', baseBatchNo: 'H-' + id, brandBatchNo: 'H-' + id, kg, insKg: kg, shipKg: 0, packs: kg / 10, packSize: 10, printedPrice: 3230, printPrice: 3230, date: ago(5) }, x || {});
/* PO-1 now says no price, its 400 Kg in P1 carry 3,230 (answered); P2 was packed later with no price. PO-2: no price. PO-3: 3,230. PO-4: list. PO-5: 3,450 */
const ANS = { ans: 'old', was: 3230, now: 0, dec: 'no', runs: { P1: 3230 }, kg: 400, txt: '40 packs already packed carry PKR 3,230.', at: ago(2) + 'T08:00:00Z', by: 'Yawar Hussain' };
const world = f => { const s = { orders: [
  order('O1', 'PO-1', 'LION', [ln('A', { packed: 600, produced: 600, bagPrice: JSON.parse(JSON.stringify(ANS)) })], { printDecision: 'no', printDecisionWas: 'yes' }),
  order('O2', 'PO-2', 'LION', [ln('B', { printPrice: 0 })], { printDecision: 'no' }), order('O3', 'PO-3', 'LION', [ln('C')], { printDecision: 'yes' }),
  order('O4', 'PO-4', 'LION', [ln('D', { printPrice: 0 })], { printDecision: 'list' }), order('O5', 'PO-5', 'LION', [ln('E', { printPrice: 3450 })], { printDecision: 'yes' })],
  packingLog: [pk('P1', 'PO-1', 'A', 400), pk('P2', 'PO-1', 'A', 200, { printedPrice: null, printPrice: null, noPrintPack: true, date: ago(1) })], dcFixes: [] }; if (f) f(s); load(s, 'saad'); return s; };
const G = 'function(po){ return state.orders.filter(function(o){ return o.po===po; })[0]; }';
const why = (a, b, ids) => run("(function(){ var g=" + G + ", x=g('" + a + "'), y=g('" + b + "'); return pmvWhyNot(x,x.lines[0],y,y.lines[0]" + (ids ? ',' + JSON.stringify(ids) + '.map(lotById)' : '') + ").join(' | '); })()");
const lot = id => JSON.parse(run('JSON.stringify(lotById(' + JSON.stringify(id) + ')||null)'));
const qa = (po, id) => plain(run("(function(){ var g=" + G + ", x=g('" + po + "'); return qcExpect(x,x.lines[0],lotById('" + id + "')).price; })()"));

/* 1. each run against each PO */
world();
eq('bags at 3,230 fit the PO at 3,230', why('PO-1', 'PO-3', ['P1']), '');
eq('...not a PO with no price, although both POs say no price', why('PO-1', 'PO-2', ['P1']), 'PKR 3,230 is printed on the bags of H-P1. PO-2 takes no price.');
eq('...not the list price', why('PO-1', 'PO-4', ['P1']), 'PKR 3,230 is printed on the bags of H-P1. PO-4 takes the list price.');
eq('...not another price', why('PO-1', 'PO-5', ['P1']), 'PKR 3,230 is printed on the bags of H-P1. PO-5 takes PKR 3,450.');
eq('a run packed after the answer goes by the PO', [why('PO-1', 'PO-2', ['P2']), why('PO-1', 'PO-3', ['P2'])], ['', 'The price printed on the bag is not the same on both POs.']);
ok('2 runs, 1 does not fit: refused', has(why('PO-1', 'PO-3', ['P1', 'P2']), 'not the same on both POs')); eq('no run named: 1 that fits is enough', [why('PO-1', 'PO-2'), why('PO-1', 'PO-3')], ['', '']); ok('...none fits: the reason', has(why('PO-1', 'PO-5'), 'PO-5 takes PKR 3,450'));
world(s => { s.orders[0].lines[0].bagPrice.ans = 'new'; }); eq('the bags carry no price: to no price only', [why('PO-1', 'PO-2', ['P1']), why('PO-1', 'PO-3', ['P1'])], ['', 'No price is printed on the bags of H-P1. PO-3 takes PKR 3,230.']);
const NOBODY = s => { const b = s.orders[0].lines[0].bagPrice; b.ans = 'runs'; b.runs.P1 = null; Object.assign(s.packingLog[0], { printedPrice: null, printPrice: null }); };
world(NOBODY); eq('nobody wrote the price: the 2 POs are compared', why('PO-1', 'PO-2', ['P1']), ''); ok('...they differ: refused, and what to do', has(why('PO-1', 'PO-3', ['P1']), 'Look at a bag, then correct the packing run: Correct a record, Price printed on the pack.'));
run('state.packingLog[0].printedPrice=3230'); eq('...written on the packing run since: that price counts', [why('PO-1', 'PO-3', ['P1']), has(why('PO-1', 'PO-2', ['P1']), 'PKR 3,230 is printed')], ['', true]); ok('...for QA too', has(qa('PO-1', 'P1'), 'expected PKR 3,230 /pack'));
world(s => { const b = s.orders[0].lines[0].bagPrice; b.was = -1; }); eq('bags at the list price: to the list price only', [why('PO-1', 'PO-4', ['P1']), has(why('PO-1', 'PO-2', ['P1']), 'VAN\u2019s list price is printed on the bags of H-P1. PO-2 takes no price.')], ['', true]);
world(s => { Object.assign(s.orders[0], { printDecision: 'list' }); Object.assign(s.orders[0].lines[0].bagPrice, { ans: 'runs', was: 0, now: -1, dec: 'list', runs: { P1: 1500 } }); }); eq('both POs take the list price, and the records say a number: allowed', why('PO-1', 'PO-4', ['P1']), '');
world(s => { Object.assign(s.orders[0], { printDecision: 'list' }); Object.assign(s.orders[0].lines[0].bagPrice, { now: -1, dec: 'list' }); }); ok('...the CFO said the old price of the PO: not a list price', has(why('PO-1', 'PO-4', ['P1']), 'PO-4 takes the list price'));
/* 2. no answer: as before, whatever an old record says */
world(s => { delete s.orders[0].lines[0].bagPrice; }); eq('no answer: the 2 POs are compared, as before', [why('PO-1', 'PO-2', ['P1']), why('PO-1', 'PO-3', ['P1'])], ['', 'The price printed on the bag is not the same on both POs.']);

/* 3. the sheet, the ask, the approval */
world(); run("openMoveStock('PO-1','A')"); ok('both POs can be picked', !/value="PO-2\|B" disabled/.test(sheet()) && !/value="PO-3\|C" disabled/.test(sheet()) && /value="PO-5\|E" disabled/.test(sheet()));
run("pmvForm.to='PO-3|C'; renderMoveStock()"); let s = plain(sheet()); ok('...the batch that cannot go says why, the other does not', s.split('Cannot go:').length === 2 && /H-P2 Cannot go:/.test(s));
const ask = kg => { w.__k = kg; run("__t.length=0; pmvForm.kg=__k; pmvForm.reason='the customer wants it there'; submitMoveStock()"); return said(); };
let t = ask({ P1: 100, P2: 100 }); ok('a batch that does not fit is not sent', has(t, 'Take that batch out. Nothing was sent.')); eq('...nothing is saved', run('state.poMoves.length'), 0);
ask({ P1: 100 }); eq('the batch that fits is asked', run('state.poMoves.length'), 1); const id = run('state.poMoves[0].id');
as('fahim'); run("state.orders[2].lines[0].printPrice=3450; openMoveApprove('" + id + "')"); ok('the price of the PO changed since: it cannot be approved', has(plain(sheet()), 'cannot be approved as it stands') && has(plain(sheet()), 'PO-3 takes PKR 3,450')); await run("approveMove('" + id + "')"); eq('...and is not', run('state.poMoves[0].status'), 'asked');
run("state.orders[2].lines[0].printPrice=3230"); const sg = run("pmvSig('" + id + "')"); run("state.orders[2].printDecision='list'"); ok('the answer of a PO is part of what an approval rests on', run("pmvSig('" + id + "')") !== sg); run("state.orders[2].printDecision='yes'");
await run("approveMove('" + id + "')"); eq('approved', run('state.poMoves[0].status'), 'done'); const n1 = 'PK' + id + '-0'; ok('...QA expects 3,230 for them on PO-3', has(qa('PO-3', n1), 'expected PKR 3,230 /pack'));
/* 4. and back again: PO-1 says no price, but these are its own old bags */
eq('they can come back', why('PO-3', 'PO-1', [n1]), ''); as('saad'); run("openMoveStock('PO-3','C'); pmvForm.to='PO-1|A'; renderMoveStock()"); ask({ [n1]: 100 }); as('fahim'); const id2 = run('state.poMoves[0].id'); await run("approveMove('" + id2 + "')"); const n2 = 'PK' + id2 + '-0';
eq('...they do', lot(n2).po, 'PO-1'); ok('...QA still expects 3,230 for them', has(qa('PO-1', n2), 'expected PKR 3,230 /pack')); eq('...and not for the run packed later', qa('PO-1', 'P2'), 'no price should appear on this pack');
world(s => { s.packingLog.push(pk('X1', 'PO-3', 'C', 100)); s.orders[2].lines[0].packed = 100; }); ok('other bags at 3,230 do not go to PO-1', has(why('PO-3', 'PO-1', ['X1']), 'not the same on both POs'));

/* the answer is put right while some of the bags are on another PO */
world(s => { Object.assign(s.orders[0].lines[0].bagPrice, { ans: 'new' }); s.packingLog[0].kg = 300; s.packingLog.push(pk('M1', 'PO-2', 'B', 100, { movedFrom: { moveId: 'MV1', po: 'PO-1', lid: 'A', lotId: 'P1', at: ago(1) + 'T08:00:00Z' } })); s.orders[1].lines[0].packed = 100; });
ok('the CFO is told that some of the bags are on another PO', has(plain(run("bagReNote(state.orders[0].lines[0],state.orders[0].lines[0].printPrice)")), '10 packs of these bags are now on PO PO-2. QA goes by that PO for them'));
run("bagReSave(state.orders[0].lines[0],'old')"); run("state.packingLog.push(Object.assign({},lotById('M1'),{id:'M2',po:'PO-1',lid:'A',movedFrom:{moveId:'MV2',po:'PO-2',lid:'B',lotId:'M1',at:new Date(Date.now()+60000).toISOString()}}))"); ok('...they come back: the answer put right is theirs too', has(qa('PO-1', 'M2'), 'expected PKR 3,230 /pack')); ok('...and they do not go to no price again', has(why('PO-1', 'PO-2', ['M2']), 'PKR 3,230 is printed'));
world(s => { Object.assign(s.packingLog[1], { repackedFrom: 'H-P1', movedFrom: { moveId: 'DCF1', po: 'PO-1', lid: 'A', lotId: 'P1', at: ago(0) + 'T08:00:00Z' } }); }); eq('stock repacked by a DC fix is in new bags', [qa('PO-1', 'P2'), why('PO-1', 'PO-2', ['P2'])], ['no price should appear on this pack', '']);

/* 5. Supplied on the wrong PO */
const dc = f => world(s => { s.packingLog[0].shipKg = 400; Object.assign(s.orders[0].lines[0], { dispatched: 400, delivered: 400, dispatchDate: ago(3), deliveredDate: ago(2) });
  s.shipments = [{ id: 'S1', dispId: 'D1', dc: '5399', po: 'PO-1', lid: 'A', brand: 'Humi', client: 'LION', kg: 400, batches: [{ lotId: 'P1', batch: 'H-P1', brand: 'H-P1', kg: 400 }], stage: 'delivered', gatePass: 'GP-1', dispCounted: true, dcStatus: 'approved', dispatch: ago(3), delivered: ago(2), so: '' }]; if (f) f(s); });
const wp = (to, lid) => { w.__q = { id: 'DCFX', kind: 'wrongpo', dispId: 'D1', dc: '5399', rowId: 'S1', fromPo: 'PO-1', toPo: to, toLid: lid, kg: 400, reason: 'x', reasonCode: 'wrongrec' }; return run('dcfProblems(state,__q)').join(' | '); };
dc(); eq('a DC with bags at 3,230: to the PO at 3,230', wp('PO-3', 'C'), ''); eq('...not to no price', wp('PO-2', 'B'), 'PKR 3,230 is printed on the bags of H-P1. PO-2 takes no price.');
dc(s => { delete s.orders[0].lines[0].bagPrice; }); eq('...no answer: as before', [wp('PO-2', 'B'), wp('PO-3', 'C')], ['', 'The price printed on the bag is not the same on both POs.']);
dc(); run("dcfApply(state,Object.assign({by:{name:'Saad Jamal'}},__q,{toPo:'PO-3',toLid:'C'}),{name:'Fahim Asghar',role:'Plant Manager'},new Date().toISOString())"); eq('...the fix is made', [run('state.shipments[0].po'), lot('P1').po], ['PO-3', 'PO-3']); ok('...a wrong fix can be put back', !has(run("(function(){ var g=" + G + ", o=g('PO-1'); return dcfWrongPoWhyNot(state,state.shipments[0],o,o.lines[0]).join(' | '); })()"), 'printed on the bag'));
/* 6. a truck on the wrong PO: the next step follows the bags on it */
dc(s => { Object.assign(s.shipments[0], { stage: 'planned', gatePass: '', dispCounted: false, dispatch: '', delivered: '' }); });
const step = to => run("tsPoSteps(state.shipments,'PO-1','" + to + "').map(function(x){ return x.code+' '+x.say; }).join()"); ok('the bags fit: ask to move them', /^2 /.test(step('PO-3'))); ok('...they do not: hold them, the COO decides', /^7 /.test(step('PO-2')) && has(step('PO-2'), 'PKR 3,230 is printed on the bags of H-P1'));
dc(s => { Object.assign(s.shipments[0], { stage: 'planned', gatePass: '', dispCounted: false, dispatch: '', delivered: '', kg: 500 }); s.shipments[0].batches.push({ lotId: 'P2', batch: 'H-P2', brand: 'H-P2', kg: 100 }); }); ok('2 batches, 1 fits: it is named', has(step('PO-3'), 'H-P1 can go to') && has(step('PO-3'), 'Hold the others.'));
dc(s => { NOBODY(s); Object.assign(s.shipments[0], { stage: 'planned', gatePass: '', dispCounted: false, dispatch: '', delivered: '' }); }); ok('nobody wrote the price: 1 thing to do', has(step('PO-3'), 'Hold these bags until that is done.') && !has(step('PO-3'), 'decides'));

ok('the Guide has it', has(run('guideRules()'), 'O2S goes by the price the <b>CFO or the COO</b> said is on those bags'));
report(NAME); } catch (e) { ok('the test ran to its end: ' + (e && e.stack || e), false); report('bagmove1227e'); } })();

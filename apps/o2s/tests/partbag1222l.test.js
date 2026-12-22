/* BUILD 2026-12-22l (D-455, A18). Tahir, 22 Dec: option 2, less than 1 bag is not stock. 15 Kg of Tervalis in 40 Kg bags on RUD2682401 stood
   on Ready to ship and made the Plant Manager refuse a close. The whole app is loaded and the real cards, sheets and buttons run.
   Also 1 exact bag count on every screen. Fails on the build before 22l. Run: node apps/o2s/tests/partbag1222l.test.js */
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
  vm.runInContext('var __t=[]; save=function(){}; __oldRender=render; render=function(){ _plMemo=null; }; toast=function(x){ __t.push(String(x)); }; TODAY=new Date(); unitOf=function(b){ return /^VL-/.test(String(b))?"L":"Kg"; }; mayRole=function(r,code){ var m={"Finance Desk Officer":["order.create"],"Plant Manager":["po.shortclose_approve"],"Supply Chain":["order.acknowledge","po.shortclose_request","case.notlift_raise","shipment.plan"],"Warehouse":["case.notlift_raise","shipment.plan"],"CFO":["order.create"]}; return r==="COO"||(m[r]||[]).indexOf(code)>-1; };', c);   /* the rights as ticked in the live data of 22 Dec */
  return c; }
try {
const w = app(), run = x => vm.runInContext(x, w), sheet = () => els.modal.innerHTML;
const U = { saad: ['Supply Chain', 'Saad Jamal'], fahim: ['Plant Manager', 'Fahim Asghar'], shoaib: ['Warehouse', 'Muhammad Shoaib'] };
const as = u => { w.__r = U[u][0]; w.__u = U[u][1]; w.__n = u; run('state.role=__r; state.currentUser={name:__u,username:__n,role:__r}; __t.length=0; _plMemo=null;'); };
/* the live case: 2 runs of 10,000, trucks of 9,975 and 10,010 */
const st = (o, l, lots) => ({ orders: [Object.assign({ id: 'O1', po: 'RUD2682401', client: 'RUDOLF', received: '2026-08-29', acknowledged: true, promised: '2099-01-01', lines: [Object.assign({ id: 'L1', brand: 'Tervalis', base: 'Potassium Humate', pack: 40, ordered: 50000, produced: 20000, packed: 20000, dispatched: 19985, delivered: 19985, rmCheck: '2026-08-30', rmStatus: 'full', rmReady: '2026-08-30', committed: '2099-01-01' }, l || {})] }, o || {})],
  packingLog: lots || [{ id: 'A', po: 'RUD2682401', lid: 'L1', brand: 'Tervalis', baseBatchNo: 'HG1', brandBatchNo: 'HG1', kg: 10000, insKg: 10000, shipKg: 10000, date: '2026-09-10' }, { id: 'B', po: 'RUD2682401', lid: 'L1', brand: 'Tervalis', baseBatchNo: 'HG2', brandBatchNo: 'HG2', kg: 10000, insKg: 10000, shipKg: 9985, date: '2026-09-10' }] });
const load = (s, u) => { w.__st = JSON.parse(JSON.stringify(s)); run("var __k=state; state=Object.assign({},__k,{orders:[],batches:[],packingLog:[],shipments:[],inspections:[],productionLog:[],shiftEntries:[],prs:[],poMoves:[],nlCases:[],audit:[],corrections:[],actionLog:[]},__st);"); as(u); };
const n = l => run('actionItems().filter(function(x){return x.label===' + JSON.stringify(l) + '}).length');
const O = 'state.orders[0]', L = 'state.orders[0].lines[0]';
const one = (kg, x) => { const s = st(null, Object.assign({ packed: 20000 + kg, dispatched: 20000, delivered: 20000 }, x || {})); s.packingLog = [Object.assign({}, s.packingLog[0], { kg: 20000 + kg, insKg: 20000 + kg, shipKg: 20000 })]; load(s, 'saad'); return run('lineCleared(' + O + ',' + L + ')'); };

/* 1. the live case, through the people */
load(st(), 'saad');
ok('15 Kg of 40 Kg bags is not on Ready to ship', n('Ship') === 0 && run('readyLinesFor(' + O + ').length') === 0);
ok('...the Kg stay in the records', run(L + '.packed') === 20000 && run('state.packingLog[1].kg') === 10000);
run("openShortClose('O1','L1')"); ok('Saad’s close sheet says what the 15 Kg is, and asks nothing about it', /15 Kg in the records is less than 1 bag of 40 Kg\. It is probably a weight difference/.test(sheet()) && !/It will ship|will ship to this customer/.test(sheet()));
run("requestShortClose('O1','L1','customer_cancelled','80MT PO START',false)"); ok('...and the request is taken without a tick', run('lineShortRequested(' + L + ')') === true);
as('fahim'); run("openShortCloseReview('O1','L1')"); ok('Fahim’s sheet says it too, with 30,015 Kg to close short', /less than 1 bag of 40 Kg/.test(sheet()) && /Closing short<\/dt><dd><b>30,015/.test(sheet()) && !/does not say what happens to it/.test(sheet()));
run("approveShortClose('O1','L1')"); ok('...he can approve it, and the line is finished', run('lineShortClosed(' + L + ')') === true && run('lineBucket(' + O + ',' + L + ')') === 'Closed short');
ok('...no card is left for the 15 Kg', n('Closed short, packed stock here') === 0 && n('Ship') === 0);
eq('...the shortfall is what the customer did not get', run('shortCloseGap(' + L + ')'), 30015);

/* 2. the limits */
eq('39.9 Kg: less than a bag', one(39.9), 0); eq('40 Kg: 1 bag, ready to ship', one(40), 40); eq('55 Kg: more than a bag, shown as it is', one(55), 55);
eq('a 1,000 L container can go part filled', one(600, { pack: 1000 }), 600);
eq('no pack size on the line: as before', one(15, { pack: 0 }), 15);
eq('the last part bag of an order that is not whole bags still ships', one(20, { ordered: 20020 }), 20);
eq('review: an order of whole bags packed in full: 15 Kg left is no bag either', one(0, { ordered: 20000, packed: 20000, dispatched: 19985, delivered: 19985 }) + run('partBagAt(' + O + ',' + L + ')'), 0);
{ const s = st(null, { ordered: 20000, packed: 20000 }); load(s, 'saad'); eq('...on the live 2 runs', run('lineCleared(' + O + ',' + L + ')'), 0); }
eq('...20 Kg over the order: the same', one(20, { ordered: 20000 }), 0);
{ const s = st(null, { packed: 20040, dispatched: 20000, delivered: 20000 }); s.packingLog = [Object.assign({}, s.packingLog[0], { kg: 10015, insKg: 10015 }), Object.assign({}, s.packingLog[1], { kg: 10025, insKg: 10025, shipKg: 10000 })]; load(s, 'saad'); eq('15 Kg in 1 run and 25 in another are 1 bag together', run('lineCleared(' + O + ',' + L + ')'), 40); }
{ const s = st(null, { packed: 20015, dispatched: 20000, delivered: 10000 }); s.packingLog = [Object.assign({}, s.packingLog[0], { kg: 20015, insKg: 20015, shipKg: 20000 })]; load(s, 'saad'); eq('a truck on the road is still to come: 10,000, without the 15', run('scStillToShip(' + O + ',' + L + ')'), 10000); }

/* 2b. the independent review of 22 Dec */
load(st(), 'saad'); { const r = JSON.parse(run("JSON.stringify(RB_DATASETS.waiting.rows()[0])")); ok('review: the 15 Kg is not "waiting for QA": it has its own column, and the sum holds', r.waiting === 15 && r.ready === 0 && r.awaitqa === 0 && r.partbag === 15 && /'awaitqa','partbag'\]/.test(html));
  eq('...nor in Search', run('cmdkSplit(' + O + ',' + L + ').awaitqa'), 0); ok('...nor anywhere on the Warehouse page of the Morning view', run('mvWhStock({packs:[]}).length') === 0); ok('...and the views by customer and by product have the column', (html.match(/'awaitqa','held','partbag'\]/g) || []).length === 2); }
{ const s = st(null, { ordered: 5000, pack: 10, packed: 1000, dispatched: 999, delivered: 999 }); s.packingLog = [Object.assign({}, s.packingLog[0], { kg: 1000, insKg: 999, shipKg: 999 })]; load(s, 'saad'); const r = JSON.parse(run('JSON.stringify(RB_DATASETS.waiting.rows()[0])')); ok('review 2: 1 Kg QA has not inspected yet stays waiting for QA', r.awaitqa === 1 && r.partbag === 0); }
{ load(st(null, { ordered: 20015, packed: 20000, dispatched: 19985, delivered: 19985 }), 'saad'); ok('review: the small remainder close is not told to let 15 Kg ship first', !/already made and not yet delivered|still at VAN/.test(run("tinyRefusal(" + O + "," + L + ")"))); run("tcForm={oid:'O1',lid:'L1',reasonCode:'',reason:''}; renderTinyClose()"); ok('review 2: the small close and the whole-PO close say it too', /less than 1 bag of 40 Kg/.test(sheet()) && run("(function(){cpForm={oid:'O1',mode:'close',pick:{L1:true},reasonCode:'',reason:''}; renderClosePO(); return true})()") && /less than 1 bag of 40 Kg/.test(sheet())); }

/* 3. one bag count */
eq('1,005 Kg of 10 Kg bags is 100.5, not 101', run('packsCount(10,1005)'), 100.5); eq('...1,000 is 100', run('packsCount(10,1000)'), 100); eq('...no pack size: none', run('packsCount(0,1000)'), null);
ok('the DC and the inspection report print whole bags', (html.match(/Math\.round\(\(\+L\.kg\|\|0\)\/L\.pk\)/g) || []).length === 2);
ok('no screen counts bags its own way any more', !/Math\.ceil\(\+l\.qty\/|Math\.ceil\(q\/ps\)|Math\.ceil\(rem\/ps\)|Math\.ceil\(\(\+[vr]\S*\|\|0\)\/(ps|r\.pack)\)|Math\.round\(kg\/\(\+x\.pack\)\)/.test(html));
ok('...and none but the 2 papers rounds the count when showing it', (html.match(/[^A-Za-z]fmt\(packs\)/g) || []).length === 2 && !/[^A-Za-z]fmt\(packsCount\(/.test(html));

/* 4. Guide and documentation */
ok('the Guide has the rule and the note', /<h3>Less than 1 bag is not stock<\/h3>/.test(html) && /New on 22 Dec \(2026-12-22l\)/.test(html));
ok('changelog and D-455', /ver:'2026-12-22l'/.test(html) && html.indexOf('"id":"D-455"') > -1);
} catch (e) { ok('test ran: ' + e.message + ' ' + String(e.stack).split('\n')[1], false); }
report('Less than 1 bag is not stock (2026-12-22l)');

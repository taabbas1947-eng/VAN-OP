/* BUILD 2026-12-28b (D-499, R-101; X1, X2, X3). Tahir, 28 Dec 2026: typed work is not lost, and Pack shows every problem on its field.
   Whole app loaded, real checks and saves; names and numbers invented. Fails on 28a. Run: node apps/o2s/tests/pfields1228b.test.js */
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
const w = app(), run = x => vm.runInContext(x, w), J = x => JSON.parse(run('JSON.stringify(' + x + ')'));
const NAME = 'Red fields and typed work (2026-12-28b)';
if (run('typeof packProblems') === 'undefined') { ok('Pack says every problem on its field', false); report(NAME); process.exit(1); }
const day = run('evToday()');
run("unitOf=function(){return 'Kg'}; maySign=function(){return true}; may=function(){return true}; nlTkCanFetch=function(){return false}; render=function(){ _plMemo=null; }; var __k=state; state=Object.assign({},__k,{orders:[],batches:[],packingLog:[],shipments:[],inspections:[],productionLog:[],shiftEntries:[],prs:[],poMoves:[],nlCases:[],audit:[],corrections:[],actionLog:[]}); state.currentUser={name:'Prod One',username:'p1',role:'Production'}; state.role='Production'; state.masters=Object.assign({},state.masters,{shifts:['Morning'],incharges:['Floor Man']});");
w.__st = { orders: [{ id: 'O1', po: 'PO-1', client: 'Client A', channel: 'Distributor', printDecision: 'no', received: day, acknowledged: true, erpSo: 'SAL-ORD-2026-00001', lines: [{ id: 'A', brand: 'Enrich', base: 'Enrich', pack: 8, ordered: 800, produced: 0, packed: 0, dispatched: 0, delivered: 0, printPolicy: 'noprint', rmStatus: 'full', rmCheck: day }] }],
  batches: [{ id: 'B1', kind: 'po', po: 'PO-1', lineId: 'A', base: 'Enrich', brand: 'Enrich', batchNo: 'B-1', plannedKg: 400, producedKg: 400, packedKg: 0, status: 'open', openedDate: day, lots: [{ id: 'L1', qty: 400, date: day, coa: { status: 'approved', certifiedKg: 400 } }] }], packingLog: [] };
run("Object.assign(state,JSON.parse(JSON.stringify(__st))); _plMemo=null;");
const form = o => { w.__f = o; run("pqForm=Object.assign({oid:'O1',lid:'A',bid:'B1',qty:'',date:evToday(),price:'',priceOk:false,noPrice:false,shift:'',incharge:'',printedMfg:''},__f); __t.length=0;"); };
const before = () => JSON.stringify([J('state.orders'), J('state.batches'), J('state.packingLog')]);
form({}); let b0 = before(), P = J("packProblems('pq')");
ok('an empty sheet: quantity, shift, in-charge, Mfg month and the no-price tick are all said at once', ['qty', 'shift', 'incharge', 'mfg', 'price'].every(k => P[k]), Object.keys(P).join());
ok('looking for problems changes no record', before() === b0);
form({ qty: 480, shift: 'Morning', incharge: 'Floor Man', printedMfg: day.slice(0, 7), noPrice: true }); P = J("packProblems('pq')");
eq('more than the batch has: only the quantity is wrong', Object.keys(P).join(), 'qty');
ok('and it names what fits', /^Only 50 whole packs/.test(P.qty), P.qty);
run('submitProdQty()'); ok('the save refuses in the same words and writes nothing', run("__t.join('|')").indexOf(P.qty) >= 0 && before() === b0, run("__t.join('|')"));
form({ qty: 12, shift: 'Morning', incharge: 'Floor Man', printedMfg: day.slice(0, 7), noPrice: true }); ok('a part pack is said', /counted whole/.test(J("packProblems('pq')").qty || ''));
form({ qty: 80, shift: 'Morning', incharge: 'Floor Man', printedMfg: day.slice(0, 7), noPrice: true }); eq('a right entry has no problem', Object.keys(J("packProblems('pq')")).join(), '');
run("submitProdQty(); submitProdQty('read');"); eq('and it saves as before', J('state.packingLog.length'), 1);
run("packForm={bid:'',base:'Enrich',brand:'',oid:'',lid:'',kg:'',brandBatch:'',packDate:evToday(),shift:'',incharge:'',printedMfg:''};"); P = J("packProblems('pack')");
ok('the Pack sheet: batch, brand, quantity, shift, in-charge and Mfg month', ['batch', 'brand', 'qty', 'shift', 'incharge', 'mfg'].every(k => P[k]), Object.keys(P).join());
run("state.packingLog=[]; state.orders[0].lines[0].pack=0; state.orders[0].lines[0].brand=state.orders[0].lines[0].base=state.batches[0].brand=state.batches[0].base='Zed'; state.orders[0].lines[0].ordered=100; state.orders[0].lines[0].packed=99.6; state.batches[0].packedKg=0;");
form({ qty: 0.4, shift: 'Morning', incharge: 'Floor Man', printedMfg: day.slice(0, 7), noPrice: true }); eq('the last part Kg that the save allows is not called fully packed', Object.keys(J("packProblems('pq')")).join(), '');
form({ qty: 5000, shift: 'Morning', incharge: 'Floor Man', printedMfg: day.slice(0, 7), noPrice: true }); ok('a line with no pack size says too large a number too', /fits here/.test(J("packProblems('pq')").qty || ''), JSON.stringify(J("packProblems('pq')")));
ok('a save from a button of an open sheet ends the question, never on a Pack sheet', run("var __m=$('modal'); _mTyped=true; _mInClick=true; __m.querySelector=function(){ return null; }; mSaved(); var a=_mTyped; _mTyped=true; __m.querySelector=function(){ return {}; }; mSaved(); var b=_mTyped; _mTyped=true; _mInClick=false; __m.querySelector=function(){ return null; }; mSaved(); [a,b,_mTyped].join()") === 'false,true,true');
/* X1 */
let isOpen = false, added = 0; const bg = w.document.getElementById('modalBg'); bg.classList.add = c => { if (c === 'open') isOpen = true; }; bg.classList.remove = c => { if (c === 'open') isOpen = false; }; bg.classList.contains = c => c === 'open' && isOpen; bg.appendChild = () => { added++; };
const real = w.document.getElementById; run("var __gid=document.getElementById; var __ask=null;");
const mock = new Proxy({}, { get(t, k) { if (k === 'getElementById') return id => id === 'mAsk' ? null : real(id); if (k === 'createElement') return () => ({ setAttribute() {}, set innerHTML(v) { w.__askHTML = v; } }); if (k === 'querySelector') return () => null; return w.__doc[k]; } });
w.__doc = w.document; w.document = mock;
isOpen = true; run('_mTyped=false; mBack()'); ok('nothing typed: a tap outside closes, no question', !isOpen && added === 0);
isOpen = true; run('_mTyped=true; mBack()'); ok('something typed: it stays open and asks', isOpen && added === 1 && /Discard what you typed\?/.test(w.__askHTML) && /Keep typing/.test(w.__askHTML) && />Discard</.test(w.__askHTML));
run('closeModal()'); ok('closing forgets what was typed', !isOpen && run('_mTyped') === false);
w.document = w.__doc;
ok('the grey area asks, Cancel does not', /event\.target===this&&!window\._kamWelcomeOpen\)mBack\(\)/.test(html) && /onclick="closeModal\(\)">Cancel/.test(html));
ok('both Pack buttons go through the red fields', /onclick="pfPress\('pack'\)">Pack/.test(html) && /onclick="pfPress\('pq'\)">Pack/.test(html));
ok('every field a problem can name has a place on the sheet', ['batch', 'brand', 'po', 'qty', 'bag', 'date', 'shift', 'incharge', 'mfg', 'price'].every(k => html.indexOf('data-pf="' + k + '"') >= 0));
ok('the Guide says it', html.indexOf('<h3>Typed work, and red fields on Pack</h3>') >= 0);
/* 28c, found on the live screens: a sentence the sheet already says in a box is not said again in red, and a card keeps its own colours under the mouse */
{ const added = [], fld = { classList: { add: c => added.push(c), remove() {} }, querySelector: () => null, insertBefore: n => added.push(n.textContent) };
  const root = { getAttribute: () => 'pq', querySelector: s => s === '[data-pf="date"]' ? fld : null, querySelectorAll: s => s === '#pkBb,.note.warn' ? [{ textContent: 'This line was closed short.' }] : [] };
  w.__root = root; run("var __pp=packProblems; packProblems=function(){ return {date:'This line was closed short.'}; }; $('modal').querySelector=function(){ return __root; }; document.createElement=document.createElement; pqForm.pfTried=true; pfMark();");
  ok('the date is red, and the words already in the box are not written twice', added.join('|') === 'pfbad', added.join('|')); run('packProblems=__pp;'); }
ok('a picked, a red and a plain card keep their own colour under the mouse', html.indexOf('button.pkc:hover{background:var(--panel)') >= 0 && html.indexOf('button.pkc.on:hover{background:var(--navy-50)') >= 0 && html.indexOf('.pfbad button.pkc:not(.on):hover{background:var(--red-50)') >= 0);
/* 28d, found on the live screens: choosing the base batch never fills in a part pack */
{ const pick = size => { run("state=Object.assign(state,JSON.parse(JSON.stringify(__st))); state.orders[0].lines[0].pack="+size+"; state.orders[0].lines[0].ordered=10000; state.batches=[{id:'BK',kind:'bulk',base:'Enrich',batchNo:'BK-1',plannedKg:400,producedKg:400,packedKg:0,status:'open',openedDate:evToday(),lots:[{id:'LK',qty:400,date:evToday(),coa:{status:'approved',certifiedKg:400}}]}]; state.packingLog=[]; _plMemo=null; packForm={bid:'',base:'Enrich',brand:'Enrich',oid:'O1',lid:'A',kg:'',packDate:evToday(),shift:'',incharge:'',printedMfg:''}; packPickBase('BK');");
    return [run('packForm.bid'), String(run('packForm.kg')), run("packFitHTML('pack').replace(/<[^>]*>/g,'')")]; };
  let r = pick(1000); eq('not one whole pack in the batch: the box stays empty', [r[0], r[1]], ['BK', '']);
  ok('and the sheet says why', /^Not one whole pack fits: 400 Kg left in batch BK-1, 1 pack is 1,000 Kg\.$/.test(r[2]), r[2]);
  r = pick(150); eq('2 whole packs fit: 300 Kg is filled in, not 400', [r[0], r[1]], ['BK', '300']);
  run("state.orders[0].lines[0].ordered=100; packPickBase('BK');"); ok('when the PO needs less than 1 pack it says that', /the PO still needs only 100 Kg, 1 pack is 150 Kg\./.test(run("packFitHTML('pack').replace(/<[^>]*>/g,'')")) && String(run('packForm.kg')) === ''); }
/* 28d review: half-litre and odd pack sizes, and Kg with decimals, are counted before any rounding */
{ const pick = (size, have, need) => { run("state=Object.assign(state,JSON.parse(JSON.stringify(__st))); state.orders[0].lines[0].pack="+size+"; state.orders[0].lines[0].ordered="+need+"; state.batches=[{id:'BK',kind:'bulk',base:'Enrich',batchNo:'BK-1',plannedKg:"+have+",producedKg:"+have+",packedKg:0,status:'open',openedDate:evToday(),lots:[{id:'LK',qty:"+have+",date:evToday(),coa:{status:'approved',certifiedKg:"+have+"}}]}]; state.packingLog=[]; _plMemo=null; packForm={bid:'',base:'Enrich',brand:'Enrich',oid:'O1',lid:'A',kg:'',packDate:evToday(),shift:'',incharge:'',printedMfg:''}; packPickBase('BK');");
    return [String(run('packForm.kg')), run("packFitHTML('pack').replace(/<[^>]*>/g,'')")]; };
  eq('0.5 L packs: 25 fit a need of 12.5, not 26', pick(0.5, 500, 12.5)[0], '12.5');
  eq('20.4 Kg packs: 3 fit 61.2 Kg, not 2', pick(20.4, 61.2, 1000)[0], '61.2');
  eq('a need of 10.25 takes 41 packs of 0.25', pick(0.25, 500, 10.25)[0], '10.25');
  let r = pick(400, 399.6, 1000); eq('399.6 Kg does not make a 400 Kg pack', r[0], '');
  ok('and the note shows the true figures', /399\.6 Kg left in batch BK-1, 1 pack is 400 Kg\./.test(r[1]), r[1]);
  ok('a batch short by under half a Kg is named, not the PO', /999\.6 Kg left in batch BK-1, 1 pack is 1,000 Kg\./.test(pick(1000, 999.6, 1000)[1]), pick(1000, 999.6, 1000)[1]);
  r = pick(0.5, 0.4, 100); ok('a half size is not written as 1', /1 pack is 0\.5 Kg\./.test(r[1]) || r[1] === '', r[1]); }
report(NAME); } catch (e) { console.log('CRASH', e && e.stack); process.exit(1); } })();

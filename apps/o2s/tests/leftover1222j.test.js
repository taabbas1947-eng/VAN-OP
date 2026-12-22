/* BUILD 2026-12-22j (D-448 to D-451). Tahir, 22 Dec: option 2, ask about the leftover first. On the live data 90 Kg left of GS10579
   raised 6 'Stuck at packing' jobs. The whole app is loaded here (stub page) and the real jobs, sheets and buttons are run.
   Also: 3 wrong ages, the same stock on 2 cards, and a PO saved with no number.
   Fails on the build before 22j. Run: node apps/o2s/tests/leftover1222j.test.js */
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
  vm.runInContext('var __t=[]; save=function(){}; render=function(){ _plMemo=null; }; toast=function(x){ __t.push(String(x)); }; TODAY=new Date(); mayRole=function(r,code){ return r==="COO"||(r==="Production Manager"&&["packing.reconcile","batch.close","packing.pack"].indexOf(code)>-1); };', c);   /* the rights as ticked in the live data of 22 Dec */
  return c; }
try {
const w = app(), run = x => vm.runInContext(x, w);
const today = run('evToday()'), ago = n => { const d = new Date(today + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };
const lot = (n, kg, d) => ({ id: 'LT' + n, lotNo: n, qty: kg, date: d, coa: { status: 'approved', approvedDate: d, certifiedKg: kg } });
const batch = (id, base, made, packed, d, x) => Object.assign({ id, batchNo: id, kind: 'bulk', type: 'stock', base, brand: null, plannedKg: made, producedKg: made, packedKg: packed, status: 'open', openedDate: d, lots: [lot(id + '-L1', made, d)] }, x || {});
const pack = (id, b, base, brand, po, lid, kg, d, x) => Object.assign({ id, baseBatchId: b, baseBatchNo: b, base, brand, po, lid, kg, date: d, shipKg: kg, insKg: kg }, x || {});
const line = (id, brand, base, ord, packed, x) => Object.assign({ id, brand, base, pack: 10, ordered: ord, produced: packed, packed, dispatched: packed, delivered: packed, rmCheck: ago(40), rmStatus: 'full', rmReady: ago(40), committed: '2099-01-01' }, x || {});
const order = (id, po, lines, x) => Object.assign({ id, po, client: 'MAXIM', channel: 'White Label', received: ago(40), acknowledged: true, ackDate: ago(40), promised: '2099-01-01', lines }, x || {});
const base = () => ({ orders: [order('O1', '23214', [line('L1', 'Max Sulfur', 'Sulfur 70%', 15000, 0), line('L2', 'Max Sulfur', 'Sulfur 70%', 11000, 9910)])],
  batches: [batch('GS1', 'Sulfur 70%', 10000, 9910, ago(20))], packingLog: [pack('P1', 'GS1', 'Sulfur 70%', 'Max Sulfur', '23214', 'L2', 9910, ago(8))] });
const load = (st, role, name) => { w.__st = JSON.parse(JSON.stringify(st)); w.__r = role || 'Production Manager'; w.__u = name || 'Abdul Majid';
  run("var __k=state; state=Object.assign({},__k,{orders:[],batches:[],packingLog:[],shipments:[],inspections:[],productionLog:[],shiftEntries:[],prs:[],poMoves:[],nlCases:[],audit:[],actionLog:[]},__st); state.role=__r; state.currentUser={name:__u,username:__u.split(' ')[1].toLowerCase(),role:__r}; __t.length=0; _plMemo=null;"); };
const labels = l => run("_plMemo=null; actionItems().filter(function(x){return x.label===" + JSON.stringify(l) + "}).length");
const L = 'Leftover of a batch';

/* 1. the live case: 90 of 10,000 Kg left, last packed 8 days ago */
load(base());
eq('90 Kg left raises no Stuck at packing job', labels('Stuck at packing'), 0);
eq('...and no Pack from base job', labels('Pack from base'), 0);
ok('...the run still asks for what is missing', labels('Open Production') === 2);
eq('1 job asks the Production Manager', labels(L), 1);
const job = JSON.parse(run("JSON.stringify(actionItems().filter(function(x){return x.label==='" + L + "'})[0])"));
ok('...it names the batch and the Kg', job.role === 'Production Manager' && /GS1 90 of 10,000/.test(job.what));
ok('...and has a card title and button', run("TD_LABEL['" + L + "'].title") === 'Finished batches with a little left');
eq('the chip Cleared by the lab does not list it', run("tdReadyBatches().length"), 0);
eq('...nor the Morning view', run('mvReady().length'), 0);
eq('the Pack sheet still lists it', run("packForm={bases:null}; packBaseList('Sulfur 70%').length"), 1);
ok('Plant says who answers', run("plBatchClass(state.batches[0]).k") === 'left' && run("plBatchClass(state.batches[0]).who") === 'Production Manager');

/* 2. the limits */
const lim = (fn, msg, want) => { const s = base(); fn(s); load(s); eq(msg, labels(L), want); };
lim(s => { s.batches[0].packedKg = 9000; s.packingLog[0].kg = 9000; }, 'exactly 10% left: asked', 1);
lim(s => { s.batches[0].packedKg = 8990; s.packingLog[0].kg = 8990; }, '10.1% left: not a leftover', 0);
lim(s => { s.packingLog[0].date = ago(7); }, 'last packed 7 days ago: asked', 1);
lim(s => { s.packingLog[0].date = ago(6); }, 'last packed 6 days ago: not yet', 0);
lim(s => { s.batches[0].packedKg = 0; s.packingLog = []; }, 'a batch never packed is not a leftover', 0);
lim(s => { s.batches[0].npMarks = [{ id: 'N1', kind: 'processing', until: today, at: today + 'T01:00:00Z', by: 'M' }]; }, 'a batch with a reason written is not asked about', 0);
lim(s => { s.batches[0].reconciled = true; s.batches[0].stockKept = { kg: 90 }; }, 'kept as bulk stock on the closing sheet: not asked again', 0);
{ const s = base(); s.batches[0].kind = 'po'; s.batches[0].po = '23214'; s.batches[0].lineId = 'L1'; load(s); eq('a batch made for 1 PO is left as before', labels(L), 0); }

/* 3. the sheet, Keep as stock */
load(base()); run('openLeftovers()'); let sh = els.modal.innerHTML;
ok('the sheet shows the batch, the Kg and both buttons', /GS1/.test(sh) && /90 Kg[^<]* left/.test(sh) && /leftoverClose\('GS1'\)/.test(sh) && /leftoverKeep\('GS1',90\)/.test(sh));
run("leftoverKeep('GS1',50)");
ok('the Kg changed meanwhile: refused, nothing written', /changed/.test(run('__t.slice(-1)[0]')) && run('!state.batches[0].leftKept'));
run("leftoverKeep('GS1',90)");
ok('Keep as stock: who, when and the Kg are on the batch', run("state.batches[0].leftKept.kg===90 && state.batches[0].leftKept.by==='Abdul Majid' && !!state.batches[0].leftKept.at"));
ok('...logged and audited', run("state.audit.length===1 && state.audit[0].field==='Leftover kept as stock'"));
ok('...the job is gone and the packing jobs are back', labels(L) === 0 && labels('Pack from base') === 2);
ok('...the Kg of the batch did not change', run('state.batches[0].packedKg===9910 && !state.batches[0].disposedKg && !state.batches[0].reconciled'));
run("state.batches[0].packedKg=9940; state.packingLog.push(" + JSON.stringify(pack('P2', 'GS1', 'Sulfur 70%', 'Max Sulfur', '23214', 'L2', 30, ago(7))) + ")");
eq('more is packed and 7 days pass again: asked again', labels(L), 1);
load(base(), 'Supply Chain', 'Saad Jamal'); run('openLeftovers()'); sh = els.modal.innerHTML;
ok('Supply Chain sees no buttons', !/leftoverClose|leftoverKeep/.test(sh)); run("leftoverKeep('GS1',90)");
ok('...and cannot write it', run('!state.batches[0].leftKept'));

/* 4. Close batch: the reconcile sheet, then the close sheet */
load(base()); run("leftoverClose('GS1')");
ok('Close batch opens the reconcile sheet', /Packing finished/.test(els.modal.innerHTML));
run("recForm.items=[]; recForm.loss='90'; recForm.lossReason='Packing loss'; saveReconcile()");
ok('...the 90 Kg are recorded as loss', run("state.batches[0].reconciled===true && state.batches[0].lossKg===90 && state.batches[0].disposedKg===90"));
ok('...and the close sheet is next', run("closeForm&&closeForm.bid==='GS1'") === true);
run('doCloseBatch()'); eq('...the batch is closed', run('state.batches[0].status'), 'closed');
ok('...no job is left for it', labels(L) === 0 && labels('Close batch') === 0 && labels('Stuck at packing') === 0);
load(base()); run("openReconcile('GS1'); closeForm=null; recForm.items=[]; recForm.loss='90'; recForm.lossReason='Packing loss'; saveReconcile()");
ok('the reconcile sheet opened from the batch works as before (no close sheet)', run("!closeForm") === true);

/* 4b. the 2 independent reviews of 22 Dec */
lim(s => { s.batches[0].plannedKg = 20000; }, 'review: an open batch below its plan is still being made, not finished', 0);
lim(s => { s.batches[0].plannedKg = 20000; s.batches[0].status = 'closed'; }, '...a closed one is asked about', 1);
lim(s => { s.batches[0].lots = [lot('A', 9950, ago(20)), { id: 'LX', lotNo: 'B', qty: 50, date: ago(20) }]; }, 'review: Kg still with the lab: not asked', 0);
lim(s => { s.batches[0].lots[0].coa.approvedDate = ago(3); }, 'review: cleared by the lab 3 days ago is fresh stock', 0);
{ const s = base(); s.orders[0].lines.push(line('L3', 'Green Sulfur', 'Sulfur 70%', 50, 0)); load(s);
  ok('review 2: an order of 50 Kg keeps its Pack and Stuck jobs, the 2 big ones stay quiet', run("actionItems().filter(function(x){return x.label==='Pack from base'||x.label==='Stuck at packing'}).map(function(x){return x.l.id}).join()") === 'L3,L3');
  run('openLeftovers()'); ok('...and the sheet says an order can use it', /An order can use it:<\/b> 23214 Green Sulfur, 50 still to pack/.test(els.modal.innerHTML)); }
{ const mk = n => [batch(n, 'Sulfur 70%', 7000, 6500, ago(20)), pack('P' + n, n, 'Sulfur 70%', 'Other', 'X', 'LX', 6500, ago(9))]; const A = ['G1', 'G2', 'G3'].map(mk);
  load({ orders: [order('O1', 'P1', [line('L1', 'Green Sulfur', 'Sulfur 70%', 1000, 0)])], batches: A.map(x => x[0]), packingLog: A.map(x => x[1]) });
  ok('review 2: 3 leftovers of 500 Kg cover an order of 1,000: it keeps its jobs', labels('Pack from base') === 1 && labels('Stuck at packing') === 1 && labels(L) === 1); }
{ const s = base(); load(s); const rest = () => run("actionItems().filter(function(x){return x.label==='Open Production'}).reduce(function(a,x){return a+(x.restKg||0)},0)");
  const r1 = rest(); run("state.batches[0].leftKept={kg:90}; _plMemo=null"); eq('review: the run never asks for base that is on the floor (the same Kg before and after Keep)', r1, rest()); eq('...16,090 needed less 90 there', r1, 16000); }
load(base()); run("plSel='stuck'"); run('screenPlant()'); const PL = els.view.innerHTML;
ok('review: Plant shows it under Stuck batches, with the button', /Finished batches with a little left/.test(PL) && /GS1/.test(PL) && /openLeftovers\(\)/.test(PL));
{ const s = base(); s.batches.push(batch('GS2', 'Sulfur 70%', 10000, 9950, ago(20))); s.packingLog.push(pack('P3', 'GS2', 'Sulfur 70%', 'Max Sulfur', '23214', 'L2', 9950, ago(9))); load(s);
  run("leftoverClose('GS1'); recForm.items=[]; recForm.loss='90'; recForm.lossReason='Packing loss'; saveReconcile(); doCloseBatch()");
  ok('review: after a close the list opens again for the next batch', /Finished batches with a little left/.test(els.modal.innerHTML) && /GS2/.test(els.modal.innerHTML) && !/GS1/.test(els.modal.innerHTML)); }

{ const s = base(); s.batches.push(batch('GS9', 'Sulfur 70%', 20000, 0, ago(1))); s.batches[0].lots[0].coa.approvedDate = ago(28); s.packingLog = [pack('P9', 'GS1', 'Sulfur 70%', 'Other', 'X', 'LX', 9910, ago(28))]; s.orders = [order('O1', 'P1', [line('L1', 'Max Sulfur', 'Sulfur 70%', 15000, 0)])]; load(s);
  ok('review 3: 20,000 Kg cleared yesterday covers the order: the old 90 Kg does not make it stuck', labels('Pack from base') === 1 && labels('Stuck at packing') === 0 && labels(L) === 1); }

/* 5. ages (D-449) */
const age = l => run("(function(){var x=actionItems().filter(function(x){return x.label===" + JSON.stringify(l) + "})[0]; return x?(actTiming(x)||{}).days:'none';})()");
{ const s = { orders: [order('O1', '23215', [line('L1', 'Max Sulfur', 'Sulfur 70%', 1000, 1000, { dispatched: 930, delivered: 930 })])], batches: [], packingLog: [pack('PM', 'GSX', 'Sulfur 70%', 'Max Sulfur', '23215', 'L1', 1000, ago(146), { shipKg: 930, movedFrom: { moveId: 'M', po: '21301', lid: 'x', lotId: 'y', at: ago(26) + 'T08:00:00.000Z' } })] };
  load(s, 'Supply Chain', 'Saad Jamal'); eq('Ready to ship: a moved lot waits from the day it was moved (26 d, not 146)', age('Ship'), 26); }
{ const s = { orders: [order('O1', '711', [line('L1', 'Basic', 'Basic', 100000, 18600, { rmStatus: 'partial', canMakeKg: 30000, rmReady: '', prRaised: ago(42) })])], batches: [batch('RB', 'Basic', 18600, 18600, ago(14), { kind: 'multi', status: 'closed', allocations: [{ po: '711', lid: 'L1', kg: 30000 }] })] };
  load(s); eq('Produce: a line made in a shared batch counts from its last output (14 d, not 42)', age('Open Production'), 14);
  eq('...and so does its escalation', run("acProduceStallDays(actionItems().filter(function(x){return x.label==='Open Production'})[0])"), 14); }
{ const b = batch('HG', 'Potassium Humate', 6000, 0, ago(15)); b.lots[0].coa = { status: 'failed', overall: 'UNFIT', analyst: { name: 'A', date: today + ' 12:52' }, reviewer: { name: '', date: '' } };
  load({ orders: [], batches: [b] }, 'Plant Manager', 'Fahim Asghar'); eq('An UNFIT lot waits from its result (0 d, not 15)', age('Review'), 0); }

/* 6. the same stock on 1 card (D-450) */
{ const sc = { requestedAt: ago(30) + 'T08:00:00.000Z', approvedAt: ago(29) + 'T08:00:00.000Z', reasonCode: 'customer_reduced' };
  const s = { orders: [order('O1', 'P1', [line('L1', 'NPK', 'NPK', 100, 50, { pack: 1, dispatched: 48, delivered: 48, shortClose: sc })])], packingLog: [pack('PK', 'B', 'NPK', 'NPK', 'P1', 'L1', 50, ago(30), { shipKg: 48 })] };
  load(s, 'Supply Chain', 'Saad Jamal'); ok('closed short, not answered: only the stock card', labels('Closed short, packed stock here') === 1 && labels('Ship') === 0);
  ok('review: Plant still shows that stock under Not yet delivered', run("plReadyNoTruck().filter(function(x){return x.po==='P1'&&x.kg===2}).length") === 1);
  run("state.orders[0].lines[0].shortClose.stock={choice:'ships',kg:2,at:new Date().toISOString(),by:'Saad Jamal'}");
  ok('said it will ship: only Ready to ship', labels('Closed short, packed stock here') === 0 && labels('Ship') === 1); }

/* 7. a PO with no number (D-451) */
{ load({}, 'COO', 'Tahir Abbas'); const n = "entryChannel='Distributor'; entryClient='LION'; entryFOC=false; entryPrintOn='no'; entryTerms='Advance'; entryErpSo='SO1'; entryLines=[{brand:'VL-Potash',qty:'1500',pack:'10',inv:'100',invPack:'1000',priceReason:'new price'}]; submitPO(); if(typeof openEntryRead==='function') entryReadOk();";
  w.document.getElementById('e_po').value = '  '; w.document.getElementById('e_recv').value = today; w.document.getElementById('e_prom').value = today;
  run(n); ok('no PO number: refused, no order saved', run('state.orders.length') === 0 && /PO number/.test(run("__t.join(' ')")));
  w.document.getElementById('e_po').value = 'LION-1'; run(n); ok('with a number the same form is saved', run("state.orders.length===1 && state.orders[0].po==='LION-1'")); }

/* 8. Guide, changelog, documentation */
ok('the changelog has 2026-12-22j', /ver:'2026-12-22j'/.test(html));
ok('the Guide tells the Production Manager what each button means', /New on 22 Dec \(2026-12-22j\)[\s\S]{0,900}Keep as stock/.test(html));
ok('the rules list says it', /Finished batches with a little left<\/h3>/.test(html));
ok('D-448 to D-451 are in the System documentation', ['D-448', 'D-449', 'D-450', 'D-451'].every(d => html.indexOf('"id":"' + d + '"') > -1));
} catch (e) { ok('test ran: ' + e.message + ' ' + String(e.stack).split('\n')[1], false); }
report('Leftovers, ages, 1 card for 1 stock, PO number (2026-12-22j)');

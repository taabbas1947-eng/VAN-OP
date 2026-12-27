/* BUILD 2026-12-22k (D-452 to D-454). Tahir, 22 Dec: 'we have to stop this data entry level manual errors' (option 2: read it back, and a
   second check of the risky orders) and 'send the closed-short card to Shoaib on day 3, with a third answer'; Lion Agro is PO-0138-1.
   The whole app is loaded (stub page) and the real screens, sheets and buttons are run as each person.
   Fails on the build before 22k. Run: node apps/o2s/tests/entrycheck1222k.test.js */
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
const old = () => ({ orders: [order('OLD', 'COBO-1', 'COBO', [line('OL', 'VL-Potash', 100, 100, { delivered: 100, dispatched: 100 }), line('OL2', 'VL-Potash', 100, 100, { pack: 20, delivered: 100, dispatched: 100 })])] });

/* 1. the real mistake: PO-0138, 1 L in place of 3 L */
load(old(), 'ismail'); type(); run('submitPO()');
eq('Submit saves nothing yet', run('state.orders.length'), 1);
ok('...it reads the order back in packs and litres', /500 packs of 1 L = 500 L<\/b> of VL-Potash/.test(sheet()) && /1,848\.57 per pack, which is PKR 1,848\.57 per L/.test(sheet()));
ok('...asks about the pack size, because the price per litre is 39.8% off', /39\.8% above the last one to another customer\. <b>Is the pack size right\?/.test(sheet()));
ok('...and says it gets a second check, and why', /gets a second check before Supply Chain sees it/.test(sheet()) && /First order of this customer/.test(sheet()));
await run('entryReadOk()');
ok('"It matches" saves it', run('state.orders.length') === 2 && O(0).po === 'PO-0138' && O(0).entryCheck.why.join() === 'First order of this customer.' && O(0).entryCheck.by === 'Muhammad Ismail');
ok('...Supply Chain has no job for it', jobs('Acknowledge').length === 0);
const j1 = jobs('Check new order'); ok('...the CFO has', j1.length === 1 && j1[0].role === 'CFO' && /PO-0138/.test(j1[0].what));
as('saad'); run("ackOrder(state.orders[0].id)"); ok('Supply Chain cannot acknowledge it before the check', !O(0).acknowledged && /CFO checks this order/.test(said()));
as('ismail'); run('openPoCheck(state.orders[0].id)'); ok('the person who entered it has no buttons on the check', !/poCheckOk|poCkForm\.back=true/.test(sheet())); await run('poCheckOk()'); ok('...and cannot pass it', !O(0).entryCheck.okAt);
as('yawar'); run('openPoCheck(state.orders[0].id)'); ok('the CFO reads the same plain words, the reason typed and the 2 buttons', /500 packs of 1 L = 500 L/.test(sheet()) && /Special Price/.test(sheet()) && /poCheckOk\(\)/.test(sheet()) && /Send back/.test(sheet()));
run("poCkForm.back=true; poCkForm.why='x'"); await run('poCheckBack()'); ok('sending back needs words', !run('poReturnOpen(state.orders[0])'));
run("poCkForm.why='The PO says 3 L packs, not 1 L'"); await run('poCheckBack()'); ok('sent back', run('poReturnOpen(state.orders[0])') === true);
const jb = jobs('PO sent back'); ok('...to Ismail', jb.length === 1 && jb[0].role === 'Finance Desk Officer' && jobs('Check new order').length === 0);

/* 2. the same order corrected, not a new one */
as('ismail'); const ID = O(0).id, LID = O(0).lines[0].id; run('openPoReturn(state.orders[0].id)'); ok('Ismail’s sheet has Correct the order', /openEntryFix\(/.test(sheet()));
run('poReturnFixed(state.orders[0].id,"")'); ok('"Nothing to correct" needs a reason', run('poReturnOpen(state.orders[0])') === true);
run('openEntryFix(state.orders[0].id)');
ok('the New order form opens filled in, and says what it is doing', run('state.screen') === 'entry' && run('entryLines[0].qty') == 500 && run('entryErpSo') === 'SAL-ORD-2026-00367' && /You are correcting PO-0138/.test(run('entryFixBanner()')));
type({ pack: 3, qty: 1500, inv: 616.19 }); run('submitPO()'); ok('its own number is not "already used"; it is read back again', /500 packs of 3 L = 1,500 L/.test(sheet()) && run('state.orders.length') === 2);
await run('entryReadOk()');
ok('the same order is corrected: no second order, same id, same line, same number', run('state.orders.length') === 2 && O(0).id === ID && O(0).lines[0].id === LID && O(0).po === 'PO-0138' && O(0).lines[0].pack === 3 && O(0).lines[0].ordered === 1500);
ok('...the first version is kept', O(0).entryVersions.length === 1 && O(0).entryVersions[0].was.lines[0].pack === 1);
ok('...and it goes back to the CFO, not to Supply Chain', jobs('Check new order').length === 1 && jobs('Acknowledge').length === 0 && jobs('PO sent back').length === 0);
as('yawar'); run('openPoCheck(state.orders[0].id)'); await run('poCheckOk()');
ok('checked: who and when; now Supply Chain acknowledges', O(0).entryCheck.okBy === 'Yawar Hussain' && jobs('Acknowledge').length === 1 && jobs('Check new order').length === 0);
as('saad'); run('ackOrder(state.orders[0].id)'); ok('...and can', O(0).acknowledged === true);
as('ismail'); run('openEntryFix(state.orders[0].id)'); ok('an acknowledged order cannot be reopened in the form', /not waiting to be corrected/.test(said()));

/* 3. what is and is not risky */
const risk = async f => { load(old(), 'ismail'); type(f); run('submitPO()'); const h = sheet(); await run('entryReadOk()'); return { h, o: O(0) }; };
{ const r = await risk({ client: 'COBO', po: 'N1', inv: 1321.9, why: '' }); ok('an ordinary order goes straight to Supply Chain', !r.o.entryCheck && jobs('Acknowledge').length === 1 && !/second check/.test(r.h)); }
{ const r = await risk({ client: 'COBO', po: 'N2', inv: 1600, why: 'New price' }); ok('21% off: a reason, no second check', !r.o.entryCheck); }
{ const r = await risk({ client: 'COBO', po: 'N3', inv: 1321.9, so: '0000000000' }); ok('an ERP SO of zeros is checked', /does not look like/.test(r.o.entryCheck.why[0])); }
{ const base1 = "var o={id:'z',client:'COBO',erpSo:'0000000000',lines:[{brand:'VL-Potash',pack:1}]};"; load(old(), 'ismail');
  ok('Cobo orders never get an ERP SO #: zeros there are not a risk, on any other channel they are', run('(function(){' + base1 + "o.channel='Cobo';return poRisk(o).length})()") === 0 && run('(function(){' + base1 + "o.channel='Dealer';return poRisk(o).length})()") === 1);
  run("entryChannel='Cobo'"); ok('...nor is it warned about as it is typed', !/does not look like/.test(run("erpSoWarnHTML('0000000000')"))); run("entryChannel='Dealer'"); ok('...elsewhere it is', /does not look like/.test(run("erpSoWarnHTML('0000000000')"))); }
{ const r = await risk({ client: 'COBO', po: 'N4', inv: 1321.9, pack: 3, qty: 1500 }); ok('a pack size never ordered before is checked', /a pack of 3 L was never ordered before \(so far: 1, 20\)/.test(r.o.entryCheck.why[0])); }
{ const r = await risk({ client: 'COBO', po: 'N5', inv: 1321.9, pack: 20, qty: 510 }); ok('25.5 packs: the read-back says it is not whole packs', /not a whole number of packs/.test(r.h)); }
{ const r = await risk({ client: 'COBO', po: 'N8', inv: 1321.9, pack: 0.5, qty: 100 }); ok('a half litre pack reads as 0.5 L, never 1 L', /200 packs of 0\.5 L = 100 L/.test(r.h)); }
{ load(old(), 'ismail'); type({ client: 'COBO', po: 'N6', inv: 1321.9 }); run('submitPO()'); run("entryLines[0].qty='700'; submitPO()"); ok('changed after the read-back opened: read back again, not saved', run('state.orders.length') === 1 && /700 packs/.test(sheet())); }
{ load(old(), 'yawar'); type({ po: 'N7' }); run('submitPO()'); await run('entryReadOk()'); const j = jobs('Check new order'); ok('entered by the CFO: the COO checks it', j.length === 1 && j[0].role === 'COO'); }

/* 4. the closed-short card: who, and when */
const cs = n => ({ orders: [order('O1', 'FRM-1', 'FARMER', [line('L1', 'V-Transfarm', 40, 40, { delivered: 10, dispatched: 10, shortClose: { requestedAt: ago(n + 1) + 'T08:00:00.000Z', approvedAt: ago(n) + 'T08:00:00.000Z', reasonCode: 'outside_o2s' } })])],
  batches: [{ id: 'B1', batchNo: 'VT1', kind: 'bulk', base: 'Zinc 21%', producedKg: 40, packedKg: 40, status: 'closed', lots: [] }],
  packingLog: [{ id: 'PK1', baseBatchId: 'B1', baseBatchNo: 'VT1', brandBatchNo: 'VT1', brand: 'V-Transfarm', po: 'FRM-1', lid: 'L1', kg: 40, shipKg: 10, insKg: 40, packs: 40, packSize: 1, date: ago(60) }] });
const C = 'Closed short, packed stock here', A = 'Approve stock not here';
const day = (n, since) => { load(cs(n), 'saad'); run('SC_ROUTE_SINCE=' + JSON.stringify(since || '2020-01-01')); return jobs(C)[0]; };
ok('day 2: Supply Chain only', day(2).also.length === 0 && !day(2).esc);
ok('day 3: the Warehouse too', day(3).also.join() === 'Warehouse' && !day(3).esc);
ok('day 7: the COO is told', day(7).esc && day(7).esc.to === 'COO');
ok('an old card starts its days on the day this went live', day(80, today).also.length === 0 && !day(80, today).esc);

/* 5. the bags are not here */
day(5); as('shoaib'); run("scStockOpen('O1','L1')"); ok('Shoaib sees all 3 answers', /scStockShips\(/.test(sheet()) && /nlRaiseOpen\(/.test(sheet()) && /scGoneAskOpen\(/.test(sheet()));
run("scGoneAskOpen('O1','L1')"); ok('the count sheet says what O2S has', /O2S says <b>30 bags of 1 Kg = 30 Kg<\/b>/.test(sheet()));
const ask = (n, why) => { run("scGoneAskOpen('O1','L1'); __t.length=0;"); w.__n1 = n; w.__w1 = why; run("scGoneForm.n={PK1:__n1}; scGoneForm.got=true; scGoneForm.why=__w1; scGoneAsk()"); return run('(state.orders[0].lines[0].shortClose.gone||[]).length'); };
ok('no count, more than O2S has, all of it there, or no words: refused', ask('', 'Sent in a private car') === 0 && ask('31', 'Sent in a private car') === 0 && ask('30', 'Sent in a private car') === 0 && ask('0', 'gone') === 0);
ok('0 counted, with where they went: asked', ask('0', 'Sent in a private car, ERP DN MAT-DN-2026-00763') === 1);
ok('...no Kg change yet', run('state.packingLog[0].kg') === 40 && run('state.orders[0].lines[0].packed') === 40);
ok('...the card waits, and it is not on Ready to ship either', jobs(C).length === 0 && jobs('Ship').length === 0);
const ja = jobs(A); ok('...the Plant Manager has it, never Shoaib', ja.length === 1 && ja[0].role === 'Plant Manager' && ja[0].not.join() === 'shoaib' && /30 Kg in the records is not at VAN/.test(ja[0].what));
run("scGoneDecideOpen('O1','L1')"); ok('the person who counted has no buttons', !/scGoneDecide\(true\)/.test(sheet())); await run('scGoneDecide(true)'); ok('...and cannot approve', run('state.packingLog[0].kg') === 40);
as('fahim'); run("scGoneDecideOpen('O1','L1'); scGoneForm.no=true; scGoneForm.why='They are in the second store'"); await run('scGoneDecide(false)');
ok('refused: back on the card, with why', jobs(A).length === 0 && jobs(C).length === 1 && /They are in the second store/.test(jobs(C)[0].what) && run('state.packingLog[0].kg') === 40);
as('shoaib'); ask('5', 'Sent in a private car, ERP DN MAT-DN-2026-00763');
as('fahim'); run("scGoneDecideOpen('O1','L1')"); ok('Fahim reads the count', /Counted <b>5 bags of 1 Kg = 5 Kg<\/b>/.test(sheet()) && /Missing <b>25 bags of 1 Kg = 25 Kg<\/b>/.test(sheet()));
run('state.packingLog[0].shipKg=12'); await run('scGoneDecide(true)'); ok('stock changed since the count: not applied', run('state.packingLog[0].kg') === 40 && /counted again/.test(said())); run('state.packingLog[0].shipKg=10');
await run('scGoneDecide(true)');
ok('approved: 25 Kg leave the run and the line', run('state.packingLog[0].kg') === 15 && run('state.packingLog[0].insKg') === 15 && run('state.packingLog[0].packs') === 15 && run('state.orders[0].lines[0].packed') === 15);
ok('...what the truck took, and the batch, do not change', run('state.packingLog[0].shipKg') === 10 && run('state.batches[0].packedKg') === 40);
ok('...it is written on the run and in the corrections', run('state.packingLog[0].notHere[0].kg') === 25 && run('state.packingLog[0].notHere[0].countedBy') === 'Muhammad Shoaib' && run('state.corrections.length') === 1);
ok('...the 5 Kg that are there still need an answer', jobs(C).length === 1 && /5 Kg packed is still at VAN/.test(jobs(C)[0].what));
as('shoaib'); ask('0', 'Given as a sample to the farm'); as('tahir'); run("scGoneDecideOpen('O1','L1')"); await run('scGoneDecide(true)');
ok('the rest too: the line is finished', jobs(C).length === 0 && jobs(A).length === 0 && run('lineBucket(state.orders[0],state.orders[0].lines[0])') === 'Closed short');

/* 5a. 24b (D-471): after It will ship the other answers were gone for 30 days (Saad Jamal, PO 6595010522) */
{ const SH = () => { day(5); as('saad'); run("scStockShips('O1','L1')"); __at(-2); as('saad'); }, __at = h => run('state.orders[0].lines[0].shortClose.stock.at=new Date(Date.now()+' + h + '*36e5).toISOString()'), note = () => run('scStockNoteHTML(state.orders[0],state.orders[0].lines[0])');
  day(5); as('saad'); run("openOrderSheet('O1')"); ok('24b: the order sheet says why the line is still open, with the button', /Closed short<\/b> on/.test(sheet()) && /30 Kg packed is still at VAN/.test(sheet()) && /scStockOpen\('O1','L1'\)/.test(sheet()) && /<b>Next:<\/b> Ship the packed stock, or say what happens to it/.test(sheet()));
  SH(); ok('...after It will ship: no card on Today, the button is still there, and who said it', jobs(C).length === 0 && /Saad Jamal said on .* that 30 Kg will ship/.test(note()) && /What happens to the packed stock\?/.test(note()));
  run("scStockOpen('O1','L1')"); ok('...the card has the other 2 answers, not It will ship again', /Last answer:/.test(sheet()) && !/scStockShips\(/.test(sheet()) && /nlRaiseOpen\(/.test(sheet()) && /scGoneAskOpen\(/.test(sheet()));
  const at0 = run('state.orders[0].lines[0].shortClose.stock.at'); run("scStockShips('O1','L1')"); ok('...and the 30 days cannot be started again', run('state.orders[0].lines[0].shortClose.stock.at') === at0 && /will ship already/.test(said()));
  ok('...asked: 1 count', ask('0', 'Went with an earlier truck') === 1); run("scStockOpen('O1','L1')"); ok('...while the count waits no answer can be given', !/scStockShips\(|scGoneAskOpen\(|nlRaiseOpen\(/.test(sheet()) && /counted the bags/.test(sheet()) && /it waits for the Plant Manager/.test(note()));
  run("__t.length=0; scStockShips('O1','L1')"); ok('...nor by the button of an old screen', run('state.orders[0].lines[0].shortClose.stock.at') === at0 && /already waiting/.test(said()));
  as('fahim'); run("scGoneDecideOpen('O1','L1'); scGoneForm.no=true; scGoneForm.why='They are in the second store'"); await run('scGoneDecide(false)');
  ok('...refused: back on Today with the reason, on the order sheet too, and It will ship is not said any more', jobs(C).length === 1 && jobs(C)[0].also.length === 0 && /second store/.test(jobs(C)[0].what) && !/it would ship/.test(jobs(C)[0].what) && !/will ship\./.test(note()) && /Fahim Asghar refused the count of Saad Jamal: .They are in the second store/.test(note()));
  as('saad'); run("scStockOpen('O1','L1')"); ok('...all 3 answers again', /scStockShips\(/.test(sheet())); run("scStockShips('O1','L1')"); ok('...It will ship can be said again', jobs(C).length === 0 && /Saad Jamal said on/.test(note()));
  SH(); as('shoaib'); ask('0', 'Went with an earlier truck'); run('var __g=state.orders[0].lines[0].shortClose.gone[0]; state.orders[0].lines[0].shortClose.stock.at="2099-01-01T00:00:00.000Z"'); run("openOrderSheet('O1')"); ok('...Next names who decides the count', /Approve or refuse the count of the bags/.test(sheet()));
  run("nlRaiseOpen('O1','L1'); __t.length=0; nlForm.pick={PK1:true}; nlForm.words='Mr Khalid said on a call they will not lift it'; nlRaise()"); ok('...no Not lifted case while the count waits', run('(state.nlCases||[]).length') === 0 && /count of these bags waits/.test(said()));
  as('fahim'); run("scGoneDecideOpen('O1','L1'); scGoneForm.no=true; scGoneForm.why='They are in the second store'"); await run('scGoneDecide(false)');
  ok('2 people at once, or a wrong clock: a count the answer did not know of still counts, and Shoaib reads the refusal at once', jobs(C).length === 1 && jobs(C)[0].also.join() === 'Warehouse');
  as('saad'); run('__g.at="2099-02-01T00:00:00.000Z"'); run("scStockShips('O1','L1')"); ok('...and It will ship after it holds, whatever the clock said', jobs(C).length === 0);
  run('delete state.orders[0].lines[0].shortClose.stock.counts'); ok('...an answer from before 24b goes by the times', jobs(C).length === 1);
  run("mayRole=(function(m){ return function(r,c){ return (r==='Production Manager'&&c==='po.shortclose_request')||m(r,c); }; })(mayRole); state.role='Production Manager'; state.currentUser={name:'Abdul Majid',username:'majid',role:'Production Manager'}"); ok('the Production Manager reads it, without the button', /still at VAN/.test(note()) && !/<button/.test(note()));
  SH(); ask('0', 'Went with an earlier truck'); as('fahim'); run("scGoneDecideOpen('O1','L1')"); await run('scGoneDecide(true)'); ok('...approved: the line is closed short, no note, no button', run('lineBucket(state.orders[0],state.orders[0].lines[0])') === 'Closed short' && note() === '');
  day(5); as('ismail'); ok('Finance reads why, without the button', /still at VAN/.test(note()) && !/<button/.test(note()));
  const dr = () => JSON.parse(run("JSON.stringify(nlDoors('line','L1','O1').doors.filter(function(d){return d.k==='closedstock'}))")); ok('Fix this: Finance can ask Supply Chain', dr().length === 1 && dr()[0].right === false && dr()[0].toRole === 'Supply Chain'); as('saad'); ok('...Supply Chain opens the card', dr()[0].right === true && /scStockOpen/.test(dr()[0].run));
  run('state.packingLog[0].shipKg=40'); ok('all of it on a truck: no button, no door, and an old button says so', note() === '' && dr().length === 0 && (run("__t.length=0; scStockOpen('O1','L1')"), /Nothing packed/.test(said())));
  run('state.packingLog[0].shipKg=10; delete state.orders[0].lines[0].shortClose'); ok('a line that is not closed short has neither', note() === '' && dr().length === 0);
  ok('the Guide says it', /The answer can be changed \(24 Dec 2026\)/.test(html) && /New on 24 Dec: a PO is closed short but still open\?/.test(html)); }

/* 5b. the 2 independent reviews of 22 Dec */
{ load({ orders: [order('O1', '6595010522', 'SYNGENTA', [line('L1', 'Enrich', 1000, 224, { pack: 8, delivered: 0, shortClose: { requestedAt: ago(9) + 'T08:00:00.000Z', approvedAt: ago(9) + 'T08:00:00.000Z', reasonCode: 'outside_o2s' } })])],
    packingLog: [{ id: 'PA', brandBatchNo: 'E1', brand: 'Enrich', po: '6595010522', lid: 'L1', kg: 160, shipKg: 0, insKg: 160, date: ago(30) }, { id: 'PB', brandBatchNo: 'E2', brand: 'Enrich', po: '6595010522', lid: 'L1', kg: 64, shipKg: 0, insKg: 64, date: ago(30) }] }, 'shoaib');
  run("scGoneAskOpen('O1','L1')"); ok('8 Kg bags: the sheet asks for bags and shows them', /20 bags of 8 Kg = 160 Kg/.test(sheet()) && /Bags of 8 Kg you counted/.test(sheet()));
  run("scGoneForm.n={PA:'20',PB:'8'}; scGoneForm.got=true; scGoneForm.why='All of them are here'; scGoneAsk()"); ok('...20 and 8 bags is all of it: nothing is taken off', !run('state.orders[0].lines[0].shortClose.gone') && /All of it is here/.test(said()));
  run("scGoneForm.n={PA:'20',PB:'0'}; scGoneForm.got=null; scGoneAsk()"); ok('...who has the missing bags must be said', !run('state.orders[0].lines[0].shortClose.gone') && /who has the missing bags/.test(said()));
  const gap0 = run('shortCloseGap(state.orders[0].lines[0])'); run("scGoneForm.got=true; scGoneForm.why='Private car, ERP DN 763'; scGoneAsk()"); as('fahim'); run("scGoneDecideOpen('O1','L1')"); await run('scGoneDecide(true)');
  ok('...bags the customer has count as supplied: the shortfall does not grow', run('state.packingLog[1].kg') === 0 && gap0 === 776 && run('shortCloseGap(state.orders[0].lines[0])') === 776);
  as('shoaib'); run("scGoneAskOpen('O1','L1'); scGoneForm.n={PA:'10'}; scGoneForm.got=false; scGoneForm.why='Cannot be found in the store'; scGoneAsk()"); as('tahir'); run("scGoneDecideOpen('O1','L1')"); await run('scGoneDecide(true)');
  ok('...bags that cannot be found count as short', run('shortCloseGap(state.orders[0].lines[0])') === 856); }
{ day(5); as('shoaib'); ask('0', 'Sent in a private car'); as('tahir'); run("reopenShortClose('O1','L1','The customer wants it')"); ok('the COO reopens the line: the count ends, and nobody can approve it', jobs(A).length === 0 && run('state.orders[0].lines[0].shortClose.gone[0].status') === 'dropped'); }
{ const s = cs(5); s.orders.push(JSON.parse(JSON.stringify(s.orders[0]))); s.orders[1].id = 'O2'; s.orders[1].po = 'FRM-2'; s.orders[1].lines[0].id = 'L2'; s.packingLog.push(Object.assign({}, s.packingLog[0], { id: 'PK2', po: 'FRM-2', lid: 'L2' })); load(s, 'saad');
  ok('2 cards have 2 keys, so opening or putting off one leaves the other', run("(function(){var k=actionItems().filter(function(x){return x.label==='Closed short, packed stock here'}).map(acKey);return k.length===2&&k[0]!==k[1]})()")); }
{ load(old(), 'ismail'); type(); run('submitPO()'); await run('entryReadOk()');
  ok('an unchecked order: not on the Pack sheet', run("poLinesForBrand('VL-Potash').length") === 0);
  ok('...and no raw material check or packing is taken for it', /CFO for a check/.test(run("shortCloseRefusal(state.orders[0],state.orders[0].lines[0],'An RM check')")) && /CFO for a check/.test(run("latePackRefusal(state.orders[0],state.orders[0].lines[0],evToday())")));
  ok('...Orders says who has it', run('_trkRisk(state.orders[0])[0]') === 'With the CFO');
  run("state.orders[0].received='" + ago(6) + "'"); as('yawar'); run('openPoCheck(state.orders[0].id)'); await run('poCheckOk()'); as('saad'); ok('passed today: Supply Chain’s wait starts today, not 6 days ago', jobs('Acknowledge')[0].d === 0); }
const back = async () => { load(old(), 'ismail'); type(); run('submitPO()'); await run('entryReadOk()'); as('yawar'); run("openPoCheck(state.orders[0].id); poCkForm.why='3 L, not 1 L'"); await run('poCheckBack()'); as('ismail'); run('openEntryFix(state.orders[0].id)'); };
{ await back(); type({ client: 'OTHER', po: 'UDP-77' }); run('submitPO()'); ok('another customer typed over a correction: the read-back says whose order it changes', /This changes PO-0138 of LION/.test(sheet()) && /The customer changes/.test(sheet()));
  run("state.screen='today'; __oldRender(); "); ok('leaving the screen ends the correction', run('entryFixOid') === '' && run('entryLines[0].brand') === '');
  type({ client: 'OTHER', po: 'UDP-77', so: 'SAL-ORD-2026-00999' }); run('submitPO()'); await run('entryReadOk()'); ok('...so the next order is a new one, and Lion’s is untouched', run('state.orders.length') === 3 && run("state.orders.filter(function(o){return o.po==='PO-0138'}).length") === 1); }
{ await back(); type({ pack: 3, qty: 1500, inv: 616.19 }); run('submitPO()'); run('state.orders[0].ackReturn.fixedAt=new Date().toISOString(); state.orders[0].entryCheck.okAt=new Date().toISOString(); state.orders[0].acknowledged=true'); await run('entryReadOk()');
  ok('acknowledged by others while the form was open: not rewritten', O(0).lines[0].pack === 1 && O(0).lines[0].ordered === 500 && /already dealt with/.test(said())); }
{ await back(); run("state.packingLog.push({id:'PX',po:'PO-0138',lid:state.orders[0].lines[0].id,kg:120})"); run('entryFixOid=""; openEntryFix(state.orders[0].id)'); ok('something packed for it: it cannot be corrected in the form', run('entryFixOid') === '' && /already made or packed/.test(said())); run('openPoReturn(state.orders[0].id)'); ok('...and the sheet has no button for it', !/openEntryFix\(/.test(sheet())); }
{ await back(); type({ pack: 3, qty: 1500, inv: 616.19 }); run('submitPO()'); await run('entryReadOk()'); as('yawar'); run('openPoCheck(state.orders[0].id)'); ok('the CFO sees what changed', /was 500 packs of 1 L at PKR 1,848\.57 per pack, printed no price, .*now 500 packs of 3 L/.test(sheet())); }
{ await back(); type(); run("entryPrintOn='yes'; entryLines[0].printPrice='6100'"); $('e_kam').value = 'Muhammad Mamoon'; run('submitPO()'); await run('entryReadOk()'); as('yawar'); run('openPoCheck(state.orders[0].id)');
  ok('review 2: a corrected printed price and KAM show as changed', /printed no price, .*now 500 packs.*printed PKR 6,100/.test(sheet()) && /KAM: was Tahir Abbas, now Muhammad Mamoon/.test(sheet())); }
{ await back(); type(); run('submitPO()'); await run('entryReadOk()'); as('yawar'); run('openPoCheck(state.orders[0].id)'); ok('...and nothing changed says so', /Nothing was changed\./.test(sheet())); }
{ await back(); as('tahir'); run("dfOn=function(){return true}; dfMay=function(){return true}; dfReasonOk=function(){return true}; dfForm={kind:'po',oid:state.orders[0].id,lid:state.orders[0].lines[0].id,qty:'100',date:evToday()}; dfSubmitProduction()"); ok('review 2: no production can be added to an order that was sent back', run('state.orders[0].lines[0].produced') === 0 && /sent back to Muhammad Ismail/.test(said()));
  run('__t.length=0; openRun(state.orders[0].id,state.orders[0].lines[0].id)'); ok('...and its run sheet says why', /sent back to Muhammad Ismail/.test(said())); }
{ day(5); as('shoaib'); run("scGoneAskOpen('O1','L1'); scGoneForm.got=true; renderScGoneAsk()"); const h1 = sheet(); run('scGoneForm.got=false; renderScGoneAsk()'); ok('review 2: the answer tapped is marked', (h1.match(/qs-btn pri" aria-pressed="true"[^>]*>This customer/g) || []).length === 1 && /qs-btn pri" aria-pressed="true"[^>]*>Someone else/.test(sheet()) && (sheet().match(/aria-pressed="true"/g) || []).length === 1); }
{ load(old(), 'ismail'); type({ client: 'COBO', po: 'N9', inv: 1321.9 }); run("linesNormallyPrint=function(){return true}; __asked=0; confirm=function(){ __asked++; return true; }; submitPO()"); const a0 = run('__asked'); await run('entryReadOk()'); ok('the question about no printed price is asked once', a0 === 0 && run('__asked') === 1); }
{ load(old(), 'ismail'); run("entryChannel='Distributor'; entryClient='LION'; entryLines=[{brand:'VL-Potash',qty:'500',pack:'3',inv:'616',invPack:'1848'}]"); type({ po: '' }); els.e_submit = { classList: { toggle() {} }, disabled: false }; $('e_missing').innerHTML = ''; run('validate()');
  ok('the old fault: with no PO number the form says what is missing and Submit is off', els.e_submit.disabled === true && /Client PO #/.test($('e_missing').innerHTML)); }

/* review 3 */
{ await back(); type({ pack: 3, qty: 1500, inv: 616.19 }); run('submitPO()'); run('__su=srvUpToDate; srvUpToDate=async function(f,strict){ return strict?null:true; }'); await run('entryReadOk()'); run('srvUpToDate=__su');
  ok('review 3: the server cannot be asked: a correction is not saved, and the form stays', O(0).lines[0].pack === 1 && run('entryFixOid') !== '' && run('entryLines[0].pack') === '3' && /could not reach the server/.test(said())); }
{ await back(); run("state.orders[0].lines[0].shortClose={requestedAt:'2026-12-20T00:00:00Z',approvedAt:'2026-12-20T00:00:00Z',reasonCode:'commercial'}; state.orders[0].closed={at:'x'}"); ok('review 3: a sent-back order the COO closes asks nobody for anything', jobs('PO sent back').length === 0 && jobs('Check new order').length === 0); }
{ day(5); as('shoaib'); ask('0', 'Sent in a private car'); as('fahim'); run("scGoneDecideOpen('O1','L1')"); await run('scGoneDecide(true)'); const g1 = run('shortCloseGap(state.orders[0].lines[0])');
  run("(function(){var l=state.orders[0].lines[0]; l.shortCloseHistory=[l.shortClose]; l.shortClose={requestedAt:new Date().toISOString(),approvedAt:new Date().toISOString(),reasonCode:'outside_o2s'};})()"); ok('review 3: closed again later, the bags the customer has still count as supplied', g1 === 0 && run('shortCloseGap(state.orders[0].lines[0])') === 0); }

/* 6. Lion Agro */
{ const s = { orders: [{ id: 'O112_8366-nj1h', po: '', client: 'LION', lines: [{ id: 'O112_8366-nj1hL0', brand: 'VL-Potash' }] }, { id: 'X', po: '', client: 'Y', lines: [] }], batches: [{ id: 'b', po: '', lineId: 'O112_8366-nj1hL0' }, { id: 'c', po: '' }], packingLog: [{ id: 'p', po: '', lid: 'O112_8366-nj1hL0' }, { id: 'q', po: '' }] };
  w.__s = s; run('fixLionAgroPoV1(__s)'); ok('only that order, and what was made for it, takes PO-0138-1', s.orders[0].po === 'PO-0138-1' && s.orders[1].po === '' && s.batches[0].po === 'PO-0138-1' && s.batches[1].po === '' && s.packingLog[0].po === 'PO-0138-1' && s.packingLog[1].po === '' && s.audit.length === 1);
  s.orders[0].po = 'OTHER'; run('fixLionAgroPoV1(__s)'); ok('...once, and never over another number', s.orders[0].po === 'OTHER'); ok('...and it runs when O2S starts', /fixLionAgroPoV1\(s\);/.test(H.grab('ensureState'))); }

/* 7. alerts, Guide, documentation */
{ const nr = require('fs').readFileSync(require('path').join(__dirname, '..', 'notify-routes.js'), 'utf8'); ok('phones hear of the 2 new jobs', /'Check new order': \['CFO', 'COO'\]/.test(nr) && /'Approve stock not here': \['Plant Manager'\]/.test(nr)); }
ok('the Guide has both rules', /New order: read it back, then a second check<\/h3>/.test(html) && /Closed short, packed stock still at VAN<\/h3>/.test(html));
ok('changelog, and D-452 to D-454 in the documentation', /ver:'2026-12-22k'/.test(html) && ['D-452', 'D-453', 'D-454'].every(d => html.indexOf('"id":"' + d + '"') > -1));
} catch (e) { ok('test ran: ' + e.message + ' ' + String(e.stack).split('\n')[1], false); }
report('Read back, second check, closed-short stock (2026-12-22k)'); })();

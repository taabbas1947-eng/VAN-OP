/* BUILD 2026-12-22m (D-456, D-457). Tahir, 22 Dec: option 3. DC 5357 (8,160 Kg of Tervalis) went on RUD2682401 at the old price with the SO # of
   PO 710, and belongs to PO 710 at the new price. The 6th DC fix puts it there; a truck cannot be saved with another PO's SO #.
   The whole app is loaded and the real sheets and buttons run, on the figures of the live case.
   Fails on the build before 22m. Run: node apps/o2s/tests/wrongpo1222m.test.js */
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
const w = app(), run = x => vm.runInContext(x, w), sheet = () => els.modal.innerHTML;
const U = { saad: ['Supply Chain', 'Saad Jamal'], fahim: ['Plant Manager', 'Fahim Asghar'], shoaib: ['Warehouse', 'Muhammad Shoaib'], tahir: ['COO', 'Tahir Abbas'] };
run('mayRole=function(r,c){ var m={"Supply Chain":["dc.fix_request","shipment.plan"],Warehouse:["dc.fix_request","shipment.plan"],"Plant Manager":["dc.fix_approve"]}; return (m[r]||[]).indexOf(c)>-1; }');
run('srvUpToDate=async function(){return true}; mayMoney=function(){ return MONEY_ROLES.indexOf(state.role)>-1; }');
const as = u => { w.__r = U[u][0]; w.__u = U[u][1]; w.__n = u; run('state.role=__r; state.currentUser={name:__u,username:__n,role:__r}; __t.length=0; _plMemo=null;'); };
const line = x => Object.assign({ id: 'L', brand: 'Tervalis', base: 'Potassium Humate', pack: 40, rmCheck: '2026-08-30', rmStatus: 'full', prodStart: '2026-09-10', qcPass: '', prodComplete: '' }, x);
const ord = (id, po, l, x) => Object.assign({ id, po, client: 'RUDOLF', acknowledged: true, promised: '2099-01-01', lines: [l] }, x || {});
const lot = (id, po, lid, kg, x) => Object.assign({ id, po, lid, brand: 'Tervalis', baseBatchNo: 'HG-' + id, brandBatchNo: 'RK-' + id, kg, packs: kg / 40, packKg: 40, insKg: kg, shipKg: kg, date: '2026-12-18' }, x || {});
const trk = (id, po, lid, kg, lots, x) => Object.assign({ id, dispId: 'D' + id, dc: '53' + id, po, lid, brand: 'Tervalis', client: 'RUDOLF', kg, batches: lots.map(y => ({ lotId: y[0], batch: 'HG-' + y[0], brand: 'RK-' + y[0], kg: y[1] })), stage: 'delivered', gatePass: 'GP-' + id, dispCounted: true, dcStatus: 'approved', dispatch: '2026-12-18', delivered: '2026-12-18', so: '' }, x || {});
const ins = (id, po, lid, bs) => ({ id, po, lid, brand: 'Tervalis', pass: true, date: '2026-12-18', kg: bs.reduce((a, b) => a + b[1], 0), batches: bs.map(b => ({ lotId: b[0], batch: 'HG-' + b[0], kg: b[1] })) });
const base = () => ({
  orders: [ord('O1', 'RUD2682401', line({ id: 'A1', ordered: 50000, produced: 28160, packed: 28160, dispatched: 28145, delivered: 28145, dispatchDate: '2026-09-22', deliveredDate: '2026-12-18', invoicePrice: 100 }), { received: '2026-08-29' }),
    ord('O2', '710', line({ id: 'B1', ordered: 80000, produced: 20010, packed: 20010, dispatched: 20000, delivered: 20000, dispatchDate: '2026-11-20', deliveredDate: '2026-12-01', invoicePrice: 120 }), { received: '2026-11-10', erpSo: 'SAL-ORD-2026-00343' })],
  packingLog: [lot('P1', 'RUD2682401', 'A1', 20000, { shipKg: 19985, date: '2026-09-10' }), lot('P2', 'RUD2682401', 'A1', 8160), lot('Q1', '710', 'B1', 20010, { shipKg: 20000, date: '2026-11-20' })],
  shipments: [trk('57', 'RUD2682401', 'A1', 8160, [['P2', 8160]], { so: 'SAL-ORD-2026-00343' }), trk('10', 'RUD2682401', 'A1', 19985, [['P1', 19985]], { dispatch: '2026-09-22', delivered: '2026-09-23', so: 'SAL-ORD-2026-00152' }), trk('20', '710', 'B1', 20000, [['Q1', 20000]], { dispatch: '2026-11-20', delivered: '2026-12-01', so: 'SAL-ORD-2026-00343' })],
  inspections: [ins('I1', 'RUD2682401', 'A1', [['P1', 20000]]), ins('I2', 'RUD2682401', 'A1', [['P2', 8160]]), ins('I3', '710', 'B1', [['Q1', 20010]])] });
const load = (s, u) => { w.__st = JSON.parse(JSON.stringify(s)); run("var __k=state; state=Object.assign({},__k,{orders:[],batches:[],packingLog:[],shipments:[],inspections:[],productionLog:[],shiftEntries:[],prs:[],poMoves:[],nlCases:[],audit:[],corrections:[],actionLog:[],dcFixes:[],fixNotices:[],invoiceTicks:[],shipSerial:0},__st);"); as(u); };
const text = () => sheet().replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/ +/g, ' ');
const fig = i => { const l = run('state.orders[' + i + '].lines[0]'); return [l.packed, l.produced, l.dispatched, l.delivered].join('/'); };
const row = id => run('state.shipments').find(x => x.id === id), pk = id => run('state.packingLog').find(x => x.id === id);
const ask = (rowId, to) => { run("openDcFix('D" + rowId + "')"); run("dcfSet('kind','wrongpo',true)"); run("dcfSet('part','" + rowId + "',true)"); run("dcfSet('toKey','" + (to || '710|B1') + "',true)"); run("dcfSet('reason','Wrong PO picked on the truck')"); };
const why = (s, q) => { load(s, 'saad'); w.__q = Object.assign({ id: 'DCFX', kind: 'wrongpo', dispId: 'D57', dc: '5357', rowId: '57', fromPo: 'RUD2682401', toPo: '710', toLid: 'B1', kg: 8160, reason: 'x', reasonCode: 'wrongrec' }, q || {}); return run('dcfProblems(state,__q)').join(' | '); };
const mod = f => { const s = base(); f(s); return s; };

(async () => {
/* 1. the live case, through Saad and Fahim */
load(base(), 'saad'); run("openDcFix('D57')");
ok('the sheet offers Supplied on the wrong PO', /dcfSet\('kind','wrongpo',true\)">Supplied on the wrong PO</.test(sheet()));
run("dcfSet('kind','wrongpo',true)"); ok('...which product: the part of the DC, all its Kg/L', /<option value="57">RUD2682401 · Tervalis · 8,160 Kg\/L · SO # SAL-ORD-2026-00343<\/option>/.test(sheet()));
run("dcfSet('part','57',true)"); ok('...the PO it belongs to: 710, with its figures', /<option value="710\|B1">710 · the SO # on this DC · received 2026-11-10 · ordered 80,000, on trucks 20,000<\/option>/.test(sheet()));
ok('...the Kg/L are filled in and cannot be typed', /<input type="number" disabled value="8160">/.test(sheet()));
ok('...it cannot be sent without a PO', /Pick the PO it belongs to\./.test(sheet()));
run("dcfSet('toKey','710|B1',true)"); run("dcfSet('reason','Wrong PO picked on the truck')"); run('renderDcFix()');
ok('Saad sees every figure before and after, and no price', /What the Plant Manager will approve/.test(sheet()) && /28,160 · 28,145 · 28,145 20,000 · 19,985 · 19,985/.test(text()) && /20,010 · 20,000 · 20,000 28,170 · 28,160 · 28,160/.test(text()) && !/Rs \d/.test(text()));
run('submitDcFix()'); const q = run('state.dcFixes[0]');
ok('the ask is saved for the Plant Manager; nothing has moved yet', q && q.status === 'asked' && q.fromPo === 'RUD2682401' && q.toPo === '710' && row('57').po === 'RUD2682401' && fig(0) === '28160/28160/28145/28145');
await run("approveDcFix('" + (q && q.id) + "')"); ok('Saad cannot approve it', q && q.status === 'asked');
as('fahim'); run("openDcfReview('" + (q && q.id) + "')");
ok('Fahim sees both prices and which one Finance uses', /Price a Kg\/L: RUD2682401 Rs 100, 710 Rs 120\. Finance invoices at the price of 710\./.test(text()));
const kg0 = run('state.packingLog.reduce(function(a,p){return a+p.kg},0)');
await run("approveDcFix('" + (q && q.id) + "')");
ok('approved: the DC part is on 710, same DC number, revised', q && q.status === 'done' && row('57').po === '710' && row('57').lid === 'B1' && row('57').dc === '5357' && row('57').dcRevised === 1 && row('57').so === 'SAL-ORD-2026-00343');
ok('...RUD2682401: 20,000 packed, 19,985 delivered', fig(0) === '20000/20000/19985/19985');
ok('...710: 28,170 packed, 28,160 delivered', fig(1) === '28170/28170/28160/28160');
ok('...its dates come from the trucks each PO really has', run('state.orders[0].lines[0].deliveredDate') === '2026-09-23' && run('state.orders[1].lines[0].deliveredDate') === '2026-12-18' && run('state.orders[1].lines[0].dispatchDate') === '2026-11-20');
ok('...the packing run and the QA record went with it, not doubled', pk('P2').po === '710' && pk('P2').lid === 'B1' && run('state.packingLog.length') === 3 && kg0 === run('state.packingLog.reduce(function(a,p){return a+p.kg},0)') && run('state.inspections.map(function(i){return i.id+":"+i.po}).join()') === 'I1:RUD2682401,I2:710,I3:710');
ok('...each record says where it was', row('57').poWas[0].po === 'RUD2682401' && pk('P2').poWas[0].po === 'RUD2682401' && /not RUD2682401/.test(pk('P2').fixNote));
ok('...To invoice names 710 for that DC', run("invLines('D57')").map(x => x.po).join() === '710');
{ const c = run('state.corrections[0]'), n = run('state.fixNotices[0]'); ok('...the change is on record with who asked and who approved, and to be read and signed', c.op === 'FIX DC' && /Asked by Saad Jamal/.test(c.reason) && /Approved by Fahim/.test(c.reason) && n.fix === q.id && n.roles.indexOf('Warehouse') > -1);
  ok('...no price in the record or the notice', !/Rs \d|\b120\b/.test(JSON.stringify([c, n]))); }
{ const card = (r, n, u) => { w.__r = r; w.__n = n; w.__u = u; run('state.role=__r; state.currentUser={name:__n,username:__u,role:__r}'); return run('dcfNoticeCard()').replace(/<[^>]+>/g, ' ').replace(/ +/g, ' '); };
  const DO = 'What you do: invoice 8,160 Kg of Tervalis on DC 5357 on PO 710, at the price of PO 710. If it is already invoiced on PO RUD2682401 in the ERP, correct that invoice.';
  ok('22n: Finance and the Finance Desk Officer get the card, with what to do', card('Finance', 'Muhammad Ismail', 'ismaeel').includes(DO) && card('Finance Desk Officer', 'Abdul Basit', 'basit').includes(DO));
  card('Finance', 'Muhammad Ismail', 'ismaeel'); run("dcfSignTyped[state.fixNotices[0].id]='Muhammad Ismail'; dcfNoticeSign(state.fixNotices[0].id)");
  ok('...signed once, it is gone for that person and stays for the other', card('Finance', 'Muhammad Ismail', 'ismaeel') === '' && card('Finance Desk Officer', 'Muhammad Ismail', 'ismaeel') === '' && card('Finance Desk Officer', 'Abdul Basit', 'basit').includes(DO));
  ok('...the warehouse gets the card without that line; the CFO and the COO get none', /Must read and sign/.test(card('Warehouse', 'Muhammad Shoaib', 'shoaib')) && !/What you do/.test(card('Warehouse', 'Muhammad Shoaib', 'shoaib')) && card('CFO', 'Yawar', 'yawar') === '' && card('COO', 'Tahir', 'tahir') === '');
  ok('...the other 5 fixes still do not go to Finance', ['batch', 'repack', 'missing', 'less', 'po'].every(k => run("dcfNoticeRoles('" + k + "')").indexOf('Finance') < 0)); as('fahim'); }
ok('...the DC waits to be printed again', q.reprint && q.reprint.status === 'open');
ok('...nothing is left to ship or inspect on either PO', run('state.orders.map(function(o){return readyLinesFor(o).length}).join()') === '0,0' && run('lineToInspectTotal(state.orders[1],state.orders[1].lines[0])') === 0);

ok('...both order histories name the move', [0, 1].every(i => run('lineHistory(state.orders[' + i + '],state.orders[' + i + '].lines[0]).map(function(e){return e.txt}).join("|")').includes('from RUD2682401 to 710')));
ok('...the changed dates are in the record', JSON.stringify(run('state.corrections[0].changes')).includes('RUD2682401 dates') );
run("dcfReprintOpen('" + (q && q.id) + "')"); ok('...the print sheet tells what the customer holds', /their DC shows PO RUD2682401, the right PO is 710/.test(text()));
run("state.orders[0].lines[0].shortClose={requestedAt:'2026-12-20T00:00:00Z',requestedBy:'Saad Jamal',reasonCode:'customer_cancelled'}"); as('saad'); ask('57', 'RUD2682401|A1'); run('submitDcFix()');
ok('...a wrong fix can be put back, although a close waits on the first PO', run('state.dcFixes.length') === 2 && run('state.dcFixes[0].toPo') === 'RUD2682401');
as('fahim'); run("openShortCloseReview('O1','A1')"); ok('...and the close sheet says to decide that fix first', /A fix to DC 5357 \(Supplied on the wrong PO\) is waiting/.test(text()));
await run('approveDcFix(state.dcFixes[0].id)'); ok('...back as it was', fig(0) === '28160/28160/28145/28145' && fig(1) === '20010/20010/20000/20000' && row('57').po === 'RUD2682401');
{ run("state.role='Finance Desk Officer'; state.currentUser={name:'Abdul Basit',username:'basit',role:state.role}"); const t = run('dcfNoticeCard()').replace(/<[^>]+>/g, ' ').replace(/ +/g, ' ');
  ok('22n: put back: the new card says RUD2682401, the old one says it was changed again', /What you do: invoice 8,160 Kg of Tervalis on DC 5357 on PO RUD2682401/.test(t) && /Changed again: this product of DC 5357 is now on PO RUD2682401\. Follow the later card/.test(t) && !/invoice 8,160 Kg of Tervalis on DC 5357 on PO 710/.test(t)); }
/* 22n, after the review: the card reads the DC as it is now */
load(base(), 'saad'); ask('57'); run('submitDcFix()'); as('fahim'); await run('approveDcFix(state.dcFixes[0].id)');
{ const fin = () => { run("state.role='Finance'; state.currentUser={name:'Muhammad Ismail',username:'ismaeel',role:state.role}"); return run('dcfNoticeCard()').replace(/<[^>]+>/g, ' ').replace(/ +/g, ' '); };
  as('saad'); run("openDcFix('D57')"); run("dcfSet('kind','less',true)"); run("dcfSet('part','57|P2',true)"); run("dcfSet('kg','40')"); run("dcfSet('reason','1 bag stayed')"); run("state.shipments.push(Object.assign(JSON.parse(JSON.stringify(state.shipments[0])),{id:'58',brand:'Max Zinc',lid:'Z',po:'710',batches:[],kg:500}))"); run('submitDcFix()'); as('fahim'); await run('approveDcFix(state.dcFixes[0].id)');
  ok('...40 Kg taken off later: the card says 8,120 and why', row('57').kg === 8120 && /invoice 8,120 Kg of Tervalis on DC 5357 on PO 710.*\(It was 8,160 Kg at this fix; the DC was corrected since\.\)/.test(fin()));
  run("state.shipments.find(function(x){return x.id==='57'}).voided=true"); ok('...off the DC (a whole PO did not go, or the truck came back): do not invoice', /is no longer on DC 5357\. Do not invoice it/.test(fin()) && !/What you do/.test(fin()));
  run("state.shipments.find(function(x){return x.id==='57'}).voided=false; (function(){ var q=state.dcFixes.find(function(x){return x.kind==='wrongpo'}); state.dcFixes.unshift(Object.assign({},q,{id:'LATER',approvedAt:'2099-01-01T00:00:00Z'})); })()");
  ok('...moved there again: only the later card gives the instruction', /Changed again/.test(fin()) && !/What you do/.test(fin())); }

/* 2. a run and an inspection that also cover other bags are split */
load(mod(s => { s.packingLog[1] = lot('P2', 'RUD2682401', 'A1', 10000, { shipKg: 8160 }); s.orders[0].lines[0].packed = 30000; s.orders[0].lines[0].produced = 30000; s.inspections = [ins('I2', 'RUD2682401', 'A1', [['P1', 20000], ['P2', 10000]]), ins('I3', '710', 'B1', [['Q1', 20010]])]; }), 'saad');
ask('57'); run('submitDcFix()'); as('fahim'); await run("approveDcFix(state.dcFixes[0].id)");
{ const P = run('state.packingLog').filter(p => p.po === '710' && p.id !== 'Q1')[0] || {}, o = pk('P2'), I = run('state.inspections');
  ok('part of a run: 8,160 went, 1,840 stays with RUD2682401', P.kg === 8160 && P.shipKg === 8160 && P.insKg === 8160 && o.kg === 1840 && o.shipKg === 0 && o.insKg === 1840 && o.po === 'RUD2682401');
  ok('...the DC points at the new run', row('57').batches.length === 1 && row('57').batches[0].lotId === P.id && row('57').batches[0].kg === 8160);
  ok('...the QA record is split the same way: 30,000 = 21,840 + 8,160', I.length === 3 && I.filter(i => i.po === 'RUD2682401')[0].kg === 21840 && I.filter(i => i.splitFrom)[0].kg === 8160 && I.filter(i => i.splitFrom)[0].po === '710' && I.filter(i => i.splitFrom)[0].batches[0].lotId === P.id);
  ok('...figures of both POs', fig(0) === '21840/21840/19985/19985' && fig(1) === '28170/28170/28160/28160');
  ok('...the 1,840 left can still ship on RUD2682401', run('lineCleared(state.orders[0],state.orders[0].lines[0])') === 1855); }

/* 3. a truck still on the road; a full order it leaves; SO # */
load(mod(s => { Object.assign(s.shipments[0], { stage: 'in_transit', delivered: null }); Object.assign(s.orders[0].lines[0], { delivered: 19985, ordered: 28160, prodComplete: '2026-12-18', qcPass: '2026-12-18' }); s.orders[0].erpSo = 'SAL-ORD-2026-00152'; s.shipments[0].so = 'SAL-ORD-2026-00152'; }), 'saad');
ask('57'); run('submitDcFix()'); as('fahim'); await run("approveDcFix(state.dcFixes[0].id)");
ok('not delivered yet: only packed and dispatched move', fig(0) === '20000/20000/19985/19985' && fig(1) === '28170/28170/28160/20000');
ok('...the line it leaves is no longer fully packed or passed', run('state.orders[0].lines[0].prodComplete') === '' && run('state.orders[0].lines[0].qcPass') === '');
ok('...the DC takes the SO # of 710', row('57').so === 'SAL-ORD-2026-00343');

load(mod(s => { s.shipments[0].so = 'MAT-STE-2026-02221'; s.orders[1].erpSo = '000000000000'; }), 'saad'); ask('57'); run('submitDcFix()'); as('fahim'); await run("approveDcFix(state.dcFixes[0].id)");
ok('zeros on the PO never replace the number on the DC', row('57').po === '710' && row('57').so === 'MAT-STE-2026-02221');
run("state.orders[1].lines[0].shortClose={requestedAt:'2026-12-20T00:00:00Z',requestedBy:'Saad Jamal',reasonCode:'customer_cancelled'}"); as('saad'); ask('57', 'RUD2682401|A1'); run('state.orders[0].cancelled=true');
ok('a cancelled PO takes nothing back', /RUD2682401 is cancelled/.test(run("dcfProblems(state,dcfDraft()).join()")));
load(base(), 'saad'); ask('57'); run('submitDcFix()'); run("state.orders[1].lines[0].shortClose={requestedAt:'2026-12-20T00:00:00Z',requestedBy:'Saad Jamal',reasonCode:'customer_cancelled'}"); as('fahim'); run("openShortCloseReview('O2','B1')");
ok('a close asked on the PO it goes to: refuse the close first', /refuse this close first: a line closed short cannot take it/.test(text()));

/* 4. what it refuses */
ok('a PO received after the truck left: a warning, not a refusal', why(mod(s => { s.orders[1].received = '2026-12-20'; })) === '' && /was received on 2026-12-20, after this truck left/.test(run('dcfWarnings(state,__q)').join()));
eq('the live case has no problem', why(base()), '');
ok('another customer', /another customer/.test(why(mod(s => { s.orders[1].client = 'FFC'; }))));
ok('another product', /another product/.test(why(mod(s => { s.orders[1].lines[0].brand = 'Max Zinc'; }))));
ok('another pack size', /another pack size/.test(why(mod(s => { s.orders[1].lines[0].pack = 25; }))));
ok('a free order', /free order/.test(why(mod(s => { s.orders[1].foc = true; }))));
ok('no room on the PO', /has room for only 5,000 Kg\/L more/.test(why(mod(s => { s.orders[1].lines[0].ordered = 25010; }))));
ok('not acknowledged', /not been acknowledged/.test(why(mod(s => { s.orders[1].acknowledged = false; }))));
ok('closed short', /is closed short/.test(why(mod(s => { s.orders[1].lines[0].shortClose = { requestedAt: '2026-12-20', approvedAt: '2026-12-20', approvedBy: 'x' }; }))));
ok('the printed price on the bag is not the same', /price printed on the bag/.test(why(mod(s => { s.orders[1].printDecision = 'no'; s.orders[0].printDecision = 'yes'; s.orders[0].printOnPack = true; s.orders[0].lines[0].printPrice = 900; }))));
ok('the truck has not left', /has not left the plant yet/.test(why(mod(s => { Object.assign(s.shipments[0], { stage: 'truck_planned', gatePass: '', delivered: null, dispCounted: false }); }))));
ok('marked invoiced on the old PO: undo that first', /marked invoiced on PO RUD2682401 .*Ask Ismail or the CFO to undo the invoiced mark first/.test(why(mod(s => { s.invoiceTicks = [{ key: 'D57|RUD2682401', kind: 'tick', taxInv: 'STI-1', by: 'Ismail', at: '2026-12-19T00:00:00Z' }]; }))));
ok('the bags are not on record for that PO', /not all on record as packed for RUD2682401/.test(why(mod(s => { s.shipments[0].batches = []; }))));
ok('the part changed since the ask', /has changed since the ask/.test(why(base(), { kg: 8000 })) && /now on PO/.test(why(base(), { fromPo: 'X' })));
ok('the run is in a Not lifted case', /Not lifted case/.test(why(mod(s => { s.nlCases = [{ id: 'N1', po: 'RUD2682401', lid: 'A1', lots: [{ lotId: 'P2', kg: 8160 }] }]; }))));
load(base(), 'saad'); ask('57'); run('submitDcFix()'); run('state.orders[1].lines[0].invoicePrice=130'); as('fahim'); await run("approveDcFix(state.dcFixes[0].id)");
ok('the price changed after the ask: it is not approved on old figures', run('state.dcFixes[0].status') === 'asked' && row('57').po === 'RUD2682401');

/* 5. the stop on the truck */
const so = 'SAL-ORD-2026-00343', MSG = 'SO # SAL-ORD-2026-00343 is on PO 710, not on PO RUD2682401. If the bags are for PO 710, plan the truck on PO 710.';
const ready = () => { const s = base(); s.packingLog.push(lot('P9', 'RUD2682401', 'A1', 4000, { shipKg: 0 })); s.orders[0].lines[0].packed += 4000; return s; };
load(ready(), 'saad'); run("openDispatch('O1')"); run("Object.assign(dispForm,{so:'" + so + "',transportType:'VAN-delivered',vehicle:'LES 10',driver:'Akram',driverContact:'03001234567',dest:'Lahore'})"); run('dispForm.lines[0].on=true; renderDispatchModal()');   /* 2026-12-22p: nothing is ticked by itself */
ok('1 PO truck: the sheet says it under the SO # box', text().includes(MSG)); const n0 = run('state.shipments.length');
run('__t.length=0; saveDispatch(true)'); ok('...and the truck is not saved', run('state.shipments.length') === n0 && run('__t.join()').includes(MSG));
run("dispForm.so='SAL-ORD-2026-00152'"); run('saveDispatch(true)'); ok('...with its own SO # it is saved', run('state.shipments.length') === n0 + 1 && run('state.shipments[0].so') === 'SAL-ORD-2026-00152');
load(ready(), 'saad'); w.__f = 0; run("mpForm={step:1,client:'RUDOLF',date:evToday(),dest:'Lahore',truckSize:TRUCK_SIZES[0].k,transportType:'VAN-delivered',vehicle:'LES 10',driver:'Akram',driverContact:'03001234567',carrier:'',bilty:'',seal:'',remarks:'',orders:[{oid:'O1',po:'RUD2682401',so:'" + so + "',lines:[{lid:'A1',brand:'Tervalis',base:'Potassium Humate',pack:40,rem:4000,qty:4000,on:true}]}]}"); run('renderMPShip()');
ok('truck planner: the sheet says it on that order', text().includes(MSG));
run('__t.length=0; mpGo(2)'); ok('...Next does not go on', run('mpForm.step') === 1 && run('__t.join()').includes(MSG));
run('mpForm.step=4; __t.length=0; mpCreate(true)'); ok('...and Create shipment does not save', run('state.shipments.length') === 3 && run('__t.join()').includes(MSG));
run("mpForm.orders[0].so='SAL-ORD-2026-00152'; mpForm.step=1; mpGo(2)"); ok('...with its own SO # it goes on', run('mpForm.step') === 2);
const S = (a, b) => run('soOfOtherPO(' + JSON.stringify(a) + ',' + JSON.stringify(b) + ')');
load(base(), 'saad');
ok('typed in small letters or with a space, it is still caught', !!S('sal-ord-2026-00343 ', 'RUD2682401'));
ok('its own SO #, an SO # no order has, and no real ERP number are let through', !S(so, '710') && !S('SAL-ORD-2026-00999', 'RUD2682401') && !S('0', 'RUD2682401') && !S('', 'RUD2682401'));
run("state.orders[0].erpSo='" + so + "'"); ok('an SO # that is on both POs is right for both', !S(so, 'RUD2682401') && !S(so, '710'));
run("state.orders[0].erpSo=''");
ok('an amended number (-1) is caught as well, unless it is this PO’s own', !!S(so + '-1', 'RUD2682401') && !S(so + '-1', '710'));
run("state.orders[1].closed={at:'x'}"); ok('a closed PO is not named: the truck goes', !S(so, 'RUD2682401')); run('delete state.orders[1].closed');
as('tahir'); run("openCorrect('order','O2')"); run("correctForm.vals={erpSo:'343'}; correctForm.reasonCode='keying'; correctForm.reason='SO typed on the wrong order'; __t.length=0; applyCorrect()");
ok('the way out: the SO # of an order can be corrected, not to a wrong shape', run('state.orders[1].erpSo') === so && /Write the SO # as/.test(run('__t.join()')));
run("openCorrect('order','O2')"); run("correctForm.vals={erpSo:'SAL-ORD-2026-00999'}; correctForm.reasonCode='keying'; correctForm.reason='SO typed on the wrong order'; applyCorrect()");
ok('...and then the right truck is not stopped', run('state.orders[1].erpSo+state.orders[1].so') === 'SAL-ORD-2026-00999SAL-ORD-2026-00999' && !S(so, 'RUD2682401')); run("state.orders[1].erpSo=state.orders[1].so='" + so + "'");
run("openCorrect('order','O1')"); run("correctForm.vals={erpSo:'" + so + "'}; correctForm.reasonCode='keying'; correctForm.reason='SO typed on the wrong order'; __t.length=0; applyCorrect()");
ok('...a number already on another order is refused, so the stop stays on', /is already on PO 710/.test(run('__t.join()')) && !!S(so, 'RUD2682401'));
ok('Correct on a shipment stops it too', run("(function(){ var h=''; for(var k in CORRECT_ENTITY){ var f=(CORRECT_ENTITY[k].fields||[]).filter(function(x){return x.k==='so'&&x.checkIf})[0]; if(f) h=f.checkIf({po:'RUD2682401'},'" + so + "')||''; } return h; })()").indexOf(MSG.slice(0, 60)) === 0);

/* 6. Guide, change log, documentation */
ok('Fix this on a DC names it', /or it went under the wrong PO','Fix a delivered DC'/.test(html));
ok('the Guide: the fix, and the SO # rule', /<b>Supplied on the wrong PO<\/b>/.test(html) && /<h3>The SO # on a truck<\/h3>/.test(html) && /New on 22 Dec \(2026-12-22m\)/.test(html));
ok('22n: the Guide says the same in How the app works', !/The COO, the QCM and Finance are not asked to sign/.test(H.grab('guideHow')) && /For the other 5 fixes Finance is not asked to sign/.test(html));
ok('22n: change log, Guide and D-458', /ver:'2026-12-22n'/.test(html) && /New on 22 Dec \(2026-12-22n\)/.test(html) && html.indexOf('"id":"D-458"') > -1);
ok('change log, D-456, D-457, R-070', /ver:'2026-12-22m'/.test(html) && html.indexOf('"id":"D-456"') > -1 && html.indexOf('"id":"D-457"') > -1 && /'The SO # on a truck':'R-070'/.test(html));
report('Supplied on the wrong PO, and the SO # stop (2026-12-22m)');
})().catch(e => { ok('ran to the end: ' + e.message + String(e.stack || '').slice(0, 300), false); report('Supplied on the wrong PO (2026-12-22m)'); });

/* BUILD 2026-12-22p (D-460, R-071). Tahir, 22 Dec: option 2 for Pack and for the truck. Each PO is a card; the entry is read back before it is
   saved; nothing is ticked by itself on a truck. The whole app is loaded and the real sheets and save functions run, on figures like the live
   Naya S Urea POs (6595010662, 663, 664) and the closed-short line of 6595010522.
   Fails on the build before 22p. Run: node apps/o2s/tests/readback1222p.test.js */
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

/* 1. which PO is advised */
eq('already part packed comes first', first(), '6595010664 already part packed');
eq('the PO the batch was made for beats it', first(null, { 'O2|B2': 1 }), '6595010662 this batch was made for it');
eq('then the oldest received', first(s => { s.orders[2].lines[0].packed = 0; s.orders[1].received = '2026-11-02'; }), '6595010663 the oldest order');
eq('2 equal POs: no advice', first(s => { s.orders[2].lines[0].packed = 0; }), '');
eq('1 PO only: no advice', first(s => { s.orders = [s.orders[0]]; }), '');
eq('a line the customer waits on is not advised', (() => { load(base()); run("lineWaitClientK=lineWaitClient; lineWaitClient=function(l){ return l.id==='B4'?{until:'2099-01-01'}:null; }"); const r = run("packFirst(poLinesForBrand('Naya S Urea'))"); run('lineWaitClient=lineWaitClientK'); return r ? r.o.po : ''; })(), '');
eq('a single-PO batch is linked to its PO', (() => { load(base()); return Object.keys(run("packLinked({kind:'po',po:'6595010663',lineId:'B3'})")).join(); })(), 'O3|B3');

/* 2. the Pack sheet */
load(base()); run("openPack('V1'); packForm.brand='Naya S Urea'; renderPackModal()");
const cards = () => sheet().split('class="pkc').slice(1).filter(x => /^( on)?"/.test(x));
ok('3 cards, 1 for each open PO, and no dropdown', cards().length === 3 && !/onchange="packPickPO/.test(sheet()), String(cards().length));
ok('the PO to fill first is on top and says why', /664<\/b>/.test(cards()[0] || '') && /Fill first: already part packed/.test(cards()[0] || '') && !/Fill first/.test((cards()[1] || '') + (cards()[2] || '')));
ok('a card tells the POs apart: the price on the pack, how much is packed, what it needs, when it came', /25 Kg/.test(cards()[0] || '') && /PKR 8,800(\.00)? on the pack/.test(cards()[0] || '') && /50% packed · needs 4,000 packs = 100,000 Kg · received 20 Nov/.test(cards()[0] || ''));
ok('nothing is picked by itself', !/aria-checked="true"/.test(sheet()) && !run('packForm.lid'));
const fill = (kg, x) => { run("packPickPO('O3|B3')"); w.__x = Object.assign({ kg, brandBatch: 'VU26206', shift: 'Morning', incharge: 'Faisal Nadeem', printedMfg: day.slice(0, 7), priceOk: true, packDate: day }, x || {}); run('Object.assign(packForm,__x); __t.length=0;'); };
const saved = () => run('state.packingLog.length') - 2;
fill(250); ok('the picked card is marked', /class="pkc on"/.test(sheet()));
run('doPack()'); ok('Pack does not save: it reads the entry back', saved() === 0 && /Check it before it is saved/.test(sheet()), said());
ok('...the packs, the PO, the customer, the bag number', /10 packs of 25 Kg = 250 Kg/.test(text()) && /PO 6595010 ?663/.test(text()) && /Syngenta/.test(text()) && /VU26206/.test(text()));
ok('...it warns that another PO is to be filled first', /6595010664 is the one to fill first \(already part packed\)/.test(text()));
ok('...and that the base batch number is not what this brand carries (23b)', /is the base batch number\. Naya S Urea bags usually carry a number of their own/.test(text()), text().slice(0, 500));
run('packForm.readSig=""; renderPackModal()'); eq('Go back keeps what was typed', run('[packForm.kg,packForm.shift,packForm.lid].join()'), '250,Morning,B3');
run('doPack()'); run('state.orders[1].lines[0].packed=25'); run("doPack('read')"); ok('the line changed on another device: it is read back again, not saved, and says so (23e)', saved() === 0 && /Check it before/.test(sheet()) && /The records changed a moment ago/.test(said()));
run("doPack('read')"); eq('Yes, save it: saved once on the PO that was read', saved() + ' ' + run('state.packingLog[0].po+" "+state.packingLog[0].kg'), '1 6595010663 250');
eq('...and the message names the packs and the PO', said(), 'Packed: 10 packs of Naya S Urea for PO 6595010663');
run("openPack('V1'); packForm.brand='Naya S Urea'"); fill(250); run('doPack()'); ok('the same packing again: O2S asks if it is the same one (23e)', saved() === 1 && /Is this the same packing\?/.test(text()));   /* 23b: 1 base run among own numbers does not switch that question off */
run("packTwinPick('pack','two')"); ok('...packed 2 times: the rest of the read back is there', /is the base batch number/.test(text())); run("packForm.twinNote='Second run'; doPack('read')"); eq('...and with a note it can still be saved', saved(), 2);

/* 2b. what the independent review found */
load(base()); run("openPack('V1'); packForm.brand='Naya S Urea'"); fill(250, { price: '9900' }); run('doPack()');
ok('the price typed is the one read back, with a warning when it is not the PO price', /PKR 9,900/.test(text()) && /The price typed is PKR 9,900(\.00)?\. The PO has PKR 8,800/.test(text()));
run("packForm.price='8800'; doPack('read')"); ok('the price changed after the read back: read again, not saved', saved() === 0 && !/The price typed is/.test(text()));
load(mod(s => { s.orders[1].printDecision = 'list'; s.orders[1].lines[0].printPrice = 0; })); run("openPack('V1'); packForm.brand='Naya S Urea'"); fill(250, { price: '15' }); run('doPack()'); ok('a list-price PO: the price typed is shown', /PKR 15(\.00)?, from the price list/.test(text()), text().slice(0, 300) + said());
ok('the Mfg month reads as on the bag', new RegExp('Mfg month on the bag [A-Z][a-z]{2}-' + day.slice(0, 4)).test(text()));
load(mod(s => { Object.assign(s.batches[0], { kind: 'multi', allocations: [{ oid: 'O2', lid: 'B2', kg: 100 }, { oid: 'O3', lid: 'B3', kg: 100 }] }); s.orders[0].received = '2026-11-01'; })); run("openPack('V1'); packForm.brand='Naya S Urea'; renderPackModal()");
ok('a batch made for 2 POs: both cards say so', cards().filter(x => /This batch was made for it/.test(x)).length === 1 && /662<\/b>[\s\S]*Fill first: the oldest order/.test(cards()[0]), cards().join('').replace(/<[^>]+>/g, ' ').slice(0, 300));
fill(250); run('doPack()'); ok('...and packing for the second one is not questioned', /Check it before/.test(sheet()) && !/is the one to fill first/.test(text()));
load(mod(s => { s.packingLog.forEach(p => { p.brandBatchNo = p.baseBatchNo; }); })); run("openPack('V1'); packForm.brand='Naya S Urea'"); fill(250); run('doPack()'); ok('a product that always carries the base number is not asked about it', /Check it before/.test(sheet()) && !/is the base batch number/.test(text()));

/* 3. Pack on a PO batch */
ok('a PO batch is read back too, before anything is written', (() => { const f = H.grab('submitProdQty'); return /function submitProdQty\(_rb\)/.test(f) && f.indexOf("packReadBack('pq',pqForm,_rb") > 0 && f.indexOf("packReadBack('pq'") < f.indexOf('b.packedKg=(b.packedKg||0)+q') && /toast\(packSavedSay\(o,l,q\)\+/.test(f); })());
load(base()); run("pqForm={qty:300,shift:'Morning',incharge:'F',printedMfg:'2026-12'}"); w.__r = run("packReadBack('pq',pqForm,undefined,{o:state.orders[1],l:state.orders[1].lines[0],b:state.batches[0],kg:250,bag:'VU26206',d:evToday()})");
ok('...a quantity cut to what fits is said', w.__r === true && /You typed 300 Kg\. Only 250 Kg fits, so 250 Kg is saved\./.test(text()));
ok('...its buttons go to its own sheet', /submitProdQty\('read'\)/.test(sheet()) && /renderProdQty\(\)/.test(sheet()));

/* 4. truck, 1 PO */
const truck = "{transportType:'VAN-delivered',vehicle:'TLA 90',driver:'Akram',driverContact:'0300-1234567',dest:'Sundar',date:evToday()}";
load(base()); run("openDispatch('O4')"); eq('nothing is ticked by itself', run('dispForm.lines.map(function(r){return r.on}).join()'), 'false');
run('saveDispatch()'); ok('...and nothing can be saved so', /Tick at least 1|Tick at least one/.test(said()) && run('state.shipments.length') === 0);
run('state.orders[2].erpSo="SAL-ORD-2026-00356"; dispLineToggle(0); Object.assign(dispForm,' + truck + '); dispForm.so="SAL-ORD-2026-00999"; __t.length=0; saveDispatch()');
ok('the truck is read back before it is saved', run('state.shipments.length') === 0 && /Check the truck before it is saved/.test(sheet()), said());
ok('...PO, packs, batch, vehicle, driver, place', /PO 6595010 ?664/.test(text()) && /400 packs of 25 Kg = 10,000 Kg/.test(text()) && /BB-P4 10,000 Kg/.test(text()) && /TLA 90/.test(text()) && /Akram · 0300/.test(text()) && /Sundar/.test(text()));
ok('...the SO # is the order’s own, whatever was in the form (23f, D-466)', /SO # SAL-ORD-2026-00356/.test(text()) && !/SAL-ORD-2026-00999/.test(text()));
ok('...the same product is open on other POs', /also open on PO 6595010662 ?, 6595010663/.test(text()));
run('dispForm.lines[0].qty=5000; saveDispatch("read")'); ok('changed after the read back: read again', run('state.shipments.length') === 0 && /200 packs/.test(text()));
run('__tk=0; saveDispatch("read")'); eq('Yes, save the plan: saved once, after the check for newer records', run('[state.shipments.length,state.shipments[0].po,state.shipments[0].kg,__tk].join()'), '1,6595010664,5000,1');

load(base()); run("openDispatch('O4'); dispLineToggle(0); Object.assign(dispForm," + truck + "); dispForm.so='x'; saveDispatch(); __t.length=0; state.packingLog.push(Object.assign({},state.packingLog[0],{id:'P0',date:'2026-11-01',brandBatchNo:'OLD1',kg:75,insKg:75})); saveDispatch(true)");
ok('an older run cleared while O2S checked: the truck is read again with it, not saved', run('state.shipments.length') === 0 && /OLD1 75 Kg/.test(text()) && /changed after you read it/.test(said()));
run('saveDispatch("read")'); eq('...then saved as read', run('state.shipments.length'), 1);

/* 5. closed short on a truck */
load(base()); run("openDispatch('O5')"); run("dispLineToggle(0); Object.assign(dispForm," + truck + "); dispForm.so='SO-5'; __t.length=0;");
ok('a closed-short product is marked and asks why', /Closed short on /.test(sheet()) && /Why does this stock go now\?/.test(sheet()));
for (const bad of ['', '.....', '12345', 'ab c', 'aaaaaa']) { w.__b = bad; run('dispForm.lines[0].shortWhy=__b; saveDispatch()'); ok('no real reason ("' + bad + '"): not saved, and it says so', /is closed short\. Write why/.test(said()) && !/Check the truck/.test(sheet()) && run('state.shipments.length') === 0); }
run("dispForm.lines[0].shortWhy='Syngenta asked, Saad'; saveDispatch(); saveDispatch('read')"); eq('with a reason it is saved, and the DC row keeps it', run('state.shipments.length+" "+(state.shipments[0]||{}).shortWhy'), '1 Syngenta asked, Saad');
ok('who signs the truck reads the reason, and it is logged', /Closed short, sent all the same: 6595010522 Naya S Urea: “Syngenta asked, Saad”/.test(run('tsSheetHTML(state.shipments[0].dispId)').replace(/<[^>]+>/g, '')) && run('state.audit').some(a => /^Closed-short stock on DC/.test(a.field) && a.val === 'Syngenta asked, Saad'));
ok('a reason in Urdu counts', run('shipShortOk("گاہک نے مانگا")'));
load(mod(s => { s.orders[3].lines[0].shortClose = closed({ choice: 'ships', kg: 1000, at: new Date().toISOString(), by: 'Saad Jamal' }); })); run("openDispatch('O5'); dispLineToggle(0)");
ok('already answered It will ship: marked, no reason asked', /will ship, said by Saad Jamal/.test(sheet()) && !/Why does this stock go now/.test(sheet()) && run('shipShortGate(state.orders[3],state.orders[3].lines[0],{})') === '');

load(mod(s => { s.orders[3].lines[0].shortClose = closed({ choice: 'ships', kg: 25, at: new Date().toISOString(), by: 'Saad Jamal' }); })); run("openDispatch('O5'); dispLineToggle(0)");
ok('It will ship was answered for 25 Kg and 1,000 are here: the reason is asked', /Why does this stock go now/.test(sheet()));

/* 6. the truck of several POs */
load(base()); run("mpStart('Syngenta')");
eq('nothing is ticked, and the oldest PO is first', run('mpForm.orders.map(function(o){ return o.po+":"+o.lines.map(function(r){return r.on}).join("/"); }).join()'), '6595010522:false,6595010664:false');
run('mpLineToggle(0,0); mpForm.orders[0].so="SO-5"; __t.length=0; mpGo(2)'); ok('closed short without a reason: Next does not go on', run('mpForm.step') === 1 && /is closed short\. Write why/.test(said()));
run('mpLineToggle(0,0); mpLineToggle(1,0); mpForm.orders[1].so=""; mpGo(2)'); ok('no SO #: Next does not go on, and it names the PO', run('mpForm.step') === 1 && /SO # is required for order 6595010664/.test(said()));
run('mpForm.orders[1].so="SO-4"; mpGo(2); Object.assign(mpForm,' + truck + ',{truckSize:TRUCK_SIZES[3].k}); mpGo(3); mpGo(4)');
ok('the last step reads the whole truck back', run('mpForm.step') === 4 && /400 packs of 25 Kg = 10,000 Kg/.test(text()) && /SO # SO-4/.test(text()) && /TLA 90/.test(text()) && /Yes, save the plan/.test(text()), said());
run('__t.length=0; state.packingLog.push(Object.assign({},state.packingLog[0],{id:"P0",date:"2026-11-01",brandBatchNo:"OLD1",kg:75,insKg:75})); mpCreate(true)'); ok('...an older run cleared meanwhile: read again, not saved', run('state.shipments.length') === 0 && /OLD1 75 Kg/.test(text()) && /changed after you read it/.test(said()));
run('mpCreate()'); eq('...and it saves only what was ticked', run('state.shipments.map(function(s){return s.po+" "+s.kg}).join()'), '6595010664 10000');

const two = f => { load(mod(s => { s.packingLog.push(lot('P3', '6595010663', 'B3', 500)); s.orders[1].lines[0].packed = 500; })); run("mpStart('Syngenta'); mpForm.orders.forEach(function(o){ if(o.po!=='6595010522'){ o.so='SO'; o.lines[0].on=true; } }); Object.assign(mpForm," + truck + ",{truckSize:TRUCK_SIZES[3].k}); mpGo(2); mpGo(3); mpGo(4); __t.length=0;"); run(f); run('mpCreate("x")'); };
two('state.orders=state.orders.filter(function(o){ return o.po!=="6595010663"; })'); ok('a PO removed on another device comes off the truck and is named; nothing saved yet', run('state.shipments.length') === 0 && run('mpForm.orders.length') === 2 && /PO 6595010663 is no longer in O2S/.test(said()) && !/663/.test(text().split('also open on PO')[0]));
two('state.packingLog.forEach(function(p){ p.shipKg=p.kg; })'); ok('all the stock gone: back to the ticks, not a page with nothing on it', run('state.shipments.length+" "+mpForm.step') === '0 1');
two('state.orders[1].lines[0].shortClose=' + JSON.stringify(closed())); ok('closed short while the page was open: back to where the reason is written', run('state.shipments.length+" "+mpForm.step') === '0 1' && /is closed short\. Write why/.test(said()) && /Why does this stock go now/.test(sheet()));
load(base()); run("openDispatch('O4'); dispLineToggle(0); Object.assign(dispForm," + truck + "); dispForm.so='x'; saveDispatch(); state.orders[2].lines[0].shortClose=" + JSON.stringify(closed()) + "; saveDispatch('read')");
ok('...the same on Plan the truck', run('state.shipments.length') === 0 && /Why does this stock go now/.test(sheet()));

/* 7. records */
ok('Guide, change log, D-460, R-071', /ver:'2026-12-22p'/.test(html) && html.includes('"id":"D-460"') && /'Read it back before it is saved':'R-071'/.test(html) && html.includes('<h3>Read it back before it is saved</h3>') && html.includes('Pick the right PO, then read it back'));
report('Pick the right PO and read it back (2026-12-22p)');

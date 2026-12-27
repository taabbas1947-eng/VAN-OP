/* BUILD 2026-12-23g (D-467, R-076). Tahir, 23 Dec: option 2 (E7). The truck sheet shows 1 block for each PO with its received date and SO #. When the
   product is also open on another PO of the customer, the reviewer says which PO the truck is for. Whoever planned the truck does not review it, and a
   truck nobody is left to review goes to the Plant Manager at once. The whole app is loaded and the real sheets run.
   Fails on the build before 23g. Run: node apps/o2s/tests/truckpo1223g.test.js */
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


run("logAction=function(x){ (state.actionLog=state.actionLog||[]).unshift({what:x}); };");
const as = (u, r) => { w.__u = [u, r]; run('state.role=__u[1]; state.currentUser={name:__u[0].toUpperCase(),username:__u[0],role:__u[1]};'); };
const people = l => { w.__p = l; run('usersList=__p'); };
const ALL = [{ username: 'saad', name: 'Saad Jamal', role: 'Supply Chain' }, { username: 'shoaib', name: 'Muhammad Shoaib', role: 'Warehouse' }, { username: 'zain', name: 'Zain', role: 'Supply Chain Officer' }, { username: 'fahim', name: 'Fahim', role: 'Plant Manager' }, { username: 'tahir', name: 'Tahir', role: 'COO' }];
const now = () => new Date(Date.now() - 6e4).toISOString();
const row = (po, x) => Object.assign({ id: 'S' + po, dispId: 'D1', dc: '5357', po, client: 'Rudolf', brand: 'Tervalis', lid: 'L' + po, kg: 8160, pack: 40, batches: [{ batch: 'HG26056', brand: 'RUKH26010', kg: 8160 }], so: 'SAL-ORD-2026-00343', dispatch: day, vehicle: 'TKD 656', driver: 'Z', driverContact: '0300-1234567',
  stage: 'loading', gatePass: 'GP-1', gatePassAt: now(), gatePassBy: 'Zain', gatePassByUser: 'zain', gatePassByRole: 'Supply Chain Officer', loadedBy: 'Zain', loadedByUser: 'zain', by: 'Supply Chain Officer', plannedBy: 'Zain', plannedByUser: 'zain', dcStatus: 'pending', qa: { pass: true, recordedAt: now() } }, x || {});
const L = (po, x) => Object.assign({ id: 'L' + po, brand: 'Tervalis', base: 'Potassium Humate', pack: 40, ordered: 50000, produced: 0, packed: 20000, dispatched: 0, delivered: 0 }, x || {});
const O = (po, rec, x, l) => ord('O' + po, po, l || [L(po, x)], { client: 'Rudolf', received: rec });
const st = (rows, os) => { load({ orders: os || [O('RUD2682401', '2026-08-29'), O('710', '2026-11-10'), O('711', '2026-11-10', null, [L('711', { brand: 'Basic' })])], batches: [], packingLog: [], shipments: rows || [row('RUD2682401')], inspections: [] }); people(ALL); run('tsForm=null'); };
const open = (s) => { run("openTruckSign('D1','" + (s || 'review') + "')"); return text(); };
const pick = t => { const m = [...sheet().matchAll(/onclick="(tsPoPick\([^"]*\))"[^>]*>([\s\S]*?)<\/button>/g)].find(x => x[2].replace(/<[^>]+>/g, '').startsWith(t)); if (!m) return 'NO BUTTON ' + t; run(m[1].replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')); return 'ok'; };
const btns = () => [...sheet().matchAll(/onclick="tsPoPick[^>]*>([\s\S]*?)<\/button>/g)].map(x => x[1].replace(/<span[\s\S]*/, '').replace(/<[^>]+>/g, ''));
const sign = () => { const m = /<button class="green" onclick="([^"]+)">Reviewed/.exec(sheet()); if (m) run(m[1].replace(/&#39;/g, "'")); return m && m[1]; };
const rv = () => run('state.shipments[0].scReview');

/* 1. the real case: DC 5357, on RUD2682401 while 710 is open for the same product */
as('saad', 'Supply Chain'); st(); let t = open();
ok('the PO, its received date and its SO # stand with its product', /PO RUD2682401 SO # SAL-ORD-2026-00343 · received 29 Aug 2026 204 packs of 40 Kg = 8,160 Kg of Tervalis RUKH26010 8,160 Kg/.test(t.replace(/ +/g, ' ').replace('RUD2682 401', 'RUD2682401')), t.slice(0, 500));
ok('it asks which PO, and who planned the truck shows', /Tervalis is also open on another PO of this customer\. Which PO is this truck for\?/.test(t) && /Planned by Zain/.test(t));
eq('the POs in the order received, and Not sure; 711 has another product', btns().join('|'), 'RUD2682401|710|Not sure');
eq('without an answer nothing is signed', [sign(), rv(), /Say which PO/.test(said())].join('|'), 'tsReviewGo()||true');
run("reviewTruck('D1')"); ok('...nor by any other way in', !rv() && /Say which PO/.test(said()));
pick('710'); t = text(); ok('the other PO: Send back opens with the words filled in', /What is wrong\?/.test(t) && run('tsForm.why') === 'Wrong PO: the truck says RUD2682401, the reviewer says 710 (Tervalis).' && !/Reviewed — send/.test(t));
run("sendBackTruck(tsForm.dispId,tsForm.step,tsForm.why)"); ok('...and it goes back with those words, not reviewed', /reviewer says 710/.test(run('state.shipments[0].sentBack.why')) && !rv());
st(); open(); pick('Not sure'); ok('Not sure: Send back, naming both POs', run('tsForm.back') === true && /Which PO\? The truck says RUD2682401\. Tervalis is also open on 710\./.test(run('tsForm.why')));
st(); open(); pick('RUD2682401'); ok('the truck’s own PO: the answer shows, with Change', /You said: this truck is for PO RUD2682401/.test(text()) && btns().length === 0);
run("tsPoUndo('RUD2682401')"); ok('...Change asks again', btns().length === 3); pick('RUD2682401'); sign();
eq('...then the review is signed and the answer is kept', JSON.stringify([rv().user, rv().poCheck]), JSON.stringify(['saad', [{ po: 'RUD2682401', others: ['710'] }]]));
st(); open(); pick('RUD2682401'); run("state.orders.push(JSON.parse(JSON.stringify(Object.assign({},state.orders[1],{id:'O9',po:'712'}))))"); sign(); ok('a new PO after the answer: asked again', !rv() && /Say which PO/.test(said()));
st(); open(); pick('RUD2682401'); run("openTruckSign('D1','review')"); eq('closed and opened again: asked again', btns().length, 3);


/* 1b. what the reviews of this build found */
st([row('RUD2682401'), row('RUD2682401', { id: 'S9', dispId: 'D9', dc: '5399', stage: 'in_transit', handoverDue: true })]); open(); run("closeModal(); openHandover('D9')");
ok('Review cancelled, then the handover sheet of another truck: no question there, no buttons', btns().length === 0 && !/You said/.test(text()) && /also open on PO 710/.test(text()), text().slice(0, 200));
run("openTruckSign('D1','review')"); pick('RUD2682401'); sign(); run("openRejectDC('D1')"); ok('...nor on Reject DC after a signed review', btns().length === 0 && !/>Change</.test(sheet()));
st(); open(); pick('710'); ok('the stock can move: the 3 steps in order', /1\. Press Send back \. Zain then cancels the truck, and its bags go back to PO RUD2682401\. 2\. The bags are packed for PO RUD2682401\. Supply Chain asks Move packed stock to another PO , and the Plant Manager approves\. 3\. Plan a new truck on PO 710/.test(text().replace(/ +/g, ' ')), text().slice(-600));
const dear = [O('RUD2682401', '2026-08-29', { invoicePrice: 145 }), O('710', '2026-11-10', { invoicePrice: 175 })];
st(null, dear); open(); pick('710'); ok('another invoice price: the same steps, Finance gets a card, no price is shown (23h)', /invoice price is not the same, so Finance gets a card\. 3\. Plan a new truck on PO 710/.test(text().replace(/ +/g, ' ')) && !/145|175|PKR/.test(text()));
run('tsBackOff()'); ok('Back: the question again, the words gone', btns().length === 3 && run('tsForm.why') === '');
pick('710'); run('sendBackTruck(tsForm.dispId,tsForm.step,tsForm.why)'); as('zain', 'Supply Chain Officer'); run("openTruckSentBack('D1')"); t = text();
ok('Zain’s sheet: what the reviewer said, the next step, Cancel this truck', /The reviewer says this truck is for PO 710 , not PO RUD2682401/.test(t.replace(/ +/g, ' ')) && /Finance gets a card/.test(t) && /closeModal\(\);cancelShip\('D1',\{k:'wrong'\}\)/.test(sheet()) && /The PO is right, send for review/.test(t));
run("truckFixed('D1','')"); ok('...not sent on without saying how they know', !run('state.shipments[0].sentBack.fixedAt') && /Write how you know PO RUD2682401 is right/.test(said()));
run("truckFixed('D1','Customer message of today names this PO')"); as('saad', 'Supply Chain'); t = open(); ok('...then the reviewer reads it beside the question', /Which PO is this truck for\?.*ZAIN says PO RUD2682401 is right:.*Customer message of today/.test(t));
st(); open(); pick('710'); run("sendBackTruck(tsForm.dispId,tsForm.step,'Vehicle number is wrong, should be TKD 665')"); ok('another reason written instead: no word about the PO on the fix sheet', !run('state.shipments[0].sentBack.poAsk') && (run("openTruckSentBack('D1')"), !/Cancel this truck/.test(text())));
const adv = (os, rows) => { st(rows || null, os); return run("tsPoRoute(shipRowsOf('D1'),'RUD2682401','710')"); };
{ const o = [O('RUD2682401', '2026-08-29'), O('710', '2026-11-10')]; o[1].lines[0].brand = 'Other'; ok('the other PO has no open line for it: no steps', /no open line for it\. Ask the customer which PO it is for\..*When that is settled, plan/.test(adv(o))); }
ok('less room than the truck carries: said with the figures', /PO 710 can take only 1,000 of the 8,160 Kg on this truck\./.test(adv([O('RUD2682401', '2026-08-29'), O('710', '2026-11-10', { packed: 49000 })])));
{ const two = (lb, kg, ins) => { st(null, [O('RUD2682401', '2026-08-29'), O('710', '2026-11-10', lb)]); run("state.packingLog=[{id:'K1',po:'710',lid:state.orders[1].lines[0].id,brand:'Tervalis',kg:" + kg + ",insKg:" + ins + ",shipKg:0}]"); return run("tsPoRoute(shipRowsOf('D1'),'RUD2682401','710')"); };
  let a = two({ packed: 50000 }, 9000, 9000); ok('23h: the right PO is fully packed: load its own bags, nothing moves, no COO', /Load the bags already packed for PO 710 \(9,000 Kg here\)\. These bags stay on PO RUD2682401\./.test(a) && !/COO|Move packed/.test(a) && /3\. Plan a new truck/.test(a));
  ok('...QA has not seen them yet: it says so', /QA inspects them first/.test(two({ packed: 50000 }, 9000, 0)));
  a = two({ packed: 45000 }, 4000, 4000); ok('...some packed, room for the rest: load those, move the rest', /Load the 4,000 Kg already packed for PO 710 first\. Move only the other 4,160 Kg:/.test(a));
  a = two({ printPrice: 3450, packed: 0 }, 0, 0); run("state.orders[1].printOnPack=true;state.orders[1].printDecision='yes'"); a = run("tsPoRoute(shipRowsOf('D1'),'RUD2682401','710')"); ok('another price on the bag: hold them, the COO decides', /Hold these bags\. Nothing with the right bag is packed for PO 710 yet\. The <b>COO<\/b> decides/.test(a), a);
  a = two({ shortClose: { requestedAt: '2026-12-01T05:00:00Z', approvedAt: '2026-12-01T06:00:00Z', reasonCode: 'client_cut' } }, 0, 0); ok('closed short: the COO reopens it, or ask the customer', /closed short for it\. If the customer still wants it on that PO, the <b>COO<\/b> reopens/.test(a), a); }
{ const o = [O('RUD2682401', '2026-08-29'), O('710', '2026-11-10')]; o[1].lines.unshift(Object.assign({}, o[1].lines[0], { id: 'Lx', pack: 5 })); ok('2 pack sizes on the other PO: the one that fits counts', /Plan a new truck on PO 710/.test(adv(o))); }
st(); open(); pick('710'); run('sendBackTruck(tsForm.dispId,tsForm.step,tsForm.why)'); as('fahim', 'Plant Manager'); run("openTruckSentBack('D1')"); ok('the Plant Manager may not cancel: no button', !/>Cancel this truck</.test(sheet()));
st(); open(); pick('Not sure'); run('sendBackTruck(tsForm.dispId,tsForm.step,tsForm.why)'); run("openTruckSentBack('D1')"); ok('Not sure: Zain reads that the reviewer is not sure', /The reviewer is not sure this truck is for PO/.test(text()));
st([row('RUD2682401', { sentBack: { by: 'S', why: 'vehicle', step: 'review' } })]); run("openTruckSentBack('D1')"); ok('sent back for another reason: the sheet as before', /What did you fix\? \(optional\)/.test(text()) && !/Cancel this truck/.test(text())); run("truckFixed('D1','')"); ok('...and no note needed', !!run('state.shipments[0].sentBack.fixedAt'));
st(); open(); pick('710'); run("state.shipments[0].scReview={by:'Shoaib',user:'shoaib'}; sendBackTruck(tsForm.dispId,tsForm.step,tsForm.why)"); ok('signed by one while the other sends it back: it is reviewed again', !rv() && run('state.shipments[0].scReviewPrev.user') === 'shoaib');
st(); open(); pick('RUD2682401'); run("state.orders.push(JSON.parse(JSON.stringify(Object.assign({},state.orders[1],{id:'O9',po:'712'}))))"); sign(); eq('a new PO after the answer: the question stands there again', btns().length, 4);
{ const o = [O('RUD2682401', '2026-08-29'), O('710', '2026-11-10', { dispatched: 20000 })]; o[0].kam = 'Umer'; st(null, o); t = open(); ok('each PO shows what is still to send, and the KAM is named', /received 29 Aug 2026 · 50,000 Kg still to send/.test(t) && /received 10 Nov 2026 · 30,000 Kg still to send/.test(t) && /ask the KAM, Umer\./.test(t)); }
st(); open(); pick('RUD2682401'); sign(); as('fahim', 'Plant Manager'); ok('release: the reviewer’s answer', /SAAD said: this truck is for PO RUD2682401/.test(open('release').replace(/ +/g, ' ')));
st([row('RUD2682401', { plannedByUser: 'saad', loadedByUser: 'shoaib' })]); as('fahim', 'Plant Manager'); ok('release with nobody left: the sheet says so', /Nobody was left to review this truck\./.test(open('release')));

/* 1c. 23h: the truck is cancelled because of its PO: Supply Chain has the job until the bags are on the right PO */
{ const jobs = () => run("pmvActionItems().filter(function(i){return i.label==='Wrong PO: next step'})"); const lot = "state.packingLog=[{id:'K9',po:'RUD2682401',lid:state.orders[0].lines[0].id,brand:'Tervalis',brandBatchNo:'RUKH26010',kg:8160,insKg:8160,shipKg:0}]";
  const go = (who) => { st(); open(); pick(who); run('sendBackTruck(tsForm.dispId,tsForm.step,tsForm.why)'); as('zain', 'Supply Chain Officer'); run("cancelShip('D1',{k:'wrong',t:'Wrong PO, product or quantity'})"); run(lot); };
  go('710'); ok('cancelled: 1 job for Supply Chain, and the toast says so', jobs().length === 1 && jobs()[0].role === 'Supply Chain' && /its bags are for PO 710, not PO RUD2682401\. Tervalis 8,160 Kg/.test(jobs()[0].what) && /Supply Chain has a job on Today/.test(said()), JSON.stringify(jobs().map(j => j.what)));
  as('saad', 'Supply Chain'); run("openPoNext('D1')"); ok('...its sheet: already cancelled, do not ship on the old PO, a button to move', /The truck is cancelled\. Its bags are back on PO RUD2682401\. Do not ship them on PO RUD2682401\./.test(text().replace(/ +/g, ' ').replace(/ \./g, '.')) && /openMoveStock\('RUD2682401'/.test(sheet()), text());
  ok('...the Ship job of the old PO warns', /8,160 Kg Tervalis .*is for PO 710: do not ship it here/.test(run("poNextNote(state.orders[0],state.orders[0].lines)")));
  run("poNextDone('D1')"); ok('...not closed without words', jobs().length === 1 && /Write what was done/.test(said()));
  run("state.poMoves=[{id:'M1',status:'asked',at:new Date(Date.now()+1000).toISOString(),by:{name:'S'},fromPo:'RUD2682401',fromLid:state.orders[0].lines[0].id,toPo:'710',toLid:'x',kg:8160,brand:'Tervalis',lots:[]}]"); eq('...the move is asked: the job goes', jobs().length, 0);
  run("state.poMoves[0].status='refused'"); eq('...the move is refused: the job is back', jobs().length, 1); run("pnWhy='Customer takes it on the old PO';poNextDone('D1')"); eq('...settled in words: gone', jobs().length, 0); ok('...and it is on record', run('state.shipments[0].poNextDone.why') === 'Customer takes it on the old PO');
  { const mv = (kg, st2) => run("state.poMoves=[{id:'M2',status:'" + (st2 || 'done') + "',at:new Date().toISOString(),by:{name:'S'},fromPo:'RUD2682401',fromLid:state.orders[0].lines[0].id,toPo:'710',toLid:'x',kg:" + kg + ",brand:'Tervalis',lots:[]}]");
    const ship = kg => run("state.shipments.push({id:'N" + kg + "',dispId:'N" + kg + "',po:'710',lid:'x',brand:'Tervalis',kg:" + kg + ",recordedAt:new Date().toISOString()})");
    go('710'); mv(1); eq('1 Kg moved: the job stays', jobs().length, 1); ok('...and says what is left', (run("openPoNext('D1')"), /8,159 Kg still to put right/.test(text())), text()); ship(40); eq('...a truck of 40 Kg on 710: the job stays', jobs().length, 1);
    run("state.packingLog.push({id:'KM',po:'710',lid:'x',brand:'Tervalis',kg:5000,movedFrom:{moveId:'M2',po:'RUD2682401',lid:state.orders[0].lines[0].id,lotId:'K9',at:new Date().toISOString()}})"); mv(5000); ship(5000); run("state.shipments[state.shipments.length-1].batches=[{lotId:'KM',kg:5000}]"); run("state.shipments=state.shipments.filter(function(x){return x.id!=='N40'})"); eq('...5,000 moved, then on the truck: the same bags are not counted twice', jobs().length, 1); ok('...3,160 left', /Tervalis 3,160 Kg/.test(jobs()[0].what), jobs().map(j => j.what).join());
    run("state.shipments.push({id:'NO',dispId:'NO',po:'710',lid:'x',brand:'Tervalis',kg:3150,batches:[{lotId:'K7',kg:3150}],recordedAt:new Date().toISOString()})"); eq('...the other bags are 710\'s own, on a truck, less than 1 pack short: gone', jobs().length, 0); run("state.shipments=state.shipments.filter(function(x){return x.id!=='NO'})"); mv(8160); eq('...all moved: gone', jobs().length, 0); mv(8160, 'cancelled'); eq('...that move cancelled: back', jobs().length, 1);
    go('710'); run("state.shipments.push(Object.assign({},state.shipments[0],{id:'S9',dispId:'D9',dc:'5999',cancelledAt:new Date(Date.now()+1000).toISOString()}))"); mv(8160); ok('2 cancelled trucks, 1 move: only the older job goes', jobs().length === 1 && /5999/.test(jobs()[0].what), jobs().map(j => j.what).join()); mv(16320); eq('...both moved: both gone', jobs().length, 0);
    go('710'); ship(8160); eq('all of it on a new truck of 710: gone', jobs().length, 0); }
  go('710'); { const card = run("_tdWhat({o:state.orders[0],shipLines:state.orders[0].lines,pn:poNextNote(state.orders[0],state.orders[0].lines)})"); ok('the drawn Ship card warns', /do not ship it here/.test(card), card);
    ok('...the truck sheet too', /do not ship it here/.test(run("shipTag(state.orders[0],{lid:state.orders[0].lines[0].id,brand:'Tervalis'})"))); }
  run("state.packingLog.push({id:'K7',po:'710',lid:state.orders[1].lines[0].id,brand:'Tervalis',brandBatchNo:'RUKH26099',kg:9000,insKg:9000,shipKg:0})"); { run("openPoNext('D1')"); const t = text(); ok('710 has its own bags: these stay, no ban, no move button, no warning', /These bags stay on PO RUD2682401/.test(t) && !/Do not ship/.test(t) && !/openMoveStock/.test(sheet()) && run("poNextNote(state.orders[0],state.orders[0].lines)") === '', t); }
  go('Not sure'); eq('Not sure, cancelled: the job too', jobs().length, 1); ok('...and no PO is called right', /nobody was sure/.test(jobs()[0].what) && !/are for PO/.test(jobs()[0].what) && /perhaps for another PO/.test(run("poNextNote(state.orders[0],state.orders[0].lines)")));
  go('710'); run("state.shipments.push(Object.assign({},state.shipments[0],{id:'S2',brand:'Other',lid:'zz',kg:500}))"); ok('another product of the truck is not in the job', jobs().length === 1 && !/Other/.test(jobs()[0].what), jobs().map(j => j.what).join());
  st([row('RUD2682401', { sentBack: { by: 'S', why: 'vehicle', step: 'review' } })]); run("cancelShip('D1',{k:'wrong',t:'Wrong PO, product or quantity'})"); eq('cancelled for another reason: no job', jobs().length, 0);
  { const o = [O('RUD2682401', '2026-08-29'), O('710', '2026-11-10', { pack: 5 })]; st(null, o); open(); pick('710'); run('sendBackTruck(tsForm.dispId,tsForm.step,tsForm.why)'); run("cancelShip('D1',{k:'wrong',t:'Wrong PO, product or quantity'})"); ok('another pack size: the COO has the job too', jobs()[0] && (jobs()[0].alsoRoles || []).join() === 'COO'); } }

/* 2. when nothing is asked */
const asks = (rows, os) => { st(rows, os); return /Which PO is this truck for/.test(open()); };
const R = O('RUD2682401', '2026-08-29');
eq('not asked: only 1 PO open; the other shipped in full, closed short, or of another customer; both on the truck', [
  asks(null, [R]), asks(null, [R, O('710', '2026-11-10', { dispatched: 50000 })]), asks(null, [R, O('710', '2026-11-10', { shortClose: closed() })]),
  asks(null, [R, Object.assign(O('710', '2026-11-10'), { client: 'Maxim' })]), asks([row('RUD2682401'), row('710')])].join(), 'false,false,false,false,false');
sign(); ok('...and 1 press signs it, with no answer stored', !!rv() && !('poCheck' in rv()));
st(null, []); ok('an order no longer in O2S: the sheet still opens', /204 packs of 40/.test(open()));

/* 3. several POs, the SO # */
st([row('RUD2682401'), row('710', { so: 'SAL-ORD-2026-00344' }), row('RUD2682401', { id: 'S3', brand: 'Basic', kg: 400 })]); t = open();
ok('several POs: 1 block each, its own products together, and the total', (sheet().match(/class="tdcard rdb"/g) || []).length === 2 && /Tervalis.*Basic.*PO .*710.*SO # SAL-ORD-2026-00344.*Tervalis.*Total 16,720/.test(t.replace(/\s+/g, ' ')));
eq('...only the PO with a doubt asks: Basic is also on 711', btns().join('|'), 'RUD2682401|711|Not sure');
{ const o = Object.assign(O('RUD2682401', '2026-08-29'), { erpSo: 'SAL-ORD-2026-00399' }); st(null, [o]); ok('the order was corrected since: the sheet says so', /The order has SO # SAL-ORD-2026-00399 now\. Which is right\?/.test(open())); }
{ const o = Object.assign(O('RUD2682401', '2026-08-29'), { channel: 'Cobo' }); st([row('RUD2682401', { so: 'MAT-STE-2026-1' })], [o]); ok('Cobo: Stock entry, no SO # question', /Stock entry MAT-STE-2026-1/.test(open()) && !/Which is right/.test(text())); }
st([row("A&B'1\"<x>")], [O("A&B'1\"<x>", '2026-08-29'), O("C'2", '2026-09-01')]); open(); eq('a PO with odd characters: the buttons still work', pick("C'2".slice(0, 1)) + ' ' + /reviewer says C'2/.test(run('tsForm.why')), 'ok true');
st(); as('fahim', 'Plant Manager'); t = open('release'); ok('release: told of the other PO, not asked', /also open on PO 710 of 10 Nov 2026 \(Tervalis, [\d,]+ Kg to send\)\./.test(t) && !/Which PO is this truck for/.test(t));

/* 4. the planner */
st([row('RUD2682401', { plannedByUser: 'saad', plannedBy: 'Saad Jamal' })], [R]); as('saad', 'Supply Chain'); run("reviewTruck('D1')");
ok('Saad planned it: Saad cannot review it', !rv() && /You planned, loaded/.test(said())); run("sendBackTruck('D1','review','x y z')"); ok('...nor send it back from the review', !run('state.shipments[0].sentBack'));
as('shoaib', 'Warehouse'); run("reviewTruck('D1')"); ok('...Shoaib can', rv() && rv().user === 'shoaib');
const jobs = () => run("actionItems().filter(function(i){ return i.disp; }).map(function(i){ return i.label+'/'+(i.notWho||[]).join('+')+'/'+(/nobody left to review it/.test(i.what)?'nobody':''); }).join(' ')");
st([row('RUD2682401', { plannedByUser: 'saad' })], [R]); ok('the Today job is not for the planner', /^Review truck\/saad\+/.test(jobs()), jobs());

/* 5. nobody left */
const both = x => row('RUD2682401', Object.assign({ plannedByUser: 'saad', loadedByUser: 'shoaib', gatePassByUser: 'shoaib' }, x || {}));
st([both()], [R]); ok('Saad planned, Shoaib loaded: at once the Plant Manager’s job, and it says why', /^Release\/\/nobody$/.test(jobs()), jobs());
as('fahim', 'Plant Manager'); run("approveRelease('D1')"); ok('...who can release it, marked as not reviewed', run('state.shipments[0].stage') !== 'loading' && run('state.shipments[0].noScReview') === true, said());
st([both()], [R]); as('shoaib', 'Warehouse'); run("reviewTruck('D1')"); ok('...a review is refused with the reason', !rv() && /Nobody is left to review this truck/.test(said()));
eq('its waiting time counts from the gate pass, not 2 hours later', String(run("truckClockStart({label:'Release',disp:{rows:[state.shipments[0]]}}).c")).slice(0, 16), run('truckReviewSince(state.shipments[0])').slice(0, 16));
st([both()], [R]); people([]); ok('the list of logins not loaded: the 2 hours stand', /^Review truck/.test(jobs()));
st([both()], [R]); people(ALL.concat([{ username: 'new', role: 'Warehouse' }])); ok('a third reviewer exists: it waits for them', /^Review truck/.test(jobs()));
st([both({ gatePass: '' })], [R]); ok('no gate pass yet: still the gate pass job', /^Gate Pass/.test(jobs()), jobs());
st([row('RUD2682401', { loadedByUser: 'shoaib' })], [R]); ok('only Shoaib worked on it: Saad’s job', /^Review truck/.test(jobs()));

/* 6. the plan keeps the name */
load(mod(s => { s.orders[2].erpSo = 'SAL-ORD-2026-00315'; })); as('zain', 'Supply Chain Officer');
run("openDispatch('O4'); dispLineToggle(0); Object.assign(dispForm,{transportType:'VAN-delivered',vehicle:'TLA 90',driver:'Akram',driverContact:'0300-1234567',dest:'Sundar',date:evToday()}); saveDispatch(); saveDispatch('read')");
eq('truck for 1 PO: the planner by name and login', run("[state.shipments.length,state.shipments[0].plannedBy,state.shipments[0].plannedByUser,state.shipments[0].by].join('|')"), '1|ZAIN|zain|Supply Chain Officer');
load(mod(s => { s.orders[2].erpSo = 'SAL-ORD-2026-00315'; })); as('zain', 'Supply Chain Officer'); run("mpStart('Syngenta'); mpLineToggle(mpForm.orders.findIndex(function(o){return o.po==='6595010664';}),0); mpGo(2); Object.assign(mpForm,{transportType:'VAN-delivered',vehicle:'TLA 90',driver:'Akram',driverContact:'0300-1234567',dest:'Sundar',date:evToday(),truckSize:TRUCK_SIZES[3].k}); mpGo(3); mpGo(4); mpCreate()");
eq('truck for several POs: the same', run("[state.shipments.length,(state.shipments[0]||{}).plannedByUser].join('|')"), '1|zain');

/* 7. records */
ok('Guide, notes, change log, D-467', /<h3>Which PO the truck is for<\/h3>/.test(html) && html.includes("'Which PO the truck is for':'R-076'") && html.includes('New on 23 Dec: which PO is the truck for?') && /ver:'2026-12-23g'/.test(html) && html.includes('"D-467"') && !/after 2 hours it comes to you to approve/.test(html));
report('Review truck: which PO is it for (2026-12-23g)');

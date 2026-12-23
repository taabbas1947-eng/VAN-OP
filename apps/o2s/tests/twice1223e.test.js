/* BUILD 2026-12-23e (D-465, R-075). Tahir, 23 Dec: option 2 for the same packing entered twice (E5). The 2 entries stand side by side; "It is the
   same one" saves nothing; "It was packed 2 times" needs a note, kept on the run. The whole app is loaded and the real sheets and save functions
   run, on the real pair of 16 Nov: Enrich, 3,520 Kg, 440 packs of 8 Kg, batch HG26049.
   Fails on the build before 23e. Run: node apps/o2s/tests/twice1223e.test.js */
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


const one = { id: 'P1', po: '6595010646', lid: 'E1', brand: 'Enrich', baseBatchId: 'H1', baseBatchNo: 'HG26049', brandBatchNo: 'HG26049', kg: 3520, packSize: 8, packs: 440, shipKg: 0, date: day, shift: 'Morning', incharge: 'Faisal Nadeem', by: 'Ali Raza', recordedAt: day + 'T13:09:57.421Z' };
const world = f => { const s = { orders: [ord('O1', '6595010646', [line('E1', { brand: 'Enrich', base: 'Potassium Humate', pack: 8, ordered: 450000, packed: 3520, produced: 3520, printPrice: 100 })])],
  batches: [{ id: 'H1', batchNo: 'HG26049', base: 'Potassium Humate', kind: 'base', plannedKg: 20000, actualKg: 20000, producedKg: 20000, packedKg: 3520, date: '2026-11-10', status: 'closed', coa: { overall: 'FIT' } }],
  packingLog: [JSON.parse(JSON.stringify(one))], shipments: [], inspections: [] }; if (f) f(s); return s; };
const enter = (x, f) => { load(world(f)); run("openPack('H1'); packForm.brand='Enrich'; renderPackModal(); packPickPO('O1|E1')"); w.__x = Object.assign({ kg: 3520, brandBatch: 'HG26049', shift: 'Morning', incharge: 'Faisal Nadeem', printedMfg: day.slice(0, 7), priceOk: true, price: 100, packDate: day }, x || {}); run('Object.assign(packForm,__x); __t.length=0; __cl=0; var __cm=__cm||closeModal; closeModal=function(){ __cl++; }; doPack();'); };
const runs = () => run('state.packingLog.length'), asks = () => /Is this the same packing\?/.test(sheet()), note = v => { w.__n = v; run('packForm.twinNote=__n'); };

/* 1. the stop */
enter(); ok('the same PO, batch, Kg and day: O2S asks which it is', asks() && runs() === 1, text().slice(0, 300) + said());
ok('both entries are shown, with the shift, the in-charge, the bag number, who and when', /Already saved 440 packs = 3,520 Kg Morning · Faisal Nadeem Bag number HG26049 Ali Raza, .* 18:09/.test(text()) && /You are entering now 440 packs = 3,520 Kg Morning · Faisal Nadeem Bag number HG26049 J N, not saved yet/.test(text()), text());
ok('...the product, the full PO and the base batch', /Enrich · PO 6595010646 · base batch HG26049/.test(text()));
ok('...and what 2 packings come to', /It was packed 2 times 880 packs = 7,040 Kg in all/.test(text()));
ok('no save button until it is answered', !/doPack\('read'\)|class="green"/.test(sheet()));
run("doPack('read')"); ok('...and a save from elsewhere is not taken', runs() === 1 && asks());

/* 2. it is the same one */
enter(); run("packTwinPick('pack','same')"); ok('the same one: the sheet closes and nothing is saved', runs() === 1 && run('__cl') === 1 && run('state.orders[0].lines[0].packed+" "+state.batches[0].packedKg') === '3520 3520');
ok('...and it says so', /Nothing was saved now\. The packing saved by Ali Raza at 18:09 stays as it is/.test(run('__t.join()')));

/* 3. packed 2 times */
enter(); run("packTwinPick('pack','two')"); ok('packed 2 times: a note is asked, with the rest of the read back and Save the second packing', /What was the second run\?/.test(text()) && /id="twNote"/.test(sheet()) && /Save the second packing/.test(text()) && /Mfg month on the bag/.test(text()) && runs() === 1);
ok('...the choice is marked', /class="pkc twc on" aria-pressed="true"/.test(sheet()));
run("doPack('read')"); ok('without a note: not saved, and it says why', runs() === 1 && /Write what this run was, in words/.test(text()));
note('  ok  '); run("doPack('read')"); ok('a note of 2 letters: not saved, and what was typed stays', runs() === 1 && /value="  ok  "/.test(sheet())); note('.....'); run("doPack('read')"); eq('...nor dots', runs(), 1);
note(' Second run after lunch '); run("doPack('read')"); eq('with a note: saved once, the note on the run', runs() + '|' + run('state.packingLog[0].secondRun+"|"+state.packingLog[0].kg'), '2|Second run after lunch|3520');
eq('the line and the batch count it once', run('state.orders[0].lines[0].packed+" "+state.batches[0].packedKg'), '7040 7040');
ok('the first run is not changed', !run('state.packingLog[1].secondRun') && run('state.packingLog[1].kg') === 3520);
run("doPack('read')"); eq('a second press of Save adds nothing', runs(), 2);
ok('the note is in the activity log', run('JSON.stringify(state.audit||[])').includes('second run: Second run after lunch') || run('JSON.stringify(state)').includes('second run: Second run after lunch'));

/* 4. a note is good only for the entry it was written for */
enter(); run("packTwinPick('pack','two')"); note('Second run after lunch'); run("packForm.readSig=''; renderPackModal(); packForm.kg=3200; doPack()");
ok('another quantity: the normal check page', /Check it before it is saved/.test(sheet()) && !asks()); run("doPack('read')"); eq('...saved with no note', runs() + ' ' + run('String(state.packingLog[0].secondRun)'), '2 undefined');
enter(); run("packTwinPick('pack','two')"); note('Second run after lunch'); run("packForm.readSig=''; renderPackModal(); doPack()"); ok('Go back and Pack again with nothing changed: the note is still there', /value="Second run after lunch"/.test(sheet()));
enter(); run("packTwinPick('pack','two')"); note('Second run after lunch'); run("state.packingLog.unshift(Object.assign({},state.packingLog[0],{id:'P2',by:'Majid'})); state.orders[0].lines[0].packed=7040; doPack('read')");
ok('somebody else saved the second one meanwhile: asked again, with both runs, and the note is empty', runs() === 2 && asks() && /It was packed 3 times 1,320 packs = 10,560 Kg/.test(text()) && !/twNote/.test(sheet()));
enter({}, s => { s.packingLog = []; }); ok('no first entry: the normal page', !asks()); run("state.packingLog.unshift(" + JSON.stringify(one) + "); doPack('read')"); ok('...the first entry arrives while the page is open: it asks, nothing is saved', runs() === 1 && asks());

/* 5. what is not the same packing */
const free = (name, x, f) => { enter(x, f); ok(name, !asks() && /Check it before it is saved/.test(sheet()), said()); };
free('another quantity', { kg: 3528 }); free('a reversed run', {}, s => { s.packingLog[0].reversed = true; }); free('a voided run', {}, s => { s.packingLog[0].void = true; });
free('another base batch', {}, s => { s.packingLog[0].baseBatchId = 'H9'; }); free('another day', {}, s => { s.packingLog[0].date = '2026-11-15'; }); free('another PO', {}, s => { s.packingLog[0].po = 'X'; s.packingLog[0].lid = 'X1'; });
enter({ shift: 'Morning', incharge: 'Faisal Nadeem' }, s => { s.packingLog[0].shift = 'Night'; }); ok('another shift is still asked, and the shift is shown', asks() && /Night · Faisal Nadeem/.test(text()));
enter({}, s => { s.packingLog[0].kg = 1520; s.packingLog[0].movedOut = [{ kg: 2000, toPo: 'Z' }]; }); ok('a run partly moved to another PO is compared on the Kg that were typed', asks() && /Already saved 440 packs = 3,520 Kg/.test(text()));
enter({}, s => { s.packingLog[0].by = '<img src=x>'; s.packingLog[0].incharge = '"><b>x'; }); ok('names are written as text, not as page code', asks() && !/<img src=x>/.test(sheet()) && !/"><b>x/.test(sheet()));

/* 6. Pack on a PO batch */
const pq = f => { load(world(s => { s.batches[0].kind = 'po'; s.batches[0].po = '6595010646'; s.batches[0].lineId = 'E1'; if (f) f(s); })); run("poBatchesForLine=function(){ return state.batches; }; pqMax=function(){ return 9999; }; openProdQty('O1','E1','H1'); Object.assign(pqForm," + JSON.stringify({ qty: 3520, shift: 'Morning', incharge: 'Faisal Nadeem', printedMfg: day.slice(0, 7), priceOk: true, price: 100, date: day }) + "); __t.length=0; submitProdQty()"); };
pq(); ok('Pack on a PO batch asks the same', asks() && runs() === 1, said()); run("packTwinPick('pq','two'); submitProdQty('read')"); ok('...and needs the note', runs() === 1 && /Write what this run was, in words/.test(text()));
run("pqForm.twinNote='Second run at night'; submitProdQty('read')"); eq('...then saves it with the note', runs() + '|' + run('state.packingLog[0].secondRun'), '2|Second run at night');
pq(); run("packTwinPick('pq','same')"); eq('...the same one saves nothing', runs(), 1);

/* 6b. what the 2 independent reviews found */
enter({ kg: 3520 }, s => { s.batches[0].actualKg = 5000; }); ok('a repeat that no longer fits the batch: refused, and it says the packing is already saved', runs() === 1 && /Only 185 whole packs[^]*The same packing is already saved \(Ali Raza, .* 18:09\)\. If this is the same one, close the sheet and do not save it/.test(run('__t.join()')));
run('packForm.kg=1480; doPack()'); ok('...the number is changed so that it fits: it still asks', asks() && /You first typed 440 packs = 3,520 Kg/.test(text()) && runs() === 1, text().slice(0, 300));
run("packPickPO('O1|E1'); packForm.packDate='2026-11-15'; packForm.packDateReason='late entry'; packForm.kg=1480; doPack()"); ok('...but not for another day', !asks());
enter({ price: 90 }); ok('first only the question; both choices are in the fixed bar at the bottom', /class="mf twf"><button type="button" class="pkc twc"/.test(sheet()) && !/The price typed/.test(text())); run("packTwinPick('pack','two')");
{ const h = sheet(), a = h.indexOf('The price typed is'), b = h.indexOf('id="twNote"'); ok('the other warnings stand above the note', a > 0 && a < b); }
enter(); run("state.packingLog[0].reversed=true; packTwinPick('pack','same')"); ok('the first entry was reversed meanwhile: the sheet stays open and says so', run('__cl') === 0 && /Check it before it is saved/.test(sheet()) && /The first entry was reversed a moment ago/.test(run('__t.join()')));
enter({ kg: 1520 }, s => { s.packingLog[0].kg = 1520; s.packingLog[0].movedOut = [{ kg: 2000, toPo: 'Z' }]; }); ok('what is left of a run after a move is not a repeat', !asks());
/* the repair of duplicates on load: a clash of 2 saves leaves the batch counting too little */
const clash = sr => { load(world(s => { s.batches[0].packedKg = 4320; s.orders[0].lines[0].packed = 7040; s.packingLog.push(Object.assign({}, one, { id: 'P2', secondRun: sr }), Object.assign({}, one, { id: 'P3', kg: 800, packs: 100 })); })); run('dedupePackingLots(state)'); return run("state.packingLog.map(function(p){ return p.id; }).join()"); };
eq('2 real runs, 1 with its note: the repair takes neither away', clash('Second run after lunch'), 'P1,P2,P3'); eq('...a copy with no note is still repaired', clash(undefined).split(',').length, 2);
const two = x => { load(world(s => { s.packingLog.push(Object.assign({}, one, { id: 'P2' }, x)); })); run('dedupePackingLots(state)'); return runs(); };
eq('the repair leaves 2 runs of different POs', two({ po: 'X2', lid: 'E2' }), 2); eq('...and of different days', two({ date: '2026-11-15' }), 2);
/* somebody else saves it while the page is open */
(async () => {
const net = f => { run("var __cf=__cf||nlTkCanFetch, __tf=__tf||tinyFresh; nlTkCanFetch=function(){ return true; }; __asked=0; $('modalBg').classList.contains=function(){ return __open; }; __open=true;"); w.__f = f; run('tinyFresh=function(){ __asked++; return Promise.resolve().then(__f); }'); };
const tick = () => new Promise(r => setTimeout(r, 5));
const none = s => { s.packingLog = []; s.orders[0].lines[0].packed = 0; s.batches[0].packedKg = 0; };
const theirs = "state=JSON.parse(JSON.stringify(state)); state.packingLog.unshift(" + JSON.stringify(one) + "); state.orders[0].lines[0].packed=3520; state.batches[0].packedKg=3520;";
enter({}, none); net(() => { run(theirs); return true; }); run("doPack('read')"); eq('Save asks the server first; nothing is saved yet', run('__asked') + ' ' + runs(), '1 0'); ok('...closing the tab now is warned about', run('saveUnsaved()') === true); run("doPack('read')"); eq('...a second press while it checks does nothing but say so', run('__asked') + ' ' + /Still checking the latest records/.test(run('__t.join()')), '1 true');
await tick(); ok('...a colleague saved it meanwhile: it asks, and nothing is saved', runs() === 1 && asks() && /Somebody else has just saved this packing/.test(run('__t.join()')), run('__t.join()'));
net(() => true); run("packTwinPick('pack','two')"); note('Second run after lunch'); run("doPack('read')"); await tick(); eq('...then saved once with its note, on the new records', runs() + '|' + run('state.packingLog[0].secondRun+"|"+state.orders[0].lines[0].packed'), '2|Second run after lunch|7040');
enter({}, none); net(() => true); run("doPack('read')"); await tick(); eq('nothing new on the server: saved once', runs(), 1);
enter({}, none); net(() => false); run("doPack('read')"); await tick(); eq('no internet: it is saved as before', runs(), 1);
enter({}, none); net(() => { throw new Error('x'); }); run("doPack('read')"); await tick(); eq('...also when the check breaks', runs(), 1);
enter({}, none); net(() => { run('__open=false'); return true; }); run("doPack('read')"); await tick(); eq('the sheet was closed while it checked: nothing is saved', runs(), 0);
enter({}, none); net(() => { run("packForm.readSig=''"); return true; }); run("doPack('read')"); await tick(); eq('...or Go back was pressed: nothing is saved', runs(), 0);
enter(); net(() => true); run("packTwinPick('pack','two')"); note('Second run after lunch'); run("doPack('read')"); await tick(); eq('packed 2 times, checked, saved once with the note', runs() + '|' + run('state.packingLog[0].secondRun'), '2|Second run after lunch');
pq(s => { s.packingLog = []; }); net(() => { run(theirs); return true; }); run("submitProdQty('read')"); await tick(); ok('Pack on a PO batch checks the same', runs() === 1 && asks());
enter({}, none); net(() => { run("packForm.readSig=''; renderPackModal(); doPack()"); return true; }); run("doPack('read')"); await tick(); eq('Go back, then Pack again while it checks: Yes, save it is needed again', runs(), 0);
net(() => true); run("doPack('read')"); await tick(); eq('...and then it is saved once', runs(), 1); ok('...the warning about closing the tab is off again', run('saveUnsaved()') === false);
run('nlTkCanFetch=__cf; tinyFresh=__tf;');

/* 7. where the note is read */
enter(); run("packTwinPick('pack','two')"); note('Second <run>'); run("doPack('read')");
const rows = () => JSON.parse(run('JSON.stringify(ppRows().filter(function(r){ return r.kind==="Packed"; }))'));
ok('the production and packing record shows it', rows().some(r => r.marks.some(m => m.t === 'Second run: Second <run>')));
run('state.packingLog[0].recordedAt=state.packingLog[1].recordedAt.replace("13:09:57","13:11:19"); __r=ppRows(); plsDoubles(__r)'); eq('...and it is not marked as looking doubled', run('__r.filter(function(r){ return r._dbl!=null; }).length'), 0);
run('state.packingLog[0].secondRun=undefined; __r=ppRows(); plsDoubles(__r)'); eq('...a repeat with no note still is', run('__r.filter(function(r){ return r._dbl!=null; }).length'), 1);
run("state.packingLog[0].secondRun='Second <run>'"); ok('Batch trace shows it, as text', /Second run, not a repeat: Second &lt;run&gt;/.test(run('bfxCell(state.packingLog[0].id)')));

/* 8. records */
ok('Guide, change log, D-465, R-075', /ver:'2026-12-23e'/.test(html) && html.includes('"id":"D-465"') && /'When the same packing is entered twice':'R-075'/.test(html) && html.includes('<h3>When the same packing is entered twice</h3>') && html.includes('New on 23 Dec: the same packing entered twice.'));
report('The same packing entered twice (2026-12-23e)');
})();

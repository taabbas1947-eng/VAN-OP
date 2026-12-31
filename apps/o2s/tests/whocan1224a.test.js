/* BUILD 2026-12-24a (D-470). Abdul Majid, 24 Dec, 2 cases: (1) HG26059 was planned at 3,000 instead of 30,000. Fix this sent it to the Production Manager,
   who may only change the opened date. (2) NU26002 was refused as already used, and Batch trace did not know it: it is on bags of Nutrivant Urea.
   The whole app is loaded and the real sheets run. Fails on the build before 24a. Run: node apps/o2s/tests/whocan1224a.test.js */
/* 2027-01-01: this file's records are dated 2026, so its clock stays on 24 Dec 2026 */
{ const R=Date, off=R.parse('2026-12-24T12:00:00+05:00')-R.now(); globalThis.Date=class extends R{ constructor(...a){ if(a.length) super(...a); else super(R.now()+off); } static now(){ return R.now()+off; } }; }
const vm = require('vm');
const H = require('./harness.js'); const { ok, report, html } = H; const eq = (n, g, want) => typeof want === 'object' ? H.eq(n, JSON.stringify(g), JSON.stringify(want)) : H.eq(n, g, want);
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
const w = app(), run = x => vm.runInContext(x, w), sheet = () => els.modal.innerHTML, text = h => String(h === undefined ? sheet() : h).replace(/<[^>]+>/g, ' ').replace(/ +/g, ' ');
const said = () => run('__t.splice(0).join(" // ")');
const day = run('evToday()'), fy = run('fyKey(evToday())');
const pk = (id, base, no, kg, x) => Object.assign({ id, baseBatchId: base, baseBatchNo: { B189: 'VU26189', B190: 'VU26190', HG: 'HG26059' }[base], brandBatchNo: no, brand: 'Nutrivant Urea', base: 'Sulfur Coated Urea', kg, date: day, po: '0254', lid: 'N1' }, x || {});
const world = () => ({ orders: [{ id: 'O1', po: '261200001', client: 'United', acknowledged: true, received: day, lines: [{ id: 'L1', brand: 'Numeric Ultra', base: 'Numeric Ultra', pack: 25, ordered: 25000, produced: 5000, rmStatus: 'full', packed: 0, dispatched: 0, delivered: 0 }] }],
  batches: [{ id: 'HG', batchNo: 'HG26059', kind: 'bulk', base: 'Potassium Humate', plannedKg: 3000, producedKg: 1200, packedKg: 0, status: 'open', openedDate: day, lots: [{ id: 'T1', lotNo: 'HG26059-L1', qty: 1200, date: day, shift: 'Morning', incharge: 'Bilal' }] },
    { id: 'HG60', batchNo: 'HG26060', kind: 'bulk', base: 'Potassium Humate', plannedKg: 1, producedKg: 0, status: 'open', openedDate: day, lots: [] },
    { id: 'NU1', batchNo: 'NU26001', kind: 'po', po: '261200001', lineId: 'L1', base: 'Numeric Ultra', brand: 'Numeric Ultra', plannedKg: 5000, producedKg: 5000, status: 'open', openedDate: day, lots: [] },
    { id: 'B189', batchNo: 'VU26189', kind: 'bulk', base: 'Sulfur Coated Urea', plannedKg: 7000, producedKg: 7000, packedKg: 6125, status: 'closed', openedDate: day, lots: [] },
    { id: 'B190', batchNo: 'VU26190', kind: 'bulk', base: 'Sulfur Coated Urea', plannedKg: 7000, producedKg: 7000, packedKg: 3875, status: 'closed', openedDate: day, lots: [] }],
  packingLog: [pk('P1', 'B189', 'NU26002', 6125), pk('P2', 'B190', 'NU26002', 3875)],
  fixAsks: [{ id: 'FA1', at: new Date().toISOString(), by: { name: 'Jawad Naseer', user: 'jawad', role: 'Production' }, type: 'batch', recId: 'HG', x: '', recLabel: 'Batch HG26059', door: 'Correct the batch', doorKey: 'value', what: 'A value on the batch is wrong', toRole: 'Production Manager', words: 'Batch was intended to be entered for 30,000', done: null, seenAt: null }] });
const load = f => { const s = world(); if (f) f(s); w.__st = s; run("var __k=__k||state; state=Object.assign({},__k,{shipments:[],inspections:[],productionLog:[],shiftEntries:[],prs:[],poMoves:[],nlCases:[],prodFixes:[],corrections:[],actionLog:[],audit:[]},JSON.parse(JSON.stringify(__st))); _plMemo=null;"); };
const as = (role, user, name) => { w.__u = { role, currentUser: { name, username: user, role } }; run('Object.assign(state,__u)'); };
const majid = () => as('Production Manager', 'majid', 'Abdul Majid'), fahim = () => as('Plant Manager', 'fahim', 'Fahim Asghar'), jawad = () => as('Production', 'jawad', 'Jawad Naseer');
const J = x => JSON.parse(run('JSON.stringify(' + x + ')'));

/* 1. the number that is already used */
load(); majid();
eq('NU26002: which product, which day, from which batches, and the next free number', run("batchUsedSay('NU26002',fyKey(evToday()))"), 'Batch # "NU26002" is already used: on bags of Nutrivant Urea, packed ' + run('tinyDay(evToday())') + ' from VU26189 and VU26190. Next free: NU26003.');
eq('a number on a batch', run("batchUsedSay('NU26001',fyKey(evToday()))"), 'Batch # "NU26001" is already used: Numeric Ultra, opened ' + run('tinyDay(evToday())') + '. Next free: NU26003.');
eq('the next free number skips every used one', run("batchNextFree('HG26059',fyKey(evToday()))"), 'HG26061');
load(s => { s.batches.push({ id: 'X', batchNo: 'nu 26003', base: 'Z', openedDate: day }); }); eq('...also one that only looks the same', run("batchNextFree('NU26002',fyKey(evToday()))"), 'NU26004');
eq('typed far below or above: it follows the last batch opened', [run("batchNextFree('HG26002',fyKey(evToday()))"), run("batchNextFree('HG26092',fyKey(evToday()))")], ['HG26061', 'HG26061']); eq('letters with no batch: after the number typed', run("batchNextFree('QQ26004',fyKey(evToday()))"), 'QQ26005'); eq('999 is not followed by 27000', run("batchNextFree('QQ26999',fyKey(evToday()))"), '');
eq('a counter without the year, or 6 digits: no guess', [run("batchNextFree('MAX-Z10507',fyKey(evToday()))"), run("batchNextFree('VT10450',fyKey(evToday()))"), run("batchNextFree('VP260016',fyKey(evToday()))")], ['', '', '']); eq('a number with a space: the good form', run("batchNextFree('HG 26059',fyKey(evToday()))"), 'HG26061'); eq('letters only: none', run("batchNextFree('ABC',fyKey(evToday()))"), '');
load(s => { s.packingLog.forEach(p => { p.reversed = true; }); }); ok('a reversed packing is said', /that packing was reversed\)\. Next free/.test(run("batchUsedSay('NU26002',fyKey(evToday()))")));
load(s => { s.batches[2].voided = true; }); ok('a voided batch is said', /\(voided\)\. Next free/.test(run("batchUsedSay('NU26001',fyKey(evToday()))")));
load(); majid(); run("may=function(){ return true; }"); els.pp_po = { value: 'O1' }; els.pp_line = { value: 'L1' }; els.nb_batch = { value: 'NU26002' }; run("__t.length=0; openBatch('po')"); ok('Open a batch says it (Majid, 24 Dec)', /on bags of Nutrivant Urea.*Next free: NU26003\./.test(said()));
eq('...and opens nothing', run('state.batches.length'), 5);
eq('all 6 screens that refuse a used number use the same words', (html.match(/toast\(batchUsedSay\(/g) || []).length, 6);

/* 2. Batch trace knows the number on the bag */
load(); run("rpBt='nu26002'"); let h = text(run('rpBatchTraceHTML()'));
ok('NU26002 is found: on bags, the product, the Kg and the batches', /is a number on bags, not a production batch: Nutrivant Urea , 10,000 Kg.*Made from VU26189, VU26190, shown below/.test(h), h.slice(0, 400)); ok('...and both traces are drawn', /VU26189 · /.test(h) && /VU26190 · /.test(h));
run("rpBt='NU2600'"); ok('close matches offer bag numbers too', /Close matches:.*NU26001.*NU26002/.test(text(run('rpBatchTraceHTML()'))));
run("rpBt='ZZ1'"); ok('nothing found is said', /No batch and no bags numbered/.test(run('rpBatchTraceHTML()')));
load(s => { s.packingLog.push(pk('P3', 'B189', 'HG26059', 100)); }); run("rpBt='HG26059'"); eq('a batch whose number is also on bags of another batch: said once (the 23c note)', (run('rpBatchTraceHTML()').match(/also on bags/g) || []).length, 1);
load(s => { s.packingLog.forEach(p => { p.reversed = true; }); }); run("rpBt='NU26002'"); ok('a number that is refused because of a reversed packing is found too', /Nutrivant Urea , packing reversed/.test(text(run('rpBatchTraceHTML()'))), text(run('rpBatchTraceHTML()')).slice(0, 300));
load(s => { s.packingLog[0].reversed = true; }); h = text(run('rpBatchTraceHTML()')); ok('...1 of 2 reversed: only the live one counts', /3,875 Kg.*Made from VU26190, shown below/.test(h), h.slice(0, 300));
load(s => { s.batches[2].voided = true; }); run("rpBt='NU26001'"); ok('a voided batch is said', /Batch NU26001 \(Numeric Ultra.* was voided\. Its number stays used/.test(text(run('rpBatchTraceHTML()'))));
load(s => { delete s.packingLog[0].baseBatchId; }); run("rpBt='NU26002'"); ok('a run without the batch id is matched by its number', /Made from VU26189, VU26190/.test(text(run('rpBatchTraceHTML()'))));
load(s => { s.packingLog.push(pk('P3', 'HG', 'HG26059', 100)); }); run("rpBt='HG26059'"); ok('bags of the batch itself: no note', !/is also on bags/.test(run('rpBatchTraceHTML()')));
load(s => { s.packingLog[0].brandBatchNo = "NU'2<b>"; }); run("rpBt=\"nu'2<b>\""); ok('a number with odd signs is escaped', !/NU'2<b>|nu'2<b>/.test(run('rpBatchTraceHTML()').replace(/value="[^"]*"/g, '')));

/* 3. who gets the ask */
load(); jawad(); let D = J("nlDoors('batch','HG').doors"); eq('Fix this on a batch: the plan goes to the Plant Manager, the date to the Production Manager', D.slice(0, 2).map(d => [d.k, d.toRole, d.right]), [['value', 'Plant Manager', false], ['opened', 'Production Manager', false]]);
majid(); eq('...the Production Manager: only the date is theirs', J("nlDoors('batch','HG').doors").slice(0, 2).map(d => d.right), [false, true]); fahim(); eq('...the Plant Manager: both', J("nlDoors('batch','HG').doors").slice(0, 2).map(d => d.right), [true, true]);
majid(); D = J("nlDoors('run','P1').doors"); eq('a packing run: the number on the bag goes to the Plant Manager', D.slice(0, 2).map(d => [d.k, d.toRole, d.right]), [['value', 'Production Manager', true], ['number', 'Plant Manager', false]]);

/* 4. the ask that already waits on Majid */
majid(); eq('it is on the Production Manager', J("nlActionItems().filter(function(i){ return i.fa==='FA1'; }).map(function(i){ return i.role; })"), ['Production Manager']);
run("nlFixAskOpen('FA1')"); ok('it says that this role cannot, and who can', /Your role cannot make this change/.test(text()) && /Send it to the Plant Manager/.test(text()) && (text().match(/Your role cannot/g) || []).length === 1, text()); ok('...an old ask can also mean the date: that sheet is theirs', /The day the batch was opened is wrong Open: Correct the batch/.test(text()), text());
run("nlFixPass('FA1','value')"); eq('sent on: it is on the Plant Manager, once', J("nlActionItems().filter(function(i){ return i.fa==='FA1'; }).map(function(i){ return i.role; })"), ['Plant Manager']); eq('...nothing on the batch changed', run('state.batches[0].plannedKg'), 3000);
run("__t.length=0; nlFixPass('FA1','value')"); ok('a second press does nothing', /is the Plant Manager/.test(said()) && run('state.fixAsks[0].passed.length') === 1);
fahim(); run("nlFixAskOpen('FA1')"); ok('the Plant Manager sees who sent it, and the sheet button', /Sent on by Abdul Majid to the Plant Manager/.test(text()) && /Open: Correct the batch/.test(text()), text());
run("openCorrect('batch','HG')"); ok('...the sheet has Planned', /Planned \(Kg\/L\)/.test(text()) && !/You cannot change/.test(text())); run("correctForm.vals.plannedKg='30000'; correctForm.reasonCode=CORRECT_REASONS[0].k; correctForm.reason='Planned 30,000, typed 3,000'; applyCorrect()"); eq('...30,000 is saved', run('state.batches[0].plannedKg'), 30000);
load(); jawad(); run("nlFixPass('FA1','value')"); eq('the asker cannot send it on', run('state.fixAsks[0].toRole'), 'Production Manager'); load(s => { s.fixAsks[0].doorKey = 'opened'; s.fixAsks[0].what = 'The day the batch was opened is wrong'; }); majid(); run("nlFixAskOpen('FA1')"); ok('a new ask shows only its own way', !/Your role cannot/.test(text()) && /Open: Correct the batch/.test(text())); run("nlFixPass('FA1')"); eq('an ask that is theirs stays', run('state.fixAsks[0].toRole'), 'Production Manager');

load(s => { s.fixAsks[0].at = '2026-01-05T08:00:00Z'; }); majid(); run("nlFixPass('FA1','value')"); ok('sent on: the clock starts again for the new role', J("nlActionItems().filter(function(i){ return i.fa==='FA1'; }).map(function(i){ return i.labAt; })")[0] > '2026-06');
load(s => { Object.assign(s.fixAsks[0], { type: 'run', recId: 'P1', recLabel: 'NU26002', door: 'Correct the packing run', what: 'A value on the run is wrong: the batch number, a date or the price on the pack' }); }); majid(); run("nlFixAskOpen('FA1')"); ok('an old ask on a packing run: both ways', /Open: Correct the packing run/.test(text()) && /Send it to the Plant Manager/.test(text()), text());
load(s => { s.packingLog[0].shipKg = 6125; s.packingLog[0].insKg = 6125; }); jawad(); ok('a shipped run: the number cannot be asked for, and why is said', J("nlDoors('run','P1').doors")[1].ok.length > 10, J("nlDoors('run','P1').doors")[1].ok);
load(s => { s.batches[0].kind = 'multi'; }); eq('a batch for several POs: the total Kg made is not promised', J("nlDoors('batch','HG').doors")[0].what, 'The batch number or the plan is wrong');

/* 5. Correct a record names what this person cannot change */
load(); majid(); run("openCorrect('batch','HG')"); ok('Majid, HG26059: the names and who can', /You cannot change: Batch #, Planned \(Kg\/L\), Produced \(Kg\/L\) \. Only the Plant Manager or the .* can\./.test(text()) && /Ask for it/.test(text()), text()); ok('...no value is shown', !/3,?000/.test(text()));
run("openCorrect('packingLot','P1')"); ok('a packing run too', /You cannot change: Brand batch # \(on the pack\), Mfg date, Expiry date/.test(text()), text());
run("openCorrect('packingLot','P1',['actualDate'])"); ok('a sheet opened for 1 field stays short', !/You cannot change/.test(text()));

/* 6. the Guide and the build */
load(); ok('the Guide says it', /next free<\/b> number, the one after the last batch opened with these letters \(24 Dec 2026\)/.test(html) && /Send it to<\/b> the right one/.test(html)); ok('changelog', /ver:'2026-12-24a'/.test(html));
process.exitCode = report('Used numbers, and who corrects a batch (2026-12-24a)') ? 1 : 0;

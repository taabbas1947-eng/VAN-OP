/* BUILD 2026-12-27g (D-496, R-098). Tahir, 27 Dec 2026: "Yes, keep them": O2S keeps every past year. The year-end reset is gone, every number goes on,
   and a batch number used in any year is refused. The whole app is loaded and the real functions run. Fails on the build before.
   Run: node apps/o2s/tests/newyear.test.js */
const vm = require('vm'), fs = require('fs'), path = require('path');
const H = require('./harness.js'); const { ok, report, html } = H; const eq = (n, g, want) => H.eq(n, typeof want === 'object' ? JSON.stringify(g) : g, typeof want === 'object' ? JSON.stringify(want) : want);
function stub() { const f = function () { return stub(); };
  return new Proxy(f, { get(t, k) { if (k === Symbol.toPrimitive || k === 'toString' || k === 'valueOf') return () => ''; if (k === 'length') return 0; if (k === 'then') return undefined;
    if (k === 'children' || k === 'childNodes') return []; if (k === 'value' || k === 'innerHTML' || k === 'textContent' || k === 'id') return ''; return stub(); }, set() { return true; }, apply() { return stub(); } }); }
const store = { getItem: () => null, setItem() {}, removeItem() {} };
const w = { console: { log() {}, warn() {}, error() {}, info() {} }, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0, queueMicrotask() {}, localStorage: store, sessionStorage: store,
  fetch: () => new Promise(() => {}), navigator: { userAgent: 't', onLine: true }, location: { href: 'http://x/o2s', pathname: '/o2s', search: '', hash: '', reload() {} }, history: { replaceState() {}, pushState() {} }, alert() {}, confirm: () => true, prompt: () => null,
  Blob: function () {}, URL: { createObjectURL: () => '', revokeObjectURL() {} }, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }), getComputedStyle: () => stub(), Chart: function () { return stub(); } };
w.document = new Proxy({}, { get(t, k) { if (k === 'querySelectorAll') return () => []; if (k === 'querySelector') return () => null; return stub(); }, set() { return true; } });
w.window = w; w.self = w; vm.createContext(w);
const re = /<script(?![^>]*\bsrc=)(?![^>]*id="sysdocData")[^>]*>([\s\S]*?)<\/script>/g; let m; while ((m = re.exec(html))) { try { vm.runInContext(m[1], w); } catch (e) {} }
const run = x => vm.runInContext(x, w), J = x => JSON.parse(run('JSON.stringify(' + x + ')'));
const load = s => { w.__s = JSON.stringify(Object.assign({ orders: [], batches: [], packingLog: [], shipments: [], samples: [], complaints: [], bagAllows: [], masters: {} }, s)); run('state=Object.assign({},state,JSON.parse(__s))'); };
const on = d => { w.__d = d; run('TODAY=new Date(__d+"T09:00:00Z"); evToday=function(){ return __d; };'); };

/* 1. the reset is gone, and Back Office says so */
ok('no reset function and no button', !/function startNewYearClean|onclick="startNewYearClean/.test(html) && !/RESET TO ZERO/.test(H.grab('boDangerHTML')));
run("state=state||{}; state.role='COO'"); const bo = run('boDangerHTML()');
ok('Download, Import opening POs and Restore stay', /exportStateJSON\(\)/.test(bo) && /importGoLivePOs\(\)/.test(bo) && /importSnapshotStart\(\)/.test(bo));
ok('...and it says a new year needs no button', /A new financial year needs no button/.test(bo));

/* 2. a batch number is used once, whatever the year */
const B = (id, no, d, x) => Object.assign({ id, batchNo: no, base: 'Sulfur Coated Urea', brand: 'Sulfur Coated Urea', openedDate: d, status: 'open', lots: [] }, x || {});
const P = (id, no, d, brand, from) => ({ id, brandBatchNo: no, date: d, brand, kg: 10, baseBatchId: from || 'b9', baseBatchNo: 'HG27001' });
load({ batches: [B('b1', 'VU27010', '2027-03-10'), B('b2', 'VU27011', '2027-06-30')], packingLog: [P('p1', 'NU27005', '2027-05-02', 'Nutrivant Urea')] }); on('2027-07-05');
const FY = "fyKey('2027-07-05')";
eq('5 July is the new financial year', run(FY), '2027-28');
eq('a number of March is refused in July', J("batchOwnerInFY('VU27010'," + FY + ')'), { kind: 'base', baseId: 'b1' });
eq('...and one that is only on bags', J("batchOwnerInFY('NU27005'," + FY + ')'), { kind: 'brand', baseId: 'b9' });
eq('a new number is free', run("batchOwnerInFY('VU27012'," + FY + ')'), null);
eq('the batch itself does not refuse its own number', run("batchOwnerInFY('VU27010'," + FY + ",'b1')"), null);
eq('one that only looks the same is found too', run("batchNearMatch('vu 27010'," + FY + ')'), 'VU27010');
const say = run("batchUsedSay('VU27010'," + FY + ')');
ok('the refusal says which batch, when, and the next free number of the series', /is already used: Sulfur Coated Urea, opened .*Next free: VU27012\./.test(say) && !/financial year/.test(say));
eq('next free on 1 July goes on from June', run("batchNextFree('VU27010'," + FY + ')'), 'VU27012');

/* 3. the number on the bag */
on('2027-08-01'); load({ batches: [B('b1', 'VU27010', '2027-03-10'), B('b9', 'HG27001', '2027-02-01', { base: 'Potassium Humate' })], packingLog: [P('p1', 'NU27005', '2027-05-02', 'Nutrivant Urea')] });
eq('the number of another product, packed last financial year: refused', (J("bagTakenBy('NU27005','Other Brand','b1','2027-08-01')") || {}).kind, 'brand');
eq('the number of another base batch of last financial year: refused', (J("bagTakenBy('VU27010','Nutrivant Urea','b9','2027-08-01')") || {}).kind, 'base');
eq('its own brand goes on with its number', run("bagTakenBy('NU27005','Nutrivant Urea','b9','2027-08-01')"), null);
eq('its own base batch number stays right after 1 July', run("bagTakenBy('VU27010','Sulfur Coated Urea','b1','2027-08-01')"), null);
eq('a number correction looks at every year too', J("bfxChecks({id:'px',date:'2027-08-01',brand:'Other Brand',baseBatchId:'b1'},'NU27005')").block.length, 1);

load({ batches: [B('b1', 'VU27010', '2027-03-10'), B('b9', 'HG27001', '2027-02-01')], packingLog: [Object.assign(P('p1', 'VAN7KE001', '2027-06-25', 'Wrong Brand'), { reversed: true })] });
eq('a reversed packing run does not hold its number', run("bagTakenBy('VAN7KE001','Right Brand','b1','2027-07-05')"), null);

/* 3b. Correct a record, the real save */
run("render=function(){}; save=function(){}; closeModal=function(){}; correctAllowed=correctCanAmend=correctFieldOK=function(){ return true; }; __t=[]; toast=function(x){ __t.push(String(x)); }; can=function(){ return true; };");
const fix = (type, id, k, v) => { w.__f = { type, id, op: 'AMEND', reasonCode: 'TYPO', reason: 'the number was typed wrong on the sheet', vals: { [k]: v } }; run('__t=[]; correctForm=JSON.parse(' + JSON.stringify(JSON.stringify(w.__f)) + ')'); try { run('applyCorrect()'); } catch (e) { w.__t.push('ERR ' + e.message); } return J('__t').join(' '); };
const two = () => load({ corrections: [], batches: [B('b1', 'VU27010', '2027-03-10'), B('b2', 'VU27020', '2027-07-02')], packingLog: [P('p1', 'NU27005', '2027-05-02', 'Nutrivant Urea'), P('p2', 'ZZ27001', '2027-07-05', 'Other Brand', 'b2')] });
two(); let said = fix('batch', 'b2', 'batchNo', 'VU27010');
ok('Correct a batch refuses the number of a batch of last financial year  [' + said.slice(0, 90) + ']', /is already used/.test(said) && run('state.batches[1].batchNo') === 'VU27020');
two(); said = fix('batch', 'b2', 'batchNo', ' VU27021 '); eq('...and takes a free one, without the spaces', run('state.batches[1].batchNo'), 'VU27021');
two(); said = fix('packingLot', 'p2', 'brandBatchNo', 'NU27005');
ok('Correct a packing run refuses the number of another product  [' + said.slice(0, 90) + ']', /already used by a different brand/.test(said) && run('state.packingLog[1].brandBatchNo') === 'ZZ27001');

/* 4. 2 people, the same number: found whatever the dates */
load({ batches: [B('b1', 'VU27010', '2027-06-30'), B('b2', 'VU27010', '2027-07-01')] });
ok('the same number on 2 batches, 30 June and 1 July', J("mergeDupNumbers({batches:[{id:'b1'}],shipments:[],orders:[]})").some(x => /^Batch number VU27010 was given to 2 batches/.test(x)));

/* 5. papers go on from the last number */
load({ shipments: [{ id: 's1', dispId: 'd1', dc: '5363', gatePass: 'GP-0283', date: '2027-06-30' }], samples: [{ dispatch: { gatePass: 'GP-0230' } }], complaints: [{ id: 'c1', no: 'CMP-0007' }] });
eq('the next DC, gate pass and complaint after 1 July', J('[nextDCNo(),nextGatePassNo(),cmpNextNo()]'), ['5364', 'GP-0284', 'CMP-0008']);

/* 6. the server refuses a year-end reset from a page opened before this build */
(async () => {
  const make = require('../o2s-statesafe.js'), body = n => ({ orders: Array.from({ length: n }, (_, i) => ({ id: 'O' + i })), batches: [], shipments: [], masters: {} });
  const safe = make({ store: { getState: async () => ({ rev: 1, data: body(112) }) }, q: null, log() {} });
  const old = body(0); old._wholeReplace = { at: '2027-07-01T05:00:00.000Z', why: 'Year-end reset' };
  ok('an old page cannot empty the orders', /remove 112 of the 112 orders/.test(await safe.check(old) || ''));
  const imp = body(0); imp._wholeReplace = { at: '2027-07-01T05:00:00.000Z', why: 'Import a snapshot' };
  eq('Import a snapshot still works', await safe.check(imp), null);

  /* 7. Guide, notes, change log and documents */
  const g = run('guideRules()'), t = String(typeof g === 'string' ? g : JSON.stringify(g));
  ok('the Guide has the rule, and the number of the rule', /A new financial year<\/h3>/.test(html) && run("SYSDOC_RULE_IDS['A new financial year']") === 'R-098');
  ok('no text still says a batch number is checked for 1 year only', !/another brand<?\/?b?>? this year|already used<\/b> this financial year|already used this financial year \(1 Jul/.test(html.slice(html.indexOf('function guideRules')).split('SYSDOC_DATA_START')[0]));
  ok('people are told on their own screen', /id:'2026-12-27g', name:'Batch numbers and the new year'/.test(html));
  const d = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'docs', 'System Documentation', 'decisions.json'), 'utf8'));
  ok('no part of the System Documentation in use says it either', ['flows', 'logic', 'dataflows'].every(f => !/base batch this year|number this year|batch numbers used this financial year/.test(fs.readFileSync(path.join(__dirname, '..', 'docs', 'System Documentation', f + '.json'), 'utf8'))));
  ok('D-496 is written', d.items.some(i => i.id === 'D-496'));
  process.exitCode = report('newyear.test.js') ? 1 : 0;
})();

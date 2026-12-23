/* BUILD 2026-12-23a (D-461, R-072). Tahir, 23 Dec: option 2 for the COA sheet. What looks wrong is answered by the analyst before the COA is sent,
   and every signer reads the point and the answer. The whole app is loaded and the real submit, review, approve and deviation run, on figures
   like HG26043-L1 (humic acid and K2O swapped).
   Fails on the build before 23a. Run: node apps/o2s/tests/coaread1223a.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, report, html } = H; const eq = (n, a, b) => H.eq(n, JSON.stringify(a), JSON.stringify(b));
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
const w = app(), run = x => vm.runInContext(x, w), fs = () => els.coaFS.innerHTML;
const text = () => fs().replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/ +/g, ' ');
const said = () => run('__t.splice(0).join(" // ")');
const day = run('evToday()');
const T = (ha, k2o, moist, x) => [['Physical', 'Color', 'Black', 'Black'], ['Physical', 'Moisture', '<15%', moist], ['Chemical', 'HA', '≥40%', ha], ['Chemical', 'K2O*', '≥7%', k2o]].map(r => ({ g: r[0], test: r[1], spec: r[2], method: 'm', mu: '-', result: r[3], remark: 'FIT' })).concat(x || []);
const past = (i, ha, k2o, x) => ({ id: 'P' + i, batchNo: 'HG2600' + i, base: 'Potassium Humate', kind: 'base', openedDate: '2026-11-0' + i, lots: [{ id: 'PL' + i, lotNo: 'HG2600' + i + '-L1', qty: 5000, date: '2026-11-0' + i,
  coa: Object.assign({ status: 'approved', overall: 'FIT', item: 'Potassium Humate', batchNo: 'HG2600' + i + '-L1', qcNo: 'SF000' + i, analyst: { name: 'M', date: '2026-11-0' + i + ' 10:00' }, tests: T(ha, k2o, '13.1%') }, x || {}) }] });
const std = () => T('', '', '').map(r => ({ g: r.g, test: r.test, spec: r.spec, method: r.method, mu: r.mu }));
const base = () => ({ batches: [past(1, '41.2%', '7.2%'), past(2, '40.9%', '7.4%'), past(3, '41.6%', '7.3%'), past(4, '42.0%', '7.1%'), past(5, '41.1%', '7.5%'), past(6, '7.2%', '41.0%'),
  { id: 'N', batchNo: 'HG26043', base: 'Potassium Humate', kind: 'base', openedDate: '2026-12-01', lots: [{ id: 'NL', lotNo: 'HG26043-L1', qty: 4750, date: '2026-12-01' }] }] });
const load = f => { const s = base(); if (f) f(s); w.__s = JSON.parse(JSON.stringify(s)); w.__std = std(); run("state.batches=__s.batches; state.orders=[]; state.audit=[]; state.masters.labTemplates={'Potassium Humate':__std}; state.masters.products=[{brand:'Humi Grow',base:'Potassium Humate'},{brand:'Vital Urea',base:'Sulfur Coated Urea'}]; coaForm={}; srvUpToDate=async function(){return true;}; __t.length=0;"); };
const as = (role, name) => { w.__r = [role, name]; run("state.role=__r[0]; state.currentUser={name:__r[1],username:__r[1].toLowerCase(),role:__r[0]}; __cov=null;"); };
const open = () => run("openBatchCOA('N','NL')");
const coa = () => run("state.batches.find(function(b){return b.id==='N';}).lots[0].coa");
const pts = () => run("coaPoints(coaCtx(),coaForm).map(function(p){return (p.fix?'!':(p.ask?'?':'-'))+p.t+(p.d?' ['+p.d+']':'');})");
const draft = (ha, k2o, moist) => { as('Lab Rep', 'Mursleen'); open(); w.__v = ['Black', moist || '13.05%', ha, k2o]; run("coaForm.tests.forEach(function(t,i){ coaTest(i,'result',__v[i]); if(!coaForm.tests[i].remark) coaTest(i,'remark','FIT'); }); ['sampledBy','temp','humidity'].forEach(function(f){ coaSet(f,'x'); }); coaSet('qcNo','SF0300');"); };
const submit = () => run('coaSubmitAnalyst()');
const ans = async why => { w.__y = why; run("coaForm._chkPts.forEach(function(p,i){ if(p.ask){ coaChkYes(i); coaForm._chk.why[p.sig]=__y; } })"); await run('coaChkSend()'); };
const labels = () => run("coaPoints(coaCtx(),coaForm)").map(p => p.t);
const std1 = () => run("JSON.stringify(state.masters.labTemplates['Potassium Humate'].map(function(r){return r.test+r.spec;}))");
(async () => {
  /* 1. E27: FIT follows the number */
  load(); draft('7.16%', '40.71%', '18.81%');
  eq('outside the limit is UNFIT', run('coaForm.tests[2].remark'), 'UNFIT');
  run("coaTest(2,'remark','FIT')"); eq('...and FIT by hand does not stick', run('coaForm.tests[2].remark'), 'UNFIT'); ok('...and says what to do', /stays UNFIT.*Plant Manager/.test(said()));
  run("coaTest(2,'remark','No Result')"); eq('...nor No Result over a number outside the limit', run('coaForm.tests[2].remark'), 'UNFIT');
  run("coaTest(2,'spec','≥5%')"); eq('a changed limit is judged again', run('coaForm.tests[2].remark'), 'FIT'); run("coaTest(2,'spec','≥40%')"); eq('...and back', run('coaForm.tests[2].remark'), 'UNFIT');
  const hard = s => run('coaHardSpec(' + JSON.stringify(s) + ')');
  eq('limits that read one way', ['<15%', '≥40%', '1.35-1.45 g/cm3', '1.27-1.33 g/cm³', '<=1.5%', '>70%'].map(hard), [true, true, true, true, true, true]);
  eq('limits that are a guess', ['8%', '7 ± 0.5', 'Black', '-', '≥8 ≤11', ''].map(hard), [false, false, false, false, false, false]);
  eq('UNFIT by hand on a good number is allowed', run("(function(){var r={test:'HA',spec:'≥40%',result:'41%',remark:'UNFIT'};coaForce(r);return r.remark;})()"), 'UNFIT');

  /* 2. E28: usual, swapped, the decimal point */
  eq('1 old swapped COA does not widen the usual range', run("(function(){var u=coaUsual(coaPast(coaCtx(),coaForm),'Potassium Humate','HA');return [u.lo,u.hi,u.n];})()"), [40.9, 41.6, 6]);
  ok('swapped results are 1 question with both usual ranges', pts().some(p => /^\?HA 7.16% and K2O 40.71% look swapped \[Usual: HA 40.9 to 41.6, K2O 7.2 to 7.5\]/.test(p)), pts());
  eq('...not also 2 questions of far from usual', pts().filter(p => /(HA|K2O).* is far from usual/.test(p)).length, 0);
  load(); draft('41.0%', '73.1%'); ok('a slipped decimal point', pts().some(p => /^\?K2O 73.1% is far from usual \[Usual: 7.2 to 7.5. Check the decimal point\]/.test(p)), pts());
  load(); draft('41.0%', '7.3%'); eq('a usual COA has no point', pts(), []);
  load(s => { s.batches = s.batches.filter(b => /P1|P2|N/.test(b.id)); }); draft('41.0%', '73.1%'); eq('under 3 results there is no usual', pts(), []);
  load(s => { s.batches.slice(0, 6).forEach(b => { b.lots[0].coa.repOf = { lotId: 'x' }; }); }); draft('41.0%', '73.1%'); eq('copied certificates do not count as results', pts(), []);
  eq('spellings of 1 test', run("[coaLoose('N *'),coaLoose('Total N*'),coaLoose('Nitrogen *'),coaLoose('Water Soluble K2O *'),coaLoose('K2O*')]"), ['n', 'n', 'n', 'k2o', 'k2o']);

  /* 3. E29: from the lot */
  load(s => { s.batches[6].lots[0].coa = { status: 'draft', item: 'Potassium Humate', batchNo: 'HG99-L9', quantity: '10 Liter', tests: T('41.0%', '7.3%', '13%') }; }); as('Lab Rep', 'Mursleen'); open();
  eq('batch and quantity come from the lot, the unit is kept', run('[coaForm.batchNo,coaForm.quantity]'), ['HG26043-L1', '4,750 L']);
  ok('the batch number cannot be typed', /disabled title="It comes from the lot" value="HG26043-L1"/.test(fs()));
  ok('the item is a choice of this product\'s names', /<option selected>Potassium Humate<\/option><option >Humi Grow<\/option>/.test(fs()) && !/Vital Urea<\/option>/.test(fs()));
  load(); draft('41.0%', '7.3%'); run("coaSet('qcNo','SF 0002')"); ok('a Q.C. No. of another batch', pts().some(p => /^\?Q.C. No. SF 0002 is also on batch HG26002/.test(p)), pts());
  run("coaSet('qcNo','SF0300'); coaSet('dateOfTest','2026-11-20')"); ok('tested before the lot was made', pts().some(p => /^\?Date of test 2026-11-20 is before the lot was made, 2026-12-01/.test(p)), pts());
  run("coaSet('dateOfTest','2030-01-01')"); ok('a date to come must be corrected', pts().some(p => /^!Date of test 2030-01-01 has not come yet/.test(p)), pts());
  await submit(); ok('...the page has no Yes, send it', /has not come yet/.test(fs()) && !/coaChkSend/.test(fs())); await run('coaChkSend()'); eq('...and sending is refused', coa().status, 'draft');

  /* 4. the check page */
  load(); draft('7.16%', '40.71%', '18.81%'); await submit();
  ok('Submit opens the check page, nothing is sent', /Check it before it is sent/.test(fs()) && coa().status === 'draft');
  ok('...with 2 to look at, and UNFIT told', /2 to look at/.test(text()) && /Moisture 18.81% is far from usual/.test(fs()) && /Outside its limit of &lt;15%, so UNFIT/.test(fs()), text());
  await run('coaChkSend()'); ok('an unanswered point stops it', coa().status === 'draft' && /press It is right/.test(said()));
  run('coaChkYes(0)'); run("coaForm._chk.why[coaForm._chkPts[0].sig]='.....'"); await run('coaChkSend()'); ok('dots are no answer', coa().status === 'draft' && /how you know/.test(said()));
  run("coaForm._chk.why[coaForm._chkPts[0].sig]='<b>tested</b> 2 times'"); run('coaChkBack()'); ok('Go back shows the sheet again', /QUALITY ANALYSIS REPORT/.test(fs()));
  run("coaTest(2,'result','7.20%')"); await submit(); ok('a changed value is asked again', coa().status === 'draft' && /HA 7.20%/.test(fs()) && !/coaWhy_0/.test(fs()));
  run('coaFSClose()'); open(); ok('Close does not lose the answers typed', run('Object.keys(coaForm._chk.why).length') > 0);
  run("coaTest(2,'result','7.16%')"); await submit(); await ans('<b>tested</b> 2 times');
  eq('answered: it goes to the Plant Manager', coa().status, 'failed');
  eq('the answer is on the record, in the analyst\'s name', [coa().odd.length, coa().odd[0].why, coa().odd[0].by], [2, '<b>tested</b> 2 times', 'Mursleen']);
  eq('nothing of the page itself is saved', Object.keys(coa()).filter(k => k[0] === '_'), []);

  /* 5. the signers */
  as('Plant Manager', 'Fahim'); open(); ok('the Plant Manager reads the point and the answer', /2 things to look at before you sign/.test(text()) && /look swapped/.test(text()) && /Mursleen: “It is right, /.test(text()) && /I have read these, approve as deviation/.test(text()));
  ok('typed text is shown as text', !/<b>tested<\/b>/.test(fs())); ok('the count of the others is right', /The other 1 test has nothing to point out/.test(text()));
  w.prompt = () => 'customer agreed'; run('coaDeviation()'); eq('deviation recorded with what was read', [coa().status, coa().deviationBy.oddRead], ['analysed', 2]);
  as('AQCM', 'Masab'); open(); ok('the AQCM reads it too, with the deviation', /look swapped/.test(text()) && /accepted by Fahim: “customer agreed”/.test(text()));
  run("state.batches[0].lots[0].coa.qcNo='SF0300'"); run('coaReview()'); ok('a new point while the sheet is open is read first', coa().status === 'analysed' && /Read it again/.test(said()) && /is also on batch HG26001/.test(text()) && /Not answered by the analyst/.test(text()));
  run('coaReview()'); eq('...then it can be signed', [coa().status, coa().reviewer.oddRead], ['reviewed', 3]);
  as('QCM', 'Himayat'); open(); run('coaApprove()'); eq('approved', [coa().status, coa().approver.oddRead], ['approved', 3]);
  open(); ok('an approved COA keeps the answer in view', /Read before it was signed/.test(text())); 
  ok('the printed certificate never carries it', !/\.odd|look swapped|coaSignBox/.test(H.grab('printCOA')));
  run("CORRECT_ENTITY.coa.doSupersede(coaCtx('N','NL'),'wrong results typed')"); ok('a re-issue starts without the old answers', coa().status === 'draft' && !coa().odd);

  /* 6. a clean COA, and one sent before this build */
  load(); draft('41.0%', '7.3%'); await submit(); eq('nothing odd: no page, straight to the AQCM', [coa().status, coa().odd], ['analysed', undefined]);
  as('AQCM', 'Masab'); open(); ok('...and the sheet as before', !/coabox/.test(fs()) && /Review &amp; forward to QCM/.test(fs()));
  load(); draft('41.0%', '7.3%', '15.0%'); await submit(); eq('a plain UNFIT opens no page', coa().status, 'failed');
  load(s => { s.batches[6].lots[0].coa = { status: 'reviewed', overall: 'FIT', item: 'Potassium Humate', batchNo: 'HG26044-L1', qcNo: 'Q9', dateOfTest: '2026-12-02', analyst: { name: 'M' }, tests: T('41%', '7.3%', '13%') }; });
  as('QCM', 'Himayat'); open(); ok('a COA sent earlier that names another lot', /This COA names HG26044-L1, the lot is HG26043-L1/.test(text()) && /Not answered by the analyst/.test(text()));

  /* 7. E30: limits and tests */
  const s0 = (load(), std1()); draft('33%', '7.3%'); run("coaTest(2,'spec','≥30%'); coaDelRow(3)");
  ok('a changed limit and a removed test are asked', pts().some(p => /^\?Limit of HA is ≥30%, the saved limit is ≥40%/.test(p)) && pts().some(p => /^\?The test K2O is not on this COA/.test(p)), pts());
  await submit(); await ans('customer asked');
  eq('sent, and the saved list is untouched', [coa().status, std1()], ['analysed', s0]);
  as('AQCM', 'Masab'); open(); ok('the AQCM has no tick box', !/_std/.test(fs())); run('coaReview()'); as('QCM', 'Himayat'); open(); ok('the QCM has it, not ticked', /<input type="checkbox"  onchange="coaForm._std=this.checked">/.test(fs()));
  const keep = JSON.stringify(coa()); run('coaApprove()'); eq('approved without the tick: the list stays', [coa().status, std1()], ['approved', s0]);
  w.__c = JSON.parse(keep); run("state.batches.find(function(b){return b.id==='N';}).lots[0].coa=__c;"); open(); run('coaForm._std=true; coaApprove()'); eq('with the tick: the next lots use it', JSON.parse(std1()), ['ColorBlack', 'Moisture<15%', 'HA≥30%']);
  load(); draft('41%', '7.3%'); run("coaTest(1,'spec','< 15.0 %')"); eq('the same limit typed another way is no change', pts(), []);
  load(); run("state.masters.labTemplates={}"); as('Lab Rep', 'Mursleen'); open(); w.__n = T('41%', '7.3%', '13%'); run("coaForm.tests=__n; ['sampledBy','temp','humidity','qcNo'].forEach(function(f){coaSet(f,'x9');})"); await submit();
  eq('the first COA of a product starts its list', [coa().status, JSON.parse(std1()).length], ['analysed', 4]);

  ok('...and the same lot may still correct it before approval', (run("state.masters.labSeed")||{})['Potassium Humate'] === 'NL');
  as('AQCM', 'Masab'); open(); run('coaSendBackOpen()'); run("coaForm._sb.note='The HA limit is 40, not 4'; coaSendBack()"); as('Lab Rep', 'Mursleen'); open(); run("coaTest(2,'spec','≥39%')"); eq('...no question about its own first list', labels().filter(x => /Limit/.test(x)), []);
  await submit(); eq('...and the list follows', [coa().status, JSON.parse(std1())[2]], ['analysed', 'HA≥39%']);
  as('AQCM', 'Masab'); open(); run('coaReview()'); as('QCM', 'Himayat'); open(); run('coaApprove()'); eq('...after the approval only the tick changes it', [coa().status, run("state.masters.labSeed['Potassium Humate']") || null], ['approved', null]);

  /* 7b. another name of the product brings its own limits */
  const two = () => { load(); w.__h = std().map(r => Object.assign({}, r, { spec: r.test === 'HA' ? '≥45%' : r.spec })); run("state.masters.labTemplates['Humi Grow']=__h"); };
  two(); draft('41%', '7.3%'); run("coaItem('Humi Grow')"); eq('the limits of the name picked are loaded, the result stays and is judged again', run('[coaForm.item,coaForm.tests[2].spec,coaForm.tests[2].result,coaForm.tests[2].remark]'), ['Humi Grow', '≥45%', '41%', 'UNFIT']);
  two(); draft('41%', '7.3%'); run("coaSet('item','Humi Grow')"); ok('limits of the bulk under that name are asked', labels().some(x => /^Limit of HA is ≥40%, the saved limit is ≥45%/.test(x)), labels());
  await submit(); await ans('customer asked'); as('AQCM', 'Masab'); open(); run('coaReview()'); as('QCM', 'Himayat'); open();
  ok('the tick box says exactly what changes', /for the next COAs named Humi Grow: HA ≥40% instead of ≥45%/.test(text()), text().slice(0, 900)); run('coaApprove()'); eq('...and without the tick that list stays', run("state.masters.labTemplates['Humi Grow'][2].spec"), '≥45%');
  load(); draft('41%', '7.3%'); run("coaForm.tests.push({g:'Chemical',test:'Lead',spec:'≤5',result:'1',remark:'FIT'}); coaPersistDraft()"); await submit(); as('AQCM', 'Masab'); open(); run('coaReview()'); as('QCM', 'Himayat'); open(); ok('a new test is named beside the tick', /new test Lead ≤5/.test(text()));
  load(s => { s.batches[6].lots[0].coa = { status: 'draft', item: 'Humi Grow ', batchNo: 'x', quantity: '1 Kg', tests: T('41%', '7.3%', '13%') }; }); as('Lab Rep', 'Mursleen'); open(); ok('a name saved with a space still matches the choice', /<option selected>Humi Grow<\/option>/.test(fs()));

  /* 7c. nobody signs past the Plant Manager; the Plant Manager can send it back */
  const inflight = (st, x) => load(s => { s.batches[6].lots[0].coa = Object.assign({ status: st, overall: 'FIT', item: 'Potassium Humate', batchNo: 'HG26043-L1', qcNo: 'Q9', dateOfTest: '2026-12-02', analyst: { name: 'M' }, tests: T('39%', '7.3%', '13%') }, x || {}); });
  inflight('analysed'); as('AQCM', 'Masab'); open(); ok('outside its limit but marked FIT is told', /HA 39% is outside its limit of ≥40% but marked FIT/.test(text()), text().slice(0, 500));
  run('coaReview()'); eq('...and cannot be forwarded', coa().status, 'analysed'); ok('...with the way out', /Send it back/.test(said()));
  inflight('reviewed'); as('QCM', 'Himayat'); open(); run('coaApprove()'); eq('...nor approved', coa().status, 'reviewed');
  inflight('reviewed', { deviation: true, deviationNote: 'agreed' }); open(); run('coaApprove()'); eq('...but with the decision it can', coa().status, 'approved');
  load(); draft('41%', '7.3%'); await submit(); as('AQCM', 'Masab'); open(); run("(function(){var r=state.batches[6].lots[0].coa.tests[2]; r.result='40.5%';})(); coaReview()"); ok('a result changed while the sheet was open is read first', coa().status === 'analysed' && /Read it again/.test(said()));
  load(); draft('4.1%', '7.3%'); ok('a slip of the decimal point that makes it UNFIT is asked', run("coaPoints(coaCtx(),coaForm)").some(p => p.ask && /^HA 4.1% is far from usual/.test(p.t) && /Check the decimal point/.test(p.d)));
  await submit(); await ans('tested 2 times'); as('Plant Manager', 'Fahim'); open(); ok('the Plant Manager has Send back to the analyst', /Send back to the analyst/.test(text())); run('coaSendBackOpen()'); ok('...with a note box', /coaSbNote/.test(fs())); run("coaForm._sb.note='Check the decimal point of HA'; coaSendBack()");
  eq('...it is a draft again, from the Plant Manager', [coa().status, coa().returnOpen.from, coa().returnOpen.to], ['draft', 'Plant Manager', 'analyst']); as('Lab Rep', 'Mursleen'); open(); ok('...the analyst reads why', /Check the decimal point of HA/.test(text())); run("coaTest(2,'result','41%')"); await submit(); eq('...and the corrected COA goes to the AQCM', [coa().status, coa().returnOpen], ['analysed', null]);
  load(); draft('41%', '7.3%', '15.0%'); await submit(); as('Plant Manager', 'Fahim'); open(); w.prompt = () => 'customer agreed'; run('coaDeviation()'); as('AQCM', 'Masab'); open(); run('coaSendBackOpen()'); run("coaForm._sb.note='Weigh it again, please'; coaSendBack()"); eq('a send back ends the old decision and keeps it on the return', [coa().status, !!coa().deviation, coa().returnOpen.prevDeviation.note], ['draft', false, 'customer agreed']);
  load(s => { s.batches[6].lots[0].coa = { status: 'draft', item: 'Potassium Humate', batchNo: 'x', quantity: '1 Kg', qcNo: 'Q', sampledBy: 'a', sampleQty: '1', analysisTime: '1', temp: '1', humidity: '1', dateOfTest: '2026-12-02', analyst: { name: 'M' }, tests: T('39.5%', '7.3%', '13%') }; }); as('Lab Rep', 'Mursleen'); open(); await submit();
  ok('an old draft with FIT by hand: told, not sent', coa().status === 'draft' && /HA 39.5% is outside the limit, so it is now UNFIT/.test(said()));
  load(); draft('41%', '7.3%'); run("coaSet('dateOfTest','22-12-2026')"); ok('a date O2S cannot read is corrected', run("coaPoints(coaCtx(),coaForm)").some(p => p.fix && /cannot be read/.test(p.t)));
  eq('a result with its own sign is not locked', run("coaOutside({test:'Biuret',spec:'<1%',result:'<1%'})"), false);

  /* 7d. from the second check */
  const prov = () => { load(s => { const l = s.batches[6].lots[0]; l.prov = { by: 'Masab', at: '2026-12-01T10:00:00Z', tests: [{ test: 'K2O' }], pending: ['HA'] }; l.coa = { status: 'failed', overall: 'UNFIT', item: 'Potassium Humate', batchNo: 'HG26043-L1', qcNo: 'Q9', sampledBy: 'a', sampleQty: '1', analysisTime: '1', temp: '1', humidity: '1', dateOfTest: '2026-12-02', analyst: { name: 'M' }, tests: T('4.1%', '7.3%', '13%') }; l.coa.tests[2].remark = 'UNFIT'; }); };
  const act = () => run('lotProvActive(state.batches[6].lots[0])'); const unf = () => run('lotProvUnfit(state.batches[6].lots[0])');
  prov(); eq('an UNFIT provisional lot is not cleared', [act(), unf()], [false, true]); as('Plant Manager', 'Fahim'); open(); run('coaSendBackOpen()'); run("coaForm._sb.note='Check the decimal point of HA'; coaSendBack()");
  eq('...nor after the Plant Manager sends it back', [coa().status, act(), unf()], ['draft', false, true]); ok('...and his job stays, saying it is with the lab', (run("openProvUnfit('N','NL')"), /Sent back to the lab by Fahim/.test(els.modal.innerHTML)));
  as('Lab Rep', 'Mursleen'); open(); run("coaTest(2,'result','41%')"); await submit(); eq('...nor when the analyst alone corrects it', [coa().status, act()], ['analysed', false]);
  as('AQCM', 'Masab'); open(); run('coaReview()'); as('QCM', 'Himayat'); open(); run('coaApprove()'); eq('...only the approval ends it, and the runs are no longer UNFIT', [coa().status, unf()], ['approved', false]);
  two(); draft('41%', '7.3%'); run("state.masters.labTemplates['Humi Grow']=state.masters.labTemplates['Humi Grow'].slice(0,3); coaTest(1,'remark','UNFIT'); coaTest(2,'method','by hand'); coaItem('Humi Grow')"); eq('another name never drops a typed result, a method, or an UNFIT by hand', run('coaForm.tests.map(function(t){return [t.test,t.result,t.remark,t.method].join(" ");})'), ['Color Black FIT m', 'Moisture 13.05% UNFIT m', 'HA 41% UNFIT by hand', 'K2O* 7.3% FIT m']); ok('...and says what it kept', /Kept, not on its list: K2O/.test(said()));
  load(s => { s.batches[6].kind = 'po'; s.batches[6].brand = 'New Humate'; }); draft('41%', '7.3%'); run("coaTest(2,'spec','≥20%')"); ok('the first COA of a new brand is compared with its bulk', labels().some(x => /^Limit of HA is ≥20%, the saved limit is ≥40%/.test(x)), labels());
  inflight('analysed', { deviation: true, deviationNote: 'agreed', deviationBy: { name: 'Fahim', on: ['moisture|16%'] } }); as('AQCM', 'Masab'); open(); run('coaReview()'); eq('a decision on moisture does not cover HA', coa().status, 'analysed');
  load(); run("state.masters.labSeed={'Potassium Humate':'NL'}; labTplForm={product:'Potassium Humate'}; canEdit=function(){return true;}; labTplAddRow('Chemical')"); eq('a list edited in Back Office is no longer the COA\'s to change', run("state.masters.labSeed['Potassium Humate']") || null, null);

  two(); run("state.masters.labTemplates['Humi Grow'][2].spec='≥35%'"); draft('38%', '7.3%'); eq('UNFIT by the number on the old limit...', run('coaForm.tests[2].remark'), 'UNFIT'); run("coaItem('Humi Grow')"); eq('...is judged again on the new one', run('coaForm.tests[2].spec+coaForm.tests[2].remark'), '≥35%FIT');
  inflight('failed', { overall: 'UNFIT', tests: T('39%', '7.3%', '16%').map(r => r.test === 'Moisture' ? Object.assign(r, { remark: 'UNFIT' }) : r) }); as('Plant Manager', 'Fahim'); open(); w.prompt = () => 'customer agreed'; run('coaDeviation()'); as('AQCM', 'Masab'); open(); run('coaReview()'); eq('a decision covers every result outside its limit that was on the sheet', coa().status, 'reviewed');

  /* 8. the words */
  const js = ['Lab Rep', 'AQCM', 'QCM', 'Plant Manager'].map(r => { as(r, 'X'); return /New on 23 Dec: read the COA before you sign it/.test(run("guideMyJob()")); }); eq('My job tells the 4 roles', js, [true, true, true, true]);
  ok('Guide, change log, D-461, R-072', /ver:'2026-12-23a'/.test(html) && html.includes('"id":"D-461"') && /'The number on a COA decides':'R-072'/.test(html) && html.includes('<h3>The number on a COA decides</h3>') && html.includes('<h2>The COA is checked before it is sent</h2>'));
  report('The COA is read before it is sent (2026-12-23a)');
})().catch(e => { console.log('THROW', e.stack); process.exit(1); });

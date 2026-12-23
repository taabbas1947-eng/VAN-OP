/* BUILD 2026-12-23d (D-464, R-074). Tahir, 23 Dec 2026: "Approve, build it": a must-read note for each person at sign-in, with the jobs that
   person really has open. 1 brief in RS_BRIEFS, 1 part a role, the jobs worked out by rsJobs from the records. The whole app is loaded.
   Stops on the build before 23d. Run: node apps/o2s/tests/notes1223d.test.js */
const vm = require('vm'), fs = require('fs'), path = require('path');
const H = require('./harness.js'); const { ok, eq, report, html } = H;
const els = {};
function stub() { const f = function () { return stub(); };
  return new Proxy(f, { get(t, k) { if (k === Symbol.toPrimitive || k === 'toString' || k === 'valueOf') return () => ''; if (k === 'length') return 0; if (k === 'then') return undefined;
    if (k === 'children' || k === 'childNodes') return []; if (k === 'value' || k === 'innerHTML' || k === 'textContent' || k === 'id') return ''; return stub(); }, set() { return true; }, apply() { return stub(); } }); }
const el = id => els[id] || (els[id] = { id, value: '', innerHTML: '', textContent: '', style: {}, dataset: {}, scrollTop: 0, classList: { add() {}, remove() {}, contains: () => false, toggle() {} }, setAttribute() {}, removeAttribute() {}, addEventListener() {}, querySelectorAll: () => [], querySelector: () => null, focus() {}, closest: () => null, getBoundingClientRect: () => ({ top: 0, bottom: 10 }) });
const doc = new Proxy({}, { get(t, k) { if (k === 'getElementById') return el; if (k === 'querySelectorAll') return () => []; if (k === 'querySelector') return () => null; return stub(); }, set() { return true; } });
const c = { console: { log() {}, warn() {}, error() {}, info() {} }, Math, JSON, Date, Object, Array, String, Number, Boolean, RegExp, Error, Set, Map, Promise, parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent, Intl, Symbol, WeakMap,
  setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0, queueMicrotask() {}, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  fetch: () => new Promise(() => {}), navigator: { userAgent: 't', onLine: true }, location: { href: 'http://x/o2s', pathname: '/o2s', search: '', hash: '', reload() {} }, history: { replaceState() {}, pushState() {} }, alert() {}, confirm: () => true, prompt: () => null,
  Blob: function () {}, URL: { createObjectURL: () => '', revokeObjectURL() {} }, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }), getComputedStyle: () => stub(), Chart: function () { return stub(); }, crypto: { randomUUID: () => 'u' + Math.random(), getRandomValues: a => a } };
c.document = doc; c.window = c; c.self = c; c.globalThis = c; vm.createContext(c);
const re = /<script(?![^>]*\bsrc=)(?![^>]*id="sysdocData")[^>]*>([\s\S]*?)<\/script>/g; let m; while ((m = re.exec(html))) { try { vm.runInContext(m[1], c); } catch (e) {} }
const run = x => vm.runInContext(x, c), J = x => JSON.parse(run('JSON.stringify(' + x + ')'));
run('_rsSeed=false; save=function(){}; render=function(){}; toast=function(){}; __items=[]; actionItems=function(){ return __items; }; TODAY=new Date("2026-12-24T07:00:00Z");');
const ID = '2026-12-23d', brief = J('RS_BRIEFS.filter(function(b){ return b.id==="2026-12-23d"; })[0]||null');
ok('the note is the newest brief', !!brief && J('RS_BRIEFS[RS_BRIEFS.length-1].id') === ID); if (!brief) { report('2026-12-23d a note for each person'); process.exit(1); }
const S0 = () => ({ orders: [{ id: 'O1', po: 'RUD2682401', client: 'RUDOLF', lines: [] }], batches: [], shipments: [], dcFixes: [], invoiceTicks: [], readSigns: [], inspections: [], packingLog: [], userFirst: {} });
const load = (s, items) => { c.__s = Object.assign(S0(), s || {}); c.__i = items || []; run('state=Object.assign({},state||{},__s); __items=__i;'); };
const as = (role, user, name) => { c.__u = { username: user, name: name || user, role }; run('state.role=__u.role; state.currentUser=__u; rsForm=null;'); };
const jobs = (role, user) => J('rsJobs(' + JSON.stringify(role) + ',' + JSON.stringify(user || 'u') + ')'), txt = a => a.join(' | ').replace(/<[^>]+>/g, '');
/* the brief */
eq('every role that uses O2S except the COO', brief.roles.slice().sort().join(), J('RS_BRIEFS[0].roles').filter(r => r !== 'COO').sort().join());
ok('exactly 1 part for each role', brief.roles.every(r => brief.parts.filter(p => p.roles.indexOf(r) >= 0).length === 1));
ok('each part: what changed, live jobs, 1 question, 3 answers, why', brief.parts.every(p => p.what.length >= 2 && p.roles.every(r => p.doNow[r] === 'live') && p.q.o.length === 3 && p.q.a === 0 && p.q.why.length > 20));
ok('no em dash and no Roman Urdu in the notes', brief.parts.every(p => !/\u2014|\bkarein\b|\baap\b/i.test(JSON.stringify(p))));
ok('a KAM is not told to enter an order', !/read back/.test(JSON.stringify(brief.parts.filter(p => p.roles[0] === 'KAM')))); 
/* every button a note names is on a screen (outside the note, the Guide and the change log) */
const app = html.slice(html.indexOf('var RS_REREAD_MS'), html.indexOf('SYSDOC_DATA_START'));
['Supplied on the wrong PO', 'The bags are not here', 'Send back to the analyst', 'Approve as deviation', 'Send to rework', 'Yes, save it', 'Another number', 'The bags really show it: ask the Production Manager', 'It is right', 'Closed short, sent all the same', 'Keep as stock', 'Close batch', 'Allow bag number', 'Fix this']
  .forEach(b => ok('the screens have: ' + b, app.split(b).length > 1));
/* who gets it */
load({}, []); as('Supply Chain', 'saad', 'Saad Jamal'); J('RS_BRIEFS.map(function(b){return b.id})').filter(i => i !== ID).forEach(i => run('state.readSigns.push({brief:"' + i + '",user:"saad",id:"x' + i + '"})'));
ok('it opens for Supply Chain once the older ones are signed', run('rsPending()') === true && run('RS_BRIEF') === ID);
run('openReadSign()'); eq('1 part, their own', J('rsForm.parts').join(), 't1');
run('state.readSigns.push({brief:"2026-12-23d",user:"saad",id:"s1"})'); ok('once signed it does not open again', run('rsPending()') === false);
run('state.readSigns=[]'); as('COO', 'tahir'); run('RS_BRIEFS.forEach(function(b){ if(b.id!=="2026-12-23d") state.readSigns.push({brief:b.id,user:"tahir",id:b.id}); })'); ok('not for the COO', run('rsPending()') === false);
/* DC 5357, step by step */
const T = po => ({ id: 'S1', dispId: 'D1', dc: '5357', po, brand: 'Tervalis', kg: 8160, stage: 'delivered' });
const fix = st => ({ id: 'F1', kind: 'wrongpo', rowId: 'S1', dispId: 'D1', dc: '5357', status: st, reprint: st === 'done' ? { status: 'open' } : null });
load({ shipments: [T('RUD2682401')] });
ok('before: Saad asks', /choose Supplied on the wrong PO, pick 710/.test(txt(jobs('Supply Chain')))); ok('before: Fahim waits for the ask', /When Supply Chain asks/.test(txt(jobs('Plant Manager'))));
ok('before: Finance does not invoice it on the old PO', /Do not invoice it on RUD2682401/.test(txt(jobs('Finance Desk Officer'))) && txt(jobs('Finance')) === txt(jobs('Finance Desk Officer')));
load({ shipments: [T('RUD2682401')], dcFixes: [fix('asked')] });
ok('asked: Saad is not asked again', !/pick 710/.test(txt(jobs('Supply Chain')))); ok('asked: Fahim approves', /^Approve the fix of DC 5357/.test(txt(jobs('Plant Manager'))));
load({ shipments: [T('RUD2682401')], dcFixes: [fix('refused')] }); ok('refused: Saad is asked again', /pick 710/.test(txt(jobs('Supply Chain'))));
load({ shipments: [T('710')], dcFixes: [fix('done')] });
ok('moved: Saad and Fahim are done', !/5357/.test(txt(jobs('Supply Chain')) + txt(jobs('Plant Manager')))); ok('moved: Zain and the Warehouse print it', /Print the DC again/.test(txt(jobs('Supply Chain Officer'))) && /5357/.test(txt(jobs('Warehouse'))));
ok('moved: Finance invoices on 710', /Invoice it on PO 710/.test(txt(jobs('Finance Desk Officer'))) && !/Do not invoice/.test(txt(jobs('Finance Desk Officer'))));
const d2 = fix('done'); d2.reprint.status = 'done'; run('__k=invKey("D1","710")'); load({ shipments: [T('710')], dcFixes: [d2], invoiceTicks: [{ id: 'I', key: run('__k'), kind: 'tick', taxInv: 'X', at: '2026-12-24T01:00:00Z', disp: 'D1', po: '710' }] });
ok('printed and invoiced: gone for everyone', ['Supply Chain', 'Supply Chain Officer', 'Plant Manager', 'Warehouse', 'Finance', 'Finance Desk Officer'].every(r => !/5357/.test(txt(jobs(r)))));
load({ shipments: [Object.assign(T('RUD2682401'), { voided: true })] }); ok('a voided row does not count', !/5357/.test(txt(jobs('Supply Chain'))));
/* jobs from Today */
load({}, [{ role: 'Production Manager', label: 'Release packed stock', what: 'Vgreen VG-1 Nitro Sulfur: release NS26004 250 Kg (reverse).' }, { role: 'Production Manager', label: 'Leftover of a batch', leftN: 10, what: '' },
  { role: 'Production Manager', label: 'Not lifted case raised', what: 'x', who: 'other' }, { role: 'Production Manager', label: 'Not lifted case raised', what: 'x', notWho: ['majid'] }, { role: 'Lab Rep', label: 'Lab QC', what: 'Lab COA \u2014 Pulsate RUP26001-L8' },
  { role: 'KAM', label: 'Sample feedback', who: 'ali', smp: { no: 'SMP-0002', client: 'Zheng<b>bang' }, what: '' }, { role: 'QA Inspector', label: 'Withdraw inspection for a case', what: 'Vgreen VG-1 VL-NPK: the customer will not lift VLNPK26003 (10 L). It is still cleared: withdraw the inspection.' }]);
ok('Majid: the release and the leftovers', /release NS26004 250 Kg/.test(txt(jobs('Production Manager', 'majid'))) && /: 10 batches/.test(txt(jobs('Production Manager', 'majid'))));
ok('a case for someone else is not counted', !/case/.test(txt(jobs('Production Manager', 'majid')).replace(/customers who will not lift:/, '')));
ok('the lab: the lot by its number', /1 lot waits for a COA: RUP26001-L8\./.test(txt(jobs('Lab Rep')))); ok('QA: the line and the batch', /1 line whose customer will not lift:Vgreen VG-1 VL-NPK, VLNPK26003 \(10 L\)/.test(txt(jobs('QA Inspector'))));
ok('the sample goes to its own KAM only, escaped', /Zheng&lt;b&gt;bang/.test(jobs('KAM', 'ali').join()) && !jobs('KAM', 'irfan').length);
ok('nothing waiting is said plainly', /nothing is waiting for you/.test(run('rsNoteHTML("CFO","yawar")')));
eq('a repeated line is counted', run('rsFew(["738 V","738 V","2 B"]).join()'), '738 V (2 lines),2 B'); ok('a long list is cut with a count', /<li>and 2 more<\/li><\/ul>$/.test(run('rsRows(["1","2","3","4","5","6","7","8"].map(function(x){return "a"+x}))')));
/* a COA that was put right leaves the note */
const coa = (st, r, no) => ({ coa: { status: st, batchNo: no, tests: [{ test: 'HA', result: r }] } });
load({ batches: [{ id: 'B1', batchNo: 'HG26043', lots: [coa('approved', '7.16%')] }, { id: 'B2', batchNo: 'RUBS26005', lots: [{}, {}, coa('approved', '9', 'RUBS26006-L1')] }] });
ok('Himayat: HG26043-L1; Masab: RUBS26005', /HG26043-L1/.test(txt(jobs('QCM'))) && /RUBS26005/.test(txt(jobs('AQCM'))));
load({ batches: [{ id: 'B1', batchNo: 'HG26043', lots: [coa('approved', '40.71%')] }, { id: 'B2', batchNo: 'RUBS26005', lots: [{}, {}, coa('approved', '9', 'RUBS26005-L3')] }] });
ok('put right: both leave', !/HG26043/.test(txt(jobs('QCM'))) && !/RUBS26005/.test(txt(jobs('AQCM'))));
/* the reviews of 23 Dec: wrong or impossible instructions */
load({}, []); ok('DC 5310 shows 2 batches', /VP26021, 2,960 Kg and VP26020, 40 Kg/.test(txt(jobs('Warehouse'))) && !/not VP26021/.test(txt(jobs('Warehouse'))));
ok('QA is not sent to a line only truck signers see; those who sign it are', brief.parts.every(p => /sent all the same/.test(p.what.join()) === (['t1', 't4'].indexOf(p.id) >= 0)));
load({}, [{ role: 'Lab Rep', label: 'Lab QC', what: 'Lab COA \u2014 Pulsate RUP26001-L8' }, { role: 'Lab Rep', label: 'Lab QC', what: 'Lab COA \u2014 Pulsate RUP26001-L9', has: 1 }]);
run('__jr=jrOf; jrOf=function(x){ return x.has?{}:null; }'); ok('a lot with a reason is not asked for a COA', /1 lot waits for a COA: RUP26001-L8\. Do not make a COA for a lot you have not tested/.test(txt(jobs('Lab Rep')))); run('jrOf=__jr');
load({}, [{ role: 'AQCM', alsoRoles: ['QCM'], label: 'Review', what: 'Review COA \u2014 X HG26058-L3' }, { role: 'QCM', alsoRoles: ['AQCM'], label: 'Approve', what: 'Approve COA \u2014 X HG26058-L1' }]);
ok('the AQCM reviews, the QCM approves', /Review or send back: HG26058-L3\./.test(txt(jobs('AQCM'))) && /Approve or send back: HG26058-L1\./.test(txt(jobs('QCM'))));
load({}, []); run('TODAY=new Date("2027-01-11T07:00:00Z")');
load({ batches: [{ id: 'B1', batchNo: 'HG26092', lots: [coa('approved', '42.43%')] }, { id: 'B2', batchNo: 'RUBS26005', lots: [{}, {}, coa('approved', '9', 'RUBS26006-L1')] }] }); ok('no Tell Tahir line is left after 10 Jan', brief.roles.every(r => !/tell Tahir/i.test(txt(jobs(r))))); load({}, []);
ok('lines O2S cannot check end on 10 Jan', ['Warehouse', 'Production', 'Production Manager', 'Supply Chain Officer'].every(r => !jobs(r).length)); run('TODAY=new Date("2026-12-24T07:00:00Z")');
/* 2 briefs unsigned, 2 devices: the second is never signed with the parts of the first */
load({}, []); as('KAM', 'ali', 'Muhammad Ali'); run('RS_BRIEFS.forEach(function(b){ if(["2026-12-23d","2026-12-15c"].indexOf(b.id)<0) state.readSigns.push({brief:b.id,user:"ali",id:b.id}); }); authed=function(){ return true; }; __tick=null; setInterval=function(f){ __tick=f; return 1; }; rsPending(); openReadSign();');
eq('the older brief first', run('rsForm.brief'), '2026-12-15c'); run('state.readSigns.push({brief:"2026-12-15c",user:"ali",id:"other"}); rsPending(); rsForm.typed="Muhammad Ali"; rsForm.tick=true; rsForm.parts.forEach(function(p){ rsForm.ok[p]=true; }); rsSign();');
ok('Sign on the first device saves nothing under the note', !J('state.readSigns').some(r => r.brief === ID)); eq('and opens the note itself', run('rsForm&&rsForm.brief+rsForm.parts.join()'), ID + 't13');
run('closeReadSign(); state.readSigns=state.readSigns.filter(function(r){ return r.id!=="other"; }); rsPending(); openReadSign(); state.readSigns.push({brief:"2026-12-15c",user:"ali",id:"other"}); __tick();'); eq('the 5-second check does the same', run('rsForm&&rsForm.brief+rsForm.parts.join()'), ID + 't13'); run('closeReadSign()');
/* a fault in the records never blocks the sign-in */
run('__ai=actionItems; actionItems=function(){ throw new Error("x"); }'); as('Supply Chain', 'saad'); run('rsUse(RS_BRIEFS[RS_BRIEFS.length-1]); openReadSign()');
ok('a fault: the page still draws and sends them to Today', /open Today\. Your jobs are there/.test(els.rsPage.innerHTML)); run('actionItems=__ai; closeReadSign()');
/* the note again, and who may read others */
load({}, []); as('Supply Chain', 'saad'); run('els=0; __m=document.getElementById("modal"); __m.innerHTML=""; rsNoteOpen("Production Manager","majid","Abdul Majid")'); eq('nobody but the COO opens the note of another person', els.modal.innerHTML, '');
as('COO', 'tahir'); run('rsNoteOpen("Production Manager","majid","Abdul Majid")'); ok('the COO does', /The note of Abdul Majid/.test(els.modal.innerHTML) && /VP26020/.test(els.modal.innerHTML));
as('Warehouse', 'shoaib'); ok('Guide, My job keeps the note', /Your note of 21 to 23 December/.test(run('guideMyJob()')) && /DC 5310/.test(run('guideMyJob()')));
run('TODAY=new Date("2027-02-01T07:00:00Z")'); ok('until 31 Jan 2027', !/Your note of 21 to 23 December/.test(run('guideMyJob()')));
/* older briefs still show their own text */
ok('an older brief keeps its fixed text', run("rsDoHTML({id:'z',doNow:{'QCM':'Do x'}},'QCM','h')") === '<div class="rs-do"><b>What you do now:</b> Do x</div>');
ok('Guide rule, change log, D-464, R-074', /ver:'2026-12-23d'/.test(html) && html.includes('"id":"D-464"') && /'A note lists the jobs that are really open':'R-074'/.test(html) && html.includes('<h3>A note lists the jobs that are really open</h3>'));
report('2026-12-23d a note for each person');

/* BUILD 2026-12-25c (D-478, R-084, E13a). Tahir, 25 Dec 2026, option 2: on Packed lot inspection QA presses All of it, Part of it or Not now for each
   batch, and a part is typed in bags. The whole app is loaded and the real sheet runs; every order and number here is invented.
   Fails on the 25b build. Run: node apps/o2s/tests/qapart1225c.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, report, html } = H; const eq = (n, g, want) => typeof want === 'object' ? H.eq(n, JSON.stringify(g), JSON.stringify(want)) : H.eq(n, g, want);
const els = {};
function stub() { const f = function () { return stub(); };
  return new Proxy(f, { get(t, k) { if (k === Symbol.toPrimitive || k === 'toString' || k === 'valueOf') return () => ''; if (k === 'length') return 0; if (k === 'then') return undefined;
    if (k === 'children' || k === 'childNodes') return []; if (k === 'value' || k === 'innerHTML' || k === 'textContent' || k === 'id') return ''; return stub(); }, set() { return true; }, apply() { return stub(); } }); }
function app() {
  const el = id => els[id] || (els[id] = { id, value: '', innerHTML: '', textContent: '', style: {}, dataset: {}, classList: { add() {}, remove() {}, contains: () => false, toggle() {} }, setAttribute() {}, removeAttribute() {}, addEventListener() {}, querySelectorAll: () => [], querySelector: () => null, focus() {}, closest: () => null });
  const doc = new Proxy({}, { get(t, k) { if (k === 'getElementById') return id => el(id); if (k === 'querySelectorAll') return () => []; if (k === 'querySelector') return () => null; return stub(); }, set() { return true; } });
  const c = { console: { log() {}, warn() {}, error() {}, info() {} }, Math, JSON, Date, Object, Array, String, Number, Boolean, RegExp, Error, Set, Map, Promise, parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent, Intl, Symbol, WeakMap,
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0, queueMicrotask() {}, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    fetch: () => new Promise(() => {}), navigator: { userAgent: 't', onLine: true }, location: { href: 'http://x/o2s', pathname: '/o2s', search: '', hash: '', reload() {} }, history: { replaceState() {}, pushState() {} }, alert() {}, confirm: () => true, prompt: () => null,
    Blob: function () {}, URL: { createObjectURL: () => '', revokeObjectURL() {} }, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }), getComputedStyle: () => stub(), Chart: function () { return stub(); }, crypto: { randomUUID: () => 'u' + Math.random(), getRandomValues: a => a } };
  c.document = doc; c.window = c; c.self = c; c.globalThis = c; vm.createContext(c);
  const re = /<script(?![^>]*\bsrc=)(?![^>]*id="sysdocData")[^>]*>([\s\S]*?)<\/script>/g; let m; while ((m = re.exec(html))) { try { vm.runInContext(m[1], c); } catch (e) {} }
  vm.runInContext('var __t=[]; save=function(){}; render=function(){ _plMemo=null; }; toast=function(x){ __t.push(String(x)); }; mayRole=function(){ return true; }; nlTkStart=function(){ __tk=(typeof __tk==="undefined"?0:__tk)+1; return false; }; state=Object.assign(state||{},{masters:{shifts:["Morning"],incharges:["Faisal Nadeem"]},role:"Production",currentUser:{name:"J N",username:"jawad",role:"Production"}});', c);
  return c; }

const w = app(), run = x => vm.runInContext(x, w), J = x => { const r = run('JSON.stringify(' + x + ')'); return r === undefined ? undefined : JSON.parse(r); };
const NAME = 'How much of a packed lot was inspected (2026-12-25c)', sheet = () => els.modal.innerHTML, plain = h => String(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const said = () => J('__t.splice(0)').join(' // ');
/* lots: [[kg, ins, batch?]] */
function world(lots, line) { w.__lots = lots; w.__l = line || {}; run(`(function(){ var tot=__lots.reduce(function(a,x){ return a+x[0]; },0);
  state.role='QA Inspector'; state.currentUser={name:'QA One',username:'qa1',role:'QA Inspector'}; _plMemo=null; _cnCards={};
  state.orders=[{id:'O1',po:'PO-1',client:'Client A',acknowledged:true,received:'2026-12-01',lines:[Object.assign({id:'L1',brand:'Brand A',base:'Brand A',pack:8,ordered:20000,packed:tot,dispatched:0,delivered:0},__l)]}];
  state.packingLog=__lots.map(function(x,i){ return {id:'PK'+(i+1),po:'PO-1',lid:'L1',brand:'Brand A',kg:x[0],insKg:x[1]||0,shipKg:0,date:'2026-12-0'+(i+2),actualDate:'2026-12-0'+(i+2),baseBatchNo:x[2]===''?'':'B'+(i+1),brandBatchNo:x[2]===''?'':'BA2600'+(i+1),shift:'Morning'}; });
  state.shipments=[]; state.inspections=[]; state.batches=[]; state.actionLog=[]; state.audit=[]; state.changeSeen=[]; state.complaints=[]; packInspForm=null; __s=0; save=function(){ __s++; }; openPackInspect('O1','L1'); })()`); said(); }
const F = () => J('packInspForm'), ins = () => J('state.packingLog.map(function(p){return p.insKg||0})'), I = () => J('state.inspections');
const btn = (lot, word) => { const b = (sheet().match(/<button type="button" class="qs-btn sm pib[^>]*>[^<]*<\/button>/g) || []).filter(x => x.includes("'" + lot + "'") && x.includes('>' + word + '<'))[0]; if (!b) return false; run(b.match(/onclick="([^"]*)"/)[1]); return true; };
const bags = (lot, v) => { w.__v = String(v); run("piBags('" + lot + "',__v)"); };
const fill = fail => { w.__fail = !!fail; run("Object.assign(packInspForm,{marks:QC_CHECKLIST.map(function(){return 'pass'}),bagsChecked:'2000',defects:'0',remarks:__fail?'label torn':''}); if(__fail) packInspForm.marks[0]='fail'; qcPackGate=function(){return ''}; qcVerifyGate=function(){return ''}; qcVerifyFailed=function(){return false}; qcVerifyRecord=function(){return []}; qcPackRecord=function(){return []}; inspectorGate=function(){return ''}; bagRemarkGate=function(){return ''}; evDateGate=function(){return ''}; inspectorName=function(){return 'QA One'}; " + H.FILL_BAG); };
const go = () => { run("(function(){ var f=packInspForm, x=f&&piLine(f), c=x&&x.l?piBagCap(x.l,piTotal(f,x.o,x.l)):0; if(f&&f.bagsChecked==='2000'&&c) f.bagsChecked=String(Math.min(2000,c)); })()"); run('savePackInspect()');   /* 27f: not more bags checked than there are */ return said(); };
(async () => {
if (!run("typeof piPick==='function'")) { ok('QA answers for each batch, and does not type Kg', false); report(NAME); return; }
run("unitOf=function(){ return 'Kg'; }; TODAY=new Date('2026-12-25T10:00:00Z'); maySign=function(){ return true; }; __can=false; nlTkCanFetch=function(){ return __can; };");
/* 1. the sheet */
world([[9168], [5408]]); let h = sheet(); ok('each batch: its bags, Kg and packing day', /BA26001.*1,146 bags, 9,168 Kg, packed 2 Dec.*BA26002.*676 bags, 5,408 Kg/.test(plain(h)));
eq('nothing is picked beforehand', (h.match(/aria-pressed="true"/g) || []).length, 0); eq('3 buttons for each', (h.match(/class="qs-btn sm pib/g) || []).length, 6); ok('no Kg box', !/inspecting now/i.test(h) && !/id="pi_b_/.test(h)); ok('it says 2 to answer', /Nothing chosen yet\. 2 batches still to answer/.test(plain(h))); ok('and no sample yet', /How many bags to open shows here/.test(h));
fill(); ok('no answer: the save names the batch', /Batch BA26001: press All of it, Part of it or Not now/.test(go())); eq('nothing cleared', ins(), [0, 0]);
/* 2. all, part, not now */
btn('PK1', 'All of it'); ok('all of it: ' + plain(els.modal.innerHTML).length, /Inspecting 1,146 bags, 9,168 Kg \. 1 batch still to answer/.test(plain(sheet()))); ok('the sample follows', /Lot 1,146 packs/.test(plain(sheet())));
fill(); ok('the second batch must be answered too', /Batch BA26002: press/.test(go())); btn('PK2', 'Part of it'); ok('a box in bags', /How many bags did you inspect\?/.test(sheet())); ok('empty: stopped', /BA26002: Write how many bags/.test(go()));
bags('PK2', 400); ok('it shows the Kg', /= 3,200 Kg of 5,408/.test(plain(els.pi_s_PK2.innerHTML))); ok('and the total: 1,546 bags', /1,546 bags, 12,368 Kg/.test(plain(els.pi_tot.innerHTML))); ok('and the sample', /Lot 1,546 packs/.test(plain(els.pi_smp.innerHTML)));
fill(); ok('saved: ' + go(), I().length === 1); eq('cleared: all of 1, 400 bags of 2', ins(), [9168, 3200]); eq('the inspection says the same', [I()[0].kg, I()[0].batches.map(b => [b.lotId, b.kg])], [12368, [['PK1', 9168], ['PK2', 3200]]]);
run("openPackInspect('O1','L1')"); ok('the rest comes back: 276 bags', /BA26002.*276 bags, 2,208 Kg/.test(plain(sheet())) && !/BA26001/.test(sheet()));
world([[9168], [5408]]); btn('PK1', 'Not now'); btn('PK2', 'All of it'); fill(); go(); eq('not now: that batch is not touched', ins(), [0, 5408]);
world([[800], [800]]); btn('PK1', 'Not now'); btn('PK2', 'Not now'); fill(); ok('all not now: nothing to save', /nothing to save/.test(go())); eq('no inspection', I().length, 0);
/* 3. the bags of a part */
world([[800]]); btn('PK1', 'Part of it'); for (const [v, re] of [['0', /above 0/], ['-3', /above 0/], ['2.5', /whole bags/], ['101', /More than the 100 bags, 800 Kg/], ['abc', /above 0/]]) { bags('PK1', v); ok('refused: ' + v, re.test(plain(els.pi_s_PK1.innerHTML))); fill(); ok('and the save stops: ' + v, re.test(go()) && I().length === 0); }
bags('PK1', 100); fill(); go(); eq('every bag typed is all of it', ins(), [800]);
world([[804]]); ok('packing with a part bag: 100.5 bags', /100\.5 bags, 804 Kg/.test(plain(sheet()))); btn('PK1', 'Part of it'); bags('PK1', 100); ok('4 Kg would be left: refused', /Less than 1 bag would be left/.test(plain(els.pi_s_PK1.innerHTML))); btn('PK1', 'All of it'); fill(); go(); eq('all of it clears the part bag', ins(), [804]);
world([[1999.98]], { pack: 5 }); btn('PK1', 'Part of it'); bags('PK1', 400); fill(); go(); eq('part Kg of old records: never more than was packed', ins(), [1999.98]);
world([[8]]); ok('1 bag: no Part of it', !/>Part of it</.test(sheet()) && /1 bag, 8 Kg/.test(plain(sheet())));
world([[2350]], { pack: 1000 }); ok('a container is counted in Kg', !/bags/.test(plain(sheet()).split('What did you inspect')[1].split('Not now')[0])); btn('PK1', 'Part of it'); ok('and asks Kg', /How many Kg did you inspect/.test(sheet())); bags('PK1', 1350); fill(); go(); eq('1,350 of 2,350', ins(), [1350]);
world([[800, 0, ''], [800]]); ok('no batch number: no buttons', !btn('PK1', 'All of it') && /no batch number\. Production sets it first/.test(sheet())); btn('PK2', 'All of it'); fill(); go(); eq('and it does not stop the other', ins(), [0, 800]);
/* 4. a run changed meanwhile */
world([[800], [1600]]); btn('PK1', 'All of it'); btn('PK2', 'Not now'); run("state.packingLog.push({id:'PK0',po:'PO-1',lid:'L1',brand:'Brand A',kg:80,insKg:0,shipKg:0,date:'2026-12-01',baseBatchNo:'B0',brandBatchNo:'BA26000'})"); fill(); ok('an older run came in: it asks for that one', /BA26000: press/.test(go())); btn('PK0', 'Not now'); fill(); go(); eq('and the Kg goes on the batch that was pressed', J('state.packingLog.map(function(p){return [p.id,p.insKg]})'), [['PK1', 800], ['PK2', 0], ['PK0', 0]]);
world([[800]]); btn('PK1', 'All of it'); run('state.packingLog[0].kg=1600'); fill(); ok('the run was corrected: stopped', /changed while this sheet was open/.test(go())); eq('nothing cleared', ins(), [0]); eq('it asks again', F().pick, {});  btn('PK1', 'All of it'); fill(); go(); eq('then it saves', ins(), [1600]);
world([[800]]); btn('PK1', 'All of it'); run('state.packingLog[0].insKg=800'); fill(); ok('inspected by someone else: stopped', /changed while/.test(go())); eq('not twice', [ins(), I().length], [[800], 0]); ok('and it says how to get out', /Nothing is left to inspect here\. Press Cancel/.test(go()));
/* 5. a failure */
world([[800]]); btn('PK1', 'Part of it'); bags('PK1', 50); fill(true); w.__t2=go(); eq('failed: nothing cleared, the run is on hold for 400', [ins()[0], J('state.packingLog[0].qaHold.kg'), I()[0].pass], [0, 400, false]);
ok('it says all of the batch is on hold', /On hold, all of it: BA26001/.test(run("(function(){ return __t2||''; })()"))); 
/* 5b. the latest records are fetched before the save */
const wait = async () => { for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r)); return said(); };
const fresh = (what, answer) => { w.__what = what; w.__ans = answer; run("__can=true; __n=0; $('modalBg').classList.contains=function(){ return true; }; srvUpToDate=async function(sig){ __n++; srvUpToDate.why=''; var a=sig(); await null; eval(__what); return a===sig()&&__ans; };"); };
world([[800], [800]]); btn('PK1', 'All of it'); fresh('', true); fill(); go(); ok('no answer for a batch: refused at once, nothing fetched', run('__n') === 0); btn('PK2', 'Not now'); go(); await wait(); eq('fetched once, then saved once', [run('__n'), ins(), I().length], [1, [800, 0], 1]);
world([[800]]); btn('PK1', 'All of it'); fresh('state.packingLog[0].kg=80', true); fill(); go(); ok('Production corrected the run on another computer: stopped', /changed while this sheet was open/.test(await wait())); eq('nothing cleared', [ins(), I().length, F().pick], [[0], 0, {}]);
world([[800]]); btn('PK1', 'All of it'); fresh('state.packingLog[0].insKg=800', true); fill(); go(); ok('another inspector was first: stopped', /Nothing is left to inspect here/.test(await wait())); eq('1 record only', I().length, 0);
world([[800]]); btn('PK1', 'Part of it'); bags('PK1', 50); fresh("packInspForm.bags.PK1='60'", true); fill(); go(); ok('typed during the check: not saved', /You changed something/.test(await wait()) && I().length === 0);
world([[800]]); btn('PK1', 'All of it'); fresh('closeModal()', true); fill(); go(); ok('closed during the check: not saved', /closed before it was saved/.test(await wait()) && I().length === 0);
world([[800]]); btn('PK1', 'All of it'); fresh('', true); fill(); go(); go(); await wait(); eq('pressed twice: saved once', [run('__n'), I().length], [1, 1]); run('__can=false');
/* 5d. review 25 Dec */
world([[800], [800]]); run('state.packingLog[0].kg=1600'); btn('PK1', 'All of it'); ok('the Kg changed before the press: not answered', /changed a moment ago/.test(said()) && F().pick.PK1 === undefined && /200 bags, 1,600 Kg/.test(plain(sheet()))); btn('PK1', 'All of it'); eq('pressed again: taken', F().pick.PK1, 'all');
run("state.packingLog[0].brandBatchNo='BA99'"); btn('PK2', 'Not now'); fill(); ok('a batch number corrected after the press: stopped', /changed while/.test(go()));
world([[2000]], { pack: 1000 }); btn('PK1', 'Part of it'); bags('PK1', '0.0004'); fill(); ok('next to nothing: refused', /above 0/.test(go())); world([[800]]); btn('PK1', 'Part of it'); bags('PK1', '0.00005'); fill(); ok('and in bags', /above 0/.test(go()) && I().length === 0);
world([[1000.4]], { pack: 20 }); btn('PK1', 'Part of it'); bags('PK1', 50); fill(); go(); eq('every bag typed leaves no crumb', ins(), [1000.4]); world([[12]]); ok('1.5 bags: no Part of it', !/>Part of it</.test(sheet()));
world([[800], [800]]); ok('no record checks before a batch is picked', !/Check against the record/i.test(sheet())); btn('PK1', 'All of it'); ok('then they show', /Check against the record/i.test(sheet())); run("packInspForm.verify=packInspForm.verify.map(function(){return 'pass'})"); btn('PK2', 'Not now'); eq('kept when the batches stay the same', F().verify.slice(1).every(x => x === 'pass'), true); btn('PK2', 'All of it'); eq('asked again for other batches', F().verify.some(x => x === 'pass'), false);
/* 5e. second review */
world([[50]], { pack: 0.5 }); btn('PK1', 'Part of it'); bags('PK1', 99); fill(); ok('the last 0.5 Kg bag would never come back: refused', /too little to come back/.test(go())); bags('PK1', 98); fill(); go(); eq('98 bags: saved', ins(), [49]); run("packInspForm=null; openPackInspect('O1','L1')"); ok('and the other 2 bags come back', /2 bags, 1 Kg/.test(plain(sheet())));
world([[800], [800]]); btn('PK1', 'All of it'); run("packInspForm.bag.price='450'"); btn('PK1', 'Not now'); btn('PK2', 'All of it'); ok('the price read off 1 batch is not kept for another', F().bag.price === '');
world([[800]]); btn('PK1', 'All of it'); fresh('', true); run("__late=null; srvUpToDate=function(){ return new Promise(function(r){ __late=r; }); }; __st=setTimeout; setTimeout=function(g){ g(); return 0; }"); fill(); go(); ok('a reply that stalls: told, not blocked', /too slow/.test(await wait()) && run('_piBusy') === 0); run('setTimeout=__st; __late(true)'); await wait(); eq('and a late reply saves nothing', I().length, 0); run('__can=false');
/* 5c. words */
world([[800], [800]]); ok('the sheet says what a fail does', /If you fail it, every batch you picked goes on hold, all of it/.test(plain(sheet()))); run("unitOf=function(){ return 'L'; }"); world([[120]], { pack: 1 }); btn('PK1', 'Part of it'); ok('liquids are packs, not bags', /120 packs, 120 L/.test(plain(sheet())) && /How many packs did you inspect/.test(sheet())); run("unitOf=function(){ return 'Kg'; }");
/* 6. told and written */
const N = J("CHANGE_NOTES.filter(function(n){return n.id==='2026-12-25c'})[0].to"); ok('the QA Inspector has a note', /Not now/.test(N['QA Inspector'].what)); ok('the Guide', /How much of a packed lot was inspected/.test(run('guideRules()')) && /Inspecting packed bags/.test(run('guideHow()'))); eq('its number', J("SYSDOC_RULE_IDS['How much of a packed lot was inspected']"), 'R-084');
report(NAME); })();

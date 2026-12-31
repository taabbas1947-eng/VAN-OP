/* BUILD 2026-12-25a (D-476, R-082, E12). Tahir, 25 Dec 2026, option 2: a truck that has left is corrected with a reason; the vehicle, the dates and
   delivered or not wait for the Plant Manager; the DC number is fixed, only the COO corrects it. The whole app is loaded and the real sheet runs;
   every order, truck and number here is invented. Fails on the 24f build. Run: node apps/o2s/tests/truckfix1225a.test.js */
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
const NAME = 'Correcting a truck that has left (2026-12-25a)', sheet = () => els.modal.innerHTML, plain = h => String(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const as = (role, user, name) => { w.__r = role; w.__u = user; w.__n = name; run("state.role=__r; state.currentUser={name:__n,username:__u,role:__r}; _plMemo=null; _cnCards={};"); };
const saad = () => as('Supply Chain', 'saad', 'Saad'), fahim = () => as('Plant Manager', 'fahim', 'Fahim'), coo = () => as('COO', 'coo', 'The COO');
const said = () => J('__t.splice(0)').join(' // ');
const LN = () => J('state.orders[0].lines[0]'), S = (i = 0) => J('state.shipments[' + i + ']'), Q = () => J('state.dcFixes');
function world(x) { w.__x = x || {}; run(`(function(){ var ship=function(id,disp,dc,d,del,kg){ return {id:id,dispId:disp,po:'PO-1',lid:'L1',client:'Client A',brand:'Brand A',kg:kg,pack:25,dc:dc,dispatch:d,delivered:del,deliveredVia:'Phone call',deliveryNote:'n1',vehicle:'ABC 123',carrier:'',destination:'Lahore',bilty:'',stage:'delivered',gatePass:'GP-'+dc,dcStatus:'approved',dispCounted:true,qa:{pass:true,actualDate:'2026-12-10'},batches:[{lotId:'PK1',batch:'X1',brand:'Y1',kg:kg}]}; };
  state.orders=[{id:'O1',po:'PO-1',client:'Client A',acknowledged:true,focalPerson:'Mr PO',focalPhone:'0300',lines:[{id:'L1',brand:'Brand A',base:'Brand A',ordered:5000,packed:3000,dispatched:3000,delivered:3000,dispatchDate:'2026-12-10',deliveredDate:'2026-12-12',invoicePrice:1}]}];
  state.packingLog=[{id:'PK1',po:'PO-1',lid:'L1',brand:'Brand A',kg:3000,shipKg:3000,insKg:3000,date:'2026-12-08',actualDate:'2026-12-08',shift:'Morning'}];
  state.shipments=[ship('S1','D1','501','2026-12-10','2026-12-12',2000),ship('S2','D2','502','2026-12-11','2026-12-11',1000)];
  state.dcFixes=[]; state.corrections=[]; state.fixNotices=[]; state.noticeSigns=[]; state.actionLog=[]; state.audit=[]; state.invoiceTicks=[]; state.changeSeen=[]; state.complaints=[]; Object.assign(state.shipments[0],__x.s||{}); Object.assign(state.orders[0],__x.o||{}); Object.assign(state.orders[0].lines[0],__x.l||{}); shipEditForm=null; __s=0; save=function(){ __s++; }; })()`); said(); }
const open = f => { run("openShipEdit('D1')"); w.__f = f || {}; run('if(shipEditForm){ Object.assign(shipEditForm,__f); renderShipEdit(); }'); };
const put = f => { open(f); run('saveShipEdit()'); return said(); };
const WHY = 'typed wrong at loading';
(async () => {
if (!run("typeof dtApply==='function'")) { ok('a truck that has left is corrected with a reason', false); report(NAME); return; }
run("TODAY=new Date('2026-12-25T10:00:00Z'); srvUpToDate=async function(){ return true; }; var __ap=true; may=function(c){ var r=state.role; if(c==='shipment.plan') return ['Supply Chain','Supply Chain Officer','Warehouse','COO'].indexOf(r)>-1; if(c==='dc.fix_request') return ['Supply Chain','Supply Chain Officer','Warehouse'].indexOf(r)>-1; if(c==='dc.fix_approve') return r==='Plant Manager'; return true; };");
/* 1. the sheet */
world(); saad(); open(); let h = sheet();
ok('the sheet names the DC and both groups', /Correct DC 501/.test(h) && /Saved at once, with your reason/.test(h) && /The Plant Manager approves/.test(h));
ok('the DC number is not a box', !/shipEditForm\.dc=/.test(h) && /does not change/.test(plain(h)) && !/Correct the DC number/.test(h));
ok('no Kg box', !/type="number"/.test(h)); ok('nothing changed, nothing saved', /Nothing is changed/.test(put({ why: WHY })) && run('__s') === 0);
ok('the PO focal person is shown, and is not taken as a change', /Mr PO/.test(h));
fahim(); run("shipEditForm=null; openShipEdit('D1')"); ok('a role that does not plan trucks cannot open it', run('shipEditForm') === null); said();
/* 2. saved at once */
world(); saad(); ok('no reason: refused', /Write why/.test(put({ bilty: '77' })) && S().bilty === '' && run('__s') === 0);
put({ bilty: ' 77 ', why: WHY }); eq('bilty saved, trimmed', S().bilty, '77'); eq('the DC says revised', S().dcRevised, 1); eq('1 save', run('__s'), 1); eq('the other truck is untouched', S(1).bilty, '');
ok('before and after, who and why', (c => c.length === 1 && c[0].changes[0].before === 'empty' && c[0].changes[0].after === '77' && c[0].by === 'Saad' && c[0].reason === WHY)(J('state.corrections')));
ok('1 log line that ends the help', J('state.actionLog').filter(a => /^Truck details corrected: DC 501, bilty/.test(a.what)).length === 1 && J('state.changeSeen').some(r => r.usedAt));
let it = J("dcfActionItems()"); ok('the Warehouse prints it again', it.length === 1 && it[0].label === 'Print DC again' && it[0].role === 'Warehouse' && !/undefined|NaN/.test(it[0].what)); eq('no notice to sign for a small change', J('state.fixNotices'), []);
run("dcfReprintOpen(state.dcFixes[0].id)"); ok('the print sheet: who saved it, and the gate pass', /saved by Saad/.test(sheet()) && /gate pass again too/.test(sheet()) && !/undefined/.test(sheet()));
run("openDcfReview(state.dcFixes[0].id)"); ok('its record needs no approval', /needs no approval/.test(sheet()) && !/Approve and correct/.test(sheet()));
put({ dest: 'Multan', why: WHY }); eq('a second change: still 1 print job', J('dcfActionItems()').length, 1);
world(); saad(); put({ carrier: 'Carrier X', why: WHY }); ok('the carrier is not on the DC: no print job, but a record', S().carrier === 'Carrier X' && !S().dcRevised && Q().length === 0 && J('state.corrections').length === 1);
world(); saad(); ok('an empty destination is refused', /Enter the destination/.test(put({ dest: '', why: WHY })) && S().destination === 'Lahore');
/* 3. waits for the Plant Manager */
world(); saad(); put({ vehicle: 'ABC 124', dest: 'Multan', why: WHY }); eq('the vehicle waits, the destination is saved', [S().vehicle, S().destination, Q()[0].status], ['ABC 123', 'Multan', 'asked']);
it = J('dcfActionItems()'); ok('a job for the Plant Manager with old and new', it.some(x => x.role === 'Plant Manager' && /vehicle ABC 123 → ABC 124/.test(x.what)));
open(); ok('while it waits, the 6 fields are closed, the phone is not', (sheet().match(/ disabled/g) || []).length === 6 && !/tel" disabled/.test(sheet()) && /waiting for the Plant Manager/.test(sheet()));
ok('a second ask on the same DC is refused', /already waiting/.test(put({ vehicle: 'Z', why: WHY })) && Q().filter(q => q.status === 'asked').length === 1);
run('approveDcFix(state.dcFixes[0].id)'); await 0; await 0; ok('the asker cannot approve', S().vehicle === 'ABC 123'); said();
fahim(); run('openDcfReview(state.dcFixes[0].id)'); ok('the approval sheet: before, after, why', /ABC 123/.test(sheet()) && /ABC 124/.test(sheet()) && sheet().indexOf(WHY) > -1 && /Approve and correct/.test(sheet()) && !/Keying|Other —|undefined/.test(sheet()));
await run('approveDcFix(state.dcFixes[0].id)'); eq('approved', [S().vehicle, S().kg, LN().dispatched, LN().delivered], ['ABC 124', 2000, 3000, 3000]);
ok('read and sign for the dispatch team', (n => n.length === 1 && n[0].roles.join() === 'Warehouse,Supply Chain,Supply Chain Officer,Plant Manager')(J('state.fixNotices'))); eq('still 1 print job', J('dcfActionItems()').filter(x => x.label === 'Print DC again').length, 1);
eq('approving twice does nothing', run("dcfApply(state,state.dcFixes[0],{name:'x'},'2026-12-25')"), false);
world(); saad(); put({ vehicle: 'ABC 124', why: WHY }); run("state.shipments[0].vehicle='OTHER'"); fahim(); await run('approveDcFix(state.dcFixes[0].id)'); ok('changed since it was asked: not approved', S().vehicle === 'OTHER' && /changed after this was asked/.test(said()));
world(); saad(); put({ vehicle: 'ABC 124', why: WHY }); fahim(); run("dcfRefuseWhy='gate pass says 123'"); await run('refuseDcFix(state.dcFixes[0].id)'); saad(); ok('refused: the asker reads why, nothing changed', S().vehicle === 'ABC 123' && J('dcfActionItems()').some(x => x.label === 'DC fix refused' && x.who === 'saad' && /gate pass says 123/.test(x.what)));
ok('and can ask again', !/waiting/.test(put({ vehicle: 'ABC 125', why: WHY })) && Q().filter(q => q.status === 'asked').length === 1);
world(); saad(); ok('an empty vehicle is refused', /Enter the vehicle/.test(put({ vehicle: ' ', why: WHY })));
/* 3b. the driver, the driver's phone and the seal (Tahir, 25 Dec: yes, add them) */
const D3 = { driver: 'Driver One', driverContact: '0301', seal: 'SL1' }, W3 = () => { world({ s: D3 }); saad(); }, T3 = () => [S().driver, S().driverContact, S().seal];
W3(); open(); ok('the sheet has the 3, filled in', ['Driver One', '0301', 'SL1'].every(v => sheet().indexOf('value="' + v + '"') > -1) && !/cannot be changed after the truck has left/.test(sheet()));
W3(); put({ driverContact: '0302', why: WHY }); eq('the phone alone is saved at once', [T3(), Q()[0].status, S().dcRevised], [['Driver One', '0302', 'SL1'], 'done', 1]); run("dcfReprintOpen(state.dcFixes[0].id)"); ok('...and the gate pass is printed again too', /Print the gate pass again too/.test(sheet()));
W3(); put({ driver: 'Driver Two', driverContact: '0302', seal: 'SL2', why: WHY }); eq('driver, phone and seal wait together', [T3(), Q().length, Q()[0].status, Object.keys(Q()[0].set).sort()], [['Driver One', '0301', 'SL1'], 1, 'asked', ['driver', 'driverContact', 'seal']]);
open(); ok('while the driver waits, the phone is closed too', (sheet().match(/ disabled/g) || []).length === 7); ok('...also when it is typed', /phone is corrected after that is answered/.test(put({ driverContact: '0309', why: WHY })) && S().driverContact === '0301');
fahim(); run("openDcfReview(state.dcFixes[0].id)"); ok('the Plant Manager sees old and new', ['Driver One', 'Driver Two', '0301', '0302', 'SL1', 'SL2'].every(v => sheet().indexOf(v) > -1)); await run('approveDcFix(state.dcFixes[0].id)'); eq('approved: all 3', T3(), ['Driver Two', '0302', 'SL2']); ok('...and printed on the gate pass job', /Driver Two/.test(run("dcfReprintOpen(state.dcFixes[0].id); document.getElementById('modal').innerHTML")) && /gate pass again too/.test(sheet()));
W3(); put({ driver: 'Driver Two', driverContact: '0302', why: WHY }); fahim(); run("dcfRefuseWhy='gate pass says One'"); await run('refuseDcFix(state.dcFixes[0].id)'); eq('refused: the old driver keeps the old phone', T3(), ['Driver One', '0301', 'SL1']);
W3(); open({ driver: 'Driver Two' }); ok('driver without a phone: asked about', /phone stays 0301/.test(sheet())); open({ driver: 'Driver Two', driverContact: '0302' }); ok('...not when both change', !/phone stays/.test(sheet())); open({ seal: 'SL2' }); ok('...nor for the seal', !/phone stays/.test(sheet()));
W3(); ok('an empty driver is refused', /Enter the driver/.test(put({ driver: ' ', why: WHY })) && Q().length === 0); ok('an empty phone is refused', /driver’s phone/.test(put({ driver: 'Driver One', driverContact: '', why: WHY })) && S().driverContact === '0301');
W3(); put({ seal: '', why: WHY }); fahim(); await run('approveDcFix(state.dcFixes[0].id)'); eq('a seal that was not there can be taken off', S().seal, '');
W3(); open({ bilty: '5', why: WHY }); run("state.shipments[0].driver='Other'; saveShipEdit()"); ok('someone changed the driver meanwhile: refused', /Someone changed this truck/.test(said()) && S().bilty === '');
W3(); run("state.shipments.push(Object.assign({},state.shipments[0],{id:'S3',kg:500}))"); put({ driver: 'Driver Two', why: WHY }); fahim(); await run('approveDcFix(state.dcFixes[0].id)'); eq('2 products: the driver changes on both', [S().driver, S(2).driver], ['Driver Two', 'Driver Two']);
/* 3c. the review of 25 Dec: the latest records first, before a save and before a cancel */
run("(function(){ var b=document.getElementById('modalBg'), o=false; b.classList={add:function(){o=true;},remove:function(){o=false;},contains:function(){return o;},toggle:function(){}}; })()"); const UTD = run('srvUpToDate'); const srv = (ok, during) => { w.__ok = ok; w.__d = during || ''; run("srvUpToDate=async function(){ srvUpToDate.why=''; if(__d) (0,eval)(__d); return __ok; }"); };
W3(); open({ driverContact: '0309', why: WHY }); ok('the button checks first', /onclick="saveShipEditNow\(\)"/.test(sheet())); srv(true); await run('saveShipEditNow()'); eq('nothing changed: saved', S().driverContact, '0309');
W3(); open({ driverContact: '0309', why: WHY }); srv(false, "state=JSON.parse(JSON.stringify(state)); state.shipments[0].driver='Driver Two'; state.shipments[0].driverContact='0402';"); await run('saveShipEditNow()'); ok('a new driver was approved meanwhile: refused, his phone stays', S().driverContact === '0402' && /Someone changed this truck/.test(said()) && run('__s') === 0);
W3(); open({ driverContact: '0309', why: WHY }); srv(true, 'closeModal()'); await run('saveShipEditNow()'); ok('closed while it checked: nothing saved, and said', S().driverContact === '0301' && /closed before it was saved/.test(said()));
W3(); open({ driverContact: '0309' }); srv(true, "__asked=1"); run('__asked=0'); await run('saveShipEditNow()'); ok('no reason: refused at once', /Write why/.test(said()) && run('__asked') === 0);
W3(); put({ seal: 'SL2', why: WHY }); srv(true, "dcfApply(state,state.dcFixes[0],{name:'Fahim'},'2026-12-25'); state.dcFixes[0].status='done'; state.dcFixes[0].reprint={status:'open'};"); await run('cancelDcFix(state.dcFixes[0].id)'); ok('approved while it is cancelled: it stays approved, and is printed', Q()[0].status === 'done' && J("dcfActionItems()").some(x => x.label === 'Print DC again') && /approved/.test(said()));
W3(); put({ seal: 'SL2', why: WHY }); srv(true); await run('cancelDcFix(state.dcFixes[0].id)'); eq('else it is cancelled', [Q()[0].status, S().seal], ['cancelled', 'SL1']); 
W3(); open({ dest: 'Multan', why: WHY }); srv(true, "shipEditForm.dest='Mul'"); await run('saveShipEditNow()'); ok('typed while it checked: not saved half typed', S().destination === 'Lahore' && run('__s') === 0 && /press the button again/.test(said()));
W3(); put({ seal: 'SL2', why: WHY }); run('openDcfReview(state.dcFixes[0].id)'); srv(true, "openShipEdit('D2'); shipEditForm.dest='typed'"); await run('cancelDcFix(state.dcFixes[0].id)'); ok('31e: another sheet opened meanwhile: not cancelled, and that sheet stays open', Q()[0].status === 'asked' && /sheet was closed/.test(said()) && run("$('modalBg').classList.contains('open')") && run('shipEditForm.dest') === 'typed');
W3(); put({ seal: 'SL2', why: WHY }); srv(false, "srvUpToDate.why='failed'"); await run('cancelDcFix(state.dcFixes[0].id)'); ok('our last save failed: not cancelled', Q()[0].status === 'asked'); w.__utd = UTD; run('srvUpToDate=__utd');
W3(); put({ driver: 'Driver Two', why: WHY }); open(); ok('the closed phone is explained', /phone is closed: a change of the driver waits/.test(sheet())); run("state.dcFixes[0].status='done'; state.dcFixes[0].reprint={status:'open'}; dcfReprintOpen(state.dcFixes[0].id)"); ok('the print sheet has the gate pass, and names the inspection report', /printGatePass\(/.test(sheet()) && /inspection report shows these details too/.test(sheet()));
W3(); put({ focal: 'Mr New', why: WHY }); run("dcfReprintOpen(state.dcFixes[0].id)"); ok('...the report is not named for a focal person', !/inspection report/.test(sheet()));
/* 4. dates */
const bad = async (n, f, re, x) => { world(x); saad(); const m = put(Object.assign({ why: WHY }, f)); ok(n, re.test(m) && Q().length === 0 && run('__s') === 0, m); };
await bad('a truck before its bags were packed', { date: '2026-12-07' }, /packed on/); await bad('a date in the future', { date: '2026-12-26' }, /future/); await bad('before 1 July 2026', { date: '2026-06-30' }, /1 Jul 2026/);
await bad('left after it was delivered', { date: '2026-12-13' }, /before it left/); await bad('delivered before it left', { deliveredDate: '2026-12-09' }, /before it left/); await bad('delivered in the future', { deliveredDate: '2026-12-26' }, /future/); await bad('an emptied delivered date', { deliveredDate: '' }, /Enter the delivered date/);
world(); saad(); put({ date: '2026-12-09', deliveredDate: '2026-12-10', why: WHY }); fahim(); await run('approveDcFix(state.dcFixes[0].id)'); eq('both dates, and the line follows', [S().dispatch, S().delivered, LN().dispatchDate, LN().deliveredDate], ['2026-12-09', '2026-12-10', '2026-12-09', '2026-12-11']);
world({ s: { dispatch: '2026-06-01' }, l: { dispatchDate: '2026-06-01' } }); saad(); put({ vehicle: 'ABC 9', why: WHY }); eq('an old truck: another detail is not stopped by its date', Q().length, 1);
world(); saad(); open({ date: '2026-12-09' }); ok('the same month: no month warning', !/monthly figures/.test(sheet())); w.__q = null; run("__q=dtWarnings(state,{dispId:'D1',kg:2000,set:{dispatch:{from:'2026-12-10',to:'2026-11-30'}}})"); ok('another month is said', /2,000 Kg\/L move from 2026-12 to 2026-11/.test(run('__q.join()')));
/* 5. back to in transit */
world(); saad(); put({ delivered: false, why: WHY }); eq('still delivered while it waits', S().delivered, '2026-12-12'); fahim(); await run('approveDcFix(state.dcFixes[0].id)');
eq('in transit again', [S().delivered, S().stage, S().deliveredVia, S().undelivered.was, S().undelivered.via], [null, 'in_transit', '', '2026-12-12', 'Phone call']); eq('the line: delivered and its date', [LN().delivered, LN().deliveredDate, LN().dispatched], [1000, '2026-12-11', 3000]);
ok('not printed on the DC: no print job', !S().dcRevised && !J('dcfActionItems()').length); eq('the list shows it in transit', run("dispatchGroups().find(function(g){return g.dispId==='D1';}).stageNow"), 'in_transit');
saad(); open(); ok('its sheet now sends the person to Delivered', /When it arrives, press/.test(plain(sheet())));
await bad('a closed PO', { delivered: false }, /is closed/, { o: { closed: { at: 'x' } } }); await bad('a line closed short', { delivered: false }, /closed short/, { l: { shortClose: { approvedAt: '2026-12-20T10:00:00Z' } } });
world(); run("invNow=function(d,p){ return {taxInv:'T-9'}; }"); saad(); ok('an invoiced DC', /marked invoiced/.test(put({ delivered: false, why: WHY })) && Q().length === 0); open({ vehicle: 'Q' }); ok('another detail on an invoiced DC: warned, allowed', /Tell Finance/.test(sheet())); run('invNow=function(){ return null; }');
/* 6. the DC number */
world(); saad(); open({ dc: '503' }); run('saveShipEdit()'); ok('nobody else changes it, whatever the form holds', S().dc === '501'); said();
world(); coo(); open(); ok('the COO has the button', /Correct the DC number/.test(sheet()));
for (const [n, v, re] of [['used by another truck', '502', /already used/], ['above the next number', '504', /next DC number is 503/], ['not digits', '50-1', /digits only/], ['empty', '', /digits only/]]) { world(); coo(); ok('refused: ' + n, re.test(put({ dc: v, why: WHY })) && S().dc === '501'); }
world(); run("state.shipments[1].voided=true"); coo(); ok('refused: a cancelled truck used it', /already used/.test(put({ dc: '502', why: WHY })));
world(); coo(); put({ dc: '503', why: WHY }); ok('corrected, and printed again', S().dc === '503' && Q()[0].dc === '503' && /was 501/.test(J('state.corrections')[0].cascade.join()) && J('dcfActionItems()').length === 1);
world(); saad(); put({ vehicle: 'ABC 124', why: WHY }); coo(); ok('not while a fix waits', /decided first/.test(put({ dc: '503', why: WHY })) && S().dc === '501');
/* 7. which trucks */
for (const [n, s] of [['still at the plant', { stage: 'loading', dispCounted: false }], ['waits for DC approval', { dcStatus: 'pending' }], ['not inspected', { qa: null }]]) { world({ s }); saad(); run("openShipEdit('D1')"); ok('not opened: ' + n, run('shipEditForm') === null && /has not left/.test(said())); }
world({ s: { cameBack: { at: 'x' } } }); saad(); ok('a truck that came back is decided first', /came back/.test(put({ bilty: '1', why: WHY })));
world(); saad(); open({ vehicle: 'ABC 124', why: WHY }); run("state.shipments[0].destination='Elsewhere'; saveShipEdit()"); ok('someone changed the truck meanwhile: refused', /Someone changed this truck/.test(said()) && Q().length === 0);
/* the save clash cases of the code audit (#3): every record is a new copy after a merge */
const MERGE = 'state=JSON.parse(JSON.stringify(state));';
world(); saad(); open({ bilty: '5', why: WHY }); run(MERGE + 'saveShipEdit()'); ok('after a merge, it writes to the truck in the records', S().bilty === '5' && run('__s') === 1 && LN().dispatched === 3000);
world(); saad(); open({ bilty: '5', why: WHY }); run(MERGE + "state.shipments=[]; saveShipEdit()"); ok('a truck no longer in the records: refused', /no longer in the records/.test(said()) && run('__s') === 0);
world(); saad(); open({ bilty: '5', why: WHY }); run(MERGE + "state.shipments.push(Object.assign({},state.shipments[0],{id:'S9',po:'PO-9'})); saveShipEdit()"); ok('a PO added to the truck meanwhile: refused', /added a PO to this truck/.test(said()) && S().bilty === '');
/* Correct a record was a second way, on 1 product row and with no approval */
world(); for (const k of ['vehicle', 'dispatch', 'destination', 'carrier', 'bilty']) ok('Correct a record: ' + k + ' is closed', /Use Edit on the truck/.test(run("correctAllLocked('shipment',state.shipments[0],['" + k + "'])"))); eq('its SO # is as before', run("correctAllLocked('shipment',state.shipments[0],['so'])"), '');
/* 31f (W4): a truck correction that cannot be worked out is not saved or sent */
{ world(); saad(); run("var __dt=dtApply; dtApply=function(){ throw new Error('x'); }"); const s0 = put({ vehicle: 'ABC 124', dest: 'Multan', why: WHY }); ok('31f: nothing saved or sent, and said', /cannot work out the figures of this fix\. Nothing was saved: tell the COO\./.test(s0) && Q().length === 0 && S().vehicle !== 'ABC 124' && S().destination !== 'Multan', s0); run("dtApply=__dt"); }
/* a truck with 2 products */
world({ }); run("state.shipments.push(Object.assign({},state.shipments[0],{id:'S3',kg:500})); state.orders[0].lines[0].dispatched=3500; state.orders[0].lines[0].delivered=3500;"); saad(); put({ vehicle: 'ABC 124', delivered: false, why: WHY }); fahim(); await run('approveDcFix(state.dcFixes[0].id)');
eq('both rows change together, delivered goes down by both', [S().vehicle, S(2).vehicle, S().delivered, S(2).delivered, LN().delivered], ['ABC 124', 'ABC 124', null, null, 1000]);
/* the independent review of 25 Dec */
const PRN = () => J('dcfActionItems()').filter(x => /openDcfReprint|dcfReprintOpen/.test(JSON.stringify(x))).length;
world(); saad(); const s1 = put({ vehicle: 'ABC 124', dest: 'Multan', why: WHY }); ok('address and vehicle at once: said that the DC is printed after the answer', /printed again after the answer/.test(s1), s1);
as('Warehouse', 'shoaib', 'Shoaib'); eq('no print job while the vehicle waits', PRN(), 0); run("dcfReprintOpen(state.dcFixes.find(function(q){ return q.direct; }).id)"); ok('and the sheet says so', /Another change to this DC waits/.test(sheet()));
fahim(); run("openDcfReview(state.dcFixes.find(function(q){ return q.status==='asked'; }).id)"); ok('the Plant Manager can see the DC, and who bought it', /See the DC/.test(sheet()) && /PO PO-1/.test(plain(sheet())));
await run("approveDcFix(state.dcFixes.find(function(q){ return q.status==='asked'; }).id)"); as('Warehouse', 'shoaib', 'Shoaib'); eq('after the approval: 1 print job, not 2', PRN(), 1);
world(); saad(); put({ vehicle: 'ABC 124', dest: 'Multan', why: WHY }); run("(function(){ var q=state.dcFixes.find(function(x){ return x.status==='asked'; }); q.status='refused'; q.refusedBy={name:'Fahim'}; q.refusedWhy='gate pass says 123'; q.refusedAt='2026-12-25T10:00:00Z'; })()");
as('Warehouse', 'shoaib', 'Shoaib'); eq('after a refusal: the print job comes', PRN(), 1);
saad(); run("openDcfReview(state.dcFixes.find(function(q){ return q.status==='refused'; }).id)"); ok('the asker reads what was refused, and can open the truck', /ABC 123 → ABC 124/.test(plain(sheet())) && /Open the truck/.test(sheet()));
world(); coo(); put({ dc: '503', why: WHY }); run("state.shipments[0].dcWas"); eq('the old number stays on the truck', S().dcWas, ['501']); put({ dc: '500', why: WHY }); eq('a printed number is never given to the next truck', run('nextDCNo()'), '504');
run("openShipEdit('D2')"); run("shipEditForm.dc='503'; shipEditForm.why='typed wrong'; saveShipEdit()"); ok('nor to another truck by hand', /already used/.test(said()) && S(1).dc === '502');
world(); coo(); put({ vehicle: 'ABC 124', why: WHY }); open(); ok('the waiting request can be opened from the sheet', /Open the request/.test(sheet()));
world({ s: { approvedDate: '2026-12-10', focalPerson: 'Mr X' } }); run("state.packingLog[0].date=state.packingLog[0].actualDate='2026-11-25'"); saad(); open({ date: '2026-11-30', why: WHY }); ok('another month: the sales day is said', /Sales still count this truck on 2026-12-10/.test(sheet()));
ok('an empty focal person is refused when the PO has one', /An empty box prints the one on the PO: Mr PO/.test(put({ date: '2026-12-10', focal: '', why: WHY })));
ok('on a phone the buttons of a truck card wrap', /max-width:100%;flex-wrap:wrap/.test(html));
/* 2 corrections before the DC is printed: 1 job, and nothing of the first is lost */
world(); saad(); put({ vehicle: 'ABC 124', why: WHY }); fahim(); await run("approveDcFix(state.dcFixes[0].id)"); saad(); put({ focal: 'Mr New', why: WHY }); as('Warehouse', 'shoaib', 'Shoaib');
eq('vehicle, then focal person: 1 print job', PRN(), 1); run("dcfReprintOpen(dcfPrintJobs('D1')[0].id)"); ok('...and the sheet still asks for the gate pass, and names both', /Print the gate pass again too/.test(sheet()) && /ABC 124/.test(sheet()) && /Mr New/.test(sheet()));
run("dcfReprintDone(dcfPrintJobs('D1')[0].id,true)"); eq('printed once: nothing is left', [PRN(), J('state.dcFixes').filter(q => q.reprint.status === 'printed').length], [0, 2]);
world(); saad(); put({ bilty: '77', why: WHY }); run("state.dcFixes.push({id:'W1',kind:'wrongpo',status:'done',dispId:'D1',dc:'501',rowId:'S1',brand:'Brand A',by:{name:'Saad'},at:'2026-12-20',approvedAt:'2026-12-20',fromPo:'PO-7',toPo:'PO-1',rows:[],reprint:{status:'open'}})"); eq('with a fix of another kind: 1 job', PRN(), 1); run("dcfReprintOpen(state.dcFixes[0].id)"); ok('...which still names the wrong and the right PO', /PO-7/.test(sheet()) && /replace the old one/.test(sheet()));
world(); saad(); put({ bilty: '77', why: WHY }); run("state.shipments[0].voided=true"); eq('a cancelled truck: nothing to print', PRN(), 0);
/* 8. ways to it */
world(); saad(); ok('Edit on the truck card', /openShipEdit\('D1'\)/.test(run("shipCard(dispatchGroups().find(function(g){return g.dispId==='D1';}),'delivered',true,false)"))); fahim(); ok('no Edit for the Plant Manager', !/openShipEdit/.test(run("shipCard(dispatchGroups()[0],'delivered',false,true)")));
saad(); const D = J("nlDoors('dc','D1').doors"); ok('Fix this on a DC has it', D.some(d => d.k === 'details' && d.right && !d.ok && /openShipEdit/.test(d.run)));
run("openDcFix('D1')"); ok('Fix a delivered DC points to it, and does not list it as a kind', /Vehicle, driver, date or address is wrong/.test(sheet()) && !/'kind',\\?'details'/.test(sheet()));
/* 9. a name with HTML in it */
world({ s: { vehicle: '<img src=x>' } }); saad(); put({ vehicle: '<b>1</b>', why: '<i>why it is</i>' }); fahim(); run('openDcfReview(state.dcFixes[0].id)'); ok('typed text is shown as text', !/<img src=x>|<b>1<\/b>|<i>why/.test(sheet()) && !/<img src=x>|<b>1<\/b>/.test(J('dcfActionItems()')[0].what));
report(NAME);
})().catch(e => { ok('the test ran to its end: ' + (e && e.stack || e), false); report(NAME); process.exitCode = 1; });

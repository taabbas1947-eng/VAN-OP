/* BUILD 2026-12-25b (D-477, R-083, E13). Tahir, 25 Dec 2026, option 1: the Kg of a truck or a stock move is whole bags; if not, O2S stops it and gives the
   nearest whole bags on 2 buttons. The whole app is loaded and the real sheets run; every order and number here is invented.
   Fails on the 25a build. Run: node apps/o2s/tests/wholebags1225b.test.js */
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
const NAME = 'Whole bags on trucks and stock moves (2026-12-25b)', sheet = () => els.modal.innerHTML, plain = h => String(h).replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/\s+/g, ' ');
const as = (role, user, name) => { w.__r = role; w.__u = user; w.__n = name; run("state.role=__r; state.currentUser={name:__n,username:__u,role:__r}; _plMemo=null; _cnCards={};"); };
const saad = () => as('Supply Chain', 'saad', 'Saad'), fahim = () => as('Plant Manager', 'fahim', 'Fahim');
const said = () => J('__t.splice(0)').join(' // ');
/* lots: [[kg, ins, ship]] on PO-1; line: overrides */
function world(lots, line) { w.__lots = lots; w.__l = line || {}; run(`(function(){ var tot=__lots.reduce(function(a,x){ return a+x[0]; },0);
  state.orders=[{id:'O1',po:'PO-1',so:'SO-1',erpSo:'SO-1',client:'Client A',acknowledged:true,received:'2026-12-01',lines:[Object.assign({id:'L1',brand:'Brand A',base:'Brand A',pack:8,ordered:8000,packed:tot,dispatched:0,delivered:0,invoicePrice:1},__l)]},
    {id:'O2',po:'PO-2',so:'SO-2',erpSo:'SO-2',client:'Client A',acknowledged:true,received:'2026-12-02',lines:[Object.assign({id:'L2',brand:'Brand A',base:'Brand A',pack:8,ordered:8000,packed:0,dispatched:0,delivered:0,invoicePrice:1},__l.pack?{pack:__l.pack}:{})]}];
  state.packingLog=__lots.map(function(x,i){ return {id:'PK'+(i+1),po:'PO-1',lid:'L1',brand:'Brand A',kg:x[0],insKg:x[1]==null?x[0]:x[1],shipKg:x[2]||0,date:'2026-12-0'+(i+1),actualDate:'2026-12-0'+(i+1),baseBatchNo:'B'+(i+1),brandBatchNo:'BA2600'+(i+1),shift:'Morning'}; });
  state.shipments=[]; state.poMoves=[]; state.inspections=[]; state.batches=[]; state.dcFixes=[]; state.corrections=[]; state.actionLog=[]; state.audit=[]; state.changeSeen=[]; state.complaints=[]; state.noticeSigns=[]; dispForm=null; mpForm=null; pmvForm=null; __s=0; __tk=0; save=function(){ __s++; }; })()`); said(); }
const btns = h => (h.match(/<div class="note sg bad wbn"[\s\S]*?<\/div><\/div>/) || [''])[0].match(/<button[^>]*>[^<]*<\/button>/g) || [];
const names = h => btns(h).map(b => plain(b).trim());
const press = (h, n) => { w.__c = (btns(h)[n].match(/onclick="([^"]*)"/) || [])[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&'); run(w.__c); };
const plan = kg => { run("openDispatch('O1'); dispLineToggle(0)"); if (kg != null) { w.__k = String(kg); run('dispLineQty(0,__k); dispQtyDone(0)'); } };
const fillD = () => run("Object.assign(dispForm,{dest:'Lahore',transportType:'Ex-factory',vehicle:'ABC 10',driver:'Akram',driverContact:'03001234567',so:'SO-1',dc:'900'})");
const LN = () => J('dispForm.lines[0]');
(async () => {
if (!run("typeof wbCheck==='function'")) { ok('a truck and a stock move take whole bags', false); report(NAME); return; }
run("unitOf=function(){ return 'Kg'; }; TODAY=new Date('2026-12-25T10:00:00Z'); srvUpToDate=async function(){ return true; }; may=function(c){ var r=state.role; if(c==='stock.move_request') return r==='Supply Chain'||r==='COO'; if(c==='stock.move_approve') return r==='Plant Manager'||r==='COO'; return true; };");
/* 1. Plan the truck */
world([[2000]]); saad(); plan(); eq('starts with all that is ready', LN().qty, 2000); eq('no red line on whole bags', names(sheet()), []);
plan(1250); let h = sheet(); eq('2 buttons, below and above', names(h), ['156 bags, 1,248 Kg', '157 bags, 1,256 Kg']); ok('the sentence: ' + plain(h).slice(0, 10), /1,250 Kg of Brand A is not whole bags of 8 Kg \(156\.25\)/.test(plain(h)));
ok('the bag count is red', /id="disp_pk_0" style="font-size:11px;color:var\(--red\)/.test(h));
fillD(); run('saveDispatch()'); ok('the save stops and says why', /not whole bags of 8 Kg.*Nothing was saved/.test(said())); eq('no truck', J('state.shipments').length, 0); ok('no read back', !/Check the truck before it is saved/.test(sheet()));
run('renderDispatchModal()'); press(sheet(), 0); eq('button 1 puts 1,248', LN().qty, 1248); eq('the red line is gone', names(sheet()), []);
run('saveDispatch()'); ok('then the read back', /Check the truck before it is saved/.test(sheet())); run("saveDispatch('read')"); eq('and the truck is saved with 1,248', J('state.shipments.map(function(x){return x.kg})'), [1248]);
world([[2000]]); plan(1250); press(sheet(), 1); eq('button 2 puts 1,256', LN().qty, 1256);
world([[2000]]); plan(3); eq('less than 1 bag: only the bag above', names(sheet()), ['1 bag, 8 Kg']);
world([[2004]]); plan(); eq('4 Kg left over are not filled in', LN().qty, 2000); plan(2004); eq('no button above what is ready', names(sheet()), ['250 bags, 2,000 Kg']);
world([[2004]]); plan(5000); ok('more than ready: it says what is ready', /Only 2,004 Kg of Brand A is ready\. That is not whole bags/.test(plain(sheet()))); eq('and offers it in whole bags', names(sheet()), ['250 bags, 2,000 Kg']);
world([[2000]]); plan(5000); eq('more than ready, but ready is whole bags: as before', names(sheet()), []);
world([[1999.98]]); plan(); eq('the sheet starts with 2,000', LN().qty, 2000); plan(2000); eq('part Kg of old records are not a part bag', names(sheet()), []);
/* left out */
world([[2350]], { pack: 1000, ordered: 5000 }); plan(1350); eq('a 1,000 L container can go part filled', names(sheet()), []); run("dispForm=null"); plan(); eq('and is filled in as before', LN().qty, 2350);
world([[300]], { ordered: 300 }); plan(); eq('the order is 37.5 bags, packed in full: all 300 filled in', LN().qty, 300); eq('and allowed', names(sheet()), []); plan(290); eq('part of it is still whole bags', names(sheet()), ['36 bags, 288 Kg', '37 bags, 296 Kg']);
world([[296]], { ordered: 300 }); plan(290); eq('the same order, not packed in full', names(sheet()), ['36 bags, 288 Kg', '37 bags, 296 Kg']);
world([[300]], { pack: 0 }); run("var __sp=seedPackForBrand; seedPackForBrand=function(){ return 0; }"); plan(77); eq('no pack size: not checked', names(sheet()), []); run('seedPackForBrand=__sp');
world([[100.5]], { pack: 0.5, ordered: 500 }); plan(); eq('a half Kg pack: 201 bags', LN().qty, 100.5); eq('is whole', names(sheet()), []); ok('201 pk', /201 pk/.test(sheet())); plan(33); eq('33 Kg is 66 bags', names(sheet()), []);
world([[150], [150, 0]], { ordered: 300 }); plan(); eq('half of a part-bag order cleared: whole bags only', LN().qty, 144); plan(150); eq('150 is stopped', names(sheet()), ['18 bags, 144 Kg']);
world([[300]], { ordered: 300 }); plan(298); eq('near the end: all that is here is offered', names(sheet()), ['37 bags, 296 Kg', 'All that is here, 300 Kg']); press(sheet(), 1); eq('and accepted', names(sheet()), []);
world([[2004]]); plan(); ok('the sheet says why 4 Kg are left out', /4 Kg more is in the records\. It is less than 1 bag/.test(plain(sheet())));
world([[1254]]); plan(1254); run("nlTkRefit(state.orders[0],dispForm.lines)"); eq('refilled in whole bags after a refusal', LN().qty, 1248);
/* batches by hand */
world([[1000], [1000]]); plan(1200); eq('oldest first: only the total is checked', names(sheet()), []); run("dispLotTake(0,'PK2','300')"); h = sheet();
ok('by hand: the batch is named', /300 Kg from batch BA26002 is not whole bags/.test(plain(h))); eq('its 2 buttons', names(h), ['37 bags, 296 Kg', '38 bags, 304 Kg']); press(h, 1); eq('only that batch changes', LN().take, { PK1: 1000, PK2: 304 }); eq('the quantity follows', LN().qty, 1304); ok('still chosen by hand', LN().manual === true);
run("dispLotTake(0,'PK2','3')"); eq('less than 1 bag from a batch: none, or 1 bag', names(sheet()), ['None from this batch', '1 bag, 8 Kg']); press(sheet(), 0); eq('none', LN().take, { PK1: 1000, PK2: 0 }); eq('right', names(sheet()), []);
world([[1003], [997]]); plan(2000); run("dispLotTake(0,'PK1','1003')"); eq('all that is left of 2 batches, together whole bags', names(sheet()), []);
run("dispLotTake(0,'PK2','0')"); eq('1 of them alone is not', names(sheet()), ['125 bags, 1,000 Kg']); fillD(); run('saveDispatch()'); ok('and the save stops', /batch BA26001 is not whole bags/.test(said())); eq('no truck by hand', J('state.shipments').length, 0);
/* 2. several POs */
world([[2000]]); run("mpStart('Client A')"); ok('Start shipment opens', !!J('mpForm')); run("mpForm.orders[0].lines[0].on=true; mpLineQty(0,0,'1250'); mpQtyDone(0,0)"); h = sheet(); eq('the same 2 buttons', names(h), ['156 bags, 1,248 Kg', '157 bags, 1,256 Kg']);
run("mpForm.dest='Lahore'"); said(); run('mpGo(2)'); ok('Next stops', /not whole bags/.test(said())); eq('still on step 1', J('mpForm.step'), 1); press(sheet(), 0); eq('1,248', J('mpForm.orders[0].lines[0].qty'), 1248); ok('and it says how many bags', /156 bags/.test(plain(sheet()))); run('mpGo(2)'); eq('Next goes on', J('mpForm.step'), 2);
run("Object.assign(mpForm,{truckSize:'5t',transportType:'Ex-factory',vehicle:'ABC 10',driver:'Akram',driverContact:'0300-1234567',dest:'Lahore',step:4}); renderMPShip(); mpForm.orders[0].lines[0].qty=1250; mpForm.readSig=mpReadSig(); mpCreate()"); ok('the save checks again', /not whole bags/.test(said())); eq('no truck', J('state.shipments').length, 0); eq('back on step 1', J('mpForm.step'), 1);
world([[2004]]); run("mpStart('Client A')"); eq('several POs: starts in whole bags', J('mpForm.orders[0].lines[0].qty'), 2000);
/* 3. Move packed stock */
const mv = kg => { run("openMoveStock('PO-1','L1')"); w.__kg = kg; run("pmvForm.to='PO-2|L2'; pmvForm.reason='Packed on the wrong PO'; pmvForm.kg=__kg; renderMoveStock()"); };
world([[1000], [1000]]); saad(); mv({ PK1: '1250' }); ok('more than the batch has: refused as before', (run('submitMoveStock()'), said()).length > 0);
mv({ PK2: '300' }); eq('move: 2 buttons', names(sheet()), ['37 bags, 296 Kg', '38 bags, 304 Kg']); run('submitMoveStock()'); ok('not sent', /not whole bags.*Nothing was sent/.test(said())); eq('no move', J('state.poMoves').length, 0);
press(sheet(), 0); ok('the box has 296: ' + J('pmvForm.kg').PK2, +J('pmvForm.kg').PK2 === 296); ok('and it says the bags', /In all 296 Kg, 37 bags/.test(plain(sheet())));
run('submitMoveStock()'); eq('sent', J('state.poMoves.map(function(m){return m.kg})'), [296]); fahim(); eq('nothing against it on the approval', J('pmvProblems(state.poMoves[0])').filter(x => /whole bags/.test(x)), []);
run('state.poMoves[0].lots[0].kg=300; state.poMoves[0].kg=300'); ok('a move with a part bag (asked on an old tab) is stopped', /300 Kg from batch BA26002 is not whole bags.*Refuse it/.test(J('pmvProblems(state.poMoves[0])').join()));
world([[2350]], { pack: 1000, ordered: 5000 }); saad(); mv({ PK1: '350' }); eq('a container moves part filled', names(sheet()), []); ok('and no bags are counted', !/In all/.test(plain(sheet())));
world([[1003], [997]]); mv({ PK1: '1003', PK2: '997' }); eq('all that is left of 2 batches', names(sheet()), []); mv({ PK1: '1003' }); eq('1 of them: whole bags', names(sheet()), ['125 bags, 1,000 Kg']);
world([[2000]]); run('state.orders[1].lines[0].ordered=300'); mv({ PK1: '300' }); eq('no button above the room of the other PO', names(sheet()), ['37 bags, 296 Kg']);
world([[300]], { ordered: 300 }); mv({ PK1: '300' }); ok('a last part bag cannot go to a PO in whole bags', /PO PO-2 is an order in whole bags/.test(plain(sheet()))); run('submitMoveStock()'); eq('not sent', J('state.poMoves').length, 0);
world([[300]], { ordered: 300 }); run('state.orders[1].lines[0].ordered=308.5'); mv({ PK1: '300' }); eq('to another part-bag order it can', names(sheet()), []);
world([[1000], [1000]]); run("state.packingLog[1].brandBatchNo='BA26001'"); mv({ PK2: '300' }); ok('2 packings with 1 number: the date is said', /batch BA26001, packed 2 Dec/.test(plain(sheet())));
world([[1000]]); run('state.orders[1].lines[0].ordered=300'); mv({ PK1: '501' }); eq('more than the other PO has room for: what fits is offered', names(sheet()), ['37 bags, 296 Kg']);
world([[150], [150]], { ordered: 300 }); run("state.orders[1].lines[0].ordered=300; state.packingLog[1].qaHold=true; __f=pmvLotFree; pmvLotFree=function(p){ return p.qaHold?0:__f(p); }"); mv({ PK1: '150' }); eq('the other batch is on hold: 150 is not the last part bag', names(sheet()), ['18 bags, 144 Kg']); run('pmvLotFree=__f');
/* 4. told and written */
saad(); world([[2000]]); run('_cnCards={}'); ok('Supply Chain, SCO, Warehouse and the Plant Manager have a note', ['Supply Chain', 'Supply Chain Officer', 'Warehouse', 'Plant Manager'].every(r => J("CHANGE_NOTES.filter(function(n){return n.id==='2026-12-25b'})[0].to")[r]));
ok('only Supply Chain is told of stock moves to ask', ['Warehouse', 'Supply Chain Officer'].every(r => !/stock moves/.test(J("CHANGE_NOTES.filter(function(n){return n.id==='2026-12-25b'})[0].to")[r].what)));
ok('the Guide has the rule', /Whole bags on trucks and stock moves/.test(run('guideRules()')) && /156 bags, 1,248 Kg/.test(run('guideHow()'))); eq('its number', J("SYSDOC_RULE_IDS['Whole bags on trucks and stock moves']"), 'R-083');
report(NAME); })();

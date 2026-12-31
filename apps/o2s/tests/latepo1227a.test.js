/* BUILD 2026-12-27a (D-490, R-094, E24). Tahir, 27 Dec 2026, option 2: a PO that was never entered goes through New order, marked as entered late.
   The whole app is loaded; names and numbers are invented. Fails on the 26f build. Run: node apps/o2s/tests/latepo1227a.test.js */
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
  vm.runInContext('var __t=[]; save=function(){}; __oldRender=render; render=function(){ _plMemo=null; }; toast=function(x){ __t.push(String(x)); }; TODAY=new Date(Date.now()+5*3600000); unitOf=function(b){ return /^VL-/.test(String(b))?"L":"Kg"; }; mayRole=function(r,code){ var m={"Finance Desk Officer":["order.create"],"Supply Chain":["order.acknowledge","po.shortclose_request","case.notlift_raise","shipment.plan"],"Warehouse":["case.notlift_raise","shipment.plan"],"CFO":["order.create"]}; return r==="COO"||(m[r]||[]).indexOf(code)>-1; };', c);   /* the rights as ticked in the live data of 22 Dec */
  return c; }
(async () => { try {
const w = app(), run = x => vm.runInContext(x, w), $ = id => w.document.getElementById(id);
const today = run('evToday()'), ago = n => { const d = new Date(today + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };
const line = (id, brand, ord, packed, x) => Object.assign({ id, brand, base: brand, pack: 1, ordered: ord, produced: packed, packed, dispatched: 0, delivered: 0, invoicePrice: 1321.9, rmCheck: ago(40), rmStatus: 'full', rmReady: ago(40), committed: '2099-01-01' }, x || {});
const order = (id, po, client, lines, x) => Object.assign({ id, po, client, channel: 'Distributor', received: ago(30), acknowledged: true, ackDate: ago(30), promised: '2099-01-01', erpSo: 'SAL-ORD-2026-00001', lines }, x || {});
const U = { ismail: ['Finance Desk Officer', 'Muhammad Ismail'], yawar: ['CFO', 'Yawar Hussain'], saad: ['Supply Chain', 'Saad Jamal'], shoaib: ['Warehouse', 'Muhammad Shoaib'], fahim: ['Plant Manager', 'Fahim Asghar'], tahir: ['COO', 'Tahir Abbas'] };
const as = u => { w.__r = U[u][0]; w.__u = U[u][1]; w.__n = u; run('state.role=__r; state.currentUser={name:__u,username:__n,role:__r}; __t.length=0; _plMemo=null;'); };
const load = (st, u) => { w.__st = JSON.parse(JSON.stringify(st)); run("var __k=state; state=Object.assign({},__k,{orders:[],batches:[],packingLog:[],shipments:[],inspections:[],productionLog:[],shiftEntries:[],prs:[],poMoves:[],nlCases:[],audit:[],corrections:[],actionLog:[]},__st); entryFixReset();"); as(u); };
const jobs = l => JSON.parse(run('JSON.stringify(actionItems().filter(function(x){return x.label===' + JSON.stringify(l) + '}).map(function(x){return {role:x.role,also:x.alsoRoles||[],not:x.notWho||[],what:x.what,esc:acEscalation(x),d:(actTiming(x)||{}).days}}))'));
const said = () => run("__t.join(' | ')"), sheet = () => els.modal.innerHTML, O = i => JSON.parse(run('JSON.stringify(state.orders[' + i + '])'));
const type = f => { const d = Object.assign({ client: 'LION', po: 'PO-0138', pack: 1, qty: 500, inv: 1848.57, so: 'SAL-ORD-2026-00367', why: 'Special Price' }, f || {}); w.__f = d;
  run("entryChannel='Distributor'; entryClient=__f.client; entryFOC=false; entryPrintOn='no'; entryTerms='Advance'; entryErpSo=__f.so; entryLines=[{brand:'VL-Potash',qty:String(__f.qty),pack:String(__f.pack),inv:String(__f.inv),invPack:String(__f.inv*__f.pack),priceReason:__f.why}];");
  $('e_po').value = d.po; $('e_recv').value = today; $('e_prom').value = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10); $('e_kam').value = 'Tahir Abbas'; $('e_pri').value = 'Normal'; };

const NAME = 'A PO entered late (2026-12-27a)';
if (run('typeof entryLateStart') === 'undefined') { ok('O2S enters a missed PO through New order', false); report(NAME); process.exit(1); }
const plain = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const n = () => run('state.orders.length');
run("may=function(c){ return ['COO','CFO','Finance Desk Officer'].indexOf(state.role)>-1; }; screenEditOK=function(){ return ['COO','CFO','Plant Manager'].indexOf(state.role)>-1; }; __c=1; confirm=function(){ __ask=arguments[0]; return !!__c; }; __ask='';");
const fresh = (u, x) => { load(Object.assign({ orders: [], dataFixEnabled: true }, x || {}), u || 'yawar'); run("entryLate=null; __ask=''; __c=1;"); $('modal').innerHTML = ''; };
const start = (u, x) => { fresh(u, x); run("dfStart('po')"); };
/* a full form; d = days ago it was received */
const fill = (d, why, f) => { type(Object.assign({ client: 'LION', po: 'PO-9001', pack: 25, qty: 500, inv: 100, so: 'SAL-ORD-2026-00777', why: '' }, f || {})); run("entryFEDover='Exclusive'; entryPrintOn='list'; entryLate&&(entryLate.why=" + JSON.stringify(why) + ");"); $('e_recv').value = d === '' ? '' : ago(d); };
const WHY = 'Sent by WhatsApp, never typed';
const missing = () => JSON.parse(run('JSON.stringify(entryChecks().filter(function(c){return !c[1]}).map(function(c){return c[0]}))'));

/* the card */
{ start(); eq('the card opens New order', run('state.screen'), 'entry'); ok('...marked as entered late', run('!!entryLate')); eq('...no form of its own', run('dfOp'), null);
  ok('the small form is gone', !/function dfSubmitPO\(/.test(html) && !/Add missing PO',`/.test(html) && !/Adds a single-product PO/.test(html));
  run('screenEntry()'); const v = $('view').innerHTML; ok('the form asks why it was missed', /This PO is being entered late\./.test(v) && /id="e_late"/.test(v)); ok('the received day starts empty', /id="e_recv" type="date" value=""/.test(v)); }
{ fresh(); run('screenEntry()'); const v = $('view').innerHTML; ok('a normal new order has no late box and starts at today', !/id="e_late"/.test(v) && new RegExp('id="e_recv" type="date" value="' + today + '"').test(v)); }
for (const [u, y] of [['yawar', 1], ['tahir', 1], ['ismail', 0], ['saad', 0], ['fahim', 0]]) { start(u); eq(u + (y ? ' may' : ' may not'), run('!!entryLate'), !!y); }
{ start('yawar', { dataFixEnabled: false }); ok('switched off: it does not open', !run('!!entryLate') && /switched off/.test(said())); }
{ fresh(); type(); run("__c=0; dfStart('po')"); ok('a half typed order: asked first, and kept on No', /half typed/.test(run('__ask')) && !run('!!entryLate') && run('entryClient') === 'LION'); run("__c=1; dfStart('po')"); ok('...cleared on Yes', run('!!entryLate') && run('entryClient') === ''); }
{ start(); fill(5, WHY); run("__ask=''; dfStart('po')"); ok('opened again: what was typed stays', run('entryClient') === 'LION' && run('entryLate.why') === WHY && run('__ask') === ''); ok('it is kept typing, so a new version waits', run('formsKept()')); }

/* what is refused */
const no = (d, why, re, t) => { start(); fill(d, why); run('submitPO()'); ok(t + ': the form says it', missing().some(x => re.test(x))); ok(t + ': not saved, not read back', n() === 0 && !/Read it back/.test($('modal').innerHTML), said()); };
no(5, '', /Why this PO was missed/, 'no reason'); no(5, '.. . 1234', /Why this PO was missed/, 'dots and digits'); no(5, 'abc', /Why this PO was missed/, '3 letters');
no('', WHY, /PO Received date/i, 'no received day'); no(0, WHY, /a day before today/, 'received today'); no(-3, WHY, /a day before today/, 'received in the future'); no(366, WHY, /not more than 1 year ago/, 'received more than 1 year ago');
{ start(); fill(365, WHY); eq('1 year ago: nothing missing', missing().join(), ''); fill(1, WHY); eq('yesterday: nothing missing', missing().join(), ''); fill(5, '\u0648\u0627\u0679\u0633 \u0627\u06cc\u067e'); eq('a reason in Urdu', missing().join(), ''); }
{ fresh('ismail'); type({ po: 'PO-1' }); eq('a normal order is not asked any of it', missing().join(), ''); }

/* saved */
const save = (d, f, x) => { start('yawar', x); fill(d, WHY, f); run('submitPO()'); const h = plain($('modal').innerHTML); run("entryRead=entryReadSig(entryLines.filter(function(l){return l.brand&&+l.qty>0})); submitPO()"); return h; };
{ const h = save(12); ok('read back first, with how late and why', /Read it back/.test(h) && /Entered late received 12 days ago\. Sent by WhatsApp, never typed/.test(h), h.slice(0, 300)); eq('saved once', n(), 1);
  const o = O(0); eq('the mark: why, who, role', [o.lateEntry.why, o.lateEntry.by, o.lateEntry.role].join('|'), WHY + '|Yawar Hussain|CFO'); eq('received on the real day, entered today', o.received + ' ' + o.enteredOn, ago(12) + ' ' + today);
  ok('it has price, pack, SO # and terms', o.lines[0].invoicePrice === 100 && o.lines[0].pack === 25 && o.erpSo === 'SAL-ORD-2026-00777' && o.paymentTerms === 'Advance');
  const c = JSON.parse(run('JSON.stringify(state.corrections)')); eq('1 row in Corrections', c.length, 1); eq('...a missed order, on its day', [c[0].op, c[0].entityType, c[0].entityId === o.id, c[0].eventDate].join(), 'BACKFILL,order,true,' + ago(12)); ok('...customer, quantity and why', /LION/.test(JSON.stringify(c[0].changes)) && /500/.test(JSON.stringify(c[0].changes)) && c[0].reason.indexOf(WHY) === 0); ok('...no price', !/price|PKR/i.test(JSON.stringify(c[0])));
  ok('said', /created, marked as entered late/.test(said())); ok('the next order is a normal one', !run('!!entryLate'));
  run('state.orders[0].entryCheck=null'); const late = plain(run('poLateHTML(state.orders[0])')); ok('the 2 dates, the name and the reason', /^Entered late\. Received on .+, entered on .+ by Yawar Hussain\. Why: \u201cSent by WhatsApp, never typed\u201d Was any of it already made/.test(late), late);
  as('saad'); run('openAckSheet(state.orders[0].id)'); ok('Supply Chain sees it on the acknowledge sheet', /Entered late\./.test(plain($('modal').innerHTML))); run('openOrderSheet(state.orders[0].id)'); ok('...and on the order', /Entered late\./.test(plain($('modal').innerHTML)));
  run('state.orders[0].entryCheck=null; openOrder(state.orders[0].id)'); ok('...and on the order drawer', /Entered late\./.test(plain($('drawer').innerHTML))); }
{ const H1 = '<img src=x onerror=1>why me'; start(); fill(3, H1); run('screenEntry()'); ok('the reason is shown as text on the form', $('view').innerHTML.indexOf('<img src=x') < 0); $('e_recv').value = ago(3); run("entryRead=entryReadSig(entryLines.filter(function(l){return l.brand&&+l.qty>0})); submitPO()"); ok('...and on the order', n() === 1 && run('poLateHTML(state.orders[0])').indexOf('<img') < 0); }
{ fresh('ismail'); type({ po: 'PO-2' }); run("entryPrintOn='list'; entryRead=entryReadSig(entryLines); submitPO()"); eq('a normal order: saved with no mark and no Corrections row', [n(), run('!!state.orders[0].lateEntry'), run('state.corrections.length'), run('poLateHTML(state.orders[0])')].join('|'), '1|false|0|'); }

/* the checks of New order run */
{ const old = order('A1', 'PO-9000', 'LION', [line('x1', 'VL-Potash', 500, 0, { pack: 25, invoicePrice: 100 })]); start('yawar', { orders: [old] }); fill(20, WHY); run('submitPO()'); ok('the same order entered twice: asked', /Is this the same order\?/.test(plain($('modal').innerHTML))); eq('...not saved', n(), 1); }
{ save(20, { qty: 999999 }, { orders: [order('A1', 'PO-1', 'LION', [line('x1', 'VL-Potash', 5000, 0, { pack: 25, invoicePrice: 100 })])] }); ok('an unusual quantity goes to a second person', run('!!(state.orders[0].entryCheck&&!state.orders[0].entryCheck.okAt)') && run('poHeld(state.orders[0])')); eq('...the COO, when the CFO entered it', run('poCheckRole(state.orders[0])'), 'COO');
  as('tahir'); run('openPoCheck(state.orders[0].id)'); ok('...who sees that it was entered late', /Entered late\./.test(plain($('modal').innerHTML))); }
{ start(); fill(5, WHY); run("state.dataFixEnabled=false; entryRead=entryReadSig(entryLines); submitPO()"); ok('switched off meanwhile: not saved', n() === 0 && /switched off/.test(said())); }
{ start(); fill(5, WHY); as('ismail'); run("entryRead=entryReadSig(entryLines); submitPO()"); eq('another person on the same page: not saved', n(), 0); }

/* leaving the late path */
{ start(); fill(5, WHY); run('entryLateStop()'); ok('It is not late: the mark goes, the typing stays', !run('!!entryLate') && run('entryClient') === 'LION'); }
{ start(); fill(5, WHY); const a = run('entryReadSig(entryLines)'); run("entryLate.why='Another reason'"); ok('a changed reason is read back again', a !== run('entryReadSig(entryLines)')); }

/* sent back and corrected: the mark stays, no second row */
{ save(12); run("(function(){ var o=state.orders[0]; o.entryCheck=null; o.ackReturn={id:'R1',by:'Saad Jamal',at:new Date().toISOString(),why:'pack size'}; o.ackReturns=[o.ackReturn]; openEntryFix(o.id); })()"); ok('it opens as a correction, not as a late one', !run('!!entryLate') && run('!!entryFixing()'));
  $('e_po').value = 'PO-9001'; $('e_recv').value = ago(12); $('e_prom').value = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10); $('e_kam').value = 'Tahir Abbas'; run("entryLines[0].qty='600'; entryLines[0].invPack=2500; entryRead=entryReadSig(entryLines); submitPO()");
  const o = O(0); eq('corrected, 1 order', n() + ' ' + o.lines[0].ordered, '1 600'); eq('the mark stays', (o.lateEntry || {}).why, WHY); eq('still 1 row in Corrections', run('state.corrections.length'), 1); }

/* review, 27 Dec: no false alarm, and nothing passes to another person */
{ save(100, {}); const o = O(0), l = o.lines[0]; ok('the committed date counts from today, not from the received day', l.committed > today, l.committed); eq('...the same date as on the screen', (start(), fill(100, WHY), run("entryLines[0].committed='';entryLines[0].brand='VL-Potash'; entryRecvSet(); updateCommitted(0)"), $('cm_0').value), l.committed); }
{ save(12); run('state.orders[0].entryCheck=null; state.orders[0].acknowledged=false'); const a = () => run("(function(){ var o=state.orders[0]; return actTiming({role:'Supply Chain',o:o,label:'Acknowledge'}).days; })()"); eq('Supply Chain waits from the day it was entered', a(), 0); run('delete state.orders[0].lateEntry'); eq('...a normal order as before', a(), 12); }
{ start(); fill(5, WHY); $('e_recv').value = ago(5); run('screenEntry=function(){ __f0=1; }; entryLateStop()'); ok('It is not late: the old day does not come back', /received today/.test(said())); }
{ start(); fill(5, WHY); run("__cu=state.currentUser; setSession('',null); setSession('t',{username:'yawar',name:'Yawar Hussain',role:'CFO'})"); ok('the same person signs in again: the typing is kept', run('entryClient') === 'LION' && run('!!entryLate')); run("setSession('',null); setSession('t',{username:'ismail',name:'Muhammad Ismail',role:'Finance Desk Officer'})"); ok('another person signs in: a clean form', run('entryClient') === '' && !run('!!entryLate')); }
{ const at = (id, d, p) => order(id, 'PO-' + id, 'LION', [line('x' + id, 'VL-Potash', 500, 0, { pack: 25, invoicePrice: p })], { received: ago(d), fedMode: 'Exclusive' }); start('yawar', { orders: [at('new', 5, 150), at('old', 200, 100)] }); fill(190, WHY); eq('compared with the last price before it was received', run('entryPriceCheck(entryLines[0]).last.po'), 'PO-old');
  $('e_recv').value = ago(300); eq('none before it: the last price', run('entryPriceCheck(entryLines[0]).last.po'), 'PO-new'); run('entryLate=null'); $('e_recv').value = ago(190); eq('a normal order: the last price, as before', run('entryPriceCheck(entryLines[0]).last.po'), 'PO-new'); }
{ start(); fill(5, WHY); run('entrySameClear()'); ok('Clear the form: still a late PO, empty', run('!!entryLate') && run('entryLate.why') === '' && run('entryClient') === ''); }
{ save(12); run("(function(){ var o=state.orders[0]; o.entryCheck=null; o.ackReturn={id:'R1',by:'S',at:new Date().toISOString(),why:'x'}; o.ackReturns=[o.ackReturn]; openEntryFix(o.id); })()"); $('e_po').value = 'PO-9001'; $('e_recv').value = today; $('e_prom').value = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10); $('e_kam').value = 'Tahir Abbas'; run('__t.length=0; submitPO()'); ok('sent back: the received day cannot become the day it was entered', /was entered late: PO received must be before/.test(said())); }

{ save(100); run("state.orders[0].entryCheck=null"); const job = () => jobs('Acknowledge').length; run('(function(){ var l=state.orders[0].lines[0]; l.produced=200; l.packed=200; })()'); eq('part already made: Supply Chain is still asked to acknowledge', job(), 1); eq('...not standing still for 100 days', run('orderAging(state.orders[0]).days'), 0);
  run('(function(){ var l=state.orders[0].lines[0]; l.produced=l.packed=l.dispatched=l.delivered=500; })()'); eq('all delivered: nothing to acknowledge', job(), 0); }
{ save(12, { qty: 999999 }, { orders: [order('A1', 'PO-1', 'LION', [line('x1', 'VL-Potash', 5000, 0, { pack: 25, invoicePrice: 100 })])] }); ok('while it waits for its second check, no advice to add what was made: packing is refused then', /Entered late/.test(run('poLateHTML(state.orders[0])')) && !/already made/.test(run('poLateHTML(state.orders[0])'))); }
{ save(100); run("(function(){ var o=state.orders[0]; o.entryCheck=null; o.ackReturn={id:'R1',by:'S',at:new Date().toISOString(),why:'x'}; o.ackReturns=[o.ackReturn]; openEntryFix(o.id); })()"); eq('sent back: a product added is committed from the day it was entered', run("entryLeadFrom('2020-01-01')"), today); }

/* the Guide */
ok('the rule and its number', /<h3>A PO that was never entered<\/h3>/.test(html) && /'A PO that was never entered':'R-094'/.test(html));
report(NAME); } catch (e) { console.log(e); process.exit(1); } })();

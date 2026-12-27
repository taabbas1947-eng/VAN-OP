/* BUILD 2026-12-26b (E20, D-485, R-091). Tahir, 26 Dec 2026, option 2: a new order that looks like one already saved (same products and quantities, the same
   PO number written another way, or the same ERP SO #) is shown beside it, and the person says which it is. The whole app is loaded and the real sheets run;
   names and numbers are invented. Fails on the 26a build. Run: node apps/o2s/tests/ordertwin1226b.test.js */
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
  vm.runInContext('var __t=[]; save=function(){}; __oldRender=render; render=function(){ _plMemo=null; }; toast=function(x){ __t.push(String(x)); }; TODAY=new Date(); unitOf=function(b){ return /^VL-/.test(String(b))?"L":"Kg"; }; mayRole=function(r,code){ var m={"Finance Desk Officer":["order.create"],"Supply Chain":["order.acknowledge","po.shortclose_request","case.notlift_raise","shipment.plan"],"Warehouse":["case.notlift_raise","shipment.plan"],"CFO":["order.create"]}; return r==="COO"||(m[r]||[]).indexOf(code)>-1; };', c);   /* the rights as ticked in the live data of 22 Dec */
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

const NAME = 'The same order entered twice (2026-12-26b)';
if (run('typeof poTwins') === 'undefined') { ok('O2S compares a new order with the saved ones', false); report(NAME); process.exit(1); }
const L = (q, x) => line('x' + Math.random(), (x && x.brand) || 'Basic', q, 0, Object.assign({ pack: 25, invoicePrice: 100 }, x || {}));
const plain = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const A = x => order('A1', '6595010663', 'SYN', [L(200000)], Object.assign({ erpSo: 'SAL-ORD-2026-00355', enteredBy: { name: 'Muhammad Ismail' } }, x || {}));
const typeQ = f => { type(Object.assign({ client: 'SYN', po: '6595010662', pack: 25, qty: 200000, inv: 100, so: 'SAL-ORD-2026-00354', why: '' }, f || {})); run("entryLines[0].brand=__f.brand||'Basic'; if(__f.l2) entryLines.push(Object.assign({priceReason:''},entryLines[0],__f.l2)); if(__f.foc) entryFOC=true; if(__f.ch) entryChannel=__f.ch; entryFEDover='Exclusive';"); };
const ask = (f, orders, st) => { load(Object.assign({ orders: orders || [A()] }, st || {}), 'ismail'); $('modal').innerHTML = ''; typeQ(f); run('submitPO()'); return plain(sheet()); };
const Q = /Is this the same order\?/, n = () => run('state.orders.length');

/* what is asked */
{ const h = ask(); ok('same products and quantities: both orders are shown before the read-back', Q.test(h) && /PO 6595010663 has the same products and quantities\./.test(h) && /Already saved PO 659501066 3 /.test(h) && /You are entering now/.test(h) && !/Read it back/.test(h));
  ok('the digit that differs is marked', /659501066<mark>2<\/mark>/.test(sheet()) && /659501066<mark>3<\/mark>/.test(sheet()));
  ok('the facts to compare: quantity, pack, price, SO, who, how far', /Basic 200,000 Kg in 25 Kg packs, PKR 100 per Kg/.test(h) && /ERP SO # SAL-ORD-2026-0035 ?5/.test(h) && /nothing packed yet · by Muhammad Ismail/.test(h)); eq('nothing saved yet', n(), 1); }
ok('another quantity, another number: not asked', /^Read it back/.test(ask({ qty: 150000 })));
ok('1 digit away alone: not asked', /^Read it back/.test(ask({ qty: 150000, po: '6595010664' })));
ok('another customer with the same products: not asked', /^Read it back/.test(ask({ client: 'OTHER' })));
ok('1 product more: not asked', /^Read it back/.test(ask({ l2: { brand: 'Humi' } })));
ok('the quantity on 2 lines adds up: asked', Q.test(ask({ qty: 150000, l2: { qty: '50000' } })));
ok('a renamed dealer is the same customer', Q.test(ask({ client: 'D-7 | New' }, [A({ client: 'D-7 | Old' })])));
ok('finished and older than 60 days: not asked', /^Read it back/.test(ask({}, [A({ received: ago(61), lines: [L(200000, { packed: 200000, delivered: 200000, dispatched: 200000 })] })])));
ok('finished 60 days ago: asked', Q.test(ask({}, [A({ received: ago(60), lines: [L(200000, { packed: 200000, delivered: 200000, dispatched: 200000 })] })])));
ok('older but still open: asked', Q.test(ask({}, [A({ received: ago(200) })])));
ok('a cancelled order: not asked', /^Read it back/.test(ask({}, [A({ cancelled: true })])));
ok('a free sample is not the same as an order', /^Read it back/.test(ask({}, [A({ foc: true })])));
ok('another Vgreen outlet: not the same', !run("(function(){ var o={id:'n',client:'Vgreen',channel:'Vgreen',vgreenSub:'FM',received:evToday(),lines:[{brand:'Basic',ordered:5}]}; state.orders=[Object.assign({},o,{id:'m',vgreenSub:'VC'})]; return poTwins(o).length; })()"));

/* the number written another way */
for (const [a, b, y] of [['712', '0712', 1], ['PO-0138', '0138', 1], ['PO 138', 'PO-0138', 1], ['PUR-ORD-2026-00797', 'pur ord 2026 797', 1], ['659 501 0522', '6595010522', 1], ['PO-0138', 'PO-0138-1', 0], ['712', '7120', 0], ['71-2', '712', 0], ['PO Number 138', '138', 1]])
  { const h = ask({ qty: 5, po: b }, [A({ po: a })]); ok(a + ' and ' + b + (y ? ': the same number' : ': 2 numbers'), y ? /has the same PO number, written another way\./.test(h) : /^Read it back/.test(h)); }

/* the ERP SO # */
ok('the ERP SO # is on an order of another customer: asked', /PO 6595010663 has the same ERP SO #\./.test(ask({ client: 'OTHER', qty: 5, so: 'sal-ord-2026-00355' })));
ok('a later version of the same SO: asked', /has another version of the same ERP SO #\./.test(ask({ qty: 5, so: 'SAL-ORD-2026-00355-1' })));
for (const [a, b, y] of [['2026-00324', 'SAL-ORD-2026-00324', 1], ['SAL-ORD-2026-355', 'SAL-ORD-2026-00355', 1], ['23311', '23311', 1], ['SAL-ORD-2026', 'SAL-ORD-2026', 0], ['N/A-2026', 'N/A-2026', 0], ['SAL-ORD-2025-00355', 'SAL-ORD-2026-00355', 0]])
  ok('SO ' + a + ' and ' + b + (y ? ': the same' : ': not the same'), !!y === /ERP SO #\./.test(ask({ qty: 5, so: b }, [A({ erpSo: a })])));
ok('no received date, and finished: not asked', /^Read it back/.test(ask({}, [A({ received: '', lines: [L(200000, { packed: 200000, delivered: 200000, dispatched: 200000 })] })])));
ok('zeros are no SO #', !/ERP SO #\./.test(ask({ qty: 5, so: '0000000000' }, [A({ erpSo: '0000000000' })])));
ok('a KAM does not read another customer', /an order of another customer/.test((() => { ask({ client: 'OTHER', qty: 5, so: 'SAL-ORD-2026-00355' }); run("__ko=kamOn; __kw=kamOwns; kamOn=function(){return true}; kamOwns=function(c){return c==='OTHER'}; renderEntryTwin(); kamOn=__ko; kamOwns=__kw;"); return plain(sheet()); })()) && !/SYN|200,000/.test(plain(sheet())));

/* the same order */
{ ask(); run("__r0=render; render=function(){ document.getElementById('e_po').value=''; document.getElementById('e_prom').value=''; }; entryTwinPick('same'); render=__r0;"); eq('the PO number and the dates are still on the form', $('e_po').value + ' ' + $('e_prom').value, '6595010662 ' + new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10)); eq('the same order: nothing is saved', n(), 1); ok('it says so', /Nothing was saved\. PO 6595010663 stays as it is/.test(said()));
  ok('what was typed is still there, with a way to open the order or clear the form', run('entryLines[0].qty') === '200000' && /Not saved\..*Open PO 6595010663.*Clear the form/.test(plain(run('entrySameBanner()')))); run('entrySameClear()'); ok('cleared', !run('entryClient') && !run('entrySameBanner()') && !run('formsKept()')); }

/* a second order */
{ ask(); run("entryTwinPick('two')"); ok('it asks why', /Why is it another order\?/.test(plain(sheet()))); run('entryTwinGo()'); ok('no note: stays', /Write why, in words/.test(plain(sheet())) && n() === 1);
  run("entryTwin.note='12345'; entryTwinGo()"); ok('numbers are no note', /Write why/.test(plain(sheet())));
  run("entryTwin.note='Both POs are in the file'; entryTwinGo()"); ok('then the order is read back, with the answer', /^Read it back/.test(plain(sheet())) && /Another order Both POs are in the file/.test(plain(sheet()))); eq('still not saved', n(), 1);
  await run('entryReadOk()'); const o = O(0); eq('saved', n(), 2); ok('the note is on the order', o.secondOrder && o.secondOrder.note === 'Both POs are in the file' && o.secondOrder.by === 'Muhammad Ismail' && o.secondOrder.of[0].id === 'A1' && o.secondOrder.of[0].po === '6595010663');
  as('saad'); run('openAckSheet(state.orders[0].id)'); ok('Supply Chain reads it when they acknowledge', /This order looks like another one, but it is not the same\. ?PO 6595010663 has the same products and quantities\. ?Muhammad Ismail wrote: “Both POs are in the file”/.test(plain(sheet())));
  as('ismail'); typeQ({ po: '777', qty: 5, so: 'SAL-ORD-2026-00999' }); run('submitPO()'); ok('the next order starts clean', /^Read it back/.test(plain(sheet())) && !/Another order/.test(plain(sheet()))); }
{ ask({ so: '000' }); run("entryTwinPick('two'); entryTwin.note='Both POs are in the file'; entryTwinGo()"); await run('entryReadOk()'); as('yawar'); run('openPoCheck(state.orders[0].id)'); ok('the CFO reads it too', /^Check a new order: \S+ .{0,160}This order looks like another one.*Why it is checked/.test(plain(sheet()))); }
{ ask(); run("entryTwinPick('two'); entryTwin.note='Both POs are in the file'; entryTwinGo(); closeModal(); entryLines[0].qty='150000'; submitPO()"); ok('changed after the answer: no longer the same, so no note', /^Read it back/.test(plain(sheet())) && !/Another order/.test(plain(sheet()))); await run('entryReadOk()'); ok('...and none on the order', !O(0).secondOrder); }
{ ask({ qty: 5 }); run("state.orders.unshift(Object.assign({},state.orders[0],{id:'B9',po:'999',lines:[{id:'z',brand:'Basic',pack:25,ordered:5}]}))"); await run('entryReadOk()'); ok('entered by somebody else during the read-back: asked before it is saved', Q.test(plain(sheet())) && n() === 2);
  run("entryTwinPick('two'); entryTwin.note='Both POs are in the file'; entryTwinGo()"); ok('...and after the answer it is read back again, not saved at once', /^Read it back/.test(plain(sheet())) && n() === 2); await run('entryReadOk()'); eq('...then saved', n(), 3); }

/* more than 1 like it; exactly the same number */
{ ask({}, [A(), order('A2', '6595010700', 'SYN', [L(200000)], { erpSo: 'SAL-ORD-2026-00400', received: today })]); ok('2 like it: the person says which one', (sheet().match(/>It is this one</g) || []).length === 2 && !/It is the same order<\/b>/.test(sheet())); run("entryTwinPick('same',1)"); ok('...and that one is named', /same order as PO 6595010663/.test(plain(run('entrySameBanner()'))));
  run("onClientChange('OTHER')"); ok('another customer: the message goes', !run('entrySameBanner()')); }
{ ask({ po: '6595010663', qty: 5 }); ok('exactly the same number: no second order, correct the number', /This PO number is already saved/.test(plain(sheet())) && !/a second order/.test(plain(sheet()))); run("entryTwinPick('two')"); ok('...', !/Why is it another order/.test(plain(sheet()))); }
{ ask(); run("entryTwinPick('two'); entryTwin.note='Both POs are in the file'; closeModal(); entryErpSo='SAL-ORD-2026-00355'; submitPO()"); ok('the question changed: the note is kept, but it must be confirmed again', run('entryTwin.note') === 'Both POs are in the file' && !run('entryTwin.ok') && Q.test(plain(sheet()))); }
ok('Vgreen: no customer PO is spoken of', (h => /Look at what the customer sent for each/.test(h))(ask({ client: 'Vgreen', ch: 'Vgreen' }, [A({ client: 'Vgreen', channel: 'Vgreen', po: 'VG-1' })])));

/* an order that was sent back: asked again, because it can be the repeat */
const sent = (x, more) => { load({ orders: [order('F1', '6595010662', 'SYN', [L(200000)], Object.assign({ acknowledged: false, erpSo: 'SAL-ORD-2026-00354', received: today, enteredBy: { name: 'Muhammad Ismail', user: 'ismail', role: 'Finance Desk Officer' }, secondOrder: { note: 'Both POs are here', by: 'Muhammad Ismail', of: [{ id: 'A1', po: '6595010663', why: 'the same products and quantities' }] } }, x || {})), A()] }, 'saad');
  run("sendBackPO('F1','This is the same order as 663')"); as('ismail'); run("openPoReturn('F1')"); const r = plain(sheet()); run("openEntryFix('F1')"); typeQ({ inv: 101 }); run("entryLines[0].priceReason='as agreed'; submitPO()"); return r; };
{ const r = sent(); ok('the sent back sheet says what to do with a repeat', /Is it a repeat after all\? Press Correct the order, then Submit, and choose It is the same order/.test(r)); ok('asked again, not about itself, with the old note', Q.test(plain(sheet())) && run('entryTwin.note') === 'Both POs are here' && run('_etX.tw.length') === 1);
  run("entryTwinPick('two'); entryTwinGo()"); await run('entryReadOk()'); ok('still another order: saved with the note', O(0).secondOrder.note === 'Both POs are here' && O(0).lines[0].invoicePrice === 101); }
{ sent(); await run("entryTwinPick('same',0)"); const o = O(0); ok('it is the repeat: marked, not changed, the form is empty', o.repeatOf && o.repeatOf.po === '6595010663' && o.lines[0].ordered === 200000 && o.lines[0].invoicePrice === 100 && o.ackReturn.fixedAt && !run('entryFixOid') && n() === 2);
  const j = jobs('Acknowledge'); ok('Supply Chain has the job to close it, Finance has none', j.length === 1 && j[0].role === 'Supply Chain' && /^Close PO 6595010662: it is the same order as PO 6595010663/.test(j[0].what) && !jobs('PO sent back').length);
  as('saad'); run("openAckSheet('F1')"); ok('the sheet closes it; it cannot be acknowledged', /Do not acknowledge this order\. It is the same one as PO 6595010663/.test(plain(sheet())) && /Close it as a repeat/.test(sheet()) && !/ackOrder\(/.test(sheet())); run("ackOrder('F1')"); ok('...nor by another way', !O(0).acknowledged && /is the same order as PO 6595010663/.test(said()));
  ok('nothing is made or packed for it', /is the same order as PO 6595010663, and Supply Chain closes it/.test(run("shortCloseRefusal(state.orders[0],state.orders[0].lines[0],'An RM check')")));
  run("openCloseRepeat('F1')"); eq('the reason and every product are filled in', run("cpForm.reasonCode+' '+Object.keys(cpForm.pick).length+' '+cpForm.mode"), 'entered_twice 1 ask');
  run("requestShortClose('F1',state.orders[0].lines[0].id,'entered_twice','The same order as PO 6595010663')"); ok('asked: the Plant Manager has it, Supply Chain is done', jobs('Approve close short').length === 1 && !jobs('Acknowledge').length);
  run("state.orders[0].lines[0].shortClose.approvedAt=new Date(Date.now()+1000).toISOString()"); as('ismail'); typeQ({ po: '777', so: 'SAL-ORD-2026-00999' }); run('submitPO()'); ok('a closed repeat is not compared any more', run('_etX.tw.length') === 1 && run('_etX.tw[0].o.id') === 'A1'); }
{ sent(); await run("entryTwinPick('same',0)"); as('saad'); run("sendBackPO('F1','It is not a repeat, look again')"); ok('Supply Chain does not agree: back to Finance, no longer a repeat', !O(0).repeatOf && jobs('PO sent back').length === 1); }
{ sent({ entryCheck: { why: ['x'], at: ago(1) + 'T05:00:00Z', by: 'Muhammad Ismail', user: 'ismail', role: 'Finance Desk Officer', okAt: ago(1) + 'T06:00:00Z' } }); await run("entryTwinPick('same',0)"); ok('a repeat does not go to the CFO', !jobs('Check new order').length && jobs('Acknowledge').length === 1); }
ok('entered twice is not counted against us', run("scReason('entered_twice').ours") === false);

/* names */
ok('build, Guide, rule, documentation', /\{ver:'2026-12-26b'/.test(html) && /<h3>When the same order is entered twice<\/h3>/.test(html) && /'When the same order is entered twice':'R-091'/.test(html) && html.includes('"id":"D-485"'));
ok('the people who are told', run("['Finance Desk Officer','CFO','Supply Chain'].every(function(r){ return CHANGE_NOTES.filter(function(n){return n.id==='2026-12-26b'})[0].to[r]; })"));
report(NAME); } catch (e) { console.log(e); process.exit(1); } })();

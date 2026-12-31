/* BUILD 2026-12-26d (D-487, R-065). Tahir, 26 Dec 2026, option 2: the DCs that left and are not marked invoiced are 1 list on Today, with a check on each
   sales tax invoice number. The whole app is loaded and the real sheets run; names and numbers are invented.
   Fails on the 26c build. Run: node apps/o2s/tests/invlist1226d.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, eq, report, html } = H;
const els = {};
function stub() { const f = function () { return stub(); };
  return new Proxy(f, { get(t, k) { if (k === Symbol.toPrimitive || k === 'toString' || k === 'valueOf') return () => ''; if (k === 'length') return 0; if (k === 'then') return undefined;
    if (k === 'children' || k === 'childNodes') return []; if (k === 'value' || k === 'innerHTML' || k === 'textContent' || k === 'id') return ''; return stub(); }, set() { return true; }, apply() { return stub(); } }); }
let open = true;
function app() {
  const el = id => els[id] || (els[id] = { id, value: '', innerHTML: '', textContent: '', style: {}, dataset: {}, classList: { add() { if (id === 'modalBg') open = true; }, remove(k) { if (id === 'modalBg' && k === 'open') open = false; }, contains: () => id === 'modalBg' && open, toggle() {} }, setAttribute() {}, removeAttribute() {}, addEventListener() {}, querySelectorAll: () => [], querySelector: () => null, focus() {}, scrollIntoView() {}, closest: () => null });
  const doc = new Proxy({}, { get(t, k) { if (k === 'getElementById') return el; if (k === 'querySelectorAll') return () => []; if (k === 'querySelector') return () => null; return stub(); }, set() { return true; } });
  const c = { console: { log() {}, warn() {}, error() {}, info() {} }, Math, JSON, Date, Object, Array, String, Number, Boolean, RegExp, Error, Set, Map, Promise, parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent, Intl, Symbol, WeakMap,
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0, queueMicrotask() {}, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    fetch: () => new Promise(() => {}), navigator: { userAgent: 't', onLine: true }, location: { href: 'http://x/o2s', pathname: '/o2s', search: '', hash: '', reload() {} }, history: { replaceState() {}, pushState() {} }, alert() {}, confirm: () => true, prompt: () => null,
    Blob: function () {}, URL: { createObjectURL: () => '', revokeObjectURL() {} }, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }), getComputedStyle: () => stub(), Chart: function () { return stub(); }, crypto: { randomUUID: () => 'u' + Math.random(), getRandomValues: a => a } };
  c.document = doc; c.window = c; c.self = c; c.globalThis = c; vm.createContext(c);
  const re = /<script(?![^>]*\bsrc=)(?![^>]*id="sysdocData")[^>]*>([\s\S]*?)<\/script>/g; let m; while ((m = re.exec(html))) { try { vm.runInContext(m[1], c); } catch (e) {} }
  vm.runInContext('var __t=[], __saves=0; save=function(){ __saves++; }; render=function(){ _plMemo=null; }; toast=function(x){ __t.push(String(x)); }; unitOf=function(){ return "Kg"; };', c);
  return c; }
(async () => { try {
const w = app(), run = x => vm.runInContext(x, w), J = x => JSON.parse(run('JSON.stringify(' + x + ')'));
const NAME = 'The list To invoice (2026-12-26d)';
if (run('typeof invTodo') === 'undefined') { ok('O2S has the list', false); report(NAME); process.exit(1); }
const U = { ismail: ['Finance Desk Officer', 'Muhammad Ismail'], fin: ['Finance', 'Fin Desk'], yawar: ['CFO', 'Yawar Hussain'], tahir: ['COO', 'Tahir Abbas'], saad: ['Supply Chain', 'Saad Jamal'] };
const as = u => { w.__a = { role: U[u][0], name: U[u][1], username: u }; run('state.role=__a.role; state.currentUser=__a; __t.length=0; _plMemo=null;'); };
const day = d => run('TODAY=new Date(' + JSON.stringify(d + 'T07:00:00Z') + ')');
const O = (id, po, client, price, x) => Object.assign({ id, po, client, received: '2026-12-01', acknowledged: true, ackDate: '2026-12-01', fedMode: 'Exclusive', erpSo: 'SAL-ORD-2026-0' + id, lines: [{ id: 'L' + id, brand: 'Basic', base: 'Basic', pack: 10, ordered: 100000, produced: 100000, packed: 100000, dispatched: 5000, delivered: 0, invoicePrice: price, committed: '2099-01-01' }] }, x || {});
const T = (dc, o, kg, out, x) => Object.assign({ id: 'S' + dc + o, dispId: 'D' + dc, dc: String(dc), po: { A: '711', B: '712', C: 'KX-9', F: 'FOC-1' }[o], lid: 'L' + o, brand: 'Basic', kg, so: 'SAL-ORD-2026-0' + o, dispatch: out, approvedDate: out, dispCounted: true, stage: 'in_transit' }, x || {});
const base = () => ({ invoiceTicks: [], dcFixes: [], orders: [O('A', '711', 'RUDOLF PAKISTAN (PVT) LTD', 200), O('B', '712', 'Rudolf Pakistan', 100, { fedMode: 'None' }), O('C', 'KX-9', 'MAXIM AGRI', 50), O('F', 'FOC-1', 'MAXIM AGRI', 0, { foc: true })],
  shipments: [T(5402, 'A', 1000, '2026-12-18'), T(5401, 'A', 500, '2026-12-16'), T(5401, 'B', 300, '2026-12-16'), T(5403, 'C', 100, '2026-12-19'), T(5404, 'A', 900, '2026-12-20'), T(5300, 'A', 900, '2026-12-15'), T(5405, 'F', 10, '2026-12-20'), T(5406, 'A', 50, '2026-12-20', { voided: true }), T(5407, 'A', 70, '2026-12-20', { stage: 'loading', dispCounted: false, dcStatus: 'pending' })] });
const load = (st, u) => { w.__s = JSON.parse(JSON.stringify(st || base())); run('state=Object.assign({},state,{batches:[],packingLog:[],inspections:[],productionLog:[],shiftEntries:[],prs:[],poMoves:[],nlCases:[],audit:[],corrections:[],actionLog:[],priceFixes:[]},__s); __saves=0; invL={u:"",no:{},ok:{},t:{},s:{},K:[]};'); as(u || 'ismail'); };
const jobs = () => J('actionItems().filter(function(x){return x.label==="To invoice"}).map(function(x){return {role:x.role,what:x.what,esc:acEscalation(x),at:x.labAt}})');
const said = () => run('__t[__t.length-1]||""'), sheet = () => els.modal.innerHTML, txt = () => sheet().replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const at = (dc, po) => run('invL.K.findIndex(function(x){return x.dc===' + JSON.stringify(String(dc)) + (po ? '&&x.po===' + JSON.stringify(po) : '') + '})');
const type = (i, v, f) => { run('invType("' + (f || 'L') + '",' + i + ',' + JSON.stringify(v) + ')'); return J('invProb("' + (f || 'L') + '",' + i + ')') || {}; };
const save = () => run('invListSave()'), ticks = () => J('state.invoiceTicks'), openL = () => run('invListOpen()');

/* which DCs, and the job */
day('2026-12-26'); load();
eq('the DCs that left from 16 Dec, oldest first; not free of charge, not voided, not loading, not from before', J('invTodo().map(function(x){return x.dc+" "+x.po})').join(), '5401 711,5401 712,5402 711,5403 KX-9,5404 711');
let j = jobs(); eq('1 job for all of them', j.length, 1); eq('...for the Finance Desk Officer', j[0].role, 'Finance Desk Officer');
ok('...4 DCs, the value with FED, the oldest day', /^4 DCs left and are not marked invoiced, PKR 539,250 with FED\. The oldest left on 16 Dec/.test(j[0].what));
/* 5401: 500x200x1.05=105,000 + 300x100=30,000; 5402: 210,000; 5403: 5,250; 5404: 189,000 */
eq('...DCs from December are never late', j[0].esc, null);
ok('...its card has a title and a button', run('TD_LABEL["To invoice"].title') === 'To invoice' && run('TD_LABEL["To invoice"].verb') === 'Type the invoice numbers');
as('saad'); ok('other people see no amount', !/PKR/.test(jobs()[0].what)); run('$("modal")').innerHTML = ''; openL(); ok('...and cannot open the list', /This job is for/.test(said()) && sheet() === '');
ok('it cannot be deferred', run('nlNoDefer({inv:1})') === true);
{ const s = base(); s.orders[0].fedMode = 'Inclusive'; load(s); eq('FED inside the price is not added twice', J('Math.round(invLines("D5402")[0].gross)'), 200000); }
{ const s = base(); s.shipments.push(T(5410, 'A', 100, '2027-01-02')); load(s); day('2027-01-04'); eq('January: counted from the oldest DC of January, not from December', jobs()[0].at, '2027-01-02'); day('2027-01-08'); eq('...after 3 days the CFO too', (jobs()[0].esc || {}).to || (jobs()[0].esc || {}).role || jobs()[0].esc, 'CFO'); 
  as('yawar'); run('__j=acBase().filter(function(x){return x.label==="To invoice"})[0]'); ok('...with the button to do it', run('__j._escalated===true&&tdCanAct(__j)')); as('saad'); eq('...others have no button', run('tdCanAct(__j)'), false);
  as('yawar'); eq('a corrected price that comes to the CFO has its button too (26c)', run('tdCanAct({prx:1,_escalated:true,role:"Finance Desk Officer",label:"Corrected price"})'), true);
  ok('it cannot be put off with a reason', run('jrAsks(__j)') === false && run('JR_SKIP["To invoice"]') === 1);
  as('ismail'); ok('...the card says how many count from January', /\. 1 of them left on 2 Jan 2027/.test(jobs()[0].what)); openL(); eq('...the list marks the DC that waits', (sheet().match(/waits 6 days/g) || []).length, 1); day('2026-12-26'); }
{ load(); const k1 = run('acKey(invJobs()[0])'); run('state.shipments.push(' + JSON.stringify(T(5420, 'A', 10, '2026-12-23')) + ')'); const k2 = run('acKey(invJobs()[0])'); ok('a new day of DCs is a new alert', k1 !== k2); openL(); type(at(5420), '3643'); save(); eq('...marking them is not', run('acKey(invJobs()[0])'), k2); openL(); ok('what was marked can be found on the list', /Marked in the last 14 days: 1 3643 , DC 5420/.test(txt())); }

/* the list */
load(); openL(); let h = txt();
ok('the list: each DC with PO, customer, product, Kg, day and value', /DC 5402, PO 711 Rudolf Pakistan, Basic, 1,000 Kg, left 18 Dec 2026 PKR 210,000 with FED/i.test(h) && /DC 5401, PO 712 .{0,60}PKR 30,000 Sales/i.test(h));
eq('...a box for each line', (sheet().match(/<input/g) || []).length, 5); ok('...a label for each box', (sheet().match(/<label for="invnL\d"/g) || []).length === 5);
ok('...the button says to type', /id="invSave"[^>]*>Type a number</.test(sheet())); save(); eq('nothing typed: nothing saved', said(), 'Type 1 or more invoice numbers first.');
for (const [v, re] of [['5402', /number of this DC/], ['dc-5402', /number of this DC/], ['PO 711', /PO number/], ['SAL-ORD-2026-0A', /sales order/], ['sal-ord-2026-99999', /sales order/], ['210000', /value of this DC/], ['210,000', /value of this DC/], ['200000', /value of this DC/], ['PKR 210,000/-', /value of this DC/], ['210000.50', /value of this DC/], ['0', /not the number of an invoice/], ['abc', /not the number of an invoice/]])
  ok('refused: ' + v, re.test(type(at(5402), v).bad || ''));
ok('a date is asked about, with a way through', /looks like a date/.test(type(at(5402), '23 Dec').ask)); ok('...12MARKET is not a date, but not digits only', /is not digits only/.test(type(at(5402), '12MARKET').ask)); type(at(5402), 'abc');
save(); ok('a refused number stops the save', /Nothing was saved/.test(said()) && ticks().length === 0);
ok('a short PO number can be the invoice number too: asked', /also the number of PO 711/.test(type(at(5402), '711').ask));
ok('a sign between 2 groups of digits counts: 12/1 is not 1/21, 1-05 is not 15', run('invNorm("12/1")!==invNorm("1/21")&&invNorm("1-05")!==invNorm("15")&&invNorm("STI-0051")===invNorm("sti 51")'));
ok('the number of another DC on the list is asked about', /also the number of DC 5403/.test(type(at(5402), '5403').ask)); ok('...not of a DC that is not on it: far from the running number', /5300 is far from 3635, the number of DC 5351\./.test(type(at(5402), '5300').ask)); type(at(5402), '5403'); ok('...so is another PO', /also the number of PO 712/.test(type(at(5402), '712').ask));
run('invYes("L",' + at(5402) + ')'); eq('...yes: accepted', J('invProb("L",' + at(5402) + ')'), null); ok('...another number after it is asked again', !!type(at(5402), '5404').ask);
ok('an ERP invoice number is refused', /ERP invoice number/.test(type(at(5402), 'ACC-SINV-2026-00740').bad)); type(at(5402), '99'); run('invWrong("L",' + at(5402) + ')'); eq('typed wrong: the box is empty', JSON.stringify(J('invL.no')), '{}');

/* 1 number on 2 DCs */
load(); openL(); type(at(5402), '3651'); eq('3651 passes', J('invProb("L",' + at(5402) + ')'), null);
let p = type(at(5404), '03651'); ok('the same number on another DC of the customer: a question', /03651 is already on DC 5402\./.test(p.ask) && p.yes === 'One invoice for both DCs');
eq('...asked only at the box typed last', J('invProb("L",' + at(5402) + ')'), null);
save(); ok('...unanswered: nothing is saved', /^DC 5404: answer the question under the number first\. Nothing was saved\./.test(said()) && ticks().length === 0);
p = type(at(5403), '3651'); ok('on a DC of another customer: a warning, and a way through', /for Rudolf Pakistan\. One invoice is for 1 customer/i.test(p.ask) && p.yes === 'This one is right'); type(at(5403), '');
run('invYes("L",' + at(5404) + ')'); eq('the button counts what is typed', run('invBtn()'), 'Save 2 of 5');
run('closeModal()'); ok('closed by mistake: what was typed is kept, and O2S does not reload by itself', run('invKept()') && run('formsKept()')); openL(); ok('...it is there again', /value="3651"/.test(sheet()) && run('invBtn()') === 'Save 2 of 5');
save(); let t = ticks(); eq('saved: 2 marks', t.length, 2); eq('...1 save', run('__saves'), 1); eq('...told', said(), 'Saved: 2 marked invoiced. 2 DCs still to invoice.');
ok('...the row: key, number, who; the other DC of the invoice', t[0].key === 'D5402|711' && t[0].taxInv === '3651' && t[0].user === 'ismail' && !t[0].same && t[1].same.join() === 'D5402|711');
ok('...in the action log', J('state.actionLog.map(function(a){return a.what})').some(x => x === 'Marked invoiced: DC 5404, PO 711, sales tax invoice 03651. The same invoice as DC 5402'));
eq('...nothing kept', run('invKept()'), false); ok('...the job shows the rest', /^2 DCs left/.test(jobs()[0].what));
openL(); ok('a number saved before is asked about too', /already on DC 5402 and DC 5404/.test(type(at(5401, '711'), '3651').ask) && J('invProb("L",' + at(5401, '711') + ')').yes === 'One invoice for all of them');
ok('...another customer: says who undoes the other one', /Muhammad Ismail or the CFO undoes it/.test(type(at(5403), '3651').ask));
type(at(5401, '711'), '3660'); eq('2 POs on 1 DC: 1 invoice for both POs', type(at(5401, '712'), '3660').yes, 'One invoice for both POs');
run('invL.no={}'); run('invOpen("D5402")'); ok('the sheet of 1 DC: the value, and the other DC of the invoice', /PKR 210,000 with FED/.test(txt()) && /The same number is on DC 5404\./.test(txt()));
run('_invForm.why[0]="typed wrong"; invUndo(0)'); run('invOpen("D5404")'); run('_invForm.why[0]="typed wrong"; invUndo(0)'); openL(); eq('a number that was undone is free again', type(at(5403), '3651').ask, undefined);

/* the sheet of 1 DC has the same checks */
load(); run('invOpen("D5402")'); type(0, '5402', 'S'); run('invTick(0)'); ok('the sheet of 1 DC refuses the DC number', /number of this DC/.test(said()) && ticks().length === 0);
type(0, '3637', 'S'); run('invTick(0)'); eq('...a good number is saved', ticks()[0].taxInv, '3637'); run('invOpen("D5404")'); type(0, '3637', 'S'); run('invTick(0)'); ok('...a used one is asked about', /Answer the question/.test(said()) && ticks().length === 1);
run('invYes("S",0)'); run('invTick(0)'); ok('...then saved as 1 invoice', ticks().length === 2 && ticks()[1].same.join() === 'D5402|711');

/* 26e: 1 running number, digits only (Tahir, 26 Dec 2026, invoice 3635 is DC 5351 of 16 Dec) */
load(); openL(); for (const v of ['3636', '3601', '3695', ' 3640 ', '3,640']) eq('near: ' + v, JSON.stringify(type(at(5402), v)), '{}');
for (const v of ['4635', '363', '36350', '3365', '3835']) ok('far, asked: ' + v, /is far from 3635, the number of DC 5351/.test(type(at(5402), v).ask));
for (const v of ['3635A', 'STI-3635', '3635 3636']) ok('not digits only, asked: ' + v, /is not digits only\. A sales tax invoice number is, such as 3635/.test(type(at(5402), v).ask));
type(at(5402), '4635'); save(); ok('...not answered: not saved', /answer the question/.test(said()) && ticks().length === 0); run('invYes("L",' + at(5402) + ')'); save(); eq('...answered: saved', ticks()[0].taxInv, '4635');
openL(); eq('after a number that was allowed, the real ones still pass', JSON.stringify(type(at(5404), '3640')), '{}'); ok('...and a wrong one is compared with the closest', /3365 is far from 3635/.test(type(at(5404), '3365').ask));
{ const s = base(); s.shipments.push(T(5500, 'A', 10, '2027-06-20')); load(s); day('2027-06-21'); openL(); eq('6 months later, with no mark between: room for the serial to move', JSON.stringify(type(at(5500), '4100')), '{}');
  run('state.invoiceTicks.push({id:"q",key:"D5404|711",disp:"D5404",dc:"5404",po:"711",kind:"tick",taxInv:"3700",by:"x",user:"x",at:"2026-12-26T01:00:00.000Z"})'); eq('...a new year does not start again at 1: 12 is asked', /is far from 3635/.test(type(at(5500), '12').ask), true); day('2026-12-26'); }
load(); openL(); type(at(5402), '4635'); run('invYes("L",' + at(5402) + ')'); save(); openL(); ok('3635 is the invoice of DC 5351', /3635 is the invoice of DC 5351/.test(type(at(5404), '3635').ask));
ok('...the number that was allowed does not make its neighbours right', /is far from/.test(type(at(5404), '4640').ask));
load(); openL(); type(at(5402), '3,640'); save(); eq('3,640 is kept as 3640', ticks()[0].taxInv, '3640'); openL(); ok('...and seen as used', /3640 is already on DC 5402/.test(type(at(5403), '3640').ask));
{ const s = base(); s.shipments.push(T(5501, 'A', 18.1, '2026-12-20')); load(s); openL(); run('invL.K[' + at(5501) + '].gross=3640'); ok('a value that can be the number too is asked about, not refused', /also the value of this DC/.test(type(at(5501), '3640').ask)); }
/* marked weeks late: 60 days of DCs, all but 1 saved on 1 day; then the DC of the first day */
for (const N of [30, 60]) { const s = base(); s.shipments = []; const D = n => new Date(Date.UTC(2026, 11, 17) + n * 864e5).toISOString().slice(0, 10); for (let i = 0; i < 2 * N; i++) s.shipments.push(T(6000 + i, 'A', 10, D(Math.floor(i / 2))));
  s.invoiceTicks = s.shipments.slice(1).map((q, i) => ({ id: 'i' + i, key: q.dispId + '|711', disp: q.dispId, dc: q.dc, po: '711', kind: 'tick', taxInv: String(3636 + i), by: 'x', user: 'x', at: D(N) + 'T05:00:00.000Z' })); load(s); day(D(N)); openL();
  eq(N + ' days of DCs saved in 1 go, then the oldest one: its number is not asked about', JSON.stringify(type(at(6000), String(3635 + 2 * N))), '{}'); day('2026-12-26'); }
{ load(); const t = (dc, n) => ({ id: 'i' + dc, key: 'D' + dc + '|711', disp: 'D' + dc, dc: String(dc), po: '711', kind: 'tick', taxInv: n, by: 'x', user: 'x', at: '2026-12-26T01:00:00.000Z' }); const s = base(); s.invoiceTicks = [t(5402, '4635'), t(5404, '4640')]; load(s); openL(); eq('2 wrong numbers side by side: a right one still passes', JSON.stringify(type(at(5403), '3640')), '{}'); }
/* 2 years of marks, 2 DCs a day, each invoiced 0 to 20 days after it left, 1 number in 60 typed wrong and allowed */
{ const s = base(); s.shipments = []; const D = n => new Date(Date.UTC(2026, 11, 17) + n * 864e5).toISOString().slice(0, 10); let r = 7; const rnd = n => (r = (r * 1103515245 + 12345) % 2147483648) % n; const all = [];
  for (let i = 0; i < 1460; i++) { const out = Math.floor(i / 2); all.push({ dc: 6000 + i, out, inv: out + rnd(21) }); } all.slice().sort((a, b) => a.inv - b.inv || a.dc - b.dc).forEach((q, i) => { q.n = 3636 + i; });
  for (const [name, d] of [['3 months', 90], ['1 year', 365], ['2 years', 700]]) { const now = D(d); const done = all.filter(q => q.inv < d), due = all.filter(q => q.inv === d || q.inv === d + 1).filter(q => q.out <= d), near = all.filter(q => q.out > d - 40 && q.out <= d);
    s.shipments = near.map(q => T(q.dc, 'A', 10, D(q.out))); s.invoiceTicks = done.map((q, i) => ({ id: 'i' + i, key: 'D' + q.dc + '|711', disp: 'D' + q.dc, dc: String(q.dc), po: '711', kind: 'tick', taxInv: String(q.dc % 60 ? q.n : q.n + 1000), by: 'x', user: 'x', at: D(q.inv) + 'T05:00:00.000Z' }));
    load(s); day(now); run('__far=function(dc,n){ return !!invFar(invLines().filter(function(l){return l.dc===String(dc)})[0],n); }'); const bad = [], miss = [];
    for (const q of due) { if (run('__far(' + q.dc + ',' + q.n + ')')) bad.push(q.n); for (const w of [q.n + 1000, q.n - 1000, q.n * 10, Math.floor(q.n / 10), q.n + 300, q.n - 300]) if (!run('__far(' + q.dc + ',' + w + ')')) miss.push(w); }
    ok('after ' + name + ' (' + due.length + ' DCs): no right number is asked about', due.length > 1 && !bad.length); eq('...and each number 300 or 1,000 off, or 1 digit more or less, is', miss.join(), ''); } day('2026-12-26'); }
{ const s = base(); s.invoiceTicks = [{ id: 'q', key: 'GONE|1', kind: 'tick', at: null }, { id: 'r', key: 'GONE|2', kind: 'tick', taxInv: '3650', at: '2026-12-20T01:00:00.000Z' }]; load(s); openL(); eq('a mark of a DC that is no longer there does not break it', JSON.stringify(type(at(5402), '3652')), '{}'); }
load(); run('invOpen("D5402")'); type(0, '9999', 'S'); run('invTick(0)'); ok('the sheet of 1 DC asks too', /Answer the question/.test(said()) && ticks().length === 0);

/* who */
load(null, 'tahir'); openL(); ok('the COO reads: no box, no button to save', !/<input|invListSave/.test(sheet()) && txt().includes(run('rqWho(PR_ROLE)') + ' types the numbers.')); run('invListSave()'); eq('...and cannot save', ticks().length, 0);
for (const u of ['fin', 'yawar']) { load(null, u); openL(); type(at(5402), '3641'); save(); eq(u + ' can type them', ticks().length, 1); }
load(); openL(); type(at(5402), '3641'); as('fin'); eq('another person does not hold up the new version', run('formsKept()'), false); openL(); eq('another person on this computer does not see what was typed', run('invKept()'), false);
{ const s = base(); s.dcFixes = [{ id: 'X', status: 'asked', dispId: 'D5402' }]; load(s); openL(); eq('a DC with a correction that waits says so, once', (txt().match(/A correction of this DC waits for approval/g) || []).length, 1); ok('...and asks if it is invoiced', /Is it already invoiced/.test(type(at(5402), '3644').ask)); }

/* the latest records */
load(); openL(); type(at(5402), '3641'); type(at(5404), '3642'); ok('the card says what is typed and not saved', /2 numbers typed, not saved yet/.test(jobs()[0].what)); run('__other={id:"INVx",key:"D5402|711",disp:"D5402",dc:"5402",po:"711",kind:"tick",taxInv:"Z-9",by:"Fin Desk",user:"fin",at:"2026-12-26T01:00:00.000Z"}; state.invoiceTicks.push(__other)');
save(); ok('another person marked it meanwhile: told, nothing saved, the other number stays', /DC 5402 has just been marked invoiced by Fin Desk\. Nothing was saved\./.test(said()) && ticks().length === 1 && run('invBtn()') === 'Save 1 of 4'); save(); eq('...then the rest is saved', ticks().length, 2);
load(); openL(); type(at(5402), '3641'); run('closeModal(); state.invoiceTicks.push(__other)'); eq('typed for a DC that another person marked: nothing is held back', run('formsKept()'), false);
run('_token="x"; nlTkCanFetch=function(){return true}; setTimeout=function(f){f();return 0}; tinyFresh=async function(){ if(__off) return false; if(__hit){ state.invoiceTicks.push(__hit); __hit=null; } return true; }; __off=true; __hit=null; tinyRedrawIfIdle=function(){}; _savePending=false; _savesOut=0;');
const wait = async () => { for (let i = 0; i < 30; i++) await new Promise(r => setImmediate(r)); };
load(); openL(); type(at(5402), '3641'); save(); await wait(); ok('no server: not saved, the number stays', /could not reach the server/.test(said()) && ticks().length === 0 && run('invBtn()') === 'Save 1 of 5');
run('__off=false; __hit={id:"INVy",key:"D5404|711",disp:"D5404",dc:"5404",po:"711",kind:"tick",taxInv:"03641",by:"Fin Desk",user:"fin",at:"2026-12-26T01:00:00.000Z"}'); save(); await wait(); ok('the number was used meanwhile on another DC: asked, not saved', ticks().length === 1 && /answer the question/i.test(said()));
run('invYes("L",' + at(5402) + ')'); save(); await wait(); eq('...answered: saved', ticks().length, 2);

/* the rest */
const srv = require('fs').readFileSync(require('path').join(__dirname, '..', 'notify-routes.js'), 'utf8');
ok('the phone alert goes to the Finance Desk Officer, then the CFO', /'To invoice': \['Finance Desk Officer'\]/.test(srv) && /'To invoice': 'CFO'/.test(srv));
ok('build, Guide, documentation', /BUILD_ID='(?:2026-12-(26[d-z]|2[7-9][a-z]|3\d[a-z])|20(?:2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])'/.test(html) && /lists every DC that left since 16 Dec 2026/.test(html) && html.includes('"id":"D-487"'));
} catch (e) { ok('the test ran to its end: ' + (e && e.stack), false); }
report('The list To invoice (2026-12-26d)'); })();

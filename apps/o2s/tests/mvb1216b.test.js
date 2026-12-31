/* BUILD 2026-12-16b. The Morning view rebuilt in the Power BI look (D-416). Tahir, 16 Dec 2026: the 15d pages were "a pathetic
   view"; 5 morning questions per person (settled 16 Dec), "look 4 power BI", the 8 pictures approved ("go ahead"). Each page:
   a title bar, 4 tiles, 1 main table, side panels, 1 note; a container query for the phone. Runs on the small state of
   inv1216a (2 POs, 6 trucks) with the 29 Nov masters. Run: node mvb1216b.test.js */
const H = require('./harness.js'); const fs = require('fs'); const vm = require('vm'); const path = require('path');
const { ok, eq, report, grab, html } = H;
const BLOCKS = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const SNAP = (() => { const j = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'data', 'snap-2026-11-29.json'), 'utf8')); return j.data || j; })();
const USERS = [{ username: 'ismaeel', name: 'Ismaeel', role: 'Finance Desk Officer' }, { username: 'basit', name: 'Basit', role: 'Finance' },
  { username: 'yawar', name: 'Yawar', role: 'CFO' }, { username: 'tahir', name: 'Tahir Abbas', role: 'COO' }, { username: 'ali', name: 'Muhammad Ali', role: 'KAM' },
  { username: 'saad', name: 'Saad Jamal', role: 'Supply Chain' }, { username: 'shoaib', name: 'Muhammad Shoaib', role: 'Warehouse' }];
const line = (id, brand, dsp) => ({ id, brand, ordered: 20000, produced: 20000, packed: 20000, dispatched: dsp || 0, delivered: dsp || 0, price: 100, committed: '2027-02-01' });
const ORDERS = [{ id: 'O1', po: 'P-100', client: 'RUDOLF PAKISTAN (PVT) LTD', received: '2026-12-01', paymentTerms: '30 days', lines: [line('L1', 'Max Zinc', 3200)] },
  { id: 'O2', po: 'P-200', client: 'RUDOLF PAKISTAN (PVT) LTD', received: '2026-12-01', paymentTerms: '30 days', lines: [line('L2', 'Max Zinc', 1100)] },
  { id: 'O3', po: 'FOC-1', client: 'RUDOLF PAKISTAN (PVT) LTD', received: '2026-12-01', foc: true, lines: [line('L3', 'Max Zinc')] }];
const sh = (id, disp, dc, po, lid, kg, date, stage) => ({ id, dispId: disp, dc, po, lid, brand: 'Max Zinc', kg, so: 'SAL-ORD-' + dc, client: 'RUDOLF PAKISTAN (PVT) LTD',
  stage: stage || 'in_transit', approvedDate: date, dispatch: date, dcStatus: 'approved', delivered: stage === 'delivered' ? date : undefined });
const SHIPS = [sh('S1', 'D1', '6001', 'P-100', 'L1', 1000, '2027-01-05'), sh('S2', 'D1', '6001', 'P-200', 'L2', 500, '2027-01-05'),
  sh('S3', 'D2', '6002', 'P-100', 'L1', 800, '2027-01-03', 'delivered'), sh('S4', 'D3', '6003', 'P-100', 'L1', 700, '2026-12-10', 'delivered'),
  sh('S5', 'D4', '6004', 'FOC-1', 'L3', 10, '2027-01-03'), sh('S6', 'D5', '6005', 'P-100', 'L1', 900, '2027-01-05', 'loading'),
  sh('S7', 'D6', '6006', 'P-200', 'L2', 600, '2027-01-02', 'delivered')];
SHIPS[5].stage = 'loading'; delete SHIPS[5].approvedDate;
function app(view) {
  const els = {};
  const el = (id) => { if (id && els[id]) return els[id];
    const o = { id: id || '', innerHTML: '', textContent: '', value: '', style: {}, _cls: {},
      classList: { add(k) { o._cls[k] = 1; }, remove(k) { delete o._cls[k]; }, contains(k) { return !!o._cls[k]; }, toggle() {} },
      addEventListener() {}, appendChild() {}, querySelector() { return null; }, querySelectorAll() { return []; }, focus() {}, click() {},
      getAttribute() { return null; }, setAttribute() {}, remove() {}, dataset: {}, children: [], parentNode: null, scrollIntoView() {}, insertAdjacentHTML(p, h) { o.innerHTML += h; } };
    if (id) els[id] = o; return o; };
  const doc = { getElementById(id) { return el(id); }, querySelector() { return null; }, querySelectorAll() { return []; }, createElement() { return el(); },
    body: el('body'), documentElement: el('html'), head: el('head'), addEventListener() {} };
  const c = { console, JSON, Math, Date, String, Number, Array, Object, Boolean, RegExp, Error, isNaN, parseInt, parseFloat, Promise, Intl, URL,
    encodeURIComponent, decodeURIComponent, document: doc, localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
    setTimeout() {}, clearTimeout() {}, setInterval() {}, clearInterval() {}, fetch() { return Promise.resolve({ ok: false, json: () => ({}) }); },
    alert() {}, confirm() { return true; }, prompt() { return ''; }, location: { href: '', search: '', reload() {} }, navigator: { userAgent: 'node' },
    history: { pushState() {} }, requestAnimationFrame() {}, performance: { now() { return 0; } }, Blob: function () {}, btoa: s => s, atob: s => s,
    open() { return { document: { write() {}, close() {} }, focus() {} }; } };
  c.window = c; c.globalThis = c; c.self = c; vm.createContext(c);
  BLOCKS.forEach(b => vm.runInContext(b, c));
  c.__st = { masters: JSON.parse(JSON.stringify(SNAP.masters)), customers: JSON.parse(JSON.stringify(SNAP.customers || [])), seq: 7000,
    orders: JSON.parse(JSON.stringify(ORDERS)), batches: [], packingLog: [], shipments: JSON.parse(JSON.stringify(SHIPS)), inspections: [], audit: [], actionLog: [] };
  c.__users = USERS;
  vm.runInContext('state = __st; toasts = []; saves = 0; toast = function(m){ toasts.push(String(m)); }; save = function(){ saves++; }; render = function(){}; usersList = __users;'
    + ' TODAY = new Date(' + JSON.stringify((view || '2027-01-06') + 'T07:00:00Z') + '); MV_NOW = ' + JSON.stringify(view || '2027-01-06') + ';', c);
  as(c, 'ismaeel'); return c;
}
function as(c, user) { const u = USERS.find(x => x.username === user); vm.runInContext('state.role=' + JSON.stringify(u.role) + '; state.currentUser=' + JSON.stringify(u) + '; toasts=[];', c); }
const run = (c, src) => vm.runInContext(src, c);
const T = c => run(c, 'state.invoiceTicks||[]');
const last = c => run(c, 'toasts[toasts.length-1]||""');
const modal = c => run(c, 'document.getElementById("modal").innerHTML');
const tick = (c, disp, i, no) => { run(c, 'invOpen(' + JSON.stringify(disp) + ')'); if (no != null) run(c, '_invForm.no[' + i + ']=' + JSON.stringify(no)); run(c, 'invTick(' + i + ')'); };
const undo = (c, disp, i, why) => { run(c, 'invOpen(' + JSON.stringify(disp) + ')'); if (why != null) run(c, '_invForm.why[' + i + ']=' + JSON.stringify(why)); run(c, 'invUndo(' + i + ')'); };
const page = (c, k) => run(c, 'var M=mvModel(); mvDayMaps(M); M.today=mvToday(); MVB_PAGES[' + JSON.stringify(k || 'ismaeel') + '](M)');   /* as screenMorning builds it */


const ROLEOF = { tahir: 'COO', yawar: 'CFO', fahim: 'Plant Manager', majid: 'Production Manager', saad: 'Supply Chain', warehouse: 'Warehouse', himayat: 'QCM', ismaeel: 'Finance Desk Officer' };
const asRole = (c, r) => run(c, 'state.role=' + JSON.stringify(r) + '; state.currentUser={username:"x",name:"Test Person",role:' + JSON.stringify(r) + '}; toasts=[];');

/* ===== every page draws, in the same frame ===== */
{ const c = app('2027-01-06');
  eq('8 pages, the same 8 as the 15d pages', Object.keys(run(c, 'MVB_PAGES')).sort().join(), Object.keys(run(c, 'MV_PAGES')).sort().join());
  Object.keys(ROLEOF).forEach(k => { asRole(c, ROLEOF[k]); let h = ''; try { h = page(c, k); } catch (e) { h = 'ERROR ' + e.message; }
    ok(k + ': draws, with its title bar, 4 tiles, a main part and a note', /^<div class="mvb"><div class="mvb-hd"><div class="t">Test Person, /.test(h) && (h.match(/class="mvb-kpi[ "]/g) || []).length === 4 && /<div class="mvb-main">/.test(h) && /<div class="mvb-note">/.test(h) && /(<table>|mvb-empty)/.test(h));
    ok(k + ': the date line is the day shown and yesterday', /Wednesday 6 January 2027, figures to 5 Jan/.test(h)); }); }

/* ===== the screen uses the new pages; the module still writes nothing ===== */
{ const sm = grab('screenMorning');
  ok('screenMorning draws MVB_PAGES, with the skin, in a full-width wrap', /mvbStyle\(\); var M=mvModel\(\); mvDayMaps\(M\); M\.today=mvToday\(\); html=MVB_PAGES\[who\]\(M\);/.test(sm) && /<div class="mv-wrap mvb-wrap">/.test(sm) && !/mvStickWatch\(\)/.test(sm));
  ok('...the footer still says it is read only', /Read only\. Nothing on this page changes any record/.test(sm));
  const body = html.split('\n').filter(l => !l.startsWith('/*SYSDOC_DATA_START*/')).join('\n');
  const a = body.indexOf('/* ===================== MORNING VIEW'), b = body.indexOf('/* ===================== PLANT - the 3 lights'), i = body.indexOf('function mvbTahir(');
  ok('the new pages sit inside the Morning view module (which morning28b checks writes nothing)', a > -1 && i > a && i < b);
  ok('the skin is scoped to .mvb and lays out by its own width (a container query), 4 tiles, 2 on a narrow page, cards on a phone', /\.mvb\{container-type:inline-size;/.test(html) && /@container \(max-width:900px\)\{\.mvb-kpis\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)\}/.test(html) && /@container \(max-width:560px\)\{/.test(html)); }

/* ===== the COO page: running POs first, all open POs 1 click away ===== */
{ const c = app('2027-01-06'); asRole(c, 'COO'); let h = page(c, 'tahir');
  ok('the tiles: sold in January, target, late money, yesterday', /<div class="mvb-lab">Sold in January<\/div>/.test(h) && /Target still to sell/.test(h) && /<div class="mvb-lab">Late money<\/div>/.test(h) && /Yesterday, 5 Jan/.test(h));
  ok('Running POs: P-100 and P-200 (supplied in parts), not FOC-1 (no truck yet)', /<b>Running POs<\/b>/.test(h) && /PO P-100/.test(h) && /PO P-200/.test(h) && !/PO FOC-1/.test(h));
  ok('...supplied to date and this month: P-100 3,200 to date, 1,800 in January (5 Jan and 3 Jan; the truck still loading is not counted)', /PO P-100[\s\S]*?<td class="s" data-l="Supplied to date">3,200<span class="mvb-bar"[\s\S]*?<td class="s" data-l="This month">1,800<\/td>/.test(h));
  ok('...the link offers all open POs', /onclick="mvbMore\('tahir'\);return false">All 3 open POs<\/a>/.test(h));
  run(c, 'mvbMore("tahir")'); h = page(c, 'tahir');
  ok('1 click: all open POs, FOC-1 included, and the link goes back', /<b>All open POs<\/b>/.test(h) && /PO FOC-1/.test(h) && />Running POs only<\/a>/.test(h));
  run(c, 'mvbMore("tahir")');
  ok('who holds the late money and what is escalated', /Who holds the late money/.test(h) && /Stuck with your people/.test(h));
  ok('the note says what is not recorded', /Payments received are not recorded in O2S, so receivables are not here\./.test(h)); }

/* ===== the Invoicing page: To invoice, Mark invoiced, earlier days ===== */
{ const c = app('2027-01-06'); run(c, 'state.role="Finance Desk Officer"; state.currentUser={username:"ismaeel",name:"Ismaeel",role:"Finance Desk Officer"}; toasts=[];'); let h = page(c, 'ismaeel');
  ok('to invoice from yesterday: 1 DC (DC 6001, 2 POs)', /<div class="mvb-lab">To invoice from yesterday<\/div><div class="mvb-num">1 DC<\/div>/.test(h));
  ok('the table: 2 lines for DC 6001, each with Mark invoiced', (h.match(/invOpen\('D1'\);return false">Mark invoiced/g) || []).length === 2 && /<th>Invoiced<\/th>/.test(h));
  ok('not invoiced from earlier days: 2 DCs, the oldest from 2 Jan, listed under To invoice, oldest first', /<div class="mvb-num">2 DCs<\/div><div class="mvb-sub">the oldest from 2 Jan<\/div>/.test(h) && /<b>Not invoiced from earlier days<\/b>/.test(h) && h.indexOf('DC 6006') < h.indexOf('DC 6002') && !/DC 6003/.test(h) && !/DC 6004/.test(h));
  tick(c, 'D1', 0, '3661'); tick(c, 'D1', 1, '3662'); h = page(c, 'ismaeel');
  ok('both marked: 0 DCs to invoice, every DC from 5 Jan is marked, the numbers show', /<div class="mvb-num">0 DCs<\/div><div class="mvb-sub">every DC from 5 Jan is marked invoiced<\/div>/.test(h) && /<b>3661<\/b>/.test(h) && /<b>3662<\/b>/.test(h));
  ok('text columns are left aligned (sl)', /<th class="l">Client and PO<\/th>/.test(h) && /<td class="s l" data-l="Client and PO">/.test(h)); }
{ const c = app('2026-12-17'); asRole(c, 'Finance Desk Officer'); const h = page(c, 'ismaeel');
  ok('before 1 Jan 2027: the earlier tile says when the count starts', /<div class="mvb-num">From 1 Jan<\/div><div class="mvb-sub">counted from DCs that leave the gate on or after 1 Jan 2027<\/div>/.test(h)); }

/* ===== small rules the review of the pictures on live data asked for ===== */
{ const c = app();
  eq('To make on Today (was Run) is the batch to open: shown as Open production', run(c, 'mvbTitle("Open Production")'), 'Open production');
  eq('a client name keeps no empty brackets', run(c, 'mvbNice("LION AGRO FERTILIZER (PVT) LTD")').indexOf('()'), -1);
  eq('a table cell of kind s carries its heading for the phone; k stays at the right; h hides', run(c, 'mvbTbl([["A"],["B","k"],["C","s"],["D","h"]],[["a","b","c","d"]])'), '<table><thead><tr><th>A</th><th>B</th><th>C</th><th>D</th></tr></thead><tbody><tr><td class="c">a</td><td class="k">b</td><td class="s" data-l="C">c</td><td class="h">d</td></tr></tbody></table>');
  run(c, 'state.batches=[{id:"B1",batchNo:"NP1",base:"NP 6.32",status:"open",openedDate:"2027-01-01",lots:[{lotNo:"",qty:0,date:"2027-01-01"}]},{id:"B2",batchNo:"HG1",base:"Potassium Humate",status:"open",openedDate:"2027-01-02",lots:[{lotNo:"HG1-L1",qty:500,date:"2027-01-02"}]}]');
  const W = run(c, 'var M=mvModel(); mvbLabWait(M).map(function(x){ return x.lot+":"+x.kg+":"+x.days; }).join()');
  eq('lots waiting in the lab: a lot with no quantity is left out (16 Dec: a 0 Kg NP 6.32 row)', W, 'HG1-L1:500:4'); }
{ const c = app('2027-01-06'); asRole(c, 'Warehouse');
  const onT = run(c, 'var M=mvModel(); M.openLid["L1"].sp.onTruck');
  const h = page(c, 'warehouse');
  ok('the warehouse: stock loaded on a truck at the plant is shown as on a truck, not waiting for QA (16 Dec: 9,860 Kg on PO 23215)', onT > 0 ? new RegExp(run(c, 'mvN0(' + onT + ')') + ' on a truck, ').test(h) : !/ on a truck, /.test(h));
  ok('...each customer opens its report to download', /onclick="mvOpenCust\(0\);return false">Open, download<\/a>/.test(h)); }

/* ===== after the review of 16 Dec: the late split, 1 month on the 1st ===== */
{ const c = app('2027-01-06');
  const L = run(c, 'mvbLateSplit([{late:10000,out:10000,toShip:5000,lateValue:500000,sp:{notMade:5000,madeNotPacked:0,waitQA:0,ready:0,onTruck:0,onRoad:5000,other:0}}])');
  eq('a late line half not made, half on the road: all its money is production\'s; the Kg on the road carry none', [L.mKg, L.mVal, L.sKg, L.sVal, L.rKg].join(), '5000,500000,0,0,5000');
  const Q = run(c, 'mvbLateSplit([{late:3000,out:3000,toShip:3000,lateValue:300000,sp:{notMade:1000,madeNotPacked:0,waitQA:1000,ready:1000,onTruck:0,onRoad:0,other:0}}])');
  eq('waiting for QA is apart from production and delivery, and the 3 add up to the line', [Q.mVal, Q.qVal, Q.sVal].join(), '100000,100000,100000'); }
{ const c = app('2027-02-01'); asRole(c, 'COO'); const h = page(c, 'tahir');
  ok('on the 1st, the COO page counts February only: no day yet, no January bars, no January trucks in This month', /Sold in February/.test(h) && /the first day of February: nothing counted yet/.test(h) && !/class="mvb-spark"/.test(h));
  asRole(c, 'Production Manager'); const g = page(c, 'majid');
  ok('...and the Production Manager page has no January rows under February', /Nothing made or packed in February yet\./.test(g)); }

/* 31j (W7): packing with no base counts under its batch's base; the footer */
{ const c = app('2027-01-06'); run(c, "state.batches=[{id:'BX',base:'Vital Potash'}]; state.packingLog=[{id:'P1',po:'x',brand:'VL-Potash',base:'',baseBatchId:'BX',kg:100,date:'2027-01-05'}]");
  eq('a pack with no base takes its batch\u2019s base', run(c, 'mvModel().packs[0].base'), 'Vital Potash');
  run(c, "state.packingLog[0].base='VL-Potash line base'"); eq('...also over another base on the pack, as the made rows use the batch', run(c, 'mvModel().packs[0].base'), 'Vital Potash'); }
ok('the footer says when a DC can be marked', /var inv=\/invOpen\\\(\/\.test\(html\)&&invMay\(\)/.test(html) && /Read only, apart from marking a DC invoiced\./.test(html));

/* 31k (W8): a long product list must not push the last columns off the card */
ok('the 2 columns stack before the main card gets too narrow for its table', /@container \(max-width:1040px\)\{\.mvb-main\{grid-template-columns:minmax\(0,1fr\)\}\}/.test(html));
ok('the Supply Chain truck table\u2019s PO and Delivered are text columns, so they wrap', /\['PO','sl'\],\['Delivered','sl'\]/.test(html));
ok('text cells wrap, and a card too narrow for its table scrolls instead of spilling', /\.mvb td\.l,\.mvb td\.c\{white-space:normal\}\.mvb-panel\{min-width:0;overflow-x:auto\}/.test(html));
{ const c = app('2027-01-06'); eq('a left text column is a cell that wraps', /<td class="s l" data-l="Product">/.test(run(c, "mvbTbl([['DC'],['Product','sl']],[['1','a, b']])")), true); }

/* ===== the Guide, the change log, the build ===== */
ok('the Guide describes the new pages', /Each page opens with 4 figure tiles, red when something needs attention, then 1 main table and 1 or 2 side panels, in about 1 screen \(16 Dec 2026\)\./.test(html));
ok('the build is 2026-12-16b or later, with its change log entry', /var BUILD_ID='(2026-12-(16[b-z]|1[7-9][a-z]|[23]\d[a-z])|20(2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])';/.test(html) && /ver:'2026-12-16b', date:'2026-12-16', title:"The Morning view, rebuilt in the Power BI look"/.test(html));

process.exitCode = report('The Morning view in the Power BI look (2026-12-16b, D-416)') ? 1 : 0;

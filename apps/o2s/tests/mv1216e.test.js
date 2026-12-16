/* BUILD 2026-12-16e. The Morning view: 3 items of the 15d pages come back on the Power BI pages (D-421). Tahir, 16 Dec 2026, on
   the panel: bring back Truck and PO comments, Why your jobs wait and the production record link; the small remainder closes
   stay off, and the Guide is put right. Draws the real pages on the small state of mvb1216b (2 POs, 6 trucks).
   Run: node mv1216e.test.js */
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
const mvM = 'var M=mvModel(); mvDayMaps(M); M.today=mvToday(); ';
const pg = (c, k) => run(c, mvM + 'MVB_PAGES[' + JSON.stringify(k) + '](M)');

/* ===== Truck and PO comments: Production Manager and Warehouse; the Plant Manager keeps its 2 counts ===== */
{ const c = app('2027-01-06');
  asRole(c, 'Production Manager'); const mj = pg(c, 'majid');
  asRole(c, 'Warehouse'); const wh = pg(c, 'warehouse');
  asRole(c, 'Plant Manager'); const fh = pg(c, 'fahim');
  ok('Production Manager page: Truck and PO comments today', /<div class="mvb-panel"><div class="mvb-ph"><b>Truck and PO comments today<\/b><a href="#" onclick="setScreen\('today'\);return false">Open Today<\/a><\/div>/.test(mj));
  ok('Warehouse page: Truck and PO comments today', /<b>Truck and PO comments today<\/b>/.test(wh));
  ok('Plant Manager page: still the 2 counts, not the list', /POs that need a comment today/.test(fh) && /Comments written today/.test(fh));
  const n = run(c, mvM + 'mvComments(M).length');
  ok('the list has the same POs as the comment rule (mvComments): ' + n, n === 0 ? /No PO has waited \d+ days or more, and no comment was written today\./.test(mj) : ((mj.match(/class="mvb-ln"><span><a href="#" onclick="openOrder\(/g) || []).length === Math.min(n, 6)));
  ['tahir', 'yawar', 'saad', 'himayat', 'ismaeel'].forEach(k => { asRole(c, ROLEOF[k]); ok(k + ': no comments list', !/<b>Truck and PO comments today<\/b>/.test(pg(c, k))); }); }
{ const c = app('2027-01-06'); asRole(c, 'Production Manager');
  run(c, 'mvComments=function(M){ return [{o:{id:"O1",po:"P-100",client:"RUDOLF PAKISTAN (PVT) LTD"},s:{kind:"po",days:21},td:null,need:true},{o:{id:"O2",po:"P-200",client:"RUDOLF PAKISTAN (PVT) LTD"},s:{kind:"po",days:16,waitsClient:true},td:null,need:false}]; };');
  const mj = pg(c, 'majid');
  ok('a PO with no comment today: in red, with its days, and a link to the PO', /<a href="#" onclick="openOrder\('O1'\);return false">P-100<\/a> · Rudolf Pakistan/.test(mj) && /No comment today/.test(mj) && /21 days/.test(mj));
  ok('a PO waiting for the client: no comment needed', /Waiting for client: no comment needed/.test(mj));
  ok('the foot counts POs, the ones still needing a comment, and written today', /2 POs, 1 still needs a comment<\/span><span>0 written today/.test(mj)); }

/* ===== the production and packing record link: Production Manager page, only for those allowed ===== */
{ const c = app('2027-01-06'); asRole(c, 'Production Manager');
  run(c, 'ppMay=function(){ return true; };'); ok('allowed: the link to the production and packing record', /<a href="#" onclick="ppGo\(\);return false">Production and packing record<\/a>/.test(pg(c, 'majid')));
  run(c, 'ppMay=function(){ return false; };'); ok('not allowed: no link', !/ppGo\(\)/.test(pg(c, 'majid'))); }

/* ===== Why your jobs wait: at the foot of every page, the jobs of the person signed in ===== */
{ const c = app('2027-01-06');
  Object.keys(ROLEOF).forEach(k => { asRole(c, ROLEOF[k]); const h = pg(c, k); ok(k + ': still draws, 4 tiles, note at the end', (h.match(/class="mvb-kpi[ "]/g) || []).length === 4 && /<div class="mvb-note">[^]*<\/div><\/div><\/div>$/.test(h)); });
  run(c, 'jrAsks=function(){ return true; }; jrOf=function(x){ return x.r||null; };');
  const fake = 'M.today={own:[{items:[{label:"ship",o:{po:"P-100"},r:{reason:JR_REASONS[0][0],until:"2027-01-08",note:"truck booked"}},{label:"ship",o:{po:"P-200"},r:null}]}],esc:[],all:[],late:0,oldest:3,done:0}; ';
  const w = run(c, 'var M=mvModel(); mvDayMaps(M); ' + fake + 'mvbReasons(M)');
  ok('the panel: Why your jobs wait, with a link to Today', /<b>Why your jobs wait<\/b><a href="#" onclick="setScreen\('today'\);return false">Open Today<\/a>/.test(w));
  const r0 = run(c, 'JR_REASONS[0][1].toLowerCase()');
  ok('counted by reason, and the jobs with no reason yet', w.indexOf('2 jobs, 1 ' + r0 + '; 1 with no reason yet (Today asks why).') > -1);
  ok('each job with a reason: what, PO, the reason, the note, until when', /· P-100/.test(w) && /truck booked/.test(w) && /until /.test(w));
  const pgW = run(c, 'var M=mvModel(); mvDayMaps(M); ' + fake + 'MVB_PAGES.himayat(M)');
  ok('on a page: after the main part, before the note', /<div class="mvb-why" style="margin-top:14px"><div class="mvb-panel"><div class="mvb-ph"><b>Why your jobs wait<\/b>/.test(pgW) && pgW.indexOf('mvb-why') < pgW.indexOf('mvb-note'));
  eq('no jobs that ask a reason: no panel', run(c, 'var M=mvModel(); mvDayMaps(M); M.today={own:[],esc:[],all:[],late:0,oldest:0,done:0}; mvbReasons(M)'), '');
  run(c, 'mvbReasons=function(){ throw new Error("x"); };'); asRole(c, 'COO');
  ok('if it cannot be worked out, the page still draws without it', /<div class="mvb-note">/.test(pg(c, 'tahir')) && !/mvb-why/.test(pg(c, 'tahir'))); }

/* ===== the Guide matches the pages ===== */
ok('the Guide: comments on the Production Manager and Warehouse pages, counts on the Plant Manager page', /The Production Manager and Warehouse pages list <b>Truck and PO comments today<\/b>/.test(html) && /the Plant Manager page shows how many POs need a comment and how many were written/.test(html));
ok('the Guide: Why your jobs wait and the record link', /Every page ends with <b>Why your jobs wait<\/b>/.test(html) && /The Production Manager page links to the production and packing record/.test(html));
ok('the Guide no longer says the COO page lists the small remainder closes', !/The COO\\u2019s <b>Watching<\/b> also lists yesterday\\u2019s small remainder closes/.test(html));
ok('the daily comment rule names who reads them together', /The Production Manager and the Warehouse read all of the day\\u2019s comments together on their Morning view/.test(html));
process.exitCode = report('The Morning view: comments, Why your jobs wait, the record link (2026-12-16e, D-421)') ? 1 : 0;

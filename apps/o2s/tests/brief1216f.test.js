/* BUILD 2026-12-16f. Read-and-sign brief 2026-12-16f: the new Warehouse Morning view page, for the Warehouse and the Supply
   Chain Officer (D-423). Tahir, 16 Dec 2026: Shoaib and Zain confirm their page by "Read-and-sign in O2S"; the text as drafted:
   "yes". Loads the whole app on the small state of mvb1216b. Run: node brief1216f.test.js */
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
const sign = (c, user, brief) => run(c, 'state.readSigns=(state.readSigns||[]).concat([{id:"RS"+Math.random(),user:' + JSON.stringify(user) + ',brief:' + JSON.stringify(brief) + ',at:"2026-12-16T10:00:00Z",parts:[]}]);');
const signOlder = (c, user, but) => run(c, 'RS_BRIEFS.map(function(x){ return x.id; })').forEach(id => { if ((but || []).indexOf(id) < 0 && id !== '2026-12-16f' && id !== '2026-12-15c') sign(c, user, id); });   /* every brief before these 2 signed, as on the live system */
const asU = (c, user, role, name) => run(c, 'state.role=' + JSON.stringify(role) + '; state.currentUser={username:' + JSON.stringify(user) + ',name:' + JSON.stringify(name || user) + ',role:' + JSON.stringify(role) + '}; toasts=[];');
const c = app('2027-01-06');
const B = run(c, 'JSON.stringify(RS_BRIEFS.filter(function(b){ return b.id==="2026-12-16f"; })[0]||null)'), b = JSON.parse(B);
ok('the brief is there, after 2026-12-15c', !!b && run(c, 'RS_BRIEFS.map(function(x){ return x.id; }).join()').indexOf('2026-12-15c,2026-12-16f') > -1);
eq('its title', b && b.title, 'Aap ka naya Morning view (Warehouse)');
eq('for the Warehouse and the Supply Chain Officer only', b && b.roles.join(), 'Warehouse,Supply Chain Officer');
eq('3 parts', b && b.parts.map(p => p.id + ':' + p.title).join(' | '), 'w1:Upar ke 4 tiles | w2:Left to ship by customer | w3:Truck aur PO comments, aur Why your jobs wait');
ok('each part: text, 1 question with 3 answers, the right one named, and why', b && b.parts.every(p => p.what.length >= 2 && p.q && p.q.o.length === 3 && p.q.a === 0 && p.q.why.length > 20 && p.roles.join() === 'Warehouse,Supply Chain Officer'));
ok('part 1 names the 4 tiles as the page shows them', b && ['Trucks out yesterday', 'Packed stock now', 'Oldest packed stock', 'Your jobs today'].every(t => b.parts[0].what[0].indexOf('<b>' + t + '</b>') > -1));
ok('part 2: Open, download opens the One customer report', b && /<b>Open, download<\/b> us customer ki One customer report kholta hai/.test(b.parts[1].what[1]));
ok('part 2 places the parts as the page does: left table, right Packed stock by customer, and the phone order', b && /^Baaein taraf \(phone par upar\) table/.test(b.parts[1].what[0]) && /^Daaein taraf \(phone par neeche\) <b>Packed stock by customer<\/b>/.test(b.parts[1].what[2]));
ok('part 3 says which POs the comments list leaves out, that 6 show first, and when Why your jobs wait shows', b && /jo PO truck ke liye tayyar hai us ka comment zaroori nahi/.test(b.parts[2].what[0]) && /Pehle 6 PO/.test(b.parts[2].what[0]) && /jab Today aap ke kisi kaam ka reason poochta hai/.test(b.parts[2].what[1]));
ok('part 3: No comment today, Why your jobs wait, report to the COO', b && /<b>No comment today<\/b>/.test(b.parts[2].what[0]) && /<b>Why your jobs wait<\/b>/.test(b.parts[2].what[1]) && /COO ko bataein/.test(b.parts[2].what[2]));
ok('...and the page itself shows those words', ['Trucks out yesterday', 'Packed stock now', 'Oldest packed stock', 'Your jobs today', 'Left to ship by customer', 'Open, download', 'Packed stock by customer'].every(t => html.indexOf(t) > -1));

/* who reads it */
asU(c, 'shoaib', 'Warehouse', 'Muhammad Shoaib'); signOlder(c, 'shoaib'); sign(c, 'shoaib', '2026-12-15c');
eq('Shoaib (Warehouse), 15c signed: the new brief is the one to read', run(c, 'rsPending()+"|"+RS_BRIEF'), 'true|2026-12-16f');
sign(c, 'shoaib', '2026-12-16f'); eq('...after he signs it: nothing to read', run(c, 'rsPending()'), false);
asU(c, 'zain', 'Supply Chain Officer', 'Zain Ghaffar'); signOlder(c, 'zain'); sign(c, 'zain', '2026-12-15c');
eq('Zain (Supply Chain Officer), 15c signed: the new brief', run(c, 'rsPending()+"|"+RS_BRIEF'), 'true|2026-12-16f');
asU(c, 'saad', 'Supply Chain', 'Saad Jamal'); signOlder(c, 'saad'); sign(c, 'saad', '2026-12-15c');
eq('Saad (Supply Chain), 15c signed: nothing new to read', run(c, 'rsPending()'), false);
asU(c, 'majid', 'Production Manager', 'Abdul Majid'); signOlder(c, 'majid'); sign(c, 'majid', '2026-12-15c');
eq('the Production Manager: nothing new to read', run(c, 'rsPending()'), false);
asU(c, 'ali.raza', 'Production', 'Ali Raza'); signOlder(c, 'ali.raza');
eq('Ali Raza (Production), 15c not signed: 15c still comes first', run(c, 'rsPending()+"|"+RS_BRIEF'), 'true|2026-12-15c');
ok('the change log names the brief', /New read-and-sign brief for the Warehouse and the Supply Chain Officer/.test(html));
process.exitCode = report('Brief 2026-12-16f: the new Warehouse Morning view (D-423)') ? 1 : 0;

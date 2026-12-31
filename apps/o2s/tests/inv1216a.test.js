/* BUILD 2026-12-16a. Mark a DC invoiced, with the sales tax invoice number (D-415). Tahir, 16 Dec 2026: "trucks not invoiced
   from earlier days ... LETS BUILD IT"; his panel the same day: Finance roles and CFO tick; the sales tax invoice number is
   required; the same person undoes, with a reason; "FROM 1ST JAN 2027, APLIAVLE FROM TODAY BUT COUNTERD FROM 1ST JAN".
   Runs on a small state of its own (2 POs, 6 trucks) with the 29 Nov masters. Run: node inv1216a.test.js */
const H = require('./harness.js'); const fs = require('fs'); const vm = require('vm'); const path = require('path');
const { ok, eq, report, grab, html } = H;
const BLOCKS = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const SNAP = (() => { const j = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'data', 'snap-2026-11-29.json'), 'utf8')); return j.data || j; })();
const USERS = [{ username: 'ismaeel', name: 'Ismaeel', role: 'Finance Desk Officer' }, { username: 'basit', name: 'Basit', role: 'Finance' },
  { username: 'yawar', name: 'Yawar', role: 'CFO' }, { username: 'tahir', name: 'Tahir Abbas', role: 'COO' }, { username: 'ali', name: 'Muhammad Ali', role: 'KAM' },
  { username: 'saad', name: 'Saad Jamal', role: 'Supply Chain' }, { username: 'shoaib', name: 'Muhammad Shoaib', role: 'Warehouse' }];
const line = (id, brand) => ({ id, brand, ordered: 20000, produced: 20000, packed: 20000, dispatched: 0, delivered: 0, price: 100, committed: '2027-02-01' });
const ORDERS = [{ id: 'O1', po: 'P-100', client: 'RUDOLF PAKISTAN (PVT) LTD', received: '2026-12-01', paymentTerms: '30 days', lines: [line('L1', 'Max Zinc')] },
  { id: 'O2', po: 'P-200', client: 'RUDOLF PAKISTAN (PVT) LTD', received: '2026-12-01', paymentTerms: '30 days', lines: [line('L2', 'Max Zinc')] },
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
const page = c => run(c, 'var M=mvModel(); mvDayMaps(M); M.today=mvToday(); mvPageIsmaeel(M)');   /* as screenMorning builds it */

/* ===== who may mark ===== */
{ const c = app();
  [['ismaeel', true], ['basit', true], ['yawar', true], ['tahir', false], ['ali', false], ['saad', false], ['shoaib', false]].forEach(([u, want]) => { as(c, u); eq('may mark invoiced: ' + u + ' (' + USERS.find(x => x.username === u).role + ')', run(c, 'invMay()'), want); });
  run(c, 'state.role="Finance Desk Officer"; state.currentUser=null'); eq('...not without a signed-in person', run(c, 'invMay()'), false);
  eq('the 3 roles, fixed in the code', run(c, 'INV_TICK_ROLES.join()'), 'Finance,Finance Desk Officer,CFO');
  eq('counted from 1 Jan 2027', run(c, 'INV_COUNT_FROM'), '2027-01-01'); }

/* ===== the lines of a DC ===== */
{ const c = app(); const L = run(c, 'invLines("D1")');
  eq('a DC that carries 2 POs is 2 lines to mark', L.map(x => x.po).join(), 'P-100,P-200');
  ok('...each with its DC, SO, client, quantity and the day it left', L[0].dc === '6001' && L[0].so === 'SAL-ORD-6001' && L[0].kg === 1000 && L[0].left === true && L[0].out === '2027-01-05');
  eq('a truck still loading has not left', run(c, 'invLines("D5")[0].left'), false);
  eq('a free of charge order is known', run(c, 'invLines("D4")[0].foc'), true);
  eq('an unknown DC has no lines', run(c, 'invLines("NOPE").length'), 0);
  run(c, 'invOpen("NOPE")'); eq('...and does not open', last(c), 'This DC is no longer in O2S. Someone may have changed or removed it. Press Reload and look again.'); }

/* ===== marking ===== */
{ const c = app();
  run(c, 'invOpen("D1")'); const m = modal(c);
  ok('the sheet: the DC, the client, both POs, a box for each sales tax invoice number', /Invoiced: DC 6001/.test(m) && /Rudolf/i.test(m) && /PO P-100/.test(m) && /PO P-200/.test(m) && (m.match(/Sales tax invoice number <span/g) || []).length === 2);
  ok('...it opened', run(c, 'document.getElementById("modalBg")._cls.open') === 1);
  tick(c, 'D1', 0, '   '); eq('no number: refused', last(c), 'Type the sales tax invoice number.'); eq('...nothing written', T(c).length, 0);
  tick(c, 'D1', 0, '  3601 '); const t = T(c);
  eq('marked: 1 row', t.length, 1);
  ok('...the row: an id, the key, the DC, the PO, tick, the number (no spaces around it), who, role, when', /^INV/.test(t[0].id) && t[0].key === 'D1|P-100' && t[0].dc === '6001' && t[0].po === 'P-100' && t[0].kind === 'tick' && t[0].taxInv === '3601' && t[0].user === 'ismaeel' && t[0].by === 'Ismaeel' && t[0].role === 'Finance Desk Officer' && /^\d{4}-\d\d-\d\dT/.test(t[0].at));
  eq('...the action log says it', run(c, 'state.actionLog[0].what'), 'Marked invoiced: DC 6001, PO P-100, sales tax invoice 3601');
  eq('...saved', run(c, 'saves'), 1); eq('...told', last(c), 'Marked invoiced');
  eq('...the PO is marked, the other PO on the DC is not', [!!run(c, 'invNow("D1","P-100")'), !!run(c, 'invNow("D1","P-200")')].join(), 'true,false');
  ok('...the sheet now shows it marked, with no box for it', /Invoiced\.<\/b> Sales tax invoice <b>3601<\/b>, marked by Ismaeel/.test(modal(c)) && (modal(c).match(/Sales tax invoice number <span/g) || []).length === 1);
  tick(c, 'D1', 0, '3609'); eq('marking it again: refused', last(c), 'This PO is already marked invoiced.'); eq('...nothing written', T(c).length, 1);
  as(c, 'basit'); tick(c, 'D1', 1, '3602'); ok('Finance marks the second PO', T(c).length === 2 && T(c)[1].user === 'basit' && T(c)[1].role === 'Finance');
  as(c, 'yawar'); tick(c, 'D2', 0, '3603'); ok('the CFO marks', T(c).length === 3 && T(c)[2].role === 'CFO'); }
{ const c = app();
  ['tahir', 'ali', 'saad'].forEach(u => { as(c, u); tick(c, 'D2', 0, 'X-1'); eq(u + ' cannot mark', last(c), 'Only Finance, the Finance Desk Officer and the CFO mark a DC invoiced.'); });
  eq('...nothing written', T(c).length, 0);
  as(c, 'tahir'); run(c, 'invOpen("D2")'); ok('the COO sees the sheet read only: no box, no button', /You can see what is marked; you cannot change it\./.test(modal(c)) && !/<input/.test(modal(c)) && !/invTick/.test(modal(c)));
  as(c, 'ismaeel'); tick(c, 'D5', 0, 'X-2'); eq('a truck not yet out: refused', last(c), 'The truck has not left the gate yet.');
  run(c, 'invOpen("D5")'); ok('...the sheet says so, with no box', /The truck has not left the gate yet/.test(modal(c)) && !/<input/.test(modal(c)));
  tick(c, 'D4', 0, 'X-3'); eq('a free of charge order: refused', last(c), 'A free of charge order is not invoiced.');
  run(c, 'invOpen("D4")'); ok('...the sheet says so', /A free of charge order\. It is not invoiced\./.test(modal(c)));
  eq('...nothing written', T(c).length, 0); }

/* 31i (W6): the CFO undoes another person's mark, with a reason */
{ const c = app(); tick(c, 'D1', 0, '3601');
  as(c, 'yawar'); run(c, 'invOpen("D1")'); ok('the CFO gets the undo box on another person\u2019s mark', /To undo it, write why/.test(modal(c)) && /invUndo\(0\)/.test(modal(c)));
  undo(c, 'D1', 0, ''); eq('...still needs a reason', last(c), 'Write why it is undone.');
  undo(c, 'D1', 0, 'Ismaeel is away, wrong number'); const t = T(c); ok('...undone, with who, role and why', t.length === 2 && t[1].kind === 'untick' && t[1].user === 'yawar' && t[1].role === 'CFO' && t[1].taxInv === '3601');
  ok('...the sheet shows who undid it', /invoiced undone \(Ismaeel is away, wrong number\), by Yawar/.test(modal(c))); }

/* 31i review: the sheet shows one mark; another is standing now */
{ const c = app(); tick(c, 'D1', 0, '3601'); as(c, 'yawar'); run(c, 'invOpen("D1")');
  run(c, "state.invoiceTicks.push(Object.assign({},state.invoiceTicks[0],{id:'INVx',kind:'untick',at:'2099-01-01T00:00:00.000Z',reason:'wrong one'}), Object.assign({},state.invoiceTicks[0],{id:'INVy',taxInv:'3602',at:'2099-01-01T00:00:00.001Z'}))");
  run(c, "_invForm.why[0]='about the old number'; invUndo(0)"); eq('the newer mark is not undone', [run(c, 'invNow("D1","P-100").taxInv'), T(c).length].join(), '3602,3'); ok('...and it is said', /This mark changed while the sheet was open/.test(last(c))); }

/* ===== undo: the same person, with a reason ===== */
{ const c = app(); tick(c, 'D1', 0, '3601');
  as(c, 'basit'); run(c, 'invOpen("D1")'); ok('another person sees who can undo it, and no undo box', /Only Ismaeel or the CFO can undo it\./.test(modal(c)) && !/invUndo/.test(modal(c)));
  undo(c, 'D1', 0, 'wrong number typed'); eq('...and is refused', last(c), 'Only Ismaeel or the CFO can undo it.'); eq('...nothing written', T(c).length, 1);
  as(c, 'tahir'); undo(c, 'D1', 0, 'wrong number typed'); eq('the COO is refused too', last(c), 'Only Finance, the Finance Desk Officer and the CFO mark a DC invoiced.');
  as(c, 'ismaeel'); run(c, 'invOpen("D1")'); ok('the person who marked it sees the undo box', /To undo it, write why/.test(modal(c)) && /invUndo\(0\)/.test(modal(c)));
  undo(c, 'D1', 0, ''); eq('no reason: refused', last(c), 'Write why it is undone.');
  undo(c, 'D1', 0, ' abc '); eq('a reason under 5 characters: refused', last(c), 'Write why it is undone.'); eq('...nothing written', T(c).length, 1);
  undo(c, 'D1', 0, 'wrong number typed'); const t = T(c);
  ok('undone: a second row, untick, the number it undid and the reason; the first row is kept', t.length === 2 && t[0].kind === 'tick' && t[1].kind === 'untick' && t[1].taxInv === '3601' && t[1].reason === 'wrong number typed' && t[1].key === 'D1|P-100' && t[1].user === 'ismaeel');
  eq('...the PO is no longer marked', run(c, 'invNow("D1","P-100")'), null);
  eq('...the action log says it', run(c, 'state.actionLog[0].what'), 'Undid invoiced: DC 6001, PO P-100, sales tax invoice 3601. Reason: wrong number typed');
  ok('...the sheet keeps the history', /marked invoiced, sales tax invoice 3601, by Ismaeel/.test(modal(c)) && /invoiced undone \(wrong number typed\), by Ismaeel/.test(modal(c)));
  undo(c, 'D1', 0, 'again and again'); eq('undoing what is not marked: refused', last(c), 'This PO is not marked invoiced.');
  as(c, 'basit'); tick(c, 'D1', 0, '3611'); eq('marked again, by another person, with the right number', run(c, 'invNow("D1","P-100").taxInv'), '3611'); eq('...3 rows kept', T(c).length, 3); }

/* ===== the latest row decides; rows from 2 sides merge ===== */
{ const c = app();
  run(c, 'state.invoiceTicks=[{id:"INV2",key:"D2|P-100",kind:"untick",at:"2027-01-05T10:00:00.000Z",user:"ismaeel",taxInv:"A"},{id:"INV1",key:"D2|P-100",kind:"tick",at:"2027-01-05T09:00:00.000Z",user:"ismaeel",taxInv:"A"}]');
  eq('by time, not by place in the list: undone after the mark, so not marked', run(c, 'invNow("D2","P-100")'), null);
  run(c, 'state.invoiceTicks.push({id:"INV3",key:"D2|P-100",kind:"tick",at:"2027-01-05T10:00:00.000Z",user:"ismaeel",taxInv:"B"})');
  eq('...the same second: the later row in the list decides', run(c, 'invNow("D2","P-100").taxInv'), 'B');
  const m = run(c, 'merge3([], [{id:"INVa",key:"D1|P-100",kind:"tick"}], [{id:"INVb",key:"D1|P-200",kind:"tick"}])');
  eq('2 people mark on 2 devices at the same time: the merge keeps both rows', m.map(x => x.id).sort().join(), 'INVa,INVb');
  ok('every row has an id, so the merge matches by id', run(c, '_arrId([{id:"x"}])') === true);
  const m2 = run(c, 'merge3([{id:"t1"}], [{id:"t1"},{id:"t2"}], [{id:"t1"},{id:"t3"}])');
  eq('...with a shared base: both new rows and the old one are kept (3 rows)', m2.map(x => x.id).sort().join(), 't1,t2,t3'); }
{ const c = app(); as(c, 'ismaeel');
  run(c, 'state.invoiceTicks=[{id:"INVf",key:"D1|P-100",disp:"D1",dc:"6001",po:"P-100",kind:"tick",taxInv:"STI-F",user:"ismaeel",by:"Ismaeel",at:"2099-01-01T10:00:00.000Z"}]');
  undo(c, 'D1', 0, 'device clock was ahead');
  eq('a mark stamped ahead of this device\'s clock: the undo is stamped after it, so it takes effect', run(c, 'invNow("D1","P-100")'), null);
  eq('...stamped 1 ms after the mark', run(c, 'state.invoiceTicks[1].at'), '2099-01-01T10:00:00.001Z');
  as(c, 'basit'); tick(c, 'D1', 0, '3620'); eq('...and a new mark after that also takes effect', run(c, 'invNow("D1","P-100").taxInv'), '3620');
  eq('...stamped after the undo', run(c, 'state.invoiceTicks[2].at'), '2099-01-01T10:00:00.002Z'); }

/* ===== the Morning view, Finance Desk Officer page ===== */
{ const c = app('2027-01-06'); let h = page(c);
  ok('headline: 1 DC to invoice from the day before', /1 DC to invoice from/.test(h));
  ok('To invoice has an Invoiced column, with Mark invoiced on both lines of DC 6001', /<th>Invoiced<\/th><\/tr><\/thead>/.test(h) && (h.split('To invoice')[0] !== h) && (h.match(/invOpen\('D1'\);return false">Mark invoiced/g) || []).length === 2);
  ok('...the total row spans the new column', /<td class="mv-num"><b>[\d,]+<\/b><\/td><td><\/td><\/tr><\/tbody>/.test(h));
  ok('Do today: invoice the DC, and mark it there', /Invoice 1 DC released on 5 Jan/.test(h) && /Mark each one invoiced there with its sales tax invoice number\./.test(h) && !/does not record which invoices/.test(h));
  ok('earlier days: 2 DCs not marked invoiced, oldest first (6006 on 2 Jan, then 6002 on 3 Jan)', /2 DCs from earlier days not marked invoiced/.test(h) && h.indexOf('>6006<') > -1 && h.indexOf('>6006<') < h.indexOf('>6002<'));
  ok('...not the DC from 10 Dec 2026 (before 1 Jan 2027), not the free of charge DC, not the truck still loading', !/>6003</.test(h) && !/>6004</.test(h) && !/>6005</.test(h));
  ok('...the part title says it', /To invoice: DCs released on 5 Jan, and earlier DCs not marked invoiced/.test(h));
  tick(c, 'D1', 0, '3601'); h = page(c);
  ok('1 of 2 lines marked: its number shows, the other line still to mark; the DC still to invoice', /<b>3601<\/b> <a href="#" onclick="invOpen\('D1'\);return false">Open the invoice<\/a>/.test(h) && (h.match(/invOpen\('D1'\);return false">Mark invoiced/g) || []).length === 1 && /1 DC to invoice from/.test(h));
  tick(c, 'D1', 1, '3602'); h = page(c);
  ok('both marked: the headline says every DC is marked, and Do today no longer asks', /Every DC from .* is marked invoiced/.test(h) && !/Invoice 1 DC released/.test(h));
  tick(c, 'D6', 0, '3603'); h = page(c);
  ok('an earlier DC marked: it leaves the list, 1 left', /1 DC from earlier days not marked invoiced/.test(h) && !/>6006</.test(h) && />6002</.test(h));
  tick(c, 'D2', 0, '3604'); h = page(c);
  ok('all marked: no earlier list, the line says none is waiting', !/from earlier days not marked invoiced/.test(h) && /No DC from earlier days is waiting to be marked invoiced \(counted from 1 Jan 2027\)\./.test(h));
  ok('what this page cannot show: payments only', /Payments received are not recorded in O2S/.test(h) && !/Invoices sent/.test(h)); }
{ const c = app('2026-12-17'); run(c, 'state.shipments.push(' + JSON.stringify(sh('S9', 'D9', '6009', 'P-100', 'L1', 300, '2026-12-16')) + ')');
  const h = page(c);
  ok('before 1 Jan 2027: no earlier list, even with a DC from 10 Dec not marked; the line says when it starts', !/from earlier days not marked invoiced/.test(h) && /From 1 Jan 2027 this list also shows DCs from earlier days that are not marked invoiced\./.test(h) && /1 DC to invoice from/.test(h));
  tick(c, 'D9', 0, '3650'); eq('...the mark works from today', run(c, 'invNow("D9","P-100").taxInv'), '3650'); }
{ const c = app('2027-01-06'); run(c, 'state.shipments.push(' + JSON.stringify(sh('S8', 'D8', '6001', 'P-300', 'L1', 100, '2027-01-05')) + '); state.shipments[state.shipments.length-1].po="P-100"');
  const h = page(c); ok('2 trucks given the same DC number (6001) stay 2 lines, each opening its own truck', (h.match(/invOpen\('D1'\);return false">Mark invoiced/g) || []).length === 2 && (h.match(/invOpen\('D8'\);return false">Mark invoiced/g) || []).length === 1); }
{ const c = app('2027-01-06'); run(c, 'state.shipments=state.shipments.filter(function(s){ return s.dispId!=="D1"; })');
  const h = page(c); ok('no truck yesterday: nothing to invoice from yesterday, the earlier list still shows', /Nothing to invoice from/.test(h) && /2 DCs from earlier days not marked invoiced/.test(h)); }
{ const c = app(); eq('a DC id with a quote cannot break the link', run(c, 'invCell("D\'7",null)'), '<a href="#" onclick="invOpen(\'D\\\'7\');return false">Mark invoiced</a>');
  ok('a typed number is shown as text', /<b>&lt;b&gt;<\/b>/.test(run(c, 'invCell("D1",{taxInv:"<b>"})'))); }

/* ===== Reports > Documents ===== */
{ const c = app();
  eq('the 3 roles see Mark invoiced on a DC whose truck has left', run(c, 'invDocBtn({dispId:"D1"})'), ' <button class="sm ghost" onclick="invOpen(\'D1\')">Mark invoiced</button>');
  tick(c, 'D1', 0, '3601'); ok('...1 of its 2 POs marked: Invoiced in part', /Invoiced in part</.test(run(c, 'invDocBtn({dispId:"D1"})')));
  tick(c, 'D1', 1, '3602'); ok('...both: Invoiced', />Invoiced</.test(run(c, 'invDocBtn({dispId:"D1"})')));
  eq('...no button on a truck not yet out', run(c, 'invDocBtn({dispId:"D5"})'), '');
  eq('...no button on a free of charge DC', run(c, 'invDocBtn({dispId:"D4"})'), '');
  as(c, 'ali'); eq('a KAM sees no button', run(c, 'invDocBtn({dispId:"D1"})'), '');
  as(c, 'tahir'); eq('the COO sees no button', run(c, 'invDocBtn({dispId:"D1"})'), '');
  ok('the Documents row draws it', /\+\(typeof invDocBtn==='function'\?invDocBtn\(g\):''\)\+'<\/td>'/.test(grab('rpDocs'))); }

/* ===== the Morning view module still writes nothing: the sheet lives outside it ===== */
{ const body = html.split('\n').filter(l => !l.startsWith('/*SYSDOC_DATA_START*/')).join('\n');
  const mod = body.slice(body.indexOf('/* ===================== MORNING VIEW'), body.indexOf('/* ===================== PLANT - the 3 lights'));
  ok('the invoiced sheet and its writes are outside the Morning view module; the page only calls invCell and invEarlier', !/function inv(Tick|Undo|Open|Render)\(/.test(mod) && /invCell\(x\.disp,x\.inv\)/.test(mod) && /invEarlier\(M\)/.test(mod)); }

/* ===== the Guide, the gaps, the build ===== */
ok('the Guide rule, numbered R-065', /<h3>Marking a DC invoiced<\/h3><p><b>Finance<\/b>, the <b>Finance Desk Officer<\/b> and the <b>CFO<\/b> mark each PO on a DC as invoiced/.test(html) && /'Marking a DC invoiced':'R-065'/.test(html));
ok('...it says the number is required, the same person undoes with a reason, and the 1 Jan 2027 count', /The <b>sales tax invoice number<\/b> is required\./.test(html) && /The person who marked a PO invoiced, or the CFO, can undo it, and only with a written reason\./.test(html) && /on or after 1 Jan 2027\./.test(html));
ok('My job tells the 3 roles what is new', /if\(INV_TICK_ROLES\.indexOf\(role\)>-1\) h\+='<div class="note" style="margin-top:10px"><b>New on 16 Dec \(2026-12-16a\)\.<\/b> Mark each PO on a released DC as invoiced/.test(html));
ok('what the COO and CFO pages cannot show: payments received, not invoices', /tahir:\['Payments received are not recorded in O2S, so receivables are not here'/.test(grab('mvKnownGaps')) && /yawar:\['Payments received are not recorded in O2S, so receivables are not here'/.test(grab('mvKnownGaps')));
ok('the build is 2026-12-16a or later, with its change log entry', /var BUILD_ID='(2026-12-(16[a-z]|1[7-9][a-z]|[23]\d[a-z])|20(2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])';/.test(html) && /ver:'2026-12-16a', date:'2026-12-16', title:"Mark a DC invoiced, with the sales tax invoice number"/.test(html));

process.exitCode = report('Mark a DC invoiced (2026-12-16a, D-415)') ? 1 : 0;

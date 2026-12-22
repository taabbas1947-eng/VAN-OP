/* BUILD 2026-12-22i (D-447). The audit of 21 Dec: Saad asked to close RUD2682401 Tervalis short 6 times from 30 Oct; each new
   request came back carrying Fahim's refusal of 26 Sept, so it never reached Fahim and Saad was not told.
   Cause: merge3 could not see that another person had REMOVED a text or number field ('bv!==lv' is false for 2 equal texts),
   so every other open tab put it back. Fix: (1) merge3 asks a plain value's containing records instead; (2) a refusal or
   reopen dated before the request it sits on no longer hides the request; approving clears it (null, not deleted).
   Fails on the build before 22i. Run: node apps/o2s/tests/merge1222i.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, eq, report, grab, html } = H;
const g = n => { try { return grab(n); } catch (e) { return ''; } };
const C = o => JSON.parse(JSON.stringify(o));
try {
const m = { console, JSON }; vm.createContext(m);
vm.runInContext(['_arrId', '_eq', '_rowLog', '_mergeRows', 'merge3'].map(g).join('\n'), m);
const M = (b, l, s) => { m.b = b; m.l = l; m.s = s; return JSON.stringify(vm.runInContext('merge3(b,l,s)', m)); };
const J = o => JSON.stringify(o);

/* 1. the bare rule */
eq('another person removed a text field, this tab left it: it stays removed', M({ x: 'a' }, { x: 'a' }, {}), J({}));
eq('...a number too', M({ n: 5 }, { n: 5 }, {}), J({}));
eq('...true/false too', M({ f: true }, { f: true }, {}), J({}));
eq('...an object, as before', M({ x: { v: 1 } }, { x: { v: 1 } }, {}), J({}));
eq('this tab removed it: removed, as before', M({ x: 'a' }, {}, { x: 'a' }), J({}));
eq('this tab changed it while the other removed it: this tab\'s change is kept', M({ x: 'a' }, { x: 'b' }, {}), J({ x: 'b' }));
{ const L = { x: 'a', k: { y: 'z' } };
  eq('no baseline (base IS this tab\'s copy): a field the server lacks is kept, as before (not received yet)', (m.L = L, JSON.stringify(vm.runInContext('merge3(L,L,{k:{}})', m))), J({ x: 'a', k: { y: 'z' } })); }

/* 2. the Tervalis record, nested as in the live data */
const refused = { orders: [{ id: 'O1', po: 'RUD2682401', lines: [{ id: 'L1', brand: 'Tervalis', shortClose: { requestedBy: 'Saad Jamal', requestedAt: '2026-09-25T10:00:00.000Z', reasonCode: 'customer_cancelled',
  refusedBy: 'Fahim Asghar', refusedAt: '2026-09-26T12:53:16.031Z', refusedWhy: 'order is active', refusalSeenAt: '2026-10-16T17:28:12.101Z', refusalSeenBy: 'Saad Jamal' } }] }] };
const asked = C(refused); asked.orders[0].lines[0].shortCloseHistory = [C(refused.orders[0].lines[0].shortClose)];
asked.orders[0].lines[0].shortClose = { requestedBy: 'Saad Jamal', requestedAt: '2026-12-11T07:15:22.648Z', reasonCode: 'customer_cancelled', reason: '80MT PO START' };
const other = JSON.parse(M(C(refused), C(refused), C(asked))).orders[0].lines[0].shortClose;
ok('Fahim\'s tab pulls Saad\'s new request: no refusal comes back onto it', !('refusedAt' in other) && !('refusalSeenAt' in other) && other.requestedAt === '2026-12-11T07:15:22.648Z');
{ const ctx = { console, JSON }; vm.createContext(ctx);
  vm.runInContext(['_arrId', '_eq', '_rowLog', '_mergeRows', 'merge3', 'dataOnly', 'mergeSrvCopy'].map(g).join('\n'), ctx);
  ok('mergeSrvCopy with no baseline gives merge3 the same copy as base and local', /const base=_baseSnapshot\|\|loc;/.test(g('mergeSrvCopy')) && /merge3\(base, loc, j\.data\)/.test(g('mergeSrvCopy'))); }

/* 3. a copy that already holds the bad record (the live data of 21 Dec) */
const sb = { console, toasts: [], saved: 0,
  state: { role: 'Plant Manager', currentUser: { name: 'Fahim Asghar', username: 'fahim' }, audit: [], nlCases: [], packingLog: [],
    orders: [{ id: 'O1', po: 'RUD2682401', client: 'Rudolf', lines: [{ id: 'L1', brand: 'Tervalis', ordered: 50000, packed: 20000, dispatched: 20000, delivered: 20000 }] }] },
  toast: x => sb.toasts.push(x), save: () => sb.saved++, render() {}, closeModal() {}, logAction() {}, evToday: () => '2026-12-22', fmt: n => String(n), unitOf: () => 'Kg',
  qsEsc: x => String(x == null ? '' : x), _pe: x => String(x == null ? '' : x), shortClient: x => x, may: () => true, denyRight: () => 'no', nlJ: x => x,
  scPackedConflictMsg: () => null, scArchive() {}, lotBrandNo: p => p.id, cmpTruckLeft: () => false };
vm.createContext(sb);
vm.runInContext(['lineShortClosed', 'lineShortRequested', 'lineShortRefused', 'lineRefusalOpen', 'shortCloseGap', 'scOrderOf', 'scHeldKg', 'partBag', 'partBagCompletes', 'partBagAt', 'partBagNote', 'scStillToShip', 'scAtVanFree', 'scLotAnswered', 'scShipsOk', 'scGotKg', 'scGapOf', 'scStockGate', 'scStockRec', 'scStockBlock', 'scFreeze', 'scWho', '_scLine', 'scReason',
  'approveShortClose', 'rejectShortClose', 'lotsFor', 'nlCases', 'nlOpenOnLine', 'nlLotHold', 'nlAtVan', 'localDateOf', 'cmpAddDays', 'tinyRefusal', 'scLeft', 'scReopenNote'].map(g).join('\n') +
  "\nvar PART_BAG_MAX=100, SC_SHIPS_DAYS=30, _nlHM=null, NL_CODES={raise:'case.notlift_raise'}; var SHORTCLOSE_REASONS=[{code:'customer_cancelled',label:'Customer cancelled the balance',ours:false}];" +
  "\nfunction nlOpen(c){ return !!c.open; } function nlHoldMap(){ return {}; } function nlLotCase(){ return null; } function lineCleared(){ return 0; }", sb);
const L = () => sb.state.orders[0].lines[0];
L().shortClose = { requestedBy: 'Saad Jamal', requestedAt: '2026-12-11T07:15:22.648Z', reasonCode: 'customer_cancelled', reason: '80MT PO START', orderedAtClose: 50000, deliveredAtClose: 19985, packedAtClose: 20000, requestedUser: 'saad', requestedRole: 'Supply Chain',
  refusedBy: 'Fahim Asghar', refusedByUser: 'fahim', refusedAt: '2026-09-26T12:53:16.031Z', refusedWhy: 'order is active', refusalSeenAt: '2026-10-16T17:28:12.101Z', refusalSeenBy: 'Saad Jamal' };
ok('the live Tervalis record: the request of 11 Dec waits for the Plant Manager', sb.lineShortRequested(L()));
ok('...it is not read as refused', !sb.lineShortRefused(L()) && !sb.lineRefusalOpen(L()));
ok('...nor as closed', !sb.lineShortClosed(L()));
sb.approveShortClose('O1', 'L1');
ok('approving it is possible (no "Nothing is waiting")', !sb.toasts.some(t => /Nothing is waiting/.test(t)) && sb.lineShortClosed(L()));
ok('...and clears the old refusal to null (not deleted: a deletion is what the old merge undid)', L().shortClose.refusedAt === null && L().shortClose.refusedBy === null && L().shortClose.refusalSeenAt === null && 'refusedAt' in L().shortClose);
/* a real refusal still counts */
L().shortClose = { requestedBy: 'Saad Jamal', requestedAt: '2026-12-11T07:15:22.648Z', reasonCode: 'customer_cancelled', refusedBy: 'Fahim Asghar', refusedAt: '2026-12-12T08:00:00.000Z', refusedWhy: 'not yet' };
ok('a refusal dated after the request is a refusal', sb.lineShortRefused(L()) && !sb.lineShortRequested(L()) && sb.lineRefusalOpen(L()));
/* an old reopen put back onto a new request */
L().shortClose = { requestedBy: 'Saad Jamal', requestedAt: '2026-12-11T07:15:22.648Z', reasonCode: 'customer_cancelled', approvedAt: null, reopenedAt: '2026-11-01T08:00:00.000Z', reopenedBy: 'Tahir Abbas' };
ok('a reopen dated before the request does not hide the request', sb.lineShortRequested(L()));
L().shortClose = { requestedAt: '2026-10-01T08:00:00.000Z', approvedAt: '2026-10-02T08:00:00.000Z', reopenedAt: '2026-11-01T08:00:00.000Z' };
ok('a real reopen of an approved close still reopens it', !sb.lineShortClosed(L()) && !sb.lineShortRequested(L()));
/* review of 22i: an old approval and reopen put back onto a new request; device clocks a few minutes apart */
L().shortClose = { requestedBy: 'Saad Jamal', requestedAt: '2026-12-01T08:00:00.000Z', approvedAt: '2026-10-02T08:00:00.000Z', approvedBy: 'Fahim Asghar', reopenedAt: '2026-11-01T08:00:00.000Z' };
ok('review: an old approval and reopen on a new request: the request waits, the line is not closed short', sb.lineShortRequested(L()) && !sb.lineShortClosed(L()));
L().shortClose = { requestedBy: 'Saad Jamal', requestedAt: '2026-12-11T07:15:22.648Z', refusedBy: 'Fahim Asghar', refusedAt: '2026-12-11T07:13:00.000Z', refusedWhy: 'no' };
ok('review: a refusal stamped 2 minutes before the request (the refuser\'s clock is behind) is still a refusal', sb.lineShortRefused(L()) && !sb.lineShortRequested(L()));
L().shortClose = { requestedAt: '2026-12-11T07:15:22.648Z', approvedAt: '2026-12-11T07:14:00.000Z' };
ok('review: an approval stamped a minute before the request still closes the line', sb.lineShortClosed(L()));
/* rejectShortClose: a refusal of a request carrying an old 'read' mark reaches the asker */
L().shortClose = { requestedBy: 'Saad Jamal', requestedAt: '2026-12-11T07:15:22.648Z', reasonCode: 'customer_cancelled', refusedAt: '2026-09-26T12:53:16.031Z', refusalSeenAt: '2026-10-16T17:28:12.101Z', refusalSeenBy: 'Saad Jamal' };
sb.rejectShortClose('O1', 'L1', 'order is active');
ok('refusing it now: the asker sees the refusal on Today (the old read mark is cleared)', sb.lineRefusalOpen(L()) && L().shortClose.refusedAt > '2026-12');
/* the move check names a waiting request carrying an old refusal */
L().shortClose = { requestedBy: 'Saad Jamal', requestedAt: '2026-12-11T07:15:22.648Z', refusedAt: '2026-09-26T12:53:16.031Z' };
ok('moving stock from that line still warns it has a close request open (pmvWhyNot asks lineShortRequested)', /lineShortRequested\(lA\)\|\|lineShortClosed\(lA\)/.test(g('pmvWhyNot')) && /lineShortRequested\(lB\)\|\|lineShortClosed\(lB\)/.test(g('pmvWhyNot')));

/* 4. Guide, changelog, stamps */
ok('BUILD_ID is 2026-12-22i or later', (html.match(/var BUILD_ID='([^']+)'/) || [])[1] >= '2026-12-22i');
ok('the changelog says the request is no longer lost, naming Tervalis', /ver:'2026-12-22i'[\s\S]{0,900}Tervalis/.test(html));
ok('the Guide tells the Plant Manager, Supply Chain and the COO', /New on 22 Dec \(2026-12-22i\)\.<\/b> A <b>close-short request<\/b> is no longer lost/.test(html));
} catch (e) { ok('test ran: ' + e.message, false); }
report('Close-short request not lost to an old refusal (2026-12-22i)');

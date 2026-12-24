/* 17 Dec 2026 (2026-12-17n), A14 of the O2S Pending List. Tahir 17 Dec: "if one is closing short and packed product is still in
   stock for the said order/po, it should either not close until it is delivered or if client is not lifting the packed, it should
   have a clear reversal process and taking the batch back to available to pack and might have to undo the QA inspections as well";
   he chose option B (close now, the stock follows) and the list of the 11 old lines for Supply Chain.
   Run: node closestock1217n.test.js */
const H = require('./harness.js');
const vm = require('vm');
const { ok, eq, report, grab, html } = H;
try {
const sb = { console, toasts: [], saved: 0, logs: [],
  state: { role: 'Supply Chain', currentUser: { name: 'Asif', username: 'asif' }, audit: [], nlCases: [],
    orders: [{ id: 'O1', po: 'P1', client: 'Maxim', lines: [{ id: 'L1', brand: 'NPK', ordered: 10000, packed: 8000, dispatched: 5000, delivered: 5000 }] }],
    packingLog: [{ id: 'PK1', po: 'P1', lid: 'L1', brand: 'NPK', kg: 5000, shipKg: 5000, insKg: 5000, date: '2026-11-01' },
                 { id: 'PK2', po: 'P1', lid: 'L1', brand: 'NPK', kg: 3000, shipKg: 0, insKg: 3000, date: '2026-11-02' }] },
  toast: m => sb.toasts.push(m), save: () => sb.saved++, render: () => {}, closeModal: () => {}, logAction: m => sb.logs.push(m),
  evToday: () => '2026-12-17', fmt: n => String(Math.round(+n * 100) / 100), unitOf: () => 'Kg', qsEsc: x => String(x == null ? '' : x), _pe: x => String(x == null ? '' : x),
  shortClient: x => x, may: () => true, denyRight: () => 'no right', nlJ: x => x, $: () => ({ innerHTML: '', classList: { add() {}, remove() {} } }),
  scPackedConflictMsg: () => null, scArchive: () => {}, lotBrandNo: p => p.id, cmpTruckLeft: () => false };
vm.createContext(sb);
const names = ['lineShortClosed', 'lineShortRequested', 'shortCloseGap', 'scOrderOf', 'scHeldKg', 'partBag', 'partBagCompletes', 'partBagAt', 'partBagNote', 'scStillToShip', 'scAtVanFree', 'scLotAnswered', 'scNewCounts', 'scShipsOk', 'scGotKg', 'scGapOf', 'scStockGate', 'scStockRec', 'scStockBlock', 'scFreeze', 'scWho', '_scLine', 'scReason',
  'requestShortClose', 'approveShortClose', 'scStockAsks', 'scGoneOpen', 'scGoneLast', 'scRouteDays', 'scStockMay', 'hardRole', 'calDays', 'scStockItems', 'poNextNote', 'poNextList', 'poNextOpen', 'poNextRows', 'poNextCalc', 'poNextRest', 'poNextLeft', 'tsPoMine', 'tsPoSteps', 'pmvOpenOn', 'scStockShips', 'lotsFor', 'nlCases', 'nlOpenOnLine', 'nlLotHold', 'nlAtVan', 'localDateOf', 'cmpAddDays', 'lineBucket', 'tinyRefusal', 'scLeft', 'cpOpenLines', 'scReopenNote'];
vm.runInContext(names.map(grab).join('\n') + "\nvar SC_ROUTE_SINCE='2026-12-22', SC_ROUTE_WH=3, SC_ROUTE_COO=7, PART_BAG_MAX=100, SC_SHIPS_DAYS=30, _nlHM=null, NL_CODES={raise:'case.notlift_raise'}; var SHORTCLOSE_REASONS=[{code:'customer_cancelled',label:'Customer cancelled the balance',ours:false}];" +
  "\nfunction nlOpen(c){ return !!c.open; } function nlHoldMap(){ var m={}; nlCases().forEach(function(c){ if(c.open&&c.mode!=='keep') (c.lots||[]).forEach(function(x){ m[x.lotId]=c; }); }); return m; } function nlLotCase(p){ return nlCases().filter(function(c){ return (c.lots||[]).some(function(x){ return x.lotId===p.id; }); })[0]||null; } function lineCleared(){ return 0; }", sb);
const O = () => sb.state.orders[0], L = () => O().lines[0];
/* the figure (Tahir's example in the Pending List) */
eq('ordered 10,000, packed 8,000, delivered 5,000: 3,000 still to ship', sb.scStillToShip(O(), L()), 3000);
eq('...and 3,000 at VAN, not on a truck', sb.scAtVanFree(O(), L()), 3000);
/* the ask */
sb.requestShortClose('O1', 'L1', 'customer_cancelled', '', false);
ok('asked with stock at VAN and no answer: refused, nothing written', /3000 Kg packed is still at VAN/.test(sb.toasts.pop()) && !L().shortClose);
sb.requestShortClose('O1', 'L1', 'customer_cancelled', '', true);
ok('asked with "it will ship": the request carries who said so and the Kg', L().shortClose && L().shortClose.stock && L().shortClose.stock.choice === 'ships' && L().shortClose.stock.kg === 3000 && L().shortClose.stock.by === 'Asif');
/* approved by someone else, after a truck delivered 1,000 */
L().delivered = 6000; L().dispatched = 6000; sb.state.packingLog[1].shipKg = 1000;
sb.state.currentUser = { name: 'Fahim', username: 'fahim' }; sb.state.role = 'Plant Manager';
sb.approveShortClose('O1', 'L1');
ok('approved', sb.lineShortClosed(L()));
eq('the figures are those of the approval, not the ask', L().shortClose.deliveredAtClose, 6000);
eq('...the ask is kept', L().shortClose.asked.deliveredAtClose, 5000);
eq('closed short = ordered - delivered - still to ship = 10,000 - 6,000 - 2,000', sb.shortCloseGap(L()), 2000);
eq('the line stays on Shipments while packed stock is to ship', sb.lineBucket(O(), L()), 'Shipment');
eq('decided "it will ship" within 30 days: not on Supply Chain\'s Today', sb.scStockItems().length, 0);
/* 31 days later and still here: back to Supply Chain */
L().shortClose.stock.at = '2026-11-10T09:00:00Z';
eq('after 30 days it comes back to Supply Chain', sb.scStockItems().length, 1);
ok('...saying what is at VAN', /2000 Kg packed is still at VAN/.test(sb.scStockItems()[0].what));
sb.scStockShips('O1', 'L1');
ok('"It will ship" again: recorded, off the list', L().shortClose.stock.at > '2026-12' && sb.scStockItems().length === 0);
/* review of 17n: a case kept for the customer is an answer, not free stock; and more stock than was said will ship is asked again */
sb.state.nlCases.push({ id: 'NLK', po: 'P1', lid: 'L1', open: true, mode: 'keep', lots: [{ lotId: 'PK2' }] });
eq('stock in a case kept for the customer needs no other answer', sb.scAtVanFree(O(), L()), 0);
eq('...and still counts as to ship (it may still go)', sb.scStillToShip(O(), L()), 2000);
sb.state.nlCases.pop();
L().shortClose.stock.kg = 500; eq('more at VAN than was said will ship: asked again', sb.scStockItems().length, 1);
L().shortClose.stock.kg = 2000;
/* the customer will not lift: the Not lifted case holds the lot; that Kg is short now */
sb.state.nlCases.push({ id: 'NL1', po: 'P1', lid: 'L1', open: true, lots: [{ lotId: 'PK2' }] });
eq('held by the Not lifted case: not still to ship', sb.scStillToShip(O(), L()), 0);
eq('...and counted as closed short', sb.shortCloseGap(L()), 4000);
eq('...and the line leaves Shipments', sb.lineBucket(O(), L()), 'Closed short');
eq('...and is not on Supply Chain\'s list', sb.scStockItems().length, 0);
/* an old close with no answer is listed */
const o2 = { id: 'O2', po: 'P2', client: 'COBO', lines: [{ id: 'L2', brand: 'Vibrant', ordered: 800, packed: 800, dispatched: 400, delivered: 400, shortClose: { approvedAt: '2026-09-26T10:00:00Z', orderedAtClose: 800, deliveredAtClose: 400 } }] };
sb.state.orders.push(o2); sb.state.packingLog.push({ id: 'PK3', po: 'P2', lid: 'L2', brand: 'Vibrant', kg: 800, shipKg: 400, insKg: 800 });
eq('an old close with 400 at VAN and no answer is on the list', sb.scStockItems().map(x => x.scs).join(), 'O2|L2');
eq('...its figure no longer counts the 400 still to ship', sb.shortCloseGap(o2.lines[0]), 0);
/* the small remainder route refuses with stock at VAN */
o2.lines[0].shortClose = null; ok('a small remainder close is refused while packed stock is at VAN', /packed is still at VAN on this line/.test(sb.tinyRefusal(o2, o2.lines[0]) || ''));
/* a reopened close keeps the figure of its approval */
eq('a reopened close reads its frozen figure', sb.scGapOf(null, { ordered: 100, delivered: 90, packed: 100 }, { reopenedAt: 'x', orderedAtClose: 100, deliveredAtClose: 50, stillAtClose: 30 }), 20);
/* source */
ok('the PO sheet asks the same question and refuses without it', /scStockGate\(o,l,!!f\.ships\)/.test(grab('submitClosePO')) && /scStockBlock\(o,picked/.test(grab('renderClosePO')));
ok('the approval refuses an ask that left stock at VAN unanswered', /request does not say what happens to it/.test(grab('approveShortClose')));
ok('the close register reads the same figure', /var gap=scGapOf\(o,l,sc\);/.test(html));
ok('the Guide says what happens to packed stock at a close', /packed stock still at VAN either ships to the customer or goes through the Not lifted case/.test(html));
ok('the Morning view reads the same figure', /closedShort:closed\?scGapOf\(o,l,l\.shortClose\):0/.test(grab('mvLines')));
ok('the job card is named', /'Closed short, packed stock here':\{title:'Closed short, packed stock still at VAN',verb:'Decide'\}/.test(html));
} catch (e) { ok('the checks ran to the end (stopped: ' + e.message + ')', false); }
process.exitCode = report('Closing short with packed stock still at VAN (2026-12-17n, A14)') ? 1 : 0;

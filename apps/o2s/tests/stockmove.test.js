/* 7 Oct 2026 (07c) — MOVE PACKED STOCK TO ANOTHER PO.
   Maxim 22868 (Sindh) has Enroot packed and cleared; 22867 (Punjab) needs it.
   Tahir: same customer, product and price, same price on the bag; Supply Chain
   asks, the Plant Manager approves, the QA result moves with the lot, all logged.
   Run: node stockmove.test.js */
const H = require('./harness.js');
const vm = require('vm');
const { ok, eq, report, grab, grabTopVar } = H;
const mk = () => ({
  seq: 5000, poMoves: [], actionLog: [], inspections: [],
  orders: [
    { id: 'O7', po: '22867', client: 'MAXIM AGRI (PVT) LTD', acknowledged: true, lines: [{ id: 'a', brand: 'Enroot', ordered: 35000, produced: 4165, packed: 4165, dispatched: 0, delivered: 0, invoicePrice: 248, pack: 10 }] },
    { id: 'O8', po: '22868', client: 'MAXIM AGRI (PVT) LTD', acknowledged: true, lines: [{ id: 'b', brand: 'Enroot', ordered: 35000, produced: 19950, packed: 19950, dispatched: 9240, delivered: 9240, invoicePrice: 248, pack: 10 }] },
    { id: 'O9', po: '30001', client: 'OTHER CO', acknowledged: true, lines: [{ id: 'c', brand: 'Enroot', ordered: 1000, produced: 0, packed: 0, invoicePrice: 248, pack: 10 }] },
    { id: 'OX', po: '22999', client: 'MAXIM AGRI (PVT) LTD', acknowledged: true, lines: [{ id: 'x', brand: 'Enroot', ordered: 1000, produced: 0, packed: 0, invoicePrice: 260, pack: 10 }] }],
  packingLog: [
    { id: 'P1', po: '22868', lid: 'b', brand: 'Enroot', kg: 9240, insKg: 9240, shipKg: 9240, brandBatchNo: 'MAXNP26007', date: '2026-09-21', mfgDate: '2026-09', expDate: '2028-09' },
    { id: 'P2', po: '22868', lid: 'b', brand: 'Enroot', kg: 3640, insKg: 3640, shipKg: 0, brandBatchNo: 'MAXNP26008', date: '2026-09-22', mfgDate: '2026-09', expDate: '2028-09', shift: 'Night', incharge: 'Adnan Rasheed', packs: 145.6, packSize: 25 },
    { id: 'P3', po: '22868', lid: 'b', brand: 'Enroot', kg: 7070, insKg: 0, shipKg: 0, brandBatchNo: 'MAXNP26008', date: '2026-09-26', shift: 'Morning', incharge: 'Faisal Nadeem', packs: 282.8, packSize: 25, bigRun: { kg: 12000, limit: 10000, ack: false } },
    { id: 'P4', po: '22867', lid: 'a', brand: 'Enroot', kg: 4165, insKg: 4165, shipKg: 0, brandBatchNo: 'MAXNP26008', date: '2026-10-02' }] });
const sb = { console, setTimeout: () => 0, clearTimeout() {}, seedPackForBrand: () => 0, toasts: [], saved: 0, role: 'Supply Chain', user: { name: 'Saad Jamal', username: 'saad' } };
Object.assign(sb, { toast: m => sb.toasts.push(m), save: () => sb.saved++, render: () => {}, closeModal: () => {}, logAction: w => sb.state.actionLog.unshift({ what: w }),
  unitOf: () => 'Kg', fmt: n => Number(Math.round(n)).toLocaleString('en-US'), qsEsc: x => String(x), _tx: x => String(x || ''), denyRight: (c) => 'no right ' + c,
  $: () => ({ classList: { add() {} }, set innerHTML(v) { sb.html = v; } }), TODAY: new Date('2026-10-07T06:00:00Z'),
  lineNetPrice: (o, l) => +l.invoicePrice || 0, printPolicyOL: () => ({ mode: 'noprint', price: null }) });
vm.createContext(sb);
vm.runInContext(['nid', 'evToday', 'lotBaseNo', 'lotBrandNo', 'lotsFor', 'lotAvail', 'lotClearedKg', 'linePassedInsp', 'lineFacts', 'saleLeft',
  'pmvWho', 'pmvSame', 'pmvLine', 'pmvLotFree', 'pmvLotCleared', 'pmvOpenOn', 'pmvRoom', 'pmvWhyNot', 'pmvPriceDiff', 'pmvPriceKey', 'pmvPriceNote', 'pmvFinanceNotice', 'pmvFinanceTodo', 'dcfFinanceTodo', 'scGoneOpen', 'soPoName', 'lineShortClosed', 'lineShortRequested', 'mayMoney', 'pmvTargets', 'pmvCanStart', 'moveStockButtonHTML',
  'wbTol', 'wbNo', 'wbLast', 'wbShow', 'tinyDay', 'wbOdd', 'wbNear', 'wbSize', 'wbParts', 'wbSay', 'wbNote', 'pmvWbCheck', 'pmvWbRows', 'pmvWbHTML', 'pmvWbLive', 'partBagCompletes', 'packFmt', 'exactKg', 'nlJ', 'lotById', 'openMoveStock', 'renderMoveStock', 'submitMoveStock', 'pmvById', 'pmvProblems', 'openMoveApprove', 'renderMoveApprove', 'srvNoCheck', 'srvSheet', 'approveMove', 'pmvApply', 'refuseMove', 'cancelMove', 'noteMoveRefusal', 'pmvActionItems', 'lotMoveLock', 'lotFamily', 'qcFull', 'srvUpToDate', 'pmvSig', 'pmvMovedInNote', '_pmvSheetOpen', 'localDateOf'].map(grab).join('\n') + '\n' + H.trueSrc() + '\n' + H.badBagSrc()
  + '\nvar PART_BAG_MAX=100, _pmvWbT=0;' /* 25b */ + '\nvar MONEY_ROLES=["COO","CFO","Plant Manager","KAM"], INVOICE_ROLES=[], rpCur="", _pmvSeen={}, pmvForm=null, pmvRefuseWhy="", _pmvBusy={};\nfunction may(c){ return c==="stock.move_request"?this.state.role==="Supply Chain"||this.state.role==="COO":c==="stock.move_approve"?this.state.role==="Plant Manager"||this.state.role==="COO":false; }'
  + '\n' + grabTopVar('DF_AREAS', '{') + '\nvar CORRECT_ENTITY=' + grabTopVar('CORRECT_ENTITY', '{').replace(/^\s*var\s+CORRECT_ENTITY\s*=\s*/, '') + ';', sb);
const S = () => sb.state, L = (po) => S().orders.find(o => o.po === po).lines[0], O = (po) => S().orders.find(o => o.po === po);
const as = (role, name, user) => { S().role = role; S().currentUser = { name, username: user }; };
sb.state = mk(); as('Supply Chain', 'Saad Jamal', 'saad');
vm.runInContext('state=this.state', sb);

(async () => {   /* 07i: approveMove / refuseMove check the server first, so they are async */
/* who may start, and where */
ok('Supply Chain sees the button on 22868 Enroot (packed stock not on a truck, a PO to move to)', /Move packed stock to another PO/.test(sb.moveStockButtonHTML(O('22868'), L('22868'))));
const tg = sb.pmvTargets(O('22868'), L('22868'));
ok('targets: only the same customer and product (not OTHER CO)', tg.length === 2 && !tg.some(t => t.o.po === '30001'));
ok('23 Dec (D-468): 22999 is allowed too, only its invoice price differs', tg.find(t => t.o.po === '22999').why.length === 0);
ok('22867 is allowed', tg.find(t => t.o.po === '22867').why.length === 0);
as('Production', 'Floor', 'floor'); ok('Production does not get the button', sb.moveStockButtonHTML(O('22868'), L('22868')) === '');
as('Supply Chain', 'Saad Jamal', 'saad');

/* the request */
const ask = (kg, reason, to) => { sb.openMoveStock('22868', 'b'); vm.runInContext('pmvForm.to=' + JSON.stringify(to || '22867|a') + ';pmvForm.kg=' + JSON.stringify(kg) + ';pmvForm.reason=' + JSON.stringify(reason == null ? 'Punjab due first' : reason), sb); sb.submitMoveStock(); return sb.toasts[sb.toasts.length - 1]; };
ok('shipped stock cannot move (P1 left on DC 123)', /only 0 Kg\/L not shipped/.test(ask({ P1: 100 })));
ok('a reason is required', /Write why/.test(ask({ P2: 3640 }, '')));
ok('another customer\'s PO cannot be chosen', /different customer|different price/.test(ask({ P2: 100 }, 'x', '30001|c')));
eq('nothing asked yet', S().poMoves.length, 0);
ok('a good request goes to the Plant Manager', /Sent to the Plant Manager/.test(ask({ P2: 3640, P3: 7070 })));
const m = S().poMoves[0];
ok('...recorded with lots, Kg, reason and the asker', m.status === 'asked' && m.kg === 10710 && m.lots.length === 2 && m.by.user === 'saad' && /ASKED/.test(S().actionLog[0].what));
ok('nothing has moved yet', L('22868').packed === 19950 && L('22867').packed === 4165);
ok('the Plant Manager gets it on Today', sb.pmvActionItems().some(i => i.role === 'Plant Manager' && i.label === 'Approve move'));
ok('a second request on the same lines waits', /already waiting/.test(ask({ P3: 10 })));

/* the decision */
as('Supply Chain', 'Saad Jamal', 'saad'); await sb.approveMove(m.id);
ok('the asker cannot approve', m.status === 'asked');
as('Plant Manager', 'Fahim Asghar', 'fahim');
L('22867').ordered = 10000; await sb.approveMove(m.id);
ok('every check runs again at approval: no room on 22867 any more, refused', m.status === 'asked' && /room for only/.test(sb.toasts[sb.toasts.length - 1]));
L('22867').ordered = 35000;
await sb.approveMove(m.id);
eq('approved', m.status, 'done');
const facts = po => sb.lineFacts(O(po), L(po));
ok('22868: packed 19,950 → 9,240, produced too; packed still equals its packing records', L('22868').packed === 9240 && L('22868').produced === 9240 && facts('22868').gap === 0);
ok('22867: packed 4,165 → 14,875, produced too; packed equals its packing records', L('22867').packed === 14875 && L('22867').produced === 14875 && facts('22867').gap === 0);
const kids = S().packingLog.filter(p => p.movedFrom);
ok('2 new packing records on 22867, same batch, dates and a link back', kids.length === 2 && kids.every(p => p.po === '22867' && p.lid === 'a' && p.brandBatchNo === 'MAXNP26008' && p.movedFrom.moveId === m.id));
const k2 = kids.find(p => p.movedFrom.lotId === 'P2'), k3 = kids.find(p => p.movedFrom.lotId === 'P3');
ok('15 Oct: a moved record keeps its shift and in-charge', k2.shift === 'Night' && k2.incharge === 'Adnan Rasheed' && k3.shift === 'Morning' && k3.incharge === 'Faisal Nadeem');
ok('...and its packs are worked out again for the moved kg', k2.packs === k2.kg / 10 && k3.packs === k3.kg / 10 && k2.packSize === 10);
ok('...the large-entry flag stays on the original only, so one run raises one job', !k3.bigRun && !!S().packingLog.find(p => p.id === 'P3').bigRun);
ok('the QA result moves with the lot: P2 was cleared → its 3,640 is cleared on 22867', k2.insKg === 3640 && k2.mfgDate === '2026-09' && k2.expDate === '2028-09');
ok('...P3 was waiting for QA → still waiting on 22867', k3.insKg === 0 && sb.lotAvail(k3) === 7070);
ok('the source lots are emptied and point forward', S().packingLog.find(p => p.id === 'P2').kg === 0 && S().packingLog.find(p => p.id === 'P2').movedOut[0].toPo === '22867');
eq('22867 cleared and ready to ship: 4,165 + 3,640', sb.lotsFor(O('22867'), L('22867')).reduce((a, p) => a + sb.lotClearedKg(p), 0), 7805);
eq('22868 cleared and ready: 0', sb.lotsFor(O('22868'), L('22868')).reduce((a, p) => a + sb.lotClearedKg(p), 0), 0);
ok('shipped stock untouched: P1 still 9,240 shipped on 22868', S().packingLog.find(p => p.id === 'P1').shipKg === 9240 && L('22868').dispatched === 9240);
ok('logged', /APPROVED/.test(S().actionLog[0].what) && m.approvedBy.user === 'fahim' && m.before.from.packed === 19950);

/* afterwards */
vm.runInContext(H.html.match(/\(function\(\)\{ var d=CORRECT_ENTITY\.packingLot;[\s\S]*?\}\)\(\);/)[0], sb);
ok('a moved packing run cannot be corrected on its own: every field is locked on both halves', sb.CORRECT_ENTITY.packingLot.fields.every(f => /stock move/.test(f.lockedIf(k2) || '') && /stock move/.test(f.lockedIf(S().packingLog.find(p => p.id === 'P2')) || '')));
ok('...and it cannot be reversed', sb.CORRECT_ENTITY.packingLot.blocks(k2).some(b => /stock move/.test(b)));
ok('the data-fix void refuses it too', /if\(lotMoveLock\(entry\)\) return toast\(lotMoveLock\(entry\)\);/.test(H.html));
/* withdrawing the inspection that cleared P2 un-clears its moved part on 22867 too */
const insp = { id: 'I1', po: '22868', lid: 'b', brand: 'Enroot', kg: 3640, pass: true, batches: [{ lotId: 'P2', batch: 'MAXNP26008', kg: 3640 }] };
S().inspections.push(insp);
ok('withdrawal is allowed (nothing of it has shipped)', sb.CORRECT_ENTITY.inspection.supBlocks(insp).length === 0);
L('22867').qcPass = '2026-10-07';
sb.CORRECT_ENTITY.inspection.doSupersede(insp, 'test');
ok('withdrawing it un-clears the 3,640 now on 22867', k2.insKg === 0 && sb.lotAvail(k2) === 3640);
ok('...and 22867 is no longer QC passed', L('22867').qcPass === '');
k2.insKg = 3640; k2.shipKg = 3640; insp.superseded = null;
ok('once the moved part has shipped on 22867, the withdrawal is refused', sb.CORRECT_ENTITY.inspection.supBlocks(insp).some(b => /already left on this clearance \(here or on the PO it was moved to\)/.test(b)));
ok('lotMoveLock names both halves', /moved to 22867/.test(sb.lotMoveLock(S().packingLog.find(p => p.id === 'P2'))) && /came from 22868/.test(sb.lotMoveLock(k2)));
ok('lotFamily follows the move', sb.lotFamily(S().packingLog.find(p => p.id === 'P2')).map(p => p.id).indexOf(k2.id) > -1);

/* refusal and cancel */
sb.state = mk(); vm.runInContext('state=this.state', sb); as('Supply Chain', 'Saad Jamal', 'saad'); ask({ P2: 1000 });
const r = S().poMoves[0]; as('Plant Manager', 'Fahim Asghar', 'fahim');
await sb.refuseMove(r.id); ok('a refusal needs a reason', r.status === 'asked');
vm.runInContext('pmvRefuseWhy="Sindh truck goes tomorrow"', sb); await sb.refuseMove(r.id);
ok('refused with a reason, nothing moved', r.status === 'refused' && L('22868').packed === 19950 && L('22867').packed === 4165);
ok('the asker sees why on Today, and only the asker', sb.pmvActionItems().some(i => i.label === 'Move refused' && i.who === 'saad'));
as('Supply Chain', 'Saad Jamal', 'saad'); sb.noteMoveRefusal(r.id); ok('Noted clears it', !sb.pmvActionItems().length);
ask({ P2: 500 }); const c = S().poMoves[0]; await sb.cancelMove(c.id); ok('the asker can cancel before approval', c.status === 'cancelled');

/* stock on a planned truck */
S().packingLog.find(p => p.id === 'P2').shipKg = 3000;
ok('stock on a planned or loaded truck is not offered', /only 640 Kg\/L not shipped/.test(ask({ P2: 3640 })));

/* 2026-12-23h (D-468): another invoice price */
const fresh = (f) => { sb.state = mk(); if (f) f(sb.state); vm.runInContext('state=this.state', sb); as('Supply Chain', 'Saad Jamal', 'saad'); };
const why = (f) => { fresh(f); return sb.pmvWhyNot(O('22868'), L('22868'), O('22999'), L('22999')); };
eq('only the invoice price differs: allowed', why().length, 0);
sb.printPolicyOL = (o) => ({ mode: 'priced', price: o.po === '22999' ? 3450 : 3230 }); ok('another price printed on the bag: still refused', /printed on the bag/.test(why().join())); sb.printPolicyOL = () => ({ mode: 'noprint', price: null });
const sc = (x) => Object.assign({ requestedAt: '2026-10-05T05:00:00Z', approvedAt: '2026-10-05T06:00:00Z', reasonCode: 'client_cut' }, x);
ok('another pack size: still refused', /pack size/.test(why(s => { s.orders[3].lines[0].pack = 25; }).join()));
ok('the right line is closed short: the COO reopens it', /22999 · Enroot is closed short\. The COO can reopen it\./.test(why(s => { s.orders[3].lines[0].shortClose = sc(); }).join()));
ok('the right PO is closed', /22999 is closed\. The COO/.test(why(s => { s.orders[3].closed = { at: 'x' }; }).join()));
eq('stock may leave a line closed short', why(s => { s.orders[1].lines[0].shortClose = sc(); }).length, 0);
ok('...not while its close waits', /close waiting/.test(why(s => { s.orders[1].lines[0].shortClose = sc({ approvedAt: '' }); }).join()));
ok('...nor when closed as Supplied from stock outside O2S', /outside O2S/.test(why(s => { s.orders[1].lines[0].shortClose = sc({ reasonCode: 'outside_o2s' }); }).join()));
fresh(s => { s.orders[1].lines[0].shortClose = sc(); });
sb.openMoveStock('22868', 'b'); vm.runInContext('pmvForm.to="22999|x";renderMoveStock()', sb);
ok('the asker reads that the price differs, without the figures', /invoice price is not the same/.test(sb.html) && !/Rs \d|Price a Kg/.test(sb.html));
ask({ P2: 1000 }, 'Customer wants it on 22999', '22999|x'); const pd = S().poMoves[0];
as('Plant Manager', 'Fahim Asghar', 'fahim'); sb.openMoveApprove(pd.id);
ok('the Plant Manager sees both prices, and that nothing is made again', /22868 Rs 248, PO 22999 Rs 260/.test(sb.html) && /closed short: these Kg\/L are not made again/.test(sb.html) && !/made again\. Its RM Check/.test(sb.html));
await sb.approveMove(pd.id); const fn = (S().fixNotices || [])[0];
ok('approved: Finance and the Finance Desk Officer get 1 card, no price in it', pd.status === 'done' && pd.priceDiff === true && S().fixNotices.length === 1 && fn.id === 'FN' + pd.id && fn.roles.join() === 'Finance,Finance Desk Officer' && !/Rs \d|\b(248|260)\b/.test(JSON.stringify(fn)));
ok('...no job to make it again for the closed line', !pd.scCheck);
{ as('Finance', 'Desk', 'fin'); let t = sb.dcfFinanceTodo(fn);
  ok('the card says which PO, customer, batch and price, no figures', /invoice every DC on PO 22999 \(MAXIM AGRI \(PVT\) LTD\) at the price of PO 22999/.test(t) && /1,000 Kg of Enroot, batch MAXNP26008/.test(t) && !/Rs \d/.test(t), t);
  const k = S().packingLog.find(p => p.movedFrom && p.movedFrom.moveId === pd.id); k.movedOut = [{ moveId: 'MVback', kg: 1000, toPo: '22868' }]; ok('...moved on again: the old card says so', /Changed again:<\/b> this stock was moved on to PO 22868\. Invoice it there/.test(sb.dcfFinanceTodo(fn))); delete k.movedOut;
  L('22999').invoicePrice = 0; ok('...no price on the PO: ask the CFO', /no price on record: ask the CFO/.test(sb.dcfFinanceTodo(fn))); L('22999').invoicePrice = 260;
  as('Warehouse', 'W', 'w'); eq('...nothing for another role', sb.dcfFinanceTodo(fn), ''); as('Plant Manager', 'Fahim Asghar', 'fahim'); }
sb.pmvFinanceNotice(pd); eq('...the same move never makes 2 cards', S().fixNotices.length, 1);
eq('no Kg lost: packed still equals the packing records on both lines', facts('22868').gap + facts('22999').gap, 0);
ok('bags counted as not here, the count waiting: refused (review)', /count of missing bags waiting/.test(why(s => { s.orders[1].lines[0].shortClose = sc({ gone: [{ status: 'asked', kg: 10 }] }); }).join()));
eq('2 free orders with other prices: no price difference', (fresh(s => { s.orders[1].foc = true; s.orders[3].foc = true; }), sb.pmvPriceDiff(O('22868'), L('22868'), O('22999'), L('22999'))), false);
fresh(); ask({ P2: 1000 }); { const q = S().poMoves[0]; as('Plant Manager', 'Fahim Asghar', 'fahim'); sb.openMoveApprove(q.id); L('22867').invoicePrice = 300; await sb.approveMove(q.id);
  ok('a price changed while the sheet was open: not approved, the sheet shows it', q.status === 'asked' && /price changed after you opened/.test(sb.toasts[sb.toasts.length - 1]) && /Rs 300/.test(sb.html)); await sb.approveMove(q.id); eq('...read again, then approved', q.status, 'done'); }
fresh(); ask({ P2: 1000 }); as('Plant Manager', 'Fahim Asghar', 'fahim'); await sb.approveMove(S().poMoves[0].id);
ok('the same price: no card for Finance', S().poMoves[0].status === 'done' && !(S().fixNotices || []).length && !S().poMoves[0].priceDiff);
process.exitCode = report('Move packed stock to another PO (07c)') ? 1 : 0;
})();

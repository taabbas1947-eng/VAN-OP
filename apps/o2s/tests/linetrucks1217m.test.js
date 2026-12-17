/* 17 Dec 2026 (2026-12-17m), A22 of the O2S Pending List (Tahir 17 Dec: approved after an independent review reached the same
   view; who: "COO, Plant Manager, Supply Chain"): a line whose Dispatched or Delivered does not match its trucks is set to its
   trucks on the line's Fix sheet, with a reason, on the corrections register. The sandbox is linefix.test.js's.
   Run: node linetrucks1217m.test.js */
const H = require('./harness.js');
const vm = require('vm');
const { ok, eq, report, grab, html } = H;
try {

/* ---- the sheet, run ---- */
const sb = { console, toasts: [], saved: 0, corr: [],
  toast: m => sb.toasts.push(m), save: () => sb.saved++, render: () => {}, closeModal: () => {},
  evToday: () => '2026-09-24', fmt: n => String(Math.round(+n * 100) / 100), unitOf: () => 'Kg', qsEsc: x => String(x == null ? '' : x), _tdClient: o => o.client,
  seedPackForBrand: () => 0, bpEsc: x => String(x == null ? '' : x), lineShortClosed: () => false, screenEditOK: () => sb.canFix, canFix: true,
  nid: p => p + (++sb._n), _n: 0, batchLabApproved: b => !!b.ok, batchPackableKg: b => (+b.producedKg || 0) - (+b.packedKg || 0),
  packDates: () => ({ mfgDate: '2026-08-01', expDate: '2028-08-01', shelfMonths: 24 }), syncPackBatchDates: () => {},
  lotBaseNo: p => p.baseBatchNo || '', recordCorrection: (op, t, id, label, ch, code, reason) => sb.corr.push({ op, t, id, ch, reason }),
  $: () => ({ innerHTML: '', classList: { add() {}, remove() {} } }),
  state: { role: 'COO', dataFixEnabled: true, currentUser: { name: 'Tahir' }, masters: { shifts: ['Morning', 'Evening', 'Night'], incharges: ['Faisal Nadeem'] }, corrections: [], actionLog: [], audit: [],
    batches: [{ id: 'B1', batchNo: 'VMG26001', base: 'Mg', ok: true, producedKg: 1000, packedKg: 500 }, { id: 'B2', batchNo: 'X1', base: 'Other', ok: true, producedKg: 99, packedKg: 0 }],
    orders: [
      { po: 'P-VMG', client: 'VGreen', lines: [{ id: 'L1', brand: 'V-Mg', base: 'Mg', ordered: 150, packed: 150, dispatched: 150, delivered: 150, deliveredDate: '2026-08-02' }] },
      { po: 'P-OVER', client: 'Transfarm', lines: [{ id: 'L2', brand: 'V-T', base: 'Mg', ordered: 300, packed: 600, dispatched: 300, delivered: 0 }] },
      { po: 'P-MAX', client: 'Maxim', lines: [{ id: 'L3', brand: 'Max S', base: 'Mg', ordered: 2000, packed: 2000, dispatched: 0, delivered: 0 }] },
      { po: 'P-UND', client: 'Farm', lines: [{ id: 'L4', brand: 'NPK', base: 'Mg', ordered: 50, packed: 50, dispatched: 50, delivered: 50 }] } ],
    packingLog: [{ id: 'PK0', po: 'P-OVER', lid: 'L2', brand: 'V-T', kg: 300, shipKg: 300, insKg: 300, date: '2026-07-01', baseBatchNo: 'B' },
                 { id: 'PKR', po: 'P-OVER', lid: 'L2', brand: 'V-T', kg: 200, reversed: true, date: '2026-07-02' },
                 { id: 'PKU', po: 'P-UND', lid: 'L4', brand: 'NPK', kg: 50, shipKg: 50, insKg: 50, date: '2026-07-03' }],
    shipments: [{ po: 'P-VMG', lid: 'L1', brand: 'V-Mg', kg: 150, dispCounted: true, stage: 'delivered', delivered: '2026-08-02' },
                { po: 'P-UND', lid: 'L4', brand: 'NPK', kg: 50, dispCounted: true, stage: 'delivered', delivered: '2026-07-20' }] } };
vm.createContext(sb);
vm.runInContext(['lineFixBases', 'lotsFor', 'saleLeft', 'lineFacts', 'lineLostKg', '_movedInMapBuild', '_movedInMap', 'lineOverUsed', 'lineIssues', 'lineFixRows', 'lineHistory', 'lineCause', 'lineFixOpen', '_lfCtx', '_lfGuard', 'lineFixRecord', 'lineFixCut', 'lineFixDate', 'lineTruckTotals', 'lineFixTrucks', 'lineFixList', 'packShiftIncGate', 'packConfirmGate', 'packEntryCalc', 'packFmt', 'packShiftTotal', 'packRowExtras', 'packShiftIncBlock', 'packConfirmBlock', 'packConfirmInner', 'packFormOf', 'packQtyHTML', 'packSetPacks', 'packSizeOf', 'packSizeTxt', '_av'].map(grab).join('\n') + '\n' + H.bagSrc() + '\n' + H.dfSrc() + '\nvar PACK_FLAG_KG=10000; var lfForm={};', sb);
sb.srvUpToDate = async () => sb.fresh; sb.fresh = true; sb.srvStaleMsg = m => m; sb.dfMay = a => (sb.area || ['shipment', 'packing']).includes(a);
vm.runInContext('dfMay=this.dfMay; srvUpToDate=this.srvUpToDate; srvStaleMsg=this.srvStaleMsg; var _lfTkBusy=false;', sb);
const O = po => sb.state.orders.find(o => o.po === po), L = po => O(po).lines[0];
/* P-VMG: 1 truck of 150, delivered. Break the totals as a lost save would. */
L('P-VMG').dispatched = 300; L('P-VMG').delivered = 0;
ok('the A6 check sees both totals', sb.lineIssues(O('P-VMG'), L('P-VMG')).filter(i => i.k === 'trucksum').length === 2);
(async () => {
  sb.lfForm = {}; sb.lineFixOpen('P-VMG', 'L1', 'trucks');
  eq('the sheet opens on the new fix', sb.lfForm.mode, 'trucks');
  sb.lfForm.reason = ''; await sb.lineFixTrucks();
  ok('no reason: refused, nothing changed', /Write the reason/.test(sb.toasts.join(' ')) && L('P-VMG').dispatched === 300);
  sb.lfForm.reason = 'lost save on 3 Dec'; sb.fresh = false; await sb.lineFixTrucks();
  ok('the records changed meanwhile: not done, and the person is asked to look again', /records changed a moment ago/.test(sb.toasts.join(' ')) && L('P-VMG').dispatched === 300);
  sb.fresh = true; sb.corr.length = 0; sb.lfForm.reason = 'lost save on 3 Dec'; await sb.lineFixTrucks();
  eq('Dispatched set to the trucks', L('P-VMG').dispatched, 150);
  eq('Delivered set to the delivered trucks', L('P-VMG').delivered, 150);
  ok('on the corrections register, with before and after and the reason', sb.corr.length === 1 && sb.corr[0].op === 'AMEND' && sb.corr[0].t === 'orderLine' && sb.corr[0].ch.map(c => c.field + ':' + c.before + '>' + c.after).join() === 'dispatched:300>150,delivered:0>150' && sb.corr[0].reason === 'lost save on 3 Dec');
  ok('...and saved', sb.saved > 0);
  ok('the trucks are not changed', sb.state.shipments[0].kg === 150 && sb.state.shipments[0].delivered === '2026-08-02');
  eq('the A6 check is quiet afterwards', sb.lineIssues(O('P-VMG'), L('P-VMG')).filter(i => i.k === 'trucksum').length, 0);
  sb.corr.length = 0; sb.lfForm.reason = 'again'; await sb.lineFixTrucks();
  ok('pressed again: nothing to do, nothing recorded', /already match the trucks/.test(sb.toasts.join(' ')) && sb.corr.length === 0);
  /* review of 17 Dec: a total set to 0 clears its date; the line and reason are those of when the button was pressed */
  L('P-UND').dispatched = 50; L('P-UND').delivered = 50; L('P-UND').deliveredDate = '2026-07-20'; L('P-UND').dispatchDate = '2026-07-19';
  sb.state.shipments = sb.state.shipments.filter(x => x.po !== 'P-UND'); sb.corr.length = 0;
  sb.lfForm = { po: 'P-UND', lid: 'L4', mode: 'trucks', reason: 'truck was voided' };
  const pr = sb.lineFixTrucks(); sb.lfForm = { po: 'P-VMG', lid: 'L1', mode: '', reason: '' }; await pr;
  ok('a total set to 0 clears its date, on the register', L('P-UND').delivered === 0 && L('P-UND').deliveredDate === '' && L('P-UND').dispatchDate === '' && sb.corr.length === 1 && sb.corr[0].ch.some(c => c.field === 'deliveredDate'));
  ok('...the line and the reason are those of when it was pressed, though the sheet moved on', sb.corr[0].id === 'L4' && sb.corr[0].reason === 'truck was voided');
  ok('a truck leaving the gate meanwhile counts as a change', /s\.stage\|\|'',!!s\.dispCounted/.test(grab('lineFixTrucks')));
  /* who */
  L('P-VMG').dispatched = 300; sb.area = ['packing']; sb.corr.length = 0; sb.lfForm.reason = 'lost save'; await sb.lineFixTrucks();
  ok('outside the shipment area: refused with who may', /Supply Chain stamps its delivery date or sets its Dispatched and Delivered to its trucks/.test(sb.toasts.join(' ')) && L('P-VMG').dispatched === 300);
  eq('dfLineFixMay trucks = the shipment area', vm.runInContext("dfLineFixMay('trucks')", sb), false);
  sb.area = ['shipment']; eq('...COO, Plant Manager, Supply Chain', vm.runInContext("dfLineFixMay('trucks')", sb), true);
  /* the 2-line case */
  const o2 = { po: 'P-TW', client: 'X', lines: [{ id: 'T1', brand: 'Twin', base: 'Mg', ordered: 100, packed: 100, dispatched: 90, delivered: 0 }, { id: 'T2', brand: 'Twin', base: 'Mg', ordered: 100, packed: 100, dispatched: 0, delivered: 0 }] };
  sb.state.orders.push(o2); sb.state.shipments.push({ po: 'P-TW', brand: 'Twin', kg: 100, dispCounted: true, stage: 'in transit' });
  sb.lfForm = { po: 'P-TW', lid: 'T1', mode: 'trucks', reason: 'lost save' }; await sb.lineFixTrucks();
  ok('a truck that names no line on a PO with 2 lines of the product: refused', /does not say which of its 2 Twin lines/.test(sb.toasts.join(' ')) && o2.lines[0].dispatched === 90);
  /* source */
  ok('the button is offered only for a trucksum issue, to the shipment area', /edT&&I\.some\(function\(i\)\{return i\.k==='trucksum';\}\)\?btn\('trucks','Set Dispatched and Delivered to the trucks'\)/.test(grab('lineFixOpen')));
  ok('the rounding tidy: a truck with control off adds the whole Kg it stores', /l\.dispatched=\(l\.dispatched\|\|0\)\+Math\.round\(kg\);/.test(grab('saveDispatch')));
  ok('the Guide says who fixes it', /on the line\\u2019s Fix sheet the COO, the Plant Manager or Supply Chain sets Dispatched and Delivered to the trucks/.test(html));
  process.exitCode = report('A line set to its trucks (2026-12-17m, A22)') ? 1 : 0;
})().catch(e => { ok('the checks ran to the end (stopped: ' + e.message + ')', false); process.exitCode = report('A line set to its trucks (2026-12-17m, A22)') ? 1 : 0; });
} catch (e) { ok('the checks ran to the end (stopped: ' + e.message + ')', false); process.exitCode = report('A line set to its trucks (2026-12-17m, A22)') ? 1 : 0; }

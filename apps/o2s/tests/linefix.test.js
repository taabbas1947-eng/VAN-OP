/* 25b — WHY THE NEEDS-YOU ITEMS HAPPENED, AND FIXING THEM WHERE THEY HAPPENED.
   Tahir, 24 Sep 2026: "Why did those even happen? Where was the gap or loophole?
   ... it never leads me to the origin." Ruled: refuse packing above ordered;
   for packed-with-no-record offer both fixes and the fixer chooses.
   The holes: (1) allocateStock raised packed with no record; (2) Correct a record
   let packed/dispatched/delivered be typed; (3) Correct a record's packing had no
   cap at ordered; (4) the old "Add the packing record" route added the gap to
   packed a second time; (5) a reversed lot still counted as packing.
   Run: node linefix.test.js */
const H = require('./harness.js');
const vm = require('vm');
const { ok, eq, report, grab, html } = H;

/* ---- the holes are shut (source) ---- */
ok('allocateStock refuses before touching packed', /function allocateStock\(oid,lid\)\{ toast\([^)]*\); return;/.test(html));
ok('Correct a record: packing refused above what the line still needs', /if\(q>_need\+\(\(packSizeOf\(l\)>0\)\?0\.001:0\.5\)\) return toast\('That is more than the line still needs/.test(grab('dfSubmitPacking')));
{ const src = html.slice(html.indexOf("/* 25b, the invariant"), html.indexOf("/* 25b, the invariant") + 900);
  ok('Correct values no longer writes packed, dispatched or delivered', !/\['packed',/.test(src) && !/\['dispatched',/.test(src) && !/\['delivered',/.test(src) && !/\['ordered',/.test(src) && /\['produced','Produced/.test(src)); }
ok('ordered is locked too (25c)', /id="cl_ordered_\$\{l\.id\}"[^>]*readonly disabled/.test(html));
ok('...and shows them read-only', /id="cl_packed_\$\{l\.id\}"[^>]*readonly disabled/.test(html) && /id="cl_delivered_\$\{l\.id\}"[^>]*readonly disabled/.test(html));
ok('the old reconcile route now opens the line sheet (it used to double the gap)', /function reconFix\(po,lid\)\{ lfForm=\{\}; lineFixOpen\(po,lid\); (return;|\})/.test(html) && !/dfStart\('packing'\); dfForm\.oid=o\.id/.test(html));
ok('lotsFor skips reversed and voided lots', /if\(!p\|\|p\.reversed\|\|p\.void\) return false;/.test(grab('lotsFor')));
ok('Needs you opens the list of lines, not a screen to search', /go:"lineFixList\('undated'\)"/.test(html) && /go:"lineFixList\('packing'\)"/.test(html));
ok('every order line in the order sheet has History', /lineFixOpen\(\\''\+qsEsc\(o\.po\)/.test(grab('openOrderSheet')));
/* no path raises l.packed without writing its record: every writer is a packing run, a reversal, the fix sheet (which only lowers it), or the one-time Rudolf repair */
{ const writers = []; const re = /l\.packed=/g; let m;
  while ((m = re.exec(html))) { const pre = html.slice(Math.max(0, m.index - 6000), m.index); const all = [...pre.matchAll(/(?:function\s+([A-Za-z0-9_]+)\s*\(|([A-Za-z0-9_]+):function\s*\()/g)]; const last = all[all.length - 1]; writers.push(last ? (last[1] || last[2]) : '?'); }
  const allowed = ['dfSubmitPacking', 'submitDivert', 'submitProdQty', 'doPack', 'allocateStock', 'fixRudolfDupV1', 'lineFixCut', 'doReverse', 'nlApplyPart', 'scGoneDecide'];   /* 2026-12-22k: an approved count of bags that are not here only lowers it */ //   /* 2026-12-15a: a part release only lowers it, as a reverse */
  ok('every write to packed is a packing run, a reversal, the fix sheet or the one-time repair: ' + writers.join(', '), writers.length === 10 && writers.every(w => allowed.includes(w))); }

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
sb.packConfirmRefresh = () => {};
vm.createContext(sb); vm.runInContext(require('./harness.js').grab('localDateOf'), sb);
vm.runInContext(['lineFixBases', 'lotsFor', 'saleLeft', 'lineFacts', 'lineLostKg', '_movedInMapBuild', '_movedInMap', 'lineOverUsed', 'lineIssues', 'lineFixRows', 'lineHistory', 'lineCause', 'lineFixOpen', '_lfCtx', '_lfGuard', 'lineFixRecord', 'packFitHTML', 'lfCap', 'lfDefaultKg', 'lfTypedKg', 'lfShortSay', 'evTomorrow', 'dfDateRefusal21e', 'lineFixCut', 'lineFixDate', 'lineFixList', 'packShiftIncGate', 'packConfirmGate', 'packEntryCalc', 'packFmt', 'packShiftTotal', 'packRowExtras', 'packShiftIncBlock', 'packConfirmBlock', 'packConfirmInner', 'packFormOf', 'packQtyHTML', 'packSetPacks', 'packSizeOf', 'packSizeTxt', '_av'].map(grab).join('\n') + '\n' + H.bagSrc() + '\n' + H.dfSrc() + '\nvar PACK_FLAG_KG=10000; var lfForm={};', sb);
const O = po => sb.state.orders.find(o => o.po === po), L = po => O(po).lines[0];
eq('a reversed lot is not counted as packing', sb.lineFacts(O('P-OVER'), L('P-OVER')).logged, 300);
eq('the list finds the 3 packing lines', sb.lineFixRows('packing').map(r => r.o.po).join(','), 'P-VMG,P-OVER,P-MAX');
eq('...and the undated one', sb.lineFixRows('undated').map(r => r.o.po).join(','), 'P-UND');
ok('over-ordered is named', sb.lineIssues(O('P-OVER'), L('P-OVER')).some(i => i.k === 'over'));
/* V-Mg: shipped, no record -> record against a batch; the line does not move */
sb.lineFixOpen('P-VMG', 'L1', 'rec'); sb.lfForm.shift = 'Morning'; sb.lfForm.incharge = 'Faisal Nadeem'; sb.lfForm.bid = 'B1'; sb.lfForm.kg = 150; sb.lfForm.reason = '';
sb.lineFixRecord(); ok('a reason is required', /reason/.test(sb.toasts.pop()) && sb.state.packingLog.length === 3);
sb.lfForm.reason = 'Packed from VMG26001 in July, never logged'; sb.lfForm.bid = 'B2'; sb.lineFixRecord();
ok('a batch of another product is refused', /this line is/.test(sb.toasts.pop()));
sb.lfForm.bid = 'B1'; sb.lfForm.kg = 151; sb.lineFixRecord(); ok('more than the gap is refused', /At most 150/.test(sb.toasts.pop()));
sb.lfForm.kg = 150; sb.lfForm.shift = ''; sb.lineFixRecord(); ok('no shift: refused, nothing written', /Pick the shift/.test(sb.toasts.pop()) && sb.state.packingLog.length === 3);
sb.lfForm.shift = 'Morning'; sb.lfForm.incharge = ''; sb.lineFixRecord(); ok('no in-charge: refused, nothing written', /Pick the in-charge/.test(sb.toasts.pop()) && sb.state.packingLog.length === 3);
sb.lfForm.incharge = 'Faisal Nadeem';
/* 2026-12-21f (D-443): the date sets the bag's month, so never after today (evToday here is 24 Sep).
   A refusal must leave everything as it was: no record, the batch untouched, no correction, no save. */
const _snap21f = () => [sb.state.packingLog.length, sb.state.batches[0].packedKg, sb.corr.length, sb.saved].join('|');
const _before21f = _snap21f();
sb.lfForm.date = '2026-09-25'; sb.lineFixRecord();
ok('21f: a date after today is refused', /That date is in the future\. Enter the date the bags were actually packed/.test(sb.toasts.pop()));
eq('21f: ...and nothing moves (record, batch, correction, save)', _snap21f(), _before21f);
sb.lfForm.shift = 'Night'; sb.lfForm.date = '2026-09-26'; sb.lineFixRecord();
ok('21f: a Night shift may not be dated the day after tomorrow', /A Night shift may be dated tomorrow at most/.test(sb.toasts.pop()));
eq('21f: ...and nothing moves', _snap21f(), _before21f);
sb.lfForm.date = '2026-09-25'; sb.lineFixRecord();
eq('21f: a Night shift may be dated tomorrow (the record is written, dated tomorrow)', [sb.state.packingLog.length, (sb.state.packingLog[0] || {}).date, (sb.state.packingLog[0] || {}).po].join('|'), '4|2026-09-25|P-VMG');
/* undo that record so the checks below run on the line as before */
if (sb.state.packingLog.length === 4) { sb.state.packingLog.shift(); sb.state.batches[0].packedKg = 500; sb.corr.length = 0; }
sb.lfForm = Object.assign(sb.lfForm, { shift: 'Morning', incharge: 'Faisal Nadeem', bid: 'B1', kg: 150, reason: 'Packed from VMG26001 in July, never logged', date: '' });
sb.lineFixRecord();
const lot = sb.state.packingLog[0];
eq('the record is written against the batch', [lot.po, lot.lid, lot.baseBatchNo, lot.kg].join('|'), 'P-VMG|L1|VMG26001|150');
eq('packed on the line did not move', L('P-VMG').packed, 150);
eq('it is marked shipped (it left on a truck), inspection noted as not on record', [lot.shipKg, lot.insKg, lot.qa.retro].join('|'), '150|150|true');
eq('the batch gives up the quantity', sb.state.batches[0].packedKg, 650);
ok('the correction register has it, with the reason', sb.corr.some(c => c.op === 'ADD' && c.t === 'packingLot' && /never logged/.test(c.reason)));
eq('the line is no longer flagged', sb.lineIssues(O('P-VMG'), L('P-VMG')).filter(i => i.k !== 'trucksum').length, 0);   /* 17f (A6): this made-up line has Dispatched with no trucks, which the new check rightly raises; the point here is the packing */
/* Transfarm 600 on 300: record refused (would pass ordered); cut to 300 allowed */
sb.lfForm = {}; sb.lineFixOpen('P-OVER', 'L2', 'rec'); sb.lfForm.shift = 'Morning'; sb.lfForm.incharge = 'Faisal Nadeem'; sb.lfForm.bid = 'B1'; sb.lfForm.kg = 300; sb.lfForm.reason = 'double entry'; sb.lineFixRecord();
ok('recording past the ordered quantity is refused', /At most 0/.test(sb.toasts.pop()));
sb.lfForm.mode = 'cut'; sb.lineFixCut();
eq('overpack brought back to the records', L('P-OVER').packed, 300);
eq('...and recorded as an amendment', sb.corr[sb.corr.length - 1].op + ' ' + sb.corr[sb.corr.length - 1].ch[0].after, 'AMEND 300');
/* Maxim 2,000, nothing shipped: cut allowed; or record. Cut refused when the gate already passed more */
L('P-MAX').dispatched = 500; sb.lfForm = {}; sb.lineFixOpen('P-MAX', 'L3', 'cut'); sb.lfForm.reason = 'never packed'; sb.lineFixCut();
ok('cannot cut below what left the gate', /already left the gate/.test(sb.toasts.pop()) && L('P-MAX').packed === 2000);
L('P-MAX').dispatched = 0; sb.lineFixCut(); eq('nothing left the gate: packed back to 0', L('P-MAX').packed, 0);
/* undated: date from the truck */
sb.lfForm = {}; sb.lineFixOpen('P-UND', 'L4', 'date'); eq('the truck\'s delivery date is offered', sb.lfForm.ddate, '2026-07-20');
sb.lfForm.reason = 'from the DC'; sb.lfForm.ddate = '2027-01-01'; sb.lineFixDate(); ok('a future date is refused', /future/.test(sb.toasts.pop()));
sb.lfForm.ddate = '2026-07-20'; sb.lineFixDate(); eq('stamped', L('P-UND').deliveredDate, '2026-07-20');
/* only the COO */
sb.canFix = false; sb.lfForm = { po: 'P-UND', lid: 'L4', reason: 'xxxxx', ddate: '2026-07-21' }; sb.lineFixDate(); ok('someone without Correct a record cannot fix', /COO/.test(sb.toasts.pop()) && L('P-UND').deliveredDate === '2026-07-20');
/* cause, from the records */
sb.state.corrections.push({ entityType: 'orderLine', entityId: 'L3', at: '2026-08-01T10:00:00Z', by: 'Someone', reason: 'import', changes: [{ field: 'packed', label: 'Packed', before: '0', after: '2,000' }] });
ok('the cause names the correction that typed packed', /Typed in Correct a record by Someone on 2026-08-01/.test(sb.lineCause(O('P-MAX'), L('P-MAX'))));
sb.state.actionLog.push({ t: '2026-07-05T00:00:00Z', by: 'Ops', what: 'Allocated 150 Kg/L packed V-Mg from stock → P-VMG' });
ok('...or the stock allocation', /from packed stock by Ops/.test(sb.lineCause(O('P-VMG'), L('P-VMG'))));
ok('...and says so when nothing records it', /No record in O2S shows how/.test(sb.lineCause(O('P-UND'), L('P-UND'))));
ok('the history lists the packing, the truck and the corrections', (() => { const h = sb.lineHistory(O('P-VMG'), L('P-VMG')).map(x => x.txt).join('\n'); return /Packed 150 from batch VMG26001/.test(h) && /Truck/.test(h) && /Allocated/.test(h); })());
/* 25c: the causes found in the live records */
{ const o = O('P-OVER'), l = L('P-OVER');
  sb.state.corrections.push({ entityType: 'packingLot', entityId: 'PK0', at: '2026-09-04T10:00:00Z', by: 'COO', changes: [{ field: 'packed', label: 'Line packed total', before: '300', after: '600' }] });
  ok('the backfill that counted packing twice is named (PUR-ORD-2026-00592)', /counted twice/.test(sb.lineCause(o, l)));
  sb.state.audit.push({ t: '2026-07-31T09:01:00Z', user: 'COO', po: 'P-UND', field: 'Split "P-UND" bucket into 4 real orders', val: '21301(2000)' });
  ok('the order split that left packed behind is named (Maxim Old POs)', /split this order/.test(sb.lineCause(O('P-UND'), L('P-UND'))));
  sb.state.audit.push({ t: '2026-07-31T09:00:00Z', user: 'COO', po: 'P-MAX', field: 'Phantom packing lot PK1624 neutralized', val: '' });
  sb.state.corrections = sb.state.corrections.filter(c => c.entityId !== 'L3');
  ok('a phantom lot zeroed without the line is named (VG-VC-2607-1345)', /zeroed as a phantom/.test(sb.lineCause(O('P-MAX'), L('P-MAX')))); }
/* 5 Oct 2026: Fruitlish on 7500003954 saved its base as Fruitlish but was packed from VL-Potash bulk; the batch list was empty */
{ sb.canFix = true; sb.SEED = { brandMap: { Fruitlish: { base: 'VL-Potash' } } };
  sb.state.batches.push({ id: 'BVL', batchNo: 'UKL226006', base: 'VL-Potash', ok: true, producedKg: 21000, packedKg: 21000 });
  sb.state.orders.push({ po: '7500003954', client: 'ARYSTA', lines: [{ id: 'LF', brand: 'Fruitlish', base: 'Fruitlish', ordered: 24000, packed: 24000, dispatched: 19440, delivered: 19440 }] });
  sb.state.packingLog.push({ id: 'PKF', po: '7500003954', lid: 'LF', brand: 'Fruitlish', base: 'VL-Potash', kg: 23317, shipKg: 19440, insKg: 23317, date: '2026-09-17', baseBatchNo: 'UKL226006' });
  const o = O('7500003954'), l = L('7500003954');
  eq('the line is made from the brand\'s base as well as its own', sb.lineFixBases(l).join(','), 'Fruitlish,VL-Potash');
  sb.lfForm = {}; sb.lineFixOpen('7500003954', 'LF', 'rec'); sb.lfForm.shift = 'Morning'; sb.lfForm.incharge = 'Faisal Nadeem';
  sb.lfForm.bid = 'BVL'; sb.lfForm.kg = 683; sb.lfForm.reason = 'Counted on hand 5 Oct; 683 never logged'; sb.lineFixRecord();
  ok('the VL-Potash batch is accepted; with Take ticked it is refused for having 0 left', /has only 0 left/.test(sb.toasts.pop()));
  sb.lfForm.take = false; sb.lineFixRecord();
  const f = sb.state.packingLog[0];
  eq('untick Take: the record is written against UKL226006, as VL-Potash', [f.lid, f.baseBatchNo, f.base, f.kg].join('|'), 'LF|UKL226006|VL-Potash|683');
  eq('the batch is not counted twice', sb.state.batches.find(b => b.id === 'BVL').packedKg, 21000);
  eq('nothing of it is marked shipped (all trucks are covered)', f.shipKg, undefined);
  eq('the line is no longer flagged', sb.lineIssues(o, l).filter(i => i.k !== 'trucksum').length, 0);   /* 17f (A6): as above, no trucks in this made-up line */
  sb.state.orders.push({ po: 'P-MG2', client: 'X', lines: [{ id: 'LM', brand: 'V-Mg', base: 'Mg', ordered: 10, packed: 10, dispatched: 0, delivered: 0 }] });
  sb.lfForm = {}; sb.lineFixOpen('P-MG2', 'LM', 'rec'); sb.lfForm.shift = 'Morning'; sb.lfForm.incharge = 'Faisal Nadeem'; sb.lfForm.bid = 'BVL'; sb.lfForm.kg = 1; sb.lfForm.take = false; sb.lfForm.reason = 'wrong product'; sb.lineFixRecord();
  ok('a batch of another product is still refused', /this line is Mg/.test(sb.toasts.pop())); }
/* 11-03c (Tahir, 3 Nov 18:19: "kEEEP WORKING"): with corrections switched OFF the line's Fix still works, by area */
{ sb.canFix = true; sb.state.dataFixEnabled = false; sb.state.role = 'COO';
  sb.state.orders.push({ po: 'P-OFF', client: 'Y', lines: [{ id: 'LO', brand: 'V-T', base: 'Mg', ordered: 400, packed: 400, dispatched: 0, delivered: 0 }] });
  sb.lfForm = {}; sb.lineFixOpen('P-OFF', 'LO', 'cut'); sb.lfForm.reason = 'never packed, typed by mistake'; const n0 = sb.toasts.length; sb.lineFixCut();
  eq('switch OFF: Bring packed back still works for the COO', L('P-OFF').packed, 0);
  ok('...and no OFF message', !sb.toasts.slice(n0).some(t => /switched off/.test(t)));
  sb.state.role = 'Supply Chain'; L('P-OFF').packed = 400; sb.lfForm = {}; sb.lineFixOpen('P-OFF', 'LO', 'cut'); sb.lfForm.reason = 'never packed, typed by mistake'; sb.lineFixCut();
  eq('switch OFF: the area still decides (Supply Chain cannot bring packed back)', L('P-OFF').packed, 400);
  { const keep$ = sb.$; sb.$ = () => ({ set innerHTML(v) { sb._h = v; }, get innerHTML() { return sb._h || ''; }, classList: { add() {}, remove() {} } });
    sb.state.role = 'COO'; L('P-OFF').packed = 400; sb.lfForm = {}; sb.lineFixOpen('P-OFF', 'LO');
    ok('switch OFF: the sheet still draws Fix it for the COO', /Fix it/.test(sb._h || '') && !/switched off/.test(sb._h || ''));
    sb.state.role = 'Supply Chain'; sb.lfForm = {}; sb.lineFixOpen('P-OFF', 'LO');
    ok('...and not for Supply Chain (packing is not its area)', !/Bring packed back|Record the packing/.test(sb._h || ''));
    sb.$ = keep$; }
  sb.state.role = 'COO'; sb.state.dataFixEnabled = true; }
/* 2026-12-28e: the sheet never starts with a part pack. Names and numbers invented. */
{ const keep$ = sb.$, el = { innerHTML: '', classList: { add() {}, remove() {} } }; sb.$ = () => el; sb.state.role = 'COO';
  const run = (po, lid, packed, size) => { sb.state.orders.push({ po, client: 'Client W', lines: [{ id: lid, brand: 'W-Mg', base: 'Mg', pack: size, ordered: 10000, packed, dispatched: 0, delivered: 0 }] });
    sb.lfForm = {}; sb.lineFixOpen(po, lid, 'rec'); return el.innerHTML; };
  const box = h => (h.match(/Packs packed[^<]*<\/label><input[^>]*value="([^"]*)"/) || [])[1];
  let h = run('P-W1', 'W1', 4400, 1000);
  eq('4,400 missing, 1,000 pack: starts with 4 whole packs', box(h), '4');
  eq('...and the save takes the same figure', sb.packEntryCalc(sb.lfForm, 'lf').kg, 4000);
  const n = sb.state.packingLog.length; Object.assign(sb.lfForm, { bid: 'B1', shift: 'Morning', incharge: 'Faisal Nadeem', reason: 'Packed earlier, never logged', date: '2026-09-24', take: false });
  sb.lineFixRecord(); ok('...it saves 4,000, not 4,400', sb.state.packingLog.length === n + 1 && sb.state.packingLog[0].kg === 4000 && sb.state.packingLog[0].packs === 4);
  h = run('P-W2', 'W2', 400, 1000);
  eq('400 missing, 1,000 pack: the box is empty, not 0.4', box(h), '');
  ok('...and says why', /Not 1 whole pack fits:<\/b> only 400 Kg can be recorded here and 1 pack is 1,000 Kg\. A part pack cannot be recorded\. If nothing more was packed, use Bring packed back/.test(h));
  const n2 = sb.state.packingLog.length; Object.assign(sb.lfForm, { bid: 'B1', shift: 'Morning', incharge: 'Faisal Nadeem', reason: 'Packed earlier, never logged', take: false }); sb.toasts.length = 0;
  sb.lineFixRecord(); ok('...the save says the same and writes nothing', /^Not 1 whole pack fits: only 400 Kg can be recorded/.test(sb.toasts.pop()) && sb.state.packingLog.length === n2);
  sb.lfForm.kg = '1000'; sb.lineFixRecord(); ok('...1 typed pack is still refused: more than is missing', /At most 400/.test(sb.toasts.pop()) && sb.state.packingLog.length === n2);
  h = run('P-W6', 'W6', 25, 10); const n3 = sb.state.packingLog.length; Object.assign(sb.lfForm, { bid: 'B1', shift: 'Morning', incharge: 'Faisal Nadeem', reason: 'Packed earlier, never logged', date: '2026-09-24', take: false });
  for (const v of ['0', '']) { sb.packSetPacks('lf', 'kg', v); sb.toasts.length = 0; sb.lineFixRecord(); ok('28e review: ' + (v ? 'a typed 0' : 'a cleared box') + ' saves nothing', /Enter a quantity/.test(sb.toasts.pop()) && sb.state.packingLog.length === n3 && sb.packEntryCalc(sb.lfForm, 'lf').typed === 0); }
  for (const v of ['0', '-10']) { sb.lfForm.kg = v; const note = sb.packConfirmInner(sb.lfForm, 'lf'); ok('28e re-review: ' + v + ' in the box where packs fit is not called "no pack fits"', !/Not 1 whole pack fits/.test(note) && /Type the number of whole packs packed/.test(note)); }
  sb.lfForm.kg = ''; sb.toasts.length = 0; sb.lineFixRecord(); ok('28e review: a part left over is not called agreement', /records now add up to 20; the line still says 25/.test(sb.toasts.pop()));
  h = run('P-W7', 'W7', 9.999, 10); eq('28e review: 9.999 Kg is 1 pack, as the save allows', box(h), '1');
  h = run('P-W3', 'W3', 1.75, 0.5); eq('half packs: 1.75 missing, 0.5 pack: starts with 3', box(h), '3');
  h = run('P-W4', 'W4', 0.3 * 3, 0.3); eq('a size with decimals is not rounded down a pack', box(h), '3');
  h = run('P-W5', 'W5', 400, 0); ok('no pack size: the Kg box keeps the whole figure', /Quantity \(Kg\)<\/label><input type="number" value="400"/.test(h));
  sb.$ = keep$; }
ok('the Guide says it', html.indexOf('Record the packing against a batch, under History and fix, likewise starts with whole packs only.') >= 0);
process.exitCode = report('Fix it where it happened (25b)') ? 1 : 0;

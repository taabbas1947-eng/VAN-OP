/* BUILD 2026-12-04a. DC 5310 corrected in place (D-394). Shoaib's email of 30 Nov 2026; Tahir ruled 4 Dec: option A for both.
   1. Vital Potash: the 40 Kg run PK6880-r0kx was VP26020, not VP26021.
   2. Green Phosphate: the 500 Kg run PK6886-r3w7 was repacked from NPR26006 stock on COBO-2608-4613, not packed from bulk NP26010.
   The fixture is the live records' own ids and figures, read 4 Dec. Run: node fix5310a.test.js */
const H = require('./harness.js'); const vm = require('vm'); const fs = require('fs'); const { ok, eq, report, grab, html } = H;
const FX = fs.readFileSync(__dirname + '/fix5310-fixture.json', 'utf8');
const b = { console }; vm.createContext(b); vm.runInContext(grab('fixDC5310V1'), b);
const fresh = () => JSON.parse(FX);
const canon = x => JSON.stringify(x);
const pk = (s, id) => s.packingLog.find(p => p.id === id);
const bt = (s, no) => s.batches.find(x => x.batchNo === no);
const line = (s, po, id) => s.orders.find(o => o.po === po).lines.find(l => l.id === id);
const row = (s, id) => s.shipments.find(x => x.id === id);
const sumRuns = (s, bid) => s.packingLog.filter(p => p.baseBatchId === bid && !p.void && !p.reversed).reduce((a, p) => a + p.kg, 0);

let s = fresh(); b.fixDC5310V1(s);
/* 1. Vital Potash */
const p1 = pk(s, 'PK6880-r0kx');
eq('the 40 Kg run now names VP26020', [p1.baseBatchId, p1.baseBatchNo, p1.brandBatchNo].join(), 'B6102-pxk3,VP26020,VP26020');
eq('it takes VP26020\'s bag dates', [p1.mfgDate, p1.expDate, p1.bagMfg].join(), '2026-11-02,2028-11-02,2026-11');
eq('VP26021 made, packed, yield, lot', (x => [x.producedKg, x.packedKg, x.actualYield, x.lots[0].qty, x.varianceKg].join())(bt(s, 'VP26021')), '2960,2960,2960,2960,40');
eq('VP26020 made, packed, yield, lot', (x => [x.producedKg, x.packedKg, x.actualYield, x.lots[0].qty, x.varianceKg].join())(bt(s, 'VP26020')), '240,240,240,240,-40');
eq('each batch\'s packed equals its runs', [sumRuns(s, 'B6788-1epc'), sumRuns(s, 'B6102-pxk3')].join(), '2960,240');
const r1 = row(s, 'SHmwq8pk1f5o4rxn');
eq('DC 5310 Vital Potash row: VP26021 2960 + VP26020 40', r1.batches.map(x => x.batch + '/' + x.brand + ' ' + x.kg).join('; '), 'VP26021/VP26021 2960; VP26020/VP26020 40');
eq('the row keeps its 3,000 Kg, its DC and is marked revised', [r1.kg, r1.dc, r1.dcRevised].join(), '3000,5310,1');
eq('the QA pass of 21 Nov names VP26020', s.inspections[0].batches[0].batch, 'VP26020');
eq('the Vital Potash line is unchanged', (l => [l.packed, l.dispatched, l.delivered].join())(line(s, 'COBO-2611-9374', 'O84_6061-fvpnL10')), '3000,3000,3000');
/* 2. Green Phosphate */
const q = pk(s, 'PK2086-y43i'), p2 = pk(s, 'PK6886-r3w7');
eq('PK2086-y43i 850 -> 350 Kg, 250 shipped as before', [q.kg, q.insKg, q.shipKg].join(), '350,350,250');
eq('its moved-out record points to the run on DC 5310', canon(q.movedOut.map(m => [m.moveId, m.kg, m.toPo, m.lotId])), canon([['FIX5310', 500, 'COBO-2611-9374', 'PK6886-r3w7']]));
eq('the 500 Kg run now comes from NPR26006; the bag number stays NP26010', [p2.baseBatchId, p2.baseBatchNo, p2.brandBatchNo, p2.repackedFrom].join(), 'B2078-9snb,NPR26006,NP26010,NPR26006');
eq('it records where it came from', [p2.movedFrom.moveId, p2.movedFrom.po, p2.movedFrom.lotId].join(), 'FIX5310,COBO-2608-4613,PK2086-y43i');
eq('COBO-2608-4613 Green Phosphate: 3,100 packed, 3,000 dispatched: 100 ready', (l => [l.packed, l.produced, l.dispatched].join())(line(s, 'COBO-2608-4613', 'O43_2015-f9feL1')), '3100,3100,3000');
eq('NP26010 packed 16,400, equal to its runs', [bt(s, 'NP26010').packedKg, sumRuns(s, 'B6252-27l6')].join(), '16400,16400');
eq('NPR26006 stays 850 packed, equal to its runs', [bt(s, 'NPR26006').packedKg, sumRuns(s, 'B2078-9snb')].join(), '850,850');
const r2 = row(s, 'SHmwq8pk1etaeaoq');
eq('DC 5310 Green Phosphate row: the bags still say NP26010, inside NPR26006 500', r2.batches.map(x => x.batch + '/' + x.brand + ' ' + x.kg).join('; '), 'NP26010/NP26010 6250; NPR26006/NP26010 500');
eq('the row keeps its 6,750 Kg and DC and is marked revised', [r2.kg, r2.dc, r2.dcRevised].join(), '6750,5310,1');
eq('COBO-2611-9374 Green Phosphate line unchanged', (l => [l.packed, l.dispatched, l.delivered].join())(line(s, 'COBO-2611-9374', 'O84_6061-fvpnL0')), '6750,6750,6750');
/* records */
eq('2 corrections, 2 audit rows, 2 action rows, 1 move, all with fixed ids',
  [s.corrections.map(c => c.id).sort().join('+'), s.audit.map(a => a.id).sort().join('+'), s.actionLog.map(a => a.id).sort().join('+'), s.poMoves.map(m => m.id).join()].join(' | '),
  'CRfix5310a+CRfix5310b | AUfix5310a+AUfix5310b | ALfix5310a+ALfix5310b | FIX5310');
ok('no new DC row: still 2 rows on DC 5310', s.shipments.filter(x => x.dc === '5310').length === 2);
/* a second load changes nothing */
const once = canon(s); b.fixDC5310V1(s); eq('a second load changes nothing', canon(s), once);
/* a save clash that kept only part of it: the next load finishes it, to the same result */
{
  const t = fresh(); b.fixDC5310V1(t);
  const u = fresh(); /* the clash kept the run changes but rolled back the batch and line figures */
  Object.assign(pk(u, 'PK6880-r0kx'), pk(t, 'PK6880-r0kx')); Object.assign(pk(u, 'PK6886-r3w7'), pk(t, 'PK6886-r3w7'));
  u.corrections = t.corrections.slice(0, 1);
  b.fixDC5310V1(u);
  const strip = x => { const y = JSON.parse(JSON.stringify(x)); y.corrections.sort((a, c) => a.id < c.id ? -1 : 1); return canon(y); };
  eq('a part-kept correction is finished by the next load, same as whole', strip(u), strip(t));
  eq('and its kept record is not doubled', u.corrections.length, 2);
}
/* guards: any other figure, that part does nothing */
const guards = [
  ['VP: the 40 Kg run reversed', x => { pk(x, 'PK6880-r0kx').reversed = true; }, 1],
  ['VP: VP26021 made changed since', x => { bt(x, 'VP26021').producedKg = 3010; }, 1],
  ['VP: more packed from VP26020 since', x => { x.packingLog.push({ id: 'PKx', baseBatchId: 'B6102-pxk3', kg: 10 }); }, 1],
  ['VP: DC row voided', x => { row(x, 'SHmwq8pk1f5o4rxn').voided = true; }, 1],
  ['VP: a 3rd batch on the DC row', x => { row(x, 'SHmwq8pk1f5o4rxn').batches.push({ lotId: 'PKy', kg: 1 }); }, 1],
  ['GP: more of the NPR26006 stock shipped since', x => { pk(x, 'PK2086-y43i').shipKg = 300; }, 2],
  ['GP: the NPR26006 run moved elsewhere', x => { pk(x, 'PK2086-y43i').movedOut = [{ moveId: 'PMV9', kg: 100 }]; }, 2],
  ['GP: COBO-2608-4613 line packed changed', x => { line(x, 'COBO-2608-4613', 'O43_2015-f9feL1').packed = 3650; }, 2],
  ['GP: NP26010 figure out of step with its runs', x => { bt(x, 'NP26010').packedKg = 17000; }, 2],
  ['GP: the 500 Kg run voided', x => { pk(x, 'PK6886-r3w7').void = true; }, 2]];
guards.forEach(([name, f, part]) => {
  const x = fresh(); f(x); const before = canon(x); b.fixDC5310V1(x);
  const vpDone = pk(x, 'PK6880-r0kx').baseBatchNo === 'VP26020', gpDone = pk(x, 'PK6886-r3w7').baseBatchNo === 'NPR26006';
  ok('guard: ' + name + ': that part does nothing', part === 1 ? !vpDone && !x.corrections.some(c => c.id === 'CRfix5310a') : !gpDone && !x.corrections.some(c => c.id === 'CRfix5310b'));
  ok('guard: ' + name + ': the other part still applies', part === 1 ? gpDone : vpDone);
  void before;
});
/* no state: nothing thrown */
ok('no state: returns quietly', (() => { try { b.fixDC5310V1(null); b.fixDC5310V1({}); return true; } catch (e) { return false; } })());
/* wiring */
ok('it runs on load, right after the DC 5305 correction', /fixDC5305V1\(s\); fixDC5310V1\(s\); (fixVT10507PartV1\(s\); )?healPRFlags\(s\);/.test(html));   /* 2026-12-11a: the VT10507 correction may follow it */
ok('the changelog entry tells people to print DC 5310 again', /ver:'2026-12-04a'[\s\S]{0,1200}Print DC 5310 again/.test(html));
report('fix5310a');

/* BUILD 2026-11-27i. A line whose packing runs were voided says so (D-389). Majid, PO 23214 Max Sulfur, 29 Nov 2026:
   after voiding the runs, the line showed "420 packed with no packing record" and blamed imported orders. Tahir ruled:
   Majid uses Bring packed back to its records, and the message names the voided runs. Run: node voidcause1127i.test.js */
const H = require('./harness.js'); const vm = require('vm'); const { ok, eq, report, grab, html } = H;
function box(pl, vr, gap) {
  const c = { console, String, JSON, Math, Object, Array, RegExp };
  vm.createContext(c);
  vm.runInContext(['qsEsc', 'lineCause'].map(grab).join('\n'), c);
  c.fmt = n => String(n); c.unitOf = () => 'Kg'; c.lineFacts = () => ({ gap: gap == null ? 420 : gap });
  c.state = { packingLog: pl || [], voidedRows: vr || [], corrections: [], audit: [], actionLog: [] };
  return c;
}
const o = { po: '23214' }, l = { id: 'L1', brand: 'Max Sulfur' };
let c = box([
  { id: 'P1', po: '23214', lid: 'L1', kg: 0, void: true, voidedKg: 300, voidedAt: '2026-11-26T09:00:00Z', voidedBy: 'Abdul Majid' },
  { id: 'P2', po: '23214', lid: 'L1', kg: 0, void: true, voidedKg: 120, voidedAt: '2026-11-27T09:00:00Z', voidedBy: 'Abdul Majid' },
  { id: 'P3', po: '99999', lid: 'L9', kg: 0, void: true, voidedKg: 50, voidedAt: '2026-11-28T09:00:00Z', voidedBy: 'X' }
]);
eq('2 voided runs are named, with kg, the latest date and who', c.lineCause(o, l), "2 packing runs on this line (420 Kg) were voided on 2026-11-27 by Abdul Majid. Voiding a run does not change the line's packed number. If the voided runs were never packed, use Bring packed back to its records.");
/* review fixes, 29 Nov 2026 */
c = box([], [{ list: 'packingLog', at: '2026-11-20T10:00:00Z', by: 'System', how: 'Duplicate repair on load', row: { po: '23214', lid: 'L1', kg: 420 } }]);
ok('a duplicate the load repair removed is not called a voided run', /No record in O2S shows how/.test(c.lineCause(o, l)));
c = box([{ id: 'P1', po: '23214', lid: 'L1', kg: 0, void: true, voidedKg: 10, voidedAt: '2026-11-26T09:00:00Z', voidedBy: 'Abdul Majid' }], [], 500);
ok('a small voided run does not explain a bigger gap: the other causes are still looked for', /No record in O2S shows how/.test(c.lineCause(o, l)));
c = box([{ id: 'P1', po: '23214', lid: 'L1', kg: 0, void: true, voidedKg: 400, voidedAt: '2026-11-26T09:00:00Z', voidedBy: 'Abdul Majid' }], [], 0);
ok('no gap (only packed over ordered): not blamed on voiding', /No record in O2S shows how/.test(c.lineCause(o, l)));
c = box([{ id: 'P1', po: '23214', lid: 'L1', kg: 10 }]);
ok('no voided run: the old text stays', /No record in O2S shows how/.test(c.lineCause(o, l)));
ok('nothing is saved', !/save\(\)/.test(grab('lineCause')));
ok('BUILD_ID 2026-11-27i or later', /var BUILD_ID='(?:2026-(11-(27[i-z]|2[89][a-z]|30[a-z])|12-\d\d[a-z])|20(?:2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])';/.test(html));
ok('changelog has 2026-11-27i', /ver:'2026-11-27i'/.test(html));
ok('system documentation carries D-389', /"id":"D-389"/.test(html));
report('voidcause1127i');

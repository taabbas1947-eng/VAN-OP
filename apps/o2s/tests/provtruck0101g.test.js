/* 2027-01-01g (D-536, W12): a lot released before its full test was named only on the Shipments card, not on the sheet
   where the truck is released. Run: node provtruck0101g.test.js */
const vm = require('vm');
const H = require('./harness.js');
const { ok, eq, report, grab, html } = H;
let src = '';
try { src = ['provRunLots', 'lotProvUnfit', 'runProvState', 'tsProvPts'].map(grab).join('\n'); } catch (e) { }
ok('the functions are in o2s.html', !!src);
if (src) {
  const lot = (id, extra) => Object.assign({ id, prov: {}, coa: { status: 'draft' } }, extra || {});
  const st = { batches: [{ id: 'B1', lots: [lot('L1')] }, { id: 'B2', lots: [lot('L2', { coa: { status: 'approved' } })] }, { id: 'B3', lots: [lot('L3', { prov: { unfit: 1 } })] }, { id: 'B4', lots: [lot('L4', { prov: { unfit: 1, ship: { D1: 1 } } })] }],
    packingLog: [1, 2, 3, 4].map(n => ({ id: 'R' + n, brand: 'Humate ' + n, brandBatchNo: 'HG' + n, baseBatchId: 'B' + n, prov: { lots: ['L' + n] } })).concat([{ id: 'R9', brand: 'Other' }]) };
  const s = { state: st, fmt: v => String(v), unitOf: () => 'Kg' };
  vm.createContext(s); vm.runInContext(src, s);
  const truck = (...ids) => [{ dispId: 'D1', po: '111', batches: ids.map(i => ({ lotId: i, kg: 500 })) }];
  const T = rows => s.tsProvPts(rows).map(p => p.t);
  eq('a pending lot is named with its batch, Kg and PO', T(truck('R1'))[0], 'Humic acid certificate still pending: Humate 1, batch HG1, 500 Kg on PO 111. No certificate goes with this truck.');
  eq('the same lot twice: 1 box, the Kg added', T(truck('R1', 'R1')).join(), 'Humic acid certificate still pending: Humate 1, batch HG1, 1000 Kg on PO 111. No certificate goes with this truck.');
  eq('certificate approved, or not a provisional lot: nothing', T(truck('R2', 'R9')).length, 0);
  ok('UNFIT and not decided says so', /^The lab found this lot UNFIT: Humate 3/.test(T(truck('R3'))[0]));
  st.batches[0].lots[0].prov.final = 1;
  eq('approved once, revised certificate open: not called HA pending', T(truck('R1'))[0], 'A revised certificate is not approved yet: Humate 1, batch HG1, 500 Kg on PO 111.');
  st.batches[0].lots[0].coa.status = 'failed';
  ok('and a revision that came back UNFIT says UNFIT', /^The lab found this lot UNFIT/.test(T(truck('R1'))[0]));
  eq('UNFIT but this truck was already let go with it: nothing', T(truck('R4')).length, 0);
  eq('a truck with no batch written: nothing', T([{ dispId: 'D1', po: '111' }]).length, 0);
}
ok('the Plant Manager\'s look-at-this-first list has them', /tsProvPts\(rows\)\.forEach\(add\); \}/.test(html));
ok('the reviewer sees them', /f\.step==='review'\?tsProvPts\(rows\)/.test(html));
process.exitCode = report('Release truck says when a result is pending (0101g)');

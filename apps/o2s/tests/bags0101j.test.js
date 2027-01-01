/* 2027-01-01j (D-539): Summarize added bags of different sizes; oldest packed forgot bags on a truck that had not left.
   Run: node bags0101j.test.js */
const vm = require('vm');
const H = require('./harness.js');
const { ok, eq, report, grab, html } = H;
const fld = { client: { t: 'dim' }, shipleft: { t: 'meas' }, bagsleft: { t: 'meas', oneSize: true, dp: 1 } };
const s = { rbMode: 'summary', rbGroup: ['client'], rbCols: ['client', 'shipleft', 'bagsleft'], rows: [], rbRows: () => s.rows, rbField: k => fld[k], rbDef: () => ({ fields: [] }), rbIsMeas: k => !!(fld[k] && fld[k].t === 'meas'), fmt: String };
vm.createContext(s); vm.runInContext(['rbResult', 'rbCellFmt', 'rbNumOut'].map(grab).join('\n'), s);
const row = (pack, left, bags) => ({ client: 'A', pack, shipleft: left, bagsleft: bags });
const G = rows => { s.rows = rows; return s.rbResult().rows[0].bagsleft; };
eq('1 size: added', G([row('20 Kg', 100, 5), row('20 Kg', 40, 2)]), 7);
eq('2 sizes: mixed', G([row('20 Kg', 100, 5), row('1 L', 4, 4)]), 'mixed');
eq('20 Kg and 20 L are 2 sizes', G([row('20 Kg', 100, 5), row('20 L', 20, 1)]), 'mixed');
eq('a line with nothing left does not make it mixed', G([row('20 Kg', 100, 5), row('1 L', 0, 0)]), 5);
eq('a line with no pack size: no total', G([row('20 Kg', 100, 5), row('', 10, null)]), null);
eq('mixed reads as mixed on screen and in CSV', s.rbCellFmt('bagsleft', 'mixed') + ',' + s.rbNumOut('bagsleft', 'mixed'), 'mixed,mixed');
ok('Bags left is marked as added for 1 size only', /\{k:'bagsleft',l:'Bags left',t:'meas',dp:1,noTot:true,oneSize:true\}/.test(html));
ok('the line above the table never totals a column that has no total', /filter\(function\(k\)\{return k!=='__count'&&!rbNoTot\(k\);\}\)\[0\]/.test(html));
const lines = [{ id: 'L', brand: 'X', packed: 100, dispatched: 40 }];
const w = { state: { orders: [{ po: '1', client: 'C', lines }], shipments: [] }, rbShipLeftOf: () => 500, lineCleared: () => 0, lineHeld: () => ({ kg: 0 }), partBagWait: () => 0, mvDiff: () => 9 };
vm.createContext(w); vm.runInContext(['mvWhStock'].map(grab).join('\n'), w);
const M = { view: '2027-01-01', packs: [{ id: 'P1', lid: 'L', kg: 40, ship: 40, d: '2026-11-01' }, { id: 'P2', lid: 'L', kg: 20, ship: 20, d: '2026-11-13' }, { id: 'P3', lid: 'L', kg: 40, ship: 0, d: '2026-12-20' }] };
const old = () => w.mvWhStock(M)[0].oldest;
eq('no truck: the oldest run with bags not shipped', old(), '2026-12-20');
w.state.shipments = [{ stage: 'truck_planned', batches: [{ lotId: 'P2', kg: 20 }] }];
eq('bags on a planned truck still count; runs long gone do not', old(), '2026-11-13');
w.state.shipments = [{ stage: 'truck_planned', voided: true, batches: [{ lotId: 'P2', kg: 20 }] }];
eq('a cancelled truck does not', old(), '2026-12-20');
process.exitCode = report('Bags of 1 size, and the oldest packed date (0101j)');

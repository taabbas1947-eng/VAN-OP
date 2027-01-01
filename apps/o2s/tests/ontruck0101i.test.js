/* 2027-01-01i (D-538): stock on a planned truck showed as waiting for QA in Search and in Packed, waiting to ship.
   Run: node ontruck0101i.test.js */
const vm = require('vm');
const H = require('./harness.js');
const { ok, eq, report, grab, html } = H;
const line = { id: 'L', brand: 'X', packed: 100, dispatched: 0 }, o = { po: '1', lines: [line] };
const s = { state: { shipments: [] }, rbShipLeftOf: () => 500, partBagWait: () => 0, lineCleared: () => 0, lineHeld: () => ({ kg: 0 }) };
vm.createContext(s); vm.runInContext(['lineOnTruckKg', 'cmdkSplit'].map(grab).join('\n'), s);
const S = () => { const t = s.cmdkSplit(o, line); return [t.ready, t.ontruck, t.awaitqa].join(); };
eq('no truck: all waiting for QA', S(), '0,0,100');
s.state.shipments = [{ po: '1', lid: 'L', kg: 60, stage: 'truck_planned' }];
eq('60 on a planned truck: not waiting for QA', S(), '0,60,40');
s.state.shipments = [{ po: '1', lid: 'L', kg: 60, stage: 'loading' }, { po: '1', lid: 'L', kg: 10, stage: 'loading', voided: true }];
eq('the same while loading; a cancelled truck does not count', S(), '0,60,40');
s.state.shipments = [{ po: '1', lid: 'L', kg: 500, stage: 'loading' }];
eq('never more than what is packed and waiting', S(), '0,100,0');
s.rbShipLeftOf = () => 100; s.lineCleared = () => 50; line.packed = 150;
s.state.shipments = [{ po: '1', lid: 'L', kg: 100, stage: 'loading' }];
eq('over-packed: the whole truck load shows, ready does not take its place', S(), '0,100,0');
ok('the first view of the report adds up: it has Held', /'waiting','ready','ontruck','awaitqa','held','partbag'\]/.test(html));
ok('the report has its own column', /\{k:'ontruck',l:'On a truck',t:'meas'\}/.test(html) && /ontruck:tr,awaitqa:Math\.max\(0,w-rd-hd-tr-pb\)/.test(html));
ok('Search shows the figure when there is one', /if\(s\.ontruck>0\.5\) nums\.splice/.test(html));
process.exitCode = report('Stock on a truck is not waiting for QA (0101i)');

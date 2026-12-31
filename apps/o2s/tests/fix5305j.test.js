/* BUILD 2026-11-29j. DC 5305: the 200 Kg of V-Ammonium Phosphate that went to Fahad Basraa on 18 Nov (D-390).
   Shoaib's email of 27 Nov; Tahir ruled 29 Nov: a one-off COO correction moves the record from COBO-2608-4613 and puts it
   on the existing DC 5305, no new DC. The fixture is the 29 Nov live snapshot's own records (phones and names of the
   driver blanked). The whole load sequence was also run on the full snapshot, twice (29-30 Nov): same result both times,
   no "What is wrong" on either line. Run: node fix5305j.test.js */
const H = require('./harness.js'); const vm = require('vm'); const fs = require('fs'); const { ok, eq, report, grab, html } = H;
const FX = fs.readFileSync(__dirname + '/fix5305-fixture.json', 'utf8');
const b = { console }; vm.createContext(b); vm.runInContext(grab('fixDC5305V1'), b);
const fresh = () => JSON.parse(FX);
const canon = x => JSON.stringify(x, (k, v) => (v && typeof v === 'object' && !Array.isArray(v)) ? Object.keys(v).sort().reduce((a, q) => (a[q] = v[q], a), {}) : v);
const line = (s, po, id) => s.orders.find(o => o.po === po).lines.find(l => l.id === id);
let s = fresh(); b.fixDC5305V1(s);
const A = line(s, 'COBO-2608-4613', 'O43_2015-f9feL13'), B = line(s, 'FRM-2611-2894', 'O97_6483-auqxL1');
eq('COBO-2608-4613 keeps 100 Kg packed', [A.packed, A.produced, A.dispatched].join(), '100,100,0');
eq('Fahad Basraa: 200 packed, dispatched and delivered', [B.packed, B.dispatched, B.delivered].join(), '200,200,200');
ok('the close of 24 Nov is kept and reopened with the true reason', B.shortClose.approvedAt && B.shortClose.reopenedAt && /Not outside stock/.test(B.shortClose.reopenedWhy));
const src = s.packingLog.find(p => p.id === 'PK2284-zvks'), mv = s.packingLog.find(p => p.id === 'PKfix5305-0');
eq('the source run drops to 100 Kg, still QA passed', [src.kg, src.insKg, src.shipKg].join(), '100,100,0');
ok('the moved run: 200 Kg on Fahad\'s line, shipped, batch AP26012, dates kept', mv.po === 'FRM-2611-2894' && mv.lid === B.id && mv.kg === 200 && mv.insKg === 200 && mv.shipKg === 200 && mv.baseBatchNo === 'AP26012' && mv.mfgDate === '2026-08-21' && mv.movedFrom.lotId === 'PK2284-zvks');
const dc = s.shipments.filter(x => String(x.dc) === '5305');
eq('DC 5305 now has 2 rows: V-Zinc 80 and V-Ammonium Phosphate 200', dc.map(x => x.brand + ' ' + x.kg).sort().join(' | '), 'V-Ammonium Phosphate 200 | V-Zinc 80');
const r = dc.find(x => x.id === 'SHfix5305L1');
ok('same truck, gate pass and delivery; marked revised; points at the moved run', r.dispId === 'DSPmwm46y7nvapita' && r.gatePass === 'GP-0227' && r.delivered === '2026-11-19' && r.dcRevised === 1 && r.batches[0].lotId === 'PKfix5305-0');
ok('no new DC number', dc.every(x => String(x.dc) === '5305'));
ok('the move, the correction, the audit and the action log are written once each', s.poMoves.length === 1 && s.corrections.length === 1 && s.audit.length === 1 && s.actionLog.length === 1);
const once = JSON.stringify(s); b.fixDC5305V1(s); eq('a second load changes nothing', JSON.stringify(s), once);
/* any record not as read on 29 Nov: nothing happens */
const tamper = [['the source run changed', x => { x.packingLog.find(p => p.id === 'PK2284-zvks').kg = 290; }],
  ['the source run already shipped', x => { x.packingLog.find(p => p.id === 'PK2284-zvks').shipKg = 10; }],
  ['Fahad\'s line reopened by someone', x => { line(x, 'FRM-2611-2894', 'O97_6483-auqxL1').shortClose.reopenedAt = 'x'; }],
  ['Fahad\'s line already has a truck row', x => { x.shipments.push({ id: 'S9', lid: 'O97_6483-auqxL1', kg: 200 }); }],
  ['the DC row was voided', x => { x.shipments[0].voided = true; }],
  ['COBO line already moved', x => { line(x, 'COBO-2608-4613', 'O43_2015-f9feL13').packed = 100; }]];
tamper.forEach(([n, f]) => { const t = fresh(); f(t); const before = JSON.stringify(t); b.fixDC5305V1(t); eq(n + ': nothing is changed', JSON.stringify(t), before); });
/* review fix, 30 Nov: a save clash kept only the DC row (or only the moved run); the next load finishes it, without doubling */
{ const full = fresh(); b.fixDC5305V1(full); const want = JSON.stringify(full);
  const t = fresh(); t.shipments.unshift(JSON.parse(JSON.stringify(full.shipments.find(x => x.id === 'SHfix5305L1'))));
  b.fixDC5305V1(t); eq('only the row was kept: the rest is made again, 1 row, same result', JSON.stringify(t), want);
  const u = fresh(); u.packingLog.unshift(JSON.parse(JSON.stringify(full.packingLog.find(p => p.id === 'PKfix5305-0'))));
  b.fixDC5305V1(u); eq('only the moved run was kept: the rest is made again, 1 run, same result', JSON.stringify(u), want); }
/* 30 Nov 2026, live: a save clash kept the new keys (the reopening, qcPass, dispatch and delivery dates) and rolled back the rest; the
   reopening then stopped the correction. The live partial state is rebuilt here: the next load must finish the correction. */
{ const full = fresh(); b.fixDC5305V1(full); const want = JSON.stringify(full);
  const t = fresh(); const L = line(t, 'FRM-2611-2894', 'O97_6483-auqxL1'), F = line(full, 'FRM-2611-2894', 'O97_6483-auqxL1');
  L.shortClose = JSON.parse(JSON.stringify(F.shortClose)); L.qcPass = F.qcPass; L.dispatchDate = F.dispatchDate; L.deliveredDate = F.deliveredDate; L.prodStart = F.prodStart; L.prodComplete = F.prodComplete;
  b.fixDC5305V1(t); eq('the live partial state of 30 Nov: the next load finishes the correction', canon(t), canon(full));
  const u = fresh(); line(u, 'FRM-2611-2894', 'O97_6483-auqxL1').shortClose.reopenedAt = 'x'; line(u, 'FRM-2611-2894', 'O97_6483-auqxL1').shortClose.reopenedBy = 'Saad Jamal';
  const before = JSON.stringify(u); b.fixDC5305V1(u); eq('reopened by a person: nothing is changed', JSON.stringify(u), before); }
ok('it runs on every load, after the DC 5264 repair', /restoreDC5264V1\(s\); fixDC5305V1\(s\);/.test(html));
ok('BUILD_ID 2026-11-29j or later', /var BUILD_ID='(?:2026-(11-(29[j-z]|30[a-z])|12-\d\d[a-z])|20(?:2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])';/.test(html));
ok('changelog has 2026-11-29j', /ver:'2026-11-29j'/.test(html));
ok('system documentation carries D-390', /"id":"D-390"/.test(html));
report('fix5305j');

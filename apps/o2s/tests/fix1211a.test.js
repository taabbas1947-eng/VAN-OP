/* BUILD 2026-12-11a. Max Zinc on PO 22867, run PK5052-rjfr (batch VT10507), part reversed (D-401). Tahir ruled 11 Dec 2026:
   Maxim is not lifting the rest; of 3,060 Kg, 2,400 Kg left on DC 5243 and the 660 Kg still at VAN go back to the batch, ready
   to pack again. The fixture is the live records' own ids and figures, read 11 Dec. Run: node fix1211a.test.js */
const H = require('./harness.js'); const vm = require('vm'); const fs = require('fs'); const { ok, eq, report, grab, html } = H;
const FX = fs.readFileSync(__dirname + '/fix1211-fixture.json', 'utf8');
const b = { console }; vm.createContext(b); vm.runInContext(grab('fixVT10507PartV1') + '\n' + grab('reconcileLotShipKgV1'), b);
/* as ensureState does on every load: reconcileLotShipKgV1 runs before the fix, then the fix */
const load = s => { b.reconcileLotShipKgV1(s); b.fixVT10507PartV1(s); };
const fresh = () => JSON.parse(FX);
const canon = x => JSON.stringify(x);
const pk = (s, id) => s.packingLog.find(p => p.id === id);
const bt = s => s.batches.find(x => x.id === 'B5021-z2r6');
const line = s => s.orders.find(o => o.po === '22867').lines.find(l => l.id === 'O58_2931-gxvsL6');
const live = p => p && !p.void && !p.reversed;
const sumB = s => s.packingLog.filter(p => live(p) && p.baseBatchId === 'B5021-z2r6').reduce((a, p) => a + p.kg, 0);
const sumL = s => s.packingLog.filter(p => live(p) && p.po === '22867' && p.lid === 'O58_2931-gxvsL6').reduce((a, p) => a + p.kg, 0);
const free = s => bt(s).lots[0].certifiedKg - bt(s).packedKg - (bt(s).disposedKg || 0);
const keep = s => canon([s.shipments, s.inspections, pk(s, 'PKMV5500-uopn-0'), pk(s, 'PK5374-6bdz'), pk(s, 'PK5436-zjot'), pk(s, 'PK7074-zv90')]);

/* 1. on the live records */
let s = fresh(); const before = keep(s);
eq('the fixture is live: run 3,060, batch 9,695 (= its runs), line 5,692 (= its runs), 2,205 free', [pk(s, 'PK5052-rjfr').kg, bt(s).packedKg, sumB(s), line(s).packed, sumL(s), free(s)].join(), '3060,9695,9695,5692,5692,2205');
s.corrections = []; load(s);
const p = pk(s, 'PK5052-rjfr');
eq('the run keeps 2,400 Kg: cleared 2,400, shipped 2,400, 600 packs of 4 Kg', [p.kg, p.insKg, p.shipKg, p.packs, p.packSize].join(), '2400,2400,2400,600,4');
ok('it is still a live run (not voided or reversed)', live(p));
eq('it records the 660 Kg (165 packs) it gave back', canon(p.partReversed.map(x => [x.id, x.kg, x.packs])), canon([['FIX1211', 660, 165]]));
ok('it carries a note people can read', /11 Dec 2026 \(D-401\)[\s\S]*660 Kg/.test(p.fixNote));
eq('its 540 Kg move to 22868 is unchanged', canon(p.movedOut), canon(fresh().packingLog[0].movedOut));
eq('batch VT10507 packed 9,035, equal to its runs', [bt(s).packedKg, sumB(s)].join(), '9035,9035');
eq('the 660 Kg are ready to pack again: 2,205 to 2,865 free', free(s), 2865);
eq('the batch made, its lot and its lab clearance are unchanged', [bt(s).producedKg, bt(s).lots[0].qty, bt(s).lots[0].certifiedKg, bt(s).status].join(), '11900,11900,11900,open');
eq('PO 22867 Max Zinc packed 5,032, equal to its runs; dispatched 2,400', [line(s).packed, sumL(s), line(s).dispatched, line(s).delivered].join(), '5032,5032,2400,2400');
eq('produced stays 5,692, as a reverse leaves it; ordered 8,000', [line(s).produced, line(s).ordered].join(), '5692,8000');
eq('DC 5243, the 16 Oct inspection and every other run are untouched', keep(s), before);
eq('1 entry each in the corrections register, the audit and the action log', [s.corrections.length, s.audit.length, s.actionLog.length].join(), '1,1,1');
const c = s.corrections[0];
eq('the register entry: a COO reverse of the packing run, with the figures', [c.id, c.op, c.byRole, c.entityType, c.entityId, c.changes.map(x => x.before + '>' + x.after).join(' ')].join('|'), 'CRfix1211|REVERSE|COO|packingLot|PK5052-rjfr|3,060>2,400 765>600 5,692>5,032 9,695>9,035');
ok('the register entry says why', /Maxim is not lifting[\s\S]*D-401/.test(c.reason));

/* 2. a second load changes nothing */
const once = canon(s); load(s); eq('a second load changes nothing', canon(s), once);

/* 3. the team reverses the 2,632 Kg run of 24 Nov first: it still applies, from the runs */
{ const x = fresh(); const q = pk(x, 'PK7074-zv90'); q.reversed = true; q.insKg = 0; bt(x).packedKg -= 2632; line(x).packed -= 2632;
  load(x);
  eq('2,632 reversed first: batch 6,403 and line 2,400, each equal to its runs', [bt(x).packedKg, sumB(x), line(x).packed, sumL(x)].join(), '6403,6403,2400,2400');
  eq('and the register says what really changed', x.corrections[0].changes.map(c => c.before + '>' + c.after).join(' '), '3,060>2,400 765>600 3,060>2,400 7,063>6,403');
  eq('and the run is 2,400', pk(x, 'PK5052-rjfr').kg, 2400); }

/* 4. the team reverses the 2,632 Kg run after it: the next load changes nothing */
{ const x = fresh(); load(x); const q = pk(x, 'PK7074-zv90'); q.reversed = true; q.insKg = 0; bt(x).packedKg -= 2632; line(x).packed -= 2632;
  const was = canon(x); load(x); eq('2,632 reversed after it: the next load changes nothing', canon(x), was); }

/* 5. a save clash kept part of it: the next load finishes it, same as whole */
{ const t = fresh(); load(t);
  const u = fresh(); const pu = pk(u, 'PK5052-rjfr'); pu.kg = 2400; pu.insKg = 2400; pu.packs = 600;   /* the run kept, batch and line not */
  load(u);
  eq('a part-kept correction is finished by the next load, same as whole', canon(u), canon(t));
  const v = fresh(); bt(v).packedKg = 9035; load(v);   /* the batch kept, the rest not */
  eq('the other way round too', canon(v), canon(t)); }

/* 6. guards: any other figure, it does nothing */
const guards = [
  ['a truck now loading 400 Kg more of this line', x => { x.shipments.push({ id: 'SHx', po: '22867', lid: 'O58_2931-gxvsL6', brand: 'Max Zinc', kg: 400, stage: 'loading', dispId: 'x' }); }],
  ['the run voided', x => { pk(x, 'PK5052-rjfr').void = true; }],
  ['the run reversed', x => { pk(x, 'PK5052-rjfr').reversed = true; }],
  ['the run on QA hold', x => { pk(x, 'PK5052-rjfr').qaHold = true; }],
  ['the run another size', x => { pk(x, 'PK5052-rjfr').kg = 3000; }],
  ['the run moved again', x => { pk(x, 'PK5052-rjfr').movedOut.push({ moveId: 'PMV9', kg: 100 }); }],
  ['the 16 Oct inspection withdrawn', x => { x.inspections[0].superseded = { at: 'x' }; }],
  ['DC 5243 voided', x => { x.shipments[0].voided = true; }],
  ['DC 5243 took another figure', x => { x.shipments[0].batches[0].kg = 2000; }],
  ['batch figure out of step with its runs', x => { bt(x).packedKg = 9700; }],
  ['line figure out of step with its runs', x => { line(x).packed = 5700; }],
  ['the batch has less made than packed', x => { bt(x).producedKg = 9000; }],
  ['the batch closed', x => { bt(x).status = 'closed'; }],
  ['the batch reconciled', x => { bt(x).reconciled = true; }],
  ['the run on complaint hold', x => { x.complaints = [{ id: 'C1', contain: { rows: [{ kind: 'hold', lotId: 'PK5052-rjfr' }] } }]; }]];
guards.forEach(([name, f]) => { const x = fresh(); f(x); b.reconcileLotShipKgV1(x); const was = canon(x); b.fixVT10507PartV1(x); eq('guard: ' + name + ': nothing changes', canon(x), was); });
/* the every-load routine keeps shipped at 2,400 on DC 5243's exact batch lines, before and after */
{ const x = fresh(); b.reconcileLotShipKgV1(x); eq('before: the every-load routine leaves shipped 2,400 on the run, 0 on the 24 Nov run', [pk(x, 'PK5052-rjfr').shipKg, pk(x, 'PK7074-zv90').shipKg].join(), '2400,0');
  load(x); load(x); eq('after 2 loads: run 2,400 Kg, cleared 2,400, shipped 2,400', [pk(x, 'PK5052-rjfr').kg, pk(x, 'PK5052-rjfr').insKg, pk(x, 'PK5052-rjfr').shipKg].join(), '2400,2400,2400'); }
ok('no state: returns quietly', (() => { try { b.fixVT10507PartV1(null); b.fixVT10507PartV1({}); return true; } catch (e) { return false; } })());

/* 7. wiring */
ok('it runs on load, right after the DC 5310 correction', /fixDC5310V1\(s\); fixVT10507PartV1\(s\); healPRFlags\(s\);/.test(html));
ok('the changelog entry says the 660 Kg are ready to pack again', /ver:'2026-12-11a'[\s\S]{0,900}660 Kg[\s\S]{0,400}ready to pack/.test(html));
report('fix1211a');

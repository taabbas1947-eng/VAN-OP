/* 2027-01-01c (D-532, W8): What to make counts every base a line may be packed from, and shows each line's share.
   Run: node wtm2base0101c.test.js */
const vm = require('vm');
const H = require('./harness.js');
let pass = 0, fail = 0; const fails = [];
const ok = (n, c, x) => c ? pass++ : (fail++, fails.push(n + (x ? '  [' + x + ']' : '')));
const eq = (n, g, w) => ok(n, g === w, 'got ' + JSON.stringify(g) + ' want ' + JSON.stringify(w));
const html = H.html; const grab = H.grab;
const TODAY = '2027-01-01';
let SRC = '';
try {
  SRC = (html.match(/var PL_STUCK_NO_OUTPUT_DAYS=[^;]+;/) || [''])[0] + '\n' + ['calDays','lineShortClosed','_plPackedOf','plBatchMove','_plDay','plBatchFacts','_plLineOf','plLineWantsBase','plOpenLines','lineShortRequested','batchClearedKg','plBaseLabKg','plShareKey','plBaseShare','lineBases','baseStockKg','wtmBase','wtmBaseWhy','qsEsc','_pe','_plLineOrder','_plAlloc','_plReadyOrder','plBasesReady','plLineReady','plLineLabKg','plLineTotals','_plFirstOk','batchNpLast','batchNpMark','npLong','npShort','npAddDays','_plM','plBaseReady','_plBaseReady0','plClientPOs','lineWaitMark','lineWaitClient','lineWaitOver','plLinePack','packLineOwes','_plCarrier','plBatchClass','rmAllows','baseLastOutput','baseStallStart','plStuckJob','plLineOwnReady','plLineOwnStuck','plLineBaseItems','packFmt','packSizeOf','packSizeTxt','runBulkFor'].map(n => grab(n)).join('\n')
    + "\nvar _plMemo=null; function poReturnOpen(){ return false; } function unitOf(){ return 'L'; } function seedPackForBrand(){ return 0; }\n" + (html.match(/var STUCK_JOB_SINCE='[^']+';/) || [''])[0];
} catch (e) { SRC = ''; }
ok('the 2-base count is in o2s.html', !!SRC && /function _plAlloc\(/.test(html) && /function lineBases\(/.test(html));
const BM = { 'Max Amino': { base: 'Liquid Bio Stimulant', also: ['Amino Acid'] }, 'Tornado-': { base: 'Liquid Bio Stimulant', also: ['Amino Acid'] }, 'Tornado X': { base: 'Amino Acid', also: [] }, 'LBS': { base: 'Liquid Bio Stimulant', also: [] } };
function box(state) {
  const s = { console, Date, Math, JSON, Object, Array, String, SEED: { brandMap: BM },
    fmt: n => Math.round(n).toLocaleString('en-US'), localDateOf: d => String(d).slice(0, 10), evToday: () => TODAY,
    lineBucket: (o, l) => (l.delivered >= l.ordered - 0.5 ? 'Delivered' : 'Production'), batchStage: b => 'pack',
    batchPackableKg: b => Math.max(0, (+b.producedKg || 0) - (+b.packedKg || 0) - (+b.disposedKg || 0)),
    batchPackNow: b => !b.voided && !b.pool && ((+b.producedKg || 0) - (+b.packedKg || 0) - (+b.disposedKg || 0)) > 0.5 && !b._lab,
    plCanAct: () => true, may: () => true, canView: () => true };
  s.state = Object.assign({ batches: [], orders: [], shiftEntries: [], packingLog: [] }, state || {});
  s.globalThis = s; vm.createContext(s); if (SRC) vm.runInContext(SRC, s); return s;
}
const lot = (q, st) => ({ qty: q, coa: st ? { status: st, approvedDate: '2026-10-01' } : null });
const B = (id, base, kg, ok1, x) => Object.assign({ id, batchNo: id, kind: 'bulk', status: 'closed', stockKept: true, base, plannedKg: kg, producedKg: kg, packedKg: 0, disposedKg: 0, openedDate: '2026-09-01', lots: [{ qty: kg, coa: { status: 'approved', approvedDate: ok1 } }] }, x || {});
const ord = (po, rec, lines, x) => Object.assign({ id: 'O' + po, po, client: 'Maxim', received: rec, acknowledged: true, lines }, x || {});
const ln = (id, brand, ordered, x) => Object.assign({ id, brand, base: BM[brand].base, ordered, packed: 0, delivered: 0, rmStatus: 'full', rmReady: '2026-12-04' }, x || {});
const key = (s, po, id) => { const o = s.state.orders.find(x => x.po === po); return s.plShareKey(o, o.lines.find(l => l.id === id)); };

const two = (id, po, rec, kg, x) => ord(po, rec, [ln(id, 'Max Amino', kg)], x);
const text = h => String(h).replace(/<[^>]+>/g, '').replace(/ +/g, ' ');
const row = (s, po) => { const o = s.state.orders.find(x => x.po === po); const b = s.wtmBase(o, o.lines[0]); const w = s.wtmBaseWhy(b, 'Kg'); return { b, w: w, t: text(w.why), btn: (w.pack ? 'pack' : '') + (w.make ? '+make' : '') }; };
ok('the functions load', !!SRC);
if (SRC) {
  { const s = box({ batches: [B('AM26002', 'Amino Acid', 1000, '2026-10-01')], orders: [two('a', 'PO-A', '2026-09-01', 600), two('b', 'PO-B', '2026-10-01', 600)] });
    const A = row(s, 'PO-A'), Bb = row(s, 'PO-B');
    eq('stock only in the second base: counted', [A.b.packable, Bb.b.packable].join(), '1000,1000');
    eq('the older order: covered in full, Pack', [/^Base ready: 600 of 600 to pack \(Amino Acid 600\)/.test(A.t), A.btn].join(), 'true,pack');
    eq('the next one: what is left, the shortage, Pack and Make', [/^400 of 600 Kg ready for this order, 200 short \(Amino Acid 400\)/.test(Bb.t), Bb.btn].join(), 'true,pack+make');
    ok('both say how much is ready in all', /Liquid Bio Stimulant or Amino Acid: 1,000 Kg ready in all \(shared\)/.test(A.t) && /1,000 Kg ready in all/.test(Bb.t)); }
  { const s = box({ batches: [B('AM26002', 'Amino Acid', 600, '2026-10-01')], orders: [two('a', 'PO-A', '2026-09-01', 600), two('b', 'PO-B', '2026-10-01', 600)] });
    const Bb = row(s, 'PO-B');
    eq('all taken by an order ahead: said so, Pack still offered (15 Oct), Make offered', [/^Nothing left for this order, 600 short/.test(Bb.t), Bb.btn].join(), 'true,pack+make'); }
  { const s = box({ batches: [], orders: [two('a', 'PO-A', '2026-09-01', 600)] }), A = row(s, 'PO-A');
    eq('nothing in either base: short, both named, Make only', [A.t, A.btn].join(' | '), 'Base short · Liquid Bio Stimulant or Amino Acid: none ready | +make'); }
  { const s = box({ batches: [B('AM26002', 'Amino Acid', 1000, '2026-10-01')], orders: [two('a', 'PO-A', '2026-09-01', 600, { acknowledged: false })] }), A = row(s, 'PO-A');
    eq('a PO not yet in the count: the total, no share, Pack', [!A.b.share, /^Base ready · Liquid Bio Stimulant or Amino Acid: ~1,000 Kg to pack \(shared\)/.test(A.t), A.btn].join(), 'true,true,pack'); }
}
if (SRC) {
  { const s = box({ batches: [B('AM26002', 'Amino Acid', 600, '2026-10-01'), B('PR1', 'Amino Acid', 0, null, { status: 'open', plannedKg: 50, producedKg: 0, lots: [] })], orders: [two('a', 'PO-A', '2026-09-01', 600), two('b', 'PO-B', '2026-10-01', 600)] });
    const Bb = row(s, 'PO-B');
    eq('a small running batch does not hide a big shortage', Bb.btn, 'pack+make');
    ok('...and an order with none of the ready base is marked so', Bb.w.none === true && !row(s, 'PO-A').w.none); }
  { const s = box({ batches: [B('PR1', 'Amino Acid', 0, null, { status: 'open', plannedKg: 50, producedKg: 0, lots: [] })], orders: [two('a', 'PO-A', '2026-09-01', 5000)] }), A = row(s, 'PO-A');
    eq('running, not enough: the gap said, Make offered', [/4,950 more than the running batches will make/.test(A.t), A.btn].join(), 'true,+make'); }
  { const s = box({ batches: [B('AM26002', 'Amino Acid', 600, '2026-10-01')], orders: [two('a', 'PO-A', '2026-09-01', 600, {})] });
    s.state.orders[0].lines[0].shortClose = { requestedAt: '2026-12-31T08:00:00Z' }; const A = row(s, 'PO-A');
    eq('close short asked: said, no button', [/^Close short asked/.test(A.t), A.btn, A.w.blocked].join(), 'true,,true'); }
}
ok('the product card takes its button from a row that has a share', /x\._head=x\._none\?act\.replace\(/.test(html) && /g\.act=pick\?pick\._head:''/.test(html));
ok('What to make uses it', /var bs=\(!direct\|\|hybrid\)\?wtmBase\(o,l\):null;/.test(html) && /var w=wtmBaseWhy\(x\.bs,unitOf\(x\.brand\)\)/.test(html));
console.log('\nWhat to make counts both bases (0101c): ' + pass + ' passed, ' + fail + ' failed'); fails.forEach(f => console.log('  FAIL  ' + f)); process.exitCode = fail ? 1 : 0;

/* BUILD 2026-12-04f (D-398). Production counts both bases (Tahir: Rule 2 of 2 Nov 2026; 4 Dec 2026: "Yes, both").
   Order lines that can use only 1 base take their share first; lines that can use 2 bases (Also packed from) share what is
   left, oldest PO first, main base first. A short 2-base line asks for its main base and names the other. The Pack sheet,
   the Run sheet and Correct a record list the batches of both bases, oldest batch first.
   The first case is live as read on 4 Dec. Run: node both04f.test.js */
const vm = require('vm');
const H = require('./harness.js');
let pass = 0, fail = 0; const fails = [];
const ok = (n, c, x) => c ? pass++ : (fail++, fails.push(n + (x ? '  [' + x + ']' : '')));
const eq = (n, g, w) => ok(n, g === w, 'got ' + JSON.stringify(g) + ' want ' + JSON.stringify(w));
const html = H.html; const grab = H.grab;
const TODAY = '2026-12-04';
let SRC = '';
try {
  SRC = (html.match(/var PL_STUCK_NO_OUTPUT_DAYS=[^;]+;/) || [''])[0] + '\n' + ['calDays','lineShortClosed','_plPackedOf','plBatchMove','_plDay','plBatchFacts','_plLineOf','plLineWantsBase','plOpenLines','lineShortRequested','batchClearedKg','plBaseLabKg','plShareKey','plBaseShare','lineBases','_plLineOrder','_plAlloc','_plReadyOrder','plBasesReady','plLineReady','plLineLabKg','plLineTotals','_plFirstOk','batchNpLast','batchNpMark','npLong','npShort','npAddDays','_plM','plBaseReady','_plBaseReady0','plClientPOs','lineWaitMark','lineWaitClient','lineWaitOver','plLinePack','packLineOwes','_plCarrier','plBatchClass','rmAllows','baseLastOutput','baseStallStart','plStuckJob','plLineOwnReady','plLineOwnStuck','plLineBaseItems','packFmt','packSizeOf','packSizeTxt','runBulkFor'].map(n => grab(n)).join('\n')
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
const live = () => box({ batches: [B('BS26002', 'Liquid Bio Stimulant', 420, '2026-10-24'), B('LBS26001', 'Liquid Bio Stimulant', 500, '2026-09-28')],
  orders: [ord('Maxim Old POs', '2026-07-01', [ln('a', 'Max Amino', 300)]), ord('22867', '2026-09-11', [ln('b', 'Max Amino', 500)]), ord('22868', '2026-09-11', [ln('c', 'Max Amino', 500)])] });

if (SRC) {
  /* 1. live, 4 Dec: Amino Acid empty, Liquid Bio Stimulant 920; oldest PO first */
  { const s = live(), a = s._plAlloc();
    eq('live: Maxim Old POs 300 covered, 22867 500 covered, 22868 120 covered', ['Maxim Old POs|a', '22867|b', '22868|c'].map(k => { const [p, i] = k.split('|'); return Math.round(a[key(s, p, i)].ready); }).join(','), '300,500,120');
    eq('lineBases: main base first, then Also packed from', s.lineBases(s.state.orders[0].lines[0]).join('+'), 'Liquid Bio Stimulant+Amino Acid');
    const o = s.state.orders[2], l = o.lines[0], it = s.plLineBaseItems(o, l);
    eq('live: 22868 gets Pack from base and a run for the 380 short', it.map(x => x.label + (x.restKg != null ? ':' + Math.round(x.restKg) : '')).join(', '), 'Pack from base, Open Production:380, Stuck at packing');
    const o1 = s.state.orders[1]; eq('live: 22867 is covered: no run card (Stuck at packing is true: nothing packed since September)', s.plLineBaseItems(o1, o1.lines[0]).map(x => x.label).join(), 'Pack from base,Stuck at packing');
    eq('the ready list is both bases, oldest cleared first', s.plLineReady(l).batches.map(b => b.batchNo).join(), 'LBS26001,BS26002');
    const t = s.plLineTotals(l); eq('the totals cover both bases and each line once', [t.bases.join('+'), Math.round(t.ready), Math.round(t.need), t.n].join('|'), 'Liquid Bio Stimulant+Amino Acid|920|1300|3'); }
  /* 2. the 2 Nov page, example A: a plain Tornado order (only Amino Acid) takes its share first */
  { const s = box({ batches: [B('AM26002', 'Amino Acid', 627, '2026-10-01'), B('BS26002', 'Liquid Bio Stimulant', 500, '2026-10-24'), B('LBS26001', 'Liquid Bio Stimulant', 500, '2026-09-28')],
      orders: [ord('Maxim Old POs', '2026-07-01', [ln('a', 'Max Amino', 300, { base: 'Amino Acid' })]), ord('22867', '2026-09-11', [ln('b', 'Max Amino', 500, { base: 'Amino Acid' })]), ord('22868', '2026-09-11', [ln('c', 'Max Amino', 500, { base: 'Amino Acid' })]), ord('T1', '2026-11-01', [ln('t', 'Tornado X', 200)])] });
    s.SEED.brandMap = Object.assign({}, BM, { 'Max Amino': { base: 'Amino Acid', also: ['Liquid Bio Stimulant'] } });
    const a = s._plAlloc();
    eq('example A: the 1-base Tornado order is covered from Amino Acid first', Math.round(a[key(s, 'T1', 't')].ready), 200);
    eq('example A: Max Amino takes the other 427 of Amino Acid, then 873 of Liquid Bio Stimulant', ['a', 'b', 'c'].reduce((x, i) => { const f = a[key(s, i === 'a' ? 'Maxim Old POs' : (i === 'b' ? '22867' : '22868'), i)].from; return [x[0] + (f['Amino Acid'] || 0), x[1] + (f['Liquid Bio Stimulant'] || 0)]; }, [0, 0]).map(Math.round).join(','), '427,873');
    eq('example A: nothing short', ['Maxim Old POs|a', '22867|b', '22868|c', 'T1|t'].map(k => { const [p, i] = k.split('|'); const v = a[key(s, p, i)]; return Math.round(v.rem - v.ready); }).join(','), '0,0,0,0');
    eq('main base first: the oldest Max Amino line takes Amino Acid', Math.round(a[key(s, 'Maxim Old POs', 'a')].from['Amino Acid']), 300); }
  /* 3. example B: a Liquid Bio Stimulant order of 600 (1 base) takes its share first; 22868 waits 273 */
  { const s = box({ batches: [B('AM26002', 'Amino Acid', 627, '2026-10-01'), B('BS26002', 'Liquid Bio Stimulant', 500, '2026-10-24'), B('LBS26001', 'Liquid Bio Stimulant', 500, '2026-09-28')],
      orders: [ord('Maxim Old POs', '2026-07-01', [ln('a', 'Max Amino', 300, { base: 'Amino Acid' })]), ord('22867', '2026-09-11', [ln('b', 'Max Amino', 500, { base: 'Amino Acid' })]), ord('22868', '2026-09-11', [ln('c', 'Max Amino', 500, { base: 'Amino Acid' })]), ord('L1', '2026-11-01', [ln('x', 'LBS', 600)])] });
    s.SEED.brandMap = Object.assign({}, BM, { 'Max Amino': { base: 'Amino Acid', also: ['Liquid Bio Stimulant'] } });
    const a = s._plAlloc();
    eq('example B: the 1-base order is covered', Math.round(a[key(s, 'L1', 'x')].ready), 600);
    eq('example B: 22868 is the one that waits, 273 short', Math.round(a[key(s, '22868', 'c')].rem - a[key(s, '22868', 'c')].ready), 273); }
  /* 4. the base with the lab comes after all ready stock, main base first */
  { const s = live(); s.state.batches.push(B('AMLAB', 'Amino Acid', 200, '', { _lab: true, status: 'open', lots: [{ qty: 200, coa: { status: 'pending' } }] }));
    const a = s._plAlloc(); eq('lab stock of the 2nd base covers 22868 after the ready stock', [Math.round(a[key(s, '22868', 'c')].ready), Math.round(a[key(s, '22868', 'c')].lab)].join(), '120,200'); }
  /* 5. a line asked to close short takes no share; a 1-base world is unchanged */
  { const s = live(); s.state.orders[0].lines[0].shortClose = { requestedAt: '2026-12-01' }; const a = s._plAlloc();
    ok('asked to close short: no share, the next lines get it', !a[key(s, 'Maxim Old POs', 'a')] && Math.round(a[key(s, '22868', 'c')].ready) === 420); }
  { const s = box({ batches: [B('N1', 'NPK', 3000, '2026-10-01', { base: 'NPK' })], orders: [ord('P1', '2026-08-01', [{ id: 'L1', brand: 'E', base: 'NPK', ordered: 2000, packed: 0, delivered: 0 }]), ord('P2', '2026-08-02', [{ id: 'L2', brand: 'E', base: 'NPK', ordered: 2000, packed: 0, delivered: 0 }])] });
    const a = s._plAlloc(); eq('1 base, as before: oldest PO first', [a[key(s, 'P1', 'L1')].ready, a[key(s, 'P2', 'L2')].ready].join(), '2000,1000'); }
  /* 6. Run sheet: bulk of both bases, oldest first */
  { const s = live(); s.state.batches.push(B('AM9', 'Amino Acid', 50, '2026-08-01')); eq('Run sheet lists both bases, oldest first', s.runBulkFor(s.state.orders[2].lines[0]).map(b => b.batchNo).join(), 'AM9,LBS26001,BS26002'); }
  /* 7. Plant: a batch of the main base sees its lines; a 2nd-base batch counts a 2-base line only for what the count takes from it */
  { const s = live(); const c = s.plBatchClass(s.state.batches[1]); ok('a Liquid Bio Stimulant batch sees the Max Amino lines waiting', !c || c.k !== 'held'); }
  { const s = live(); s.state.batches.push(B('AM9', 'Amino Acid', 50, '2026-08-01'));
    eq('review: a 2nd-base batch counts a 2-base line only for what it gives (22868 gets the 50 Amino Acid)', s.plOpenLines('Amino Acid').map(x => x.o.po + ':' + Math.round(x.rem)).join(), '22868:50');
    s.state.batches[0].producedKg = 2000; s._plMemo = null; vm.runInContext('_plMemo=null', s);
    eq('review: with Liquid Bio Stimulant covering all, Amino Acid has no line counted (held, not stuck twice)', s.plOpenLines('Amino Acid').length, 0);
    const t = s.plLineTotals(s.state.orders[0].lines[0]); eq('review: the totals count each line once', t.n, 3); }
  /* 8. the stall clock looks at both bases */
  { const s = live(); s.state.batches[0].kind = 'bulk'; s.state.batches = [B('AM9', 'Amino Acid', 50, '2026-08-01')]; s.state.shiftEntries = [{ batchId: 'AM9', date: '2026-11-20', kg: 50 }];
    eq('review: output on the 2nd base starts the stall clock', s.baseStallStart(s.state.orders[2], s.state.orders[2].lines[0]), '2026-11-20'); }
}
/* 8. Pack sheet: both bases on the list, labelled, either may be picked */
{ let src = ''; try { src = ['openPackBase', 'packBaseList', 'packPickBase', 'packBagReset', 'packBasePickable', 'plBasesReady', '_plReadyOrder', 'plBaseReady'].map(n => grab(n)).join('\n'); } catch (e) {}
  const s = box({ batches: [B('LBS26001', 'Liquid Bio Stimulant', 500, '2026-09-28'), B('AM9', 'Amino Acid', 50, '2026-08-01')] });
  Object.assign(s, { evToday: () => TODAY, renderPackModal() {}, $: () => ({ classList: { add() {} } }), _plM: () => ({ ready: {} }), _plBaseReady0: base => { const bs = s.state.batches.filter(b => b.base === base); return { batches: bs, kg: bs.reduce((a, b) => a + b.producedKg, 0), first: '' }; } });
  vm.runInContext(src.replace(/function _plBaseReady0[\s\S]*$/, '') + '\nvar packForm=null;', s);
  s.openPackBase('Liquid Bio Stimulant', ['Liquid Bio Stimulant', 'Amino Acid']);
  eq('Pack sheet lists both bases, oldest batch first', s.packBaseList('Liquid Bio Stimulant', null).map(b => b.batchNo).join(), 'AM9,LBS26001');
  s.packPickBase('AM9'); eq('a batch of the 2nd base may be picked', s.packForm ? s.packForm.bid : vm.runInContext('packForm.bid', s), 'AM9');
  s.openPackBase('Liquid Bio Stimulant'); vm.runInContext("packPickBase('AM9')", s); eq('a 1-base sheet still refuses another base', vm.runInContext('packForm.bid', s), ''); }
/* 9. wiring and text */
ok('review: Correct a record writes the base of the batch picked', /base:\(b&&b\.base\)\|\|l\.base,brand:l\.brand/.test(grab('dfSubmitPacking')));
ok('review: a brand change on the Pack sheet clears the 2-base list and a batch of the other base', /if\(packForm\.bases\)\{ packForm\.bases=null;/.test(grab('renderPackModal')));
ok('review: Pack refuses a base batch the line may not be packed from', /lineBases\(_l\)\.indexOf\(b\.base\)<0/.test(grab('doPack')));
ok('Pack from base opens the sheet on every base of the line', /openPackBase\(l\.base,bs\)/.test(grab('openPackFromBase')));
ok('the Pack sheet labels each batch with its base when there are 2', /packForm\.bases\?\(' · '\+\(x\.base/.test(grab('packBaseField')));
ok('picking a 2-base PO line on a base sheet lists both bases', /packForm\.bases=_lb\.length>1\?_lb:null/.test(grab('packPickPO')));
ok('a short 2-base card asks for its main base and names the other', /Make <b>'\+_tdEsc\(one\.l\.base\)\+'<\/b>\. '\+_tdEsc\(_bt\.bases\.slice\(1\)\.join\(', '\)\)\+' can also be used for '/.test(grab('tdCardHTML')));
ok('Correct a record offers the batches of both bases', /lineBases\(l\)/.test(grab('dfBatchSelect')) && /dfBatchSelect\(_pfl&&_pfl\.base,_pfl\)/.test(html));
ok('the stuck decision counts both bases', /rd=plLineReady\(l\)/.test(grab('renderStuckDecision')));
ok('Guide: How much base is ready, 2 bases (12-04f)', /var _n04f=\{/.test(grab('guideMyJob')) && /can use only 1 base take their share of the ready base first/.test(grab('guideRules')));
ok('changelog and build', /ver:'2026-12-04f'/.test(html) && ((/var BUILD_ID='([^']+)'/.exec(html) || [])[1] || '') >= '2026-12-04f');   /* 5 Dec: 04f or any later build */
console.log('\nBoth bases counted (2026-12-04f, D-398): ' + pass + ' passed, ' + fail + ' failed'); fails.forEach(f => console.log('  FAIL  ' + f));
process.exitCode = fail ? 1 : 0;

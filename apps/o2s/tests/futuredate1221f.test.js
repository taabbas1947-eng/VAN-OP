/* 21 Dec 2026 - D-443, build 2026-12-21f (Tahir: "Yes, add it", after A16 / D-442).
   Correct a record -> Add missing production (bulk and against a PO) refuses a date after today,
   as Add missing packing does; a Night shift may carry tomorrow. The Fix sheet's Record a packing run
   gets the same check (run in linefix.test.js). The date boxes of both offer tomorrow at most.
   The real dfSubmitProduction and dfFormHtml run here. Run: node futuredate1221f.test.js */
const H = require('./harness.js');
const vm = require('vm');
const { ok, eq, report, grab, html } = H;
const g = n => { try { return grab(n); } catch (e) { return ''; } };
const REAL = ['evToday', 'evTomorrow', 'dfDateRefusal21e', 'dfSubmitProduction', 'dfProdBatch', 'dfProdBatches', 'dfProdBatchHTML', 'dfProdLot', 'bpDone', 'bpName', 'bpSub', 'bpSort', 'bpBtn', 'bpAsk', 'bpStop', '_bnoKey', 'fyKey', 'dfFormHtml', '_pe'].map(g).join('\n');

function sandbox(form) {
  const sb = { console, toasts: [], _n: 0, TODAY: new Date('2026-12-21T05:00:00Z'), fmt: String, DF_OFF_MSG: 'off', BULK_BASES: ['Potassium Humate'],
    dfOn: () => true, dfMay: () => true, dfReasonOk: () => true, screenEditOK: () => true, dfWho: () => '',
    recordBackfill: () => { sb.backfilled = (sb.backfilled || 0) + 1; }, save: () => { sb.saved = 1; }, dfBack: () => {}, render: () => {},
    nid: p => p + (++sb._n), _uid: p => p + (++sb._n), dfHead: t => '<h3>' + t + '</h3>', dfPOSelect: () => '', dfLineSelect: () => '', dfReasonField: () => '',
    dfForm: Object.assign({ kind: 'bulk', base: 'Potassium Humate', qty: 500, shift: 'Morning', incharge: 'Faisal Nadeem', reason: 'missed entry', pbNew: true, pbNo: 'HG26001' /* 2026-12-25f: the batch is asked */ }, form),
    state: { role: 'Plant Manager', currentUser: { name: 'Fahim' }, masters: { shifts: ['Morning', 'Evening', 'Night'], incharges: ['Faisal Nadeem'] },
      productionLog: [], batches: [], orders: [{ id: 'O', po: 'P1', lines: [{ id: 'L', brand: 'Enrich', base: 'Potassium Humate', ordered: 1000, produced: 0, packed: 0 }] }] } };
  Object.assign(sb, { qsEsc: String, tinyDay: String, batchOwnerInFY: () => null, batchNearGate: () => '', validateBatchNo: () => true });
  sb.toast = m => { sb.toasts.push(m); return undefined; };
  vm.createContext(sb); vm.runInContext(REAL, sb); return sb; }
const run = f => { const sb = sandbox(f); vm.runInContext('dfSubmitProduction()', sb); return sb; };

{ const sb = run({ date: '2026-12-22' });
  eq('Add missing production (bulk): a date after today is refused', sb.state.productionLog.length + sb.state.batches.length + (sb.backfilled || 0) + (sb.saved || 0), 0);
  ok('...and the toast says to enter the date it was actually produced', /That date is in the future\. Enter the date this was actually produced\./.test(sb.toasts.join(' '))); }
{ const sb = run({ date: '2026-12-21' }); eq('Bulk: today is taken', sb.state.productionLog.length, 1); }
{ const sb = run({ date: '' }); eq('Bulk: no date means today, and is taken', (sb.state.productionLog[0] || {}).date, '2026-12-21'); }
{ const sb = run({ date: '2026-11-30' }); eq('Bulk: a past date is taken', sb.state.productionLog.length, 1); }
{ const sb = run({ date: '2026-12-22', shift: 'Night' }); eq('Bulk: a Night shift may be dated tomorrow', sb.state.productionLog.length, 1); }
{ const sb = run({ date: '2026-12-23', shift: 'Night' });
  eq('Bulk: ...but not the day after', sb.state.productionLog.length, 0);
  ok('...and says a Night shift may carry tomorrow at most', /A Night shift may be dated tomorrow at most/.test(sb.toasts.join(' '))); }
{ const sb = run({ kind: 'po', oid: 'O', lid: 'L', date: '2026-12-25' });
  eq('Against a PO: a date after today is refused, the line does not move', sb.state.orders[0].lines[0].produced, 0);
  eq('...nothing is written', sb.state.productionLog.length + (sb.saved || 0), 0); }

/* the date boxes */
{ const sb = sandbox({ date: '2026-12-21' }); const h = vm.runInContext("dfFormHtml('production')", sb) || '';
  ok('Add missing production: the date box offers tomorrow at most', /type="date" value="2026-12-21" max="2026-12-22"/.test(h)); }
ok('Record a packing run (Fix sheet): the date box offers tomorrow at most', /<label>Date it was packed<\/label><input type="date" value="'\+e\(lfForm\.date\)\+'" max="'\+evTomorrow\(\)\+'"/.test(html));
ok('Record a packing run: the date is checked before anything is written', /var d=lfForm\.date\|\|evToday\(\); \{ var _df=dfDateRefusal21e\(d,lfForm\.shift\)\|\|[^;]*packDayRefusal[^;]*; if\(_df\) return toast\(_df\); \}/.test(g('lineFixRecord')));

/* build, changelog, Guide, docs */
const bid = (html.match(/var BUILD_ID='([^']+)'/) || [])[1] || '';
ok('BUILD_ID is 2026-12-21f or later', bid >= '2026-12-21f');
ok('Changelog has 2026-12-21f', /ver:'2026-12-21f'/.test(html));
ok('Guide (My job): New on 21 Dec (2026-12-21f)', /New on 21 Dec \(2026-12-21f\)\.<\/b> <b>Add missing production<\/b> and <b>Record a packing run<\/b>/.test(html));
ok('Guide (rules): Correct a record is by area names both', /Add missing production and the Fix sheet\\u2019s Record a packing run refuse a date after today too/.test(html));
const D = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'docs', 'System Documentation', 'decisions.json'), 'utf8'));
ok('System documentation: D-443 is recorded', D.items.some(x => x.id === 'D-443'));

report('futuredate1221f');

/* 21 Dec 2026 - A16 of the O2S Pending List (D-442, build 2026-12-21e).
   Tahir picked Option 1, the Pack rules: Correct a record -> Add missing packing (dfSubmitPacking)
   checks the date and closed-short lines as Pack, Divert and Record quantity do.
   A date after today is refused (a Night shift may carry tomorrow, the day it ends);
   a closed line takes only bags packed on or before its close day, never on a line closed
   as Supplied from stock outside O2S, and an accepted late pack is recorded by latePackRecord.
   The real dfSubmitPacking, dfFormHtml and close-short functions run here; only parts not about
   the date or the close are stubbed. Run: node a16df1221e.test.js */
const H = require('./harness.js');
const vm = require('vm');
const { ok, eq, report, grab } = H;
const g = n => { try { return grab(n); } catch (e) { return ''; } };

const CLOSE_AT = '2026-12-10T07:00:00Z';   /* 10 Dec, Pakistan date */
const REAL = ['lineShortClosed', 'scCloseDay', 'localDateOf', 'tinyDay', 'latePackOk', 'latePackRefusal', 'shortCloseRefusal', 'scReason', 'scWho', 'latePackRecord', '_pe', 'evToday', 'evTomorrow', 'dfDateRefusal21e', 'dfSubmitPacking', 'dfFormHtml'].map(g).join('\n');

function line(extra) {
  return Object.assign({ id: 'L', brand: 'Enrich', base: 'Potassium Humate', ordered: 1000, packed: 400, produced: 400, delivered: 0,
    shortClose: { approvedAt: CLOSE_AT, approvedBy: 'Tahir Abbas', reasonCode: 'cancelled' } }, extra || {}); }
function sandbox(form, l) {
  const sb = { console, toasts: [], logs: [], _n: 0, TODAY: new Date('2026-12-21T05:00:00Z'), fmt: String, DF_OFF_MSG: 'off',
    SHORTCLOSE_REASONS: [{ code: 'cancelled', label: 'Customer cancelled the balance' }, { code: 'outside_o2s', label: 'Supplied from stock outside O2S' }],
    dfOn: () => true, dfMay: () => true, dfReasonOk: () => true, screenEditOK: () => true, dfWho: () => '',
    batchLabApproved: () => true, batchPackableKg: b => b.producedKg - b.packedKg, packSizeOf: () => 0,
    packShiftIncGate: () => '', packConfirmGate: () => '', nlPackGate: () => '',
    packDates: () => ({ mfgDate: '2026-12-09', expDate: '2028-12-09', shelfMonths: 24 }), bagShelfFor: () => 24,
    packRowExtras: () => ({}), packBagFields: () => ({}), provStampRun: () => {}, recordBackfill: () => { sb.backfilled = (sb.backfilled || 0) + 1; },
    save: () => { sb.saved = 1; }, dfBack: () => {}, render: () => {}, logAction: m => sb.logs.push(m), nid: p => p + (++sb._n), _uid: p => p + (++sb._n),
    dfHead: t => '<h3>' + t + '</h3>', dfPOSelect: () => '', dfLineSelect: () => '', packQtyHTML: () => '', dfBatchSelect: () => '',
    packShiftIncBlock: () => '', packConfirmBlock: () => '', dfReasonField: () => '',
    dfForm: Object.assign({ oid: 'O', lid: 'L', bid: 'B', qty: 300, shift: 'Morning', incharge: 'Faisal Nadeem', reason: 'missed entry' }, form),
    state: { currentUser: { name: 'Abdul Majid', username: 'majid' }, role: 'Production Manager', masters: {}, packingLog: [], audit: [],
      batches: [{ id: 'B', batchNo: 'HG26038', base: 'Potassium Humate', producedKg: 4000, packedKg: 0 }],
      orders: [{ id: 'O', po: 'P1', client: 'Kissan Agri', lines: [l || line({ shortClose: null })] }] } };
  sb.toast = m => { sb.toasts.push(m); return undefined; };
  vm.createContext(sb); vm.runInContext(REAL, sb); return sb; }
const L0 = sb => sb.state.orders[0].lines[0];
const run = (form, l) => { const sb = sandbox(form, l); vm.runInContext('dfSubmitPacking()', sb); return sb; };

/* ---- the date ---- */
{ const sb = run({ date: '2026-12-22' });
  eq('A date after today is refused', L0(sb).packed, 400);
  eq('...nothing is written', sb.state.packingLog.length + (sb.backfilled || 0) + (sb.saved || 0), 0);
  ok('...and the toast says to enter the real date', /That date is in the future\. Enter the date the bags were actually packed/.test(sb.toasts.join(' '))); }
{ const sb = run({ date: '2026-12-30' }); eq('A date days ahead is refused', L0(sb).packed, 400); }
{ const sb = run({ date: '2026-12-21' }); eq('Today is taken', L0(sb).packed, 700); eq('...and saved', sb.saved, 1); }
{ const sb = run({ date: '2026-12-01' }); eq('A past date is taken (Correct a record already asks a reason)', L0(sb).packed, 700); }
{ const sb = run({ date: '' }); eq('No date means today, and is taken', L0(sb).packed, 700); eq('...dated today', sb.state.packingLog[0] && sb.state.packingLog[0].date, '2026-12-21'); }
{ const sb = run({ date: '2026-12-22', shift: 'Night' }); eq('A Night shift may be dated tomorrow, the day it ends', L0(sb).packed, 700); }
{ const sb = run({ date: '2026-12-23', shift: 'Night' });
  eq('...but not the day after', L0(sb).packed, 400);
  ok('...and says a Night shift may carry tomorrow at most', /A Night shift may be dated tomorrow at most/.test(sb.toasts.join(' '))); }
{ const sb = run({ date: '2026-12-22', shift: 'Evening' }); eq('An Evening shift may not be dated tomorrow', L0(sb).packed, 400); }

/* ---- a line closed short ---- */
{ const sb = run({ date: '2026-12-09' }, line());
  eq('Closed line: bags packed before the close day are taken', L0(sb).packed, 700);
  eq('...one packing row', sb.state.packingLog.length, 1);
  const lp = (L0(sb).latePacks || [])[0] || {};
  eq('...the line records a late pack', (L0(sb).latePacks || []).length, 1);
  eq('...with its pack date', lp.packDate, '2026-12-09');
  eq('...the close day', lp.closedOn, '2026-12-10');
  eq('...and the packing row it made', lp.pk, sb.state.packingLog[0] && sb.state.packingLog[0].id);
  ok('...a log line says it was packed after the close', sb.logs.some(m => /^Packed after the close was recorded/.test(m)));
  ok('...and an audit row', sb.state.audit.some(a => a.field === 'Packed after the close' && a.po === 'P1')); }
{ const sb = run({ date: '2026-12-10' }, line()); eq('Closed line: packed on the close day itself is taken', L0(sb).packed, 700); }
{ const sb = run({ date: '2026-12-11' }, line());
  eq('Closed line: packed after the close day is refused', L0(sb).packed, 400);
  eq('...nothing is written', sb.state.packingLog.length + (L0(sb).latePacks || []).length + (sb.state.batches[0].packedKg || 0), 0);
  ok('...and the toast says to ask the COO', /closed short on 10 Dec 2026\. Bags packed after that day cannot go on this line\. Ask the COO to reopen the line/.test(sb.toasts.join(' '))); }
{ const sb = run({ date: '2026-12-09' }, line({ shortClose: { approvedAt: CLOSE_AT, approvedBy: 'Tahir Abbas', reasonCode: 'outside_o2s' } }));
  eq('A line closed as Supplied from stock outside O2S refuses every date', L0(sb).packed, 400);
  ok('...and says why', /Supplied from stock outside O2S/.test(sb.toasts.join(' '))); }
{ const sb = run({ date: '2026-12-09' }, line({ packed: 1000, produced: 1000 }));
  eq('A closed line already fully packed is refused', L0(sb).packed, 1000); }
{ const sb = run({ date: '2026-12-15' }, line({ shortClose: { approvedAt: CLOSE_AT, reopenedAt: '2026-12-15T07:00:00Z', reasonCode: 'cancelled' } }));
  eq('A reopened line packs as an open line', L0(sb).packed, 700);
  eq('...with no late pack', (L0(sb).latePacks || []).length, 0); }
{ const sb = run({ date: '2026-12-15' });
  eq('An open line packs as before', L0(sb).packed, 700);
  eq('...with no late pack', (L0(sb).latePacks || []).length, 0);
  ok('...and no late-pack log line', !sb.logs.some(m => /Packed after the close/.test(m))); }

/* ---- the form, drawn ---- */
const form = (f, l) => { const sb = sandbox(f, l); return vm.runInContext("dfFormHtml('packing')", sb) || ''; };
{ const h = form({ date: '2026-12-09' }, line());
  ok('Form: the date box offers tomorrow at most', /type="date" value="2026-12-09" max="2026-12-22"/.test(h));
  ok('Form: the date box redraws the form when changed', /onchange="dfForm\.date=this\.value;render\(\)"/.test(h));
  ok('Form: a closed line says only bags packed on or before the close day go on it', /P1 \u00b7 Enrich was closed short on 10 Dec 2026\. Only bags packed on or before that day can go on it\./.test(h)); }
{ const h = form({ date: '2026-12-11' }, line());
  ok('Form: with a later date it says first to set the real pack date', /Set the date to the day these bags were actually packed: only bags packed on or before 10 Dec 2026 can go on this line\. Bags packed after it need the COO to reopen the line\./.test(h)); }
{ const h = form({ date: '2026-12-09' }, line({ shortClose: { approvedAt: CLOSE_AT, approvedBy: 'Tahir Abbas', reasonCode: 'outside_o2s' } }));
  ok('Form: a line closed as Supplied from stock outside O2S says no bags can be entered, whatever the date', /as Supplied from stock outside O2S, so no bags can be entered on it/.test(h)); }

{ const h = form({ date: '2026-12-11' });
  ok('Form: an open line shows no close note', !/closed short/.test(h)); }

/* ---- build, changelog, Guide, docs ---- */
const SRC = H.html || require('fs').readFileSync(require('path').join(__dirname, '..', 'o2s.html'), 'utf8');
const bid = (SRC.match(/var BUILD_ID='([^']+)'/) || [])[1] || '';
ok('BUILD_ID is 2026-12-21e or later', bid >= '2026-12-21e');
ok('Changelog has 2026-12-21e', /ver:'2026-12-21e'/.test(SRC));
ok('Guide (My job): New on 21 Dec (2026-12-21e) for Add missing packing', /New on 21 Dec \(2026-12-21e\)\.<\/b> <b>Correct a record \\u2192 Add missing packing<\/b> now checks the date/.test(SRC));
ok('Guide (rules): After a line is closed short names Add missing packing', /from Divert and from <b>Correct a record \\u2192 Add missing packing<\/b> \(21 Dec\)/.test(SRC));
ok('Guide (rules): Correct a record is by area says Add missing packing keeps the Pack sheet\u2019s rules', /Add missing packing keeps the Pack sheet\\u2019s rules/.test(SRC));
const D = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'docs', 'System Documentation', 'decisions.json'), 'utf8'));
ok('Guide (My job): names lines closed as Supplied from stock outside O2S', /any bags on a line closed as <b>Supplied from stock outside O2S<\/b>, need the COO to reopen the line first/.test(SRC));
ok('System documentation: D-442 is recorded', D.items.some(x => x.id === 'D-442'));

report('a16df1221e');

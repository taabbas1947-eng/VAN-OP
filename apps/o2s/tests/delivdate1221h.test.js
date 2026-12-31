/* 21 Dec 2026 - A17 of the O2S Pending List, D-445, build 2026-12-21h (Tahir: "1. Edit-truck rules").
   Correct a record -> Add missing shipment: the delivered date is not before the dispatch date and not after today,
   as on Edit a truck; empty still means delivered the day it left. Runs the real dfSubmitShipment and dfFormHtml.
   Run: node delivdate1221h.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, eq, report, html } = H;
const g = n => { try { return H.grab(n); } catch (e) { return ''; } };
const REAL = ['evToday', 'truckDateGate', 'dfLotStop', 'dfShipRoom', 'dfShipHeld', 'dfShipRoomHTML', 'dfSubmitShipment', 'dfFormHtml', '_pe', '_av'].map(g).join('\n');

function mk(form) {
  const sb = { console, Math, JSON, TODAY: new Date('2026-12-21T05:00:00Z'), DC_GO_LIVE: '2026-07-01', toasts: [], _n: 0, fmt: String, DF_OFF_MSG: 'off',
    dfOn: () => true, dfMay: () => true, dfReasonOk: () => true, screenEditOK: () => true, dfWho: () => '',
    lineOnTruckKg: () => 0, unitOf: () => 'L', qsEsc: String, lotsFor: () => [], nlLotHold: () => false, cmpLotHold: () => false, lineQAPackedKg: () => 1000,
    recordBackfill: () => { sb.backfilled = (sb.backfilled || 0) + 1; }, save: () => { sb.saved = 1; }, dfBack: () => {}, render: () => {},
    _uid: p => p + (++sb._n), nid: p => p + (++sb._n), dfHead: t => '<h3>' + t + '</h3>', dfPOSelect: () => '', dfLineSelect: () => '', dfReasonField: () => '',
    dfForm: Object.assign({ oid: 'O', lid: 'L', qty: 100, date: '2026-12-10', date2: '', reason: 'Truck left before O2S had it' }, form),
    state: { role: 'Plant Manager', shipments: [], orders: [{ id: 'O', po: 'P1', lines: [{ id: 'L', brand: 'Enrich', ordered: 1000, produced: 1000, packed: 1000, dispatched: 0, delivered: 0 }] }] } };
  sb.toast = m => { sb.toasts.push(m); return undefined; };
  vm.createContext(sb); vm.runInContext(REAL, sb); return sb; }
const run = f => { const sb = mk(f); try { vm.runInContext('dfSubmitShipment(true)', sb); } catch (e) { sb.err = e.message; } return sb; };
const L = sb => sb.state.orders[0].lines[0];
const nothing = sb => sb.state.shipments.length === 0 && !sb.saved && !sb.backfilled && L(sb).dispatched === 0 && L(sb).delivered === 0;

{ const sb = run({ date2: '2026-12-09' });
  ok('Delivered before the dispatch date: refused, nothing written', nothing(sb));
  ok('...in the words of Edit a truck', /Delivered date cannot be before the dispatch date/.test(sb.toasts.join(' '))); }
{ const sb = run({ date2: '2026-12-22' });
  ok('Delivered after today: refused, nothing written', nothing(sb));
  ok('...in the words of Edit a truck', /Delivered date cannot be in the future/.test(sb.toasts.join(' '))); }
{ const sb = run({ date2: '2026-12-12' }); ok('Delivered 2 days after dispatch: taken', sb.state.shipments.length === 1 && sb.state.shipments[0].delivered === '2026-12-12' && L(sb).deliveredDate === '2026-12-12' && !sb.err); }
{ const sb = run({ date2: '2026-12-10' }); eq('Delivered the dispatch day: taken', (sb.state.shipments[0] || {}).delivered, '2026-12-10'); }
{ const sb = run({ date2: '2026-12-21' }); eq('Delivered today: taken', (sb.state.shipments[0] || {}).delivered, '2026-12-21'); }
{ const sb = run({ date2: '' }); ok('Empty delivered date: delivered the day it left, as before', (sb.state.shipments[0] || {}).delivered === '2026-12-10' && L(sb).delivered === 100); }
{ const sb = run({ date: '', date2: '' }); eq('No dates at all: dispatched and delivered today, as before', (sb.state.shipments[0] || {}).delivered, '2026-12-21'); }
{ const sb = run({ date: '2026-12-22', date2: '2026-12-22' }); ok('A future dispatch date is still refused first (truck date rule)', nothing(sb) && /the day the truck actually left/.test(sb.toasts.join(' '))); }
{ const src = g('dfSubmitShipment'); ok('The delivered check runs before anything is written', src.indexOf("Delivered date cannot be before") > 0 && src.indexOf("Delivered date cannot be before") < src.indexOf('state.shipments.unshift')); }

/* the form */
{ const sb = mk({ date: '2026-12-10', date2: '' }); let h = ''; try { h = vm.runInContext("dfFormHtml('shipment')", sb) || ''; } catch (e) { h = ''; }
  ok('Dispatch date box: nothing after today', /<label>Dispatch date<\/label><input type="date" value="2026-12-10" max="2026-12-21"/.test(h));
  ok('Delivered date box: nothing before the dispatch date or after today', /<label>Delivered date<\/label><input type="date" value="" min="2026-12-10" max="2026-12-21"/.test(h));
  ok('...and a line under it says so, and what empty means', /Not before the dispatch date, not after today\. Empty means delivered the day it left\./.test(h)); }

/* build, changelog, Guide, docs */
const bid = (html.match(/var BUILD_ID='([^']+)'/) || [])[1] || '';
ok('BUILD_ID is 2026-12-21h or later', bid >= '2026-12-21h');
ok('Changelog has 2026-12-21h', /ver:'2026-12-21h'/.test(html));
ok('Guide (My job): New on 21 Dec (2026-12-21h), for the Plant Manager, Supply Chain and COO', /\['Plant Manager','Supply Chain','COO'\]\.indexOf\(role\)>-1\) h\+='<div class="note" style="margin-top:10px"><b>New on 21 Dec \(2026-12-21h\)\.<\/b> <b>Correct a record \\u2192 Add missing shipment<\/b> checks the delivered date/.test(html));
ok('Guide (My job): right and wrong choice', /Right: the day the customer actually received it[\s\S]{0,80}Wrong: a planned or expected delivery day\./.test(html));
ok('Guide (rules): Correct a record is by area says it', /add a missing shipment \(its delivered date not before the dispatch date and not after today, as on Edit a truck, 21 Dec 2026\)/.test(html));
const D = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'docs', 'System Documentation', 'decisions.json'), 'utf8'));
ok('System documentation: D-445 is recorded', D.items.some(x => x.id === 'D-445'));

/* 21h review: the delivered box opens empty on Add missing shipment, so a back-dated truck is not saved as delivered today */
ok('Review: Add missing shipment opens with the delivered box empty', /date2:\(op==='shipment'\?'':TODAY\.toISOString\(\)\.slice\(0,10\)\)/.test(H.grab('dfStart')));
report('delivdate1221h');

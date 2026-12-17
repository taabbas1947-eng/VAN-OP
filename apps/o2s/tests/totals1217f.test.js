/* 17 Dec 2026 (2026-12-17f), A6 of the O2S Pending List (code audit of 16 Dec):
   an order line's Dispatched and Delivered are running totals each truck adds to. 2 saves at the same moment can keep
   only one addition (merge3 keeps one side of a number), and nothing noticed. lineIssues now checks each total against
   the line's trucks and Needs you lists a line that disagrees. Run: node totals1217f.test.js */
const H = require('./harness.js');
const vm = require('vm'), fs = require('fs'), path = require('path');
const { ok, eq, report, grab } = H;

const FNS = ['saleLeft', 'lotsFor', 'lineFacts', 'lineLostKg', '_movedInMapBuild', '_movedInMap', 'lineOverUsed', 'lineIssues', 'lineShortClosed', 'lineFixRows', '_arrId', '_eq', 'merge3'];
function mk(state) {
  const sx = { console, fmt: n => String(Math.round(n)), unitOf: () => 'Kg/L', state };
  vm.createContext(sx); vm.runInContext(FNS.map(grab).join('\n'), sx); return sx;
}
const ts = I => I.filter(i => i.k === 'trucksum');
const T = (id, kg, x) => Object.assign({ id, po: 'X', lid: 'a', brand: 'B', kg }, x || {});

/* 1. the clash itself, through the real merge */
{
  const base = { orders: [{ id: 'O1', po: 'X', lines: [{ id: 'a', brand: 'B', ordered: 1000, packed: 1000, dispatched: 0, delivered: 0 }] }], shipments: [], packingLog: [{ id: 'P1', po: 'X', lid: 'a', brand: 'B', kg: 1000 }] };
  const mine = JSON.parse(JSON.stringify(base)), theirs = JSON.parse(JSON.stringify(base));
  mine.shipments.push(T('S1', 300, { stage: 'in_transit', dispCounted: true })); mine.orders[0].lines[0].dispatched = 300;
  theirs.shipments.push(T('S2', 200, { stage: 'in_transit', dispCounted: true })); theirs.orders[0].lines[0].dispatched = 200;
  const sx = mk({});
  const merged = sx.merge3(base, mine, theirs);
  ok('the clash: both trucks are kept by the merge', merged.shipments.length === 2);
  ok('the clash: the line keeps only one addition (300, not 500)', merged.orders[0].lines[0].dispatched === 300);
  sx.state = merged; vm.runInContext('state=this.state', sx);
  const I = ts(sx.lineIssues(merged.orders[0], merged.orders[0].lines[0]));
  ok('the clash is now caught on the line', I.length === 1);
  ok('...and it says both numbers', I[0] && /Dispatched says 300 Kg\/L; the trucks that left add up to 500/.test(I[0].t));
  ok('...and Needs you finds it (lineFixRows trucksum)', sx.lineFixRows('trucksum').length === 1);
  ok('...but it is not on the packing list (Reconcile packing)', sx.lineFixRows('packing').length === 0);
}

/* 2. cases */
const line = (x) => Object.assign({ id: 'a', brand: 'B', ordered: 1000, packed: 1000, dispatched: 0, delivered: 0 }, x);
function issues(l, ships, lines) {
  const o = { id: 'O1', po: 'X', lines: lines || [l] };
  const sx = mk({ orders: [o], shipments: ships, packingLog: [] });
  return ts(sx.lineIssues(o, l));
}
eq('totals that match their trucks: nothing', issues(line({ dispatched: 500, delivered: 300 }), [T('S1', 300, { stage: 'delivered', delivered: '2026-12-10', dispCounted: true }), T('S2', 200, { stage: 'in_transit', dispCounted: true })]).length, 0);
ok('Delivered short of its delivered trucks is caught', /Delivered says 0 Kg\/L; the delivered trucks add up to 300/.test((issues(line({ dispatched: 300, delivered: 0 }), [T('S1', 300, { stage: 'delivered', delivered: '2026-12-10', dispCounted: true })])[0] || {}).t || ''));
eq('a planned truck (not yet left) does not count in Dispatched', issues(line({ dispatched: 0 }), [T('S1', 300, { stage: 'planned', dcStatus: 'pending' })]).length, 0);
eq('a voided or reversed truck counts in neither', issues(line({ dispatched: 0 }), [T('S1', 300, { stage: 'in_transit', dispCounted: true, voided: true })]).length, 0);
eq('an old truck with no stage, approved, counts (as trucks out)', issues(line({ dispatched: 300, delivered: 300 }), [T('S1', 300, { delivered: '2026-06-01' })]).length, 0);
eq('under 0.5 Kg of rounding is not raised', issues(line({ dispatched: 300.4 }), [T('S1', 300, { stage: 'in_transit', dispCounted: true })]).length, 0);
{ const l1 = line({ dispatched: 300 }), l2 = { id: 'b', brand: 'B', ordered: 500, packed: 0, dispatched: 0, delivered: 0 };
  eq('a truck with no line id on a PO with 2 lines of the product: skipped (as lineLostKg)', issues(l1, [Object.assign(T('S1', 300, { stage: 'in_transit', dispCounted: true }), { lid: undefined })], [l1, l2]).length, 0); }

/* 3. on the line sheet: no fix offered, an honest note; the fix buttons stay for the other issues */
{ const fo = grab('lineFixOpen'), can = grab('dfLineFixCan');
  /* 17m (A22) replaced A6's "no fix yet": these 3 now pin the fix (its own checks are in linetrucks1217m) */
  ok('the line sheet says the trucks are the record, and to add a missing truck first', /i\.k==='trucksum'[\s\S]{0,40}\)\) h\+='<div class="note">The trucks below are the record/.test(fo) && /If a truck is missing from the History below, add it first/.test(fo));
  ok('a Fix it section opens for a trucksum issue alone (17m)', /if\(ed&&I\.some\(function\(i\)\{ return i\.k!=='overused'; \}\)\)\{/.test(fo));
  ok('dfLineFixCan counts trucksum as fixable by the shipment area (17m)', /\(i\.k==='undated'\|\|i\.k==='trucksum'\)\?dfMay\('shipment'\)/.test(can)); }
ok('Needs you lists it for whoever corrects shipments', /tsR=lineFixRows\('trucksum'\)/.test(grab('boNeeds')) && /tsR\.length&&has\('Correct a record'\)&&dfMay\('shipment'\)/.test(grab('boNeeds')));

/* 4. the live copy of 29 Nov 2026: every line agrees, so nothing new shows */
{ const p = path.join(__dirname, '..', '..', '..', 'data', 'snap-2026-11-29.json');
  if (fs.existsSync(p)) { const j = JSON.parse(fs.readFileSync(p, 'utf8')); const st = j.data || j; const sx = mk(st);
    let n = 0, hit = 0; (st.orders || []).forEach(o => (o.lines || []).forEach(l => { if (!l) return; n++; if (ts(sx.lineIssues(o, l)).length) hit++; }));
    ok('the copy of 29 Nov: ' + n + ' lines checked, none raised', n > 250 && hit === 0); }
  else ok('the copy of 29 Nov is not on this computer (skipped)', true); }

process.exitCode = report('Dispatched and delivered against the trucks (2026-12-17f, A6)') ? 1 : 0;
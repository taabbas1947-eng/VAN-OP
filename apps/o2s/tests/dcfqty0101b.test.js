/* 2027-01-01b (D-531, W5): the DC fix keeps a typed quantity to 2 decimals. It rounded to a whole number: 5.5 became 6, and
 * 0.4 could not be fixed. Runs on the DC 5310 records, as dcless1216c. Run: node dcfqty0101b.test.js */
const H = require('./harness.js'); const vm = require('vm'); const fs = require('fs'); const { ok, eq, report, html } = H;
const FX = fs.readFileSync(__dirname + '/fix5310-fixture.json', 'utf8');
const a = html.indexOf('/* ===== FIX A DELIVERED DC'), z = html.indexOf('\nfunction pmvActionItems(){');
const line1 = n => { const i = html.indexOf('function ' + n + '('); return html.slice(i, html.indexOf('\n', i)); };
const src = html.slice(a, z) + '\n' + line1('packFmt') + '\n' + line1('pmvWho') + '\n' + line1('pmvSame') + '\n' + H.grab('lotMoveLock');
let N = 0;
const ctx = { console, JSON, Math, Object, Array, String, Number, Date, Promise,
  fmt: n => Math.round(n).toLocaleString(), qsEsc: x => String(x == null ? '' : x), _tx: x => String(x || ''),
  may: () => true, denyRight: (c, w) => w, toast() {}, logAction() {}, save() {}, render() {}, closeModal() {}, nid: p => p + 'T' + (++N), dataOnly: s => s, BUILD_ID: 'test',
  CORRECT_REASONS: [{ k: 'wrongrec', t: 'Wrong record' }], correctReasonText: k => k, state: {} };
vm.createContext(ctx); vm.runInContext(src, ctx);
const fresh = () => JSON.parse(FX);
const pk = (s, id) => s.packingLog.find(p => p.id === id);
const line = (s, po, id) => s.orders.find(o => o.po === po).lines.find(l => l.id === id);
const row = (s, id) => s.shipments.find(x => x.id === id);
const PM = { name: 'Plant Mgr', user: 'pm1', role: 'Plant Manager' };
const DSP = 'DSPmwq8pk1dpw1uyb', AT = '2026-12-16T11:00:00.000Z', RID = 'SHmwq8pk1f5o4rxn', LOT = 'PK6859-cw57', PO = 'COBO-2611-9374', LID = 'O84_6061-fvpnL10';
const q = k => ({ id: 'DCFQ1', kind: 'less', dispId: DSP, dc: '5310', rowId: RID, lotId: LOT, kg: k, brand: 'Vital Potash', reasonCode: 'wrongrec', reason: 'Less went than the DC shows', by: { name: 'Shoaib', user: 'shoaib', role: 'Warehouse' } });

eq('2 decimals are kept', [ctx.dcfQty('5.5'), ctx.dcfQty('0.4'), ctx.dcfQty('5.555'), ctx.dcfQty('20'), ctx.dcfQty('')].join(), '5.5,0.4,5.56,20,0');
ok('the request stores the typed number', /kg:f\.kind==='po'\?[^:]*:dcfQty\(f\.kg\)/.test(html));
for (const k of [5.5, 0.4]) {
  const s = fresh(); eq(k + ' Kg/L: no problem', ctx.dcfProblems(s, q(k)).join('|'), '');
  ctx.dcfApply(s, q(k), PM, AT); const r = row(s, RID), L = line(s, PO, LID), p = pk(s, LOT);
  eq(k + ': DC row, line shipped, run shipped, ready again', [r.kg, L.dispatched, p.shipKg, ctx.dcfCleared(p)].join(), [3000 - k, 3000 - k, 2960 - k, k].map(x => Math.round(x * 100) / 100).join());
  ok(k + ': the record and the notice show it', s.corrections[0].entityLabel.indexOf(k + ' Kg/L') >= 0 && s.fixNotices[0].title.indexOf(k + ' Kg/L') >= 0);
}
{ const s = fresh(); const r = row(s, RID), b = r.batches.find(x => x.lotId === LOT); r.kg = Math.round((r.kg - b.kg + 19.6) * 100) / 100; b.kg = 19.6;
  ok('0.4 more than that part holds: refused, and the true figure is shown', ctx.dcfProblems(s, q(20)).some(t => /That part of the DC has only 19\.6 Kg\/L/.test(t))); }
{ const s = fresh(); const p = pk(s, LOT); p.kg = 5.8; p.shipKg = 5.8; p.insKg = 5.8; const n = s.packingLog.length;
  const N1 = ctx.dcfSplit(s, p, 5.5, 'PKnew', AT);
  eq('5.5 of a run of 5.8 is split off; 0.3 stays', [N1 === p, N1.kg, p.kg, p.shipKg, s.packingLog.length - n].join(), 'false,5.5,0.3,0.3,1'); }
{ const s = fresh(); const p = pk(s, LOT); ok('the whole run is still the run itself', ctx.dcfSplit(s, p, p.kg, 'PKx', AT) === p); }
{ const s = fresh(); const whole = ctx.dcfSig(s, q(20)), half = ctx.dcfSig(s, q(5.5));
  ok('a decimal request carries a mark an older build does not make, so that build refuses it', /"decimals"/.test(half) && !/"decimals"/.test(whole)); }
{ const s = fresh(); const p = pk(s, LOT); p.packSize = 20;
  ok('the other typed fixes warn about part packs', ['batch', 'repack'].every(kind => /5\.5 Kg\/L is not whole packs/.test(ctx.dcfWarnings(s, Object.assign(q(5.5), { kind })).join()))); }
ok('the gate pass shows the Kg as the DC does', /L\(packFmt\(\+r\.kg\|\|0\)\)/.test(html) && /L\(packFmt\(totW\)\)/.test(html));
{ const m = vm.createContext({ Math, Number }); vm.runInContext(line1('mvQ') + '\nfunction mvUnit(){ return "Kg/L"; }', m);
  eq('To invoice shows 5.5 and 0.4, not 6 and 0', [m.mvQ(5.5), m.mvQ(0.4), m.mvQ(3000)].join(' | '), '5.5 Kg/L | 0.4 Kg/L | 3,000 Kg/L'); }
ok('a source with 0.4 cleared is offered', !/dcfCleared\(p\)>0\.5/.test(html));
process.exitCode = report('DC fix keeps decimals (0101b)') ? 1 : 0;

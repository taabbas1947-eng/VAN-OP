/* BUILD 2026-12-16d. Fix a delivered DC: each packing run in "Which part of this DC" shows its packing date (D-418).
   Tahir, 16 Dec 2026: "packing date to each run in that list in the next build? yes". DC 5349 carries 2 runs with the same
   bag number (RUBS26006); only the weight told them apart. This test draws the real sheet (renderDcFix) on the DC 5310
   records (fix5310-fixture.json), as the user sees it, and walks it to the last step before sending.
   Run: node dcrun1216d.test.js */
const H = require('./harness.js'); const vm = require('vm'); const fs = require('fs'); const { ok, eq, report, html } = H;
const FX = fs.readFileSync(__dirname + '/fix5310-fixture.json', 'utf8');
const a = html.indexOf('/* ===== FIX A DELIVERED DC'), z = html.indexOf('\nfunction pmvActionItems(){');
ok('the module is in o2s.html', a > 0 && z > a);
const line1 = n => { const i = html.indexOf('function ' + n + '('); return html.slice(i, html.indexOf('\n', i)); };
const src = (a > 0 && z > a ? html.slice(a, z) : '') + '\n' + line1('packFmt') + '\n' + line1('pmvWho') + '\n' + line1('pmvSame') + '\n' + H.grab('lotMoveLock');
let N = 0; const el = {};
const ctx = { console, JSON, Math, Object, Array, String, Date, Promise,
  fmt: n => Math.round(n).toLocaleString(), qsEsc: x => String(x == null ? '' : x).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), _tx: x => String(x || ''),
  rights: {}, may: c => !!ctx.rights[c], denyRight: (c, w) => w + ': no right', toast() {}, logAction() {},
  save() {}, render() {}, closeModal() {}, nid: p => p + 'T' + (++N), dataOnly: s => s, BUILD_ID: 'test',
  CORRECT_REASONS: [{ k: 'wrongrec', t: 'Wrong record' }], correctReasonText: k => k,
  printDC() {}, srvUpToDate: async () => true, _pmvSheetOpen: () => false,
  $: id => el[id] || (el[id] = { classList: { add() {} }, innerHTML: '' }), document: { getElementById: () => null } };
vm.createContext(ctx); vm.runInContext(src, ctx);
ctx.state = JSON.parse(FX);
const DSP = 'DSPmwq8pk1dpw1uyb', RID = 'SHmwq8pk1f5o4rxn';
const opts = h => [...h.matchAll(/<option value="([^"]*)"[^>]*>([^<]*)<\/option>/g)].map(m => ({ v: m[1], t: m[2] }));
const draw = f => { ctx.dcfForm = Object.assign({ dispId: DSP, kind: 'less', part: '', toBatchId: '', bagNo: '', srcLotId: '', toKey: '', kg: '', reasonCode: 'wrongrec', reason: '', proof: '' }, f); ctx.renderDcFix(); return el.modal.innerHTML; };

let h = draw({});
eq('the sheet offers the 6 fixes (16e added A whole PO did not go, 22m Supplied on the wrong PO)', [...h.matchAll(/dcfSet\(\\?'kind\\?',\\?'(\w+)\\?',true\)">([^<]+)</g)].map(m => m[2]).join('|'), 'Wrong batch on the bags|Repacked from other stock|Left off the DC|Less went than the DC shows|A whole PO did not go|Supplied on the wrong PO');
const parts = opts(h).filter(o => o.v.indexOf(RID + '|') === 0);
eq('Which part of this DC lists both runs on the row', parts.map(o => o.v.split('|')[1]).join(','), 'PK6859-cw57,PK6880-r0kx');
ok('run 1 shows the day it was packed', / · packed 2026-11-19 · 2,960 Kg\/L$/.test(parts[0].t));
ok('run 2 shows the day it was packed', / · packed 2026-11-21 · 40 Kg\/L$/.test(parts[1].t));
ok('the bag number is still shown first', /^Vital Potash · bags /.test(parts[0].t));
{ const s = ctx.state; const p = s.packingLog.find(x => x.id === 'PK6880-r0kx'); const d = p.date; delete p.date;
  const t = opts(draw({})).find(o => o.v === RID + '|PK6880-r0kx').t; p.date = d;
  ok('a run with no date shows no packed text, and no "undefined"', !/packed/.test(t) && !/undefined/.test(t)); }
ok('the same list serves Wrong batch on the bags', opts(draw({ kind: 'batch' })).some(o => / · packed 2026-11-21 · /.test(o.t)));

/* the user's path to the last step before sending */
h = draw({ part: RID + '|PK6880-r0kx', kg: '20', reason: 'Two bags did not go' });
ok('the picked run stays selected', new RegExp('value="' + RID + '\\|PK6880-r0kx" selected').test(h));
ok('with a run and 20 Kg/L: no warning, the sheet shows what the Plant Manager will approve', !/banner warn/.test(h) && /What the Plant Manager will approve/.test(h));
ok('the send button is there', /onclick="submitDcFix\(\)">Send to the Plant Manager</.test(h));

ok('the build is 2026-12-16d or later, with its change log entry', /var BUILD_ID='(2026-12-(16[d-z]|1[7-9][a-z]|[23]\d[a-z])|20(2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])';/.test(html) && /ver:'2026-12-16d', date:'2026-12-16', title:"Fix a delivered DC: the packing date of each run"/.test(html));
process.exitCode = report('Fix a delivered DC: the packing date of each run (2026-12-16d, D-418)') ? 1 : 0;

/* BUILD 2026-12-16e. Fix a delivered DC: a 5th fix, A whole PO did not go (D-419), and the bag warning on Less went than the DC
   shows (D-420). Tahir, 16 Dec 2026, on the panel: whole PO "Build it"; bag size "Warn but allow". Runs on the DC 5310 records
   (fix5310-fixture.json): 1 DC, 2 parts (Vital Potash 3,000 and Green Phosphate 6,750 on PO COBO-2611-9374). It draws the real
   sheet and the real Plant Manager review, as the user sees them, up to the last click. Run: node dcpo1216e.test.js */
const H = require('./harness.js'); const vm = require('vm'); const fs = require('fs'); const { ok, eq, report, html } = H;
const FX = fs.readFileSync(__dirname + '/fix5310-fixture.json', 'utf8');
const a = html.indexOf('/* ===== FIX A DELIVERED DC'), z = html.indexOf('\nfunction pmvActionItems(){');
ok('the module is in o2s.html', a > 0 && z > a);
const line1 = n => { const i = html.indexOf('function ' + n + '('); return html.slice(i, html.indexOf('\n', i)); };
const src = (a > 0 && z > a ? html.slice(a, z) : '') + '\n' + line1('packFmt') + '\n' + line1('pmvWho') + '\n' + line1('pmvSame') + '\n' + H.grab('lotMoveLock');
let N = 0; const el = {};
const ctx = { console, JSON, Math, Object, Array, String, Date, Promise,
  fmt: n => Math.round(n).toLocaleString(), qsEsc: x => String(x == null ? '' : x).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), _tx: x => String(x || ''),
  rights: { 'dc.fix_request': 1, 'dc.fix_approve': 1 }, may: c => !!ctx.rights[c], denyRight: (c, w) => w + ': no right', toast() {}, logAction() {},
  save() {}, render() {}, closeModal() {}, nid: p => p + 'T' + (++N), dataOnly: s => s, BUILD_ID: 'test',
  CORRECT_REASONS: [{ k: 'wrongrec', t: 'Wrong record' }], correctReasonText: k => k,
  printDC() {}, srvUpToDate: async () => true, _pmvSheetOpen: () => false,
  $: id => el[id] || (el[id] = { classList: { add() {} }, innerHTML: '' }), document: { getElementById: () => null } };
vm.createContext(ctx); vm.runInContext(H.grab('localDateOf') + '\n' + src, ctx);
const fresh = () => JSON.parse(FX);
const DSP = 'DSPmwq8pk1dpw1uyb', AT = '2026-12-16T13:00:00.000Z', RID = 'SHmwq8pk1f5o4rxn', GID = 'SHmwq8pk1etaeaoq', PO = 'COBO-2611-9374', GLID = 'O84_6061-fvpnL0';
const SHOAIB = { name: 'Shoaib', user: 'shoaib', role: 'Warehouse' }, PM = { name: 'Plant Mgr', user: 'pm1', role: 'Plant Manager' };
const row = (s, id) => s.shipments.find(x => x.id === id);
const pk = (s, id) => s.packingLog.find(p => p.id === id);
const lineOf = (s, id) => s.orders.find(o => o.po === PO).lines.find(l => l.id === id);
const qPo = (rowId, kg) => ({ id: 'DCFP1', kind: 'po', dispId: DSP, dc: '5310', rowId: rowId || GID, lotId: '', kg: kg == null ? 6750 : kg, brand: 'Green Phosphate', reasonCode: 'wrongrec', reason: 'The Green Phosphate bags stayed in the warehouse', proof: '', by: SHOAIB });
const qLess = (lot, kg) => ({ id: 'DCFL9', kind: 'less', dispId: DSP, dc: '5310', rowId: RID, lotId: lot, kg, brand: 'Vital Potash', reasonCode: 'wrongrec', reason: 'Some bags did not go', proof: '', by: SHOAIB });
const opts = h => [...h.matchAll(/<option value="([^"]*)"[^>]*>([^<]*)<\/option>/g)].map(m => ({ v: m[1], t: m[2] }));
const draw = f => { ctx.dcfForm = Object.assign({ dispId: DSP, kind: 'po', part: '', toBatchId: '', bagNo: '', srcLotId: '', toKey: '', kg: '', reasonCode: 'wrongrec', reason: '', proof: '' }, f); ctx.renderDcFix(); return el.modal.innerHTML; };

/* ===== the 5th fix ===== */
eq('the 5th fix has its name, after the other 4', Object.keys(ctx.DCF_KINDS).map(k => ctx.DCF_KINDS[k]).join('|'), 'Wrong batch on the bags|Repacked from other stock|Left off the DC|Less went than the DC shows|A whole PO did not go|Supplied on the wrong PO|Truck details');   /* 25a: the last has its own sheet */
eq('production and QA read and sign it too', ctx.dcfNoticeRoles('po').join(','), 'Warehouse,Supply Chain,Supply Chain Officer,Plant Manager,Production Manager,Production,QA Inspector');
{ const s = fresh(); eq('Green Phosphate off DC 5310 (it carries 2 parts): no problem', ctx.dcfProblems(s, qPo()).join('|'), '');
  ok('no PO picked: refused', ctx.dcfProblems(s, Object.assign(qPo(), { rowId: '' })).some(t => /^Pick the PO that did not go\.$/.test(t)));
  ok('no reason: refused', ctx.dcfProblems(s, Object.assign(qPo(), { reason: '' })).some(t => /Write what happened/.test(t)));
  ok('the PO changed since the ask: refused', ctx.dcfProblems(s, qPo(GID, 6000)).some(t => /has changed since the ask\. Ask again\.$/.test(t))); }
{ const s = fresh(); s.shipments = s.shipments.filter(x => x.id !== RID);
  ok('a DC that carries only that PO: refused, use Truck came back', ctx.dcfProblems(s, qPo()).some(t => t === 'DC 5310 carries only COBO-2611-9374 Green Phosphate. If nothing went, use Truck came back.')); }
{ const s = fresh(); row(s, GID).batches.push({ batch: 'OLD', kg: 0.5 }); row(s, GID).batches[2].kg = 10;
  ok('bags with no packing run on record: refused', ctx.dcfProblems(s, qPo()).some(t => /have no packing run on record, so this fix cannot put them back\./.test(t))); }
{ const s = fresh(); ctx.invNow = (d, po) => (d === DSP && po === PO) ? { taxInv: 'STI-88' } : null;
  ok('marked invoiced on that PO: refused until the mark is undone', ctx.dcfProblems(s, qPo()).some(t => /is marked invoiced on PO COBO-2611-9374 \(sales tax invoice STI-88\)\. Undo the invoiced mark first/.test(t))); delete ctx.invNow; }

{ const s = fresh(); const L0 = lineOf(s, GLID);
  eq('before: the line, the 2 runs', [L0.dispatched, L0.delivered, ctx.dcfCleared(pk(s, 'PK6882-l5m8')), ctx.dcfCleared(pk(s, 'PK6886-r3w7'))].join(), '6750,6750,0,0');
  const res = ctx.dcfApply(s, qPo(), PM, AT); ok('applied', !!res);
  const g = row(s, GID), L = lineOf(s, GLID);
  ok('the PO part is kept as a record, marked removed, with who asked, who approved and why', g.voided === true && g.dispCounted === false && g.removedFromDc.fix === 'DCFP1' && g.removedFromDc.askedBy === 'Shoaib' && g.removedFromDc.by === 'Plant Mgr' && /stayed in the warehouse/.test(g.removedFromDc.why));
  eq('the DC now carries only the other part', ctx.dcfRows(s, DSP).map(x => x.id).join(), RID);
  eq('the other part says revised, so the DC prints as revised', row(s, RID).dcRevised, 1);
  eq('the PO line: shipped and delivered down by 6,750; ordered and packed as they were', [L.ordered, L.packed, L.dispatched, L.delivered].join(), '10000,6750,0,0');
  ok('nothing left on trucks: the shipped and delivered dates are cleared', L.dispatchDate === '' && L.deliveredDate === '');
  eq('both runs: their Kg back as cleared stock, ready to ship', [pk(s, 'PK6882-l5m8').shipKg, ctx.dcfCleared(pk(s, 'PK6882-l5m8')), pk(s, 'PK6886-r3w7').shipKg, ctx.dcfCleared(pk(s, 'PK6886-r3w7'))].join(), '0,6250,0,500');
  ok('each run carries a note of the fix', /DCFP1/.test(pk(s, 'PK6882-l5m8').fixNote) && /did not go/.test(pk(s, 'PK6886-r3w7').fixNote));
  const ch = s.fixNotices[0].changes;
  ok('the changes: the DC before and after, the line, each run', ch.length === 4 && /Green Phosphate 6,750/.test(ch[0].before) && !/Green Phosphate/.test(ch[0].after) && ch[1].after === '0 · 0' && ch[2].after === '6,250' && ch[3].after === '500');
  ok('the cascade: off the DC, printed again; the other product of the same PO stays, so its To invoice is less; the Kg stay at the plant', /comes off DC 5310: the DC is printed again without it, and COBO-2611-9374 on To invoice for this DC is 6,750 Kg\/L less$/.test(res.cascade[0]) && /stay at the plant as stock cleared by QA/.test(res.cascade[1]));
  eq('the register rows, with ids made from the fix', [s.corrections[0].id, s.audit[0].id, s.actionLog[0].id, s.fixNotices[0].id].join(), 'CRDCFP1,AUDCFP1,ALDCFP1,FNDCFP1');
  const once = JSON.stringify(s); eq('a second apply returns false', ctx.dcfApply(s, qPo(), PM, AT), false); eq('...and changes nothing', JSON.stringify(s), once); }
{ const s = fresh(); ctx.nlLotHold = p => (p && p.id === 'PK6886-r3w7') ? { why: 'test' } : null; const res = ctx.dcfApply(s, qPo(), PM, AT); delete ctx.nlLotHold;
  ok('a run on hold is named: not ready to ship until the hold is lifted', /is on hold, so those Kg\/L are not ready to ship until the hold is lifted/.test(res.cascade[1])); }
{ const s = fresh(); const sig0 = ctx.dcfSig(s, qPo()); pk(s, 'PK6886-r3w7').shipKg = 400;
  ok('a change to a run of the PO after the ask changes the signature', ctx.dcfSig(s, qPo()) !== sig0);
  const s2 = fresh(); eq('the signature of the other fixes is as before (a fix asked before this build still approves)', ctx.dcfSig(s2, qLess('PK6880-r0kx', 20)).length > 0 && JSON.parse(ctx.dcfSig(s2, qLess('PK6880-r0kx', 20))).length, 4); }

/* the sheet as Shoaib sees it, to the last click before sending */
ctx.state = fresh();
let h = draw({ kind: 'po' });
eq('Which PO did not go lists the PO once, with its products (16f)', opts(h).filter(o => o.v === PO).map(o => o.t).join(' | '), 'COBO-2611-9374 · Vital Potash 3,000, Green Phosphate 6,750 · 9,750 Kg/L');
ok('the sheet says where the Kg go and when to use Truck came back', /The ticked products come off the DC with all their Kg\/L, and go back to their packing runs as stock cleared by QA/.test(h) && /use <b>Truck came back<\/b> instead/.test(h));
h = draw({ kind: 'po', part: PO, ticks: { [RID]: false }, reason: 'Green Phosphate stayed' });   /* 16f: pick the PO, untick what went */
ok('the Kg/L box shows the PO\'s 6,750 and cannot be typed in', /<input type="number" disabled value="6750">/.test(h));
ok('no warning; it shows what the Plant Manager will approve, and the send button', !/banner warn/.test(h) && /What the Plant Manager will approve/.test(h) && /onclick="submitDcFix\(\)">Send to the Plant Manager</.test(h));
eq('...and nothing was changed by drawing it', row(ctx.state, GID).voided, undefined);

/* ===== the bag warning (warn but allow) ===== */
{ const s = fresh();
  eq('30 Kg/L off 20 Kg/L bags: a warning with what the DC will show', ctx.dcfWarnings(s, qLess('PK6880-r0kx', 30)).join(), '30 Kg/L is not whole packs (20 Kg/L each). The DC will show 149 packs against 2,970 Kg/L.');
  eq('...and it is not a refusal', ctx.dcfProblems(s, qLess('PK6880-r0kx', 30)).join(), '');
  eq('whole bags (20 Kg/L): no warning', ctx.dcfWarnings(s, qLess('PK6880-r0kx', 20)).length, 0);
  eq('a run with no bag size (loose): no warning', ctx.dcfWarnings(s, qLess('PK6859-cw57', 33)).length, 0);
  eq('the other fixes: no warning', ctx.dcfWarnings(s, qPo()).length, 0); }
ctx.state = fresh();
h = draw({ kind: 'less', part: RID + '|PK6880-r0kx', kg: '30', reason: 'some bags stayed' });
ok('the sheet shows the warning, says it can still be sent, and still shows what will be approved', /<b>Check before sending:<\/b> 30 Kg\/L is not whole packs \(20 Kg\/L each\)\. The DC will show 149 packs against 2,970 Kg\/L\. You can still send it; the Plant Manager sees this too\./.test(h) && /What the Plant Manager will approve/.test(h) && /Send to the Plant Manager/.test(h));
ctx.state = fresh(); ctx.state.dcFixes = [Object.assign(qLess('PK6880-r0kx', 30), { id: 'DCFW1', status: 'asked', at: AT, sig: '' })];
ctx.state.role = 'Plant Manager'; ctx.state.currentUser = { username: 'pm1', name: 'Plant Mgr', role: 'Plant Manager' };
ctx.renderDcfReview('DCFW1'); h = el.modal.innerHTML;
ok('the Plant Manager sees the same warning before approving', /<b>Check before approving:<\/b> 30 Kg\/L is not whole packs/.test(h) && /Every figure that changes/.test(h));

/* ===== the independent review of 16e ===== */
{ const s = fresh(); row(s, RID).po = 'OTHER-PO'; const res = ctx.dcfApply(s, qPo(), PM, AT);
  ok('no other product of that PO on the DC: it leaves To invoice for this DC', /the DC is printed again without it, and it leaves To invoice for this DC$/.test(res.cascade[0])); }
{ const s = fresh(); const L = lineOf(s, GLID); const g = row(s, GID); g.dispatch = '2026-11-22';
  const other = JSON.parse(JSON.stringify(g)); other.id = 'SHOTHER'; other.dispId = 'DSPOTHER'; other.dc = '5300'; other.kg = 500; other.dispatch = '2026-11-10'; other.delivered = '2026-11-12'; other.dispCounted = true; s.shipments.push(other);
  L.dispatched = 7250; L.delivered = 7250; L.dispatchDate = '2026-11-22'; L.deliveredDate = '2026-11-23';
  ctx.dcfApply(s, qPo(), PM, AT);
  eq('another truck of the line stays: the line keeps 500 and takes that truck\'s dates', [L.dispatched, L.delivered, L.dispatchDate, L.deliveredDate].join(), '500,500,2026-11-10,2026-11-12'); }
{ const s = fresh(); ctx.dcfApply(s, qPo(), PM, AT);
  const c2 = { console, JSON, Math, Object, Array, String, state: s, may: () => true, toast() {}, denyRight: (a, b) => b, render() {},
    $: () => ({ classList: { add() {} }, innerHTML: '' }), document: { getElementById: () => ({ classList: { add() {} }, innerHTML: '' }) } };
  vm.createContext(c2); /* 2026-12-21a (D-438): openShipEdit keeps each truck's signature (shipEditSig), so the sandbox needs it too */
  vm.runInContext(H.grab('shipRowsByKey') + '\n' + H.grab('shipEditSig') + '\n' + H.grab('openShipEdit') + '\nvar shipEditForm=null; function renderShipEdit(){} function dtNotLeft(){ return false; } function dtVals(){ return {}; } function _av(x){ return String(x); }', c2);
  try { vm.runInContext('openShipEdit(' + JSON.stringify(DSP) + ')', c2); } catch (e) {}
  const f = vm.runInContext('shipEditForm', c2);
  eq('Shipments edit on that truck: only the part still on the DC (the removed PO is not edited or taken off again)', f && f.rows.map(r => r.s.id).join(), RID); }

/* ===== the Guide, Fix this, the build ===== */
ok('Fix this on a DC names the 5th fix', /nlDoor\('dcfix','The bags carried another batch, were repacked from other stock, some were left off the DC, less went than the DC shows, a whole PO did not go,/.test(html));
ok('the Guide rule says both', /When the Kg\/L entered are not whole packs \(bags or cans\), the sheet and the Plant Manager see a warning, and the fix can still go ahead/.test(html) && /<b>A whole PO did not go<\/b> takes that PO off the DC \(all its products on the DC are ticked; untick any that went; 1 request, 1 approval\)/.test(html));
ok('the build is 2026-12-16e or later, with its change log entry', /var BUILD_ID='(2026-12-(16[e-z]|1[7-9][a-z]|[23]\d[a-z])|20(2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])';/.test(html) && /ver:'2026-12-16e', date:'2026-12-16', title:"Fix a delivered DC: a whole PO; bag warning; Morning view items back"/.test(html));
process.exitCode = report('Fix a delivered DC: a whole PO; the bag warning (2026-12-16e, D-419, D-420)') ? 1 : 0;

/* BUILD 2026-12-16c. Fix a delivered DC, a 4th fix: less went than the DC shows (D-417). Tahir, 16 Dec 2026: DC 5349 said
   2,600 Kg of Basic, 2,580 Kg went; "I build a 4th fix"; the 20 Kg are "Still at the plant", so they go back to their packing
   run as stock cleared by QA. Runs on the DC 5310 records (fix5310-fixture.json), as dcfix04b. Run: node dcless1216c.test.js */
const H = require('./harness.js'); const vm = require('vm'); const fs = require('fs'); const { ok, eq, report, html } = H;
const FX = fs.readFileSync(__dirname + '/fix5310-fixture.json', 'utf8');
const a = html.indexOf('/* ===== FIX A DELIVERED DC'), z = html.indexOf('\nfunction pmvActionItems(){');
ok('the module is in o2s.html', a > 0 && z > a);
const line1 = n => { const i = html.indexOf('function ' + n + '('); return html.slice(i, html.indexOf('\n', i)); };
const src = (a > 0 && z > a ? html.slice(a, z) : '') + '\n' + line1('packFmt') + '\n' + line1('pmvWho') + '\n' + line1('pmvSame') + '\n' + H.grab('lotMoveLock');
let N = 0; const log = []; const toasts = [];
const ctx = { console, JSON, Math, Object, Array, String, Date, Promise,
  fmt: n => Math.round(n).toLocaleString(), qsEsc: x => String(x == null ? '' : x).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), _tx: x => String(x || ''),
  rights: {}, may: c => !!ctx.rights[c], denyRight: (c, w) => w + ': no right', toast: t => toasts.push(t), logAction: t => log.push(t),
  save() {}, render() {}, closeModal() {}, nid: p => p + 'T' + (++N), dataOnly: s => s, BUILD_ID: 'test',
  CORRECT_REASONS: [{ k: 'wrongrec', t: 'Wrong record' }], correctReasonText: k => k,
  printDC() {}, srvUpToDate: async () => true, _pmvSheetOpen: () => false,
  $: () => ({ classList: { add() {} }, innerHTML: '' }), document: { getElementById: () => null }, state: {} };
vm.createContext(ctx); vm.runInContext(src, ctx);
const fresh = () => JSON.parse(FX);
const pk = (s, id) => s.packingLog.find(p => p.id === id);
const line = (s, po, id) => s.orders.find(o => o.po === po).lines.find(l => l.id === id);
const row = (s, id) => s.shipments.find(x => x.id === id);
const SHOAIB = { name: 'Shoaib', user: 'shoaib', role: 'Warehouse' }, PM = { name: 'Plant Mgr', user: 'pm1', role: 'Plant Manager' };
const DSP = 'DSPmwq8pk1dpw1uyb', AT = '2026-12-16T11:00:00.000Z', RID = 'SHmwq8pk1f5o4rxn', LOT = 'PK6859-cw57', PO = 'COBO-2611-9374', LID = 'O84_6061-fvpnL10';
const qLess = k => ({ id: 'DCFL1', kind: 'less', dispId: DSP, dc: '5310', rowId: RID, lotId: LOT, kg: k == null ? 20 : k, brand: 'Vital Potash', reasonCode: 'wrongrec', reason: 'The DC said 3,000 Kg; 2,980 went, 20 Kg are still in the warehouse', proof: '', by: SHOAIB });

eq('the 4th fix has its name', ctx.DCF_KINDS.less, 'Less went than the DC shows');
eq('the 3 others are as before', [ctx.DCF_KINDS.batch, ctx.DCF_KINDS.repack, ctx.DCF_KINDS.missing].join('|'), 'Wrong batch on the bags|Repacked from other stock|Left off the DC');

/* the checks */
{ const s = fresh(); eq('20 Kg/L off DC 5310 Vital Potash: no problem', ctx.dcfProblems(s, qLess(20)).join('|'), '');
  ok('no Kg: refused', ctx.dcfProblems(s, qLess(0)).some(t => /Enter how many/.test(t)));
  ok('more than that part of the DC: refused', ctx.dcfProblems(s, qLess(3000)).some(t => /That part of the DC has only 2,960/.test(t)));
  ok('no part picked: refused', ctx.dcfProblems(s, Object.assign(qLess(20), { rowId: '', lotId: '' })).some(t => /Pick the part of the DC/.test(t)));
  ok('no reason: refused', ctx.dcfProblems(s, Object.assign(qLess(20), { reason: '' })).some(t => /Write what happened/.test(t))); }
{ const s = fresh(); s.shipments = s.shipments.filter(x => x.id === RID); const r = row(s, RID); r.batches = r.batches.filter(b => b.lotId === LOT); r.kg = 2960;
  ok('the whole DC: refused, use Truck came back', ctx.dcfProblems(s, qLess(2960)).some(t => /That is the whole DC: if nothing went, use Truck came back\./.test(t))); }
{ const s = fresh(); ctx.invNow = (d, po) => (d === DSP && po === PO) ? { taxInv: 'STI-77' } : null;
  ok('a DC marked invoiced on that PO: refused until the mark is undone', ctx.dcfProblems(s, qLess(20)).some(t => /DC 5310 is marked invoiced on PO COBO-2611-9374 \(sales tax invoice STI-77\)\. Undo the invoiced mark first, then fix the DC\./.test(t)));
  delete ctx.invNow; }

/* the fix */
{ const s = fresh(); const L0 = line(s, PO, LID), p0 = pk(s, LOT);
  eq('before: the DC row, the line, the run', [row(s, RID).kg, L0.dispatched, L0.delivered, p0.shipKg, ctx.dcfCleared(p0)].join(), '3000,3000,3000,2960,0');
  const res = ctx.dcfApply(s, qLess(20), PM, AT); ok('applied', !!res);
  const r = row(s, RID), L = line(s, PO, LID), p = pk(s, LOT);
  eq('the DC row: 20 less, the same DC number, revised', [r.kg, r.dc, r.dcRevised].join(), '2980,5310,1');
  eq('the DC row bags: 20 off the run named', r.batches.map(b => b.lotId + ' ' + b.kg).join('; '), 'PK6859-cw57 2940; PK6880-r0kx 40');
  eq('the PO line: shipped and delivered 20 less; ordered and packed as they were', [L.ordered, L.packed, L.dispatched, L.delivered].join(), '3000,3000,2980,2980');
  eq('the run: 20 less shipped, so 20 cleared and ready to ship again', [p.kg, p.insKg, p.shipKg, ctx.dcfCleared(p)].join(), '2960,2960,2940,20');
  ok('the run and the DC row carry a note with the fix', /DCFL1/.test(p.fixNote) && /did not go/.test(p.fixNote) && /DCFL1/.test(r.lessNote));
  eq('the register rows, with ids made from the fix', [s.corrections[0].id, s.corrections[0].op, s.audit[0].id, s.actionLog[0].id, s.fixNotices[0].id].join(), 'CRDCFL1,FIX DC,AUDCFL1,ALDCFL1,FNDCFL1');
  ok('the register says what, who asked and who approved', /Less went than the DC shows/.test(s.corrections[0].entityLabel) && /Asked by Shoaib/.test(s.corrections[0].reason) && /Approved by Plant Mgr/.test(s.corrections[0].reason));
  ok('the changes list the DC, the line and the run, before and after', s.fixNotices[0].changes.length === 3 && /2,980/.test(s.fixNotices[0].changes[0].after) && s.fixNotices[0].changes[1].after === '2,980 · 2,980' && s.fixNotices[0].changes[2].after === '20');
  ok('the cascade says the stock stays at the plant and the sale is less', /stay at the plant as stock cleared by QA/.test(res.cascade[0]) && /20 Kg\/L less/.test(res.cascade[0]));
  eq('the notice goes to the dispatch team, the Plant Manager, production and QA', s.fixNotices[0].roles.join(','), 'Warehouse,Supply Chain,Supply Chain Officer,Plant Manager,Production Manager,Production,QA Inspector');
  ok('the action log asks for the DC to be printed again', /Print DC 5310 again/.test(s.actionLog[0].what));
  const once = JSON.stringify(s); eq('a second apply returns false', ctx.dcfApply(s, qLess(20), PM, AT), false); eq('...and changes nothing', JSON.stringify(s), once); }
{ const s = fresh(); ctx.dcfApply(s, qLess(2960), PM, AT); const r = row(s, RID);
  eq('a whole run off the DC: its entry goes, the other stays', r.batches.map(b => b.lotId + ' ' + b.kg).join('; '), 'PK6880-r0kx 40');
  eq('...the row keeps the rest', r.kg, 40); }
{ const s = fresh(); const sig0 = ctx.dcfSig(s, qLess(20)); line(s, PO, LID).dispatched = 2999;
  ok('a change to the line after the ask changes the signature (approval then refuses and asks again)', ctx.dcfSig(s, qLess(20)) !== sig0); }

/* the independent review of 16c */
{ const s = fresh(); const r = row(s, RID); r.batches = r.batches.filter(b => b.lotId === LOT); r.kg = 2960;
  ok('the DC carries other parts too', s.shipments.filter(x => x.dispId === DSP && !x.voided && x.id !== RID).length > 0);
  ok('all of 1 PO on a DC with more: refused, not taken to 0 Kg', ctx.dcfProblems(s, qLess(2960)).some(t => /^That is all of COBO-2611-9374 Vital Potash on DC 5310\. To take all of it off, use A whole PO did not go\.$/.test(t))); }
{ const s = fresh(); const r = row(s, RID); const b = r.batches.find(x => x.lotId === LOT); r.kg = Math.round((r.kg - b.kg + 19.6) * 100) / 100; b.kg = 19.6;
  ok('not even 0.4 more than the bags of that run hold', ctx.dcfProblems(s, qLess(20)).some(t => /That part of the DC has only/.test(t))); }
{ const s = fresh(); ctx.nlLotHold = p => (p && p.id === LOT) ? { why: 'test' } : null; const res = ctx.dcfApply(s, qLess(20), PM, AT); delete ctx.nlLotHold;
  ok('a run on hold: the cascade says it is on hold, not cleared and ready', /which is on hold, so they are not ready to ship until the hold is lifted/.test(res.cascade[0]) && !/cleared by QA/.test(res.cascade[0])); }
{ const s = fresh(); row(s, RID).delivered = false; ctx.dcfApply(s, qLess(20), PM, AT); const L = line(s, PO, LID);
  eq('a DC not yet delivered: shipped 20 less, delivered as it was', [L.dispatched, L.delivered].join(), '2980,3000'); }

/* the sheet, Fix this, the Guide, the build */
ok('the ask sheet explains where the Kg go', /if\(f\.kind==='less'&&P\) h\+='<div class="note" style="margin-top:8px">Enter the Kg\/L that were on the DC but did not go\. They go back to this packing run as stock cleared by QA, ready to ship/.test(html));
ok('Fix this on a DC names the 4th fix', /nlDoor\('dcfix','The bags carried another batch, were repacked from other stock, some were left off the DC, less went than the DC shows, a whole PO did not go, or it went under the wrong PO'/.test(html));   /* 16e added the 5th fix to the same line */
ok('the Guide rule says it', /When less went than the DC shows, the Kg\/L that did not go come off the DC and off the PO’s shipped \(and delivered, when the DC was delivered\), and go back to their packing run as stock cleared by QA, ready to ship/.test(html) && /all of 1 PO on a DC that carries more \(that is <b>A whole PO did not go<\/b>\)/.test(html));
ok('the build is 2026-12-16c or later, with its change log entry', /var BUILD_ID='(2026-12-(16[c-z]|1[7-9][a-z]|[23]\d[a-z])|20(2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])';/.test(html) && /ver:'2026-12-16c', date:'2026-12-16', title:"Fix a delivered DC: less went than the DC shows"/.test(html));

process.exitCode = report('Fix a delivered DC: less went than the DC shows (2026-12-16c, D-417)') ? 1 : 0;

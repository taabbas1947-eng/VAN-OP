/* BUILD 2026-12-04b. Fix a delivered DC (D-395): Warehouse and Supply Chain ask, the Plant Manager approves,
   never the asker, not the COO; 3 kinds; every relevant role reads and signs. Tahir's rulings of 4 Dec 2026.
   The DC 5310 records (fix5310-fixture.json) are the proof: the tool's "wrong batch" and "repacked" fixes must land on the
   very figures the hand correction 12-04a (D-394) set. Run: node dcfix04b.test.js */
const H = require('./harness.js'); const vm = require('vm'); const fs = require('fs'); const { ok, eq, report, html } = H;
const FX = fs.readFileSync(__dirname + '/fix5310-fixture.json', 'utf8');
const a = html.indexOf('/* ===== FIX A DELIVERED DC'), z = html.indexOf('\nfunction pmvActionItems(){');
ok('the module is in o2s.html', a > 0 && z > a);
const line1 = n => { const i = html.indexOf('function ' + n + '('); return html.slice(i, html.indexOf('\n', i)); };
const src = (a > 0 && z > a ? html.slice(a, z) : '') + '\n' + line1('packFmt') + '\n' + line1('pmvWho') + '\n' + line1('pmvSame') + '\n' + H.grab('lotMoveLock') + '\n' + H.grab('srvNoCheck') + '\n' + H.grab('srvSheet') + '\n' + H.grab('saveSole');
let N = 0; const log = []; const toasts = [];
const ctx = { console, JSON, Math, Object, Array, String, Date, Promise,
  fmt: n => Math.round(n).toLocaleString(), qsEsc: x => String(x == null ? '' : x).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), _tx: x => String(x || ''),
  rights: {}, may: c => !!ctx.rights[c], denyRight: (c, w) => w + ': no right', toast: t => toasts.push(t), logAction: t => log.push(t),
  save() {}, render() {}, closeModal() {}, nid: p => p + 'T' + (++N), dataOnly: s => s, BUILD_ID: 'test',
  CORRECT_REASONS: [{ k: 'wrongrec', t: 'Wrong record' }, { k: 'keying', t: 'Keying' }], correctReasonText: k => k,
  printDC() {}, srvUpToDate: async () => true, _pmvSheetOpen: () => false,
  $: () => ({ classList: { add() {} }, innerHTML: '' }), document: { getElementById: () => null }, state: {} };
vm.createContext(ctx); vm.runInContext(H.grab('localDateOf') + '\n' + src, ctx);
const fresh = () => JSON.parse(FX);
const pk = (s, id) => s.packingLog.find(p => p.id === id);
const bt = (s, no) => s.batches.find(x => x.batchNo === no);
const line = (s, po, id) => s.orders.find(o => o.po === po).lines.find(l => l.id === id);
const row = (s, id) => s.shipments.find(x => x.id === id);
const sumRuns = (s, bid) => s.packingLog.filter(p => p.baseBatchId === bid && !p.void && !p.reversed).reduce((t, p) => t + p.kg, 0);
const SHOAIB = { name: 'Shoaib', user: 'shoaib', role: 'Supply Chain' }, PM = { name: 'Plant Mgr', user: 'pm1', role: 'Plant Manager' };
const DSP = 'DSPmwq8pk1dpw1uyb', AT = '2026-12-04T10:00:00.000Z';
const qBatch = () => ({ id: 'DCF1', kind: 'batch', dispId: DSP, dc: '5310', rowId: 'SHmwq8pk1f5o4rxn', lotId: 'PK6880-r0kx', toBatchId: 'B6102-pxk3', bagNo: '', kg: 40, brand: 'Vital Potash', reasonCode: 'wrongrec', reason: 'The 2 bags were VP26020', proof: '', by: SHOAIB });
const qRepack = () => ({ id: 'DCF2', kind: 'repack', dispId: DSP, dc: '5310', rowId: 'SHmwq8pk1etaeaoq', lotId: 'PK6886-r3w7', srcLotId: 'PK2086-y43i', kg: 500, brand: 'Green Phosphate', reasonCode: 'wrongrec', reason: 'Repacked from NPR26006', proof: '', by: SHOAIB });

/* 1. wrong batch: the same result as the hand fix of DC 5310, Vital Potash */
{ const s = fresh(); eq('batch: no problems on the 5310 records', ctx.dcfProblems(s, qBatch()).join('|'), '');
  const r = ctx.dcfApply(s, qBatch(), PM, AT); ok('batch: applied', !!r);
  const p = pk(s, 'PK6880-r0kx');
  eq('batch: the 40 Kg run names VP26020 with its dates', [p.baseBatchId, p.baseBatchNo, p.brandBatchNo, p.mfgDate, p.expDate].join(), 'B6102-pxk3,VP26020,VP26020,2026-11-02,2028-11-02');
  eq('batch: VP26021 made, packed, yield, lot, variance (as 12-04a)', (x => [x.producedKg, x.packedKg, x.actualYield, x.lots[0].qty, x.varianceKg].join())(bt(s, 'VP26021')), '2960,2960,2960,2960,40');
  eq('batch: VP26020 made, packed, yield, lot, variance (as 12-04a)', (x => [x.producedKg, x.packedKg, x.actualYield, x.lots[0].qty, x.varianceKg].join())(bt(s, 'VP26020')), '240,240,240,240,-40');
  eq('batch: packed equals runs for both', [sumRuns(s, 'B6788-1epc'), sumRuns(s, 'B6102-pxk3')].join(), '2960,240');
  eq('batch: the DC row', row(s, 'SHmwq8pk1f5o4rxn').batches.map(x => x.batch + '/' + x.brand + ' ' + x.kg).join('; '), 'VP26021/VP26021 2960; VP26020/VP26020 40');
  eq('batch: row keeps 3,000 and DC, revised', (x => [x.kg, x.dc, x.dcRevised].join())(row(s, 'SHmwq8pk1f5o4rxn')), '3000,5310,1');
  eq('batch: the QA pass names VP26020', s.inspections[0].batches[0].batch, 'VP26020');
  ok('batch: the made figures carry a note', /DCF1/.test(bt(s, 'VP26020').varianceNote) && /DCF1/.test(bt(s, 'VP26021').varianceNote));
  eq('batch: register rows with ids made from the fix', [s.corrections[0].id, s.corrections[0].op, s.audit[0].id, s.actionLog[0].id, s.fixNotices[0].id].join(), 'CRDCF1,FIX DC,AUDCF1,ALDCF1,FNDCF1');
  ok('batch: the register names who asked and who approved', /Asked by Shoaib/.test(s.corrections[0].reason) && /Approved by Plant Mgr/.test(s.corrections[0].reason));
  eq('batch: the notice goes to these roles', s.fixNotices[0].roles.join(','), 'Warehouse,Supply Chain,Supply Chain Officer,Plant Manager,Production Manager,Production,QA Inspector');
  ok('batch: the changes list before and after', s.fixNotices[0].changes.length >= 3 && s.fixNotices[0].changes.every(c => 'before' in c && 'after' in c));
  const once = JSON.stringify(s); eq('batch: a second apply returns false', ctx.dcfApply(s, qBatch(), PM, AT), false); eq('batch: and changes nothing', JSON.stringify(s), once);
  ok('batch: afterwards the same ask is refused (already that batch)', ctx.dcfProblems(s, qBatch()).some(t => /already the batch/.test(t))); }
/* part of a run: it splits */
{ const s = fresh(); const q = Object.assign(qBatch(), { kg: 20 }); ctx.dcfApply(s, q, PM, AT);
  const p = pk(s, 'PK6880-r0kx'), n = pk(s, 'PKDCF1-0');
  eq('split: 20 stay, 20 move to a new run on VP26020', [p.kg, p.baseBatchNo, n && n.kg, n && n.baseBatchNo, n && n.splitFrom.lotId].join(), '20,VP26021,20,VP26020,PK6880-r0kx');
  eq('split: the DC row has 3 entries, same 3,000', (x => x.batches.map(b => b.batch + ' ' + b.kg).join('; ') + ' = ' + x.batches.reduce((t, b) => t + b.kg, 0))(row(s, 'SHmwq8pk1f5o4rxn')), 'VP26021 2960; VP26021 20; VP26020 20 = 3000');
  eq('split: packed equals runs for both', [sumRuns(s, 'B6788-1epc'), bt(s, 'VP26021').packedKg, sumRuns(s, 'B6102-pxk3'), bt(s, 'VP26020').packedKg].join(), '2980,2980,220,220'); }
/* 2. repacked: the same result as the hand fix of DC 5310, Green Phosphate */
{ const s = fresh(); eq('repack: no problems', ctx.dcfProblems(s, qRepack()).join('|'), '');
  ctx.dcfApply(s, qRepack(), PM, AT);
  const q = pk(s, 'PK2086-y43i'), p = pk(s, 'PK6886-r3w7');
  eq('repack: the NPR26006 stock 850 -> 350, 250 shipped', [q.kg, q.insKg, q.shipKg].join(), '350,350,250');
  eq('repack: its moved-out record', q.movedOut.map(m => [m.moveId, m.kg, m.toPo, m.lotId].join('/')).join(), 'DCF2/500/COBO-2611-9374/PK6886-r3w7');
  eq('repack: the run comes from NPR26006, bags still NP26010', [p.baseBatchId, p.baseBatchNo, p.brandBatchNo, p.repackedFrom, p.movedFrom.lotId].join(), 'B2078-9snb,NPR26006,NP26010,NPR26006,PK2086-y43i');
  eq('repack: COBO-2608-4613 line (as 12-04a)', (l => [l.packed, l.produced, l.dispatched].join())(line(s, 'COBO-2608-4613', 'O43_2015-f9feL1')), '3100,3100,3000');
  eq('repack: NP26010 packed equals its runs (as 12-04a)', [bt(s, 'NP26010').packedKg, sumRuns(s, 'B6252-27l6')].join(), '16400,16400');
  eq('repack: NPR26006 packed equals its runs', [bt(s, 'NPR26006').packedKg, sumRuns(s, 'B2078-9snb')].join(), '850,850');
  eq('repack: the DC row (as 12-04a)', row(s, 'SHmwq8pk1etaeaoq').batches.map(x => x.batch + '/' + x.brand + ' ' + x.kg).join('; '), 'NP26010/NP26010 6250; NPR26006/NP26010 500');
  eq('repack: the QA pass names NPR26006 inside', s.inspections[1].batches[1].batch + '/' + s.inspections[1].batches[1].brand, 'NPR26006/NP26010');
  eq('repack: notice roles', s.fixNotices[0].roles.join(','), 'Warehouse,Supply Chain,Supply Chain Officer,Plant Manager,Production Manager,Production,QA Inspector'); }
/* 3. left off the DC: same PO stock */
const offFx = () => { const s = fresh(); const r = row(s, 'SHmwq8pk1f5o4rxn'); r.kg = 2960; r.batches = r.batches.slice(0, 1); pk(s, 'PK6880-r0kx').shipKg = 0;
  Object.assign(line(s, 'COBO-2611-9374', 'O84_6061-fvpnL10'), { dispatched: 2960, delivered: 2960, shortClose: { at: '2026-11-25', by: 'Shoaib' } }); return s; };
const qMiss = () => ({ id: 'DCF3', kind: 'missing', dispId: DSP, dc: '5310', toPo: 'COBO-2611-9374', toLid: 'O84_6061-fvpnL10', srcLotId: 'PK6880-r0kx', kg: 40, brand: 'Vital Potash', reasonCode: 'keying', reason: '2 bags not entered', by: SHOAIB });
{ const s = offFx(); eq('missing: no problems', ctx.dcfProblems(s, qMiss()).join('|'), ''); ctx.dcfApply(s, qMiss(), PM, AT);
  const r = row(s, 'SHmwq8pk1f5o4rxn'), l = line(s, 'COBO-2611-9374', 'O84_6061-fvpnL10');
  eq('missing: the row gets the 40 back', [r.kg, r.batches.map(b => b.batch + ' ' + b.kg).join('; '), r.dcRevised].join(' | '), '3000 | VP26021 2960; VP26021 40 | 1');
  eq('missing: the line dispatched and delivered', [l.dispatched, l.delivered].join(), '3000,3000');
  eq('missing: the run is shipped', pk(s, 'PK6880-r0kx').shipKg, 40);
  ok('missing: the close short is reopened', !!l.shortClose.reopenedAt && /DCF3/.test(l.shortClose.reopenedWhy));
  eq('missing: notice roles', s.fixNotices[0].roles.join(','), 'Warehouse,Supply Chain,Supply Chain Officer,Plant Manager,Production Manager,Production,QA Inspector'); }
/* left off the DC: a line with no row yet, stock from another PO */
{ const s = fresh(); s.orders[1].lines.push({ id: 'L99', brand: 'Green Phosphate', ordered: 500, packed: 0, produced: 0, dispatched: 0, delivered: 0 });
  const q = { id: 'DCF4', kind: 'missing', dispId: DSP, dc: '5310', toPo: 'COBO-2611-9374', toLid: 'L99', srcLotId: 'PK2086-y43i', kg: 200, brand: 'Green Phosphate', reason: 'x', by: SHOAIB };
  eq('missing other PO: no problems', ctx.dcfProblems(s, q).join('|'), ''); ctx.dcfApply(s, q, PM, AT);
  const nr = row(s, 'SHDCF4'), nl = pk(s, 'PKDCF4-0'), L = line(s, 'COBO-2611-9374', 'L99'), Ls = line(s, 'COBO-2608-4613', 'O43_2015-f9feL1');
  eq('missing other PO: a new row on DC 5310', nr && [nr.dc, nr.dispId, nr.po, nr.lid, nr.kg, nr.gatePass, nr.delivered].join(), '5310,DSPmwq8pk1dpw1uyb,COBO-2611-9374,L99,200,GP-0233,2026-11-23');
  eq('missing other PO: the stock moved and shipped', nl && [nl.po, nl.lid, nl.kg, nl.shipKg, nl.movedFrom.lotId, pk(s, 'PK2086-y43i').kg].join(), 'COBO-2611-9374,L99,200,200,PK2086-y43i,650');
  eq('missing other PO: lines', [L.packed, L.dispatched, L.delivered, Ls.packed].join(), '200,200,200,3400');
  eq('missing other PO: DC 5310 now 3 rows', s.shipments.filter(x => x.dc === '5310').length, 3); }
/* the checks */
const bad = (name, mk, f, re) => { const s = fresh(); const q = mk(); f(s, q); ok('check: ' + name, ctx.dcfProblems(s, q).some(t => re.test(t))); };
bad('truck still loading', qBatch, s => { s.shipments.forEach(x => { x.stage = 'loading'; }); }, /not left the plant/);
bad('no gate pass', qBatch, s => { s.shipments.forEach(x => { delete x.gatePass; }); }, /not left the plant/);
bad('no reason', qBatch, (s, q) => { q.reason = ' '; }, /Write what happened/);
bad('more than the entry', qBatch, (s, q) => { q.kg = 41; }, /has only 40/);
bad('another product', qBatch, (s, q) => { q.toBatchId = 'B6252-27l6'; }, /is NP 6.32, not Vital Potash/);
bad('no approved COA', qBatch, s => { bt(s, 'VP26020').lots[0].coa.status = 'pending'; }, /no approved COA/);
bad('repack: more than the stock has free', qRepack, s => { pk(s, 'PK2086-y43i').shipKg = 400; }, /has only 450/);
bad('repack: line would go below dispatched', qRepack, s => { line(s, 'COBO-2608-4613', 'O43_2015-f9feL1').dispatched = 3500; }, /less packed than it has dispatched/);
bad('repack: another brand', qRepack, s => { pk(s, 'PK2086-y43i').brand = 'Enroot'; }, /is Enroot, not Green Phosphate/);
bad('missing: over the order', () => Object.assign(qMiss(), { kg: 40 }), s => { line(s, 'COBO-2611-9374', 'O84_6061-fvpnL10').dispatched = 2990; pk(s, 'PK6880-r0kx').shipKg = 0; }, /room for only 10/);
bad('missing: stock not cleared by QA', qMiss, s => { pk(s, 'PK6880-r0kx').shipKg = 0; pk(s, 'PK6880-r0kx').insKg = 0; }, /has only 0 Kg\/L cleared/);
bad('missing: PO not on this truck', () => Object.assign(qMiss(), { toPo: 'COBO-2608-4613', toLid: 'O43_2015-f9feL1', srcLotId: 'PK2086-y43i' }), () => {}, /not on this truck/);
/* the independent review of 4 Dec */
bad('review: a truck still truck_planned has not left', qBatch, s => { s.shipments.forEach(x => { x.stage = 'truck_planned'; }); }, /not left the plant/);
bad('review: held source stock is not offered (repack)', qRepack, s => { pk(s, 'PK2086-y43i').qaHold = { at: 'x' }; }, /has only 0 Kg\/L cleared by QA, not held/);
bad('review: repack source must be cleared by QA', qRepack, s => { pk(s, 'PK2086-y43i').insKg = 400; }, /has only 150 Kg\/L cleared by QA/);
bad('review: a run that came by a stock move is refused', qBatch, s => { pk(s, 'PK6880-r0kx').movedFrom = { po: 'X', lotId: 'Y' }; }, /came from X by a stock move/);
bad('review: a run partly moved out is refused', qRepack, s => { pk(s, 'PK6886-r3w7').movedOut = [{ toPo: 'Z', kg: 1 }]; }, /partly moved to Z/);
{ const s = fresh(); const T = bt(s, 'VP26020'); T.producedKg = 220; T.disposedKg = 20; T.packedKg = 200;   /* 200 packed + 20 disposed = 220 made: nothing spare */
  ctx.dcfApply(s, qBatch(), PM, AT); eq('review: disposed Kg count as used: made rises by the 40', T.producedKg, 260); }
{ const s = fresh(); bt(s, 'VP26020').packedKg = 230;   /* already 30 over before the fix */
  ctx.dcfApply(s, qBatch(), PM, AT); eq('review: made never rises by more than the fix', bt(s, 'VP26020').producedKg, 240); }
{ const s = fresh(); const B = bt(s, 'VP26021'); B.disposedKg = 30;   /* 3000 made, 30 disposed; after the 40 leave, 2960 packed: 10 spare to give, not 40 */
  ctx.dcfApply(s, qBatch(), PM, AT); eq('review: the wrong batch gives back only what it has spare after disposed', B.producedKg, 2990); }
{ const s = fresh(); s.inspections.push({ id: 'INS2', pass: true, batches: [{ lotId: 'PK6880-r0kx', batch: 'VP26021', brand: 'VP26021', kg: 40 }] }, { id: 'INS3', reversed: true, batches: [{ lotId: 'PK6880-r0kx', batch: 'VP26021', kg: 40 }] });
  s.inspections[0].batches[0].kg = 20; s.inspections[1].batches = s.inspections[1].batches; const q = Object.assign(qBatch(), { kg: 40 });
  ctx.dcfApply(s, q, PM, AT);
  const moved = s.inspections.filter(i => !i.reversed).reduce((t, i) => t + i.batches.filter(b => b.batch === 'VP26020').reduce((u, b) => u + b.kg, 0), 0);
  eq('review: 40 Kg moved across inspections in all, not 40 in each', moved, 40);
  eq('review: a withdrawn inspection is left alone', s.inspections.find(i => i.id === 'INS3').batches[0].batch, 'VP26021'); }
{ const s = fresh(); ctx.state = s; s.role = 'Supply Chain'; s.currentUser = { name: 'Shoaib', username: 'shoaib' };
  const d = Object.assign(qBatch()); delete d.by; delete d.id; const r = ctx.dcfPreview(d);
  ok('review: the asker\'s preview shows the changes (draft without id or asker)', !!r && r.changes.length >= 3);
  ok('review: and the preview changes nothing', bt(s, 'VP26020').producedKg === 200 && !(s.corrections || []).length);
  s.dcFixes = [{ id: 'DCFX', kind: 'batch', dc: '<b>1</b>', kg: 1, brand: '<i>x</i>', status: 'refused', by: { name: '<s>a</s>', user: 'u', role: 'Warehouse' }, refusedBy: { name: 'PM' }, refusedWhy: '<img src=x onerror=alert(1)>', refusedAt: AT }];
  const w = ctx.dcfActionItems().map(i => i.what).join(' ');
  ok('review: Today job text is escaped', !/<img|<b>|<i>/.test(w) && /&#60;img/.test(w), w);
  /* 12-04c: the Today card shows the fix's own text (it carries an order line, which would otherwise name only the product), escaped once */
  const tb = {}; vm.createContext(tb); vm.runInContext(H.grab('_tdEsc') + '\n' + H.grab('_tdWhat'), tb);
  const it = ctx.dcfActionItems()[0]; it.o = { po: 'P1' }; it.l = { brand: 'Vital Potash' };
  eq('12-04c: the Today card shows the fix text, not the product line', tb._tdWhat(it), it.what); }
/* the signature: a change after the ask */
{ const s = fresh(); const g = ctx.dcfSig(s, qBatch()); row(s, 'SHmwq8pk1f5o4rxn').batches[0].kg = 2950; ok('sig: a change to the DC row changes it', ctx.dcfSig(s, qBatch()) !== g);
  const s2 = fresh(); const g2 = ctx.dcfSig(s2, qBatch()); bt(s2, 'NP26010').producedKg = 1; eq('sig: an unrelated batch does not', ctx.dcfSig(s2, qBatch()), g2); }
/* the flow: ask, cannot approve own, Plant Manager approves, reprint, notices */
(async () => {
  const s = fresh(); ctx.state = s; s.role = 'Supply Chain'; s.currentUser = { name: 'Shoaib', username: 'shoaib' };
  ctx.rights = { 'dc.fix_request': true };
  ctx.openDcFix(DSP); ok('flow: the sheet opens for a truck that left', !!ctx.dcfForm);
  ['part', 'toBatchId', 'kg', 'reason'].forEach((k, i) => ctx.dcfSet(k, ['SHmwq8pk1f5o4rxn|PK6880-r0kx', 'B6102-pxk3', '40', 'The 2 bags were VP26020'][i], k === 'kg'));
  ctx.submitDcFix(); const q = s.dcFixes && s.dcFixes[0];
  eq('flow: the ask is saved', q && [q.status, q.kind, q.kg, q.by.user, q.rowId, q.lotId].join(), 'asked,batch,40,shoaib,SHmwq8pk1f5o4rxn,PK6880-r0kx');
  eq('flow: nothing changed yet', bt(s, 'VP26020').producedKg, 200);
  ctx.openDcFix(DSP); ok('flow: a second ask on the same DC is stopped', toasts.some(t => /already waiting/.test(t)));
  const items = ctx.dcfActionItems(); eq('flow: Today job for the Plant Manager, not the asker', items.map(i => [i.role, i.label, (i.notWho || []).join()].join('/')).join(), 'Plant Manager/Approve DC fix/shoaib');
  ctx.rights = { 'dc.fix_request': true, 'dc.fix_approve': true }; await ctx.approveDcFix(q.id);
  eq('flow: the asker cannot approve, even holding the right', q.status, 'asked');
  ctx.rights = {}; s.role = 'COO'; s.currentUser = { name: 'Tahir', username: 'tahir' }; await ctx.approveDcFix(q.id);
  eq('flow: the COO without the right cannot approve', q.status, 'asked');
  ctx.rights = { 'dc.fix_approve': true }; s.role = 'Plant Manager'; s.currentUser = { name: 'Plant Mgr', username: 'pm1' };
  /* 31c (W4): the server cannot be asked, or the sign-in has ended: nothing is changed; the check is asked for strictly */
  { const was = ctx.srvUpToDate; let strict;
    for (const [ans, re] of [[null, /could not reach the server to check the records, so nothing was changed/], ['signin', /sign-in has ended, so nothing was changed/]]) {
      ctx.srvUpToDate = async (f, st) => { strict = st; return ans; }; toasts.length = 0; await ctx.approveDcFix(q.id);
      ok('31c: ' + (ans || 'no server') + ': not approved, stock unchanged, and said so', q.status === 'asked' && bt(s, 'VP26020').producedKg === 200 && toasts.some(t => re.test(t)) && strict === true); }
    ctx.srvUpToDate = was; }
  ok('31c: marking delivery skips a voided row', /if\(\(s\.dispId\|\|''\)===dispId && !s\.delivered && !s\.voided\)/.test(html));
  /* 31f (W4): the figures cannot be worked out: said, and nothing can be approved */
  { const was = ctx.dcfApply; ctx.dcfApply = () => { throw new Error('boom'); }; toasts.length = 0;
    ok('31f: the sheet says it cannot be approved', ctx.dcfNowProblems(q).some(t => /cannot work out the figures of this fix\. Do not approve it: tell the COO\./.test(t)));
    await ctx.approveDcFix(q.id);
    ok('31f: approving changes nothing', q.status === 'asked' && bt(s, 'VP26020').producedKg === 200 && toasts.some(t => /cannot work out/.test(t)));
    ctx.dcfApply = () => false; ok('31f: a fix already made is not called unworkable', !ctx.dcfNowProblems(q).some(t => /cannot work out/.test(t))); ctx.dcfApply = was;
    ok('31f: the ask sheet and Send say it too', /Do not send it: tell the COO\./.test(html) && /Nothing was sent: tell the COO\./.test(html)); }
  await ctx.approveDcFix(q.id);
  eq('flow: the Plant Manager approves', [q.status, q.approvedBy.user, q.reprint.status, bt(s, 'VP26020').producedKg].join(), 'done,pm1,open,240');
  eq('flow: then a job to print the DC again', ctx.dcfActionItems().map(i => [i.role, (i.alsoRoles || []).join('+'), i.label].join('/')).join(), 'Warehouse/Supply Chain+Supply Chain Officer/Print DC again');
  /* notices */
  const due = (role, user, name) => { s.role = role; s.currentUser = { name, username: user }; return ctx.dcfNoticesDue().length; };
  eq('notice: not to the QCM (ruling 4 Dec)', due('QCM', 'qcm1', 'Lab Head'), 0);
  eq('notice: due to the QA Inspector', due('QA Inspector', 'qa1', 'Inspector One'), 1);
  eq('notice: not to the asker', due('Supply Chain', 'shoaib', 'Shoaib'), 0);
  eq('notice: not to the approver', due('Plant Manager', 'pm1', 'Plant Mgr'), 0);
  eq('notice: not to Finance for a batch fix', due('Finance', 'fin1', 'Fin'), 0);
  eq('notice: not to the COO (ruling 4 Dec)', due('COO', 'tahir', 'Tahir Abbas'), 0);
  eq('notice: due to Warehouse', due('Warehouse', 'tahir', 'Tahir Abbas'), 1);
  ctx.dcfSignTyped['FN' + q.id] = 'Someone'; ctx.dcfNoticeSign('FN' + q.id); eq('notice: a wrong name does not sign', (s.noticeSigns || []).length, 0);
  ctx.dcfSignTyped['FN' + q.id] = 'tahir abbas'; ctx.dcfNoticeSign('FN' + q.id);
  eq('notice: the right name signs', (s.noticeSigns || []).map(x => [x.notice, x.user, x.role].join('/')).join(), 'FNDCF/tahir/Warehouse'.replace('FNDCF', 'FN' + q.id));
  eq('notice: then it is no longer due', ctx.dcfNoticesDue().length, 0);
  ok('notice: the card shows to whom it is due', (() => { s.role = 'QA Inspector'; s.currentUser = { name: 'Inspector One', username: 'qa1' }; return /Must read and sign/.test(ctx.dcfNoticeCard()); })());
  /* reprint */
  s.role = 'Warehouse'; ctx.dcfReprintDone(q.id, true); eq('reprint: printed and filed closes the job', [q.reprint.status, ctx.dcfActionItems().length].join(), 'printed,0');
  /* refuse */
  const s3 = fresh(); ctx.state = s3; s3.role = 'Warehouse'; s3.currentUser = { name: 'Store', username: 'store' }; ctx.rights = { 'dc.fix_request': true };
  ctx.openDcFix(DSP); ['kind', 'part', 'srcLotId', 'kg', 'reason'].forEach((k, i) => ctx.dcfSet(k, ['repack', 'SHmwq8pk1etaeaoq|PK6886-r3w7', 'PK2086-y43i', '500', 'repacked'][i], true)); ctx.submitDcFix();
  const q3 = s3.dcFixes[0]; s3.role = 'Plant Manager'; s3.currentUser = { name: 'Plant Mgr', username: 'pm1' }; ctx.rights = { 'dc.fix_approve': true };
  ctx.dcfRefuseWhy = ''; await ctx.refuseDcFix(q3.id); eq('refuse: needs a reason', q3.status, 'asked');
  ctx.dcfRefuseWhy = 'Check the bags first'; await ctx.refuseDcFix(q3.id);
  eq('refuse: refused, nothing changed', [q3.status, pk(s3, 'PK2086-y43i').kg].join(), 'refused,850');
  eq('refuse: the asker gets a job', ctx.dcfActionItems().map(i => [i.label, i.who].join('/')).join(), 'DC fix refused/store');
  /* the seed */
  const m = { masters: { roles: ['warehouse', 'supply-chain', 'supply-chain-officer', 'plant-manager', 'coo', 'finance'].map(id => ({ id })) } };
  ctx.seedDcFixRightsV1(m); const rr = m.masters.roleRights;
  eq('seed: who may ask', Object.keys(rr).filter(k => rr[k]['dc.fix_request']).join(), 'warehouse,supply-chain,supply-chain-officer');
  eq('seed: who may approve', Object.keys(rr).filter(k => rr[k]['dc.fix_approve']).join(), 'plant-manager');
  ok('seed: the COO holds neither, as a tick', rr.coo['dc.fix_request'] === false && rr.coo['dc.fix_approve'] === false && m.masters.roleRightsSet.coo['dc.fix_approve'] === true);
  rr.coo['dc.fix_approve'] = true; ctx.seedDcFixRightsV1(m); ok('seed: runs once (a later tick by the COO stays)', rr.coo['dc.fix_approve'] === true);
  /* wiring */
  ok('wiring: both rights are defined and live', /code:'dc\.fix_request'/.test(html) && /code:'dc\.fix_approve'/.test(html) && /'dc\.fix_request':true, 'dc\.fix_approve':true/.test(html));
  ok('wiring: the seed runs on load', /seedPmApproverOnlyV1\(s\); seedDcFixRightsV1\(s\);/.test(html));
  ok('wiring: Today lists the jobs', /dcfActionItems\(\)\.forEach/.test(html));
  ok('wiring: the 3 labels are in TD_LABEL, TD_NEXT, the case list and the escalation', ["'Approve DC fix':  {title", "'Approve DC fix':'Print DC again'", "case 'Approve DC fix':", "'Approve DC fix':[3,'COO']"].every(t => html.includes(t)));
  ok('wiring: not in TD_RIGHT: the job is the Plant Manager role\'s, as Approve move', !/'Approve DC fix':'dc\.fix_approve'/.test(html));
  ok('wiring: the refusal is a sent-back job', /GD_SENT_BACK=\['Refused','Move refused','DC fix refused'/.test(html));
  ok('wiring: the Documents report has the Fix button', /openDcFix\(\\''\+g\.dispId/.test(html));
  ok('wiring: Today shows the must read and sign card', /h\+=awayNoticeCard\(\); try\{ h\+=dcfNoticeCard\(\); \}/.test(html));
  report('dcfix04b');
})();

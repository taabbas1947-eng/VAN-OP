/* BUILD 2026-12-04d. Fix production (D-396): Option B and Tahir's rulings of 4 Dec 2026.
   Small fixes (up to 100 Kg/L on one shift, before the lab has the lot) the Production Manager makes directly, or checks when
   Production asks; big ones (more than 100 Kg/L, a lot the lab has, above the PO or the plan limit) the Plant Manager approves,
   never the asker, not the COO. Output above the PO becomes free stock of the batch. The roles touched read and sign.
   The proof case is VP26020 as it is on live (4 Dec): planned 200 for VG-FM-2610-1371, made 240, packed 240, closed, one certified
   lot of 240; Majid says it made 300. Run: node pfx04d.test.js */
const H = require('./harness.js'); const vm = require('vm'); const { ok, eq, report, html } = H;
const a = html.indexOf('/* ===== FIX PRODUCTION'), z = html.indexOf('/* ===== FIX A DELIVERED DC');
ok('the module is in o2s.html, before the DC fix', a > 0 && z > a);
const line1 = n => { const i = html.indexOf('function ' + n + '('); return html.slice(i, html.indexOf('\n', i)); };
const src = (a > 0 && z > a ? html.slice(a, z) : '') + '\n' + ['pmvWho', 'pmvSame', 'batchCeilingKg', 'batchOverPct', 'batchPackableKg'].map(line1).join('\n')
  + '\n' + H.grab('batchClearedKg') + '\n' + ['pfxFromPack', 'pfxDayProblem', 'dayStill', 'packDayCheck', 'dayAdd23i', 'dayLots23i', 'dayRuns23i', 'daySum23i', 'isoOk23i', 'pkDay23i', 'tinyDay', 'packFmt'].map(n => H.grab(n)).join('\n') + '\n' + H.grab('dcfChangesHTML');
let N = 0; const log = []; const toasts = [];
const ctx = { console, JSON, Math, Object, Array, String, Date, Promise,
  fmt: n => Math.round(n).toLocaleString(), qsEsc: x => String(x == null ? '' : x).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), _tx: x => String(x || ''),
  rights: {}, may: c => !!ctx.rights[c], denyRight: (c, w) => w + ': no right', toast: t => toasts.push(t), logAction: t => log.push(t),
  save() {}, render() {}, closeModal() {}, nid: p => p + (++N), dataOnly: s => s, BUILD_ID: 'test', evToday: () => '2026-12-04',
  CORRECT_REASONS: [{ k: 'wrongrec', t: 'Wrong record' }], correctReasonText: k => k,
  srvUpToDate: async () => true, _pmvSheetOpen: () => false,
  $: () => ({ classList: { add() {} }, innerHTML: '' }), document: { getElementById: () => null }, state: {} };
vm.createContext(ctx); vm.runInContext(H.grab('localDateOf') + '\n' + src + '\n' + H.grab('srvNoCheck') + '\n' + H.grab('srvSheet') + '\nfunction wdTurn(){ return 0; }\nvar DCF_NOFIG="O2S cannot work out the figures of this fix.";', ctx);   /* 28a: tested in whichdate1228a */
const PO = 'VG-FM-2610-1371', AT = '2026-12-04T10:00:00.000Z';
const fresh = () => ({
  batches: [
    { id: 'B6102-pxk3', batchNo: 'VP26020', base: 'Vital Potash', kind: 'po', po: PO, lineId: 'L1', plannedKg: 200, producedKg: 240, packedKg: 240, disposedKg: 0, status: 'closed', actualYield: 240, varianceKg: -40,
      lots: [{ id: 'LOT6108-lv98', lotNo: 'VP26020-L1', qty: 240, shift: 'Night', incharge: 'Bilal Younas', date: '2026-11-02', coa: { status: 'approved', qcNo: 'QC-1' } }] },
    { id: 'BK1', batchNo: 'VP26022', base: 'Vital Potash', kind: 'bulk', plannedKg: 1000, producedKg: 500, packedKg: 0, disposedKg: 0, status: 'open',
      lots: [{ id: 'LK1', lotNo: 'VP26022-L1', qty: 500, shift: 'Morning', incharge: 'Ali Raza', date: '2026-11-20', coa: null }] },
    { id: 'BK2', batchNo: 'VP26023', base: 'Vital Potash', kind: 'bulk', plannedKg: 1000, producedKg: 0, packedKg: 0, status: 'open', lots: [] },
    { id: 'BG1', batchNo: 'GP26001', base: 'Green Phosphate', kind: 'bulk', plannedKg: 1000, producedKg: 0, packedKg: 0, status: 'open', lots: [] },
    { id: 'BM1', batchNo: 'VP26024', base: 'Vital Potash', kind: 'multi', plannedKg: 400, producedKg: 100, packedKg: 0, status: 'open', allocations: [],
      lots: [{ id: 'LM1', lotNo: 'VP26024-L1', qty: 100, shift: 'Morning', incharge: 'Ali Raza', date: '2026-11-21', coa: null }] }],
  orders: [{ id: 'O1', po: PO, client: 'Vital Green', lines: [{ id: 'L1', brand: 'Vital Potash', base: 'Vital Potash', ordered: 200, produced: 200, packed: 200, prodComplete: '2026-11-02' }] }],
  shiftEntries: [
    { id: 'SE6107-hmsg', batchId: 'B6102-pxk3', batchNo: 'VP26020', date: '2026-11-02', shift: 'Night', incharge: 'Bilal Younas', kg: 200 },
    { id: 'SEK1', batchId: 'BK1', batchNo: 'VP26022', date: '2026-11-20', shift: 'Morning', incharge: 'Ali Raza', kg: 500 }],
  productionLog: [
    { id: 'PLmw07jr8b2elsoq', date: '2026-11-02', base: 'Vital Potash', kg: 200, po: PO, brand: 'Vital Potash', shift: 'Night', incharge: 'Bilal Younas', batchNo: 'VP26020' },
    { id: 'PLK1', date: '2026-11-20', base: 'Vital Potash', kg: 500, shift: 'Morning', incharge: 'Ali Raza', batchNo: 'VP26022' }],
  packingLog: [], corrections: [], audit: [], actionLog: [] });
const bt = (s, no) => s.batches.find(x => x.batchNo === no);
const MAJID = { name: 'Abdul Majid', user: 'majid', role: 'Production Manager' }, FAHIM = { name: 'Fahim Asghar', user: 'fahim', role: 'Plant Manager' },
  ALI = { name: 'Ali Raza', user: 'ali', role: 'Production' };
const as = (s, who, rights) => { s.role = who.role; s.currentUser = { name: who.name, username: who.user }; ctx.state = s; ctx.rights = rights; };
const qMore = () => ({ id: 'PFX1', kind: 'more', batchId: 'B6102-pxk3', lotId: 'LOT6108-lv98', batchNo: 'VP26020', lotNo: 'VP26020-L1', newKg: 300, where: '3 bags of 20 Kg, rack 4', reasonCode: 'wrongrec', reason: 'O2S stopped at the PO; 300 were made', proof: '', by: MAJID });

/* 1. VP26020: made more than O2S took, 240 -> 300 */
{ const s = fresh(); eq('more: no problems on the VP26020 records', ctx.pfxProblems(s, qMore()).join('|'), '');
  const big = ctx.pfxBig(s, qMore());
  ok('more: big, because the lab certified the lot and 60 Kg are above the PO', big.some(t => /certified/.test(t)) && big.some(t => /60 Kg\/L above the PO/.test(t)), big.join('; '));
  const r = ctx.pfxApply(s, qMore(), FAHIM, AT); ok('more: applied', !!r);
  const b = bt(s, 'VP26020');
  eq('more: made, yield, lot, variance', [b.producedKg, b.actualYield, b.lots[0].qty, b.varianceKg].join(), '300,300,300,-100');
  eq('more: the shift entry says what the shift made', s.shiftEntries[0].kg + '/' + s.shiftEntries[0].fixedBy, '300/PFX1');
  eq('more: the PO line is untouched (it was full)', [s.orders[0].lines[0].produced, s.orders[0].lines[0].packed, s.orders[0].lines[0].prodComplete].join(), '200,200,2026-11-02');
  eq('more: free stock above the PO', b.aboveOrderKg, 60);
  eq('more: the PO\'s log row stays 200; the extra has its own row, without a PO', s.productionLog.map(p => [p.id, p.kg, p.po || '-', !!p.aboveOrder].join('/')).join('; '),
    'PLPFX1a/60/-/true; PLmw07jr8b2elsoq/200/' + PO + '/false; PLK1/500/-/false');
  eq('more: ready to pack is the 60 Kg (the certificate covers the same lot)', ctx.batchPackableKg(b), 60);
  ok('more: the certificate records the change', b.lots[0].coa.status === 'approved' && b.lots[0].coa.qtyFixes.length === 1 && b.lots[0].coa.qtyFixes[0].to === 300);
  eq('more: register, audit, action and notice ids from the fix', [s.corrections[0].id, s.corrections[0].op, s.audit[0].id, s.actionLog[0].id, s.fixNotices[0].id].join(), 'CRPFX1,FIX PRODUCTION,AUPFX1,ALPFX1,FNPFX1');
  ok('more: the register names who asked and who approved, and where the extra is', /Asked by Abdul Majid/.test(s.corrections[0].reason) && /Approved by Fahim Asghar/.test(s.corrections[0].reason) && s.corrections[0].cascade.some(t => /rack 4/.test(t)));
  eq('more: the notice goes to these roles (QCM: certified; Warehouse: free stock)', s.fixNotices[0].roles.join(), 'Production,Production Manager,Plant Manager,QA Inspector,QCM,Warehouse');
  const once = JSON.stringify(s); eq('more: a second apply returns false', ctx.pfxApply(s, qMore(), FAHIM, AT), false); eq('more: and changes nothing', JSON.stringify(s), once); }
/* a certificate that carries its own certified Kg grows with the lot */
{ const s = fresh(); const L = s.batches[0].lots[0]; L.coa.certifiedKg = 240; L.certifiedKg = 240; L.coa.quantity = '240 Kg';
  ctx.pfxApply(s, qMore(), FAHIM, AT);
  eq('more: certified Kg and the printed quantity follow the lot', [L.coa.certifiedKg, L.certifiedKg, L.coa.quantity].join(), '300,300,300 Kg');
  eq('more: ready to pack is still 60', ctx.batchPackableKg(s.batches[0]), 60); }
/* as on live, 4 Dec: the certificate says 200 Kg under a lot of 240 (the DC fix of D-394/D-395 added 40 to the lot only) */
{ const s = fresh(); const L = s.batches[0].lots[0]; L.coa.certifiedKg = 200; L.certifiedKg = 200; L.coa.quantity = '200 Kg';
  eq('live: today nothing is packable', ctx.batchPackableKg(s.batches[0]), 0);
  ctx.pfxApply(s, qMore(), FAHIM, AT);
  eq('live: the certificate covers the whole lot of 300', [L.coa.certifiedKg, L.certifiedKg, L.coa.quantity].join(), '300,300,300 Kg');
  eq('live: the 60 Kg are ready to pack', ctx.batchPackableKg(s.batches[0]), 60);
  const q = Object.assign(qMore(), { id: 'PFXd', kind: 'qty', newKg: 280, where: '' }); ctx.pfxApply(s, q, FAHIM, AT);
  eq('live: coming down, the certificate never covers more than the lot', [L.coa.certifiedKg, L.certifiedKg].join(), '280,280'); }
/* the free stock comes off first when the Kg go down again */
{ const s = fresh(); ctx.pfxApply(s, qMore(), FAHIM, AT);
  const q = Object.assign(qMore(), { id: 'PFX2', kind: 'qty', newKg: 280, where: '' });
  eq('down: no problems', ctx.pfxProblems(s, q).join('|'), ''); ctx.pfxApply(s, q, FAHIM, AT);
  eq('down: made 280, free stock 40, PO line 200, above row 40', [bt(s, 'VP26020').producedKg, bt(s, 'VP26020').aboveOrderKg, s.orders[0].lines[0].produced, s.productionLog[0].kg].join(), '280,40,200,40');
  const q3 = Object.assign(qMore(), { id: 'PFX3', kind: 'qty', newKg: 200, where: '' });
  ok('down: not below what is packed (240)', ctx.pfxProblems(s, q3).some(t => /240 Kg\/L packed/.test(t)), ctx.pfxProblems(s, q3).join('|')); }

/* 2. a small fix by the Production Manager: made at once */
{ const s = fresh(); as(s, MAJID, { 'production.fix_request': true, 'production.fix_direct': true });
  ctx.openPfx('BK1', 'LK1'); ['kind', 'newKg', 'reason'].forEach((k, i) => ctx.pfxSet(k, ['qty', '450', 'Keyed 500, the sheet says 450'][i], true)); }
(async () => {
{ const s = ctx.state; await ctx.submitPfx(); const q = s.prodFixes && s.prodFixes[0];
  eq('direct: done at once, marked direct, the Production Manager approves himself', q && [q.status, q.direct, q.route, q.approvedBy.user].join(), 'done,true,pm,majid');
  eq('direct: made, lot, shift entry, log row', [bt(s, 'VP26022').producedKg, bt(s, 'VP26022').lots[0].qty, s.shiftEntries[1].kg, s.productionLog.find(p => p.id === 'PLK1').kg].join(), '450,450,450,450');
  ok('direct: the register says a small fix', /small fix, made directly/.test(s.corrections[0].reason));
  eq('direct: notice roles, no QCM, no Warehouse', s.fixNotices[0].roles.join(), 'Production,Production Manager,Plant Manager,QA Inspector');
  eq('direct: no Today job', ctx.pfxActionItems().length, 0); }

/* 3. Production asks a small fix: the Production Manager checks it */
{ const s = fresh(); as(s, ALI, { 'production.fix_request': true });
  ctx.openPfx('BK1', 'LK1'); ['kind', 'newKg', 'reason'].forEach((k, i) => ctx.pfxSet(k, ['qty', '520', 'Keyed 500, the sheet says 520'][i], true)); await ctx.submitPfx();
  const q = s.prodFixes[0]; eq('ask: waits for the Production Manager', [q.status, q.route].join(), 'asked,pm'); eq('ask: nothing changed yet', bt(s, 'VP26022').producedKg, 500);
  eq('ask: Today job', ctx.pfxActionItems().map(i => [i.label, i.role, (i.notWho || []).join()].join('/')).join(), 'Check production fix/Production Manager/ali');
  ctx.pfxForm = null; ctx.openPfx('BK1', 'LK1'); ok('ask: a second ask on the same lot opens the first', toasts.some(t => /already waiting/.test(t)));
  await ctx.approvePfx(q.id); eq('ask: the asker cannot approve', q.status, 'asked');
  as(s, MAJID, { 'production.fix_direct': true }); await ctx.approvePfx(q.id);
  eq('ask: the Production Manager approves; made 520', [q.status, q.approvedBy.user, bt(s, 'VP26022').producedKg].join(), 'done,majid,520');
  eq('ask: notice excludes nobody by role; due to neither the asker nor the approver', s.fixNotices[0].askedBy.user + '/' + s.fixNotices[0].approvedBy.user, 'ali/majid'); }

/* 31g (W4): the figures cannot be worked out: nothing is sent, saved or approved */
{ const s = fresh(); const was = ctx.pfxApply; const boom = () => { throw new Error('x'); };
  as(s, ALI, { 'production.fix_request': true }); const ask = async () => { ctx.pfxForm = null; ctx.openPfx('BK1', 'LK1'); ['kind', 'newKg', 'reason'].forEach((k, i) => ctx.pfxSet(k, ['qty', '520', 'Keyed 500, the sheet says 520'][i], true)); await ctx.submitPfx(); };
  ctx.pfxApply = boom; toasts.length = 0; await ask();
  ok('31g: not sent, and said', (s.prodFixes || []).length === 0 && toasts.some(t => /cannot work out the figures of this fix\. Nothing was sent: tell the COO\./.test(t)), toasts.join(' / '));
  as(s, MAJID, { 'production.fix_direct': true }); toasts.length = 0; await ask();
  ok('31g: a small fix is not saved either', (s.prodFixes || []).length === 0 && bt(s, 'VP26022').producedKg === 500 && toasts.some(t => /Nothing was sent/.test(t)));
  ctx.pfxApply = was; as(s, ALI, { 'production.fix_request': true }); await ask(); const q = s.prodFixes[0];
  as(s, MAJID, { 'production.fix_direct': true }); ctx.pfxApply = boom; toasts.length = 0; await ctx.approvePfx(q.id);
  ok('31g: not approved, and said', q.status === 'asked' && bt(s, 'VP26022').producedKg === 500 && toasts.some(t => /Do not approve it: tell the COO\./.test(t)), toasts.join(' / '));
  ctx.pfxApply = () => false; ok('31g: an already made fix is not called unworkable', !ctx.pfxNowProblems(q).some(t => /cannot work out/.test(t)));
  ctx.pfxApply = was; }

/* 4. a big fix asked by the Production Manager: the Plant Manager approves */
{ const s = fresh(); as(s, MAJID, { 'production.fix_request': true, 'production.fix_direct': true });
  ctx.openPfx('BK1', 'LK1'); ['kind', 'newKg', 'reason'].forEach((k, i) => ctx.pfxSet(k, ['qty', '700', 'Two shifts on one entry'][i], true)); await ctx.submitPfx();
  const q = s.prodFixes[0]; eq('big: not made directly; waits for the Plant Manager', [q.status, q.route, bt(s, 'VP26022').producedKg].join(), 'asked,plant,500');
  ok('big: the reason is the size', q.big.some(t => /more than 100/.test(t)), q.big.join());
  eq('big: Today job', ctx.pfxActionItems().map(i => i.label + '/' + i.role).join(), 'Approve production fix/Plant Manager');
  as(s, ALI, { 'production.fix_direct': true }); ok('big: the Production Manager\'s right does not decide it', !ctx.pfxMayDecide(q));
  as(s, FAHIM, { 'production.fix_approve': true }); ctx.pfxRefuseWhy = ''; await ctx.refusePfx(q.id); eq('refuse: needs a reason', q.status, 'asked');
  ctx.pfxRefuseWhy = 'Show me the shift sheet'; await ctx.refusePfx(q.id);
  eq('refuse: refused, nothing changed', [q.status, bt(s, 'VP26022').producedKg].join(), 'refused,500');
  eq('refuse: the asker gets a job', ctx.pfxActionItems().map(i => [i.label, i.who].join('/')).join(), 'Production fix refused/majid');
  ctx.notePfxRefusal(q.id); eq('refuse: noted, the job goes', ctx.pfxActionItems().length, 0); }
/* approve: re-checked; a change after the ask stops it */
{ const s = fresh(); as(s, MAJID, { 'production.fix_request': true });
  ctx.openPfx('B6102-pxk3', 'LOT6108-lv98'); ['kind', 'newKg', 'where', 'reason'].forEach((k, i) => ctx.pfxSet(k, ['more', '300', '3 bags', 'O2S stopped at the PO'][i], true)); await ctx.submitPfx();
  const q = s.prodFixes[0]; eq('VP26020 by the tool: goes to the Plant Manager', [q.status, q.route].join(), 'asked,plant');
  bt(s, 'VP26020').packedKg = 220; as(s, FAHIM, { 'production.fix_approve': true });
  ok('changed: the sheet says the records changed', ctx.pfxNowProblems(q).some(t => /changed after this was asked/.test(t)));
  await ctx.approvePfx(q.id); eq('changed: not approved', q.status, 'asked');
  bt(s, 'VP26020').packedKg = 240; await ctx.approvePfx(q.id);
  eq('approved: VP26020 made 300, free stock 60', [q.status, bt(s, 'VP26020').producedKg, bt(s, 'VP26020').aboveOrderKg].join(), 'done,300,60'); }

/* 5. logged on the wrong batch */
{ const s = fresh(); const q = { id: 'PFX9', kind: 'batch', batchId: 'BK1', lotId: 'LK1', toBatchId: 'BK2', reason: 'Keyed on VP26022, made on VP26023', by: MAJID };
  eq('batch: no problems', ctx.pfxProblems(s, q).join('|'), ''); ok('batch: 500 Kg move, so big', ctx.pfxBig(s, q).some(t => /more than 100/.test(t)));
  ctx.pfxApply(s, q, FAHIM, AT); const L = bt(s, 'VP26023').lots[0];
  eq('batch: the lot moves with a new number and where it came from', [bt(s, 'VP26022').lots.length, L.lotNo, L.movedFrom.batchNo, L.movedFrom.lotNo].join(), '0,VP26023-L1,VP26022,VP26022-L1');
  eq('batch: made on both', [bt(s, 'VP26022').producedKg, bt(s, 'VP26023').producedKg].join(), '0,500');
  eq('batch: the shift entry and the log row follow', [s.shiftEntries[1].batchId, s.shiftEntries[1].batchNo, s.productionLog.find(p => p.id === 'PLK1').batchNo].join(), 'BK2,VP26023,VP26023');
  ok('batch: a certified lot cannot move', ctx.pfxProblems(s, { kind: 'batch', batchId: 'B6102-pxk3', lotId: 'LOT6108-lv98', toBatchId: 'BK2', reason: 'x' }).some(t => /certificate names batch VP26020/.test(t)));
  ok('batch: not to another product', ctx.pfxProblems(s, { kind: 'batch', batchId: 'BK2', lotId: L.id, toBatchId: 'BG1', reason: 'x' }).some(t => /Green Phosphate, not Vital Potash/.test(t))); }
/* a PO batch's lot onto a bulk batch: off the PO line, and the free stock first */
{ const s = fresh(); const b = bt(s, 'VP26020'); b.packedKg = 0; s.orders[0].lines[0].packed = 0; b.lots[0].coa = null;
  ctx.pfxApply(s, { id: 'PFXb', kind: 'batch', batchId: 'B6102-pxk3', lotId: 'LOT6108-lv98', toBatchId: 'BK2', reason: 'x', by: MAJID }, FAHIM, AT);
  eq('batch from a PO batch: the PO line gives back 240, its row moves without a PO', [s.orders[0].lines[0].produced, s.orders[0].lines[0].prodComplete, s.productionLog.find(p => p.id === 'PLmw07jr8b2elsoq').batchNo, s.productionLog.find(p => p.id === 'PLmw07jr8b2elsoq').po || '-'].join(), '0,,VP26023,-'); }

/* review 4 Dec: 2 batches of one PO line; the line stays full and no free stock appears */
{ const s = fresh(); const L1 = s.orders[0].lines[0]; L1.packed = 0; s.batches[0].packedKg = 0; s.batches[0].lots[0].coa = null; s.batches[0].lots[0].qty = 100; s.batches[0].producedKg = 100; s.batches[0].lots.push({ id: 'LX2', lotNo: 'VP26020-L2', qty: 50, shift: 'Morning', incharge: 'Ali Raza', date: '2026-11-03', coa: null }); s.batches[0].producedKg = 150;
  s.batches.push({ id: 'BP2', batchNo: 'VP26025', base: 'Vital Potash', kind: 'po', po: PO, lineId: 'L1', plannedKg: 200, producedKg: 50, packedKg: 0, status: 'open', lots: [{ id: 'LP1', lotNo: 'VP26025-L1', qty: 50, shift: 'Night', incharge: 'Ali Raza', date: '2026-11-04', coa: null }] });
  const q = { id: 'PFXs', kind: 'batch', batchId: 'B6102-pxk3', lotId: 'LOT6108-lv98', toBatchId: 'BP2', reason: 'x', by: MAJID };
  eq('same line: no problems', ctx.pfxProblems(s, q).join('|'), ''); eq('same line: small (100 Kg, nothing above the PO)', ctx.pfxBig(s, q).join('|'), '');
  ctx.pfxApply(s, q, FAHIM, AT);
  eq('same line: line made 200, no free stock on either', [L1.produced, bt(s, 'VP26025').aboveOrderKg || 0, bt(s, 'VP26020').aboveOrderKg || 0, bt(s, 'VP26025').producedKg].join(), '200,0,0,150');
  eq('same line: the moved lot takes the next number', bt(s, 'VP26025').lots[1].lotNo, 'VP26025-L2');
  eq('lot numbers: the next on VP26020 is past L2', ctx.pfxNextLot(bt(s, 'VP26020')), 3); }
/* review 4 Dec: coming down takes this shift's free-stock row first */
{ const s = fresh(); const b = s.batches[0]; b.lots[0].coa = null; b.lots.push({ id: 'LB', lotNo: 'VP26020-L2', qty: 100, shift: 'Morning', incharge: 'Ali Raza', date: '2026-11-03', coa: null });
  ctx.pfxApply(s, Object.assign(qMore(), { id: 'PFXa1', newKg: 300 }), FAHIM, AT);
  ctx.pfxApply(s, { id: 'PFXa2', kind: 'more', batchId: b.id, lotId: 'LB', newKg: 120, where: 'x', reason: 'x', by: MAJID }, FAHIM, AT);
  ctx.pfxApply(s, { id: 'PFXa3', kind: 'qty', batchId: b.id, lotId: 'LB', newKg: 110, reason: 'x', by: MAJID }, FAHIM, AT);
  eq('free stock rows: the Morning shift\'s row comes down, the Night one stays', s.productionLog.filter(p => p.aboveOrder).map(p => p.shift + ' ' + p.kg).join(', '), 'Morning 10, Night 60'); }
/* review 4 Dec: not onto a pool, a by-product or a reconciled batch */
{ const s = fresh(); s.batches.push({ id: 'BR', batchNo: 'VP26026', base: 'Vital Potash', kind: 'bulk', reconciled: true, lots: [] }, { id: 'BPL', base: 'Vital Potash', kind: 'bulk', pool: true, lots: [] });
  ok('move: not onto a reconciled batch', ctx.pfxProblems(s, { kind: 'batch', batchId: 'BK1', lotId: 'LK1', toBatchId: 'BR', reason: 'x' }).some(t => /reconciled/.test(t)));
  ok('move: not onto a pool', ctx.pfxProblems(s, { kind: 'batch', batchId: 'BK1', lotId: 'LK1', toBatchId: 'BPL', reason: 'x' }).some(t => /pool or a by-product/.test(t))); }
/* 6. wrong shift, in-charge or date */
{ const s = fresh(); const q = { id: 'PFXm', kind: 'meta', batchId: 'B6102-pxk3', lotId: 'LOT6108-lv98', shift: 'Morning', incharge: '', date: '2026-11-03', reason: 'Night was keyed for the Morning shift', by: MAJID };
  eq('meta: no problems', ctx.pfxProblems(s, q).join('|'), ''); ok('meta: big on a certified lot', ctx.pfxBig(s, q).some(t => /certified/.test(t)));
  ctx.pfxApply(s, q, FAHIM, AT); const L = s.batches[0].lots[0];
  eq('meta: lot, shift entry and log row', [L.shift, L.date, L.incharge, s.shiftEntries[0].shift, s.shiftEntries[0].date, s.productionLog[0].shift, s.productionLog[0].date].join(), 'Morning,2026-11-03,Bilal Younas,Morning,2026-11-03,Morning,2026-11-03');
  eq('meta: made unchanged', bt(s, 'VP26020').producedKg, 240);
  ok('meta: a day not yet passed is refused', ctx.pfxProblems(s, Object.assign({}, q, { date: '2026-12-09' })).some(t => /day that has passed/.test(t)));
  ok('meta: nothing changed is refused', ctx.pfxProblems(s, Object.assign({}, q, { shift: 'Morning', date: '2026-11-03' })).some(t => /Change the shift/.test(t))); }

/* 7. refusals */
{ const s = fresh();
  ok('a batch for several POs is refused', /several POs/.test(ctx.pfxProblems(s, { kind: 'qty', batchId: 'BM1', lotId: 'LM1', newKg: 90, reason: 'x' })[0]));
  ok('0 Kg is refused: use Remove', ctx.pfxProblems(s, { kind: 'qty', batchId: 'BK1', lotId: 'LK1', newKg: 0, reason: 'x' }).some(t => /use Remove/.test(t)));
  ok('the same Kg is refused', ctx.pfxProblems(s, { kind: 'qty', batchId: 'BK1', lotId: 'LK1', newKg: 500, reason: 'x' }).some(t => /already/.test(t)));
  ok('more needs where the extra is', ctx.pfxProblems(s, Object.assign(qMore(), { where: '' })).some(t => /where the extra is/.test(t)));
  ok('a reason is needed', ctx.pfxProblems(s, Object.assign(qMore(), { reason: '' })).some(t => /Write what happened/.test(t)));
  ok('small means 100 Kg or less: 600 is small for the bulk batch', ctx.pfxBig(s, { kind: 'qty', batchId: 'BK1', lotId: 'LK1', newKg: 600 }).length === 0);
  ok('...and 601 is big', ctx.pfxBig(s, { kind: 'qty', batchId: 'BK1', lotId: 'LK1', newKg: 601 }).length === 1);
  ok('past 115% of plan is big', ctx.pfxBig(s, { kind: 'more', batchId: 'B6102-pxk3', lotId: 'LOT6108-lv98', newKg: 300 }).some(t => /115% of its plan/.test(t))); }
/* 8. Today text is escaped */
{ const s = fresh(); s.batches[1].batchNo = '<b>x'; as(s, ALI, { 'production.fix_request': true });
  s.prodFixes = [{ id: 'PFXe', kind: 'qty', batchId: 'BK1', lotId: 'LK1', batchNo: '<b>x', lotNo: '<i>', newKg: 520, status: 'asked', route: 'pm', at: AT, by: { name: '<s>', user: 'u' } }];
  const it = ctx.pfxActionItems()[0]; ok('escape: batch, lot and asker are escaped', it.pfx === 'PFXe' && !/<b>|<i>|<s>/.test(it.what), it.what); }
/* 9. the seed */
{ const m = { masters: { roles: [{ id: 'production', name: 'Production' }, { id: 'production-manager', name: 'Production Manager' }, { id: 'plant-manager', name: 'Plant Manager' }, { id: 'coo', name: 'COO' }, { id: 'qcm', name: 'QCM' }] } };
  ctx.seedProdFixRightsV1(m); const rr = m.masters.roleRights; const who = c => Object.keys(rr).filter(k => rr[k][c]).join();
  eq('seed: who may ask', who('production.fix_request'), 'production,production-manager');
  eq('seed: who makes small fixes', who('production.fix_direct'), 'production-manager');
  eq('seed: who approves big ones', who('production.fix_approve'), 'plant-manager');
  ok('seed: the COO holds none, as ticks', ['production.fix_request', 'production.fix_direct', 'production.fix_approve'].every(c => rr.coo[c] === false && m.masters.roleRightsSet.coo[c] === true));
  rr.coo['production.fix_approve'] = true; ctx.seedProdFixRightsV1(m); ok('seed: runs once', rr.coo['production.fix_approve'] === true); }
/* 10. wiring */
ok('wiring: the 3 rights are defined and live', ['request', 'direct', 'approve'].every(x => html.indexOf("code:'production.fix_" + x + "'") > 0) && /'production\.fix_request':true, 'production\.fix_direct':true, 'production\.fix_approve':true/.test(html));
ok('wiring: the seed runs on load', /seedDcFixRightsV1\(s\); seedProdFixRightsV1\(s\);/.test(html));
ok('wiring: Today lists the jobs', /pfxActionItems\(\)\.forEach/.test(html));
ok('wiring: the Today card shows the job\'s own text', /if\(it\.pfx\) return w;/.test(html));
ok('wiring: the lot list has the Fix button', /pfxLotButton\(sel,l\)/.test(html));
ok('wiring: escalation 3 days', /'Approve production fix':\[3,'COO'\],'Check production fix':\[3,'Plant Manager'\]/.test(html));
ok('wiring: the job names', ["'Approve production fix':{title:", "'Check production fix':{title:", "'Production fix refused':{title:"].every(x => html.indexOf(x) > 0));
ok('wiring: sign-off jobs', /'Approve DC fix','Approve production fix'/.test(html) && /'Production Manager':\['Check production fix','Check a date','Allow bag number'\]/.test(html));
{ const NR = require('../notify-routes.js');
  eq('wiring: phone alerts', [NR.JOB_ROLES['Approve production fix'], NR.JOB_ROLES['Check production fix'], NR.JOB_ROLES['Production fix refused'], NR.ESC_TO['Approve production fix'], NR.ESC_TO['Check production fix']].map(String).join('/'),
    'Plant Manager/Production Manager/null/COO/Plant Manager'); }
report('Fix production (2026-12-04d, D-396)');
})();

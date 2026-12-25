/* 21 Dec 2026 - A15 of the O2S Pending List (D-439, build 2026-12-21b).
   Tahir picked Option 1: on a line closed short, the pack date decides on every packing screen.
   Bags packed on or before the close day go on the line from the Pack sheet (as since 30d, D-353),
   from Pack... on a PO batch (submitProdQty) and from Divert (submitDivert, Pack into brand).
   A later pack date is refused, and so is any pack on a line closed as Supplied from stock outside O2S.
   All 3 write the same record (latePackRecord): line.latePacks, a log line, an audit row.
   The real functions run here; only the parts of the screens that are not about the close are stubbed.
   Run: node a15late1221b.test.js */
const H = require('./harness.js');
const vm = require('vm');
const { ok, eq, report, grab } = H;
const g = n => { try { return grab(n); } catch (e) { return ''; } };

const MASTERS = { shifts: ['Morning'], incharges: ['Faisal Nadeem'] };
const CLOSE_AT = '2026-12-10T07:00:00Z';   /* 10 Dec, Pakistan date */
const REAL = ['lineShortClosed', 'scCloseDay', 'localDateOf', 'tinyDay', 'latePackOk', 'latePackRefusal', 'shortCloseRefusal', 'scReason', 'scWho', 'latePackRecord', '_pe'].map(g).join('\n');
const GATE = ['packShiftIncGate', 'packFmt', 'packSizeOf', 'packEntryCalc', 'packConfirmGate', 'packShiftTotal', 'packRowExtras'].map(g).join('\n') + '\n' + H.bagSrc();

function line(extra) {
  return Object.assign({ id: 'L', brand: 'Enrich', base: 'Potassium Humate', ordered: 1000, packed: 400, produced: 400, delivered: 0,
    shortClose: { approvedAt: CLOSE_AT, approvedBy: 'Tahir Abbas', reasonCode: 'cancelled' } }, extra || {}); }
function base(extra, l) {
  const sb = Object.assign({ console, PACK_FLAG_KG: 10000, seedPackForBrand: () => 0, bpEsc: x => String(x), _uRole: () => ({ by: 'Abdul Majid' }), toasts: [], toast: m => sb.toasts.push(m), may: () => true,
    batchLabApproved: () => true, batchPackableKg: b => b.producedKg - b.packedKg, evDateGate: () => null, evToday: () => '2026-12-21', evStamp: () => ({}), packPriceGate: () => null, packPriceRecord: () => ({}),
    packDates: () => ({ mfgDate: '2026-12-09', expDate: '2028-12-09', shelfMonths: 24 }), SHELF_DEFAULT_MONTHS: 24, SHELF_OVERRIDE_ROLES: [], hardRole: () => false, fyKey: () => 'FY27',
    logs: [], logAction: m => sb.logs.push(m), _n: 0, nid: p => p + (++sb._n), multiTrueUpIfPlaced: () => {}, save: () => { sb.saved = 1; }, render: () => {}, closeModal: () => {}, fmt: String, denyRight: () => '',
    SHORTCLOSE_REASONS: [{ code: 'cancelled', label: 'Customer cancelled the balance' }, { code: 'outside_o2s', label: 'Supplied from stock outside O2S' }],
    TODAY: new Date('2026-12-21'), $: () => ({ classList: { add() {} } }), SEED: { brandMap: {} },
    state: { currentUser: { name: 'Jawad Naseer', username: 'jawad' }, role: 'Production', masters: MASTERS, packingLog: [], audit: [],
      batches: [{ id: 'B', batchNo: 'HG26038', base: 'Potassium Humate', producedKg: 4000, packedKg: 0, kind: 'po', po: 'P1', lineId: 'L' }],
      orders: [{ id: 'O', po: 'P1', client: 'Kissan Agri', lines: [l || line()] }] } }, extra);
  vm.createContext(sb); vm.runInContext(REAL + '\n' + GATE, sb); return sb; }
const L0 = sb => sb.state.orders[0].lines[0];

/* ---- Pack... on a PO batch (submitProdQty) ---- */
function runQty(date, l) {
  const sb = base({ pqForm: { oid: 'O', lid: 'L', bid: 'B', qty: 300, date, shift: 'Morning', incharge: 'Faisal Nadeem', printedMfg: '2026-12' } }, l);
  vm.runInContext(g('pqMax') + '\n' + g('submitProdQty') + '\nsubmitProdQty();', sb); return sb; }
{ const sb = runQty('2026-12-09');
  eq('Pack on a PO batch: bags packed the day before the close are taken', L0(sb).packed, 700);
  eq('...one packing row', sb.state.packingLog.length, 1);
  eq('...the line records a late pack', (L0(sb).latePacks || []).length, 1);
  const lp = (L0(sb).latePacks || [])[0] || {};
  eq('...with its pack date', lp.packDate, '2026-12-09');
  eq('...the close day', lp.closedOn, '2026-12-10');
  eq('...the close it was entered against', lp.closeAt, CLOSE_AT);
  eq('...and the packing row it made', lp.pk, sb.state.packingLog[0] && sb.state.packingLog[0].id);
  eq('...who entered it', lp.by, 'Jawad Naseer');
  ok('...a log line says it was packed after the close', sb.logs.some(m => /^Packed after the close was recorded/.test(m)));
  ok('...and an audit row', sb.state.audit.some(a => a.field === 'Packed after the close' && a.po === 'P1'));
  eq('...and it is saved', sb.saved, 1); }
{ const sb = runQty('2026-12-10'); eq('Pack on a PO batch: packed on the close day itself is taken', L0(sb).packed, 700); }
{ const sb = runQty('2026-12-11');
  eq('Pack on a PO batch: packed after the close day is refused', L0(sb).packed, 400);
  eq('...nothing is written', sb.state.packingLog.length + (L0(sb).latePacks || []).length, 0);
  ok('...and the reason says so', /closed short on 10 Dec 2026\. Bags packed after that day cannot go on this line/.test(sb.toasts.join(' '))); }
{ const sb = runQty('2026-12-09', line({ shortClose: { approvedAt: CLOSE_AT, approvedBy: 'Tahir Abbas', reasonCode: 'outside_o2s' } }));
  eq('Pack on a PO batch: a line closed as Supplied from stock outside O2S refuses every pack', L0(sb).packed, 400);
  ok('...and says why', /Supplied from stock outside O2S/.test(sb.toasts.join(' '))); }
{ const sb = runQty('2026-12-09', line({ shortClose: null }));
  eq('Pack on a PO batch: an open line packs as before', L0(sb).packed, 700);
  eq('...and records no late pack', (L0(sb).latePacks || []).length, 0);
  ok('...and no late-pack log line', !sb.logs.some(m => /Packed after the close/.test(m))); }
{ const sb = runQty('2026-12-09', line({ shortClose: { approvedAt: CLOSE_AT, reopenedAt: '2026-12-15T07:00:00Z', reasonCode: 'cancelled' } }));
  eq('Pack on a PO batch: a reopened line packs as an open line', L0(sb).packed, 700);
  eq('...with no late pack', (L0(sb).latePacks || []).length, 0); }

/* ---- Divert, Pack into brand (submitDivert) ---- */
function runDiv(date, l, mode) {
  const sb = base({ divForm: { poolId: 'P', mode: mode || 'pack', qty: 200, bid: 'B2', brand: 'Enrich', oid: 'O', lid: 'L', price: '', priceOk: false, shift: 'Morning', incharge: 'Faisal Nadeem', date, printedMfg: '2026-12' } }, l);
  sb.state.batches.push({ id: 'P', base: 'Potassium Humate', plannedKg: 400, pool: true, sources: [{ batch: 'B', batchNo: 'HG26038', kg: 400 }] });
  sb.state.batches.push({ id: 'B2', batchNo: 'HG26040', base: 'Potassium Humate', plannedKg: 1000, status: 'open' });
  vm.runInContext(['bpDone','bpName','bpStop','bpPoStop','divTargets'].map(g).join('\n') + '\n' + g('consumeDivertSources') + '\n' + g('submitDivert') + '\nsubmitDivert();', sb); return sb; }
{ const sb = runDiv('2026-12-08');
  eq('Divert: bags packed before the close day are taken', L0(sb).packed, 600);
  eq('...the pool gives them up', sb.state.batches[1].plannedKg, 200);
  eq('...the line records a late pack', (L0(sb).latePacks || []).length, 1);
  eq('...for the packing row it made', ((L0(sb).latePacks || [])[0] || {}).pk, sb.state.packingLog[0] && sb.state.packingLog[0].id);
  ok('...a log line', sb.logs.some(m => /^Packed after the close was recorded/.test(m)));
  ok('...and an audit row', sb.state.audit.some(a => a.field === 'Packed after the close')); }
{ const sb = runDiv('2026-12-12');
  eq('Divert: packed after the close day is refused', L0(sb).packed, 400);
  eq('...the pool keeps its stock', sb.state.batches[1].plannedKg, 400);
  ok('...with the reason', /Bags packed after that day cannot go on this line/.test(sb.toasts.join(' '))); }
{ const sb = runDiv('2026-12-08', line({ packed: 1000 }));
  eq('Divert: a closed line already fully packed is refused', sb.state.packingLog.length, 0);
  ok('...as a closed line', /is closed/.test(sb.toasts.join(' '))); }
{ const sb = runDiv('2026-12-08', null, 'recycle');
  eq('Divert, Recycle into a batch: not held by a closed line left picked on the Pack tab', sb.state.batches[2].recycledInputKg, 200); }

/* ---- the 2 screens ---- */
const SCREEN_STUBS = { packQtyHTML: () => '', evDateField: () => '', packDatesBlock: () => '', packShiftIncBlock: () => '', packConfirmBlock: () => '', packPriceBlock: () => '',
  qsEsc: x => String(x == null ? '' : x), stageOf: () => 'In production', unitOf: () => 'Kg', packNoteTxt: () => '', brandsForBase: () => ['Enrich'], BRAND_AKA: {} };
function screen(fn, form, date, l) {
  let html = '';
  const sb = base(Object.assign({}, SCREEN_STUBS, form, { $: id => id === 'modal' ? { set innerHTML(v) { html = v; }, get innerHTML() { return html; } } : { classList: { add() {} } } }), l);
  sb.poBatchesForLine = () => [sb.state.batches[0]];
  sb.state.batches.push({ id: 'P', base: 'Potassium Humate', plannedKg: 400, pool: true, sources: [{ batch: 'B', batchNo: 'HG26038', kg: 400 }] });
  vm.runInContext(['pqMax', 'renderProdQty', 'renderDivert', 'poLinesForBrand', 'brandCanon', 'packPoOptions', 'packLineLabel', 'divTargets'].map(g).join('\n') + '\n' + fn + '();', sb);
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '); }
{ const t = screen('renderProdQty', { pqForm: { oid: 'O', lid: 'L', bid: 'B', qty: '', date: '2026-12-09' } });
  ok('Pack on a PO batch, the box: says the line was closed short and on which day', /P1 · Enrich was closed short on 10 Dec 2026\. Only bags packed on or before that day can go on it/.test(t), t.slice(0, 400)); }
{ const t = screen('renderProdQty', { pqForm: { oid: 'O', lid: 'L', bid: 'B', qty: '', date: '2026-12-09' } }, null, line({ shortClose: null }));
  ok('...an open line has no such note', !/closed short/.test(t)); }
{ const t = screen('renderDivert', { divForm: { poolId: 'P', mode: 'pack', brand: 'Enrich', oid: '', lid: '', date: '2026-12-09' } });
  ok('Divert, the box: offers the closed line for a pack date on or before the close day', /P1/.test(t) && /closed short on 10 Dec 2026, only bags packed on or before that day/.test(t), t.slice(0, 600)); }
{ const t = screen('renderDivert', { divForm: { poolId: 'P', mode: 'pack', brand: 'Enrich', oid: '', lid: '', date: '2026-12-11' } });
  ok('...not for a later pack date', /no open PO/.test(t) && !/closed short on/.test(t)); }
{ const t = screen('renderDivert', { divForm: { poolId: 'P', mode: 'pack', brand: 'Enrich', oid: '', lid: '', date: '2026-12-09' } }, null, line({ shortClose: null }));
  ok('...an open line is offered with no close mark', /— pick PO —/.test(t) && !/closed short on/.test(t)); }

/* ---- after the independent review (21 Dec) ---- */
{ const t = screen('renderProdQty', { pqForm: { oid: 'O', lid: 'L', bid: 'B', qty: '', date: '2026-12-12' } });
  ok('review: Pack on a PO batch says at once when the date typed is after the close', /Bags packed after that day cannot go on this line/.test(t) && !/Only bags packed on or before/.test(t)); }
{ const t = screen('renderProdQty', { pqForm: { oid: 'O', lid: 'L', bid: 'B', qty: '', date: '2026-12-09' } }, null, line({ shortClose: { approvedAt: CLOSE_AT, approvedBy: 'Tahir Abbas', reasonCode: 'outside_o2s' } }));
  ok('review: ...and on a line closed as Supplied from stock outside O2S says no bags can go on it', /so no bags can be entered on it/.test(t) && !/Only bags packed on or before/.test(t)); }
{ const form = { poolId: 'P', mode: 'pack', brand: 'Enrich', oid: 'O', lid: 'L', price: '5', priceOk: true, date: '2026-12-12' };
  screen('renderDivert', { divForm: form });
  eq('review: Divert drops a closed line the new pack date no longer allows', form.oid + form.lid, '');
  eq('...and its price', form.price, ''); }
{ const form = { poolId: 'P', mode: 'pack', brand: 'Enrich', oid: 'O', lid: 'L', date: '2026-12-09' };
  screen('renderDivert', { divForm: form });
  eq('review: ...and keeps it while the date allows it', form.oid + form.lid, 'OL'); }
{ const t = screen('renderDivert', { divForm: { poolId: 'P', mode: 'pack', brand: 'Enrich', oid: '', lid: '', date: '2026-12-12' } });
  ok('review: Divert says why a closed line is not offered and to set the pack date', /no open PO for this pack date/.test(t) && /set the date the bags were actually packed/.test(t)); }
{ const t = screen('renderDivert', { divForm: { poolId: 'P', mode: 'pack', brand: 'Enrich', oid: '', lid: '', date: '2026-12-12' } }, null, line({ packed: 1000 }));
  ok('review: ...but not for a closed line already fully packed', /no open PO/.test(t) && !/for this pack date/.test(t)); }
ok('review: Supply Chain and the QA Inspector are told too', /\['Supply Chain','Supply Chain Officer','QA Inspector'\]\.indexOf\(role\)>-1\) h\+='<div class="note" style="margin-top:10px"><b>New on 21 Dec \(2026-12-21b\)/.test(g('guideMyJob')));

/* ---- the 3 screens share one record, the Pack sheet included ---- */
ok('the Pack sheet writes the late pack through latePackRecord', /if\(lineShortClosed\(l\)\) latePackRecord\(o,l,d,kg,state\.packingLog\[0\]\.id\);/.test(g('doPack')));
ok('Pack on a PO batch asks latePackRefusal with its pack date, not the refuse-all guard', /latePackRefusal\(_po,_pl,d\)/.test(g('submitProdQty')) && !/shortCloseRefusal\(/.test(g('submitProdQty')));
ok('Divert asks latePackRefusal with its pack date, not the refuse-all guard', /latePackRefusal\(o,l,d\)/.test(g('submitDivert')) && !/shortCloseRefusal\(/.test(g('submitDivert')));
ok('allocateStock is not opened by this change', /Use Pack\./.test(g('allocateStock')));

/* ---- Guide, changelog, documentation ---- */
const html = H.html;
ok('Guide, My job: the 21 Dec note for Production, Production Manager, Plant Manager and the COO', /New on 21 Dec \(2026-12-21b\)\.<\/b> Bags packed on or before the day a line was closed short can now be entered on it from all 3 packing screens/.test(g('guideMyJob')));
ok('Guide, the rules: After a line is closed short names the 3 screens', /from the Pack sheet, from <b>Pack\\u2026<\/b> on a PO batch(,| and) from Divert( and from <b>Correct a record \\u2192 Add missing packing<\/b>)? \(21 Dec\)/.test(g('guideRules')));
ok('changelog 2026-12-21b', /ver:'2026-12-21b'/.test(html) && /Changed \(A15 of the O2S Pending List, Tahir 21 Dec\)/.test(html));
ok('BUILD_ID is 2026-12-21b or later', /var BUILD_ID='2026-12-2(1[b-z]|[2-9][a-z])';|var BUILD_ID='2026-12-3|var BUILD_ID='202[7-9]-/.test(html));
ok('System documentation: D-439', /"id":"D-439"/.test(html));
report('A15: packing onto a line closed short, the pack date decides on every screen (2026-12-21b)');

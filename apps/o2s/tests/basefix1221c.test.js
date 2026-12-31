/* 21 Dec 2026 - build 2026-12-21c (D-440). Reported from the floor with a photo:
   the Pack sheet refused Ferti Huma for PO 4224000021 from Potassium Humate batch HG26057:
   "Ferti Huma is not packed from Potassium Humate. Pick a batch of Ferti Huma."
   Cause: the PO line was saved with base 'Ferti Huma' (the brand's own name), while the product list
   says Ferti Huma is packed from Potassium Humate. lineBases() counted only the line's own base and the
   Also packed from list, so the product's main base was missing. Correct a record (lineFixBases) already
   counted it since 5 Oct. Now lineBases() counts the line's base, the brand's main base, then Also packed from.
   The real doPack and lineBases run here. Run: node basefix1221c.test.js */
const H = require('./harness.js');
const vm = require('vm');
const fs = require('fs');
const path = require('path');
const { ok, eq, report, grab } = H;
const g = n => { try { return grab(n); } catch (e) { return ''; } };

/* ---- 1. lineBases alone ---- */
function lb(bm, l) { const sb = { SEED: { brandMap: bm }, BRAND_AKA: { 'Ferti Huma Pellets': 'Ferti Huma Pellet' } }; vm.createContext(sb);
  vm.runInContext(g('brandCanon') + '\n' + g('lineBases'), sb); return sb.lineBases(l).join('+'); }
const FH = { 'Ferti Huma': { base: 'Potassium Humate' } };
eq('the live case: a Ferti Huma line saved with base Ferti Huma may be packed from Potassium Humate', lb(FH, { brand: 'Ferti Huma', base: 'Ferti Huma' }), 'Ferti Huma+Potassium Humate');
eq('a line whose base is the brand base is unchanged', lb(FH, { brand: 'Ferti Huma', base: 'Potassium Humate' }), 'Potassium Humate');
eq('Also packed from still counts, after the main base', lb({ 'Max Amino': { base: 'Liquid Bio Stimulant', also: ['Amino Acid'] } }, { brand: 'Max Amino', base: 'Liquid Bio Stimulant' }), 'Liquid Bio Stimulant+Amino Acid');
eq('a line left on its old base (4 Dec move) keeps it first, then the main base', lb({ 'Max Amino': { base: 'Liquid Bio Stimulant', also: ['Amino Acid'] } }, { brand: 'Max Amino', base: 'Amino Acid' }), 'Amino Acid+Liquid Bio Stimulant');
eq('a brand not in the product list keeps only its own base', lb({}, { brand: 'X', base: 'X' }), 'X');
eq('an old spelling finds its product (Ferti Huma Pellets)', lb({ 'Ferti Huma Pellet': { base: 'Potassium Humate' } }, { brand: 'Ferti Huma Pellets', base: 'Ferti Huma Pellets' }), 'Ferti Huma Pellets+Potassium Humate');
eq('no line, no bases', lb(FH, null), '');

/* ---- 2. the Pack sheet, run for real: the photo of 21 Dec ---- */
function pack(bm, lineBase) {
  const sb = { console, PACK_FLAG_KG: 10000, seedPackForBrand: () => 0, toasts: [], toast: m => sb.toasts.push(m), may: () => true, batchLabApproved: () => true, batchPackableKg: b => b.producedKg - b.packedKg,
    evDateGate: () => null, evToday: () => '2026-12-21', evStamp: () => ({}), shortCloseRefusal: () => null, latePackRefusal: () => '', lineShortClosed: () => false, packPriceGate: () => null, packPriceRecord: () => ({}),
    packDates: () => ({ mfgDate: '2026-12-21', expDate: '2028-12-21', shelfMonths: 24 }), SHELF_DEFAULT_MONTHS: 24, SHELF_OVERRIDE_ROLES: [], hardRole: () => false, fyKey: () => 'FY27',
    syncPackBatchDates: () => {}, logAction: () => {}, nid: p => p + '1', multiTrueUpIfPlaced: () => {}, save: () => { sb.saved = 1; }, render: () => {}, closeModal: () => {}, fmt: String, denyRight: () => '',
    SEED: { brandMap: bm }, BRAND_AKA: {},
    state: { currentUser: { name: 'J' }, packingLog: [],
      batches: [{ id: 'B', batchNo: 'HG26057', kind: 'bulk', base: 'Potassium Humate', producedKg: 20048, packedKg: 0 }],
      orders: [{ id: 'O', po: '4224000021', client: 'LCI PAKISTAN LIMITED', lines: [{ id: 'L', brand: 'Ferti Huma', base: lineBase, ordered: 6800, packed: 0, produced: 0 }] }] },
    packForm: { bid: 'B', kg: 545, brand: 'Ferti Huma', oid: 'O', lid: 'L', brandBatch: 'HG26057', packDate: '2026-12-21', shift: 'Morning', incharge: 'Faisal Nadeem', printedMfg: '2026-12' } };
  vm.createContext(sb);
  vm.runInContext(['packShiftIncGate', 'packFmt', 'packEntryCalc', 'packConfirmGate', 'packShiftTotal', 'packRowExtras', 'brandCanon', 'lineBases'].map(g).join('\n') + '\n' + H.bagSrc() + '\n' + g('doPack') + '\ndoPack();', sb);
  return sb; }
{ const sb = pack(FH, 'Ferti Huma');
  ok('the photo case: no "is not packed from" refusal', !/is not packed from/.test(sb.toasts.join(' ')), sb.toasts.join(' | '));
  eq('...the PO line counts the pack', sb.state.orders[0].lines[0].packed, 545);
  eq('...the Potassium Humate batch counts it', sb.state.batches[0].packedKg, 545);
  eq('...one packing record, from HG26057', sb.state.packingLog.length + ':' + ((sb.state.packingLog[0] || {}).baseBatchNo || ''), '1:HG26057'); }
{ const sb = pack({ 'Ferti Huma': { base: 'Ferti Huma' } }, 'Ferti Huma');
  ok('a brand really made from another base is still refused', /Ferti Huma is not packed from Potassium Humate/.test(sb.toasts.join(' ')));
  eq('...and nothing moves', sb.state.orders[0].lines[0].packed + ':' + sb.state.batches[0].packedKg + ':' + sb.state.packingLog.length, '0:0:0'); }

/* ---- 2b. Divert, Pack to a PO (submitDivert), run for real: the same line from diverted Potassium Humate ---- */
{ /* the setup of a15late1221b.test.js, with the line open and saved with base Ferti Huma */
var MASTERS = { shifts: ['Morning'], incharges: ['Faisal Nadeem'] };
var CLOSE_AT = '2026-12-10T07:00:00Z';   /* 10 Dec, Pakistan date */
var REAL = ['lineShortClosed', 'scCloseDay', 'localDateOf', 'tinyDay', 'latePackOk', 'latePackRefusal', 'shortCloseRefusal', 'scReason', 'scWho', 'latePackRecord', '_pe'].map(g).join('\n');
var GATE = ['packShiftIncGate', 'packFmt', 'packSizeOf', 'packEntryCalc', 'packConfirmGate', 'packShiftTotal', 'packRowExtras'].map(g).join('\n') + '\n' + H.bagSrc();

function line(extra) {
  return Object.assign({ id: 'L', brand: 'Enrich', base: 'Potassium Humate', ordered: 1000, packed: 400, produced: 400, delivered: 0,
    shortClose: { approvedAt: CLOSE_AT, approvedBy: 'Tahir Abbas', reasonCode: 'cancelled' } }, extra || {}); }
function base(extra, l) {
  var sb = Object.assign({ console, PACK_FLAG_KG: 10000, seedPackForBrand: () => 0, bpEsc: x => String(x), _uRole: () => ({ by: 'Abdul Majid' }), toasts: [], toast: m => sb.toasts.push(m), may: () => true,
    batchLabApproved: () => true, batchPackableKg: b => b.producedKg - b.packedKg, evDateGate: () => null, evToday: () => '2026-12-21', evStamp: () => ({}), packPriceGate: () => null, packPriceRecord: () => ({}),
    packDates: () => ({ mfgDate: '2026-12-09', expDate: '2028-12-09', shelfMonths: 24 }), SHELF_DEFAULT_MONTHS: 24, SHELF_OVERRIDE_ROLES: [], hardRole: () => false, fyKey: () => 'FY27',
    logs: [], logAction: m => sb.logs.push(m), _n: 0, nid: p => p + (++sb._n), multiTrueUpIfPlaced: () => {}, save: () => { sb.saved = 1; }, render: () => {}, closeModal: () => {}, fmt: String, denyRight: () => '',
    SHORTCLOSE_REASONS: [{ code: 'cancelled', label: 'Customer cancelled the balance' }, { code: 'outside_o2s', label: 'Supplied from stock outside O2S' }],
    TODAY: new Date('2026-12-21'), $: () => ({ classList: { add() {} } }), SEED: { brandMap: {} },
    state: { currentUser: { name: 'Jawad Naseer', username: 'jawad' }, role: 'Production', masters: MASTERS, packingLog: [], audit: [],
      batches: [{ id: 'B', batchNo: 'HG26038', base: 'Potassium Humate', producedKg: 4000, packedKg: 0, kind: 'po', po: 'P1', lineId: 'L' }],
      orders: [{ id: 'O', po: 'P1', client: 'Kissan Agri', lines: [l || line()] }] } }, extra);
  vm.createContext(sb); vm.runInContext(REAL + '\n' + GATE, sb); return sb; }
var L0 = sb => sb.state.orders[0].lines[0];
function runDiv(date, l, mode) {
  const sb = base({ divForm: { poolId: 'P', mode: mode || 'pack', qty: 200, bid: 'B2', brand: 'Enrich', oid: 'O', lid: 'L', price: '', priceOk: false, shift: 'Morning', incharge: 'Faisal Nadeem', date, printedMfg: '2026-12' } }, l);
  sb.state.batches.push({ id: 'P', base: 'Potassium Humate', plannedKg: 400, pool: true, sources: [{ batch: 'B', batchNo: 'HG26038', kg: 400 }] });
  sb.state.batches.push({ id: 'B2', batchNo: 'HG26040', base: 'Potassium Humate', plannedKg: 1000, status: 'open' });
  vm.runInContext(g('consumeDivertSources') + '\n' + g('submitDivert') + '\nsubmitDivert();', sb); return sb; }
  const fh = (bm) => { const l = line({ brand: 'Ferti Huma', base: 'Ferti Huma', shortClose: null, packed: 0, ordered: 6800 }); const sb0 = runDivFH(l, bm); return sb0; };
  function runDivFH(l, bm) { const sb = base({ SEED: { brandMap: bm }, BRAND_AKA: {}, divForm: { poolId: 'P', mode: 'pack', qty: 200, bid: 'B2', brand: 'Ferti Huma', oid: 'O', lid: 'L', price: '', priceOk: false, shift: 'Morning', incharge: 'Faisal Nadeem', date: '2026-12-21', printedMfg: '2026-12' } }, l);
    vm.runInContext(g('brandCanon'), sb);
    sb.state.batches.push({ id: 'P', base: 'Potassium Humate', plannedKg: 400, pool: true, sources: [{ batch: 'B', batchNo: 'HG26038', kg: 400 }] });
    sb.state.batches.push({ id: 'B2', batchNo: 'HG26040', base: 'Potassium Humate', plannedKg: 1000, status: 'open' });
    vm.runInContext(g('consumeDivertSources') + '\n' + g('submitDivert') + '\nsubmitDivert();', sb); return sb; }
  { const sb = fh(FH);
    ok('Divert: Ferti Huma (line base Ferti Huma) is taken from diverted Potassium Humate', !/can only pack into a same-product/.test(sb.toasts.join(' ')), sb.toasts.join(' | '));
    eq('...the line counts it', L0(sb).packed, 200); }
  { const sb = fh({ 'Ferti Huma': { base: 'Ferti Huma', also: ['Potassium Humate'] } });
    ok('Divert: Also packed from alone still does not open Divert (R-047)', /can only pack into a same-product/.test(sb.toasts.join(' ')));
    eq('...and nothing moves', L0(sb).packed, 0); }
}
/* ---- 3. the product list builds the brand map: Ferti Huma's main base is Potassium Humate ---- */
{ const snap = path.join(__dirname, '..', '..', '..', 'data', 'snap-2026-11-29.json');
  if (fs.existsSync(snap)) {
    const s = JSON.parse(fs.readFileSync(snap, 'utf8'));
    const sb = { SEED: { catalog: {} }, console }; vm.createContext(sb);
    try { vm.runInContext(g('applyProductsV1'), sb); sb.applyProductsV1(s); } catch (e) { }
    eq('snapshot of 29 Nov: the product list gives Ferti Huma the base Potassium Humate', (sb.SEED.brandMap && sb.SEED.brandMap['Ferti Huma'] || {}).base, 'Potassium Humate');
    const o = s.orders.find(x => x.po === '4224000021'), ls = (o && o.lines || []).filter(l => l.brand === 'Ferti Huma');
    eq('snapshot of 29 Nov: both Ferti Huma lines of 4224000021 were saved with base Ferti Huma', ls.map(l => l.base).join(), 'Ferti Huma,Ferti Huma');
    const sb2 = { SEED: sb.SEED, BRAND_AKA: {} }; vm.createContext(sb2); vm.runInContext(g('brandCanon') + '\n' + g('lineBases'), sb2);
    ok('snapshot of 29 Nov: both may now be packed from Potassium Humate', ls.length === 2 && ls.every(l => sb2.lineBases(l).indexOf('Potassium Humate') > -1));
  } else console.log('  (skipped: data/snap-2026-11-29.json is not on this computer; it is not in git)'); }

/* ---- 4. the Guide, the changelog, the build ---- */
const html = H.html;
ok('BUILD_ID is 2026-12-21c or later', /var BUILD_ID='(?:2026-12-(21[c-z]|2[2-9][a-z])|20(?:2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])'|var BUILD_ID='2026-12-3|var BUILD_ID='20(?:2[7-9]|[3-9]\d)-/.test(html) || /var BUILD_ID='2027-/.test(html));
ok('the changelog has 2026-12-21c', /\{ver:'2026-12-21c'/.test(html));
ok('the Guide (My job) tells the packers', /Fixed on 21 Dec \(2026-12-21c\)\.<\/b> The Pack sheet no longer refuses a brand from the base the product list gives it/.test(html));
ok('the Guide rule names the 3 bases a line may be packed from', /A PO line may always be packed from its own base, from the base the product list gives its brand, and from the bases added here/.test(html));
ok('the System documentation has D-440', /"id":"D-440"/.test(html));
process.exitCode = report('The brand base from the product list counts on the Pack sheet (21c)') ? 1 : 0;

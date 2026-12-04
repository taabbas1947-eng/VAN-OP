/* BUILD 2026-12-04e. The base change (D-397): Liquid Bio Stimulant becomes the main base of Max Amino, Tornado- and Tornado 500 ML,
   Amino Acid their 2nd base; open lines still on Amino Acid with nothing made move. Tahir ruled 2 Nov 2026, built 4 Dec.
   The fixture is live as read on 4 Dec. Run: node base04e.test.js */
const H = require('./harness.js'); const vm = require('vm'); const { ok, eq, report, html } = H;
let src = ''; try { src = H.grab('baseLBS04eV1'); } catch (e) {}
const v = html.match(/var BASE04E_BRANDS=[^\n]*\n/);
ok('the base change is in o2s.html', !!src && !!v);
const ctx = { JSON, Math, Object, Array, String, Date, applied: 0, applyCustomProducts() { ctx.applied++; } };
vm.createContext(ctx); vm.runInContext((v ? v[0] : '') + src, ctx);
const P = (brand, base, also, x) => Object.assign({ brand, base, alsoBases: also, active: true }, x || {});
const L = (id, brand, ordered, x) => Object.assign({ id, brand, base: 'Amino Acid', ordered, produced: 0, packed: 0, dispatched: 0 }, x || {});
const fresh = () => ({
  masters: { products: [P('Tornado-', 'Amino Acid', ['Liquid Bio Stimulant']), P('Max Amino', 'Amino Acid', ['Liquid Bio Stimulant']), P('Tornado 500 ML', 'Amino Acid', ['Liquid Bio Stimulant']),
    P('Liquid Bio Stimulant', 'Liquid Bio Stimulant'), P('Amino Acid', 'Amino Acid'), P('Max Sulfur', 'Sulfur')] },
  orders: [
    { po: '250700003', lines: [L('a1', 'Tornado 500 ML', 912, { packed: 500, dispatched: 500, shortClose: { approvedAt: '2026-10-30' } })] },
    { po: 'Maxim Old POs', lines: [L('a2', 'Max Amino', 300, { shortClose: { requestedAt: '2026-09-26', refusedAt: '2026-09-26', refusedWhy: 'Fulfill the order' } }), L('a2c', 'Max Amino', 40, { shortClose: { approvedAt: '2026-11-20' } }), L('a2b', 'Max Sulfur', 50, { base: 'Sulfur' })] },
    { po: 'COBO-2608-4613', lines: [L('a3', 'Tornado', 60, { packed: 60, dispatched: 60 })] },
    { po: '22868', lines: [L('O1L0', 'Max Amino', 500, { rmStatus: 'full', rmReady: '2026-09-14', canMakeKg: null, prRaised: '' })] }, { po: '22867', lines: [L('O2L0', 'Max Amino', 500, { rmStatus: 'full', rmReady: '2026-09-14' })] },
    { po: 'COBO-2611-9374', lines: [L('a4', 'Tornado-', 80, { packed: 80, dispatched: 80 })] }],
  batches: [{ batchNo: 'AM26002', base: 'Amino Acid', kind: 'bulk', reconciled: true }], audit: [], corrections: [], actionLog: [] });
const pr = (s, b) => s.masters.products.find(p => p.brand === b);
const ln = (s, id) => s.orders.flatMap(o => o.lines).find(l => l.id === id);
{ const s = fresh(); const r = ctx.baseLBS04eV1(s);
  eq('products: main base Liquid Bio Stimulant, 2nd base Amino Acid', ['Max Amino', 'Tornado-', 'Tornado 500 ML'].map(b => pr(s, b).base + '/' + pr(s, b).alsoBases.join('+')).join(', '),
    'Liquid Bio Stimulant/Amino Acid, Liquid Bio Stimulant/Amino Acid, Liquid Bio Stimulant/Amino Acid');
  eq('products: others untouched', [pr(s, 'Max Sulfur').base, pr(s, 'Amino Acid').base, pr(s, 'Liquid Bio Stimulant').base].join(), 'Sulfur,Amino Acid,Liquid Bio Stimulant');
  eq('lines: the 3 open Maxim lines move, Maxim Old POs too (its close short was refused, as on live)', [ln(s, 'a2').base, ln(s, 'O1L0').base, ln(s, 'O2L0').base].join(), 'Liquid Bio Stimulant,Liquid Bio Stimulant,Liquid Bio Stimulant');
  eq('lines: closed short and delivered lines keep Amino Acid', ['a1', 'a2c', 'a3', 'a4'].map(i => ln(s, i).base).join(), 'Amino Acid,Amino Acid,Amino Acid,Amino Acid');
  eq('lines: another product untouched', ln(s, 'a2b').base, 'Sulfur');
  eq('raw material: a moved line checked on the Amino Acid recipe goes back to RM Check (live: all 3 full)', [ln(s, 'O1L0').rmStatus, ln(s, 'O1L0').rmReady, ln(s, 'O2L0').rmStatus, ln(s, 'O2L0').rmReady, !!ln(s, 'O1L0').rmRecheckAt].join('|'), 'pending||pending||true');
  eq('raw material: a line never checked is left as it was', [ln(s, 'a2').rmStatus, ln(s, 'a2').rmRecheckAt].join('|'), '|');
  ok('raw material: the correction records the old check and says why', (() => { const c = s.corrections.find(x => x.id === 'CRbase04e-O1L0'); return c.changes.length === 2 && c.changes[1].before === 'full (ready 2026-09-14)' && /back with Supply Chain/.test(c.cascade.join()); })());
  eq('raw material: a closed line keeps its check', ln(s, 'a1').rmStatus, undefined);
  eq('register: 1 correction per moved line', s.corrections.map(c => c.id + ':' + c.changes[0].before + '>' + c.changes[0].after).sort().join(), 'CRbase04e-O1L0:Amino Acid>Liquid Bio Stimulant,CRbase04e-O2L0:Amino Acid>Liquid Bio Stimulant,CRbase04e-a2:Amino Acid>Liquid Bio Stimulant');
  eq('audit: 3 products + 3 lines, fixed ids', s.audit.map(a => a.id).sort().join(), 'AU-base04e-Max Amino,AU-base04e-O1L0,AU-base04e-O2L0,AU-base04e-Tornado 500 ML,AU-base04e-Tornado-,AU-base04e-a2');
  eq('action log: 1 row', s.actionLog.map(a => a.id).join(), 'ALbase04e');
  ok('flag set, with what was done', !!s.masters._baseLBS04e && s.masters._baseLBS04e.did.length === 6 && r.missing.length === 0);
  ok('the product lists are rebuilt', ctx.applied === 1);
  const once = JSON.stringify(s); eq('runs once: a second load returns nothing and changes nothing', ctx.baseLBS04eV1(s), null); eq('...nothing changed', JSON.stringify(s), once); }
/* a line with something made stays, and is named */
{ const s = fresh(); ln(s, 'O1L0').produced = 100; s.batches.push({ batchNo: 'X', kind: 'po', po: '22867', lineId: 'O2L0' }); const r = ctx.baseLBS04eV1(s);
  eq('lines with output or a batch stay', [ln(s, 'O1L0').base, ln(s, 'O2L0').base].join(), 'Amino Acid,Amino Acid');
  eq('...and are named', r.left.length, 2); }
/* a missing product: nothing flagged, tried again */
{ const s = fresh(); s.masters.products = s.masters.products.filter(p => p.brand !== 'Tornado 500 ML'); const r = ctx.baseLBS04eV1(s);
  ok('missing product: no flag, named', !s.masters._baseLBS04e && r.missing.join() === 'Tornado 500 ML'); }
/* a product already moved by hand, or on another base */
{ const s = fresh(); pr(s, 'Max Amino').base = 'Liquid Bio Stimulant'; pr(s, 'Tornado-').base = 'Bio Fert'; const r = ctx.baseLBS04eV1(s);
  eq('by hand: Amino Acid added as 2nd base; another base: left and named', [pr(s, 'Max Amino').base, pr(s, 'Max Amino').alsoBases.join(), pr(s, 'Tornado-').base, r.left.some(t => /Tornado- is on base Bio Fert/.test(t))].join('/'), 'Liquid Bio Stimulant/Amino Acid/Bio Fert/true'); }
/* a missing product: the others are changed and the product lists are rebuilt */
{ const s = fresh(); s.masters.products = s.masters.products.filter(p => p.brand !== 'Tornado-'); const n = ctx.applied; ctx.baseLBS04eV1(s);
  ok('missing product: the lists are rebuilt for the 2 changed', ctx.applied === n + 1 && pr(s, 'Max Amino').base === 'Liquid Bio Stimulant'); }
/* a dead order, an open purchase request, a multi batch linked by lineId or by PO and brand */
{ const s = fresh(); s.orders.find(o => o.po === '22868').cancelled = true; ln(s, 'O2L0').rmPR = { qty: 500, closed: false }; ln(s, 'a2').id = 'a2x';
  s.orders.push({ po: 'M9', lines: [L('m1', 'Max Amino', 10), L('m2', 'Tornado-', 10)] }); s.batches.push({ batchNo: 'MB', kind: 'multi', allocations: [{ lineId: 'm1' }, { po: 'M9', brand: 'Tornado-' }] }); const r = ctx.baseLBS04eV1(s);
  eq('cancelled order: untouched, not named', [ln(s, 'O1L0').base, r.left.some(t => /^22868/.test(t))].join(), 'Amino Acid,false');
  ok('open purchase request: stays and is named', ln(s, 'O2L0').base === 'Amino Acid' && r.left.some(t => /22867.*purchase request/.test(t)));
  eq('multi batch by lineId or by PO and brand: both stay', [ln(s, 'm1').base, ln(s, 'm2').base].join(), 'Amino Acid,Amino Acid'); }
/* wiring */
ok('wiring: runs on load after alsoBasesV1', /alsoBasesV1\(s\); baseLBS04eV1\(s\);/.test(html));
ok('wiring: Guide note and rule', /var _n04e=\{/.test(html) && /Max Amino, Tornado- and Tornado 500 ML are on Liquid Bio Stimulant, with Amino Acid as their 2nd base/.test(html));
ok('wiring: changelog and build', /ver:'2026-12-04e'/.test(html) && (((/var BUILD_ID='([^']+)'/.exec(html) || [])[1] || '') >= '2026-12-04e'));
report('Base change Max Amino, Tornado-, Tornado 500 ML (2026-12-04e, D-397)');

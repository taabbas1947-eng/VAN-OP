/* 21 Dec 2026 - build 2026-12-21d (D-441). Tahir: "Yes, correct them".
   An open PO line saved with its brand's own name as its base (Ferti Huma on 4224000021) gets the base the product
   list gives the brand (Potassium Humate). A line closed short, all on trucks, or on a cancelled, voided or closed
   order keeps its base. A line whose own name is an Also packed from base is left. 1 correction, 1 audit row per line,
   1 log line per run, fixed ids; a 2nd load changes nothing. Runs from the load chain.
   The real lineBase21dV1 runs here, on made-up data and on the copy of 29 Nov. Run: node linebase1221d.test.js */
const H = require('./harness.js');
const vm = require('vm');
const fs = require('fs');
const path = require('path');
const { ok, eq, report, grab } = H;
const g = n => { try { return grab(n); } catch (e) { return ''; } };
const html = H.html;

function box() { const sb = { console, BRAND_AKA: { 'Ferti Huma Pellets': 'Ferti Huma Pellet' } }; vm.createContext(sb);
  vm.runInContext(g('brandCanon') + '\n' + g('lineBase21dV1'), sb); if (typeof sb.lineBase21dV1 !== 'function') sb.lineBase21dV1 = () => ({ did: [], left: [] }); return sb; }
const P = (brand, base, x) => Object.assign({ brand, base }, x || {});
const L = (id, brand, base, x) => Object.assign({ id, brand, base, ordered: 1000, produced: 0, packed: 0, dispatched: 0, delivered: 0, rmStatus: 'full', rmReady: '2026-09-19' }, x || {});
function st(lines, ox) { return { masters: { products: [P('Ferti Huma', 'Potassium Humate'), P('Ferti Huma Pellet', 'Potassium Humate'), P('Vital Potash', ''), P('Max Amino', 'Liquid Bio Stimulant', { alsoBases: ['Amino Acid', 'Max Amino'] }), P('Old', 'Potassium Humate', { active: false })] },
  orders: [Object.assign({ id: 'O1', po: '4224000021', lines }, ox || {})], audit: [], actionLog: [] }; }

ok('the correction is in o2s.html', !!g('lineBase21dV1'));
ok('...and runs on every load, after the product names are settled (productNamesV2)', /productNamesV2\(s\);[^\n]{0,40}lineBase21dV1\(s\);/.test(html));

{ const sb = box(), s = st([L('a', 'Ferti Huma', 'Ferti Huma', { ordered: 25200, produced: 24200, packed: 24200, dispatched: 24008 }), L('b', 'Ferti Huma', 'Ferti Huma', { ordered: 6800 })]);
  const r = sb.lineBase21dV1(s);
  eq('the 2 open Ferti Huma lines get Potassium Humate', s.orders[0].lines.map(l => l.base).join(), 'Potassium Humate,Potassium Humate');
  eq('...both named in the result', r.did.length, 2);
  eq('...1 correction each, in Correct a record', (s.corrections || []).filter(x => /^CRbase21d-/.test(x.id)).map(x => x.changes[0].before + '>' + x.changes[0].after).join(), 'Ferti Huma>Potassium Humate,Ferti Huma>Potassium Humate');
  eq('...1 audit row each', s.audit.filter(x => /^AU-base21d-/.test(x.id) && x.field === 'Base').length, 2);
  eq('...1 log line', s.actionLog.filter(x => /^ALbase21d-/.test(x.id)).length, 1);
  eq('the mostly made line keeps its raw material check and quantities', JSON.stringify(['rmStatus', 'rmReady', 'ordered', 'produced', 'packed', 'dispatched'].map(k => s.orders[0].lines[0][k])), JSON.stringify(['full', '2026-09-19', 25200, 24200, 24200, 24008]));
  eq('the 6,800 line, nothing made, goes back to RM Check (its check was on the old base)', [s.orders[0].lines[1].rmStatus, s.orders[0].lines[1].rmReady, !!s.orders[0].lines[1].rmRecheckAt].join(), 'pending,,true');
  ok('...and its correction says so', ((s.corrections || []).find(x => x.id === 'CRbase21d-b') || { changes: [] }).changes.some(c => c.field === 'rmStatus' && /pending/.test(c.after)));
  const r2 = sb.lineBase21dV1(s);
  eq('a 2nd load changes nothing', r2.did.length + ':' + (s.corrections || []).length + ':' + s.audit.length + ':' + s.actionLog.length, '0:2:2:1'); }
{ const sb = box(), s = st([L('c', 'Ferti Huma', 'Ferti Huma', { shortClose: { approvedAt: '2026-09-29T08:06:01Z' } }), L('d', 'Ferti Huma', 'Ferti Huma', { dispatched: 1000 }), L('e', 'Ferti Huma', 'Ferti Huma', { shortClose: { approvedAt: '2026-09-29T08:06:01Z', reopenedAt: '2026-10-01T08:00:00Z' } })]);
  const r = sb.lineBase21dV1(s);
  eq('a line closed short keeps its base; all on trucks too; a reopened line moves', s.orders[0].lines.map(l => l.base).join(), 'Ferti Huma,Ferti Huma,Potassium Humate');
  eq('...the 2 kept lines are named', r.left.length, 2); }
for (const k of ['cancelled', 'voided', 'closed']) { const sb = box(), s = st([L('f', 'Ferti Huma', 'Ferti Huma')], { [k]: true }); sb.lineBase21dV1(s);
  eq('a ' + k + ' order keeps its base', s.orders[0].lines[0].base, 'Ferti Huma'); }
{ const sb = box(), s = st([L('g', 'Vital Potash', 'Vital Potash'), L('h', 'Ferti Huma', 'Potassium Humate'), L('i', 'Max Amino', 'Max Amino'), L('j', 'Old', 'Old'), L('k', 'Nobody', 'Nobody'), L('m', 'Max Amino', 'Amino Acid')]);
  const r = sb.lineBase21dV1(s);
  eq('own-base products, right bases, Also packed from, inactive and unknown products, other bases: nothing moves', s.orders[0].lines.map(l => l.base).join(), 'Vital Potash,Potassium Humate,Max Amino,Old,Nobody,Amino Acid');
  eq('...and nothing is written', r.did.length + ':' + (s.corrections || []).length + ':' + s.audit.length + ':' + s.actionLog.length, '0:0:0:0'); }
{ const sb = box(), s = st([L('p', 'Ferti Huma', 'Ferti Huma'), L('q', 'Ferti Huma', 'Ferti Huma')]); s.batches = [{ id: 'X', kind: 'po', po: '4224000021', lineId: 'p', base: 'Ferti Huma' }, { id: 'Y', kind: 'po', po: '4224000021', lineId: 'q', base: 'Ferti Huma', voided: true }];
  const r = sb.lineBase21dV1(s);
  eq('review: a line with a PO batch made for it keeps its base; a voided batch does not count', s.orders[0].lines.map(l => l.base).join(), 'Ferti Huma,Potassium Humate');
  ok('...and is named', r.left.some(x => /PO batch was made/.test(x))); }
{ const sb = box(), s = st([L('r', 'Ferti Huma', 'Ferti Huma')]); s.batches = [{ id: 'Z', kind: 'multi', allocations: [{ po: '4224000021', lid: 'r' }] }]; sb.lineBase21dV1(s);
  eq('review: a line in a multi-PO batch keeps its base', s.orders[0].lines[0].base, 'Ferti Huma'); }
{ const sb = box(); sb.BRAND_AKA['Cala Mag V'] = 'Cal-Mag V'; const s = st([L('t', 'Cala Mag V', 'Cala Mag V')]); s.masters.products.push(P('Cal-Mag V', 'Cal-Mag V'), P('Cala Mag V', '', { active: false }));
  sb.lineBase21dV1(s); eq('review: an own-base product under an old spelling keeps its base (Cala Mag V)', s.orders[0].lines[0].base, 'Cala Mag V'); }
{ const sb = box(), s = st([L('n', 'Ferti Huma Pellets', 'Ferti Huma Pellets')]); sb.lineBase21dV1(s);
  eq('an old spelling finds its product (Ferti Huma Pellets)', s.orders[0].lines[0].base, 'Potassium Humate'); }
{ const sb = box(); eq('no product list: nothing done', sb.lineBase21dV1({ masters: {}, orders: [] }), null); }

/* the copy of 29 Nov, if on this computer (it is not in git) */
{ const snap = path.join(__dirname, '..', '..', '..', 'data', 'snap-2026-11-29.json');
  if (fs.existsSync(snap)) { const s = JSON.parse(fs.readFileSync(snap, 'utf8')), sb = box(); const r = sb.lineBase21dV1(s);
    eq('copy of 29 Nov: the 2 Ferti Huma lines of 4224000021 move', r.did.join(' | '), '4224000021 Ferti Huma 25200: base Ferti Huma \u2192 Potassium Humate | 4224000021 Ferti Huma 6800: base Ferti Huma \u2192 Potassium Humate; raw material check to be done again');
    eq('copy of 29 Nov: Fruitlish (all on trucks) and V-Germinator Pro (closed short) keep theirs', r.left.length, 2);
    const isPO = new vm.Script(g('isPODirectLine') + ';this.r=s.orders.find(o=>o.po==="4224000021").lines.filter(l=>l.brand==="Ferti Huma").map(isPODirectLine).join()');
    const c = { s }; vm.createContext(c); isPO.runInContext(c); eq('copy of 29 Nov: To make no longer treats them as their own PO batch', c.r, 'false,false'); }
  else console.log('  (skipped: data/snap-2026-11-29.json is not on this computer)'); }

ok('BUILD_ID is 2026-12-21d or later', /var BUILD_ID='2026-12-2(1[d-z]|[2-9][a-z])';|var BUILD_ID='2026-12-3|var BUILD_ID='202[7-9]-/.test(html));
ok('the changelog has 2026-12-21d', /\{ver:'2026-12-21d'/.test(html));
ok('the Guide (My job) tells Production and Supply Chain', /Corrected on 21 Dec \(2026-12-21d\)\.<\/b> The 2 Ferti Huma lines of PO 4224000021 now carry <b>Potassium Humate<\/b>/.test(html) && /the 6,800 line comes back to <b>RM Check<\/b> once/.test(html));
ok('the Guide rule says which lines are corrected', /An open PO line saved with its brand\\u2019s own name as its base is given the brand\\u2019s base from the product list/.test(html));
ok('the System documentation has D-441', /"id":"D-441"/.test(html));
process.exitCode = report('Open PO lines saved with the brand name as base get the brand base (21d)') ? 1 : 0;

/* 21 Dec 2026 - D-446, build 2026-12-21h (Tahir: "Yes, add the line").
   Ferti Huma on PO 4224000021: the inspection expected PKR 3,230 (the PO line's print price) while the bags carried the
   customer's new 3,450. The expected price now says what to do: do not mark Wrong price; the COO or CFO corrects the PO
   line's print price, then QA inspects again. Runs the real qcExpect and printPolicyOL. Run: node qaprice1221h.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, eq, report, html } = H;
const g = n => { try { return H.grab(n); } catch (e) { return ''; } };
const sb = { console, Array, Set, fmt: x => String(x), bagRunLines: () => 'dates', lotBrandNo: x => x.brandBatchNo || '', lotBaseNo: () => '' };
vm.createContext(sb); vm.runInContext(H.trueSrc() + '\n' + ['printPolicyOL', 'qcExpect'].map(g).join('\n'), sb);
const ex = (o, l) => vm.runInContext('qcExpect(' + JSON.stringify(o) + ',' + JSON.stringify(l) + ',null)', sb).price;

{ const p = ex({ printDecision: 'yes' }, { printPrice: 3230 });
  ok('A priced line still shows the expected price', /expected <b>PKR 3230 \/pack<\/b>/.test(p));
  ok('...and under it, what to do when the bags carry the customer\u2019s new price', /Bags show the customer\\u2019s new price\? Do not mark Wrong price\. Close this, ask the COO or CFO to correct the PO line\\u2019s print price, then inspect again\./.test(p) || /Bags show the customer’s new price\? Do not mark Wrong price\. Close this, ask the COO or CFO to correct the PO line’s print price, then inspect again\./.test(p)); }
{ const p = ex({ printDecision: 'yes' }, { printPrice: 3450 }); ok('After the PO line is corrected, the screen expects the new price', /expected <b>PKR 3450 \/pack<\/b>/.test(p)); }
{ const p = ex({ printDecision: 'no' }, { printPrice: 0 }); ok('A no-price line does not carry the hint', !/new price/.test(p)); }
{ const p = ex({ printDecision: 'list' }, {}); ok('A list-price line does not carry the hint (the inspector writes the price seen)', !/new price/.test(p)); }
ok('The printed inspection sheet is not changed (it prints the rule, not the figure)', !/new price/.test(g('printInspectPriceRule')));

const bid = (html.match(/var BUILD_ID='([^']+)'/) || [])[1] || '';
ok('BUILD_ID is 2026-12-21h or later', bid >= '2026-12-21h');
ok('Changelog 2026-12-21h names it', /New \(Tahir, 21 Dec: 'Yes, add the line'\): the inspection screens \(packed lot, truck and the single-lot check\), under the expected price/.test(html));
/* 21h review: the line shows only where it applies, the single-lot check carries it, and the amber box no longer contradicts it */
const exL = (o, l, lot) => vm.runInContext('qcExpect(' + JSON.stringify(o) + ',' + JSON.stringify(l) + ',' + JSON.stringify(lot) + ')', sb).price;
ok('Review: a run packed at the PO line\u2019s price does not carry the line', !/new price/.test(exL({ printDecision: 'yes' }, { printPrice: 3450 }, { printedPrice: 3450 })));
{ const p = exL({ printDecision: 'yes' }, { printPrice: 3230 }, { printedPrice: 3450 });
  ok('Review: a run packed at another price carries it, naming the price it was packed at', /Packed at PKR 3450 \/pack, not the PO\u2019s\. Bags show the customer/.test(p)); }
{ const sb2 = { console, fmt: x => String(x), mrpTag: () => 'TAG' }; vm.createContext(sb2); vm.runInContext(g('mrpCheckHtml'), sb2);
  const m = vm.runInContext('mrpCheckHtml({mode:"priced",price:3230},3450)', sb2);
  ok('Review: the single-lot check (openLotQA) carries the line on a mismatch', /DOES NOT MATCH THE PO/.test(m) && /Do not fail the lot\. Close this, ask the COO or CFO to correct the PO line/.test(m));
  ok('Review: ...and not when the lot matches', !/new price/.test(vm.runInContext('mrpCheckHtml({mode:"priced",price:3450},3450)', sb2))); }
ok('Review: the packed-lot amber box points at the line instead of contradicting it', /a wrong price, or any price at all where the PO says none\. If the bags carry the customer\\u2019s new price, the PO is out of date/.test(html));
ok('Review: Guide warns the COO and CFO that the correction changes the whole line', /the correction changes the price for the whole line, so correct only the line these bags were packed for/.test(html));
ok('Guide (My job): QA Inspector, COO and CFO, with the right and the wrong choice', /\['QA Inspector','COO','CFO'\]\.indexOf\(role\)>-1\) h\+='[^']*The expected price on an inspection is the <b>print price on the PO line<\/b>[^']*Wrong: marking Wrong price on bags that carry the new price\./.test(html));
const D = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'docs', 'System Documentation', 'decisions.json'), 'utf8'));
ok('System documentation: D-446 is recorded', D.items.some(x => x.id === 'D-446'));
report('qaprice1221h');

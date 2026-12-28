/* BUILD 2026-12-28f (D-500, R-102; X4, X7, X8). Tahir, 28 Dec 2026, option 3: on a phone a list table is 1 card per row, table and form
   text is at least 13px, buttons and fields at least 44px. Names and numbers invented. Run: node apps/o2s/tests/phone1228f.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, report, grab, html } = H, eq = (t, a, b) => H.eq(t, JSON.stringify(a), JSON.stringify(b));
const NAME = 'Phone screens: cards, text and buttons (2026-12-28f)';
if (!/function pcTable\(/.test(html)) { ok('a list table is marked for cards', false); report(NAME); process.exit(1); }
const c = { String, Object }; vm.createContext(c); vm.runInContext(grab('pcTable'), c);
function cell(tag, text, o) { o = o || {}; const a = {}, k = new Set(); return { tagName: tag, textContent: text, colSpan: o.colSpan || 1, rowSpan: o.rowSpan || 1, a, k, classList: { add: v => k.add(v) }, getAttribute: n => (n in a ? a[n] : null),
  setAttribute(k, v) { a[k] = v; }, hasAttribute: k => k === 'onclick' && !!o.tap, querySelector: () => (o.inner ? {} : null) }; }
function table(rows, o) { o = o || {}; const cls = new Set((o.cls || '').split(' ').filter(Boolean));
  const t = { className: o.cls || '', rows: rows.map(cells => { const k = new Set(); return { cells, classList: { add: x => k.add(x) }, k }; }),
    hasAttribute: x => x === 'border' && !!o.border, closest: () => (o.inside ? {} : null), classList: { add: x => cls.add(x) }, cls };
  return t; }
const head = (o) => [cell('TH', 'PO'), cell('TH', 'Qty ▾', o), cell('TH', '')];
const body = () => [cell('TD', 'PO-1'), cell('TD', '500'), cell('TD', 'Open')];
let t = table([head(), body()]);
ok('a list table becomes cards', c.pcTable(t) === true && t.cls.has('pc'));
eq('each value carries its column heading, without the sort arrow', t.rows[1].cells.map(x => x.a['data-l']), ['PO', 'Qty', '']);
ok('plain headings are hidden', t.rows[0].k.has('pch') && !t.rows[0].k.has('pchk'));
t = table([head({ tap: true }), body()]); c.pcTable(t); ok('a heading that sorts stays, as a button', t.rows[0].k.has('pchk'));
t = table([head({ inner: true }), body()]); c.pcTable(t); ok('a heading with a tick box stays', t.rows[0].k.has('pchk'));
t = table([head(), [cell('TD', 'No entry yet', { colSpan: 3 })]]); c.pcTable(t); eq('a line across the whole table gets no heading', t.rows[1].cells[0].a['data-l'], '');
const left = [
  ['a month by month grid', table([head(), body()], { cls: 'pvt' })], ['a print table', table([head(), body()], { border: true })], ['a matrix', table([head(), body()], { cls: 'mtx' })], ['the certificate', table([head(), body()], { inside: true })],
  ['2 columns', table([[cell('TH', 'a'), cell('TH', 'b')], [cell('TD', '1'), cell('TD', '2')]])],
  ['merged headings', table([[cell('TH', 'a', { colSpan: 2 }), cell('TH', 'b'), cell('TH', 'c')], body()])],
  ['row headings', table([head(), [cell('TH', 'Total'), cell('TD', '1'), cell('TD', '2')]])],
  ['no heading row', table([body(), body()])], ['only headings', table([head()])]];
left.forEach(([n, x]) => ok('left as a table: ' + n, c.pcTable(x) === false && !x.cls.has('pc')));
t = table([head({ tap: true }), body()]); c.pcTable(t); ok('only the headings that can be tapped are kept', t.rows[0].cells[1].k.has('pct') && !t.rows[0].cells[0].k.has('pct'));
t = table([head(), body(), [cell('TD', 'Total'), cell('TD', '500'), cell('TD', '')]]); c.pcTable(t); eq('a total line is not headed as the first column', t.rows[2].cells.map(y => y.a['data-l']), ['', 'Qty', '']);
t = table([head(), body()]); c.pcTable(t); t.rows[1].cells[1].a['data-l'] = 'kept'; c.pcTable(t); eq('a table already marked is not walked again', t.rows[1].cells[1].a['data-l'], 'kept');
const css = (html.match(/<style id="phone-28f">([\s\S]*?)<\/style>/) || [])[1] || '';
ok('screen only, up to 820px, so nothing printed changes', /@media screen and \(max-width:820px\)\{/.test(css) && css.replace(/\/\*[\s\S]*?\*\//g, '').trim().indexOf('@media') === 0);
ok('13px for tables and form notes, 44px for buttons and fields', /font-size:13px!important/.test(css) && /min-height:44px!important/.test(css));
ok('a list is not left in a short scroll box, and a dialog keeps its own', /div\[style\*="max-height"\]:not\(\.mb\):has\(table\.pc\)/.test(css));
ok('a row that a search hides stays hidden', !/table\.pc tr\{display:block!important/.test(css));
ok('tables are marked as screens are drawn', /new MutationObserver\(function\(\)\{ pcMark\(document\.body\); \}\)/.test(html));
ok('the Guide says it', html.indexOf('<h3>On a phone</h3>') >= 0);
process.exitCode = report(NAME) ? 1 : 0;

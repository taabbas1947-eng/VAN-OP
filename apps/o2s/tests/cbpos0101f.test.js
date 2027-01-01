/* 2027-01-01f (D-535, W11): a truck can carry 2 or more POs; Truck came back named only the first. Run: node cbpos0101f.test.js */
const vm = require('vm');
const H = require('./harness.js');
const { ok, eq, report, grab, html } = H;
let src = '';
try { src = ['cbKg', 'cbPos', 'cbPoText', 'cbAudit', 'cbFactsHTML', 'cbWhatHappens'].map(grab).join('\n'); } catch (e) { }
ok('the functions are in o2s.html', !!src);
if (src) {
  const s = { state: { orders: [] }, qsEsc: v => String(v == null ? '' : v), fmt: v => String(v), shortClient: v => v };
  vm.createContext(s); vm.runInContext(src, s);
  const row = (po, client, brand, kg) => ({ po, client, brand, kg, dc: '10', releasedAt: '2027-01-01T05:00:00Z' });
  const two = [row('111', 'Alpha', 'Gold', 1000), row('222', 'Beta', 'Max', 500), row('111', 'Alpha', 'Zinc', 20)];
  const f = s.cbFactsHTML(two);
  ok('each PO has its customer', /PO 111 · Alpha/.test(f) && /PO 222 · Beta/.test(f));
  ok('and its own products under it', f.indexOf('Gold') < f.indexOf('Zinc') && f.indexOf('Zinc') < f.indexOf('PO 222') && f.indexOf('PO 222') < f.indexOf('Max'));
  ok('the approval text names both', /1520 Kg\/L come off shipped on PO 111 and PO 222\./.test(s.cbWhatHappens(two)));
  eq('3 POs', s.cbPoText([row('1'), row('2'), row('3')]), 'PO 1, PO 2 and PO 3');
  s.state = { audit: [], orders: [] }; s.cbLine = r => ({ o: null, l: { brand: r.brand } }); s.cbAudit(two, 'Saad', 't', 'Came back · asked', '', kg => String(kg));
  eq('a History line for each PO and product, under the product name', s.state.audit.map(x => x.po + ' ' + x.brand + ' ' + x.val).sort().join(), '111 Gold 1000,111 Zinc 20,222 Max 500');
  eq('1 PO reads as before', s.cbPoText([row('111'), row('111')]), 'PO 111');
}
ok('asked, approved and refused each write History', (html.match(/cbAudit\(rows,me\.by,at,'Came back · (asked|approved|refused)'/g) || []).length === 3);
ok('the correction record names them all', /f\.dispId,'DC '\+dc\+' · '\+cbPos\(rows\)/.test(html));
process.exitCode = report('Truck came back names every PO (0101f)');

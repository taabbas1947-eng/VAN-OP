// D-223 (Tahir, 3 Dec 2026, "C, all sans-serif"): the fine style everywhere, and option A's layout: a Status column in place of the
// reason under the name; the 4 client list fixes. Run: node apps/c2m/tests/page-223.test.js
const fs = require('fs'), path = require('path'); const { JSDOM, html: PAGE, fixture: FIXTURE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const css = fs.readFileSync(path.join(__dirname, '..', 'c2m.css'), 'utf8'), last = css.slice(css.indexOf('D-223 (Tahir, 3 Dec 2026'));
ok(/--sans:system-ui/.test(last) && /--serif:var\(--sans\)/.test(last), '1 sans-serif typeface, the device\'s own; titles use it too');
ok(/main th\{font:500 12px\/1\.3 var\(--sans\)!important;text-transform:none!important;letter-spacing:0!important/.test(last), 'table headers: 12 px, sentence case, no letter spacing');
ok(/tr\.fix-red>td,tr\.fix-amber>td[^{]*\{background:var\(--surface\)!important\}/.test(last) && /box-shadow:inset 3px 0 0 var\(--over\)/.test(last), 'no full-colour rows: a thin coloured edge');
ok(![...last.matchAll(/font-weight:(\d+)/g)].some(m => !['400', '500'].includes(m[1])), '2 weights only in the block');
const html = fs.readFileSync(process.argv[2] || PAGE, 'utf8');
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.scrollTo = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); } });
const w = dom.window; const E = s => w.eval(s); const doc = w.document;
setTimeout(() => {
  try {
    w.eval(fs.readFileSync(FIXTURE, 'utf8'));
    E(`ST = window.__STF; ST.me.nav = ['approvals', 'clients', 'margin', 'costs', 'pricelists', 'products']; ST.me.actions = ST.me.actions.concat(['customer.edit', 'client.add', 'price.propose']); ST.variantsReady = true;
      ST.customers.push({ id: 60, name: 'VAN brand (all channels)', grp: 'VAN brand', segment: '', o2sNames: 'VAN brand (all channels)' });
      ST.customers.find(c => c.name === 'LCI').grp = 'Both';
      ST.customers.push({ id: 61, name: 'Excel Chemical', grp: 'VAN brand', segment: 'Distributor', region: 'Sindh', o2sNames: 'Excel Chemical' });
      ST.customers.push({ id: 62, name: 'Zaem Trader', grp: 'VAN brand', segment: 'Dealer', region: 'Punjab', o2sNames: 'Zaem Trader' });
      ST.sales.push({ date: '2026-11-10', cust: 'Excel Chemical', cat: 'dist', grp: 'VAN brand', brand: 'X', pack: 5, packId: null, kg: 100, price: 1000, cost: 909 });
      ST.products[0].packs[0].price = null; FIX = null`);
    const main = () => doc.querySelector('main') || doc.body;
    E("scr = 'clients'; cl = { kind: 'wl', page: null }; renderPage()");
    const rows = () => [...main().querySelectorAll('table[data-fixt="clidx"] tbody tr')], row = n => rows().find(r => r.querySelector('b') && r.querySelector('b').textContent === n);
    ok([...main().querySelectorAll('table[data-fixt="clidx"] thead th')].map(t => t.textContent).join('|') === 'Client|Type|Sales FY|GP / target|Status|', 'a Status column: ' + [...main().querySelectorAll('table[data-fixt="clidx"] thead th')].map(t => t.textContent).join('|'));
    ok([...main().querySelectorAll('.wlks .wlk .l')].map(l => l.textContent).join('|') === 'Sales, FY to date|GP, FY to date|To fix|To check', '4 figures above the list');
    const bkk = row('BKK'); ok(bkk && bkk.querySelector('td.stc .pill.p-red') && /1 price to fix/.test(bkk.querySelector('td.stc').textContent) && !bkk.querySelector('td[data-l="Client"] .fixwhy'), 'the reason is a pill in Status, not a line under the name');
    ok(!row('VAN brand (all channels)'), 'the owner of the VAN brand products is not listed');
    ok(row('LCI') && /White label/.test(row('LCI').textContent), 'a client buying both is listed as white label');
    ok(row('Excel Chemical') && /9\.1% \/ no list target/.test(row('Excel Chemical').textContent), 'a GP with no list target says so');
    const z = row('Zaem Trader'); ok(z && z.classList.contains('dim') && /No sales this year/.test(z.textContent) && rows().indexOf(z) === rows().length - 1, 'no sales this year: last, greyed');
    // Products: the reason in the State column
    E("goPlace('products'); openProd = null; prodKind = 'all'; prodF = 'all'; prodQ = ''; renderPage()");
    const pr = [...main().querySelectorAll('table.prt tbody tr.fix-red')][0]; ok(pr && pr.querySelector('td.stc .pill') && !pr.querySelector('td[data-l="Product"] .fixwhy'), 'Products: the reason in State, the product on 1 line');
    // the client price table: 1 line per pack, the reason kept for screen readers
    E("scr = 'clients'; cl = { kind: 'wl', page: 'BKK', ctab: 'prices' }; renderPage()");
    const r0 = main().querySelector('table[data-fixt="wlc"] tbody tr.fix-red'); ok(r0 && r0.querySelector('.wlb.wl1') && !r0.querySelector('.fixwhy') && /No price: type one in New price/.test(r0.querySelector('td.stc small').textContent), 'price table: brand and pack on 1 line; the reason and what to do in State, visible (review 6)');
  } catch (e) { fail++; console.log('FAIL crashed: ' + e.message); }
  console.log(`page-223: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 300);

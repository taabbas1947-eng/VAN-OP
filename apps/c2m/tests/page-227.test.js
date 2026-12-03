// D-226: fixes from 2 independent reviews of 4dd7218..92072ee (3 Dec 2026). Run: node apps/c2m/tests/page-227.test.js
const fs = require('fs'), path = require('path'); const { JSDOM, html: PAGE, fixture: FIXTURE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const css = fs.readFileSync(path.join(__dirname, '..', 'c2m.css'), 'utf8');
ok(/@media \(min-width:601px\)\{main td\{/.test(css) && /@media \(min-width:601px\)\{main th\{padding/.test(css), 'the phone cards keep their own padding (the fine table padding is for wider screens only)');
ok(/main th\{[^}]*background:var\(--surface\)!important/.test(css), 'table headers stay opaque, so sticky headers and pinned columns read');
const html = fs.readFileSync(process.argv[2] || PAGE, 'utf8');
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.scrollTo = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); } });
const w = dom.window; const E = s => w.eval(s); const doc = w.document;
setTimeout(() => {
  try {
    w.eval(fs.readFileSync(FIXTURE, 'utf8'));
    E(`ST = window.__STF; ST.me.nav = ['approvals', 'clients', 'margin', 'costs', 'pricelists', 'products']; ST.me.actions = ST.me.actions.concat(['customer.edit', 'client.add', 'price.propose']); ST.variantsReady = true;
      ST.customers.push({ id: 70, name: 'NewWL', grp: 'White label', o2sNames: 'NewWL' });
      ST.customers.push({ id: 71, name: 'Ubaid Agro Traders', grp: 'VAN brand', segment: 'Dealer', region: '<b id=inj>x</b>', o2sNames: 'Ubaid Agro Traders|Ubaid Agro' });
      ST.sales.push({ date: '2026-11-10', cust: 'Ubaid Agro Traders', cat: 'dealer', grp: 'VAN brand', brand: 'G', pack: 5, packId: null, kg: 10, price: 4250, cost: 2041 });
      ST.open.push({ packId: null, kg: 100, price: 4000, cust: 'Ubaid Agro', po: 'PO-9', target: 25 }); ST.products[0].packs[0].price = null; FIX = null`);
    const main = () => doc.querySelector('main') || doc.body;
    // (1) a white label client with no product never shows another client's prices
    E("scr = 'clients'; cl = { kind: 'wl', page: 'NewWL', ctab: 'prices' }; ncp.cl = 'BKK'; renderPage()");
    ok(main().querySelector('h1').textContent === 'NewWL' && !main().querySelector('table[data-fixt="wlc"]') && /No white label product of NewWL/.test(main().textContent) && E('ncp.cl') === 'BKK', 'review (1): NewWL shows no table, not BKK\'s or the first client\'s');
    // (2) Add as client shows its form on the list
    E("cl = { kind: 'wl', page: null }; p3 = { client: { name: 'Naya Sawera Pesticides', o2s: '', kind: 'VAN brand', seg: 'Dealer' }, prod: null, vform: null, tag: null }; renderPage()");
    ok(main().querySelector('#p3cf') && main().querySelector('#p3cn').value === 'Naya Sawera Pesticides', 'review (2): the Add client form opens on the list, the name filled in');
    E('p3 = null');
    // (3) the region is escaped on a dealer page; (7) open POs under the client's other O2S name
    E("cl = { kind: 'wl', page: 'Ubaid Agro Traders', ctab: 'prices' }; renderPage()");
    ok(!doc.getElementById('inj') && /&lt;b id=inj&gt;|<b id=inj>x<\/b>/.test(main().querySelector('.wlks').textContent + main().querySelector('.wlks').innerHTML), 'review (3): the region is text, not HTML');
    ok(/Rs 400,000/.test(main().querySelector('.wlks').textContent) && /1 PO/.test(main().querySelector('.wlks').textContent), 'review (7): an open PO under another O2S name of the client is counted: ' + main().querySelector('.wlks').textContent.replace(/\s+/g, ' '));
    // (8) a renamed client stays open: the handler moves cl.page with the name
    const src = fs.readFileSync(path.join(__dirname, '..', 'c2m.js'), 'utf8');
    ok(/if \(cu0 && cl\.page === cu0\.name && nn\) cl\.page = nn\.trim\(\);/.test(src), 'review (8): saving a new name keeps the client page open');
    // (6) the reason is visible in State on the price table
    E("cl = { kind: 'wl', page: 'BKK', ctab: 'prices' }; renderPage()");
    const r0 = main().querySelector('table[data-fixt="wlc"] tbody tr.fix-red'); ok(r0 && /No price/.test(r0.querySelector('td.stc small').textContent) && !r0.querySelector('.sr-only'), 'review (6): the reason and what to do are visible in State');
    // (9) a stuck recipe's pill says Recipe stuck
    ok(/'Recipe stuck'/.test(src), 'review (9): a stuck recipe reads Recipe stuck in its pill');
    // (12) no sort while grouped
    E("goPlace('products'); openProd = null; prodGrp = true; renderPage()"); ok(main().querySelector('table.prt').hasAttribute('data-nosort'), 'review (12): grouped by client, the table is not sortable'); E('prodGrp = false');
  } catch (e) { fail++; console.log('FAIL crashed: ' + e.message); }
  console.log(`page-227: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 300);

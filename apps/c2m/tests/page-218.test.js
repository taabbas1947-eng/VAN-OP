// D-218 (Tahir, 3 Dec 2026, "Yes, build it"): Clients opens on a list of clients; each client has its own page with 6 tabs.
// Run: node apps/c2m/tests/page-218.test.js
const fs = require('fs'); const { JSDOM, html: PAGE, fixture: FIXTURE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const html = fs.readFileSync(process.argv[2] || PAGE, 'utf8');
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.scrollTo = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); } });
const w = dom.window; const E = s => w.eval(s); const doc = w.document;
setTimeout(() => {
  try {
    w.eval(fs.readFileSync(FIXTURE, 'utf8'));
    E(`ST = window.__STF; ST.me.nav = ['approvals', 'clients', 'margin', 'costs', 'pricelists', 'products']; ST.me.actions = ST.me.actions.concat(['customer.edit', 'client.add', 'price.propose']); ST.variantsReady = true;
      ST.customers.push({ id: 50, name: 'Ubaid Agro Traders', grp: 'VAN brand', segment: 'Dealer', region: 'Punjab', priceRule: 'list', o2sNames: 'Ubaid Agro Traders' });
      ST.sales.push({ date: '2026-11-10', cust: 'Ubaid Agro Traders', cat: 'dealer', grp: 'VAN brand', brand: 'Green Sulfur', pack: 5, packId: null, kg: 100, price: 4250, cost: 2041 });
      ST.sales.push({ date: '2026-11-11', cust: 'Naya Sawera Pesticides', cat: 'dealer', grp: 'VAN brand', brand: 'Green Sulfur', pack: 5, packId: null, kg: 10, price: 4250, cost: null });
      ST.sales.push({ date: '2026-11-12', cust: 'Farmer, Punjab', cat: 'farm', grp: 'VAN brand', brand: 'Green Sulfur', pack: 5, packId: null, kg: 10, price: 5000, cost: 2041 });
      ST.products[0].packs[0].price = null; FIX = null`);
    const main = () => doc.querySelector('main') || doc.body;
    // the list, even when the side last used was VAN brand prices (seen on live, 3 Dec 2026)
    E("try { localStorage.setItem('c2m.clSide', 'van'); } catch (_) {} scr = 'clients'; cl = { kind: null, brand: null, last: 'van' }; renderPage()");
    let t = main().textContent;
    ok(E('cl.kind') === 'wl' && /^Clients/.test(main().querySelector('h1').textContent) && main().querySelector('table[data-fixt="clidx"]'), 'Clients opens on the list');
    ok([...main().querySelectorAll('.clsw [role=tab]')].map(b => b.textContent.trim()).join('|') === 'Clients|VAN brand prices', 'Clients and VAN brand prices are the 2 tabs');
    ok([...main().querySelectorAll('[data-clf]')].map(b => b.dataset.clf).join() === 'all,wl,dist,dealer,other,need', 'filters All, White label, Distributors, Dealers, Other, Needs you');
    const rows = [...main().querySelectorAll('table[data-fixt="clidx"] tbody tr')], names = rows.map(r => r.querySelector('b') && r.querySelector('b').textContent);
    ok(names.includes('Ubaid Agro Traders') && names.includes('Naya Sawera Pesticides') && names.includes('BKK') && !names.some(n => /^Farmer/.test(n || '')), 'white label clients, the dealer, the O2S buyer; no farmer list: ' + names.join(', '));
    const naya = rows.find(r => /Naya Sawera/.test(r.textContent)); ok(naya && naya.classList.contains('fix-amber') && naya.querySelector('[data-p3cadd="Naya Sawera Pesticides"][data-p3ccat="dealer"]') && !naya.hasAttribute('data-clpage'), 'a buyer not a client yet: amber, Add as client, no page');
    const bkk = rows.find(r => /BKK/.test(r.textContent)); ok(bkk && bkk.classList.contains('fix-red') && /price to fix/.test(bkk.textContent), 'a white label client with a pack with no price is red, its reason said: ' + (bkk && bkk.textContent));
    ok(rows.findIndex(r => r === bkk) < rows.findIndex(r => r === naya), 'red first, then amber');
    main().querySelector('[data-clf="dealer"]').click(); E('renderPage()'); ok([...main().querySelectorAll('table[data-fixt="clidx"] tbody tr b')].map(b => b.textContent).sort().join() === 'Naya Sawera Pesticides,Ubaid Agro Traders', 'Dealers filter');
    E("clF = 'all'");
    // a white label client page
    E("scr = 'clients'; cl = { kind: 'wl', page: null }; renderPage()"); main().querySelector('tr[data-clpage="BKK"]').click(); E('renderPage()');
    ok(E('cl.page') === 'BKK' && main().querySelector('h1').textContent === 'BKK', 'a row opens the client page');
    ok([...main().querySelectorAll('[data-cltab]')].map(b => b.textContent).join('|') === 'Packs and prices|Products and recipes|Cost|Margin|Price list|History', 'the 6 tabs');
    t = main().textContent; ok(/Sales, FY to date/.test(t) && /GP, FY to date/.test(t) && /Open POs/.test(t) && /Below target/.test(t) && main().querySelector('[data-custedit]'), 'the 4 figures and Edit client');
    ok(main().querySelectorAll('h1').length === 1 && !main().querySelector('[data-ncp-clsel]') && main().querySelector('table[data-fixt="wlc"]'), 'Packs and prices: the price table, no 2nd heading or client picker');
    for (const k of ['products', 'cost', 'margin', 'pdf', 'hist']) { E(`cl.ctab = '${k}'; PLX = []; renderPage()`); const h = main().innerHTML; ok(!/\$\{/.test(h) && !/undefined|NaN/.test(main().textContent) && main().querySelector(`[data-cltab="${k}"][aria-selected="true"]`), `tab ${k} draws clean`); }
    E("cl.ctab = 'products'; renderPage()"); ok(main().querySelector('tr[data-openprod][data-ptab="recipe"]'), 'Products and recipes: a row opens the product on its recipe');
    E("cl.ctab = 'margin'; renderPage()"); ok(/By month/.test(main().textContent) && /By product/.test(main().textContent), 'Margin: by month and by product');
    E("cl.ctab = 'pdf'; PLX = [{ id: 9, ref: 'VAN/PL/2026/009', audience: 'wl', client: 'BKK', effective: '2026-11-01', till: null }]; renderPage()"); ok(main().querySelector('[data-plview="9"]') && main().querySelector('[data-plnew="wl"][data-plclient="BKK"]'), 'Price list: View, Download, Issue a new PDF');
    // a dealer page
    E("cl = { kind: 'wl', page: 'Ubaid Agro Traders', ctab: 'prices' }; renderPage()"); t = main().textContent;
    ok(/Dealer: buys VAN brand packs on the Dealer list, Sindh/.test(t) && /Green Sulfur/.test(t) && /4,250\.00/.test(t), 'a dealer: its list and what it bought, by pack');
    // ways in
    E("finderGo('client:Syngenta Pakistan'); renderPage()"); ok(E('cl.page') === 'Syngenta Pakistan' && main().querySelector('h1').textContent === 'Syngenta Pakistan', 'search: a client opens its page');
    E("cl.page = 'BKK'; scr = 'approvals'; goPlace('prices'); cl = { kind: 'wl', brand: null, last: 'wl' }; ncp.tab = 'wl'; ncp.cl = 'LCI'; renderPage()"); ok(E('cl.page') === 'LCI', 'an old way in that names a client opens its page');
    main().querySelector('.crumb [data-clkind="wl"]').click(); E('renderPage()'); ok(E('cl.page') == null && main().querySelector('table[data-fixt="clidx"]'), 'Clients in the crumbs goes back to the list');
    E("cl.page = 'BKK'; renderPage()"); doc.querySelector('[data-scr="clients"]') && doc.querySelector('[data-scr="clients"]').click(); E('renderPage()'); ok(!E('cl.page'), 'the top bar Clients opens the list');
    // VAN brand prices tab
    main().querySelector('.clsw [data-clkind="van"]') ? main().querySelector('.clsw [data-clkind="van"]').click() : E("cl.kind = 'van'"); E('renderPage()'); ok(E('cl.kind') === 'van' && main().querySelector('.clsw [aria-selected="true"]').textContent.trim() === 'VAN brand prices', 'VAN brand prices is its own tab');
  } catch (e) { fail++; console.log('FAIL crashed: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
  console.log(`page-218: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 300);

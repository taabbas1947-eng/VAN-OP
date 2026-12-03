// D-221 (Tahir, 3 Dec 2026, Products option A): 1 flat table of every product, find first, VAN brand and white label in 1 layout,
// Group by client optional. Run: node apps/c2m/tests/page-221.test.js
const fs = require('fs'); const { JSDOM, html: PAGE, fixture: FIXTURE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const html = fs.readFileSync(process.argv[2] || PAGE, 'utf8');
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.scrollTo = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); } });
const w = dom.window; const E = s => w.eval(s); const doc = w.document;
setTimeout(() => {
  try {
    w.eval(fs.readFileSync(FIXTURE, 'utf8'));
    E(`ST = window.__STF; ST.me.nav = ['approvals', 'clients', 'margin', 'costs', 'pricelists', 'products'];
      ST.products[2].channel = 'VAN brand'; ST.products[2].grp = 'VAN brand'; ST.products[2].customer = 'VAN brand (all channels)';
      ST.products[3].packs[0].cost = null; ST.recipes = [{ id: 4, clientProductId: 4, version: 2, state: 'approved', rname: 'Main', steps: [], lines: [] }, { id: 40, clientProductId: 4, version: 3, state: 'review', rname: 'Main', steps: [], lines: [] }]; ST.products[3].approvedVersionId = 4; FIX = null`);
    const main = () => doc.querySelector('main') || doc.body;
    E("goPlace('products'); openProd = null; prodKind = 'all'; prodF = 'all'; prodQ = ''; renderPage()");
    const T = () => main().querySelector('table.prt');
    const rows = () => [...T().querySelectorAll('tbody tr.go')];
    ok(T() && !main().querySelector('.cr'), '1 flat table, no client folders');
    ok(rows().length === E('ST.products.length'), 'every product is a row: ' + rows().length);
    ok([...T().querySelectorAll('thead th')].map(t => t.textContent).join('|') === 'Product|Client|Recipe|Cost, Rs per kg or L|GP %|State', 'columns: ' + [...T().querySelectorAll('thead th')].map(t => t.textContent).join('|'));
    const van = rows().find(r => r.dataset.openprod === '3'); ok(van && /VAN brand \(all channels\)/.test(van.textContent) && /on the lists/.test(van.textContent), 'a VAN brand product is a row of the same table, its GP on the lists');
    const nc = rows().find(r => r.dataset.openprod === '4'); ok(nc && nc.classList.contains('fix-red') && /Not costed/.test(nc.textContent), 'a product with a pack not costed is red, its reason said');
    ok(rows()[0].classList.contains('fix-red'), 'rows to fix first');
    ok(/Main v2 · approved/.test(nc.textContent) && /Main v3: The QC Head checks/.test(nc.textContent), 'Recipe: the Default and its version, the one in progress and its step: ' + nc.querySelector('td[data-l="Recipe"]').textContent);
    ok(main().querySelector('[data-fixbar="prods"]'), 'the D-208 bar counts the rows to fix');
    // group by client
    main().querySelector('[data-pgrp]').click(); E('renderPage()'); const gh = [...T().querySelectorAll('tr.pgh')].map(r => r.textContent.trim());
    ok(E('prodGrp') === true && gh.length === E('new Set(ST.products.map(p => p.customer)).size') && /BKK/.test(gh.join()), 'Group by client puts a heading over each client: ' + gh.join(', '));
    main().querySelector('[data-pgrp]').click(); E('renderPage()'); ok(!T().querySelector('tr.pgh'), 'back to 1 list');
    // find and filters still work
    E("prodQ = 'Brand 1'; renderPage()"); ok(rows().every(r => /Brand 1/.test(r.textContent)) && rows().length > 0, 'Find filters the rows');
    E("prodQ = ''; prodF = 'notcosted'; renderPage()"); ok(rows().length === 1 && rows()[0].dataset.openprod === '4', 'Not costed filter');
    E("prodF = 'all'; prodKind = 'van'; renderPage()"); ok(T() && rows().length === 1 && rows()[0].dataset.openprod === '3' && !main().querySelector('table.vpt'), 'VAN Brands: the same table, its VAN products only');
    // a row opens the product page
    E("prodKind = 'all'; renderPage()"); rows()[0].click(); E('renderPage()'); ok(E('openProd') != null && main().querySelector('[data-ptab][role=tab]'), 'a row opens the product page');
    // a role with no prices: no GP column
    E("openProd = null; ST.me.actions = ST.me.actions.filter(a => a !== 'see.price'); renderPage()"); ok(![...T().querySelectorAll('thead th')].some(t => /GP/.test(t.textContent)), 'no prices: no GP column');
    ok(!/\$\{|undefined|NaN/.test(T().innerHTML), 'clean');
  } catch (e) { fail++; console.log('FAIL crashed: ' + e.message); }
  console.log(`page-221: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 300);

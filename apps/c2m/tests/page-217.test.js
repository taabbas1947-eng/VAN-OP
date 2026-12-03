// D-217 (Tahir, 3 Dec 2026, "A, Overview first"): 1 product page. The brand page under Clients is the product page's Overview tab.
// Run: node apps/c2m/tests/page-217.test.js
const fs = require('fs'); const { JSDOM, html: PAGE, fixture: FIXTURE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const html = fs.readFileSync(process.argv[2] || PAGE, 'utf8');
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.scrollTo = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); } });
const w = dom.window; const E = s => w.eval(s); const doc = w.document;
setTimeout(() => {
  try {
    w.eval(fs.readFileSync(FIXTURE, 'utf8'));
    E("ST = window.__STF; ST.me.nav = ['approvals', 'clients', 'margin', 'costs', 'pricelists', 'products']; FIX = null");
    const main = () => doc.querySelector('main') || doc.body;
    const tabs = () => [...main().querySelectorAll('[data-ptab][role=tab]')].map(b => b.textContent.trim());
    // opening a product from a link: Overview first
    E("finderGo('prod:1'); renderPage()");
    ok(E('scr') === 'products' && E('ptab') === 'overview' && tabs().join('|') === 'Overview|Recipe|Cost by pack|History', 'a product opens on Overview, the first of 4 tabs: ' + tabs().join('|'));
    let t = main().textContent;
    ok(/Sales, FY to date/.test(t) && /GP, FY to date/.test(t) && /Open POs/.test(t) && /Target GP/.test(t), 'Overview: the 4 figures');
    ok(/Cost and price by pack/.test(t) && /Cost today/.test(t) && /Current/.test(t) && /Projected/.test(t), 'Overview: cost and price by pack');
    ok(!/\$\{/.test(main().innerHTML), 'no template text leaks into the page');
    ok(main().querySelectorAll('h1').length === 1 && !main().querySelector('.wl2 .wlh h1'), 'one heading: the product page\'s own');
    // the Clients product links open the same page
    E("scr = 'clients'; cl = { kind: 'wl', brand: null, last: 'wl', page: ST.products[0].customer, ctab: 'prices' }; renderPage()"); /* D-218: the client's page */
    const lnk = main().querySelector('[data-clbrand]');
    ok(!!lnk && /product page/.test(lnk.getAttribute('title') || ''), 'Clients: the product name opens the product page');
    if (lnk) { const id = +lnk.dataset.clbrand; lnk.click(); ok(E('scr') === 'products' && E('openProd') === id && E('ptab') === 'overview', 'Clients link lands on the product page, Overview'); }
    // an old link or a step back to the brand page lands on the product
    E("finderGo('brand:2'); renderPage()"); ok(E('scr') === 'products' && E('openProd') === 2 && E('ptab') === 'overview', 'an old brand link opens the product, Overview');
    E("scr = 'clients'; cl = { kind: 'wl', brand: 3, last: 'wl' }; renderPage()"); ok(E('scr') === 'products' && E('openProd') === 3 && E('cl.brand') == null, 'a step back to an old brand page opens the product');
    // a VAN brand product: cost only
    E("ST.products[4].channel = 'VAN brand'; ST.products[4].grp = 'VAN brand'; finderGo('prod:5'); renderPage()"); t = main().textContent;
    ok(/Cost by pack/.test(t) && !/Projected/.test(t) && /5 VAN brand lists/.test(t), 'VAN brand: cost only, its prices on the 5 lists');
    // a role that does not see prices opens on Recipe
    E("ST.me.actions = ST.me.actions.filter(a => a !== 'see.price'); finderGo('prod:1'); renderPage()");
    ok(E('ptab') === 'recipe' && !tabs().includes('Overview'), 'no prices: no Overview, the page opens on Recipe: ' + tabs().join('|'));
  } catch (e) { fail++; console.log('FAIL crashed: ' + e.message); }
  console.log(`page-217: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 300);

// D-225 (Tahir, 3 Dec 2026, option A): the client price table shows each price per pack (Rs, ex FED) under the price per kg or L, and
// under a new price being typed. Run: node apps/c2m/tests/page-225.test.js
const fs = require('fs'); const { JSDOM, html: PAGE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const html = fs.readFileSync(process.argv[2] || PAGE, 'utf8');
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.scrollTo = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); } });
const w = dom.window; const E = s => w.eval(s); const doc = w.document;
setTimeout(() => {
  try {
    const pk = (id, size, unit, price, cost) => ({ id, size, unit, price, priceSource: 'approved', priceFrom: '2026-09-25', cost: { total: cost, materials: cost - 20, packing: 10, conversion: 10, freight: 0 }, approvedCost: cost });
    w.__ST = { today: '2026-12-03', me: { role: 'cfo', admin: false, label: 'CFO', user: 'yawar', name: 'Yawar', actions: ['see.cost', 'see.price', 'see.margin', 'see.products', 'price.propose'], nav: ['approvals', 'clients', 'margin', 'products'], more: [] },
      settings: [{ k: 'budget_gp', v: '21.5' }, { k: 'forward_months', v: '3' }], golive: { on: false }, holidays: [],
      customers: [{ id: 5, name: 'Syngenta Pakistan', grp: 'White label', priceRule: 'time', o2sNames: 'Syngenta Pakistan' }],
      products: [{ id: 1, brand: 'Naya S Urea', customer: 'Syngenta Pakistan', customerId: 5, grp: 'White label', channel: 'White label', soldPer: 'kg', target: 18.8, packs: [pk(11, 25, 'kg', 176.71, 183.44)], active: true },
                 { id: 2, brand: 'Enrich', customer: 'Syngenta Pakistan', customerId: 5, grp: 'White label', channel: 'White label', soldPer: 'L', target: 19.5, packs: [pk(21, 0.5, undefined, 212.30, 157.10)], active: true }],
      sales: [], recipes: [], pending: [], reapprovals: [], proposals: [], listRevisions: [], settingRequests: [], targetRequests: [], checks: [], actuals: [], imports: [], notices: [], open: [], listItems: [], rates: [], materials: [], packingItems: [], packingBills: [], rules: [], freight: [], wlLists: {} };
    E("ST = window.__ST; FIX = null; scr = 'clients'; cl = { kind: 'wl', page: 'Syngenta Pakistan', ctab: 'prices' }; ncp.np = {}; renderPage()");
    const row = id => doc.querySelector(`tr[data-fixrow="${id}"]`);
    const pn = id => row(id).querySelector('td[data-l="Price now"]').textContent.replace(/\s+/g, ' ');
    ok(/176\.71/.test(pn(11)) && /Rs 4,417\.75 a pack/.test(pn(11)), 'Naya S Urea 25 kg: 176.71 per kg is Rs 4,417.75 a pack: ' + pn(11));
    ok(/Rs 106\.15 a pack/.test(pn(21)), 'a 500 ml pack: 212.30 per L is Rs 106.15 a pack: ' + pn(21));
    ok(!/a pack/.test(row(11).querySelector('td[data-l="New price"]').textContent), 'no new price typed: no per-pack line under the box');
    E("ncp.np[11] = '207.87'; renderPage()");
    ok(/Rs 5,196\.75 a pack/.test(row(11).querySelector('td[data-l="New price"]').textContent), 'a new price typed, 207.87: Rs 5,196.75 a pack under the box');
  } catch (e) { fail++; console.log('FAIL crashed: ' + e.message); }
  console.log(`page-225: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 300);

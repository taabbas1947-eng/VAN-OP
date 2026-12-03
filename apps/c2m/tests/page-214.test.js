// D-214 (Tahir, 2 Dec 2026): a buyer O2S sends that is not a C2M client has "Add as client" on its Clients row; search gives
// "Edit client" for a client (opens its edit box) and "Add as client" for such a buyer (opens the form with its name).
// Run: node apps/c2m/tests/page-214.test.js
const fs = require('fs'); const { JSDOM, html: PAGE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const html = fs.readFileSync(process.argv[2] || PAGE, 'utf8');
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.scrollTo = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); } });
const w = dom.window; const E = s => w.eval(s); const doc = w.document;
setTimeout(() => {
  try {
    w.__ST = { today: '2026-12-02', me: { role: 'coo', admin: true, label: 'COO', user: 'tahir', name: 'Tahir', actions: ['see.margin', 'see.products', 'see.cost', 'see.price', 'customer.edit', 'client.add', 'variant.add', 'pricedoc.all'], nav: ['approvals', 'clients', 'margin', 'costs', 'pricelists', 'products'], more: ['setup'] },
      variantsReady: true, settings: [], products: [], recipes: [], pending: [], reapprovals: [], proposals: [], listRevisions: [], settingRequests: [], targetRequests: [], checks: [], actuals: [], imports: [], notices: [], open: [], listItems: [], rates: [], materials: [], packingItems: [], packingBills: [], rules: [], freight: [], wlLists: {},
      customers: [{ id: 7, name: 'Ubaid Agro Traders', grp: 'VAN brand', segment: 'Dealer', region: 'Punjab', priceRule: 'list', o2sNames: 'Ubaid Agro Traders' }],
      sales: [{ date: '2026-11-20', cust: 'Ubaid Agro Traders', cat: 'dealer', grp: 'VAN brand', brand: 'X', pack: 1, kg: 100, price: 6199.8, cost: null },
              { date: '2026-11-21', cust: 'Naya Sawera Pesticides', cat: 'dealer', grp: 'VAN brand', brand: 'X', pack: 1, kg: 100, price: 4950.48, cost: null },
              { date: '2026-11-22', cust: 'Farmer, Punjab', cat: 'farm', grp: 'VAN brand', brand: 'X', pack: 1, kg: 100, price: 3000, cost: null }] };
    E('ST = window.__ST; if (typeof p3Ready === "function") window.__p3r = p3Ready(); FIX = null');
    // search
    const F = q => JSON.parse(E(`JSON.stringify(finderItems(${JSON.stringify(q)}).map(x => [x.t || x.name || x[0], x.s || x.where || x[1], x.go || x[2]]))`));
    const u = F('ubaid'); ok(u.some(x => /cedit:Ubaid Agro Traders/.test(JSON.stringify(x)) && /Edit client/.test(JSON.stringify(x))), 'search: a client gives Edit client: ' + JSON.stringify(u));
    const n = F('naya'); const canAdd = E('p3Ready()'); ok(canAdd === true, 'adding a client is possible here');
    ok(canAdd ? n.some(x => /cadd:dealer\|Naya Sawera Pesticides/.test(JSON.stringify(x))) : !n.some(x => /cadd:/.test(JSON.stringify(x))), 'search: an O2S buyer with no client gives Add as client (when adding is possible): ' + JSON.stringify(n));
    ok(!F('farmer').some(x => /cadd:/.test(JSON.stringify(x))), 'search: a farmer list line is never offered as a client');
    ok(!F('ubaid').some(x => /cadd:/.test(JSON.stringify(x))), 'search: a client already in C2M is not offered again');
    E("finderGo('cedit:Ubaid Agro Traders')"); ok(E('scr') === 'setup' && E('nsu') === 'clients' && E('custEdit') === 7 && E("LFQ.clients") === 'Ubaid Agro Traders', 'Edit client opens Setup, Clients, filtered, with its edit box open');
    E('custEdit = null');
    if (canAdd) { E("finderGo('cadd:dealer|Naya Sawera Pesticides')"); ok(E('p3 && p3.client && p3.client.name') === 'Naya Sawera Pesticides' && E('p3.client.kind') === 'VAN brand' && E('p3.client.seg') === 'Dealer' && E('LFQ.clients') === 'Naya Sawera Pesticides', 'Add as client opens the form with the name filled in, as a Dealer (review 2)'); E('p3 = null'); }
    // the row button
    const src = fs.readFileSync(require('path').join(__dirname, '..', 'c2m.js'), 'utf8');
    ok(/data-p3cadd="\$\{esc\(x\.c\)\}" data-p3ccat="\$\{esc\(x\.cat\)\}"[^>]*>Add as client<\/button>/.test(src) && /!cu && \['dist', 'dealer', 'other', 'wl'\]\.includes\(x\.cat\)/.test(src), 'Clients row: Add as client on a buyer with no C2M client');
    ok(/else if \(d\.p3cadd != null\)[\s\S]{0,400}kind: wl \? 'White label' : 'VAN brand', seg: wl \? 'White label' : cat === 'dealer' \? 'Dealer' : 'Distributor'/.test(src), 'the row button fills the name, what it buys and its segment');
  } catch (e) { fail++; console.log('FAIL crashed: ' + e.message); }
  console.log(`page-214: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 300);

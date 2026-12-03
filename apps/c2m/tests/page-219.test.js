// D-219 (Tahir, 3 Dec 2026, recipe option A): on the product page, 1 lane per recipe, each version a card with its state, price,
// recipe cost and margin. Run: node apps/c2m/tests/page-219.test.js
const fs = require('fs'); const { JSDOM, html: PAGE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const html = fs.readFileSync(process.argv[2] || PAGE, 'utf8');
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.scrollTo = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); } });
const w = dom.window; const E = s => w.eval(s); const doc = w.document;
setTimeout(() => {
  try {
    const rec = (id, version, state, rname, materials, steps) => ({ id, clientProductId: 1, customer: 'Rudolf', brand: 'Pulsate', version, state, rname, defaultName: 'Main', note: '', lines: [], steps: steps || [], flags: [], path: null, sentBack: null, materials, nutrients: { fields: [], carriers: [], carrierKg: 0, notEntered: [], unclassified: [], complete: true }, kgTotal: 1 });
    w.__ST = { today: '2026-12-03', m007: true, me: { role: 'coo', admin: true, label: 'COO', actions: ['see.cost', 'see.price', 'see.products', 'see.margin', 'recipe.start', 'recipe.step.cost'], nav: ['approvals', 'clients', 'products'], more: [], user: 'tahir', name: 'Tahir' },
      settings: [{ k: 'budget_gp', v: '21.5' }], golive: { on: false }, holidays: [],
      products: [{ id: 1, brand: 'Pulsate', customer: 'Rudolf', soldPer: 'kg', channel: 'White label', grp: 'White label', target: 23.2, active: true, recipeState: 'approved', approvedVersionId: 14, defaultName: 'Main',
        packs: [{ id: 11, size: 40, unit: 'kg', price: 550, cost: { total: 328.35, materials: 305.65, packing: 10, conversion: 12.7, freight: 0 }, approvedCost: 328.35 }],
        others: [{ id: 67, name: 'Increased Citric Acid', version: 1, packs: [{ id: 11, total: 340 }] }] }],
      recipes: [rec(12, 1, 'old', 'Main', 320), rec(14, 2, 'approved', 'Main', 305.65), rec(67, 1, 'approved', 'Increased Citric Acid', 317.3), rec(70, 3, 'draft', 'Main', 290, [{ action: 'start', by_user: 'majid', at: '2026-11-28 10:00:00' }])],
      pending: [], reapprovals: [], proposals: [], listRevisions: [], settingRequests: [], targetRequests: [], checks: [], actuals: [], imports: [], notices: [], sales: [], open: [], rates: [], materials: [], listItems: [], mrpMissing: [], mrpIssues: [], packingItems: [], packingBills: [], rules: [], customers: [] };
    E("ST = window.__ST; finderGo('prod:1'); ptab = 'recipe'; renderPage()");
    const main = () => doc.querySelector('main') || doc.body;
    const lanes = [...main().querySelectorAll('.rlane')];
    ok(lanes.length === 2 && /Main/.test(lanes[0].querySelector('.rln').textContent) && /Default recipe/.test(lanes[0].textContent) && /Increased Citric Acid/.test(lanes[1].querySelector('.rln').textContent) && /another recipe/.test(lanes[1].textContent), '2 lanes, the Default first');
    const cards = l => [...l.querySelectorAll('.rlc')].map(c => c.querySelector('.rlt').textContent.replace(/\s+/g, ' ').trim());
    ok(cards(lanes[0]).join(' | ') === 'v1 old | v2 approved | v3 The Production Manager writes · 4 working days', 'Main: v1 old, v2 approved, v3 at its step with days: ' + cards(lanes[0]).join(' | '));
    ok(cards(lanes[1]).join() === 'v1 approved', 'the other recipe: its own v1, never "Version 2"');
    const f = c => c.querySelector('.rlf').textContent.replace(/\s+/g, ' ').trim();
    const c14 = main().querySelector('.rlc[data-recver="14"]'), c67 = main().querySelector('.rlc[data-recver="67"]'), c70 = main().querySelector('.rlc[data-recver="70"]');
    ok(/Price\s*Rs 550\.00/.test(f(c14)) && /Recipe cost\s*Rs 328\.35/.test(f(c14)) && /Margin\s*40\.3%/.test(f(c14)) && !/est\./.test(f(c14)), 'the approved Default: the pack\'s own cost, 40.3%: ' + f(c14));
    ok(/Recipe cost\s*Rs 340\.00/.test(f(c67)) && /Margin\s*38\.2%/.test(f(c67)) && !/est\./.test(f(c67)), 'another approved recipe: its cost from the server: ' + f(c67));
    ok(/Recipe cost\s*Rs 312\.70 est\./.test(f(c70)) && /Margin\s*43\.1%/.test(f(c70)), 'a version in progress: packing, labour today + its materials, marked est.: ' + f(c70));
    ok(c70.classList.contains('sel') && c70.getAttribute('aria-pressed') === 'true', 'the version in progress is open below, outlined');
    c14.click(); E('renderPage()'); ok(main().querySelector('.rlc[data-recver="14"]').classList.contains('sel'), 'pressing a card opens it');
    ok(!main().querySelector('.chips[aria-label="Versions"]'), 'the old row of version chips is gone');
    ok(!/\$\{|undefined|NaN/.test(main().querySelector('.rlanes').innerHTML), 'clean');
    // a role without prices: cost only; without costs: no figures
    E("ST.me.actions = ['see.cost', 'see.products', 'recipe.start']; ptab = 'recipe'; renderPage()"); let t = main().querySelector('.rlanes').textContent;
    ok(/Recipe cost/.test(t) && !/Margin/.test(t) && !/Price/.test(t), 'no prices: cost only, no price line, no margin (review 10)');
    E("ST.me.actions = ['see.products', 'recipe.start']; ptab = 'recipe'; renderPage()"); t = main().querySelector('.rlanes').textContent;
    ok(!/Recipe cost|Margin|Price/.test(t) && /v2 approved/.test(t), 'no costs: states only');
  } catch (e) { fail++; console.log('FAIL crashed: ' + e.message); }
  console.log(`page-219: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 300);

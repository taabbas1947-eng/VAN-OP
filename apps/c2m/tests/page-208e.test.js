// D-208e (2 Dec 2026): stuck recipes. A recipe version at a step for more than 2 working days is red in Recipes and in Products,
// saying how long and with whom, stuck first, a bar counting them; the recipe page shows a red line on top; Approvals' stuck group has
// See them in Products, which shows only those.
// Run: node apps/c2m/tests/page-208e.test.js
const fs = require('fs'); const { JSDOM, html: PAGE, fixture: FIXTURE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const dom = new JSDOM(fs.readFileSync(PAGE, 'utf8'), { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); w.scrollTo = () => {}; } });
const w = dom.window; const E = s => w.eval(s);
const frag = h => { const d = w.document.createElement('div'); d.innerHTML = h; return d; };
setTimeout(async () => {
  try {
    w.eval(fs.readFileSync(FIXTURE, 'utf8'));
    E(`ST = window.__STF; _pi = null; ST.today = '2026-12-02'; ST.reviews = []; ST.proposals = []; ST.pending = []; ST.holidays = [];
      const ln = [{ gradeId: 801, name: 'Urea', grade: '46%', qty: 1, rate: 100, cost: 100 }];
      ST.products.push({ id: 930, brand: 'Stuck Gold', customer: 'BKK', customerId: 1, grp: 'White label', channel: 'White label', soldPer: 'kg', target: 25, recipeState: 'review', active: true, packs: [] });
      ST.products.push({ id: 931, brand: 'Fresh Gold', customer: 'BKK', customerId: 1, grp: 'White label', channel: 'White label', soldPer: 'kg', target: 25, recipeState: 'review', active: true, packs: [] });
      ST.recipes = [
        { id: 7101, clientProductId: 930, version: 1, state: 'review', brand: 'Stuck Gold', customer: 'BKK', lines: ln, kgTotal: 1, materials: 100, nutrients: { fields: [], carriers: [], carrierKg: 0, notEntered: [], unclassified: [], complete: true }, steps: [{ action: 'sent', by_user: 'pm', note: '', at: '2026-11-24T09:00:00' }] },
        { id: 7102, clientProductId: 931, version: 1, state: 'review', brand: 'Fresh Gold', customer: 'BKK', lines: ln, kgTotal: 1, materials: 100, steps: [{ action: 'sent', by_user: 'pm', note: '', at: '2026-12-01T09:00:00' }] }];
      window.__PM = { role: 'production', admin: false, label: 'Production Manager', user: 'pm', name: 'PM', actions: ['see.products', 'recipe.step.draft', 'recipe.edit'], nav: ['today', 'recipes', 'guide'], more: [] };
      window.__QC = { role: 'qc', admin: false, label: 'QC Head', user: 'qc', name: 'QC', actions: ['see.products', 'recipe.step.review'], nav: ['today', 'recipes', 'guide'], more: [] };
      window.__COO = { role: 'coo', admin: true, label: 'COO', user: 'tahir', name: 'Tahir', actions: ['see.cost', 'see.margin', 'see.price', 'see.products', 'price.approve', 'recipe.step.cost', 'recipe.step.review'], nav: ['approvals', 'clients', 'margin', 'costs', 'products', 'reports'], more: ['setup', 'guide'] };
      ST.me = __PM; openRec = null; 0`);
    // 1. The words
    ok(/^Stuck \d+ working days with the QC Head: not sent on$/.test(E("recStuck(ST.recipes[0]).txt")), 'how long and with whom: ' + E("JSON.stringify(recStuck(ST.recipes[0]))"));
    ok(E("recStuck(ST.recipes[1])") === null, '1 working day is not stuck');
    // 2. Recipes list
    let h = frag(E('vRecipes()')); const tr = id => h.querySelector(`table[data-fixt="recipes"] tr[data-fixrow="${id}"]`);
    ok(tr(7101) && tr(7101).classList.contains('fix-red') && /Stuck \d+ working days with the QC Head/.test(tr(7101).textContent), 'Recipes: the stuck one is red, saying why');
    ok(tr(7102) && !tr(7102).classList.contains('fix-red'), 'the fresh one stays plain');
    ok([...h.querySelectorAll('table[data-fixt="recipes"] tr[data-fixrow]')][0].dataset.fixrow === '7101', 'stuck first');
    ok(/1 recipe stuck with the QC Head: not your step/.test((h.querySelector('[data-fixbar="recipes"]') || {}).textContent || ''), 'a bar counts them, naming whose step (D-234)');
    E('ST.me = __QC; 0'); h = frag(E('vRecipes()')); ok(/Stuck \d+ working days with you/.test(tr(7101).textContent), 'the holder reads "with you"');
    // 3. The recipe page
    E('window.nutBox = () => ""; 0'); /* the nutrient box needs a full analysis; this check is about the red line on top */
    h = frag(E('vRecipe(ST.recipes[0], { panel: true })')); ok(h.querySelector('.fixbar') && /Stuck \d+ working days with you/.test(h.querySelector('.fixbar').textContent) && /24 Nov/.test(h.querySelector('.fixbar').textContent), 'the recipe page: a red line on top, with the date: ' + (h.querySelector('.fixbar') || {}).textContent);
    // 4. Products (COO)
    E("ST.me = __COO; RSEQ++; prodKind = 'all'; prodF = 'progress'; prodQ = ''; prodC = ''; openProd = null; 0"); h = frag(E('vProducts()'));
    const pr = h.querySelector('table[data-fixt="prods"] tr[data-fixrow="930"]'); ok(pr && pr.classList.contains('fix-red') && /Recipe stuck \d+ working days with the QC Head/.test(pr.textContent), 'Products: the product is red, saying why');
    ok(h.querySelector('table[data-fixt="prods"] tr[data-fixrow="931"]') && !h.querySelector('table[data-fixt="prods"] tr[data-fixrow="931"]').classList.contains('fix-red'), 'the fresh product plain');
    ok(/1 product has its recipe stuck with the QC Head/.test((h.querySelector('[data-fixbar="prods"]') || {}).textContent || '') && !/needs a fix/.test((h.querySelector('[data-fixbar="prods"]') || {}).textContent || ''), 'Products: a bar counts them, naming whose step (D-235)');
    // 5. Approvals: See them in Products
    E("scr = 'approvals'; render(); 0"); const b = w.document.querySelector('[data-stuckgo]');
    const J = E("JSON.stringify(jobs().filter(j => /^Recipe stuck/.test(j.t)).map(j => j.kind))"); ok(J === '["red"]', 'the stuck job is red: ' + J);
    if (b) { b.click(); await new Promise(r => setTimeout(r, 30)); ok(E('scr') === 'products' && E('prodF') === 'progress' && E('FIXONLY.prods') === true, 'See them in Products: Products, only the stuck'); const live = w.document.querySelector('table[data-fixt="prods"] tr[data-fixrow="930"]'); ok(live && live.classList.contains('fixflash') && w.document.querySelector('table[data-fixt="prods"] tr[data-fixrow="931"]').classList.contains('fixhide'), 'the stuck product flashes; the rest are hidden'); }
    else { ok(/Recipe stuck/.test(w.document.body.textContent), 'a single stuck recipe shows as its own row (the button is on a group of 2 or more)'); E("ST.recipes.push({ ...ST.recipes[0], id: 7103, clientProductId: 931, steps: [{ action: 'sent', by_user: 'pm', note: '', at: '2026-11-20T09:00:00' }] }); RSEQ++; render(); 0");
      const b2 = w.document.querySelector('[data-stuckgo]'); ok(!!b2, 'a group of 2 has See them in Products'); if (b2) { b2.click(); await new Promise(r => setTimeout(r, 30)); ok(E('scr') === 'products' && E('prodF') === 'progress' && E('FIXONLY.prods') === true, 'See them in Products: Products, only the stuck'); const live = w.document.querySelector('table[data-fixt="prods"] tr.fixflash'); ok(!!live, 'the first stuck product flashes'); } }
    // 6. Guide, What's changed, docs
    ok(/Find a recipe that is stuck/.test(E('JSON.stringify(GUIDE_JOBS())')), 'Guide');
    ok(E("(CHANGELOG.find(c => c.ver === '2026-12-02g') || { items: [] }).items.length") === 2 && E("CHANGELOG.findIndex(c => c.ver === '2026-12-02g')") === E("CHANGELOG.findIndex(c => c.ver === '2026-12-02h')") - 1, "What's changed: 2026-12-02g, before 02h");
    const path = require('path'); ok(/D-208e/.test(fs.readFileSync(path.join(__dirname, '..', 'docs', '06-decisions.md'), 'utf8')), 'docs 06 records D-208e');
  } catch (e) { fail++; console.log('FAIL crashed: ' + (e && e.stack || e)); }
  console.log(`page-208e: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 50);

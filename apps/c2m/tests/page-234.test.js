// D-234 (Tahir, 7 Dec 2026): screens checked person by person with Preview as. A stuck recipe says whose step it is; the QC Head's
// To do holds the certificates too; the oldest wait is in working days; counts say what they count; names people can tell apart;
// "since 5 Dec 2026", not "since on"; the Guide's What changed no longer says every line was shown at login.
// Run: node apps/c2m/tests/page-234.test.js
const fs = require('fs'); const path = require('path'); const { JSDOM, html: PAGE, fixture: FIXTURE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const html = fs.readFileSync(process.argv[2] || PAGE, 'utf8');
const SRC = fs.readFileSync(path.join(__dirname, '..', 'c2m.js'), 'utf8'), RT = fs.readFileSync(path.join(__dirname, '..', 'c2m-routes.js'), 'utf8');
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.scrollTo = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); } });
const w = dom.window; const E = s => w.eval(s);
const frag = h => { const d = w.document.createElement('div'); d.innerHTML = h; return d; };
setTimeout(() => {
  try {
    w.eval(fs.readFileSync(FIXTURE, 'utf8'));
    E(`ST = window.__STF; _pi = null; ST.today = '2026-12-02'; ST.reviews = []; ST.proposals = []; ST.pending = []; ST.holidays = []; ST.notices = [];
      const ln = [{ gradeId: 801, name: 'Urea', grade: '46%', qty: 1, rate: 100, cost: 100 }];
      ST.products.push({ id: 930, brand: 'Stuck Gold', customer: 'BKK', customerId: 1, grp: 'White label', channel: 'White label', soldPer: 'kg', target: 25, recipeState: 'review', active: true, packs: [] });
      ST.products.push({ id: 932, brand: 'Draft Gold', customer: 'BKK', customerId: 1, grp: 'White label', channel: 'White label', soldPer: 'kg', target: 25, recipeState: 'draft', active: true, packs: [] });
      ST.recipes = [{ id: 7101, clientProductId: 930, version: 1, state: 'review', brand: 'Stuck Gold', customer: 'BKK', lines: ln, kgTotal: 1, materials: 100, steps: [{ action: 'sent', by_user: 'pm', note: '', at: '2026-11-24T09:00:00' }] }];
      ST.people = [{ username: 'majid', name: 'Abdul Majid' }, { username: 'irfan', name: 'Muhammad Irfan Khan' }, { username: 'yawar', name: 'Yawar Abbas' }];
      window.__PM = { role: 'production', admin: false, label: 'Production Manager', user: 'majid', name: 'Abdul Majid', actions: ['see.products', 'recipe.step.draft', 'recipe.edit'], nav: ['today', 'recipes', 'guide'], more: [] };
      window.__QC = { role: 'qc', admin: false, label: 'QC Head', user: 'himayat', name: 'Himayat Hussain', actions: ['see.products', 'recipe.step.review', 'nutrient.edit'], nav: ['today', 'recipes', 'inputs', 'guide'], more: [] };
      window.__CFO = { role: 'cfo', admin: false, label: 'CFO', user: 'yawar', name: 'Yawar Abbas', actions: ['see.cost', 'see.margin', 'see.price', 'rate.save'], nav: ['approvals', 'clients', 'costs', 'inputs'], more: ['guide'] };
      ST.me = __PM; openRec = null; 0`);
    // 1. Names people can tell apart
    ok(E("shortNm('Abdul Majid')") === 'Abdul Majid' && E("shortNm('Muhammad Irfan Khan')") === 'Muhammad Irfan' && E("shortNm('Mhammad Mamoon')") === 'Mhammad Mamoon' && E("shortNm('Syed Ali')") === 'Syed Ali', '(1) a common first part keeps the second word');
    ok(E("shortNm('Syed Muhammad Ali')") === 'Syed Muhammad Ali' && E("shortNm('Hafiz Muhammad Saad')") === 'Hafiz Muhammad Saad' && E("shortNm('Ghulam Rasool')") === 'Ghulam Rasool' && E("shortNm('Rana Ayesha Ahmed')") === 'Rana Ayesha', '(1) 2 first parts keep both, then the name (review)');
    ok(E("shortNm('Yawar Abbas')") === 'Yawar' && E("shortNm('Himayat')") === 'Himayat' && E("shortNm('')") === '' && E("shortNm('Muhammad')") === 'Muhammad', '(1) any other name is its first word');
    ok(E("personName('majid')") === 'Abdul Majid' && E("personName('irfan')") === 'Muhammad Irfan' && E("personName('yawar')") === 'Yawar', '(1) history lines use it');
    ok(/shortNm\(M\.name \|\| M\.user\)/.test(SRC) && /shortNm\(ST\.me\.name/.test(SRC), '(1) the name at the foot of the menu and the printed-by line use it');
    ok(/NM_PRE = \/\^\(m\|md\|mohd\|m\[uo\]\?h\?am\+\[ae\]d\|abdul/.test(RT) && !/split\(\/\\s\+\/\)\[0\]/.test(RT), '(1) the server names people the same way in notices');
    // 2. since 5 Dec, not since on
    ok(E("sinceDay('2026-11-28T10:00:00')") === '28 Nov 2026' && E("sinceDay('2026-12-02T08:00:00')") === 'today' && E("sinceDay('2026-12-01T08:00:00')") === 'yesterday', '(2) sinceDay: ' + E("sinceDay('2026-11-28T10:00:00')"));
    ok(!/since \$\{(esc\()?relDay|since ' \+ relDay/.test(SRC), '(2) no line says "since on", the client price tables included (review)');
    // 3. Recipes: whose step
    let h = frag(E('vRecipes()')); let bar = (h.querySelector('[data-fixbar="recipes"]') || {}).textContent || '';
    ok(/1 recipe stuck with the QC Head: not your step/.test(bar) && !/needs a fix|needs you/.test(bar), '(3) another person\'s stuck recipe is not "a fix" of yours: ' + bar);
    ok(h.querySelector('tr[data-fixrow="7101"]').classList.contains('fix-red'), '(3) the row stays red');
    E('ST.me = __QC; 0'); h = frag(E('vRecipes()')); bar = (h.querySelector('[data-fixbar="recipes"]') || {}).textContent || '';
    ok(/^1 recipe needs you \(not sent on for more than 2 working days\)/.test(bar) && !/not your step/.test(bar), '(3) the holder reads "needs you": ' + bar);
    E(`ST.recipes.push({ id: 7103, clientProductId: 932, version: 1, state: 'draft', brand: 'Draft Gold', customer: 'BKK', lines: [], kgTotal: 0, materials: 0, steps: [{ action: 'sent_back', by_user: 'yawar', note: '', at: '2026-11-25T09:00:00' }] }); ST.me = __PM; 0`);
    h = frag(E('vRecipes()')); bar = (h.querySelector('[data-fixbar="recipes"]') || {}).textContent || '';
    ok(/1 recipe needs you/.test(bar) && /Also 1 recipe stuck with the QC Head: not your step/.test(bar), '(3) both, each named: ' + bar);
    E("window.__COO = { role: 'coo', admin: true, label: 'COO', user: 'tahir', name: 'Tahir Abbas', actions: ['see.products', 'recipe.step.draft', 'recipe.step.review', 'nutrient.edit', 'material.save', 'see.cost', 'see.margin', 'see.price'], nav: ['approvals', 'products'], more: [] }; ST.me = __COO; 0");
    h = frag(E('vRecipes()')); bar = (h.querySelector('[data-fixbar="recipes"]') || {}).textContent || '';
    ok(/2 recipes stuck with the Production Manager and the QC Head|2 recipes stuck with the QC Head and the Production Manager/.test(bar) && !/not your step/.test(bar), '(3) the administrator, who holds every step, is not told "not your step": ' + bar);
    // 4. The oldest wait in working days
    E('ST.me = __QC; RSEQ++; 0'); const wd = E('Math.max(...jobs().filter(j => j.since).map(j => wdays(j.since)))'), cd = E('Math.max(...jobs().filter(j => j.since).map(j => daysSince(j.since)))');
    const t = frag(E('vToday()')).textContent;
    ok(wd === 7 && cd === 8 && t.includes('The oldest has waited 7 working days.'), '(4) the top says working days, as the lines (' + wd + ' working, ' + cd + ' calendar): ' + (t.match(/The oldest[^.]*\./) || [])[0]);
    ok(E("wAgeTxt('2026-11-28T10:00:00')") === '3 working days' && E("wAgeTxt('2026-12-02T08:00:00')") === 'since today', '(4) each waiting line in working days too (review): ' + E("wAgeTxt('2026-11-28T10:00:00')"));
    ok(/\['amber', `Waiting \$\{wAgeTxt\(j\.since\)\}`\]/.test(SRC) && /'waiting ' \+ wAgeTxt\(p\.at\)/.test(SRC), '(4) the amber lines and the COO\'s price card use it');
    // 5. Inputs, Materials: To do holds the certificates for the QC Head
    E(`ST.materials = (ST.materials || []).concat([{ materialId: 9, gradeId: 905, name: 'SOP', grade: 'Std', role: 'nutrient', typeId: 1, type: 'Potash source', fields: ['K'], nutrients: { K: 50 }, nutRows: [{ field: 'K', value: 50, cert: '', certDate: null }] }]); matFilter = 'todo'; matQ = ''; 0`);
    h = frag(E('matTable()')); ok(!!h.querySelector('tr[data-fixrow="905"]') && /To do \([1-9]/.test(h.querySelector('.chips').textContent), '(5) the QC Head\'s To do lists the material with no dated certificate');
    E('ST.me = __CFO; 0'); h = frag(E('matTable()')); ok(!h.querySelector('tr[data-fixrow="905"]'), '(5) the CFO\'s To do does not: the certificate is not his job');
    E('ST.me = __COO; 0'); h = frag(E('matTable()')); ok(!h.querySelector('tr[data-fixrow="905"]'), '(5) nor the COO\'s, who holds every right (review)');
    // 6. Counts say what they count
    ok(/pl\(L\.length, 'pack price', 'pack prices'\)\} to change, on \$\{pl\(new Set\(L\.map\(x => x\.cust\)\)\.size, 'client', 'clients'\)/.test(SRC), '(6) Approvals: pack prices, on clients');
    ok(/pl\(red, 'client', 'clients'\)\} with prices to fix/.test(SRC), '(6) Clients: clients');
    ok(/pl\(ALL\.length, 'pack price', 'pack prices'\)\} to change, on/.test(SRC) && !/'client price needs'/.test(SRC), '(6) Prices: pack prices and clients, as Approvals (review)');
    ok(/pl\(nTodo, 'product needs', 'products need'\)\} action/.test(SRC), '(6) Products: products');
    // 7. The Guide's What changed
    E('ST.me = __QC; 0'); const g = E('wnGuideBox()'); ok(/at login C2M shows only the ones that change a job/.test(g) && !/same lines shown at login/.test(SRC), '(7) What changed says what login shows');
    // 8. What's changed, Guide, docs
    ok(E("(CHANGELOG.find(c => c.ver === '2026-12-07d') || { items: [] }).items.length") === 5 && E("CHANGELOG.findIndex(c => c.ver === '2026-12-07d')") === E("CHANGELOG.findIndex(c => c.ver === '2026-12-07c')") + 1, "(8) What's changed: 2026-12-07d, after 07c");
    ok(!E("CHANGELOG.find(c => c.ver === '2026-12-07d').items.some(it => it.critical)"), '(8) nothing here is shown at login: no job changes');
    ok(/In \*\*Recipes\*\* and \*\*Products\*\* the bar also names a recipe stuck at another person/.test(E('JSON.stringify(GUIDE_JOBS())')), '(8) Guide: Find a recipe that is stuck, the Recipes and Products bars');
    ok(/\.hdr \.foot b\{display:inline-block;[^}]*white-space:nowrap/.test(fs.readFileSync(path.join(__dirname, '..', 'c2m.css'), 'utf8')), '(8) a 2-word name is cut on a phone, Sign out stays in view (review)');
    ok(/D-234/.test(fs.readFileSync(path.join(__dirname, '..', 'docs', '06-decisions.md'), 'utf8')), '(8) docs 06 records D-234');
  } catch (e) { fail++; console.log('FAIL crashed: ' + (e && e.stack || e)); }
  console.log(`page-234: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 50);

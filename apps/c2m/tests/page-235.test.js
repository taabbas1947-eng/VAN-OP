// D-235 (Tahir, 7 Dec 2026): open questions closed. The ruling of 11 Nov 2026 now: Muhammad Ismail 5 lists; Shahid Saleem, Abkar Ali,
// Bilal Khan dropped. The COO's Approvals lists the PDFs to issue; the Products bar says whose step a stuck recipe is; a material out
// of use is not counted for its certificate; a KAM opens on the first list with an issued PDF, lists before clients.
// Run: node apps/c2m/tests/page-235.test.js
const fs = require('fs'); const path = require('path'); const { JSDOM, html: PAGE, fixture: FIXTURE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const dom = new JSDOM(fs.readFileSync(process.argv[2] || PAGE, 'utf8'), { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.scrollTo = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); } });
const w = dom.window; const E = s => w.eval(s);
const frag = h => { const d = w.document.createElement('div'); d.innerHTML = h; return d; };
setTimeout(() => {
  try {
    w.eval(fs.readFileSync(FIXTURE, 'utf8'));
    E(`ST = window.__STF; _pi = null; ST.today = '2026-12-02'; ST.holidays = []; ST.reviews = []; ST.proposals = []; ST.pending = []; ST.notices = []; 0`);
    // 1. The ruling
    ok(JSON.stringify(E("PL_RULED['muhammad ismail']")) === JSON.stringify(['dist', 'farmer_pb', 'farmer_sn', 'dealer', 'farmer_snc']), '(1) Muhammad Ismail: 5 lists');
    ok(['shahid saleem', 'abkar ali', 'bilal khan'].every(n => E(`PL_RULED[${JSON.stringify(n)}] === undefined && PL_RULED_NAME[${JSON.stringify(n)}] === undefined`)), '(1) Shahid Saleem, Abkar Ali and Bilal Khan dropped');
    ok(JSON.stringify(E("PL_RULED['muhammad irfan']")) === JSON.stringify(['dealer', 'dist', 'farmer_sn', 'farmer_snc']) && JSON.stringify(E("PL_RULED['umer shehzad']")) === JSON.stringify(['farmer_pb', 'dist']), '(1) the rest unchanged');
    // 2. Certificates: a material out of use is not counted
    E(`window.__QC = { role: 'qc', admin: false, label: 'QC Head', user: 'himayat', name: 'Himayat Hussain', actions: ['see.products', 'nutrient.edit'], nav: ['today', 'inputs'], more: [] }; ST.me = __QC;
      ST.materials = [{ materialId: 1, gradeId: 901, name: 'SOP', grade: 'Std', role: 'nutrient', typeId: 1, type: 'Potash source', fields: ['K'], nutrients: { K: 50 }, nutRows: [{ field: 'K', value: 50, cert: '', certDate: null }] },
        { materialId: 2, gradeId: 902, name: 'Old MOP', grade: 'Std', role: 'nutrient', typeId: 1, type: 'Potash source', fields: ['K'], nutrients: { K: 60 }, nutRows: [{ field: 'K', value: 60, cert: '', certDate: null }] }];
      ST.outOfUseKeys = [OOUK.grade + ':902']; RSEQ++; 0`);
    const jc = E("(jobs().find(j => /no dated certificate/.test(j.t)) || {}).t");
    ok(jc === '1 material has no dated certificate', '(2) Today counts only the material in use: ' + jc);
    ok(E('certN()') === ' 1 material has no dated certificate.', '(2) the Inputs head too: ' + E('certN()'));
    E("matFilter = 'todo'; matQ = ''; 0"); const ch = frag(E('matTable()')).querySelector('.chips').textContent; ok(/To do \(1\)/.test(ch) && /No dated certificate \(1\)/.test(ch), '(2) To do and the chip agree: ' + ch);
    E("ST.materials.push({ materialId: 3, gradeId: 903, name: 'Old filler', grade: 'Std', role: null, typeId: null, type: '', fields: [], nutrients: {} }); ST.outOfUseKeys.push(OOUK.grade + ':903'); RSEQ++; 0");
    ok(!E("jobs().some(j => /class or nutrient/.test(j.t))"), '(2) a material out of use is not counted for its class either (review)');
    E(`window.__CFO2 = { role: 'cfo', admin: false, label: 'CFO', user: 'yawar', name: 'Yawar Hussain', actions: ['see.cost', 'see.margin', 'see.price', 'rate.save'], nav: ['inputs'], more: [] }; ST.me = __CFO2; matFilter = 'all'; ST.rates = [{ gradeId: 901, rate: 10, history: [] }, { gradeId: 902, rate: 10, history: [] }, { gradeId: 903, rate: 10, history: [] }]; 0`);
    const mb = (frag(E('matTable()')).querySelector('[data-fixbar="mats"]') || {}).textContent || '';
    ok(/1 material misses a class, nutrient %, density or certificate: the QC Head enters it, not your step/.test(mb) && !/needs? a fix/.test(mb), '(2) the CFO\'s Materials bar names the QC Head (review): ' + mb);
    E('ST.me = __QC; 0');
    // 3. Products bar
    E(`const ln = [{ gradeId: 901, name: 'SOP', grade: 'Std', qty: 1, rate: 100, cost: 100 }];
      ST.products.push({ id: 950, brand: 'Stuck Gold', customer: 'BKK', customerId: 1, grp: 'White label', channel: 'White label', soldPer: 'kg', target: 25, recipeState: 'review', active: true, packs: [] });
      ST.recipes = [{ id: 7501, clientProductId: 950, version: 1, state: 'review', brand: 'Stuck Gold', customer: 'BKK', lines: ln, kgTotal: 1, materials: 100, steps: [{ action: 'sent', by_user: 'pm', note: '', at: '2026-11-24T09:00:00' }] }];
      window.__CFO = { role: 'cfo', admin: false, label: 'CFO', user: 'yawar', name: 'Yawar Hussain', actions: ['see.cost', 'see.margin', 'see.price', 'see.products', 'recipe.step.cost'], nav: ['approvals', 'products'], more: [] };
      ST.me = __CFO; RSEQ++; prodKind = 'all'; prodF = 'progress'; prodQ = ''; prodC = ''; openProd = null; 0`);
    let bar = (frag(E('vProducts()')).querySelector('[data-fixbar="prods"]') || {}).textContent || '';
    ok(/1 product has its recipe stuck with the QC Head: not your step/.test(bar) && !/^1 product needs a fix/.test(bar), '(3) the CFO: stuck with the QC Head, not his step: ' + bar);
    bar = frag(E("prodFixBar([ST.products.find(p => p.id === 950)], p => ['p-red', 'Fix price'], false)")).textContent;
    ok(/1 product needs a fix/.test(bar) && !/not your step/.test(bar), '(3) a product with a price to fix too stays a fix of his (review): ' + bar);
    E("ST.recipes.push({ id: 7502, clientProductId: 950, version: 2, rname: 'Alt', state: 'cost', brand: 'Stuck Gold', customer: 'BKK', lines: [], kgTotal: 0, materials: 0, steps: [{ action: 'endorsed', by_user: 'fahim', note: '', at: '2026-12-02T09:00:00' }] }); RSEQ++; 0");
    bar = (frag(E('vProducts()')).querySelector('[data-fixbar="prods"]') || {}).textContent || ''; ok(!/not your step/.test(bar), '(3) another version of the product at his own step: not "not your step" (review): ' + bar);
    E("ST.recipes.pop(); RSEQ++; 0");
    E("ST.recipes[0].state = 'cost'; ST.products.find(p => p.id === 950).recipeState = 'cost'; RSEQ++; 0"); bar = (frag(E('vProducts()')).querySelector('[data-fixbar="prods"]') || {}).textContent || '';
    ok(/needs? a fix/.test(bar) && !/not your step/.test(bar), '(3) his own step: a fix of his: ' + bar);
    // 4. The KAM's first tab
    E(`window.__KAM = { role: 'viewer', admin: false, label: 'Price list viewer', user: 'ali', name: 'Muhammad Ali', actions: ['see.granted_lists'], nav: ['lists'], more: [] }; ST.me = __KAM;
      ST.grants = [{ username: 'ali', grant_kind: 'client', grant_value: 'BKK' }, { username: 'ali', grant_kind: 'list', grant_value: 'farmer_pb' }, { username: 'ali', grant_kind: 'list', grant_value: 'dist' }];
      listSel = null; VPLX = [{ id: 3, ref: 'VAN/PL/2026/010', audience: 'farmer_pb', effective: '2026-12-01', till: null }]; 0`);
    let h = frag(E('vLists()')); const tabs = [...h.querySelectorAll('[data-list]')].map(b => b.dataset.list);
    ok(JSON.stringify(tabs) === JSON.stringify(['dist', 'farmer_pb', 'wl:BKK']), '(4) lists first, in the usual order, then clients: ' + tabs);
    ok((h.querySelector('[data-list][aria-selected="true"]') || {}).dataset.list === 'farmer_pb', '(4) it opens on the first list with an issued PDF, not on one never issued');
    ok(E('listSel') === 'farmer_pb', '(4) the tab is kept once the issued lists are known');
    E("VPLX = null; 0"); h = frag(E('vLists()')); ok((h.querySelector('[data-list][aria-selected="true"]') || {}).dataset.list === 'farmer_pb', '(4) a refresh (the lists read again) does not move him to another tab (review)');
    E("listSel = 'wl:BKK'; 0"); h = frag(E('vLists()')); ok((h.querySelector('[data-list][aria-selected="true"]') || {}).dataset.list === 'wl:BKK', '(4) a tab he picks stays picked');
    E("listSel = null; VPLX = []; 0"); h = frag(E('vLists()')); ok((h.querySelector('[data-list][aria-selected="true"]') || {}).dataset.list === 'dist', '(4) none issued: the first list');
    E(`ST.people = [{ username: 'ismaeel', name: 'Muhammad Ismail', role: 'viewer', grantee: true }]; ST.grants = []; window.__COOX = { role: 'coo', admin: true, label: 'COO', user: 'tahir', name: 'Tahir Abbas', actions: ['grants.give', 'see.price'], nav: ['pricelists'], more: [] }; ST.me = __COOX; 0`);
    const acc = frag(E('boAccess()')); ok(/The ruling of 7 Dec 2026 gives Muhammad Ismail/.test(acc.textContent) && /missing: the 7 Dec 2026 ruling gives it/.test((acc.querySelector('[data-grant="ismaeel|list|farmer_sn"]') || { getAttribute: () => '' }).getAttribute('aria-label')), '(1) Ismail\'s lists carry the date of his ruling, 7 Dec 2026 (review)');
    const SRC = fs.readFileSync(path.join(__dirname, '..', 'c2m.js'), 'utf8');
    ok(/PV = d\.kamPreview; scr = 'lists'; listSel = null;/.test(SRC) && /PV = null; PVBACK = null; listSel = null;/.test(SRC), '(4) See what they see opens each manager on his own first tab (review)');
    ok((SRC.match(/kind: 'red', pri: ADM\(\) \? 5 : 2, topic: 'Prices and targets'/g) || []).length === 2, '(5) the PDF lines come after the COO\'s approvals and stuck recipes (review)');
    // 5. What's changed, docs
    ok(E("(CHANGELOG.find(c => c.ver === '2026-12-07e') || { items: [] }).items.length") >= 3 && E("CHANGELOG.findIndex(c => c.ver === '2026-12-07e')") === E("CHANGELOG.findIndex(c => c.ver === '2026-12-07d')") + 1, "(5) What's changed: 2026-12-07e, after 07d");
    ok(/D-235/.test(fs.readFileSync(path.join(__dirname, '..', 'docs', '06-decisions.md'), 'utf8')), '(5) docs 06 records D-235');
  } catch (e) { fail++; console.log('FAIL crashed: ' + (e && e.stack || e)); }
  console.log(`page-235: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 50);

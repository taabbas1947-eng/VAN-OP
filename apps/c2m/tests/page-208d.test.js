// D-208d (2 Dec 2026): materials missing data. In the materials table a material missing a class, a nutrient %, its density, its
// nutrients or its rate is red, the missing piece named under it, the cell to fill outlined; a bar counts them; both Approvals lines are
// red and open the table at the first.
// Run: node apps/c2m/tests/page-208d.test.js
const fs = require('fs'); const { JSDOM, html: PAGE, fixture: FIXTURE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const dom = new JSDOM(fs.readFileSync(PAGE, 'utf8'), { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); w.scrollTo = () => {}; } });
const w = dom.window; const E = s => w.eval(s);
const frag = h => { const d = w.document.createElement('div'); d.innerHTML = h; return d; };
setTimeout(async () => {
  try {
    w.eval(fs.readFileSync(FIXTURE, 'utf8'));
    E(`ST = window.__STF; _pi = null; ST.today = '2026-12-02'; ST.m014 = false; ST.reviews = []; ST.proposals = []; ST.pending = [];
      ST.materialTypes = [{ id: 1, name: 'Nitrogen source', nutrient_role: 'nutrient' }, { id: 2, name: 'Filler', nutrient_role: 'none' }];
      ST.materials = [
        { materialId: 1, gradeId: 801, name: 'Urea', grade: '46%', role: 'nutrient', typeId: 1, type: 'Nitrogen source', fields: ['N'], nutrients: { N: 46 } },
        { materialId: 2, gradeId: 802, name: 'Bentonite', grade: 'Std', role: null, typeId: null, type: '', fields: [], nutrients: {} },
        { materialId: 3, gradeId: 803, name: 'MAP', grade: 'Tech', role: 'nutrient', typeId: 1, type: 'Nitrogen source', fields: ['N', 'P'], nutrients: { N: 11 } },
        { materialId: 4, gradeId: 804, name: 'Gypsum', grade: 'Std', role: 'none', typeId: 2, type: 'Filler', fields: [], nutrients: {} }];
      ST.rates = [{ gradeId: 801, name: 'Urea', grade: '46%', rate: 120, history: [] }, { gradeId: 802, name: 'Bentonite', grade: 'Std', rate: 30, history: [] }, { gradeId: 803, name: 'MAP', grade: 'Tech', rate: 200, history: [] }, { gradeId: 804, name: 'Gypsum', grade: 'Std', rate: null, history: [] }];
      window.__QC = { role: 'qc', admin: false, label: 'QC Head', user: 'himayat', name: 'Himayat', actions: ['nutrient.edit', 'see.products'], nav: ['approvals', 'inputs'], more: ['guide'] };
      window.__CFO = { role: 'cfo', admin: false, label: 'CFO', user: 'yawar', name: 'Yawar', actions: ['see.cost', 'see.margin', 'see.price', 'rate.save'], nav: ['approvals', 'clients', 'costs', 'inputs'], more: ['guide'] };
      ST.me = __QC; matFilter = 'all'; matQ = ''; 0`);
    const row = (h, id) => h.querySelector(`table[data-fixt="mats"] tr[data-fixrow="${id}"]`);
    // 1. The QC Head's view
    let h = frag(E('matTable()'));
    ok(row(h, 802) && row(h, 802).classList.contains('fix-red') && /No class: pick one in Class/.test(row(h, 802).textContent) && row(h, 802).querySelector('select.need'), 'no class: red, its Class box outlined');
    ok(row(h, 803) && row(h, 803).classList.contains('fix-red') && /Nutrient % missing: P: press Enter %/.test(row(h, 803).textContent), 'a nutrient % missing: red, naming which: ' + (row(h, 803) && row(h, 803).textContent.slice(0, 160)));
    ok(row(h, 801) && !row(h, 801).className && row(h, 804) && !row(h, 804).className, 'complete materials stay plain; the QC Head is not shown rates, so no red for a rate');
    ok(/2 materials need a fix/.test((h.querySelector('[data-fixbar="mats"]') || {}).textContent || ''), 'a bar counts them');
    // 2. The CFO's view: the rate
    E('ST.me = __CFO; 0'); h = frag(E('matTable()'));
    const g = row(h, 804); ok(g && g.classList.contains('fix-red') && /No rate: press Change cost and type it/.test(g.textContent) && g.querySelector('td.cneed') && /needed/.test(g.querySelector('td.cneed').textContent), 'no rate: red, its rate cell "needed"');
    ok(/No class yet: the QC Head picks it/.test(row(h, 802).textContent), 'the CFO reads who fills a class');
    // 3. Approvals
    const J = E("JSON.stringify(jobs().filter(j => /wait for your rate|waits for your rate/.test(j.t)).map(j => ({ kind: j.kind, btn: j.btn })))"); ok(J === JSON.stringify([{ kind: 'red', btn: 'Show the materials' }]), 'the rate line is red, Show the materials: ' + J);
    E("jobs().find(j => /for your rate/.test(j.t)).go(); 0"); ok(E('matFilter') === 'norate' && E('fixGoto && fixGoto.rowId') === '804', 'it opens the list of materials with no rate, at the first');
    E('ST.me = __QC; RSEQ++; 0'); const J2 = E("JSON.stringify(jobs().filter(j => /class or nutrient/.test(j.t)).map(j => ({ kind: j.kind, btn: j.btn })))"); ok(J2 === JSON.stringify([{ kind: 'red', btn: 'Show the materials' }]), "the QC Head's line is red: " + J2);
    const host = w.document.createElement('main'); w.document.body.appendChild(host); E("matFilter = 'todo'; fixGoto = { key: 'mats', rowId: null }; 0"); host.innerHTML = E('matTable()'); E('fixApply(); 0');
    ok(row(host, 802).classList.contains('fixflash'), 'the first red row flashes'); host.remove();
    // 4. Guide, What's changed, docs
    ok(/Show the materials/.test(E('JSON.stringify(GUIDE_JOBS())')), 'Guide');
    ok(E("(CHANGELOG.find(c => c.ver === '2026-12-02f') || { items: [] }).items.length") === 2 && E("CHANGELOG.findIndex(c => c.ver === '2026-12-02f')") === E("CHANGELOG.findIndex(c => c.ver === '2026-12-02g')") - 1, "What's changed: 2026-12-02f, before 02g");
    const path = require('path'); ok(/D-208d/.test(fs.readFileSync(path.join(__dirname, '..', 'docs', '06-decisions.md'), 'utf8')), 'docs 06 records D-208d');
  } catch (e) { fail++; console.log('FAIL crashed: ' + (e && e.stack || e)); }
  console.log(`page-208d: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 50);

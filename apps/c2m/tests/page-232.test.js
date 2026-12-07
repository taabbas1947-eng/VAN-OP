// D-232 (Tahir, 7 Dec 2026): the QC Head's Today lists the products with no declared grade and the materials with no dated
// certificate; Inputs says so too; a draft of another recipe names the recipe and what it changes (still stuck after 2 working
// days); What changed at login shows only lines marked critical, every line stays in the Guide.
// Run: node apps/c2m/tests/page-232.test.js
const fs = require('fs'), path = require('path'); const { JSDOM, html: PAGE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const html = fs.readFileSync(process.argv[2] || PAGE, 'utf8');
const JS = fs.readFileSync(path.join(__dirname, '..', 'c2m.js'), 'utf8');
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.scrollTo = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); } });
const w = dom.window; const E = s => w.eval(s);
const ME = { qc: { role: 'qc', admin: false, label: 'QC Head', user: 'himayat', name: 'Himayat Hussain', actions: ['nutrient.edit', 'nutrient.list', 'grade.declare', 'material.add', 'recipe.step.review', 'see.products', 'see.materials'], nav: ['today', 'recipes', 'inputs', 'guide'], more: [] },
  production: { role: 'production', admin: false, label: 'Production Manager', user: 'majid', name: 'Abdul Majid', actions: ['recipe.start', 'material.add', 'variant.add', 'recipe.edit', 'recipe.step.draft', 'see.products', 'see.cost', 'see.materials'], nav: ['today', 'products', 'recipes', 'inputs', 'guide'], more: [] },
  plant: { role: 'plant', admin: false, label: 'Plant Manager', user: 'fahim', name: 'Fahim Asghar', actions: ['recipe.step.endorse', 'see.products', 'see.cost', 'see.materials'], nav: ['today', 'recipes', 'inputs', 'guide'], more: [] } };
const mat = (id, name, nut, cert, date) => `{ gradeId: ${id}, materialId: ${id}, name: '${name}', grade: 'Standard', unit: 'kg', typeId: 1, type: 'Nitrogen source', role: 'nutrient', fields: ['N'], nutrients: ${JSON.stringify(nut)}, suggest: ['N'], nutRows: [{ nutrientId: 5, label: 'N', pct: ${Object.values(nut)[0]}, measure: 'w/w', cert: ${cert == null ? 'null' : `'${cert}'`}, certDate: ${date == null ? 'null' : `'${date}'`} }], checked: true, checkedBy: 'himayat', notEntered: false, noRate: false }`;
const state = who => `ST = { today: '2026-12-07', m014: true, m015: true, m021: true, me: ${JSON.stringify(ME[who])}, settings: [], fedPct: 5,
  products: [{ id: 1, brand: 'Pulsate', customer: 'Rudolf Life Sciences', customerId: 3, channel: 'White label', grp: 'White label', soldPer: 'kg', recipeState: 'approved', approvedVersionId: 10, latestVersionId: 11, defaultName: 'Main', packs: [{ id: 5, size: 40 }] }, { id: 2, brand: 'Enrich', customer: 'Syngenta Pakistan', customerId: 1, channel: 'White label', grp: 'White label', soldPer: 'kg', recipeState: 'approved', approvedVersionId: 20, defaultName: 'Main', packs: [{ id: 6, size: 8 }] }, { id: 3, brand: 'Vital Urea', customer: 'VAN brand (all channels)', customerId: 9, channel: 'VAN brand', grp: 'VAN brand', soldPer: 'kg', recipeState: 'approved', approvedVersionId: 30, defaultName: 'Main', packs: [{ id: 7, size: 25 }] }],
  declared: { 3: [{ nutrientId: 5, label: 'N', pct: 32, tol: 0, measure: 'w/w' }] }, nutrientList: [{ id: 5, label: 'N' }],
  recipes: [{ id: 10, clientProductId: 1, customer: 'Rudolf Life Sciences', brand: 'Pulsate', version: 1, state: 'approved', rname: 'Main', isDefault: true, defaultName: 'Main', lines: [{ gradeId: 1, name: 'Citric Acid', qty: 0.01 }, { gradeId: 2, name: 'Urea', qty: 0.5 }], steps: [{ action: 'cost_approved', by_user: 'yawar', at: '2026-11-20 10:00:00' }] },
    { id: 11, clientProductId: 1, customer: 'Rudolf Life Sciences', brand: 'Pulsate', version: 2, state: 'draft', path: 'other', rname: 'Increased Citric Acid', isDefault: false, defaultName: 'Main', note: 'New version', sentBack: null, lines: [{ gradeId: 1, name: 'Citric Acid', qty: 0.03 }, { gradeId: 2, name: 'Urea', qty: 0.5 }, { gradeId: 3, name: 'Fulvic Acid', qty: 0.008 }], steps: [{ action: 'written', by_user: 'majid', at: '2026-12-02 15:51:20' }] }],
  materials: [${mat(1, 'Amino Acid', { N: 50 }, 'Entered before 9 Nov 2026', null)}, ${mat(2, 'MAP 11-52-0', { N: 11 }, 'Supplier COA', null)}, ${mat(3, 'Urea N-46%', { N: 46 }, 'Fauji COA 112', '2026-11-12')}, { gradeId: 4, materialId: 4, name: 'Talc', grade: 'Standard', unit: 'kg', type: 'Non-nutrient: filler', role: 'none', fields: [], nutrients: {}, nutRows: [], checked: false, notEntered: false }],
  materialTypes: [], packingItems: [], packingBills: [], rates: [], lists: { dist: [], dealer: [], farmer: [] }, listItems: [], listRevisions: [], listOld: [], mrpIssues: [], mrpMissing: [], wlLists: {}, customers: [], sales: [], pending: [], reapprovals: [], proposals: [], settingRequests: [], targetRequests: [], checks: [], notices: [], imports: [], people: [], grants: [], nameLog: {}, vanOff: [], families: [], rules: [], unmatched: [], poLines: [], holidays: [] }; _pi = null; _piST = null;`;
setTimeout(() => {
  try {
    // (1) the QC Head's Today: declared grades and certificates
    E(state('qc')); let J = E('jobs0()');
    const jd = J.find(j => /no declared grade/.test(j.t)), jc = J.find(j => /no dated certificate/.test(j.t));
    ok(jd && /^2 products have no declared grade/.test(jd.t) && !/Vital Urea/.test(jd.d), '(1) 2 products with no declared grade, named: ' + (jd && jd.t + ' :: ' + jd.d));
    ok(jd && /A declared grade is what the product's label promises\. Until a product has one, C2M cannot check its recipes against the label\. First 2: Enrich for Syngenta Pakistan; Pulsate for Rudolf Life Sciences\./.test(jd.d), '(1) the job says what it is and why, A to Z: ' + (jd && jd.d));
    ok(jc && /^2 materials have no dated certificate/.test(jc.t) && /Amino Acid \(N 50%\)/.test(jc.d) && /MAP 11-52-0/.test(jc.d) && !/Urea N-46%/.test(jc.d) && !/Talc/.test(jc.d), '(1) the placeholder and the undated certificate are listed, a dated one and a filler are not: ' + (jc && jc.d));
    ok(E("scr = 'today'; renderPage(); document.querySelector('main').textContent").includes('no declared grade'), '(1) Today no longer says nothing needs him');
    E("scr = 'inputs'; inp = 'materials'; mtab = 'materials'; renderPage()"); let h = w.document.querySelector('main').textContent;
    ok(/No dated certificate \(2\)/.test(h), '(1) Materials has a chip for them');
    E("matFilter = 'nocert'; renderPage()"); const rows = [...w.document.querySelectorAll('[data-fixt="mats"] tr')].map(r => r.textContent);
    ok(rows.filter(t => /Certificate or its date missing: press Open/.test(t)).length === 2 && rows.some(t => /Amino Acid/.test(t)) && !rows.some(t => /Urea N-46%/.test(t)), '(1) the chip shows the 2, each marked with what to do');
    E("matFilter = 'all'; renderPage()"); h = w.document.querySelector('main').textContent;
    ok(/Every material is classed and entered\. 2 materials have no dated certificate\./.test(h), '(1) Inputs says it too: ' + (h.match(/Every material[^.]*\.[^.]*\./) || [''])[0]);
    // (2) the Plant Manager and the CFO do not get the QC Head's jobs
    E(state('plant')); J = E('jobs0()'); ok(!J.some(j => /declared grade|dated certificate/.test(j.t)), '(2) the Plant Manager does not get them');
    // (3) the Production Manager: the draft of another recipe says which recipe and what changes
    E(state('production')); J = E('jobs0()'); const jr = J.find(j => /Pulsate/.test(j.t));
    ok(jr && /^Write recipe: Pulsate for Rudolf Life Sciences, Increased Citric Acid, version 2$/.test(jr.t), '(3) the title names the recipe: ' + (jr && jr.t));
    ok(jr && /This is another recipe, not the Default \(Main\)\. It does not change the product's cost\. It changes: Citric Acid 0\.010 to 0\.030 kg per kg; adds Fulvic Acid\./.test(jr.d) && /Press Send to the QC Head\. If it is not needed, press Remove to delete it\./.test(jr.d) && !/New version/.test(jr.d), '(3) it says what changes and which buttons to press: ' + (jr && jr.d));
    ok(E("recDiff({ lines: [{ gradeId: 1, name: 'A', qty: 1 }] }, { lines: [{ gradeId: 1, name: 'A', qty: 1 }] })") === '-' && E("recDiff({ lines: [{ gradeId: 1, name: 'A', qty: 2 }] }, { lines: [{ gradeId: 1, name: 'A', qty: 1 }] }, 'L')") === 'A 1.000 to 2.000 kg per L', '(3) a copy with no change, and a product sold per L');
    ok(/No line differs from the Default yet\./.test(JS), '(3) the copy with no change says so in words');
    ok(/Recipe stuck \$\{wdays\(ls\.at\)\} working days: \$\{v\.brand\} for \$\{v\.customer\}\$\{v\.path === 'other' && v\.rname \? ', ' \+ v\.rname : ''\}/.test(JS), '(3) the COO\'s stuck line names the other recipe too');
    ok(JS.includes("kind: v.state === 'draft' ? 'do' : 'approve'"), '(3) still a job to do, and stuck after 2 working days as any draft (Tahir: "Stuck after 2 days")');
    // (3b) review of D-232: the server's path decides, not the name; a sent-back draft and a Default draft keep their text
    E("ST.recipes[1].path = 'default'"); J = E('jobs0()'); let j2 = J.find(j => /Pulsate/.test(j.t));
    ok(j2 && !/This is another recipe/.test(j2.d) && !/Increased Citric Acid/.test(j2.t) && /New version/.test(j2.d), '(3b) a draft on the Default path keeps its own text: ' + (j2 && j2.t + ' :: ' + j2.d));
    E("ST.recipes[1].path = 'other'; ST.recipes[1].sentBack = { by: 'himayat', reason: 'Too much acid', advice: 'Check pH' }"); J = E('jobs0()'); j2 = J.find(j => /Pulsate/.test(j.t));
    ok(j2 && /^Revise recipe/.test(j2.t) && /Sent back by/.test(j2.d) && !/This is another recipe/.test(j2.d), '(3b) a sent-back draft keeps the sent-back text');
    E("ST.recipes[1].sentBack = null");
    ok(E("recDiff({ lines: [{ gradeId: 1, name: 'A', qty: 1 }, { gradeId: 1, name: 'A', qty: 1 }] }, { lines: [{ gradeId: 1, name: 'A', qty: 2 }] })") === '-' && E("recDiff({ lines: [{ gradeId: 9, qty: 1 }] }, { lines: [] })") === 'adds material 9', '(3b) the same material on 2 lines is added up; a line with no name is still named');
    // (2b) the CFO, and a person who does not receive the declared grades
    E(state('qc')); E("ST.me = { ...ST.me, role: 'cfo', label: 'CFO', actions: ['material.save', 'rate.save', 'see.products', 'see.materials', 'see.cost', 'nutrient.edit'] }"); J = E('jobs0()'); ok(!J.some(j => /declared grade|dated certificate/.test(j.t)), '(2b) the CFO does not get the QC Head\'s jobs');
    E(state('qc')); E("delete ST.declared"); J = E('jobs0()'); ok(!J.some(j => /declared grade/.test(j.t)), '(2b) no declared grades in the state: no false job');
    // (4) What changed at login: only critical lines; every line in the Guide
    E(state('qc')); w.localStorage.setItem('c2m_changelog_seen_himayat', '2026-12-03n'); E("_wnShown = false; _rpShown = false; PV = null; checkWhatsNew()");
    let box = w.document.getElementById('wnbox'); const bt = box ? box.textContent : '';
    ok(box && /no declared grade/.test(bt) && /no dated certificate/.test(bt) && !/A draft of another recipe/.test(bt) && !/At login C2M now shows only/.test(bt) && !/group and a place/.test(bt), '(4) the QC Head sees only his 2 critical lines at login');
    ok(/Only what you must know shows here: a new job, a changed step, or something C2M now refuses\. Every other update is in the Guide, What changed\./.test(bt), '(4) the box says what shows and where the rest are');
    if (box) E('wnDismiss()');
    E(state('production')); w.localStorage.setItem('c2m_changelog_seen_majid', '2026-12-03n'); E("_wnShown = false; _rpShown = false; checkWhatsNew()");
    ok(!w.document.getElementById('wnbox') && w.localStorage.getItem('c2m_changelog_seen_majid') === E('CLX()[CLX().length - 1].ver'), '(4) with no critical line for his job, no box at login: the updates are marked seen and kept in the Guide');
    ok(E("wnMine().some(c => c.ver === '2026-12-07b')") && E("wnLines(CHANGELOG.find(c => c.ver === '2026-12-07b')).some(it => /A draft of another recipe/.test(it.t))"), '(4) the Guide keeps every line for his job');
    const crit = E("CHANGELOG.flatMap(c => c.items).filter(it => it.critical).length"); ok(crit === 3, '(4) 3 lines are critical so far (the group job; the QC Head\'s 2 jobs): ' + crit);
    E(state('qc')); E("ST.me = { role: 'coo', admin: true, label: 'COO', user: 'tahir', name: 'Tahir Abbas', actions: [], nav: ['approvals'], more: [] }"); w.localStorage.setItem('c2m_changelog_seen_tahir', '2026-12-03n'); E("_wnShown = false; _rpShown = false; checkWhatsNew()");
    box = w.document.getElementById('wnbox'); const bt2 = box ? box.textContent : '';
    ok(box && /group and a place/.test(bt2) && !/no declared grade|no dated certificate/.test(bt2), '(4) the COO sees the group job, which reaches him, and not the QC Head\'s jobs: ' + bt2.slice(0, 160));
    if (box) E('wnDismiss()');
  } catch (e) { fail++; console.log('FAIL threw: ' + (e && e.stack || e)); }
  console.log(`page-232: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 400);

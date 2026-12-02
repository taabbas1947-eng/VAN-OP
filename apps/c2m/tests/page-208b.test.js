// D-208, second table (2 Dec 2026): packs not costed. The Approvals line is red; See the packs marks each pack red and says in words
// what is missing and where to fix it, naming the materials with no rate; Open the pack opens the product on Cost by pack with that
// pack marked red, in view; a role that sees no cost sees no red.
// Run: node apps/c2m/tests/page-208b.test.js
const fs = require('fs'); const { JSDOM, html: PAGE, fixture: FIXTURE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const dom = new JSDOM(fs.readFileSync(PAGE, 'utf8'), { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); w.scrollTo = () => {}; } });
const w = dom.window; const E = s => w.eval(s);
const frag = h => { const d = w.document.createElement('div'); d.innerHTML = h; return d; };
setTimeout(async () => {
  try {
    w.eval(fs.readFileSync(FIXTURE, 'utf8'));
    E(`ST = window.__STF; _pi = null; ST.today = '2026-12-02'; ST.reviews = []; ST.proposals = []; ST.pending = [];
      window.__CFO = { role: 'cfo', admin: false, label: 'CFO', user: 'yawar', name: 'Yawar', actions: ['see.cost', 'see.margin', 'see.products', 'see.price', 'price.propose', 'rate.save', 'packing.manage'], nav: ['approvals', 'clients', 'margin', 'costs', 'products'], more: ['setup', 'guide'] };
      ST.products.forEach(p => (p.packs || []).forEach(k => { if (!k.cost) { k.cost = { total: 50, materials: 40, packing: 3, conversion: 5, freight: 2 }; } k.costGaps = null; }));
      ST.recipes = (ST.recipes || []).concat([{ id: 7001, clientProductId: 910, version: 1, state: 'approved', brand: 'Test Gold', customer: 'BKK', lines: [{ gradeId: 801, name: 'Urea', grade: '46%' }, { gradeId: 802, name: 'MAP', grade: 'Tech' }] }]);
      ST.rates = (ST.rates || []).concat([{ gradeId: 801, name: 'Urea', grade: '46%', rate: null }, { gradeId: 802, name: 'MAP', grade: 'Tech', rate: 100 }]);
      ST.products.push({ id: 910, brand: 'Test Gold', customer: 'BKK', customerId: 1, grp: 'White label', channel: 'White label', soldPer: 'kg', target: 25, recipeState: 'approved', approvedVersionId: 7001, active: true,
        packs: [{ id: 6001, size: 25, cost: null, costGaps: ['a material has no rate', 'no packing bill'] }, { id: 6002, size: 50, cost: { total: 60, materials: 50, packing: 3, conversion: 5, freight: 2 }, costGaps: null, approvedCost: 60 }] });
      ST.me = __CFO; _pi = null; 0`);
    // 1. The Approvals line
    const J = E("JSON.stringify(jobs().filter(j => /^Not costed/.test(j.t)).map(j => ({ kind: j.kind, btn: j.btn, n: j.t })))"); ok(/"kind":"red"/.test(J) && /See the packs/.test(J) && /1 pack/.test(J), 'the Not costed line is red, See the packs: ' + J);
    // 2. The panel
    let h = frag(E('notCostedList()'));
    const r = h.querySelector('tr[data-fixrow="6001"]'); ok(r && r.classList.contains('fix-red'), 'the pack is red');
    const why = r ? [...r.querySelectorAll('.fixwhy')].map(x => x.textContent) : []; ok(why.length === 2, 'each missing piece on its own line: ' + why.join(' | '));
    ok(/No rate for Urea · 46%: the CFO adds it in Costs, Materials/.test(why[0] || '') && !/MAP/.test(why[0] || ''), 'the material with no rate is named, not the one with a rate: ' + why[0]);
    ok(/No packing bill: pick one \(Cost by pack tab/.test(why[1] || ''), 'the packing bill gap says where: ' + why[1]);
    const b = r && r.querySelector('[data-openprod="910"][data-fixpack="6001"]'); ok(b && /Open the pack/.test(b.textContent), 'Open the pack carries the pack');
    ok(!h.querySelector('tr[data-fixrow="6002"]'), 'a costed pack is not listed');
    // 3. The product page
    E("openProd = 910; ptab = 'cost'; 0"); h = frag(E('vProduct(ST.products.find(p => p.id === 910))'));
    const pr = h.querySelector('#pkt tr[data-fixrow="6001"]'); ok(pr && pr.classList.contains('fix-red') && /No rate for Urea/.test(pr.textContent), 'on Cost by pack the pack is red with the same words');
    ok(h.querySelector('#pkt tr[data-fixrow="6002"]') && !h.querySelector('#pkt tr[data-fixrow="6002"]').classList.contains('fix-red'), 'the costed pack stays plain');
    ok(h.querySelector('#pkt[data-fixt="pkt"]') && /1 pack needs a fix/.test((h.querySelector('[data-fixbar="pkt"]') || {}).textContent || ''), 'a bar counts the packs not costed');
    // 4. Open the pack lands on it
    E("openProd = null; 0"); const host = w.document.createElement('div'); host.innerHTML = E('notCostedList()'); w.document.body.appendChild(host);
    host.querySelector('[data-fixpack="6001"]').click(); await new Promise(res => setTimeout(res, 30));
    const live = w.document.querySelector('#pkt tr[data-fixrow="6001"]'); ok(E('openProd') === 910 && E('ptab') === 'cost' && live && live.classList.contains('fixflash'), 'Open the pack: the product on Cost by pack, the pack flashed: ' + E('openProd') + ' ' + E('ptab') + ' ' + !!live);
    host.remove();
    // 5. A role that sees no cost sees no red
    E("ST.me = { ...__CFO, actions: ['see.products'] }; 0"); h = frag(E('vProduct(ST.products.find(p => p.id === 910))')); ok(!h.querySelector('.fix-red') && !h.querySelector('[data-fixbar]'), 'no cost, no red'); E('ST.me = __CFO; 0');
    // 6. Guide, What's changed, documentation
    ok(/the materials with no rate are named/.test(E('JSON.stringify(GUIDE_JOBS())')) && /Open the pack/.test(E('JSON.stringify(GUIDE_JOBS())')), 'Guide: Fix packs that are not costed');
    ok(E("(CHANGELOG.find(c => c.ver === '2026-12-02d') || { items: [] }).items.length") === 2 && E("CHANGELOG.findIndex(c => c.ver === '2026-12-02d')") === E("CHANGELOG.findIndex(c => c.ver === '2026-12-02e')") - 1, "What's changed: 2026-12-02d, before 02e");
    const path = require('path'); ok(/D-208b/.test(fs.readFileSync(path.join(__dirname, '..', 'docs', '06-decisions.md'), 'utf8')), 'docs 06 records D-208b');
  } catch (e) { fail++; console.log('FAIL crashed: ' + (e && e.stack || e)); }
  console.log(`page-208b: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 50);

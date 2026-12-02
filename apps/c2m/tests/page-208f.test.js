// D-208f (2 Dec 2026): O2S names to settle. In Setup, Products and variants a name with sales or open orders waiting is red, one with
// nothing waiting amber, red first, its Product box outlined until picked; a bar counts them; the Approvals line is red and opens the
// table at them.
// Run: node apps/c2m/tests/page-208f.test.js
const fs = require('fs'); const { JSDOM, html: PAGE, fixture: FIXTURE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const dom = new JSDOM(fs.readFileSync(PAGE, 'utf8'), { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); w.scrollTo = () => {}; } });
const w = dom.window; const E = s => w.eval(s);
const frag = h => { const d = w.document.createElement('div'); d.innerHTML = h; return d; };
setTimeout(async () => {
  try {
    w.eval(fs.readFileSync(FIXTURE, 'utf8'));
    E(`ST = window.__STF; _pi = null; ST.today = '2026-12-02'; ST.reviews = []; ST.proposals = []; ST.pending = []; ST.listItems = []; ST.vanOff = [];
      ST.products.push({ id: 940, brand: 'Vital Urea', customer: 'VAN brand (all channels)', customerId: 99, grp: 'VAN brand', channel: 'VAN brand', soldPer: 'kg', target: 25, recipeState: 'approved', active: true, packs: [{ id: 6401, size: 25, cost: { total: 40, materials: 30, packing: 3, conversion: 5, freight: 2 } }] });
      ST.unmatched = [{ grp: 'VAN brand', brand: 'Quiet Urea', pack: 25, kg: 0, rs: 0 }, { grp: 'VAN brand', brand: 'Vital Urea Gold', pack: 25, kg: 1000, rs: 500000 }];
      ST.open = (ST.open || []).filter(o => o.grp !== 'VAN brand').concat([{ grp: 'VAN brand', brand: 'Zinc Plus', pack: 25, kg: 50, packId: null, po: 'X1' }]);
      window.__CFO = { role: 'cfo', admin: false, label: 'CFO', user: 'yawar', name: 'Yawar', actions: ['see.cost', 'see.margin', 'see.price', 'see.products', 'lists.link', 'lists.carry'], nav: ['approvals', 'clients', 'margin', 'costs', 'products'], more: ['setup', 'guide'] };
      ST.listMaster = { carried: { at: '2026-11-01', by: 'yawar' } }; ST.me = __CFO; pn.o2s = {}; RSEQ++; 0`);
    const row = (h, key) => h.querySelector(`table[data-fixt="pnset"] tr[data-fixrow="${key}"]`);
    // 1. The table
    let h = frag(E('vNames()'));
    const keys = [...h.querySelectorAll('table[data-fixt="pnset"] tr[data-fixrow]')].map(r => r.dataset.fixrow); ok(keys.length === 3 && keys[2] === 'quiet urea#25', 'red first, amber last: ' + keys.join(' | '));
    const g = row(h, 'vital urea gold#25'); ok(g && g.classList.contains('fix-red') && /of sales with no cost: pick the product, then Keep as O2S spelling/.test(g.textContent), 'sales waiting: red, saying why: ' + (g && g.textContent.slice(0, 200)));
    const z = row(h, 'zinc plus#25'); ok(z && z.classList.contains('fix-red') && /Open orders will ship with no cost/.test(z.textContent), 'open orders waiting: red');
    const q = row(h, 'quiet urea#25'); ok(q && q.classList.contains('fix-amber') && /No truck yet/.test(q.textContent), 'nothing waiting: amber');
    ok(z.querySelector('select.need'), 'a Product box with no pick is outlined');
    ok(/2 names need a fix, 1 name to check/.test((h.querySelector('[data-fixbar="pnset"]') || {}).textContent || ''), 'a bar counts them');
    // 2. Approvals
    const J = E("JSON.stringify(jobs().filter(j => /^Names to settle/.test(j.t)).map(j => ({ kind: j.kind, btn: j.btn, t: j.t })))"); ok(/"kind":"red"/.test(J) && /Show the names/.test(J) && /2 O2S names/.test(J), 'the line is red, Show the names, counts only names something waits on: ' + J);
    E("scr = 'approvals'; jobs().find(j => /^Names to settle/.test(j.t)).go(); 0"); ok(E('scr') === 'setup' && E('nsu') === 'names' && E('FIXONLY.pnset') === true, 'it opens Setup, Products and variants, only the names: ' + E('scr') + ' ' + E('nsu'));
    E('render(); 0'); const live = w.document.querySelector('table[data-fixt="pnset"]');
    ok(live && live.querySelector('tr.fixflash') && live.querySelector('tr.fixflash').dataset.fixrow === 'vital urea gold#25', 'the first red name flashes');
    E('FIXONLY.pnset = false; 0');
    // 3. Guide, What's changed, docs
    ok(/Settle an O2S name/.test(E('JSON.stringify(GUIDE_JOBS())')), 'Guide');
    ok(E("(CHANGELOG.find(c => c.ver === '2026-12-02h') || { items: [] }).items.length") === 2 && E("CHANGELOG.findIndex(c => c.ver === '2026-12-02h')") === E("CHANGELOG.findIndex(c => c.ver === '2026-12-02i')") - 1, "What's changed: 2026-12-02h, before 02i");
    const path = require('path'); ok(/D-208f/.test(fs.readFileSync(path.join(__dirname, '..', 'docs', '06-decisions.md'), 'utf8')), 'docs 06 records D-208f');
  } catch (e) { fail++; console.log('FAIL crashed: ' + (e && e.stack || e)); }
  console.log(`page-208f: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 50);

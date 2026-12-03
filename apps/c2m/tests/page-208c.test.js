// D-208c (2 Dec 2026): packs costed with no price. In a client's price table a pack with no price is red, saying why, its New price box
// outlined "needed"; below cost red; not costed amber; a bar counts them. Approvals: packs of 1 client open that table at them; packs of
// several clients keep the list, each row red with a link to its client's table.
// Run: node apps/c2m/tests/page-208c.test.js
const fs = require('fs'); const { JSDOM, html: PAGE, fixture: FIXTURE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const dom = new JSDOM(fs.readFileSync(PAGE, 'utf8'), { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); w.scrollTo = () => {}; } });
const w = dom.window; const E = s => w.eval(s);
const frag = h => { const d = w.document.createElement('div'); d.innerHTML = h; return d; };
setTimeout(async () => {
  try {
    w.eval(fs.readFileSync(FIXTURE, 'utf8'));
    E(`ST = window.__STF; _pi = null; ST.today = '2026-12-02'; ST.reviews = []; ST.proposals = []; ST.pending = [];
      window.__CFO = { role: 'cfo', admin: false, label: 'CFO', user: 'yawar', name: 'Yawar', actions: ['see.cost', 'see.margin', 'see.products', 'see.price', 'price.propose'], nav: ['approvals', 'clients', 'margin', 'costs', 'products'], more: ['setup', 'guide'] };
      ST.products.forEach(p => (p.packs || []).forEach(k => { if (!k.cost) k.cost = { total: 50, materials: 40, packing: 3, conversion: 5, freight: 2 }; if (!(k.price > 0)) k.price = Math.round(k.cost.total * 2); k.waitingProposal = null; k.nextPrice = null; }));
      const C = t => ({ total: t, materials: t - 10, packing: 3, conversion: 5, freight: 2 });
      ST.products.push({ id: 920, brand: 'Zeta Grow', customer: 'Maxim Agri', customerId: 6, grp: 'White label', channel: 'White label', soldPer: 'kg', target: 25, recipeState: 'approved', active: true,
        packs: [{ id: 6101, size: 25, cost: C(100), price: null }, { id: 6102, size: 10, cost: C(100), price: 90 }, { id: 6103, size: 5, cost: null, costGaps: ['no packing bill'], price: null }, { id: 6104, size: 1, cost: C(100), price: 200 }, { id: 6105, size: 50, cost: C(100), price: null }] });
      ST.me = __CFO; _pi = null; ncp.np = {}; ncp.nt = {}; ncp.ntOpen = {}; ncp.tab = 'wl'; ncp.cl = 'Maxim Agri'; scr = 'clients'; cl = { kind: 'wl', brand: null, last: 'wl', page: 'Maxim Agri', ctab: 'prices' }; 0`);
    const row = (h, id) => h.querySelector(`table[data-fixt="wlc"] tr[data-fixrow="${id}"]`);
    // 1. The client price table
    let h = frag(E('vPrices2()'));
    ok(h.querySelector('table[data-fixt="wlc"]'), 'the client price table is a fix table');
    const r1 = row(h, 6101); ok(r1 && r1.classList.contains('fix-red') && /No price: type one in New price, then send it to the COO/.test(r1.textContent), 'a pack with no price is red, saying why');
    const i1 = h.querySelector('#ncp-6101'); ok(i1 && i1.classList.contains('need') && i1.getAttribute('placeholder') === 'needed', 'its New price box is outlined, "needed"');
    const r2 = row(h, 6102); ok(r2 && r2.classList.contains('fix-red') && /Price below cost: type a new price/.test(r2.textContent) && h.querySelector('#ncp-6102').classList.contains('need') && h.querySelector('#ncp-6102').getAttribute('placeholder') === 'Rs', 'below cost is red; its box outlined to correct, not "needed" (it has a price): ' + (r2 && r2.className + ' ' + r2.textContent.slice(0, 160)));
    const r3 = row(h, 6103); ok(r3 && r3.classList.contains('fix-amber') && /Not costed yet/.test(r3.textContent), 'not costed is amber');
    ok(row(h, 6104) && !/fix-/.test(row(h, 6104).className), 'a pack on target stays unmarked');
    { const ids = [...h.querySelectorAll('table[data-fixt="wlc"] tbody tr')].map(x => x.dataset.fixrow); const red = ids.filter(i => ['6101', '6102', '6105'].includes(i)); ok(ids.slice(0, 3).every(i => red.includes(i)) && ids[3] === '6103', 'the rows to fix come first, red then amber: ' + ids.slice(0, 5).join(',')); }
    const bar = h.querySelector('[data-fixbar="wlc"]'); ok(bar && /3 packs need a fix, 1 pack to check/.test(bar.textContent) && /2 with no price, 1 below cost, 1 not costed yet/.test(bar.textContent), 'the bar counts them: ' + (bar && bar.textContent));
    E("ncp.np[6101] = '150'; 0"); h = frag(E('vPrices2()')); ok(!h.querySelector('#ncp-6101').classList.contains('need'), 'typing a price takes the "needed" off'); E('ncp.np = {}; 0');
    E("ST.me = { ...__CFO, actions: ['see.cost', 'see.price', 'see.margin'] }; 0"); h = frag(E('vPrices2()')); ok(/No price yet: the CFO proposes one/.test(row(h, 6101).textContent), 'the COO reads who sets it'); E('ST.me = __CFO; 0');
    // 2. Approvals, 1 client: opens its table at the packs
    const J = E("JSON.stringify(jobs().filter(j => /costed with no price/.test(j.t)).map(j => ({ kind: j.kind, btn: j.btn, t: j.t })))"); ok(/"kind":"red"/.test(J) && /Show the packs/.test(J), 'the line is red, Show the packs: ' + J);
    E("scr = 'approvals'; ncp.cl = 'BKK'; jobs().find(j => /costed with no price/.test(j.t)).go(); 0");
    ok(E('ncp.cl') === 'Maxim Agri' && E('ncp.tab') === 'wl' && E('FIXONLY.wlc') === true && E('fixGoto && fixGoto.rowId') === '6101', 'it goes to the client, only the packs to fix');
    E('renderPage()'); ok(E('scr') === 'clients' && E('cl.page') === 'Maxim Agri' && E('cl.ctab') === 'prices', 'D-218: it opens the client page, Packs and prices');
    E('render(); 0'); const live = w.document.querySelector('table[data-fixt="wlc"]');
    ok(live && live.querySelector('tr[data-fixrow="6104"]').classList.contains('fixhide') && !live.querySelector('tr[data-fixrow="6101"]').classList.contains('fixhide'), 'only the packs to fix show');
    ok(live.querySelector('tr[data-fixrow="6101"]').classList.contains('fixflash') && w.document.activeElement && w.document.activeElement.id === 'ncp-6101', 'the first pack flashes, its New price box ready: ' + (w.document.activeElement && w.document.activeElement.id));
    E('FIXONLY.wlc = false; 0');
    // 3. Several clients: the list, each row red with a link
    h = frag(E("toChangeTable([{ id: 6101, cust: 'Maxim Agri', prod: 'Zeta Grow 25 kg', price: null, c: 100, tp: 133, gp: null, target: 25, floor: 90, fwd: 0, why: ['no price'], k: packIdx().get(6101) }])"));
    const pr = h.querySelector('table[data-fixt="tochg"] tr[data-fixrow="6101"]'); ok(pr && pr.classList.contains('fix-red') && /No price: set one here/.test(pr.textContent), 'the list marks it red, saying why');
    ok(pr && pr.querySelector('[data-np-cl="Maxim Agri"][data-np-pk="6101"]'), "with a link to the client's table");
    // 4. Guide, What's changed, docs
    ok(/Price packs costed with no price/.test(E('JSON.stringify(GUIDE_JOBS())')), 'Guide job');
    ok(E("(CHANGELOG.find(c => c.ver === '2026-12-02e') || { items: [] }).items.length") === 2 && E("CHANGELOG.findIndex(c => c.ver === '2026-12-02e')") === E("CHANGELOG.findIndex(c => c.ver === '2026-12-02f')") - 1, "What's changed: 2026-12-02e, before 02f");
    const path = require('path'); ok(/D-208c/.test(fs.readFileSync(path.join(__dirname, '..', 'docs', '06-decisions.md'), 'utf8')), 'docs 06 records D-208c');
  } catch (e) { fail++; console.log('FAIL crashed: ' + (e && e.stack || e)); }
  console.log(`page-208c: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 50);

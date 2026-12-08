// D-208 (2 Dec 2026): what needs fixing is marked where it is. In the master price table each pack that needs a fix is red (must
// fix) or amber (to check), with its reason under its name and the cell to fill outlined; a bar above counts them, goes to the first
// and shows only those; the Approvals job "… no printed MRP" opens the table at that pack, its Printed MRP cell ready to type in.
// Run: node apps/c2m/tests/page-208.test.js
const fs = require('fs'); const { JSDOM, html: PAGE, fixture: FIXTURE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const dom = new JSDOM(fs.readFileSync(PAGE, 'utf8'), { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); w.scrollTo = () => {}; } });
const w = dom.window; const E = s => w.eval(s);
const frag = h => { const d = w.document.createElement('div'); d.innerHTML = h; return d; };
setTimeout(async () => {
  try {
    w.eval(fs.readFileSync(FIXTURE, 'utf8'));
    E(`ST = window.__STF; _pi = null; ST.today = '2026-12-02'; ST.m019 = true; ST.m020 = true; ST.reviews = []; ST.proposals = []; ST.pending = [];
      window.__CFO = { role: 'cfo', admin: false, label: 'CFO', user: 'yawar', name: 'Yawar', actions: ['see.cost', 'see.margin', 'see.products', 'see.price', 'price.propose', 'list.revise', 'lists.remove', 'pricedoc.all'], nav: ['approvals', 'clients', 'margin', 'costs'], more: ['setup', 'guide'] };
      const pk = (id, size) => ({ id, size, cost: { total: 40, materials: 30, packing: 3, conversion: 5, freight: 2 }, approvedCost: 40 });
      ST.products.push({ id: 900, brand: 'Vital Urea', customer: 'VAN brand (all channels)', customerId: 99, grp: 'VAN brand', channel: 'VAN brand', soldPer: 'kg', target: 25, recipeState: 'approved', packs: [pk(5001, 25), pk(5002, 1), pk(5003, 2), pk(5004, 3), pk(5005, 50)] });
      ST.listItems = [
        { id: 1, list: 'dist', data: { p: 'Vital Urea', pack: '25 kg', packId: 5001, now: 1250 } }, { id: 2, list: 'dealer', data: { p: 'Vital Urea', pack: '25 kg', packId: 5001, nsv: 1300 } }, { id: 3, list: 'farmer', data: { p: 'Vital Urea 25 kg', packId: 5001, pb: 1400, sn: 1450, snc: 1490, pmrp: 1500 } },
        { id: 4, list: 'dist', data: { p: 'Vital Urea', pack: '1 kg', packId: 5002, now: 715 } },
        { id: 5, list: 'farmer', data: { p: 'Vital Urea 2 kg', packId: 5003, pb: 900, sn: 950, snc: 1000, pmrp: 950 } },
        { id: 6, list: 'farmer', data: { p: 'Vital Urea 3 kg', packId: 5004, pb: 900, sn: 880, snc: 950, pmrp: 1000 } }];
      ST.mrpMissing = [{ packId: 5002, name: 'Vital Urea 1 kg' }]; ST.mrpIssues = [{ packId: 5003, name: 'Vital Urea 2 kg', list: 'farmer', field: 'snc', word: 'Farmer, Sindh credit', price: 1000, mrp: 950 }];
      ST.listRevisions = []; ST.docsState = { docs: [], lists: {} }; ST.me = __CFO; ncp.mx = {}; ncp.tab = 'van'; _pi = null; 0`);
    const row = (h, id) => h.querySelector(`tr[data-fixrow="${id}"]`);
    // 1. Each row marked where it is
    let h = frag(E("ncpVan('')"));
    ok(h.querySelector('table[data-fixt="vgrid"]'), 'the grid is a fix table');
    const r2 = row(h, 5002); ok(r2 && r2.classList.contains('fix-red') && /No printed MRP: type its farmer prices; the MRP is worked out from them/.test(r2.textContent), 'a pack on list 1 with no printed MRP is red, saying why: ' + (r2 && r2.textContent.slice(0, 120)));
    const m2 = h.querySelector('[data-ncp-mx="5002|farmer|snc"]'); ok(m2 && m2.classList.contains('need') && m2.getAttribute('placeholder') === 'needed' && !!h.querySelector('[data-ncp-mx="5002|farmer|pmrp"]'), 'D-237: its Sindh credit cell is outlined, "needed" (the MRP is worked out from it); a pack not yet on the farmer lists keeps its MRP box for its first MRP');
    const r3 = row(h, 5003); ok(r3 && r3.classList.contains('fix-red') && /A price above the printed MRP: lower it, or raise the MRP on Printed MRP first/.test(r3.textContent), 'a price above the MRP: red, saying why');
    ok(h.querySelector('[data-ncp-mx="5003|farmer|snc"]').classList.contains('need') && !h.querySelector('[data-ncp-mx="5003|farmer|pb"]').classList.contains('need'), 'only the price above the MRP is outlined');
    const r4 = row(h, 5004); ok(r4 && r4.classList.contains('fix-amber') && /Check: list 4 not above list 3/.test(r4.textContent), 'a check is amber: ' + (r4 && r4.textContent.slice(0, 120)));
    ok(row(h, 5001) && !row(h, 5001).className, 'a pack with nothing wrong stays plain');
    ok(/on no list yet/.test(row(h, 5005).textContent) && !row(h, 5005).className, 'a pack on no list says so, unmarked');
    ok(!h.querySelector('.vgrid .btn[data-off-open]') && h.querySelector('.mxoff[data-off-open]'), 'Take off a list is a small link, not a big button');
    // 2. The bar
    const bar = h.querySelector('.fixbar'); ok(bar && /2 packs need a fix, 1 pack to check/.test(bar.textContent) && /1 with no printed MRP, 1 above the MRP/.test(bar.textContent), 'the bar counts them: ' + (bar && bar.textContent));
    ok(bar.querySelector('[data-fixgo="vgrid"]') && bar.querySelector('[data-fixonly="vgrid"]'), 'with Go to the first and Show only these');
    // 3. It clears as the CFO types
    E(`ncp.mx = { '5002|farmer|pmrp': '800' }; 0`); h = frag(E("ncpVan('')")); ok(!row(h, 5002).className, 'typing the MRP takes the red off at once');
    E(`ncp.mx = { '5001|farmer|pb': '1600' }; 0`); h = frag(E("ncpVan('')")); ok(row(h, 5001).classList.contains('fix-red') && h.querySelector('[data-ncp-mx="5001|farmer|pb"]').classList.contains('need'), 'typing a price above the MRP turns the row red as you type');
    E(`ncp.mx = {}; ST.mrpIssues.push({ packId: 5001, name: 'Vital Urea 25 kg', list: 'dist', field: 'fed', word: 'x', price: 1, mrp: 1 }); 0`); h = frag(E("ncpVan('')"));
    ok(row(h, 5001).classList.contains('fix-red'), 'a pack the server names on Approvals is red in the grid too'); E('ST.mrpIssues.pop(); 0');
    // 4. From Approvals to the row
    const J = E("JSON.stringify(jobs().filter(j => /no printed MRP/.test(j.t)).map(j => ({ kind: j.kind, btn: j.btn })))"); ok(J === JSON.stringify([{ kind: 'red', btn: 'Show the packs' }]), 'the Approvals job is red, Show the packs: ' + J);
    E("jobs().find(j => /no printed MRP/.test(j.t)).go(); 0"); ok(E('FIXONLY.vgrid') === true && E('fixGoto.rowId') === '5002' && E('ncp.tab') === 'van', 'it opens the grid at that pack, only the rows to fix');
    const host = w.document.createElement('main'); w.document.body.appendChild(host); host.innerHTML = E("ncpVan('')"); E('fixApply(); 0');
    ok(host.querySelector('tr[data-fixrow="5001"]').classList.contains('fixhide') && !row(host, 5002).classList.contains('fixhide') && !row(host, 5004).classList.contains('fixhide'), 'only the red and amber rows show');
    ok(row(host, 5002).classList.contains('fixflash') && w.document.activeElement === host.querySelector('[data-ncp-mx="5002|farmer|snc"]'), 'the pack flashes and its Sindh credit cell is ready to type in (D-237)');
    ok(E('fixGoto') === null, 'the jump runs once');
    E('FIXONLY.vgrid = false; fixApply(); 0'); ok(!host.querySelector('tr.fixhide'), 'Show every row brings them all back');
    host.remove();
    // 5. Guide and What's changed
    const G = E('JSON.stringify(GUIDE_JOBS())'); ok(/marked red/.test(G) && /Show only these/.test(G), 'Guide: how a fault is marked and found');
    ok(E("(CHANGELOG.find(c => c.ver === '2026-12-02c') || { items: [] }).items.length") === 2 && E("CHANGELOG.findIndex(c => c.ver === '2026-12-02c')") === E("CHANGELOG.findIndex(c => c.ver === '2026-12-02d')") - 1, "What's changed: 2026-12-02c, before 02d");
    const path = require('path'); const doc = f => fs.readFileSync(path.join(__dirname, '..', 'docs', f), 'utf8');
    ok(/D-208/.test(doc('06-decisions.md')) && /3\.85/.test(doc('03-system-logic.md')) && /2026-12-02c/.test(doc('08-release-notes.md')) && /D-208/.test(doc('07-guide.md')) && /page-208/.test(doc('12-tests-issues-assumptions.md')), 'the documentation records D-208');
  } catch (e) { fail++; console.log('FAIL crashed: ' + (e && e.stack || e)); }
  console.log(`page-208: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 50);

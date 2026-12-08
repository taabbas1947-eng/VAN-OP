// D-198 (1 Dec 2026): issued lists behind or ended as jobs; renew a list's dates; the VAN grid judged as the List prices cards;
// the KAM's page; an urgent change you saved yourself; a replaced price; Guide and What's changed.
// Run: node apps/c2m/tests/page-198.test.js
const fs = require('fs'); const path = require('path'); const { JSDOM, html: PAGE, fixture: FIXTURE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const SRC = fs.readFileSync(path.join(__dirname, '..', 'c2m.js'), 'utf8');
const dom = new JSDOM(fs.readFileSync(PAGE, 'utf8'), { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); w.scrollTo = () => {}; } });
const w = dom.window; const E = s => w.eval(s);
const frag = h => { const d = w.document.createElement('div'); d.innerHTML = h; return d; };
setTimeout(async () => {
  try {
    w.eval(fs.readFileSync(FIXTURE, 'utf8'));
    E(`ST = window.__STF; window.__ME0 = ST.me; _pi = null;
      ST.products.push({ id: 900, brand: 'Vital Urea', customer: 'VAN brand (all channels)', customerId: 99, grp: 'VAN brand', channel: 'VAN brand', soldPer: 'kg', target: 25, recipeState: 'approved', packs: [{ id: 5001, size: 25, cost: { total: 40, materials: 30, packing: 3, conversion: 5, freight: 2 } }] });
      ST.listItems = [{ id: 1, list: 'dist', data: { p: 'Vital Urea', pack: '25 kg', packId: 5001, now: 1250 } }];
      ST.settings = ST.settings.concat([{ k: 'lt_dist', v: '20' }, { k: 'lf_dist', v: '2' }]); _pi = null;`);
    // 1. F1: the grid judges after the list's freight, on the list's target (cost per pack 950, freight 50, price 1,250: 20.0%, on the target of 20)
    let h = frag(E("ncpVan('')"));
    const cellTxt = () => [...h.querySelectorAll('.vgrid td .ag')].map(x => x.textContent.trim()).join(' | ');
    /* D-202 (1 Dec 2026) replaced F1: the master table shows GP on cost only (no list target, no list freight); red only below cost */
    ok(/^GP 24\.0%/.test(cellTxt()), 'D-202: GP on cost only, 24.0% (950 against 1,250): ' + cellTxt());
    ok(!/below/.test(cellTxt()) && !h.querySelector('.vgrid td .ag.green, .vgrid td .ag.amber'), 'D-202: not judged against a target: no colour: ' + cellTxt());
    ok(E("lcRows(LCARD[0], ncpGrid(), 20, 2)[0].gp.toFixed(1)") === '20.0', 'F1: the List prices card gives the same figure');
    E("ST.settings = ST.settings.filter(x => x.k !== 'lf_dist'); _pi = null"); h = frag(E("ncpVan('')"));
    ok(/^GP 24\.0%/.test(cellTxt()), 'D-202: the list freight does not change the GP: ' + cellTxt());
    E("ST.settings = ST.settings.concat([{ k: 'lf_dist', v: '2' }]); ST.listItems[0].data.now = 900; _pi = null"); h = frag(E("ncpVan('')"));
    ok(h.querySelector('.vgrid td .ag.red') && /below/.test(cellTxt()), 'F1: below cost is red: ' + cellTxt());
    E("ST.listItems[0].data.now = 1250; _pi = null");
    ok(!/Product target %/.test(E("ncpVan('')")), 'D-202: no target column');
    // 2. K1: jobs for the CFO
    E(`ST.me = { role: 'cfo', admin: false, label: 'CFO', user: 'yawar', name: 'Yawar', actions: ['see.cost', 'see.margin', 'see.products', 'see.price', 'price.propose', 'pricedoc.all', 'list.revise', 'reapproval.decide'], nav: ['approvals', 'clients', 'margin', 'costs', 'pricelists'], more: ['setup'] };
      ST.docsState = { docs: [{ id: 1, ref: 'VAN/PL/2026/003', audience: 'wl', client: 'BKK', effective: '2026-11-01', till: null, behind: true, ended: false }, { id: 2, ref: 'VAN/PL/2026/004', audience: 'dealer', effective: '2026-10-11', till: '2026-10-20', behind: false, ended: true }, { id: 3, ref: 'VAN/PL/2026/005', audience: 'dist', effective: '2026-10-11', till: '2026-10-20', behind: false, ended: true }],
        lists: { dist: { issued: '2026-10-11', till: '2026-10-20' }, dealer: { issued: '2026-11-01', till: null } } }; ST.listRevisions = []; _pi = null`);
    let J = E('JSON.stringify(jobs0().map(j => j.t + " || " + j.d))');
    ok(/Issue a new PDF: 1 price list has a price changed since issue/.test(J) && /BKK \(VAN\/PL\/2026\/003\)/.test(J), 'K1: Issue a new PDF names the list and its number');
    ok(!/packing printer/.test(J), 'D-210: no MRP sentence while the MRP list is current');
    E(`ST.docsState.docs.push({ id: 9, ref: 'VAN/PL/2026/009', audience: 'mrp', client: null, effective: '2026-11-01', till: null, behind: true, ended: false }); _pi = null`);
    { const J2 = E('JSON.stringify(jobs0().map(j => j.t + " || " + j.d))'); ok(/Issue a new PDF: 2 price lists have a price changed since issue/.test(J2) && /MRP printing list \(packing and printer\) \(VAN\/PL\/2026\/009\)/.test(J2) && /packs are printed with the old MRP/.test(J2), 'D-210: a behind MRP list joins the job and says packs would carry the old MRP: ' + J2.slice(0, 400)); }
    E('ST.docsState.docs.pop(); _pi = null');
    ok(/Renew Distributor and dealer list: ended 20 Oct/.test(J), 'K1: an ended VAN list is a Renew job: ' + J.slice(0, 300));
    ok(/1 price list has ended/.test(J) && /Distributor and dealer, Sindh, ended/.test(J) && !/"Distributor and dealer, ended/.test(J), 'K1: the ended dealer PDF is a job; the distributor one is left to Renew');
    E("ST.listRevisions = [{ id: 7, list_name: 'dist', status: 'proposed', items: [], valid_from: '2026-11-23' }]"); J = E('JSON.stringify(jobs0().map(j => j.t))');
    ok(!/Renew Distributor/.test(J), 'K1: no Renew job while a revision of the list waits');
    E("ST.listRevisions = []; ST.me.admin = true"); J = E('JSON.stringify(jobs0().map(j => j.t))');
    ok(/Issue a new PDF/.test(J) && !/Renew /.test(J), 'D-235: the administrator issues PDFs too (Issue a new PDF on his Approvals); Renew stays the CFO\'s'); E('ST.me.admin = false');
    // 3. Renew: the button under the grid, the form, the wording
    h = frag(E("ncpVan('')"));
    ok(h.querySelector('[data-revstart="dist"][data-revrenew]') && /Distributor and dealer list ended on 20 Oct 2026/.test(h.textContent), 'Renew: the button under the grid, with the date it ended');
    E("rev = { list: 'dist', renew: true, vals: {} }"); h = frag(E('revBox(false)'));
    ok(/Renew the dates: Distributor and dealer list/.test(h.textContent) && !h.querySelector('table') && h.querySelector('#rvr') && h.querySelector('#rvt') && h.querySelector('[data-revsend]'), 'Renew: the form has dates and a reason, no price table');
    ok(/items: rev\.renew \? \[\] : Object\.values\(items\)/.test(SRC) && /\.\.\.\(rev\.renew \? \{ renew: true \} : \{\}\)/.test(SRC), 'Renew: Send posts no item and renew: true');
    E('rev = null');
    ok(E("revRedo({ id: 8, list_name: 'dist', items: [], reason: 'Renew', valid_from: '2026-11-23', valid_till: '2026-12-31', back_reason: 'shorter' }).renew") === true, 'review: a renewal sent back opens again as a renewal');
    E("ST.listRevisions = [{ id: 8, list_name: 'dist', status: 'sent_back', items: [{ id: 1, product: 'Vital Urea', pack: '25 kg', from: { now: 1250 }, to: { now: 1300 } }], valid_from: '2026-11-23', back_reason: 'too high' }]"); h = frag(E("ncpVan('')"));
    ok(!h.querySelector('[data-revstart="dist"][data-revrenew]') && !/Renew Distributor/.test(E('JSON.stringify(jobs0().map(j => j.t))')), 'review: no Renew while a sent-back revision of the list waits (it would drop its prices)');
    E('ST.listRevisions = []');
    ok(E("revN({ items: [] })") === 'new dates only, no price changed' && E("revN({ items: [1, 2] })") === '2 prices', 'Renew: a dates-only revision reads so on Approvals');
    // 4. KAM page
    E(`ST.me = { role: 'viewer', admin: false, label: 'Price list viewer', user: 'ali', name: 'Ali', actions: ['see.granted_lists', 'pricedoc.granted'], nav: ['lists'], more: ['guide'] };
      ST.grants = [{ grant_kind: 'client', grant_value: 'BKK' }]; ST.wlLists = { BKK: { name: 'BKK', rule: 'time', rows: [{ packId: 1001, size: 20, brand: 'Brand 0', spec: '', pack: '20 kg', cur: 100, prev: 100, reason: 'No change', from: '2026-11-01' }] } };
      VPLX = [{ id: 1, ref: 'VAN/PL/2026/003', audience: 'wl', client: 'BKK', effective: '2026-11-01', till: null, behind: true }]; listSel = null;`);
    h = frag(E('vLists()'));
    ok(/Prices have changed since it was issued/.test(h.textContent) && /Ask the CFO for the new list/.test(h.textContent), 'K1: the KAM is told the PDF is older than the page');
    ok(/None: this page shows today's approved prices/.test(h.textContent), 'K3: the page is not a numbered document');
    E('VPLX[0].behind = false'); h = frag(E('vLists()'));
    ok(/The PDF and the page below show the same approved prices/.test(h.textContent), 'K1: when they match, it says so');
    ok(/A blank price: that pack has no approved price on this list yet/.test(SRC), 'K3: a blank price is explained on the page');
    // 5. A6: an urgent change you saved yourself
    E(`ST.me = window.__ME0; ST.pending = [{ id: 1, status: 'waiting', urgent: true, by: 'tahir', label: 'Urea rate', kind: 'rate', now: 100, next: 110, reason: 'supplier', at: '2026-11-20' }]`);
    ok(!/Urgent cost change/.test(E('JSON.stringify(jobs0().map(j => j.t))')), 'A6: not a job for the person who saved it');
    E("ST.pending[0].by = 'yawar'"); ok(/Urgent cost change: Urea rate/.test(E('JSON.stringify(jobs0().map(j => j.t))')), 'A6: still a job when another person saved it');
    ok(/You saved it: another administrator approves it, or it goes in on Monday/.test(SRC), 'A6: the row tells the person who saved it');
    // 6. A7: a replaced price
    h = frag(E("propCard({ id: 9, packId: 1001, price: 12, status: 'replaced', reason: 'Old' })"));
    ok(/Replaced by a newer price for this pack/.test(h.textContent) && !/Sent back/.test(h.textContent), 'A7: a replaced price reads so');
    h = frag(E("propCard({ id: 9, packId: 1001, price: 12, status: 'sent_back', backReason: 'too low' })"));
    ok(/Sent back by the COO: too low/.test(h.textContent), 'A7: a sent-back price still shows the reason');
    // 7. Guide and What's changed
    E('ST.me = window.__ME0');
    E(`ST.me = Object.assign({}, ST.me, { role: 'cfo', admin: false, actions: ST.me.actions.concat(['list.revise']) })`);
    const G = E('JSON.stringify(GUIDE_JOBS())');
    ok(/Renew a VAN brand list with no price change/.test(G), 'Guide: the Renew job');
    ok(/issue a new one after every approved price or list revision/.test(G), 'Guide: Make a price list PDF says to issue a new PDF');
    ok(E("(CHANGELOG.find(c => c.ver === '2026-12-01a') || { items: [] }).items.length") === 6 && E("CHANGELOG.findIndex(c => c.ver === '2026-12-01a')") === E("CHANGELOG.findIndex(c => c.ver === '2026-11-26f')") + 1, "What's changed: 2026-12-01a, 6 items, right after 26f (D-199 came later)");
  } catch (e) { fail++; console.log('FAIL crashed: ' + (e && e.stack || e)); }
  console.log(`page-198: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 50);

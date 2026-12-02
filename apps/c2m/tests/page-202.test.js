// D-202 (1 Dec 2026): the master price table of the 5 VAN lists: GP on cost beside each price, with FED under lists 1 and 2,
// the Sindh checks (never blocking), review before send, 1 send, the COO's 1 approval, 1 No change for every list.
// Run: node apps/c2m/tests/page-202.test.js
const fs = require('fs'); const path = require('path'); const { JSDOM, html: PAGE, fixture: FIXTURE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const SRC = fs.readFileSync(path.join(__dirname, '..', 'c2m.js'), 'utf8');
const dom = new JSDOM(fs.readFileSync(PAGE, 'utf8'), { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); w.scrollTo = () => {}; } });
const w = dom.window; const E = s => w.eval(s);
const frag = h => { const d = w.document.createElement('div'); d.innerHTML = h; return d; };
setTimeout(async () => {
  try {
    w.eval(fs.readFileSync(FIXTURE, 'utf8'));
    E(`ST = window.__STF; window.__ME0 = ST.me; _pi = null; ST.today = '2026-12-01'; ST.m019 = true; ST.m020 = true; ST.reviews = []; ST.proposals = []; ST.pending = [];
      window.__CFO = { role: 'cfo', admin: false, label: 'CFO', user: 'yawar', name: 'Yawar', actions: ['see.cost', 'see.margin', 'see.products', 'see.price', 'price.propose', 'list.revise', 'pricedoc.all'], nav: ['approvals', 'clients', 'margin', 'costs'], more: ['setup', 'guide'] };
      ST.people = [{ username: 'yawar', name: 'Yawar Hussain' }];
      ST.products.push({ id: 900, brand: 'Vital Urea', customer: 'VAN brand (all channels)', customerId: 99, grp: 'VAN brand', channel: 'VAN brand', soldPer: 'kg', target: 25, recipeState: 'approved', packs: [{ id: 5001, size: 25, cost: { total: 40, materials: 30, packing: 3, conversion: 5, freight: 2 } }] });
      ST.listItems = [{ id: 1, list: 'dist', data: { p: 'Vital Urea', pack: '25 kg', packId: 5001, now: 1250 } }, { id: 2, list: 'dealer', data: { p: 'Vital Urea', pack: '25 kg', packId: 5001, nsv: 1200 } }, { id: 3, list: 'farmer', data: { p: 'Vital Urea 25 kg', packId: 5001, pb: 1400, sn: 1450, snc: 1440 } }];
      ST.listRevisions = []; ST.docsState = { docs: [], lists: { dist: { till: '2026-10-20' }, dealer: { till: '2026-10-20' }, farmer: { till: '2026-10-20' } } }; ST.me = __CFO; _pi = null;`);
    // 1. The master table
    let h = frag(E("ncpVan('')"));
    const ths = [...h.querySelectorAll('.vgrid thead th')].map(x => x.textContent.replace(/\s+/g, ' ').trim());
    ok(ths.length === 7 && /1\. Distributor and dealer/.test(ths[2]) && /2\. Distributor and dealer, Sindh/.test(ths[3]) && /3\. Farmer, Punjab/.test(ths[4]) && /4\. Farmer, Sindh/.test(ths[5]) && /5\. Farmer, Sindh credit/.test(ths[6]) && !/target/i.test(ths.join()), 'the 5 lists side by side, no target column: ' + ths.join(' | '));
    const cells = [...h.querySelectorAll('.vgrid tbody tr')[0].querySelectorAll('td')].map(x => x.textContent.replace(/\s+/g, ' ').trim());
    ok(/with FED 1,313/.test(cells[2]) && /GP 24\.0%/.test(cells[2]), 'list 1: the price with FED under it, GP on cost (950 against 1,250): ' + cells[2]);
    ok(/with FED 1,260/.test(cells[3]) && !/with FED/.test(cells[4]), 'list 2 shows with FED too; farmer lists do not (typed with FED)');
    ok(/check: not above list 1/.test(cells[3]) && /check: not above list 4/.test(cells[6]) && !/check/.test(cells[5]), 'checks: Sindh 1,200 not above 1,250; credit 1,440 not above cash 1,450; Sindh farmer above Punjab is fine: ' + cells.slice(3).join(' | '));
    ok(/2 checks need a look/.test(h.textContent) && h.querySelector('[data-panmxrev]'), 'the page head counts the checks; Review and send');
    ok(!/Change Dealer FRP/.test(h.textContent) && h.querySelector('[data-revstart="dealer"][data-revonly="mrp"]') && h.querySelector('[data-revstart="dist"][data-revonly="mrp"]'), 'the Dealer FRP button is gone; the Recommended MRP of lists 1 and 2 can still be changed');
    // 2. Review before send
    E("ncp.mx = { '5001|dealer|nsv': '1300', '5001|farmer|snc': '1500' }"); h = frag(E('mxReviewBody()'));
    const rr = [...h.querySelectorAll('tbody tr')].map(x => x.textContent.replace(/\s+/g, ' ').trim());
    ok(rr.length === 2 && /2\. Distributor and dealer, Sindh/.test(rr[0]) && /1,200/.test(rr[0]) && /1,300/.test(rr[0]) && /with FED 1,365/.test(rr[0]), 'the review lists each change with now, new and with FED: ' + rr.join(' | '));
    ok(/Every check is fine/.test(h.textContent), 'with the new prices every check is fine');
    ok(h.querySelector('#nmxr') && h.querySelector('input[name="nmxm"]') && h.querySelector('[data-ncp-mxsend]') && /2 prices on 2 lists go to the COO as 1 send/.test(h.textContent), 'reason, When and Send in the review; 1 send');
    E("ncp.mx = { '5001|dealer|nsv': '1300.5' }"); ok(/Whole rupees only:.*1300\.5/.test(E('mxReviewBody()')), 'D-203: a decimal is named in the review');
    E("ncp.mx = { '5001|dealer|nsv': '1100' }"); h = frag(E('mxReviewBody()')); ok(/Checks \(you can still send\): 2/.test(h.textContent) && h.querySelector('[data-ncp-mxsend]'), 'a check never stops the send');
    ok(/api\('\/api\/c2m\/lists\/revise-all'/.test(SRC) && /if \(ST\.m020 && !only\)/.test(SRC), 'the send is 1 call for every list after migration 020');
    E('ncp.mx = {}');
    // 3. The COO: 1 approval for the send
    E(`ST.me = Object.assign({}, __ME0, { actions: __ME0.actions.concat(['list.approve']) }); ST.listRevisions = [{ id: 31, bundle_id: 31, list_name: 'dist', status: 'proposed', items: [{ id: 1, from: { now: 1250 }, to: { now: 1300 } }], proposed_by: 'yawar', proposed_at: '2026-12-01 10:00:00', valid_from: '2026-12-01', reason: 'Urea up' },
        { id: 32, bundle_id: 31, list_name: 'farmer', status: 'proposed', items: [{ id: 3, from: { sn: 1450, snc: 1440 }, to: { sn: 1500, snc: 1550 } }], proposed_by: 'yawar', proposed_at: '2026-12-01 10:00:00', valid_from: '2026-12-01', reason: 'Urea up' }]`);
    let J = E("JSON.stringify(jobs0().filter(j => /VAN price lists|list revision/i.test(j.t)).map(j => j.t))");
    ok(/Approve VAN price lists: 3 prices on 2 lists/.test(J) && !/Approve list revision/.test(J), '1 job for the whole send: ' + J);
    h = frag(E('bundleBody(31)')); ok(h.querySelectorAll('tbody tr').length === 3 && h.querySelector('[data-bunok="31"]') && h.querySelector('[data-bunno="31"]') && /In force the day you approve it/.test(h.textContent), 'the send: its 3 prices, Approve all, Send back with a note');
    E("ask = { kind: 'bunno', id: 31 }"); ok(/Note for the CFO/.test(E('bundleBody(31)')), 'Send back asks for the note'); E('ask = null');
    E(`ST.me = __CFO; ST.listRevisions.forEach(r => { r.status = 'sent_back'; r.back_reason = 'Sindh too low'; })`); J = E("JSON.stringify(jobs0().filter(j => /sent back/i.test(j.t)).map(j => j.t + ' || ' + j.d))");
    ok(/VAN price lists sent back \|\| COO: Sindh too low/.test(J) && !/List revision sent back/.test(J), 'the CFO gets 1 line for the send sent back: ' + J);
    // 4. 1 No change for every list
    E('ST.listRevisions = []'); const I = E("JSON.stringify(reviewItems().map(x => [x.kind, x.name, x.month, x.st]))");
    ok(/\["lists","The 5 VAN price lists","2026-12","todo"\]/.test(I) && !/"list"/.test(I), 'the review has 1 row for the 5 lists: ' + I);
    h = frag(E('reviewBody()')); ok(h.querySelector(`[data-revno='["lists","all","2026-12"]']`), 'No change for the 5 lists at once');
    // 5. Guide and What's changed
    const G = E('JSON.stringify(GUIDE_JOBS())'); ok(/Review and send/.test(G) && /master price table/.test(G), 'Guide: the master table and Review and send');
    ok(E("(CHANGELOG.find(c => c.ver === '2026-12-01e') || { items: [] }).items.length") === 3 && E("CHANGELOG.findIndex(c => c.ver === '2026-12-01f')") === E("CHANGELOG.findIndex(c => c.ver === '2026-12-01e')") + 1, "What's changed: 2026-12-01e (3 items), then 01f, whole rupees");
  } catch (e) { fail++; console.log('FAIL crashed: ' + (e && e.stack || e)); }
  console.log(`page-202: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 50);

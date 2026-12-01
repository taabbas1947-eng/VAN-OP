// D-200 (1 Dec 2026): no Monday rule; the When choice of a VAN list package; the monthly price review; white label packages for the COO.
// Run: node apps/c2m/tests/page-200.test.js
const fs = require('fs'); const path = require('path'); const { JSDOM, html: PAGE, fixture: FIXTURE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const SRC = fs.readFileSync(path.join(__dirname, '..', 'c2m.js'), 'utf8');
const dom = new JSDOM(fs.readFileSync(PAGE, 'utf8'), { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); w.scrollTo = () => {}; } });
const w = dom.window; const E = s => w.eval(s);
const frag = h => { const d = w.document.createElement('div'); d.innerHTML = h; return d; };
setTimeout(async () => {
  try {
    w.eval(fs.readFileSync(FIXTURE, 'utf8'));
    E(`ST = window.__STF; window.__ME0 = ST.me; _pi = null; ST.today = '2026-12-01';
      window.__CFO = { role: 'cfo', admin: false, label: 'CFO', user: 'yawar', name: 'Yawar', actions: ['see.cost', 'see.margin', 'see.products', 'see.price', 'price.propose', 'list.revise', 'pricedoc.all'], nav: ['approvals', 'clients', 'margin', 'costs'], more: ['setup', 'guide'] };
      ST.people = [{ username: 'yawar', name: 'Yawar Hussain' }];
      ST.m019 = true; ST.reviews = []; ST.listRevisions = []; ST.proposals = []; ST.pending = []; ST.recipes = [];
      ST.docsState = { docs: [], lists: { dist: { issued: '2026-10-11', till: '2026-10-20' }, dealer: { issued: '2026-12-01', till: '2026-12-31' }, farmer: { issued: '2026-10-11', till: '2026-10-20' } } };
      ST.me = __CFO;`);
    // 1. No Monday rule
    ok(/In force the day the COO approves it/.test(E("cycFields('ncp')")) && !/Monday/.test(E("cycFields('ncp')")) && JSON.stringify(E("JSON.stringify(cycBody('ncp'))")) === JSON.stringify('{}'), 'a client price: no date to pick, in force the day approved');
    let h = frag(E("cycFields('nmx')"));
    ok(h.querySelector('input[name="nmxm"][value="month"]') && h.querySelector('input[name="nmxm"][value="now"]') && /from 1 January 2027/.test(h.textContent) && /to 31 Dec/.test(h.textContent), 'a VAN list package: Monthly review from 1 January, or mid-month to the month end: ' + h.textContent.replace(/\s+/g, ' ').slice(0, 160));
    ok(E("cycCheck('nmx')") === null && !/Prices change on a Monday/.test(SRC), 'no Monday check is left');
    // 2. The monthly review
    let I = E("JSON.stringify(reviewItems().map(x => [x.kind, x.ref, x.month, x.st]))");
    ok(/\["list","dist","2026-12","todo"\]/.test(I) && /\["list","farmer","2026-12","todo"\]/.test(I) && !/\["list","dealer","2026-12"/.test(I), 'a VAN list with no list this month is reviewed for this month first; a covered one is not: ' + I.slice(0, 200));
    ok(!/"client"/.test(I) && /"dealer"/.test(I) === false, 'before the 15th no client is asked for, nor a covered list');
    let J = E("JSON.stringify(jobs0().filter(j => /Monthly price review/.test(j.t)).map(j => [j.t, j.kind]))");
    ok(/Monthly price review for December 2026/.test(J) && /"red"/.test(J), 'the CFO gets the review job at once when a list has no list this month: ' + J);
    ok(/Due now: December 2026 has no price list for Distributor list, Farmer list yet/.test(E('reviewBody()')), 'this month\'s gap reads "Due now", not "due by the 25th"');
    E("ST.today = '2026-12-10'; ST.docsState.lists.dist.till = '2026-12-31'; ST.docsState.lists.farmer.till = '2026-12-31'"); J = E("JSON.stringify(jobs0().filter(j => /Monthly price review/.test(j.t)))");
    ok(J === '[]', 'with every list covered, no job before the 15th');
    E("ST.today = '2026-12-16'"); J = E("JSON.stringify(jobs0().filter(j => /Monthly price review/.test(j.t)).map(j => [j.t, j.due]))");
    ok(/Monthly price review for January 2027/.test(J) && /2026-12-25/.test(J), 'from the 15th: the review for next month, due on the 25th: ' + J);
    ok(/\["client","BKK","2027-01","todo"\]/.test(E("JSON.stringify(reviewItems().map(x => [x.kind, x.ref, x.month, x.st]))")), 'from the 15th each white label client is on the review for next month');
    E(`ST.reviews = [{ kind: 'list', ref: 'dist', month: '2027-01', outcome: 'nochange' }, { kind: 'list', ref: 'dealer', month: '2027-01', outcome: 'package', ref_id: 31 }];
       ST.listRevisions = [{ id: 31, list_name: 'dealer', status: 'proposed', items: [{ id: 1 }], proposed_by: 'yawar', proposed_at: '2026-12-16 10:00:00', valid_from: '2027-01-01' }]`);
    h = frag(E('reviewBody()'));
    ok(/No change: renewed on 1 January 2027/.test(h.textContent) && h.querySelector('.stag.s-ok') && h.querySelector('.stag.s-wait'), 'reviewed lists show green (no change) and amber (package with the COO)');
    ok(h.querySelector(`[data-revno='["list","farmer","2027-01"]']`) && h.querySelector(`[data-revno='["client","BKK","2027-01"]']`) && !h.querySelector(`[data-revno='["list","dist","2027-01"]']`), 'No change only where not reviewed yet');
    /* review of D-200: a package taken back leaves the month open; a sent-back one offers No change again */
    E(`ST.reviews.push({ kind: 'client', ref: 'BKK', month: '2027-01', outcome: 'package', ref_id: 70 }, { kind: 'client', ref: 'LCI', month: '2027-01', outcome: 'package', ref_id: 71 });
       ST.proposals = [{ id: 70, batchId: 70, packId: 1001, price: 125, status: 'withdrawn', by: 'yawar', at: '2026-12-16 10:00:00' }, { id: 71, batchId: 71, packId: 1002, price: 125, status: 'sent_back', backReason: 'too high', by: 'yawar', at: '2026-12-16 10:00:00' }]`);
    I = E("JSON.stringify(reviewItems().filter(x => x.kind === 'client' && ['BKK', 'LCI'].includes(x.ref)).map(x => [x.ref, x.st]))");
    ok(/\["BKK","todo"\]/.test(I) && /\["LCI","back"\]/.test(I), 'taken back: not reviewed yet; sent back: red: ' + I);
    h = frag(E('reviewBody()')); ok(h.querySelector(`[data-revno='["client","LCI","2027-01"]']`) && h.querySelector(`[data-revno='["client","BKK","2027-01"]']`), 'both offer No change again (the value is JSON, so any client name is safe)');
    E('ST.proposals = []');
    E('ST.m019 = false'); ok(/needs migration 019/.test(E('reviewBody()')), 'before migration 019 it says so'); E('ST.m019 = true');
    // 3. White label packages for the COO
    E(`ST.me = __ME0; ST.proposals = [
        { id: 40, batchId: 40, packId: 1001, price: 125, prev: 120, status: 'proposed', by: 'yawar', at: '2026-12-16 10:00:00', reason: 'Raw material cost change' },
        { id: 41, batchId: 40, packId: 1002, price: 126, prev: 121, status: 'proposed', by: 'yawar', at: '2026-12-16 10:00:00', reason: 'Raw material cost change' },
        { id: 42, packId: 1003, price: 130, status: 'proposed', by: 'yawar', at: '2026-12-16 10:00:00' }]; ST.listRevisions = []`);
    J = E("JSON.stringify(jobs0().filter(j => /^Approve price/.test(j.t)).map(j => j.t))");
    ok(/Approve prices: BKK, 2 packs/.test(J) && /Approve price: Brand 0 20 kg/.test(J) && !/Approve price: Brand 0 1 kg/.test(J), 'a package is 1 job; a single price stays its own: ' + J);
    h = frag(E('pkgBody(40)'));
    ok(h.querySelectorAll('tbody tr').length === 2 && h.querySelector('[data-pkgok="40"]') && h.querySelector('[data-pkgno="40"]') && /Raw material cost change/.test(h.textContent), 'the package panel: its 2 packs, Approve all, Send back with a note');
    E("ask = { kind: 'pkgno', id: 40 }"); ok(/Note for the CFO: what to change/.test(E('pkgBody(40)')), 'Send back asks for the note'); E('ask = null');
    ok(/api\('\/api\/c2m\/prices\/package', \{ client: ncp\.cl, items/.test(SRC) && /if \(ST\.m019 && rows\.length\)/.test(SRC), 'the client send goes as 1 package after migration 019');
    // 4. Guide and What's changed
    E(`ST.me = Object.assign({}, __CFO)`); const G = E('JSON.stringify(GUIDE_JOBS())');
    ok(/Do the monthly price review/.test(G) && !/takes effect on a Monday/.test(G), 'Guide: the monthly review; no Monday rule for prices');
    ok(E("(CHANGELOG.find(c => c.ver === '2026-12-01c') || { items: [] }).items.length") === 4 && E("CHANGELOG.findIndex(c => c.ver === '2026-12-01c')") === E("CHANGELOG.findIndex(c => c.ver === '2026-12-01b')") + 1, "What's changed: 2026-12-01c, 4 items, after 01b (D-201 came later)");
    ok(E('CHANGELOG[CHANGELOG.length - 1].ver') === '2026-12-01d' && /Nothing waits for Monday/.test(E('CHANGELOG[CHANGELOG.length - 1].title')), "D-201: What's changed 2026-12-01d, nothing waits for Monday");
    ok(!/Change or drop a cost waiting for Monday|Make a cost change urgent|Approve an urgent cost change/.test(E('JSON.stringify(GUIDE_JOBS())')) && /goes in when it is saved \(D-201/.test(E('JSON.stringify(GUIDE_JOBS())')), 'D-201: the Guide has no Monday cost jobs; a cost change goes in when saved');
    E("ST.weekly = { ready: true, monday: true, noWait: true, next: '2026-12-07' }; ST.pending = []; ST.golive = { on: false, until: '2026-11-30' }"); ok(/It goes in when saved/.test(E("weekNote('rate', false, false)")) && !/Monday/.test(E("weekNote('rate', false, false)")), 'D-201: a cost form says it goes in when saved: ' + E("weekNote('rate', false, false)"));
  } catch (e) { fail++; console.log('FAIL crashed: ' + (e && e.stack || e)); }
  console.log(`page-200: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 50);

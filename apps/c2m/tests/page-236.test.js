// D-236 (Tahir, 7 Dec 2026): Price lists. A list stays in force until a new one is issued; only a price change asks for a new one;
// C2M never issues a list by itself for a name, order, FED or MRP change; History per list (12 months); a white label client without a
// list is not shown as never issued.
// Run: node apps/c2m/tests/page-236.test.js
const fs = require('fs'); const path = require('path'); const { JSDOM, html: PAGE, fixture: FIXTURE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const SRC = fs.readFileSync(path.join(__dirname, '..', 'c2m.js'), 'utf8');
const dom = new JSDOM(fs.readFileSync(process.argv[2] || PAGE, 'utf8'), { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.scrollTo = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); } });
const w = dom.window; const E = s => w.eval(s);
const frag = h => { const d = w.document.createElement('div'); d.innerHTML = h; return d; };
setTimeout(() => {
  try {
    w.eval(fs.readFileSync(FIXTURE, 'utf8'));
    E(`ST = window.__STF; _pi = null; ST.today = '2026-12-07'; ST.grants = []; ST.people = [{ username: 'yawar', name: 'Yawar Hussain' }];
      ST.wlLists = { 'Rudolf Life Sciences': { name: 'Rudolf Life Sciences', rule: 'time', rows: [] }, 'LCI': { name: 'LCI', rule: 'time', rows: [] }, 'UDPL': { name: 'UDPL', rule: 'time', rows: [] } };
      window.__COO = { role: 'coo', admin: true, label: 'COO', user: 'tahir', name: 'Tahir Abbas', actions: ['pricedoc.all', 'see.price', 'price.approve', 'grants.give'], nav: ['approvals', 'pricelists'], more: [] }; ST.me = __COO;
      PLX = [{ id: 14, ref: 'VAN/PL/2026/014', audience: 'dist', client: null, effective: '2026-12-03', till: '2026-12-31', by: 'yawar', at: '2026-12-03 18:09:00', behind: false, ended: false },
        { id: 3, ref: 'VAN/PL/2026/003', audience: 'wl', client: 'Rudolf Life Sciences', effective: '2026-12-01', till: '2026-12-31', by: 'tahir', at: '2026-12-01 13:44:00', behind: true, ended: false }]; plTab = 'lists'; PLH = { key: null, docs: null }; 0`);
    let h = frag(E('vPriceLists()')); const t = h.textContent;
    ok(!/Older than today/.test(t) && !/LCI|UDPL/.test(t), '(1) no "Older than today\'s prices"; LCI and UDPL, with no list, are not shown as never issued');
    ok(/1 need(s)? you \(1 with a price changed since issue\)/.test(t) && /A list stays in force until a new one is issued; only a price change asks for a new one\./.test(t), '(1) the answer line: ' + (t.match(/\d+ lists\.[^?]*/) || [''])[0].slice(0, 260));
    const rr = [...h.querySelectorAll('table.plt tbody tr')].find(r => /Rudolf/.test(r.textContent)); ok(rr && /A price changed: issue a new PDF/.test(rr.textContent), '(1) a list with a price changed since issue says so');
    ok(/Never issued 6: Dealer list, Sindh; /.test(t.replace(/\s+/g, ' ')) || /Never issued 6: [^.]*; MRP printing list/.test(t.replace(/\s+/g, ' ')), '(1) never issued: the VAN brand lists, named apart by ";": ' + (t.replace(/\s+/g, ' ').match(/Never issued \d+:[^.]*/) || [''])[0]);
    ok(/A white label client gets a price list once you make its first one with Make a list/.test(t), '(1) how a client gets its first list');
    ok(h.querySelector('[data-plhist="dist|"]') && h.querySelector('[data-plhist="dist|"]').textContent === 'History', '(2) each list has History');
    E(`PLH = { key: 'dist|', docs: [{ id: 14, ref: 'VAN/PL/2026/014', effective: '2026-12-03', till: '2026-12-31', to: '2026-12-31', state: 'now', by: 'yawar', at: '2026-12-03 18:09', reasons: 3, note: '' },
      { id: 8, ref: 'VAN/PL/2026/008', effective: '2026-12-02', till: '2026-12-31', to: '2026-12-02', state: 'replaced', by: 'c2m', at: '2026-12-02 16:58', reasons: 0, note: 'Cash only' }] }; 0`);
    h = frag(E('vPriceLists()')); const hp = h.querySelector('.plhist'); const ht = hp ? hp.textContent.replace(/\s+/g, ' ') : '';
    ok(hp && /History of Distributor/.test(ht) && /2 versions in the last 12 months, newest first/.test(ht), '(2) History opens under the list: ' + ht.slice(0, 120));
    ok(/VAN\/PL\/2026\/014 In force\s*In force 3 Dec( 2026)? to 31 Dec( 2026)?/.test(ht) && /Issued 3 Dec( 2026)? 18:09 by Yawar · 3 price reasons/.test(ht), '(2) the version in force: dates, who, its reasons: ' + ht.slice(0, 300));
    ok(/VAN\/PL\/2026\/008 Replaced\s*In force 2 Dec( 2026)? to 2 Dec( 2026)?/.test(ht) && /by C2M \(monthly review, No change\) · note: Cash only/.test(ht), '(2) the version replaced: in force till the day before the next, issued by C2M on the monthly review, its note');
    ok(hp.querySelectorAll('[data-plview]').length === 2 && hp.querySelectorAll('[data-plget]').length === 2 && !hp.querySelector('table'), '(2) each version has View and Download PDF; a plain list that reads on a phone');
    ok(h.querySelector('[data-plhist="dist|"]').textContent === 'Close history', '(2) History closes from the same button');
    // 3. Approvals
    E(`ST.docsState = { docs: [{ id: 3, ref: 'VAN/PL/2026/003', audience: 'wl', client: 'Rudolf Life Sciences', behind: true, ended: false }], lists: {} }; RSEQ++; 0`);
    const j = E("(jobs().find(j => /Issue a new PDF/.test(j.t)) || {}).t"); ok(j === 'Issue a new PDF: 1 price list has a price changed since issue', '(3) the job names a price change: ' + j);
    // 4. Code, Guide, What's changed, docs
    ok(!/refreshDoc|listRefreshSoon|Updated by C2M/.test(SRC + fs.readFileSync(path.join(__dirname, '..', 'c2m-routes.js'), 'utf8')), '(4) C2M has no way to issue a list by itself');
    ok(/only a price change asks for a new one \(a name, the order, FED or an MRP goes into the next issue\)/.test(E('JSON.stringify(GUIDE_JOBS())')), '(4) Guide: Download a price list');
    ok(E("(CHANGELOG.find(c => c.ver === '2026-12-07f') || { items: [] }).items.length") === 6 && E("CHANGELOG.findIndex(c => c.ver === '2026-12-07f')") === E("CHANGELOG.findIndex(c => c.ver === '2026-12-07e')") + 1, "(4) What's changed: 2026-12-07f, after 07e");
    ok(/D-236/.test(fs.readFileSync(path.join(__dirname, '..', 'docs', '06-decisions.md'), 'utf8')), '(4) docs 06 records D-236');
  } catch (e) { fail++; console.log('FAIL crashed: ' + (e && e.stack || e)); }
  console.log(`page-236: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 50);

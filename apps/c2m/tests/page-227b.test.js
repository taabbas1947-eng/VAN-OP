// D-227 (3 Dec 2026): fixes from the live review of Approvals. Certify labour and FOH is the CFO's job only (Tahir: "CFO only")
// and carries its due date; Read notices never claims a count it cannot see; a notice that asks for a decision does not say
// "No approval needed"; notices name a pack, not its number; no "(s)" in the notices; the product heading names the approved
// version and the one in progress. Run: node apps/c2m/tests/page-227b.test.js
const fs = require('fs'), path = require('path'); const { JSDOM, html: PAGE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const html = fs.readFileSync(process.argv[2] || PAGE, 'utf8');
const SRC = fs.readFileSync(path.join(__dirname, '..', 'c2m-routes.js'), 'utf8');
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.scrollTo = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); } });
const w = dom.window; const E = s => w.eval(s);
const base = (me, today, notices, upto) => ({ today, me, settings: [{ k: 'reapprove_pct', v: '3' }], golive: { on: false }, lf: { ready: true, since: '2026-10', from: '2026-10-01', rates: [{ label: 'Labour Low', rsPerKg: 5 }] },
  products: [{ id: 1, brand: 'Alpha', customer: 'LCI', soldPer: 'kg', channel: 'White label', grp: 'White label', packs: [{ id: 11, size: 25, unit: 'kg', cost: { total: 110, materials: 110 }, approvedCost: 100, costGaps: [] }], target: 23 }], recipes: [], pending: [], reapprovals: [], proposals: [], listRevisions: [], settingRequests: [], targetRequests: [], checks: [], actuals: [], imports: [],
  notices: notices || [], noticesReadUpto: upto || 0, sales: [], open: [], rates: [], materials: [], listItems: [], packingItems: [], packingBills: [], rules: [], freight: [] });
const COO = { role: 'coo', admin: true, label: 'COO', actions: ['see.cost', 'see.margin', 'see.products', 'see.price', 'price.approve', 'labour.manage'], nav: ['approvals', 'costs', 'products'], more: [], user: 'tahir', name: 'Tahir' };
const CFO = { role: 'cfo', admin: false, label: 'CFO', actions: ['see.cost', 'see.margin', 'see.products', 'see.price', 'labour.manage'], nav: ['today', 'costs', 'products'], more: [], user: 'yawar', name: 'Yawar' };
const page = st => { w.__ST = st; E('ST=window.__ST;_pi=null;scr=ADM()?"approvals":"today";renderPage()'); return (w.document.querySelector('main') || w.document.body).innerHTML; }; // main only: the body also holds the script's own text
setTimeout(() => {
  try {
    // (1) CFO only (Tahir, 3 Dec 2026)
    let h = page(base(COO, '2026-12-03'));
    ok(!/Certify labour and FOH/.test(h), '(1) the COO has no Certify labour and FOH job');
    h = page(base(CFO, '2026-12-03'));
    ok(/Certify labour and FOH for Nov 2026/.test(h), '(1) the CFO has it');
    // (2) it carries its due date: Due 5 Dec, not "Waiting n working days"
    const J = E('jobs()').find(j => /^Certify labour/.test(j.t));
    ok(J && J.due === '2026-12-05', '(2) the job has its due date: ' + (J && J.due));
    ok(/Due 5 Dec 2026/.test(h) && !/Waiting \d+ working days?/.test(h), '(2) it shows Due 5 Dec 2026, not Waiting');
    ok(J && !/Due by|due by/.test(J.d), '(2) the date is not said twice: ' + (J && J.d));
    h = page(base(CFO, '2026-12-08')); ok(/Overdue 2 working days/.test(h), '(2) Tuesday 8 Dec: overdue 2 working days (Monday and Tuesday)');
    // (3) Read notices: the server sends at most 31 read ones, so 31 means "more than 30"
    const N = n => Array.from({ length: n }, (_, i) => ({ id: i + 1, text: 'Note ' + i, by_user: 'yawar', at: '2026-12-01 10:00:00' }));
    h = page(base(COO, '2026-12-03', N(31), 31)); ok(/Read notices, last 30 days: more than 30/.test(h) && /The newest 30 are shown/.test(h), '(3) 31 read: more than 30, the newest 30 shown');
    ok((h.match(/Note \d+/g) || []).length === 30, '(3) 30 shown');
    h = page(base(COO, '2026-12-03', N(30), 30)); ok(/Read notices, last 30 days: 30</.test(h) && !/The newest 30 are shown/.test(h), '(3) exactly 30: 30');
    ok(/id <= \? ORDER BY id DESC LIMIT 31`/.test(SRC) && !/id <= \? ORDER BY id DESC LIMIT 30`/.test(SRC), '(3) the server sends 31 read notices, so the page can tell');
    // (4) a notice that asks for a decision does not say "No approval needed"
    const U = [{ id: 1, text: 'Urgent cost change waits for you on Approvals: Packing bill · X. Reason: Y', by_user: 'yawar', at: '2026-12-01 10:00:00' }, { id: 2, text: 'Packing bill "X" changed by the CFO. No pack moved more than the re-approval %.', by_user: 'yawar', at: '2026-12-01 10:00:00' }];
    h = page(base(COO, '2026-12-03', U, 0)); const jobOf = t => [...w.document.querySelectorAll('.job')].find(e => e.textContent.includes(t));
    ok(jobOf('Urgent cost change waits') && !/No approval needed/.test(jobOf('Urgent cost change waits').textContent), '(4) unread: the urgent notice does not say No approval needed');
    ok(jobOf('changed by the CFO') && /No approval needed/.test(jobOf('changed by the CFO').textContent), '(4) an ordinary notice still does');
    h = page(base(COO, '2026-12-03', U, 2)); ok(jobOf('Urgent cost change waits') && !/No approval needed/.test(jobOf('Urgent cost change waits').textContent), '(4) read: the same');
    // (5) the packing notice names the pack, not its number
    ok(!/Packing bill of pack \$\{p\.id\}/.test(SRC) && /Packing bill of \$\{pkName\}/.test(SRC), '(5) Packing bill of <the pack>, not of pack <id>');
    // (6) no "(s)" in the cost notices and results
    const m = SRC.match(/function costNoticeTail\(re, info\) \{[\s\S]*?\r?\n  \}\r?\n/); ok(!!m, '(6) costNoticeTail found');
    if (m) { const mk = on => new Function('glOn', 'dryStore', 'GL', 'dWords', 'addDay', m[0] + '; return costNoticeTail;')(() => on, { getStore: () => null }, { until: '2026-11-30' }, d => d, () => '2026-12-01');
      const out = mk(false), inW = mk(true);
      ok(out(1) === '1 pack moved more than the re-approval % and waits in a re-approval item for the CFO.', '(6) 1 pack: ' + out(1));
      ok(out(4) === '4 packs moved more than the re-approval % and wait in a re-approval item for the CFO.', '(6) 4 packs: ' + out(4));
      ok(!/\(s\)/.test(inW(1, { moved: 1, pct: 3 }) + inW(2, { moved: 3, pct: 3 })), '(6) the go-live wording too'); }
    ok(!/change\(s\) went in/.test(SRC) && !/pack\(s\) wait for re-approval/.test(SRC) && !/pack\(s\) put on it/.test(SRC) && !/pack\(s\) moved to it/.test(SRC), '(6) Waiting cost changes, Went in, the bill notices: no (s)');
    // (7) the heading names the approved version, then the one in progress
    const src2 = fs.readFileSync(path.join(__dirname, '..', 'c2m.js'), 'utf8');
    ok(!/chipV \? ' · recipe version ' \+ chipV\.version/.test(src2) && /' · recipe version ' \+ appr\.version/.test(src2) && /in progress/.test((src2.match(/const verLine = [^\n]*/) || [''])[0]), '(7) recipe version <approved> · version <n> in progress');
    const vl = E('typeof verLine === "function" ? verLine : null');
    ok(vl && vl({ version: 1 }, { version: 2 }) === ' · recipe version 1 · version 2 in progress' && vl({ version: 1 }, null) === ' · recipe version 1' && vl(null, { version: 1 }) === ' · version 1 in progress, none approved yet' && vl({ version: 3 }, { version: 3 }) === ' · recipe version 3', '(7) the 4 cases');
    const doc = f => fs.readFileSync(path.join(__dirname, '..', 'docs', f), 'utf8');
    ok(/D-227/.test(doc('06-decisions.md')) && /D-227/.test(doc('03-system-logic.md')) && /2026-12-03k/.test(doc('08-release-notes.md')) && /D-227/.test(doc('09-formulas-and-rules.md')) && /page-227b/.test(doc('12-tests-issues-assumptions.md')) && /ver: '2026-12-03k'/.test(src2), '(8) docs 03, 06, 08, 09, 12 and What\'s changed record D-227');
  } catch (e) { fail++; console.log('FAIL crashed: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
  console.log(`page-227b: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 300);

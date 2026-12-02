// D-206 (2 Dec 2026): F4 and F5 of the review of 1 Dec. The page uses the server's re-approval % (missing is 3, 0 is every move) and
// forward months (missing or below 1 is 3); the words never say "null%"; the Guide and What's changed.
// Run: node apps/c2m/tests/page-206.test.js
const fs = require('fs'); const { JSDOM, html: PAGE, fixture: FIXTURE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const dom = new JSDOM(fs.readFileSync(PAGE, 'utf8'), { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); w.scrollTo = () => {}; } });
const w = dom.window; const E0 = s => w.eval(s); const E = s => { try { return E0(s); } catch (e) { if (/is not defined/.test(e.message)) return 'missing: ' + e.message; throw e; } }; // the old page has no RAP or FWD: each check fails, none crashes
setTimeout(async () => {
  try {
    w.eval(fs.readFileSync(FIXTURE, 'utf8'));
    E(`ST = window.__STF; ST.today = '2026-12-02';`);
    const setS = (k, v) => E(`ST.settings = ST.settings.filter(x => x.k !== '${k}')${v === undefined ? '' : `.concat([{ k: '${k}', v: ${JSON.stringify(v)} }])`}; 0`);
    const follow = (cost, appr) => E(`p3FollowPending({ followsId: 1, packs: [{ cost: { total: ${cost} }, approvedCost: ${appr} }] })`);
    // F4: re-approval %
    setS('reapprove_pct', undefined);
    ok(E('RAP()') === 3, 'a missing re-approval % is 3, as on the server');
    ok(follow(102, 100) === false && follow(104, 100) === true, 'a 2% move does not wait, a 4% move does (the server\'s 3%)');
    ok(/more than 3%/.test(E('costPendBox(2)')) && !/null/.test(E('costPendBox(2)')), 'the words say 3%, never null%: ' + E('costPendBox(2)'));
    setS('reapprove_pct', '');
    ok(E('RAP()') === 3 && follow(102, 100) === false, 'a blank re-approval % is 3 too');
    setS('reapprove_pct', '0');
    ok(E('RAP()') === 0 && follow(100.5, 100) === true && follow(100, 100) === false, '0 means every move waits, as on the server');
    setS('reapprove_pct', '5');
    ok(E('RAP()') === 5 && follow(104, 100) === false && follow(106, 100) === true, 'a set figure is used as it is');
    // F5: forward months
    setS('forward_months', undefined); ok(E('FWD()') === 3, 'missing forward months is 3');
    setS('forward_months', '0'); ok(E('FWD()') === 3, '0 forward months is taken as 3, never "–" for Rs at stake');
    setS('forward_months', '6'); ok(E('FWD()') === 6, '6 forward months is 6');
    ok(Math.abs(E("fracAfter('2026-12-02')") - 1) < 1e-9 && E("fracAfter('2027-07-01')") === 0, 'the horizon follows forward months');
    ok(/RAP\(\)/.test(E('String(p3FollowPending)')), 'p3FollowPending reads RAP()');
    // Guide and What's changed
    const G = E('JSON.stringify(GUIDE_JOBS())'); ok(/1 change per setting waits at a time/.test(G) && /whole months from 1 to 24/.test(G), 'Guide: Change a setting says 1 waiting change per setting and the forward months range');
    ok(E("(CHANGELOG.find(c => c.ver === '2026-12-02a') || { items: [] }).items.length") === 3 && E("CHANGELOG.findIndex(c => c.ver === '2026-12-02a')") === E("CHANGELOG.findIndex(c => c.ver === '2026-12-02b')") - 1, "What's changed: 2026-12-02a, 3 items, before 02b");
  } catch (e) { fail++; console.log('FAIL crashed: ' + (e && e.stack || e)); }
  console.log(`page-206: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 50);

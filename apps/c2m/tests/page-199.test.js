// D-199 (1 Dec 2026): What I sent in colour; tags on rows; accepted below target; a blocked Approve cost says why; a refusal asks why.
// Run: node apps/c2m/tests/page-199.test.js
const fs = require('fs'); const path = require('path'); const { JSDOM, html: PAGE, fixture: FIXTURE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const css = fs.readFileSync(path.join(__dirname, '..', 'c2m.css'), 'utf8');
const dom = new JSDOM(fs.readFileSync(PAGE, 'utf8'), { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); w.scrollTo = () => {}; } });
const w = dom.window; const E = s => w.eval(s);
const frag = h => { const d = w.document.createElement('div'); d.innerHTML = h; return d; };
setTimeout(async () => {
  try {
    w.eval(fs.readFileSync(FIXTURE, 'utf8'));
    E(`ST = window.__STF; window.__ME0 = ST.me; _pi = null;
      window.__CFO = { role: 'cfo', admin: false, label: 'CFO', user: 'yawar', name: 'Yawar', actions: ['see.cost', 'see.margin', 'see.products', 'see.price', 'price.propose', 'list.revise', 'pricedoc.all', 'recipe.step.cost', 'settings.edit', 'targets.propose'], nav: ['approvals', 'clients', 'margin', 'costs'], more: ['setup', 'guide'] };
      ST.people = [{ username: 'yawar', name: 'Yawar Hussain' }, { username: 'tahir', name: 'Tahir Abbas' }];
      ST.proposals = [
        { id: 1, packId: 1001, price: 125, status: 'proposed', by: 'yawar', at: '2026-11-20 11:27:00' },
        { id: 2, packId: 1002, price: 130, status: 'approved', by: 'yawar', at: '2026-11-18 10:00:00', decidedBy: 'tahir', decidedAt: '2026-11-19 09:00:00', from: '2026-11-23' },
        { id: 3, packId: 1003, price: 110, status: 'sent_back', by: 'yawar', at: '2026-11-18 10:00:00', decidedBy: 'tahir', decidedAt: '2026-11-19 09:00:00', backReason: 'too low' },
        { id: 4, packId: 1004, price: 99, status: 'replaced', by: 'yawar', at: '2026-11-18 10:00:00', decidedAt: '2026-11-19 09:00:00' },
        { id: 5, packId: 1005, price: 99, status: 'approved', by: 'yawar', at: '2026-10-01 10:00:00', decidedAt: '2026-10-02 09:00:00' },
        { id: 6, packId: 1006, price: 140, status: 'approved', by: 'yawar', at: '2026-11-05 10:00:00', decidedAt: '2026-11-06 09:00:00' }];
      ST.settingRequests = [{ id: 7, summary: 'Rate warning to 12%', status: 'refused', by_user: 'yawar', at: '2026-11-18 10:00:00', decided_at: '2026-11-19 09:00:00', decide_reason: 'Keep 10%' }];
      ST.listRevisions = [{ id: 8, list_name: 'dist', status: 'proposed', items: [{ id: 1 }], proposed_by: 'yawar', proposed_at: '2026-11-19 10:00:00', valid_from: '2026-11-23' }];
      ST.targetRequests = []; ST.pending = []; ST.recipes = []; ST.me = __CFO;`);
    // 1. What I sent
    const S = E('JSON.stringify(mySent().map(x => [x.kind, x.st, x.w]))');
    ok(/"Price","wait","With the COO since/.test(S) && /"Price","ok","Approved /.test(S) && /"Price","back","Sent back by the COO: too low"/.test(S) && /"Price","off","Replaced by a newer one"/.test(S), 'What I sent: waiting, approved, sent back, closed: ' + S.slice(0, 300));
    ok(/"Setting","back","Refused by the COO: Keep 10%"/.test(S) && /"List revision","wait"/.test(S), 'a refused setting shows the reason; a list revision waits');
    ok(!/1005/.test(E('JSON.stringify(mySent())')) && E("mySent().filter(x => x.kind === 'Price').length") === 5, 'older than 30 days is left out');
    ok(E('mySent()[0].st') === 'back', 'sent back comes first');
    let h = frag(E('sentList(mySent())'));
    ok(/Sent back to you/.test(h.textContent) && /Waiting for the next person/.test(h.textContent) && /Approved/.test(h.textContent) && h.querySelector('.stag.s-wait') && h.querySelector('.stag.s-ok') && h.querySelector('.stag.s-back') && h.querySelector('.stag.s-off'), 'the groups and the 4 colours');
    ok(h.querySelector('[data-panprop="3"]') && h.querySelector('[data-panlrev="8"]'), 'each item opens where it lives');
    h = frag(E('vToday()')); ok(/What I sent/.test(h.textContent) && h.querySelector('.sentl .stag.s-back'), 'the CFO sees What I sent under the list');
    E('ST.me = Object.assign({}, __ME0, { user: "yawar" })'); h = frag(E('vToday()'));
    ok(h.querySelector('[data-jtab="sent"]') && /What I sent/.test(h.querySelector('[data-jtab="sent"]').textContent), 'the administrator has the tab What I sent');
    E('ST.me = __CFO');
    // 2. Tags on rows
    ok(/s-ok/.test(E('priceTag(1002)')) && E('priceTag(1006)') === '' && E('priceTag(1004)') === '', 'a row is green for 7 days after approval, then plain; closed is plain');
    ok(/s-wait/.test(E("listTag('dist')")) && /With the COO/.test(E("listTag('dist')")), 'the VAN list says its revision is with the COO');
    ok(/\.stag\.s-wait\{color:var\(--late\);background:transparent;border-color:var\(--late\)\}/.test(css), 'waiting is an amber outline, not the filled amber of "needs you"');
    // 3. Accepted below target
    E(`ST.accepts = [{ id: 9, kind: 'pack', ref: '1001', reason: 'Volume client', until: '2026-12-31', gp: 16.6, cost: 100, price: 120, by: 'tahir' }]; ST.acceptReady = true; ST = Object.assign({}, ST); _pi = null`); /* as after a save: a new state, so lists worked out once per state are worked out again */
    ok(E("accOf('pack', 1001, { gp: 16.67, cost: 100, price: 120 }).on") === true, 'it holds while nothing got worse');
    ok(/cost rose/.test(E("accOf('pack', 1001, { gp: 15, cost: 102, price: 120 }).broke")), 'cost up: it ends');
    ok(/price fell/.test(E("accOf('pack', 1001, { gp: 15, cost: 100, price: 118 }).broke")), 'price down: it ends');
    ok(/GP fell/.test(E("accOf('pack', 1001, { gp: 14.5, cost: 100, price: 120 }).broke")) && E("accOf('pack', 1001, { gp: 14.7, cost: 100, price: 120 }).on") === true, 'GP more than 2 points below: it ends; less: it holds');
    E("ST.today = '2027-01-02'"); ok(/review date/.test(E("accOf('pack', 1001, { gp: 16.67, cost: 100, price: 120 }).broke")), 'the review date passed: it ends'); E("ST.today = '2026-11-20'");
    E("ncp.cl = 'BKK'"); const st = E("ncpRows('BKK').find(r => r.k.id === 1001).st"); ok(st === 'acc', 'the client price row is "accepted below", not red: ' + st);
    ok(!E("toChange().some(x => x.id === 1001 && x.why.includes('below target'))") && E("toChange().some(x => x.id === 1005 && x.why.includes('below target'))"), 'it leaves the prices to change; others stay');
    ok(/Accepted to 31 Dec/.test(E("accTag(accOf('pack', 1001, { gp: 16.67, cost: 100, price: 120 }))")), 'the grey tag says until when');
    ok(E("accBtn('pack', 1001, { gp: 16.67 })") === '', 'the CFO has no Accept button');
    /* review of D-199: the Clients page itself (where the COO works) */
    E("ST.me = __ME0; scr = 'clients'; ncp.tab = 'wl'; ncp.cl = 'BKK'"); { const c = frag(E('vPrices2()')); const row = [...c.querySelectorAll('tr')].find(tr => tr.querySelector('[data-panacc="pack:1001"]'));
      ok(row && /accepted below target/.test(row.textContent) && /Accepted to 31 Dec/.test(row.textContent), 'Clients page: the accepted row says so, with its date and the button: ' + (row ? row.textContent.replace(/\s+/g, ' ').slice(0, 120) : 'no row'));
      ok(c.querySelector('.stag.s-wait') && /with the COO since/.test(c.textContent), 'Clients page: a price waiting shows the amber outline, since when'); }
    E("ST.accepts[0].until = '2026-11-01'; ST = Object.assign({}, ST); _pi = null"); { const c = frag(E('vPrices2()')); const row = [...c.querySelectorAll('tr')].find(tr => tr.querySelector('[data-panacc="pack:1001"]'));
      ok(row && /Acceptance ended/.test(row.textContent), 'an ended acceptance on a row below target is red, and the COO can still open it'); }
    E("ST.accepts[0].until = '2026-12-31'; ST = Object.assign({}, ST); _pi = null; scr = 'approvals'");
    ok(E("sentSt('failed', {}).st") === 'back', 'a cost change that did not go in is red');
    E('ST.me = __ME0'); ok(/data-panacc="pack:1001"/.test(E("accBtn('pack', 1001, { gp: 16.67, cost: 100, price: 120 })")), 'the COO has it');
    h = frag(E("accBody({ k: 'acc', id: 'pack:1001', now: { gp: 16.67, cost: 100, price: 120, target: 25 } })"));
    ok(h.querySelector('#accw') && h.querySelector('#accd') && h.querySelector('[data-accok]') && h.querySelector('[data-accend="9"]') && /Accepted to 31 Dec 2026/.test(h.textContent), 'the panel: reason, date, accept again, end it');
    E('ST.acceptReady = false'); ok(/needs migration 018/.test(E("accBody({ k: 'acc', id: 'pack:1001', now: {} })")), 'before migration 018 it says so'); E('ST.acceptReady = true');
    // 4. Approve cost blocked
    E(`ST.me = __CFO; ST.products[0].packs[0].costGaps = ['no packing bill']; _pi = null;
      ST.recipes = [{ id: 50, clientProductId: 1, brand: 'Brand 0', customer: 'BKK', state: 'cost', version: 1, lines: [], steps: [{ action: 'sent', by_user: 'majid', at: '2026-11-18 10:00:00' }] }];`);
    const J = E("JSON.stringify(jobs0().filter(j => /Approve cost|Approve the cost/i.test(j.t)).map(j => j.d))");
    ok(/Blocked until every pack is costed: 1 kg: no packing bill/.test(J), 'the job says it is blocked and why: ' + J.slice(0, 200));
    ok(/Approve cost waits for:<\/b> 1 kg: no packing bill/.test(E('recActions(ST.recipes[0])')), 'the step says it before the press');
    E("ST.me = __ME0; ST.recipes[0].steps[0].at = '2026-11-10 10:00:00'"); ok(/Blocked: 1 kg: no packing bill/.test(E("JSON.stringify(jobs0().filter(j => /^Recipe stuck/.test(j.t)).map(j => j.d))")), 'the COO\'s stuck line names what blocks it');
    // 5. A refusal asks why
    E(`ST.me = Object.assign({}, __ME0, { actions: __ME0.actions.concat(['settings.approve']) }); ST.settingRequests = [{ id: 11, summary: 'Rate warning to 12%', status: 'open', by_user: 'yawar', at: '2026-11-19 10:00:00', byAdmin: false }]; ask = { kind: 'setno', id: 11 }`);
    ok(/Why refuse it\? The CFO reads it\./.test(E('setReqBox(11)')), 'Refuse asks why first'); E('ask = null');
    // 6. Guide and What's changed
    const G = E('JSON.stringify(GUIDE_JOBS())');
    ok(/Accept a price or a client below target/.test(G) && /See what you sent and what became of it/.test(G), 'Guide: the 2 new jobs (for the COO)');
    ok(E("(CHANGELOG.find(c => c.ver === '2026-12-01b') || { items: [] }).items.length") === 5 && E("CHANGELOG.findIndex(c => c.ver === '2026-12-01b')") === E("CHANGELOG.findIndex(c => c.ver === '2026-12-01a')") + 1, "What's changed: 2026-12-01b, 5 items, after 01a (D-200 came later)");
  } catch (e) { fail++; console.log('FAIL crashed: ' + (e && e.stack || e)); }
  console.log(`page-199: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 50);

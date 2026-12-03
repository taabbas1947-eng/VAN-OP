// D-229 (3 Dec 2026): fixes from the live review of Reports. A list price under its target before freight is marked even
// while the list's freight is not set (Tahir: "Yes, with A"); the worst pack names every list it is below cost on; Cost
// history's Why in plain words; the PO report's client line and list name; the "new" mark of Cost history, Price history and
// Margin by client follows their data; Price history's note on its own line. Run: node apps/c2m/tests/page-229.test.js
const fs = require('fs'), path = require('path'); const { JSDOM, html: PAGE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const html = fs.readFileSync(process.argv[2] || PAGE, 'utf8');
const JS = fs.readFileSync(path.join(__dirname, '..', 'c2m.js'), 'utf8');
const PC = require(path.join(__dirname, '..', 'c2m-pricecheck.js'));
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.scrollTo = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); } });
const w = dom.window; const E = s => w.eval(s);
setTimeout(() => {
  try {
    // (1) lcJudge: target set, freight not set
    const J = (cpp, ex, frp, t) => E(`lcJudge(${cpp}, ${ex}, ${frp}, ${t})`);
    ok(J(4586, 5200, null, 35).st === 'bfr', '(1) Vital Urea 25 kg on the Distributor list: 11.8% before freight against 35%: below target before freight');
    ok(J(1155, 1890, null, 35).st === 'nofr', '(1) Humi Grow 8 kg at 38.9% before freight: not judged until freight is set, as before');
    ok(J(4483, 3100, null, 35).st === 'cost' && J(100, 200, null, null).st === 'notgt' && J(100, 200, 10, 35).st === 'ok' && J(100, 120, 5, 35).st === 'below', '(1) the other states as before');
    // (1) the report: rows, header, cells
    E(`ST = { today: '2026-12-03', me: { role: 'coo', admin: true, actions: ['see.cost', 'see.margin', 'see.price', 'see.products'], nav: ['reports'], more: [], user: 'tahir' },
      settings: [{ k: 'lt_dist', v: '35' }, { k: 'fed_pct', v: '5' }], products: [
        { id: 1, brand: 'Vital Urea', customer: 'VAN brand (all channels)', soldPer: 'kg', channel: 'VAN brand', grp: 'VAN brand', packs: [{ id: 11, size: 25, unit: 'kg', cost: { total: 183.44, freight: 0 }, approvedCost: 183.44, costGaps: [] }] },
        { id: 2, brand: 'Humi Grow', customer: 'VAN brand (all channels)', soldPer: 'kg', channel: 'VAN brand', grp: 'VAN brand', packs: [{ id: 21, size: 8, unit: 'kg', cost: { total: 144.375, freight: 0 }, approvedCost: 144.375, costGaps: [] }] },
        { id: 3, brand: 'Nitro Sulfur', customer: 'VAN brand (all channels)', soldPer: 'kg', channel: 'VAN brand', grp: 'VAN brand', packs: [{ id: 31, size: 25, unit: 'kg', cost: { total: 179.32, freight: 0 }, approvedCost: 179.32, costGaps: [] }] }],
      listItems: [{ id: 1, list: 'dist', data: { packId: 11, now: 5200 } }, { id: 2, list: 'dist', data: { packId: 21, now: 1890 } },
        { id: 3, list: 'dealer', data: { packId: 31, nsv: 3100 } }, { id: 4, list: 'farmer', data: { packId: 31, pb: 3750 } }],
      sales: [], recipes: [], pending: [], reapprovals: [], proposals: [], listRevisions: [], settingRequests: [], targetRequests: [], checks: [], notices: [] }; _pi = null;`);
    const V = E('vanMargin()'); const row = n => V.rows.find(r => r.name.startsWith(n));
    ok(row('Vital Urea') && row('Vital Urea').st[0] === 'p-amber' && /below target before freight: distributor/.test(row('Vital Urea').st[1]), '(1) Vital Urea: amber, below target before freight: ' + (row('Vital Urea') || {}).st);
    ok(row('Humi Grow') && row('Humi Grow').st[0] === 'p-none', '(1) Humi Grow: not judged');
    ok(row('Nitro Sulfur') && row('Nitro Sulfur').st[0] === 'p-red' && /dealer and farmer punjab/i.test(row('Nitro Sulfur').st[1]), '(1) Nitro Sulfur: below cost on both lists named: ' + (row('Nitro Sulfur') || {}).st);
    E('rep = "vanmargin"; scr = "reports"'); const h = E('vVanMargin()');
    ok(/2 of 3 VAN brand packs below their list's target/.test(h), '(1) the answer counts Vital Urea and Nitro Sulfur: ' + (h.match(/\d of \d VAN brand packs[^.]*/) || [''])[0]);
    ok(/Nitro Sulfur 25 kg is below cost on the dealer and farmer punjab lists/i.test(h), '(1) the answer names both lists of the worst pack: ' + (h.match(/Nitro Sulfur[^.<]*/) || [''])[0]);
    ok(/11\.8%, before freight/.test(h), '(1) the cell says before freight');
    // (2) Cost history: Why in words
    ok(/k: 'why', l: 'Why', x: r => audWhy\(r\.cause\)/.test(JS), '(2) Cost history shows audWhy(cause)');
    ok(E(`audWhy('Go-live window closed (last day 2026-11-30): the cost that day became the approved cost (D-170)')`) === 'Go-live window closed (last day 30 Nov 2026): the cost that day became the approved cost', '(2) no rule code, the date in words');
    // (3) the PO report's client line and list name
    ok(/x\.region && !String\(x\.cust\)\.toLowerCase\(\)\.includes\(String\(x\.region\)\.toLowerCase\(\)\)/.test(JS), '(3) the region is not added when the client line already names it');
    const r3 = PC.check({ po: 'X', received: '2026-10-20', enteredAt: '2026-10-20', packId: 5, channel: 'Dealer', region: 'Sindh', terms: 'cash', size: 25, net: 100 }, { listsOn: () => [], packNames: () => [], soldPer: () => 'kg', fedPct: 5 });
    ok(r3 && r3.why === 'Not on the dealer list, Sindh', '(3) Not on the dealer list, Sindh: ' + (r3 && r3.why));
    // (4) the "new" mark follows the data
    const sig = k => E(`repSig(${JSON.stringify(k)})`);
    ok(sig('costs') !== '' && sig('prices') !== '' && sig('margin') !== '', '(4) costs, prices and margin each have a sign of new data');
    const c0 = sig('costs'); E('ST.products[0].packs[0].approvedCost = 190; _pi = null'); ok(sig('costs') !== c0, '(4) a new approved cost changes the costs sign');
    const m0 = sig('margin'); E("ST.sales.push({ date: '2026-12-03', kg: 1, price: 1 })"); ok(sig('margin') !== m0, '(4) a new truck changes the margin sign');
    const p0 = sig('prices'); E("ST.priceHistory = [{ id: 9 }]"); ok(sig('prices') !== p0, '(4) a new price changes the prices sign');
    // (5) Price history: the note on its own line
    ok(/r\.later && r\.gp != null \? '<br><small>on its first cost, approved later<\/small>'/.test(JS), '(5) the note starts a new line');
    // (6) docs
    const doc = f => fs.readFileSync(path.join(__dirname, '..', 'docs', f), 'utf8');
    ok(/D-229/.test(doc('06-decisions.md')) && /D-229/.test(doc('03-system-logic.md')) && /2026-12-03m/.test(doc('08-release-notes.md')) && /D-229/.test(doc('09-formulas-and-rules.md')) && /page-229/.test(doc('12-tests-issues-assumptions.md')) && /ver: '2026-12-03m'/.test(JS), '(6) docs and What\'s changed record D-229');
  } catch (e) { fail++; console.log('FAIL crashed: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
  console.log(`page-229: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 300);

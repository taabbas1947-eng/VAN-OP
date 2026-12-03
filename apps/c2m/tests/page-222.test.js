// D-222 (Tahir, 3 Dec 2026, margin option A): the margin ladder, "What pulls GP down", and the Approvals line when an agreed target
// costs more than the amount set. Syngenta's 2 packs as drawn. Run: node apps/c2m/tests/page-222.test.js
const fs = require('fs'); const { JSDOM, html: PAGE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const html = fs.readFileSync(process.argv[2] || PAGE, 'utf8');
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.scrollTo = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); } });
const w = dom.window; const E = s => w.eval(s); const doc = w.document;
setTimeout(() => {
  try {
    /* Naya S Urea: Rs 55.9M of sales, target 18.8%, GP −3.8%; Enrich: Rs 47.2M, target 19.5%, GP 26.0%; company target 21.5% */
    const pk = (id, t) => ({ id, size: 25, unit: 'kg', price: 100, cost: { total: 100, materials: 80, packing: 10, conversion: 10, freight: 0 }, approvedCost: 100 });
    w.__ST = { today: '2026-12-03', me: { role: 'coo', admin: true, label: 'COO', user: 'tahir', name: 'Tahir', actions: ['see.cost', 'see.price', 'see.margin', 'see.products', 'price.approve', 'settings.edit', 'customer.edit'], nav: ['approvals', 'clients', 'margin', 'products'], more: [] },
      settings: [{ k: 'budget_gp', v: '21.5' }, { k: 'red_gap_pts', v: '2' }], golive: { on: false }, holidays: [],
      customers: [{ id: 5, name: 'Syngenta Pakistan', grp: 'White label', priceRule: 'time', o2sNames: 'Syngenta Pakistan' }],
      products: [{ id: 1, brand: 'Naya S Urea', customer: 'Syngenta Pakistan', customerId: 5, grp: 'White label', channel: 'White label', soldPer: 'kg', target: 18.8, packs: [pk(11)], active: true },
                 { id: 2, brand: 'Enrich', customer: 'Syngenta Pakistan', customerId: 5, grp: 'White label', channel: 'White label', soldPer: 'kg', target: 19.5, packs: [pk(21)], active: true }],
      sales: [{ date: '2026-11-15', cust: 'Syngenta Pakistan', cat: 'wl', grp: 'White label', brand: 'Naya S Urea', pack: 25, packId: 11, kg: 559000, price: 100, cost: 103.8, target: 18.8 },
              { date: '2026-11-16', cust: 'Syngenta Pakistan', cat: 'wl', grp: 'White label', brand: 'Enrich', pack: 25, packId: 21, kg: 472000, price: 100, cost: 74, target: 19.5 }],
      recipes: [], pending: [], reapprovals: [], proposals: [], listRevisions: [], settingRequests: [], targetRequests: [], checks: [], actuals: [], imports: [], notices: [], open: [], listItems: [], rates: [], materials: [], packingItems: [], packingBills: [], rules: [], freight: [], wlLists: {} };
    E('ST = window.__ST; FIX = null');
    const L = JSON.parse(E("JSON.stringify((({ C, S, G, atC, low, sh, P }) => ({ C, S, G, atC, low, sh, P: P.map(x => ({ name: x.name, low: x.low, sh: x.sh, t: x.t })) }))(mixLadder(ST.sales, r => r.cost)))"));
    const near = (a, b) => Math.abs(a - b) < 1000;
    ok(near(L.atC, 22166500) && near(L.low, 2453000) && near(L.sh, 9565000) && near(L.G, 10147000), 'the ladder adds up: 22.17M - 2.45M - 9.57M = 10.15M: ' + JSON.stringify([L.atC, L.low, L.sh, L.G].map(Math.round)));
    ok(near(L.atC - L.low - L.sh, L.G), 'GP at the company target - agreed targets - below own target = GP made, exactly');
    const n = L.P.find(x => x.name === 'Naya S Urea'), e = L.P.find(x => x.name === 'Enrich');
    ok(near(n.low, 1509300) && near(n.sh, 12633200) && near(e.low, 944000) && near(e.sh, -3068000), 'by product: Naya low target 1.51M, below its own target 12.63M; Enrich 0.94M, above its own 3.07M');
    // on the client page, Margin tab
    E("scr = 'clients'; cl = { kind: 'wl', page: 'Syngenta Pakistan', ctab: 'margin' }; renderPage()");
    const box = () => doc.querySelector('.ladbox'); const t = box() ? box().textContent.replace(/\s+/g, ' ') : '';
    ok(box() && /Where the gap comes from/.test(t), 'the client page shows the ladder');
    ok(/GP at the company target, 21\.5%\s*Rs 22\.17M/.test(t) && /Less: targets agreed below the company target\s*− Rs 2\.45M/.test(t) && /GP at the agreed targets, 19\.1%\s*Rs 19\.71M/.test(t) && /Less: products below their own target\s*− Rs 12\.63M/.test(t) && /Plus: products above their own target\s*Rs 3\.07M/.test(t) && /GP made, 9\.8%\s*Rs 10\.15M/.test(t), 'the ladder lines, as drawn: ' + t.slice(0, 600));
    const pr = [...box().querySelectorAll('tbody tr')]; ok(pr.length === 1 && /Naya S Urea/.test(pr[0].textContent) && pr[0].classList.contains('fix-red'), 'What pulls GP down: Naya S Urea, red (below its own target); Enrich does not pull down');
    ok(!box().querySelector('#mixa'), 'review (1): the COO approves the amount, so he has no box to send it');
    E("ST.me = { ...ST.me, admin: false, role: 'cfo', actions: ST.me.actions.filter(a => a !== 'price.approve') }; renderPage()"); ok(doc.querySelector('.ladbox #mixa') && doc.querySelector('.ladbox [data-mixa]'), 'the CFO can send the amount to the COO');
    E("ST.me = { ...ST.me, admin: true, role: 'coo', actions: ST.me.actions.concat(['price.approve']) }; renderPage()");
    // the Approvals line, with an amount set
    ok(E('mixJobs().length') === 0, 'no amount set: no Approvals line');
    E("ST.settings.push({ k: 'mix_alert_rs', v: '500000' })");
    ok(E("mixJobs().map(x => x.name).join()") === 'Naya S Urea,Enrich', 'amount 500,000: Naya 1.51M and Enrich 0.94M a month name themselves');
    const J = E("JSON.stringify(jobs0().filter(j => /agreed target/.test(j.t)).map(j => j.t + ' || ' + j.d))"); ok(/2 agreed targets cost more than Rs 500,000 a month/.test(J) && /Naya S Urea \(Syngenta Pakistan\), Rs 1\.51M against the company target of 21\.5%, at 18\.8%/.test(J), 'the Approvals line names the products: ' + J.slice(0, 300));
    E("cl.ctab = 'margin'; renderPage()"); const en = [...doc.querySelectorAll('.ladbox tbody tr')]; const er = en.find(r => /Enrich/.test(r.textContent));
    ok(en.length === 2 && er && er.classList.contains('fix-amber') && /its target costs Rs 944,000 a month/.test(er.textContent), 'review (2): a product Approvals names is in the table too, amber, though above its own target: ' + en.map(r => r.textContent.replace(/\s+/g, ' ').slice(0, 80)).join(' | '));
    E("ST.settings.find(s => s.k === 'mix_alert_rs').v = '0'; renderPage()"); ok(!doc.querySelector('.ladbox tr.fix-amber') && E('mixJobs().length') === 0, 'review (4): 0 is off: no amber mark, no Approvals line');
    E("ST.settings.find(s => s.k === 'mix_alert_rs').v = '500000'");
    E("ST.settings.find(s => s.k === 'mix_alert_rs').v = '2000000'"); ok(E('mixJobs().length') === 0, 'amount 2,000,000: none');
    // review (3): the client page counts a sale's list freight, as Margin does
    E("ST.sales[0].lfr = 4; renderPage()"); { const t2 = doc.querySelector('.ladbox').textContent.replace(/\s+/g, ' '); ok(/GP made, 7\.7%\s*Rs 7\.91M/.test(t2), 'freight Rs 4 a kg on 559,000 kg takes Rs 2.24M off the GP made: ' + (t2.match(/GP made[^R]*Rs [\d.]+M/) || [])[0]); } E('delete ST.sales[0].lfr');
    // on Margin
    E("scr = 'margin'; nm.init = true; nm.per = '2026-11'; nm.grp = 'all'; nm.drill = null; renderPage()"); ok(doc.querySelector('.ladbox') && /Syngenta Pakistan/.test(doc.querySelector('.ladbox').textContent), 'Margin shows the ladder with each product\'s client');
    ok(!/\$\{|undefined|NaN/.test(doc.querySelector('.ladbox').innerHTML), 'clean');
  } catch (e) { fail++; console.log('FAIL crashed: ' + e.message); }
  console.log(`page-222: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 300);

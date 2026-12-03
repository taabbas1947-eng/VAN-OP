// D-230 (3 Dec 2026): fixes from the live review of Setup (Tahir: "Yes, fix them"). From O2S shows the sales C2M could not
// place and the field mapping; the change record names cost changes, price list packages, list rows and the people in plain
// words; Clients' distributor and dealer lines; Products and variants' list names; Monthly checks' month and materials;
// the developer note for Ahmer is out of System documentation. Run: node apps/c2m/tests/page-230.test.js
const fs = require('fs'), path = require('path'); const { JSDOM, html: PAGE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const html = fs.readFileSync(process.argv[2] || PAGE, 'utf8');
const JS = fs.readFileSync(path.join(__dirname, '..', 'c2m.js'), 'utf8'), RT = fs.readFileSync(path.join(__dirname, '..', 'c2m-routes.js'), 'utf8');
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.scrollTo = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); } });
const w = dom.window; const E = s => w.eval(s);
setTimeout(() => {
  try {
    E(`ST = { today: '2026-12-03', me: { role: 'coo', admin: true, label: 'COO', actions: ['see.cost', 'see.margin', 'see.products', 'see.price', 'o2s.sync', 'customer.edit', 'client.add', 'actuals.enter'], nav: ['setup'], more: [], user: 'tahir', name: 'Tahir' },
      settings: [{ k: 'conv_budget_month', v: '9835246' }], products: [{ id: 1, brand: 'Bio Dividend', customer: 'VAN brand (all channels)', customerId: 9, soldPer: 'L', channel: 'VAN brand', grp: 'VAN brand', packs: [{ id: 11, size: 1, unit: 'L', cost: { total: 100 }, approvedCost: 100, costGaps: [] }] }],
      customers: [{ id: 5, name: 'BKK', grp: 'Both', segment: 'Distributor', priceRule: 'time', o2sNames: 'BKK' }, { id: 6, name: 'Excel Chemical', grp: 'VAN brand', segment: 'Distributor', region: 'Sindh', priceRule: 'list', o2sNames: 'Excel Chemical' }],
      sales: [{ date: '2026-11-10', cust: 'BKK', cat: 'dist', grp: 'VAN brand', kg: 10, price: 100 }, { date: '2026-11-10', cust: 'Excel Chemical', cat: 'dist', grp: 'VAN brand', kg: 10, price: 100 }],
      unmatched: [{ cust: 'LCI', brand: 'Ferti Huma', pack: 8, grp: 'White label', kg: 24008, rs: 3241080 }], fieldMap: [{ source_field: 'po.customer', c2m_field: 'client', rule_text: 'by O2S name' }],
      lastSync: { finished_at: '2026-12-03 06:04:00', trucks: 381, po_lines: 300, issues_json: '[]' }, actuals: [{ month: '2026-10', actual_labour: 2075437, actual_foh: 7351676 }],
      people: [{ username: 'ali', name: 'Muhammad Ali' }, { username: 'irfan', name: 'Muhammad Irfan' }], recipes: [], pending: [], reapprovals: [], proposals: [], listRevisions: [], settingRequests: [], targetRequests: [], checks: [], notices: [], listItems: [], rates: [] }; _pi = null;`);
    const main = () => w.document.querySelector('main').innerHTML;
    // (1) From O2S shows the sales with no pack and the field mapping
    E("scr = 'setup'; nsu = 'record'; nsuPart.record = 'o2s'; renderPage()"); let h = main();
    ok(/Sales C2M could not place: 1/.test(h) && /Ferti Huma 8/.test(h) && /3,241,080/.test(h), '(1) the sales with no cost are listed on From O2S');
    ok(/Field mapping: O2S to C2M/.test(h) && /po\.customer/.test(h), '(1) the field mapping is shown');
    ok(!/are kept in Setup, Record and checks, From O2S/.test(h), '(1) the page no longer points to itself');
    // (2) the change record
    E(`aud.data = { total: 3, rows: [{ at: '2026-12-03 06:04:00', by: 'c2m-auto', byName: 'C2M, daily O2S pull', entity: 'sync', action: 'pull', item: null, why: 'Daily pull', what: 'O2S data pulled' }], people: [{ u: 'ali', n: 'Muhammad Ali' }, { u: 'irfan', n: 'Muhammad Irfan' }, { u: 'c2m-auto', n: 'C2M, daily O2S pull' }] }; aud.busy = false; nsuPart.record = 'audit'; renderPage()`); h = main();
    ok(/>Muhammad Ali</.test(h) && />Muhammad Irfan</.test(h), '(2) the Who filter shows full names, so 2 Muhammads are told apart');
    ok(/<td>C2M, daily O2S pull<\/td>/.test(h), '(2) the daily pull says who it is');
    ok(/cost_pending: 'Cost change'/.test(RT) && /list_bundle: 'Price list package'/.test(RT), '(2) cost changes and price list packages have names');
    ok(/costs: \[[^\]]*'cost_pending'/.test(RT) && /prices: \[[^\]]*'list_bundle'/.test(RT), '(2) and are filed under Costs and Prices');
    ok(/approve_urgent: 'approved at once'/.test(RT) && /printed_mrp: '[^']+'/.test(RT) && /one_price: '[^']+'/.test(RT), '(2) their actions in words');
    ok(/case 'list_price': \{/.test(RT) && /case 'cost_pending':/.test(RT) && /case 'list_bundle':/.test(RT), '(2) list rows, cost changes and packages name their item');
    ok(/'c2m-auto' \? 'C2M, daily O2S pull'/.test(RT) && /'Data correction by IT, ' \+ u/.test(RT) && /u === 'import' \? 'Import from the cost sheets'/.test(RT), '(2) the server names the daily pull, the import and each migration');
    ok(/\$\{r\.label\} from \$\{/.test(RT), '(2) a setting request reads from X to Y');
    // (3) Clients: a distributor line
    E("nsu = 'clients'; nsuPart.clients = 'lines'; renderPage()"); const rows = [...w.document.querySelectorAll('#cltab tbody tr')].map(r => [...r.cells].map(c => c.textContent.trim()));
    const bd = rows.find(r => r[0].startsWith('BKK') && /Distributor/.test(r[1])), ex = rows.find(r => r[0].startsWith('Excel'));
    ok(bd && bd[5] === 'Price list', '(3) BKK as a distributor buys on the price list: ' + (bd && bd[5]));
    ok(bd && ex && !/no products yet/.test(bd[2] + ex[2]), '(3) a distributor line does not say no products yet');
    ok(rows.some(r => r[0].startsWith('BKK') && /White label/.test(r[1]) && /Time-based/.test(r[5])), '(3) BKK\'s white label line keeps Time-based');
    // (4) Products and variants
    ok(/ls\.join\(' and '\)/.test(JS), '(4) 2 lists that print the same are joined with and');
    ok(!/none: the lists print none/.test(JS), '(4) no "the lists print none"');
    // (5) Monthly checks
    E("nsu = 'record'; nsuPart.record = 'checks'; renderPage()"); h = main();
    ok(/<td>Oct 2026<\/td>/.test(h) && !/<td>2026-10<\/td>/.test(h), '(5) the month in words');
    ok(/g\.grade && g\.grade !== 'Standard' \? ', ' \+ g\.grade : ''/.test(JS.slice(JS.indexOf('function topRates'), JS.indexOf('function topRates') + 900)) && /replace\(\/ Standard\$\/, ''\)/.test(JS), '(5) no "Standard" after a material');
    // (6) docs
    const D = p => path.join(__dirname, '..', 'docs', p);
    ok(!fs.existsSync(D('13-handoff-landing-page-speed.md')) && fs.existsSync(path.join(__dirname, '..', 'HANDOFF-landing-page-speed.md')), '(6) the developer note left System documentation');
    const doc = f => fs.readFileSync(D(f), 'utf8');
    ok(/D-230/.test(doc('06-decisions.md')) && /D-230/.test(doc('03-system-logic.md')) && /2026-12-03n/.test(doc('08-release-notes.md')) && /page-230/.test(doc('12-tests-issues-assumptions.md')) && /ver: '2026-12-03n'/.test(JS), '(6) docs and What\'s changed record D-230');
  } catch (e) { fail++; console.log('FAIL crashed: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
  console.log(`page-230: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 300);

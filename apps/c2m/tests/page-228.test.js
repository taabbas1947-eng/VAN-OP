// D-228 (3 Dec 2026): fixes from the live review of Costs. Freight is not "needs attention" while no product uses it;
// Next week's costs is Recent cost changes and says no Monday; the go-live text has no Monday wait; Month end's change list
// names things and says Rs and dates; the labour and FOH certificate is the CFO's (Tahir: "CFO only"), page and server.
// Run: node apps/c2m/tests/page-228.test.js
const fs = require('fs'), path = require('path'); const { JSDOM, html: PAGE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const html = fs.readFileSync(process.argv[2] || PAGE, 'utf8');
const JS = fs.readFileSync(path.join(__dirname, '..', 'c2m.js'), 'utf8'), RT = fs.readFileSync(path.join(__dirname, '..', 'c2m-routes.js'), 'utf8');
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.scrollTo = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); } });
const w = dom.window; const E = s => w.eval(s);
const prod = (id, brand, customer, channel) => ({ id, brand, customer, soldPer: 'kg', channel, grp: channel === 'VAN brand' ? 'VAN brand' : 'White label', packs: [{ id: id * 10, size: 25, unit: 'kg', billId: 1, cost: { total: 110, materials: 110 }, approvedCost: 100, costGaps: [] }], target: 23 });
const base = (me, extra) => Object.assign({ today: '2026-12-03', me, settings: [{ k: 'reapprove_pct', v: '3' }], golive: { on: false, until: '2026-11-30' }, weekly: { ready: true, monday: true, noWait: true, next: '2026-12-07' },
  lf: { ready: true, since: '2026-11', from: '2026-11-17', rates: [{ kind: 'labour', name: 'Low', label: 'Labour rate Low', rsPerKg: 5, validFrom: '2026-11-17', history: [] }, { kind: 'foh', name: 'Low', label: 'FOH rate Low', rsPerKg: 15, validFrom: '2026-11-17', history: [] }], picks: [{ id: 24, labour: 'Low', foh: 'Low', lSet: false, fSet: false }] },
  products: [prod(24, 'Enroot', 'Maxim Agri', 'White label')], recipes: [], pending: [], reapprovals: [], proposals: [], listRevisions: [], settingRequests: [], targetRequests: [], checks: [], actuals: [], imports: [],
  notices: [], sales: [], open: [], rates: [{ gradeId: 1, rate: 10 }], materials: [], listItems: [], packingItems: [{ id: 29, name: 'Inner 24 x 36 (50 Kg)', kind: 'inner', price: 42 }], packingBills: [{ id: 1, name: 'B', lines: [] }], rules: [{ kind: 'labour', name: 'Low', rsPerKg: 5 }, { kind: 'foh', name: 'Low', rsPerKg: 15 }], freight: [] }, extra || {});
const COO = { role: 'coo', admin: true, label: 'COO', actions: ['see.cost', 'see.margin', 'see.products', 'see.price', 'price.approve', 'labour.manage', 'rate.save', 'packing.manage'], nav: ['approvals', 'costs', 'products'], more: [], user: 'tahir', name: 'Tahir' };
const CFO = { role: 'cfo', admin: false, label: 'CFO', actions: ['see.cost', 'see.margin', 'see.products', 'see.price', 'labour.manage', 'rate.save', 'packing.manage'], nav: ['today', 'costs', 'products'], more: [], user: 'yawar', name: 'Yawar' };
const show = (st, part) => { w.__ST = st; E(`ST=window.__ST;_pi=null;scr="costs";cpart=${JSON.stringify(part || null)};renderPage()`); return (w.document.querySelector('main') || w.document.body).innerHTML; };
setTimeout(() => {
  try {
    // (1) freight with no product on it is not "needs attention"
    let h = show(base(COO)); const att = (h.match(/need[s]? attention: ([^<]*)/) || [])[1] || '';
    ok(/Not set up/.test(h) && !/Freight cost/.test(att), '(1) no Dealer or Farmer product: freight is not counted: ' + att);
    h = show(base(COO, { products: [prod(24, 'Enroot', 'Maxim Agri', 'White label'), prod(25, 'Dealer Pack', 'VAN', 'Dealer')] }));
    ok(/Freight cost/.test((h.match(/need[s]? attention: ([^<]*)/) || [])[1] || ''), '(1) a Dealer product: freight with no rate is counted');
    // (2) Recent cost changes, no Monday
    h = show(base(COO));
    ok(/Open recent cost changes/.test(h) && !/next week's costs/i.test(h), '(2) the button: Open recent cost changes');
    const went = [{ id: 9, label: 'Pack · V-Borate 17% 1 kg to no bill', status: 'applied', result: 'Went in.', decidedBy: 'monday', decidedAt: '2026-12-01 14:21:11', by: 'yawar' }, { id: 10, label: 'Rate · X', status: 'applied', result: 'Went in.', decidedBy: 'c2m', decidedAt: '2026-12-02 10:00:00', by: 'yawar' }, { id: 8, label: 'Bill · Y', status: 'applied', result: 'Went in.', decidedBy: 'tahir', decidedAt: '2026-12-01 13:45:10', by: 'yawar' }];
    h = show(base(COO, { pending: went }), 'next');
    ok(/Recent cost changes/.test(h) && !/Monday/.test(h), '(2) the page: Recent cost changes, no Monday anywhere: ' + ((h.match(/[^>]{0,40}Monday[^<]{0,40}/) || [])[0] || ''));
    ok((h.match(/put in by C2M/g) || []).length === 2 && /approved by Tahir/.test(h) && !/approved by c2m/i.test(h), '(2) a change C2M put in says so; a COO approval names him');
    // (3) the go-live window text
    h = show(base(COO)); ok(/Open the go-live window/.test(h) && !/Monday wait|urgent approval/.test(h), '(3) the go-live text names no Monday wait and no urgent approval');
    // (4) Month end's change list in words
    E('ST=window.__ST'); const mc = c => E(`meChange(${JSON.stringify(c)})`);
    let r = mc({ entity: 'lf_rate', entityId: 'labour:Low', action: 'save', old: '{"rsPerKg":null,"validFrom":"2026-11-01"}', new: '{"rsPerKg":20,"validFrom":"2026-11-17"}' });
    ok(r && r.what === 'Labour rate Low saved' && r.from === 'empty from 1 Nov 2026' && r.to === 'Rs 20.00 from 17 Nov 2026', '(4) a labour rate: ' + JSON.stringify(r));
    r = mc({ entity: 'lf_pick', entityId: '24:foh', action: 'save', old: '{"name":"Low"}', new: '{"name":"High","validFrom":"2026-11-17"}' });
    ok(r && r.what === 'Enroot for Maxim Agri moved to another FOH rate' && r.from === 'Low' && r.to === 'High from 17 Nov 2026', '(4) a product moved, named: ' + JSON.stringify(r));
    r = mc({ entity: 'packing_rate', entityId: '29', action: 'save', old: '66.67', new: '42' });
    ok(r && r.what === 'Packing price of Inner 24 x 36 (50 Kg) saved' && r.from === 'Rs 66.67' && r.to === 'Rs 42.00', '(4) a packing price, the item named: ' + JSON.stringify(r));
    r = mc({ entity: 'packing_bill', entityId: '2', action: 'update', old: '{"name":"A","lines":[{"itemId":9,"level":"primary","pieces":"1.0000","packsPerOuter":null}]}', new: '{"name":"A","lines":[{"itemId":9,"level":"primary","pieces":1,"packsPerOuter":null},{"itemId":28,"level":"primary","pieces":1,"packsPerOuter":null}]}' });
    ok(r && r.from === 'A' && r.to === 'A, items changed', '(4) a bill, same name, items changed: ' + JSON.stringify(r));
    r = mc({ entity: 'packing_bill', entityId: '2', action: 'update', old: '{"name":"A","lines":[{"itemId":9,"level":"primary","pieces":"1.0000","packsPerOuter":null}]}', new: '{"name":"A","lines":[{"itemId":9,"level":"primary","pieces":1,"packsPerOuter":null}]}' });
    ok(r && r.to === 'A, unchanged', '(4) 1.0000 and 1 are the same: ' + JSON.stringify(r));
    ok(mc({ entity: 'price', entityId: '1', action: 'save', old: '1', new: '2' }) === null, '(4) other kinds keep the plain words');
    ok(/meChange\(c\)/.test(JS.slice(JS.indexOf('const s4 = '), JS.indexOf('const s4 = ') + 2500)), '(4) Month end uses it');
    // (5) the certificate is the CFO's
    h = show(base(COO), 'labour'); ok(/Certificate for Nov 2026/.test(h) && !/data-lfcert/.test(h), '(5) the COO sees the certificate line, no buttons');
    h = show(base(CFO), 'labour'); ok(/data-lfcert="no_change"/.test(h), '(5) the CFO has the buttons');
    ok(/kind === 'lf_cert' && req\.c2m\.admin\) throw/.test(RT), '(5) the server refuses the COO too');
    // (6) docs
    const doc = f => fs.readFileSync(path.join(__dirname, '..', 'docs', f), 'utf8');
    ok(/D-228/.test(doc('06-decisions.md')) && /D-228/.test(doc('03-system-logic.md')) && /2026-12-03l/.test(doc('08-release-notes.md')) && /page-228/.test(doc('12-tests-issues-assumptions.md')) && /ver: '2026-12-03l'/.test(JS), '(6) docs and What\'s changed record D-228');
  } catch (e) { fail++; console.log('FAIL crashed: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
  console.log(`page-228: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 300);

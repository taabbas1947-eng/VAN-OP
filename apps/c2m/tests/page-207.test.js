// D-207 (2 Dec 2026): the Printed MRP is the last column of the master price table, typed; Review and send will not send a price above
// it; the Recommended MRP buttons are gone; lists 1 and 2 print the MRP printed on the pack; Guide and What's changed.
// Run: node apps/c2m/tests/page-207.test.js
const fs = require('fs'); const { JSDOM, html: PAGE, fixture: FIXTURE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const dom = new JSDOM(fs.readFileSync(PAGE, 'utf8'), { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); w.scrollTo = () => {}; } });
const w = dom.window; const E = s => w.eval(s);
const frag = h => { const d = w.document.createElement('div'); d.innerHTML = h; return d; };
setTimeout(async () => {
  try {
    w.eval(fs.readFileSync(FIXTURE, 'utf8'));
    E(`ST = window.__STF; _pi = null; ST.today = '2026-12-02'; ST.m019 = true; ST.m020 = true; ST.reviews = []; ST.proposals = []; ST.pending = [];
      window.__CFO = { role: 'cfo', admin: false, label: 'CFO', user: 'yawar', name: 'Yawar', actions: ['see.cost', 'see.margin', 'see.products', 'see.price', 'price.propose', 'list.revise', 'pricedoc.all'], nav: ['approvals', 'clients', 'margin', 'costs'], more: ['setup', 'guide'] };
      ST.products.push({ id: 900, brand: 'Vital Urea', customer: 'VAN brand (all channels)', customerId: 99, grp: 'VAN brand', channel: 'VAN brand', soldPer: 'kg', target: 25, recipeState: 'approved', packs: [{ id: 5001, size: 25, cost: { total: 40, materials: 30, packing: 3, conversion: 5, freight: 2 }, approvedCost: 40 }] });
      ST.listItems = [{ id: 1, list: 'dist', data: { p: 'Vital Urea', pack: '25 kg', packId: 5001, now: 1250 } }, { id: 2, list: 'dealer', data: { p: 'Vital Urea', pack: '25 kg', packId: 5001, nsv: 1300 } }, { id: 3, list: 'farmer', data: { p: 'Vital Urea 25 kg', packId: 5001, pb: 1400, sn: 1450, snc: 1490, pmrp: 1500 } }];
      ST.listRevisions = []; ST.docsState = { docs: [], lists: {} }; ST.me = __CFO; ncp.mx = {}; ncp.mxReason = 'Urea up'; _pi = null; 0`);
    // 1. The column
    let h = frag(E("ncpVan('')"));
    const ths = [...h.querySelectorAll('.vgrid thead th')].map(x => x.textContent.replace(/\s+/g, ' ').trim());
    ok(ths.length === 8 && /Printed MRP/.test(ths[7]), 'the Printed MRP is the last column, after the 5 lists: ' + ths.join(' | '));
    const inp = h.querySelector('[data-ncp-mx="5001|farmer|pmrp"]'); ok(inp && inp.value === '1500', 'D-238: its cell is typed, filled with the MRP of today (a higher one goes with the prices): ' + (inp && inp.value));
    const cells = [...h.querySelectorAll('.vgrid tbody tr')[0].querySelectorAll('td')]; ok(!/GP/.test(cells[7].textContent), 'the MRP has no GP');
    ok(!h.querySelector('[data-revonly="mrp"]') && !/Recommended MRP/.test(h.textContent), 'the Recommended MRP buttons are gone');
    // 2. The control: a price above the MRP cannot be sent
    E(`ncp.mx = { '5001|farmer|snc': '1520' }; 0`);
    h = frag(E('mxReviewBody()')); ok(/Cannot be sent/.test(h.textContent) && /Farmer, Sindh credit Rs 1,520 above its MRP Rs 1,500/.test(h.textContent), 'Review and send names the price above the MRP: ' + h.textContent.slice(0, 400));
    ok(h.querySelector('[data-ncp-mxsend]').disabled, 'Send to the COO is off');
    E(`ncp.mx = { '5001|dist|now': '1450' }; 0`); h = frag(E('mxReviewBody()')); ok(/Distributor and dealer, with FED Rs 1,522.5 above its MRP Rs 1,500/.test(h.textContent), 'list 1 is compared with FED: ' + h.textContent.slice(0, 300));
    E(`ncp.mx = { '5001|farmer|snc': '1520', '5001|farmer|pmrp': '1550' }; 0`); h = frag(E('mxReviewBody()'));
    ok(!/Cannot be sent/.test(h.textContent) && !h.querySelector('[data-ncp-mxsend]').disabled && /Printed MRP/.test(h.textContent), 'raising the MRP in the same send lets it go, the MRP shown as a change');
    { let sent = null; E('window.__api0 = api'); w.api = (u, b) => { if (/revise/.test(u)) sent = { u, b }; return Promise.resolve({ ok: true, bundle: 1, lists: 1, rows: 1 }); };
      const pan = w.document.createElement('div'); w.document.body.appendChild(pan); const show = () => { pan.innerHTML = E('mxReviewBody()'); };
      E(`ncp.mx = { '5001|farmer|snc': '1520' }; 0`); show(); await E('ncpMxSend0(null)'); ok(sent == null && /above the MRP printed on the pack/.test(w.document.getElementById('toast').textContent), 'the send itself refuses too, saying why: ' + w.document.getElementById('toast').textContent);
      E(`ncp.mx = { '5001|farmer|snc': '1520', '5001|farmer|pmrp': '1550' }; 0`); show(); await E('ncpMxSend0(null)').catch(() => {}); if (!sent) console.log('toast: ' + w.document.getElementById('toast').textContent);
      ok(sent && sent.b && JSON.stringify(sent.b.lists.farmer) === JSON.stringify([{ id: 3, wasPack: 5001, values: { snc: 1520, pmrp: 1550 } }]), 'the MRP goes in the same send, on the farmer row: ' + JSON.stringify(sent && sent.b && sent.b.lists));
      E('api = window.__api0'); }
    // 3. Lists 1 and 2 print the MRP printed on the pack
    ok(E("JSON.stringify(FIELDS.dist.find(f => f[0] === 'mrp'))") === JSON.stringify(['mrp', 'MRP printed on the pack', 0]) && E("FIELDS.dealer.find(f => f[0] === 'mrp')[1]") === 'MRP printed on the pack' && E("FIELDS.dealer.find(f => f[0] === 'mrp')[2]") === 0, 'D-220: lists 1 and 2 keep the printed MRP as a field, off unless picked (a document issued before reprints as issued)');
    ok(E("printMrp({ snc: 1490, pmrp: 1600 }).mrp") === 1600 && E("printMrp({ snc: 1490 }).mrp") === 1500, 'the page reads the typed MRP first, as the server');
    // 4. Guide and What's changed
    const G = E('JSON.stringify(GUIDE_JOBS())'); ok(/"j":"Set a printed MRP"/.test(G) && /cannot be sent: lower it, or type a higher MRP in the last column in the same send/.test(G) && /waits for the COO and takes effect with the price \(D-238\)/.test(G), 'Guide: a higher MRP goes with the price and waits for the COO (D-238); a lower one on Printed MRP');
    ok(E("(CHANGELOG.find(c => c.ver === '2026-12-02b') || { items: [] }).items.length") === 2 && E("CHANGELOG.findIndex(c => c.ver === '2026-12-02b')") === E("CHANGELOG.findIndex(c => c.ver === '2026-12-02c')") - 1, "What's changed: 2026-12-02b, before 02c");
  } catch (e) { fail++; console.log('FAIL crashed: ' + (e && e.stack || e)); }
  console.log(`page-207: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 50);

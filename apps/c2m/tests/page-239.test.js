// D-239 (Tahir, 17 Dec 2026: "Yes, add it"): a distributor, dealer (Sindh) or white label list shown or printed without the Pack size
// column adds the pack to the product name ("Vital Potash 5 kg", "Vital Potash 20 kg"), as the farmer lists do; with Pack size the
// name and the pack stay apart. This draws the real page preview (plDoc, step "Check the document" on Price lists) and compares its
// product names with the names the PDF prints for the same rows (c2m-pricelist.js), so the preview and the PDF agree.
// Run: node apps/c2m/tests/page-239.test.js (needs jsdom, no database)
const fs = require('fs'), path = require('path'); const { Writable } = require('stream');
const { JSDOM, html: PAGE, fixture: FIXTURE } = require('./_page.js');
const PDFDocument = require('pdfkit'); const PL = require(path.join(__dirname, '..', 'c2m-pricelist.js'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const dom = new JSDOM(fs.readFileSync(process.argv[2] || PAGE, 'utf8'), { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.scrollTo = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); } });
const w = dom.window; const E = s => w.eval(s);

const DIST = [{ p: 'Vital Potash', d: 'K2O 50%', pack: '5 kg', now: 1200, prev: 1200, fed: 1260 }, { p: 'Vital Potash', d: 'K2O 50%', pack: '20 kg', now: 4500, prev: 4500, fed: 4725 }, { p: 'Old Mix 10 kg', d: 'x', pack: '10 kg', now: 900, prev: 900, fed: 945 }];
const DEALER = [{ p: 'Vital Potash', d: 'K2O 50%', pack: '5 kg', net: 1150, netfed: 1207.5 }, { p: 'Vital Potash', d: 'K2O 50%', pack: '20 kg', net: 4400, netfed: 4620 }];
const FARMER = [{ p: 'Nutrivant K 25 kg', d: 'K2O 50%', pb: 9000, sn: 9100, snc: 9300 }, { p: 'Nutrivant K 10 kg', d: 'K2O 50%', pb: 3800, sn: 3850, snc: 3900 }];
const WL = { name: 'Client A', rule: 'time', rows: [{ packId: 1, brand: 'Client Gold', spec: 'NPK', pack: '25 kg', size: 25, cur: 180, prev: 175 }, { packId: 2, brand: 'Client Gold', spec: 'NPK', pack: '500 g', size: 0.5, cur: 400, prev: null }] };

// The product names in the preview's table, in order (the product column follows Sr)
const names = a => { const h = E(`plDoc('${a}')`); const d = new w.DOMParser().parseFromString('<table>' + h.slice(h.indexOf('<thead>'), h.indexOf('</tbody>') + 8) + '</table>', 'text/html');
  const head = [...d.querySelectorAll('thead th')].map(th => th.textContent.trim()); const i = head.indexOf('Product');
  return { head, raw: h, rows: [...d.querySelectorAll('tbody tr')].filter(r => !r.classList.contains('lgh')).map(r => (r.cells[i] ? r.cells[i].textContent.replace(/\u00a0/g, ' ').trim() : '')) }; };
const pick = (a, withPack) => { const p = {}; PL.fieldsFor(a).forEach(f => { p[f[0]] = f[0] === 'pack' ? withPack : !!f[2]; }); return JSON.stringify(p); };
// The product names the PDF draws for the same rows and fields
const text0 = PDFDocument.prototype.text; let drawn = [];
PDFDocument.prototype.text = function (s, ...a) { if (typeof s === 'string') drawn.push(s.replace(/\u00a0/g, ' ')); return text0.call(this, s, ...a); };
const pdfDrawn = (a, data, picked) => new Promise((res, rej) => { drawn = []; const sink = new Writable({ write(c, e, cb) { cb(); } }); sink.setHeader = () => {}; sink.on('finish', () => res(drawn.slice())); sink.on('error', rej); try { PL.pdf(sink, a, data, picked, {}, {}); } catch (e) { rej(e); } });

setTimeout(async () => {
  try {
    w.eval(fs.readFileSync(FIXTURE, 'utf8'));
    E(`ST = window.__STF; _pi = null; ST.today = '2026-12-17'; ST.me = { role: 'cfo', admin: false, label: 'CFO', user: 'yawar', name: 'Yawar Hussain', actions: ['see.price', 'pricedoc.all', 'list.revise'], nav: ['pricelists'], more: [] };
      ST.lists = { issued: '2026-12-01', till: null, dates: {}, dist: ${JSON.stringify(DIST)}, dealer: ${JSON.stringify(DEALER)}, farmer: ${JSON.stringify(FARMER)} };
      ST.wlLists = { 'Client A': ${JSON.stringify(WL)} }; PLB.client = 'Client A'; PLB.eff = null; PLB.reasons = {}; 0`);
    const data = { dist: { list: DIST }, dealer: { list: DEALER }, wl: { wl: WL.rows, addressee: 'Client A', rule: 'time' }, farmer_pb: { list: FARMER } };
    const want = { dist: ['Vital Potash 5 kg', 'Vital Potash 20 kg', 'Old Mix 10 kg'], dealer: ['Vital Potash 5 kg', 'Vital Potash 20 kg'], wl: ['Client Gold 25 kg', 'Client Gold 500 g'], farmer_pb: ['Nutrivant K 25 kg', 'Nutrivant K 10 kg'] };
    const apart = { dist: ['Vital Potash', 'Vital Potash', 'Old Mix 10 kg'], dealer: ['Vital Potash', 'Vital Potash'], wl: ['Client Gold', 'Client Gold'], farmer_pb: ['Nutrivant K', 'Nutrivant K'] };
    for (const a of ['dist', 'dealer', 'wl', 'farmer_pb']) {
      // (1) without Pack size: the preview shows the pack in the name, no Pack size column
      E(`PLB.aud = '${a}'; PLB.pick = { '${a}': ${pick(a, false)} }; 0`); let n = names(a);
      ok(!n.head.includes('Pack size') && JSON.stringify(n.rows) === JSON.stringify(want[a]), `(1) ${a} preview without Pack size: ${JSON.stringify(n.rows)}`);
      ok(n.raw.includes(want[a][0].replace(/ (\S+)$/, '\u00a0$1')), `(1) ${a} preview: the size never breaks across 2 lines (non-breaking space)`);
      // (2) the PDF of the same rows and fields prints the same names
      const picked = PL.fieldsFor(a).filter(f => f[0] !== 'pack' && f[2]).map(f => f[0]);
      const d = await pdfDrawn(a, { ref: 'VAN/PL/T', date: '2026-12-17', eff: '2026-12-17', fedPct: 5, ...data[a] }, picked);
      ok(want[a].every(x => d.includes(x)) && !d.includes(apart[a][0]),`(2) ${a}: the PDF prints the same names as the preview`);
      // (3) with Pack size: the preview shows the name and the pack apart, as before
      E(`PLB.pick = { '${a}': ${pick(a, true)} }; 0`); n = names(a);
      ok(n.head.includes('Pack size') && JSON.stringify(n.rows) === JSON.stringify(apart[a]), `(3) ${a} preview with Pack size: ${JSON.stringify(n.rows)}`);
    }
    // (4) the What's changed entry names the ruling for the people who make the lists
    const cl = E("JSON.stringify((CHANGELOG.find(c => c.ver === '2026-12-17a') || { items: [] }).items.map(i => i.t))");
    ok(/distributor/i.test(cl) && /white label/i.test(cl) && /Pack size/.test(cl), "(4) What's changed 2026-12-17a covers the distributor, dealer and white label lists");
  } catch (e) { fail++; console.log('ERROR ' + (e && e.stack || e)); }
  PDFDocument.prototype.text = text0;
  console.log(`page-239: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 200);

// D-237 (Tahir, 7 Dec 2026): the Printed MRP table. Worked MRP beside the printed one; the CFO or the COO sets it with no approval,
// never below a list price (the lowest allowed shows in the box); the price grid shows the printed MRP read only.
// Run: node apps/c2m/tests/page-237.test.js
const fs = require('fs'); const path = require('path'); const { JSDOM, html: PAGE, fixture: FIXTURE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const dom = new JSDOM(fs.readFileSync(process.argv[2] || PAGE, 'utf8'), { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.scrollTo = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); } });
const w = dom.window; const E = s => w.eval(s);
const frag = h => { const d = w.document.createElement('div'); d.innerHTML = h; return d; };
setTimeout(() => {
  try {
    w.eval(fs.readFileSync(FIXTURE, 'utf8'));
    E(`ST = window.__STF; _pi = null; ST.today = '2026-12-07'; ST.people = [{ username: 'yawar', name: 'Yawar Hussain' }];
      window.__CFO = { role: 'cfo', admin: false, label: 'CFO', user: 'yawar', name: 'Yawar Hussain', actions: ['list.revise', 'see.price', 'pricedoc.all'], nav: ['approvals', 'clients', 'pricelists'], more: [] }; ST.me = __CFO;
      MRPT = [{ id: 1, packId: 11, name: 'Vital Urea 25 kg', snc: 6082.5, worked: 6100, basis: 'Sindh credit', workedNext: null, mrp: 6090, floor: 6082.5, floorWord: 'Farmer, Sindh credit', by: 'yawar', at: '2026-12-07 15:10' },
        { id: 2, packId: 12, name: 'Crop Star 20 kg', snc: null, worked: 3000, basis: 'Farmer Punjab (no credit price)', workedNext: 3100, mrp: 3000, floor: 3050, floorWord: 'Farmer, Punjab', by: null, at: null },
        { id: 3, packId: 13, name: 'Nitro Sulfur 25 kg', snc: 4400, worked: 4400, basis: 'Sindh credit', workedNext: null, mrp: 4400, floor: 4400, floorWord: 'Farmer, Sindh credit', by: null, at: null }]; 0`);
    let h = frag(E("vMrp('')")); const t = h.textContent.replace(/\s+/g, ' ');
    ok(/Printed MRP: 3 VAN brand packs on the farmer lists\. 1 printed MRP differs from the worked figure\. 1 pack has a list price above the printed MRP\./.test(t), '(1) the answer line: ' + t.slice(0, 200));
    ok(/rounded up to the next Rs 50/.test(t) && /with no approval, never below a list price/.test(t) && /never changes by itself/.test(t), '(1) how it is worked out and who sets it');
    const rows = [...h.querySelectorAll('tbody tr')]; ok(rows.length === 3 && /Crop Star/.test(rows[0].textContent) && rows[0].classList.contains('fix-red'), '(2) a pack with a list price above its MRP comes first, red');
    ok(/A list price is above it \(Farmer, Punjab Rs 3,050\)/.test(rows[0].textContent) && /Rs 3,100 once the waiting farmer prices are in force/.test(rows[0].textContent) && /Farmer Punjab \(no credit price\)/.test(rows[0].textContent), '(2) it says why, the worked figure after the waiting prices, and its basis: ' + rows[0].textContent.replace(/\s+/g, ' '));
    const vu = rows.find(r => /Vital Urea/.test(r.textContent)); ok(vu && /Rs 10 below worked/.test(vu.textContent) && /Yawar/.test(vu.textContent) && /7 Dec 2026/.test(vu.textContent), '(2) printed 6,090 beside worked 6,100, Rs 10 below, set by Yawar on 7 Dec: ' + (vu && vu.textContent.replace(/\s+/g, ' ')));
    const ns = rows.find(r => /Nitro/.test(r.textContent)); ok(ns && /same as worked/.test(ns.textContent) && /worked out by C2M/.test(ns.textContent), '(2) a pack never changed: same as worked, worked out by C2M');
    const inp = h.querySelector('#mrp-11'); ok(inp && inp.getAttribute('placeholder') === '6,083 or more' && /Lowest allowed: Rs 6,083/.test(inp.getAttribute('title')) && h.querySelector('[data-mrpsave="11"]'), '(3) the box shows the lowest allowed, 6,083, and Save (live check 8 Dec: the hint fits its box): ' + (inp && inp.getAttribute('placeholder')));
    E("ST.me = { ...__CFO, actions: ['see.price'] }; 0"); h = frag(E("vMrp('')")); ok(/for the CFO and the COO/.test(h.textContent) && !h.querySelector('input'), '(4) without the right, no table and no box');
    E('ST.me = __CFO; 0');
    const SRC = fs.readFileSync(path.join(__dirname, '..', 'c2m.js'), 'utf8');
    ok(/data-ncp-tab="mrp">Printed MRP<\/button>/.test(SRC) && /if \(ncp\.tab === 'mrp'\) return vMrp\(T\)/.test(SRC) && /VTABS = \[[^\]]*'mrp'/.test(SRC), '(5) List prices opens Printed MRP; the Guide can go there');
    ok(/if \(f === 'pmrp' && !yw\) return `<td class="r"><span class="num" title="Printed MRP \(D-237\)">/.test(SRC) && /'pmrp', 'Printed MRP, a higher one only'/.test(SRC), '(5) D-238: the master price table takes a higher MRP with the prices again (read only for those who cannot send prices)');
    E(`MRPT[0].mrpNext = 6300; 0`); { const h2 = frag(E("vMrp('')")); ok(/Rs 6,300 with prices not yet in force/.test(h2.textContent), '(5) D-238: an MRP waiting with prices shows on Printed MRP (with the COO, or approved for a later date)'); }
    ok(E("(CHANGELOG.find(c => c.ver === '2026-12-08a') || { items: [] }).items.length") === 2, "(6) What's changed: 2026-12-08a");
    ok(/if \(!\/\^\\d\+\$\/\.test\(v\)\) \{ toast\('Type the new printed MRP in whole rupees, with no decimal point/.test(SRC) && !/data-mrpsave[^\n]*replace\(\/\[\^\\d\]\/g/.test(SRC), '(5) review: a decimal is refused on Save, never stripped');
    ok(/"j":"Set a printed MRP"/.test(E('JSON.stringify(GUIDE_JOBS())')) && !/Give a VAN brand pack a printed MRP/.test(SRC), '(6) Guide: Set a printed MRP replaces the old job');
    ok(E("(CHANGELOG.find(c => c.ver === '2026-12-07g') || { items: [] }).items.length") === 2 && E("CHANGELOG.findIndex(c => c.ver === '2026-12-07g')") === E("CHANGELOG.findIndex(c => c.ver === '2026-12-07f')") + 1, "(6) What's changed: 2026-12-07g, after 07f");
  } catch (e) { fail++; console.log('FAIL crashed: ' + (e && e.stack)); }
  console.log(`page-237: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 300);

// D-231 (Tahir, 7 Dec 2026, option 2): the VAN brand price lists print by nutrient group (Nitrogen, Phosphate, Potash, NPK,
// Secondary nutrients, Micronutrients, Soil amendment), a heading row before each group; in a group the solids first, then the
// liquids, each part in its place order. The same order on the page preview, the master price table, the PDF and the public pages;
// a group and place per VAN brand product in Setup, Products and variants; a Today job for a product with no group.
// Run: node apps/c2m/tests/page-231.test.js
const fs = require('fs'), path = require('path'); const { JSDOM, html: PAGE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const html = fs.readFileSync(process.argv[2] || PAGE, 'utf8');
const D = path.join(__dirname, '..');
const JS = fs.readFileSync(path.join(D, 'c2m.js'), 'utf8'), RT = fs.readFileSync(path.join(D, 'c2m-routes.js'), 'utf8'), PLS = fs.readFileSync(path.join(D, 'c2m-pricelist.js'), 'utf8'), PUB = fs.readFileSync(path.join(D, 'c2m-prices.html'), 'utf8');
const lib = require(path.join(D, 'c2m-lib.js'));
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.scrollTo = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); } });
const w = dom.window; const E = s => w.eval(s);
const GROUPS = JSON.stringify(lib.LIST_GROUPS);
const prod = (id, brand, soldPer, g, o, sizes) => `{ id: ${id}, brand: '${brand}', customer: 'VAN brand (all channels)', customerId: 9, soldPer: '${soldPer}', channel: 'VAN brand', grp: 'VAN brand', listGroup: ${g ? `'${g}'` : 'null'}, listOrd: ${o == null ? 'null' : o}, o2sNames: ['${brand}'], spec: 'x', packs: [${sizes.map((z, i) => `{ id: ${id * 10 + i}, size: ${z}, cost: { total: 10, freight: 0 }, approvedCost: 10 }`).join(', ')}] }`;
const state = m021 => `ST = { today: '2026-12-07', m021: ${m021}, listGroups: ${GROUPS}, me: { role: 'cfo', admin: false, label: 'CFO', user: 'yawar', name: 'Yawar Hussain', actions: ['lists.link', 'see.price', 'see.products', 'see.cost', 'price.propose', 'pricedoc.all', 'list.revise'], nav: ['approvals', 'pricelists', 'products'], more: ['setup', 'guide'] },
  settings: [], fedPct: 5, products: [${prod(1, 'VL-Potash', 'L', 'K', 4, [1])}, ${prod(2, 'Vital Urea', 'kg', 'N', 1, [25])}, ${prod(3, 'Vital Potash', 'kg', 'K', 1, [20, 5])}, ${prod(4, 'Aaa New', 'kg', null, null, [10])}, ${prod(5, 'Green Phosphate', 'kg', 'P', 2, [50])}],
  lists: { issued: '2026-12-01', till: null, dates: {}, dist: [{ p: 'Vital Urea', d: 'N 32%', pack: '25 kg', now: 4950, prev: 4950, fed: 5197.5, g: 'N' }, { p: 'Green Phosphate', d: 'NP', pack: '50 kg', now: 9000, prev: 9000, fed: 9450, g: 'P' }, { p: 'Vital Potash', d: 'NK', pack: '5 kg', now: 1500, prev: 1500, fed: 1575, g: 'K' }, { p: 'Vital Potash', d: 'NK', pack: '20 kg', now: 5000, prev: 5000, fed: 5250, g: 'K' }, { p: 'VL-Potash', d: 'K', pack: '1 L', now: 900, prev: 900, fed: 945, g: 'K' }, { p: 'Aaa New', d: '', pack: '10 kg', now: 100, prev: 100, fed: 105, g: '' }], dealer: [], farmer: [{ p: 'Vital Urea 25 kg', d: 'N 32%', pb: 5400, sn: 5500, snc: 5600, g: 'N' }, { p: 'VL-Potash 1 L', d: 'K', pb: 1100, sn: 1150, snc: 1200, g: 'K' }] },
  listItems: [], listRevisions: [], listOld: [], mrpIssues: [], mrpMissing: [], wlLists: {}, customers: [], sales: [], recipes: [], pending: [], reapprovals: [], proposals: [], settingRequests: [], targetRequests: [], checks: [], notices: [], imports: [], rates: [], materials: [], people: [], grants: [], nameLog: {}, vanOff: [], families: [], rules: [], unmatched: [], poLines: [] };
  _pi = null; _piST = null;`;
setTimeout(() => {
  try {
    E(state(true));
    // (1) the preview rows carry their group, and the preview prints a heading row before each group
    const R = E("plRows('dist')"); ok(R.length === 6 && R.map(r => r._g).join() === 'N,P,K,K,K,', '(1) the distributor rows carry their group: ' + R.map(r => r._g).join());
    ok(E("plRows('farmer_pb')").map(r => r._g).join() === 'N,K' && E("plRows('mrp')").every(r => r._g != null), '(1) the farmer and MRP rows carry it too');
    E("PLB.aud = 'dist'; PLB.eff = '2026-12-07'; PLB.pick = {}"); let h = E("plDoc('dist')");
    const doc = new w.DOMParser().parseFromString('<table>' + h.slice(h.indexOf('<tbody>'), h.indexOf('</tbody>') + 8) + '</table>', 'text/html');
    const tr = [...doc.querySelectorAll('tr')];
    ok(tr.filter(r => r.classList.contains('lgh')).map(r => r.textContent).join('|') === 'Nitrogen|Phosphate|Potash|Not grouped yet', '(1) heading rows in order: ' + tr.filter(r => r.classList.contains('lgh')).map(r => r.textContent).join('|'));
    ok(tr[0].classList.contains('lgh') && !tr[1].classList.contains('lgh') && tr[1].cells[0].textContent === '1' && tr[3].cells[0].textContent === '2', '(1) a heading takes no Sr number: the products count 1, 2, ...');
    ok(tr.find(r => r.classList.contains('lgh')).cells[0].colSpan === E("fieldsFor('dist').filter(f => f[2]).length") + 1, '(1) the heading spans the whole table');
    // (2) the master price table: same order, solids before liquids in a group, packs small to large, the ungrouped last
    const V = E("ncpGrid().van.map(k => k.product.brand + ' ' + k.size)"); ok(V.join('|') === 'Vital Urea 25|Green Phosphate 50|Vital Potash 5|Vital Potash 20|VL-Potash 1|Aaa New 10', '(2) the master table order: ' + V.join('|'));
    E("scr = 'pricelists'; renderPage()"); // no throw on a full page draw
    ok((String(E("ncpVan()")).match(/class="lgh"/g) || []).length === 4, '(2) the master price table has a heading row before each of the 4 groups');
    ok(E("[{ p: { brand: 'Zeta', soldPer: 'kg', listGroup: null }, z: 1 }, { p: { brand: 'Alpha', soldPer: 'L', listGroup: null }, z: 1 }].sort((a, b) => vanCmp(a.p, a.z, b.p, b.z)).map(x => x.p.brand).join()") === 'Alpha,Zeta', '(2) 2 products with no group: A to Z, liquid or not (as lib.masterCmp)');
    // (3) Setup, Products and variants: the group under each name; the edit row has the group box; a product with no group in amber
    E("scr = 'setup'; nsu = 'names'; pn.edit = null; renderPage()"); h = w.document.querySelector('main').innerHTML;
    ok(/On the lists under Potash, place 4/.test(h) && /On the lists under Nitrogen, place 1/.test(h), '(3) each product says its group and place');
    ok(/class="sub2 late">Not grouped yet: prints last on the lists/.test(h), '(3) a product with no group is amber');
    E("pn.edit = 4; renderPage()"); h = w.document.querySelector('main').innerHTML;
    ok(/id="png-4"/.test(h) && /id="pno-4"/.test(h) && /data-pngsave="4"/.test(h) && /<option value="SOIL">Soil amendment<\/option>/.test(h), '(3) the edit row offers the 7 groups and the place, with its own Save group');
    ok(/This product is with the solids/.test(h), '(3) the box says whether it is with the solids or the liquids');
    // (4) Today: the CFO is told about a VAN brand product with no group
    let J = E("jobs0()"); const jg = J.find(j => /no group on the price lists/.test(j.t));
    ok(jg && /^1 VAN brand product has no group/.test(jg.t) && /Aaa New/.test(jg.d) && /Not grouped yet/.test(jg.d), '(4) Today lists the product with no group: ' + (jg && jg.t));
    ok(jg && /press ••• in its row, then Edit, then Group on the price lists/.test(jg.d), '(4) the job says where Edit is');
    // (5) the What's changed entry and the Guide job show once 021 has run
    ok(E("CLX()").some(c => c.ver === '2026-12-07a') && E("GUIDE_JOBS()").some(g => /group on the price lists/.test(g.j)), '(5) What\'s changed and the Guide name the change');
    // (6) before migration 021: A to Z, no headings, no job, no entry
    E(state(false)); E("PLB.aud = 'dist'; PLB.eff = '2026-12-07'; PLB.pick = {}");
    E("ST.lists.dist.forEach(d => delete d.g)"); h = E("plDoc('dist')"); ok(!/class="lgh"/.test(h), '(6) no heading rows before 021');
    ok(E("ncpGrid().van.map(k => k.product.brand + ' ' + k.size)").join('|') === 'Aaa New 10|Green Phosphate 50|Vital Potash 5|Vital Potash 20|Vital Urea 25|VL-Potash 1', '(6) the master table is A to Z before 021');
    J = E("jobs0()"); ok(!J.some(j => /no group on the price lists/.test(j.t)), '(6) no Today job before 021');
    ok(!E("CLX()").some(c => c.ver === '2026-12-07a') && !E("GUIDE_JOBS()").some(g => /group on the price lists/.test(g.j)), '(6) no What\'s changed entry or Guide job before 021');
    E("scr = 'setup'; nsu = 'names'; pn.edit = 4; renderPage()"); ok(!/id="png-4"/.test(w.document.querySelector('main').innerHTML), '(6) no group box before 021');
  } catch (e) { fail++; console.log('FAIL threw: ' + (e && e.stack || e)); }
  // (7) the server: the order rule, the rows' group, the route and the public pages (source checks; routes-231 runs them)
  const cmp = [{ brand: 'VL-Potash', size: 1, soldPer: 'L', group: 'K', ord: 4 }, { brand: 'Vital Urea', size: 25, soldPer: 'kg', group: 'N', ord: 1 }, { brand: 'V-Potash Plus', size: 10, soldPer: 'kg', group: 'K', ord: 6 }, { brand: 'Vital Potash', size: 20, soldPer: 'kg', group: 'K', ord: 1 }, { brand: 'X', size: 1, soldPer: 'kg', group: null, ord: null }, { brand: 'Vital Potash', size: 5, soldPer: 'kg', group: 'K', ord: 1 }].sort(lib.masterCmp);
  ok(cmp.map(x => x.brand + ' ' + x.size).join('|') === 'Vital Urea 25|Vital Potash 5|Vital Potash 20|V-Potash Plus 10|VL-Potash 1|X 1', '(7) lib.masterCmp: group, solids then liquids, place, packs: ' + cmp.map(x => x.brand + ' ' + x.size).join('|'));
  ok([{ brand: 'b', size: 2 }, { brand: 'A', size: 5 }, { brand: 'a', size: 1 }].sort(lib.masterCmp).map(x => x.brand + x.size).join() === 'a1,A5,b2', '(7) with no group anywhere: A to Z, packs small to large (D-87)');
  ok(lib.LIST_GROUPS.map(x => x[0]).join() === 'N,P,K,NPK,SEC,MICRO,SOIL' && lib.listGroupLabel('SOIL') === 'Soil amendment' && lib.listGroupLabel('') === 'Not grouped yet', '(7) the 7 groups in Tahir\'s order');
  ok(/'pmrp', 'g'\]/.test(RT) && /if \(grouped\) d\.g = m && m\.group \? m\.group : ''/.test(RT), '(7) each list row carries its group to every page');
  ok(/app\.post\('\/api\/c2m\/names\/product\/:id\/group', can\('lists\.link'\)/.test(RT), '(7) the group is saved by Tahir or Yawar (lists.link)');
  ok(/_g: d\.g \}/.test(PLS) && /const grp = R\.some\(r => r\._g != null\)/.test(PLS) && /lib\.listGroupLabel\(r\._g\)/.test(PLS), '(7) the PDF draws a heading band before each group');
  ok(/cont = grp && !head/.test(PLS) && /\(cont \? ' \(continued\)' : ''\)/.test(PLS), '(7) a group that runs onto a new page repeats its heading, (continued)');
  ok(/groups = R0\.some\(r => r\._g != null\)/.test(RT) && /L\.groups&&\(j===0\|\|L\.groups\[j\]!==L\.groups\[j-1\]\)/.test(PUB), '(7) the public pages show the heading rows');
  const M21 = fs.readFileSync(path.join(D, 'migrations', '021_c2m_list_groups.sql'), 'utf8'), M21P = fs.readFileSync(path.join(D, 'migrations', '021_c2m_list_groups.PRODUCTION.sql'), 'utf8');
  const seeded = s => (s.match(/^UPDATE /gm) || []).length;
  ok(seeded(M21) === 31 && seeded(M21P) === 31 && /AND list_group IS NULL;/.test(M21) && /jodilkah_vanop_db\.c2m_client_product SET list_group/.test(M21P), '(7) migration 021: 31 seed lines (29 products, Vibrant under both names, Green Sulfur outsourced), never over a group set later');
  // (8) review of D-231: the page orders the not grouped as the server (A to Z); Save group keeps the Edit box and what was typed; the wording
  ok(/lgOn\(\) && \(pa\.listGroup \|\| pb\.listGroup\)/.test(JS), '(8) the not grouped are A to Z on the page too, as on the server');
  ok(/pn\.b = val\('pnb-' \+ id\) \?\? pn\.b/.test(JS) && !/if \(j\) pn\.edit = null; render\(\); return; \}/.test(JS), '(8) Save group keeps the Edit box and the names typed in it');
  ok(/older than today's \$\{lgOn\(\) \? 'prices or product order' : 'prices'\}/.test(JS) && /A PDF issued before keeps its order: Approvals asks for a new one/.test(JS), '(8) a PDF in the old order is named on Approvals; the save message says so');
  ok(/'\\norder ' \+ R\.map\(r => `\$\{r\._g \|\| ''\}:\$\{r\.product\}\|\$\{r\.pack\}`\)/.test(RT), '(8) the PDF check counts the printed order once rows carry groups');
  console.log(`page-231: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 400);

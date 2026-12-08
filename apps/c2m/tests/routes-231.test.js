// D-231 (Tahir, 7 Dec 2026): the VAN brand price lists print by nutrient group, solids then liquids, then each product's place;
// a heading row before each group on the PDF and the public pages; Tahir or Yawar set a product's group (409 on a stale screen, in
// the change record); a KAM's rows carry their group too. Run: node apps/c2m/tests/routes-231.test.js. Needs the test database:
// see README.md.
const path = require('path'), fs = require('fs'), { Writable } = require('stream');
const express = require('express'); const db = require('./_db.js');
const ROUTES = path.resolve(process.argv[2] || path.join(__dirname, '..', 'c2m-routes.js'));
const PL = require(path.join(path.dirname(ROUTES), 'c2m-pricelist.js'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
(async () => {
  const pool = (await db.fresh(), db.pool(5));
  const pdq = (s, p) => pool.execute(s, p || []);
  const pdqT = (s, p) => pdq(s, p).then(r => { if (!/^\s*SELECT/i.test(s) && global.__c2mForget) global.__c2mForget(); return r; });
  await pdqT('DELETE FROM user_module_roles');
  for (const [u, r] of [['tahir', 'coo'], ['yawar', 'cfo'], ['ali', 'viewer'], ['majid', 'production']]) await pdqT('INSERT INTO user_module_roles (username, module, role) VALUES (?,?,?)', [u, 'c2m', r]);
  const [cu] = await pdqT("INSERT INTO c2m_customer (name, o2s_names, grp, segment) VALUES ('VAN brand (all channels)','VAN','VAN brand','VAN brand')");
  const P = {}, K = {};
  for (const [b, per, g, o, sizes] of [['VL-Potash', 'L', 'K', 4, [1]], ['Vital Urea', 'kg', 'N', 1, [25]], ['Vital Potash', 'kg', 'K', 1, [20, 5]], ['Aaa New', 'kg', null, null, [10]], ['Green Phosphate', 'kg', 'P', 2, [50]]]) {
    const [r] = await pdqT("INSERT INTO c2m_client_product (customer_id, channel, brand, o2s_brand, sold_per, list_group, list_ord) VALUES (?, 'VAN brand', ?, ?, ?, ?, ?)", [cu.insertId, b, b, per, g, o]); P[b] = r.insertId;
    for (const z of sizes) { const [k] = await pdqT('INSERT INTO c2m_client_pack (client_product_id, pack_size) VALUES (?, ?)', [r.insertId, z]); K[b + ' ' + z] = k.insertId; }
  }
  const row = (list, b, z, data) => pdqT('INSERT INTO c2m_list_price (list_name, product, pack, data_json, issued, valid_till) VALUES (?, ?, ?, ?, \'2026-11-01\', NULL)', [list, b, list === 'farmer' ? null : z + (b === 'VL-Potash' ? ' L' : ' kg'), JSON.stringify({ ...data, packId: K[b + ' ' + z] })]);
  // rows in the order the old sheet had them (by id): A to Z would be Aaa, Green, VL-Potash, Vital Potash, Vital Urea
  for (const [b, z, now] of [['Aaa New', 10, 100], ['VL-Potash', 1, 900], ['Vital Potash', 20, 5000], ['Green Phosphate', 50, 9000], ['Vital Urea', 25, 4950], ['Vital Potash', 5, 1500]]) {
    await row('dist', b, z, { p: b, d: 'x', pack: '', now, prev: now, fed: now * 1.05 });
    await row('farmer', b, z, { p: `${b} ${z} ${b === 'VL-Potash' ? 'L' : 'kg'}`, d: 'x', pb: now + 500, sn: now + 600, snc: now + 700 });
  }
  await pdqT("INSERT INTO c2m_audit (at, by_user, entity, entity_id, action, why) VALUES (NOW(), 'tahir', 'list_master', NULL, 'carried', 'test: the lists are carried into the master')");
  await pdqT("INSERT INTO c2m_list_grant (username, grant_kind, grant_value, granted_by, granted_at) VALUES ('ali','list','dist','tahir',NOW())");

  const app = express(); app.use(express.json());
  const auth = (req, res, next) => { req.user = { u: req.get('x-user') || 'tahir' }; next(); };
  require(ROUTES)(app, { pdq, pool, auth, path, fs, crypto: require('crypto'), services: {}, noAutoPull: true });
  global.__c2mForget = app.locals.c2mForgetKept;
  app.use((e, req, res, next) => res.status(e.status || 500).json({ error: e.message }));
  const srv = app.listen(0); const port = srv.address().port;
  const call = async (u, m, p, b) => { const r = await fetch(`http://localhost:${port}${p}`, { method: m, headers: { 'x-user': u, 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); let j = null; try { j = await r.json(); } catch (_) {} return { s: r.status, j }; };

  // (1) the state: lists in group order with each row's group; the products carry group and place; the 7 groups in order
  let R = await call('yawar', 'GET', '/api/c2m/state'); let S = R.j || {};
  ok(S.m021 === true && Array.isArray(S.listGroups) && S.listGroups.map(x => x[0]).join() === 'N,P,K,NPK,SEC,MICRO,SOIL', '(1) migration 021 is seen and the 7 groups go with the state');
  const names = L => L.map(d => d.p).join(' / ');
  ok(S.lists.dist.map(d => d.g).join() === 'N,P,K,K,K,', '(1) every distributor row carries its group, the ungrouped "": ' + S.lists.dist.map(d => d.g).join());
  ok(/^Vital Urea.*Green Phosphate.*Vital Potash.*Vital Potash.*VL-Potash.*Aaa New/.test(names(S.lists.dist)), '(1) N, P, K (solids before the liquid), then not grouped: ' + names(S.lists.dist));
  ok(/Vital Potash.*5 kg.*Vital Potash.*20 kg/.test(JSON.stringify(S.lists.dist)), '(1) packs small to large');
  ok(S.lists.farmer.map(d => d.g).join() === 'N,P,K,K,K,', '(1) the farmer list too');
  const vp = (S.products || []).find(p => p.id === P['Vital Potash']), an = (S.products || []).find(p => p.id === P['Aaa New']);
  ok(vp && vp.listGroup === 'K' && vp.listOrd === 1 && an && an.listGroup === null && an.listOrd === undefined, '(1) each VAN brand product carries its group and place');
  // (2) a KAM's granted list carries the group too
  R = await call('ali', 'GET', '/api/c2m/state'); ok(R.s === 200 && (R.j.lists.dist || []).map(d => d.g).join() === 'N,P,K,K,K,', '(2) a KAM\'s distributor list is in the same order with its groups');
  // (3) the route: who, what, stale screens, the change record
  R = await call('majid', 'POST', `/api/c2m/names/product/${P['Aaa New']}/group`, { group: 'SOIL', ord: 1, was: { group: null, ord: null } }); ok(R.s === 403, '(3) the Production Manager cannot set a group: ' + R.s);
  R = await call('ali', 'POST', `/api/c2m/names/product/${P['Aaa New']}/group`, { group: 'SOIL', ord: 1, was: { group: null, ord: null } }); ok(R.s === 403, '(3) a KAM cannot: ' + R.s);
  R = await call('yawar', 'POST', `/api/c2m/names/product/${P['Aaa New']}/group`, { group: 'XX', ord: 1, was: { group: null, ord: null } }); ok(R.s === 400 && /Pick a group/.test(R.j.error), '(3) an unknown group is refused: ' + JSON.stringify(R.j));
  R = await call('yawar', 'POST', `/api/c2m/names/product/${P['Aaa New']}/group`, { group: 'SOIL', ord: 2.5, was: { group: null, ord: null } }); ok(R.s === 400 && /whole number/.test(R.j.error), '(3) a place that is not a whole number is refused');
  R = await call('yawar', 'POST', `/api/c2m/names/product/${P['Aaa New']}/group`, { group: 'SOIL', ord: 1, was: { group: 'K', ord: 2 } }); ok(R.s === 409 && /a moment ago/.test(R.j.error), '(3) a stale screen is refused (409): ' + JSON.stringify(R.j));
  R = await call('yawar', 'POST', `/api/c2m/names/product/${P['Aaa New']}/group`, { group: 'SOIL', ord: '', was: { group: null, ord: null } }); ok(R.s === 200 && R.j.changed === 1, '(3) Yawar sets Soil amendment, place blank (last): ' + JSON.stringify(R.j));
  R = await call('yawar', 'POST', `/api/c2m/names/product/${P['Aaa New']}/group`, { group: 'SOIL', ord: null, was: { group: 'SOIL', ord: null } }); ok(R.s === 200 && R.j.changed === 0, '(3) the same again changes nothing');
  R = await call('tahir', 'POST', `/api/c2m/names/product/${P['VL-Potash']}/group`, { group: 'K', ord: 1, was: { group: 'K', ord: 4 } }); ok(R.s === 200 && R.j.changed === 1, '(3) Tahir moves VL-Potash to place 1');
  const [au] = await pdq("SELECT by_user, old_value, new_value, why FROM c2m_audit WHERE entity='product_name' AND action='list_group' ORDER BY id");
  const J = v => JSON.parse(v); // the change record keeps each value as JSON
  ok(au.length === 2 && au[0].by_user === 'yawar' && J(au[0].old_value) === 'Not grouped yet' && J(au[0].new_value) === 'Soil amendment, last' && J(au[1].old_value) === 'Potash, place 4' && J(au[1].new_value) === 'Potash, place 1' && /VL-Potash/.test(au[1].why), '(3) each change is in the change record in words: ' + JSON.stringify(au));
  R = await call('yawar', 'GET', '/api/c2m/state'); S = R.j;
  ok(/^Vital Urea.*Green Phosphate.*Vital Potash.*Vital Potash.*VL-Potash.*Aaa New/.test(names(S.lists.dist)) && S.lists.dist.map(d => d.g).join() === 'N,P,K,K,K,SOIL', '(3) a liquid at place 1 still comes after the solids; the new product prints under Soil amendment: ' + names(S.lists.dist));
  // (4) the public pages: a group per row, in order
  R = await call('', 'GET', '/api/public/c2m-prices/farmers'); const F = (R.j && R.j.lists || []).find(l => l.aud === 'farmer_pb');
  ok(F && Array.isArray(F.groups) && F.groups.join('|') === 'Nitrogen|Phosphate|Potash|Potash|Potash|Soil amendment' && F.groups.length === F.rows.length, '(4) the public farmer page has a group per row: ' + (F && JSON.stringify(F.groups)));
  R = await call('', 'GET', '/api/public/c2m-prices'); ok(R.s === 200 && (R.j.punjab.farmer.rows || [])[0].group === 'Nitrogen', '(4) the older public feed names each row\'s group');
  // (5) the PDF: rows carry _g; a long list with many page breaks prints without fault; a document issued before 021 has no headings
  const rows = PL.rows('dist', { list: S.lists.dist, fedPct: 5 }); ok(rows.map(r => r._g).join() === 'N,P,K,K,K,SOIL', '(5) the PDF rows carry their group');
  const pdfOf = (aud, data) => new Promise((res, rej) => { const bufs = []; const w = new Writable({ write(c, e, cb) { bufs.push(c); cb(); } }); w.setHeader = () => {}; w.on('finish', () => res(Buffer.concat(bufs))); w.on('error', rej); try { PL.pdf(w, aud, data, PL.fieldsFor(aud).filter(f => f[2]).map(f => f[0]), {}, {}); } catch (e) { rej(e); } });
  const big = []; ['N', 'P', 'K', 'NPK', 'SEC', 'MICRO', 'SOIL'].forEach(g => { for (let i = 0; i < 12; i++) big.push({ p: 'Product ' + g + i, d: 'x', pack: '25 kg', now: 1000, prev: 1000, fed: 1050, g }); });
  const pdf1 = await pdfOf('dist', { list: big, ref: 'VAN/PL/TEST', date: '2026-12-07', eff: '2026-12-07', fedPct: 5 });
  ok(pdf1.length > 2000 && /%%EOF/.test(pdf1.toString('latin1')), '(5) an 84-row list over several pages prints with its group headings');
  const old = S.lists.dist.map(d => { const o = { ...d }; delete o.g; return o; }); const r0 = PL.rows('dist', { list: old, fedPct: 5 });
  ok(r0.every(r => r._g === undefined), '(5) a document issued before 021 (rows with no group) keeps no headings');
  // (6) review of D-231: an issued PDF in the old order is "older than today"; a change of place that moves no row is not
  const dflt = a => PL.fieldsFor(a).filter(f => f[2]).map(f => f[0]);
  R = await call('tahir', 'POST', '/api/c2m/pricedocs', { audience: 'dist', fields: dflt('dist') }); const doc = R.j && R.j.id; ok(R.s === 200 && doc, '(6) the Distributor list is issued: ' + JSON.stringify(R.j));
  const behind = async () => { const r1 = await call('tahir', 'GET', '/api/c2m/pricedocs/latest'); const d = ((r1.j || {}).docs || []).find(x => x.id === doc); return d ? d.behind : 'missing'; };
  ok(await behind() === false, '(6) just issued: current');
  R = await call('tahir', 'POST', `/api/c2m/names/product/${P['Vital Urea']}/group`, { group: 'N', ord: 3, was: { group: 'N', ord: 1 } }); ok(R.s === 200 && R.j.changed === 1 && await behind() === false, '(6) a new place that moves no row leaves the PDF current');
  R = await call('tahir', 'POST', `/api/c2m/names/product/${P['Aaa New']}/group`, { group: 'N', ord: 1, was: { group: 'SOIL', ord: null } }); ok(R.s === 200 && await behind() === false, '(6) D-236 (Tahir, 7 Dec 2026): a product moved to another group does not make the issued PDF older; the order goes into the next issue');
  srv.close(); await pool.end();
  console.log(`routes-231: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });

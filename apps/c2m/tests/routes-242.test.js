// D-242 (Tahir, 24 Dec 2026, "Yes, C2M only"): GET /api/c2m/recipes-for-o2s gives O2S the approved recipes, read only, with no rate, cost, price, note or person.
// Throwaway database only (see _db.js). Run: node apps/c2m/tests/routes-242.test.js [path of an older c2m-routes.js, to prove the checks fail without the change]
const path = require('path'); const express = require('express'); const tdb = require('./_db.js');
const ROUTES = path.resolve(process.argv[2] || path.join(__dirname, '..', 'c2m-routes.js'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
(async () => {
  await tdb.fresh(); const pool = tdb.pool(8); const q = async (s, p) => (await pool.query(s, p || []))[0], ins = async (s, p) => (await q(s, p)).insertId;
  const app = express(); app.use(express.json()); let KEEP = false;
  const auth = (req, res, next) => { const u = req.get('x-user'); if (!u) return res.status(401).json({ error: 'unauthorized' }); req.user = { u }; next(); };
  require(ROUTES)(app, { pdq: (s, p) => pool.execute(s, p), pool, auth, path, fs: require('fs'), crypto: require('crypto'), services: {}, noAutoPull: true });
  app.use((e, req, res, next) => res.status(e.status || 500).json({ error: e.message }));
  const srv = app.listen(0), port = srv.address().port;
  const get = async (u, h) => { if (!KEEP) app.locals.c2mForgetKept(); const r = await fetch(`http://localhost:${port}/api/c2m/recipes-for-o2s`, { headers: { ...(u ? { 'x-user': u } : {}), ...(h || {}) } }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (_) {} return { s: r.status, t, j: j || {}, h: r.headers }; };
  try {
    await q("INSERT INTO user_module_roles (username, module, role) VALUES ('saad','o2s','Supply Chain'),('majid','o2s','Production Manager'),('ali','o2s','KAM'),('u1','o2s','COO'),('u2','o2s','CFO'),('u3','o2s','Supply Chain Officer'),('u4','o2s','Production'),('u5','o2s','Plant Manager'),('u6','o2s','Warehouse'),('u7','o2s','QA Inspector')");
    const base = await ins("INSERT INTO c2m_base_product (name) VALUES ('Humate base')");
    const cu = await ins("INSERT INTO c2m_customer (name, o2s_names, grp, segment) VALUES ('Agri One','AGRI ONE LTD| Agri-1 |','White label','White label')");
    const van = await ins("INSERT INTO c2m_customer (name, o2s_names, grp, segment) VALUES ('Our house','VAN','VAN brand','Dealer')");
    const prod = (c, ch, b, o, x) => ins('INSERT INTO c2m_client_product (customer_id, channel, brand, o2s_brand, base_product_id, sold_per, active) VALUES (?,?,?,?,?,?,?)', [c, ch, b, o, base, (x || {}).per || 'kg', (x || {}).off ? 0 : 1]);
    const mat = async (n, u) => ins("INSERT INTO c2m_material_grade (material_id, grade) VALUES (?, 'Standard')", [await ins('INSERT INTO c2m_raw_material (name, unit) VALUES (?,?)', [n, u || 'kg'])]);
    const lig = await mat('Test lignite'), koh = await mat('Test KOH'), acid = await mat('Test acid', 'L');
    await q("INSERT INTO c2m_material_rate (grade_id, rate, rate_date, source, entered_by, entered_at) VALUES (?, 987.65, '2026-10-01', 'SECRETSOURCE', 'yawar', '2026-10-01 09:00:00')", [lig]);
    const rec = async (cp, no, st, lines, steps, note) => { const id = await ins("INSERT INTO c2m_recipe_version (client_product_id, version_no, state, note, created_by, created_at) VALUES (?,?,?,?, 'majid', '2026-10-01 09:00:00')", [cp, no, st, note || 'SECRETNOTE Rs 55']);
      for (const [g, k] of lines) await q('INSERT INTO c2m_recipe_line (recipe_version_id, grade_id, qty) VALUES (?,?,?)', [id, g, k]); for (const [a, d] of steps) await q('INSERT INTO c2m_recipe_step (recipe_version_id, action, by_user, at, note) VALUES (?,?,?,?,?)', [id, a, 'SECRETPERSON', d + ' 10:00:00', 'SECRETNOTE']); return id; };
    const enr = await prod(cu, 'White label', 'Enrich T', '|ENRICH-T| Enrich Old'), wait = await prod(cu, 'White label', 'Waiting T', 'Waiting T'), empty = await prod(cu, 'White label', 'Empty T', 'Empty T'), off = await prod(cu, 'White label', 'Off T', 'Off T', { off: 1 });
    const own = await prod(van, 'VAN brand', 'Vital T', 'Vital T', { per: 'L' }), fol = await prod(cu, 'White label', 'Follower T', 'Follower T');
    await rec(enr, 1, 'old', [[lig, 1]], [['imported', '2026-10-19']]); const v2 = await rec(enr, 2, 'approved', [[lig, 0.9], [koh, 0.14]], [['written', '2026-11-23'], ['cost_approved', '2026-11-24']]); await rec(enr, 3, 'draft', [[lig, 5]], [['written', '2026-12-20']]);
    await rec(wait, 1, 'cost', [[lig, 1]], [['written', '2026-12-20']]); await rec(empty, 1, 'approved', [], [['imported', '2026-10-19']]); await rec(off, 1, 'approved', [[lig, 1]], [['imported', '2026-10-19']]);
    await rec(own, 1, 'approved', [[acid, 0.25]], [['imported', '2026-10-19']]); await q('INSERT INTO c2m_product_ext (client_product_id, follows_product_id) VALUES (?,?)', [fol, own]);
    const second = await rec(enr, 4, 'approved', [[koh, 2]], [['written', '2026-12-01'], ['cost_approved', '2026-12-02']]); await q("INSERT INTO c2m_recipe_name (recipe_version_id, recipe_name) VALUES (?, 'KOH only')", [second]);
    const R = await get('saad'), by = b => (R.j.recipes || []).find(x => x.brand === b) || {}, E = by('Enrich T');
    ok(R.s === 200 && R.j.source === 'C2M', '(1) Supply Chain reads it: ' + R.s + ' ' + R.t.slice(0, 120));
    ok(E.recipeId === v2 && E.version === 2 && JSON.stringify(E.lines) === JSON.stringify([{ material: 'Test lignite', grade: 'Standard', unit: 'kg', qty: 0.9 }, { material: 'Test KOH', grade: 'Standard', unit: 'kg', qty: 0.14 }]), '(2) the approved Default recipe, not the old one, the draft or a second named recipe: ' + JSON.stringify(E));
    ok(JSON.stringify(E.brandNames) === '["ENRICH-T","Enrich Old","Enrich T"]' && E.clientOutOfUse === false && JSON.stringify(E.clientNames) === '["AGRI ONE LTD","Agri-1"]' && E.base === 'Humate base' && E.vanBrand === false && E.per === 'kg', '(3) the names O2S needs to match it: ' + JSON.stringify(E));
    ok(E.checked === true && E.since === '2026-11-24' && by('Vital T').checked === false, '(4) checked is true once a person has worked on it, false when only loaded from the sheet');
    ok(by('Vital T').vanBrand === true && by('Vital T').per === 'L' && by('Vital T').lines[0].unit === 'L', '(5) a VAN product sold per L');
    ok(by('Follower T').recipeId === by('Vital T').recipeId && by('Follower T').followsProductId === own && by('Vital T').followsProductId === null, '(6) a product that follows another gives that one\'s recipe');
    ok((R.j.missing || []).map(m => m.brand + ':' + m.why).sort().join('|') === 'Empty T:The approved recipe has no materials|Off T:Out of use in C2M|Waiting T:No approved recipe', '(7) products without a usable recipe are named: ' + JSON.stringify(R.j.missing));
    ok(R.s === 200 && !by('Off T').recipeId, '(8) a product out of use gives no recipe');
    ok(R.s === 200 && !/SECRET|987|"rate"|"cost"|"price"|"note"|majid|yawar/i.test(R.t), '(9) no rate, cost, price, note, source or person');
    ok(/no-cache/.test(R.h.get('cache-control') || '') && /private/.test(R.h.get('cache-control') || ''), '(10) not kept by a shared cache');
    ok((await get('majid')).s === 200, '(11) the Production Manager reads it'); const K = await get('ali');
    ok(K.s === 403 && !K.j.recipes && /O2S role/.test(K.j.error || ''), '(12) a KAM cannot, though he has a C2M role: ' + K.s); ok((await get('yawar')).s === 403, '(13) nor a person with no O2S role'); ok((await get('')).s === 401, '(14) nor without sign-in');
    const w = await fetch(`http://localhost:${port}/api/c2m/recipes-for-o2s`, { method: 'POST', headers: { 'x-user': 'saad' } }); ok(w.status !== 200, '(15) it is read only: ' + w.status);
    const st = await fetch(`http://localhost:${port}/api/c2m/state`, { headers: { 'x-user': 'majid' } }); ok(st.status === 403, '(16) the C2M role check still guards the rest: ' + st.status);
    await q("UPDATE c2m_recipe_version SET state='old' WHERE id=?", [v2]); await rec(enr, 5, 'approved', [[lig, 0.8]], [['written', '2026-12-24'], ['cost_approved', '2026-12-24']]); const N = (await get('saad')).j.recipes.find(x => x.brand === 'Enrich T'); ok(N.version === 5 && N.lines[0].qty === 0.8, '(17) a newly approved version is given at once: ' + JSON.stringify(N));
    // after the independent review of 24 Dec 2026
    const many = []; for (const u of ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7']) many.push((await get(u)).s); ok(many.join() === '200,200,200,200,200,403,403', '(19) COO, CFO, Supply Chain Officer, Production, Plant Manager read it; Warehouse and QA do not: ' + many);
    const tw1 = await prod(cu, 'White label', 'Twin T', 'Twin T'), tw2 = await prod(van, 'White label', 'Twin T', '|Twin T'); await rec(tw1, 1, 'approved', [[lig, 1]], [['imported', '2026-10-19']]); await rec(tw2, 1, 'approved', [[koh, 1]], [['imported', '2026-10-19']]);
    for (const [c, k] of [[tw1, 5], [tw2, 25], [tw2, 10]]) await q('INSERT INTO c2m_client_pack (client_product_id, pack_size) VALUES (?,?)', [c, k]);
    await q('UPDATE c2m_customer SET active=0 WHERE id=?', [van]); await q("INSERT INTO c2m_recipe_default (client_product_id, recipe_name, set_by, set_at) VALUES (?, 'KOH only', 'tahir', '2026-12-24 09:00:00'), (?, 'Winter', 'tahir', '2026-12-24 09:00:00')", [enr, tw1]);
    const Z = await get('saad'), z = id => (Z.j.recipes || []).find(x => x.productId === id) || {};
    ok(JSON.stringify(z(tw1).packs) === '[5]' && JSON.stringify([...(z(tw2).packs || [])].sort((a, b) => a - b)) === '[10,25]', '(20) the packs tell 2 products of 1 name apart: ' + JSON.stringify([z(tw1).packs, z(tw2).packs]));
    ok(z(tw2).clientOutOfUse === true && z(tw2).lines.length === 1 && z(tw1).clientOutOfUse === false, '(21) a client out of use is marked, its recipe still given');
    ok(z(enr).recipe === 'KOH only' && z(enr).isDefault === true && z(enr).lines[0].material === 'Test KOH', '(22) a Default other than Main is the one given: ' + JSON.stringify(z(enr)));
    ok(z(tw1).recipe === 'Main' && z(tw1).isDefault === false, '(23) when the Default has no approved version, the one given is marked as not the Default');
    KEEP = true; const n1 = await get('saad'), n2 = await get('saad'); KEEP = false; ok(n1.s === 200 && n1.t === n2.t, '(24) a second read from the kept answers is the same');
    await q('RENAME TABLE c2m_recipe_line TO c2m_recipe_line_x'); const X = await get('saad'); await q('RENAME TABLE c2m_recipe_line_x TO c2m_recipe_line'); ok(X.s === 503 && !/c2m_recipe_line|SELECT/i.test(X.t), '(18) a database fault answers 503 in plain words, no recipes: ' + X.s + X.t);
  } catch (e) { fail++; console.log('ERROR ' + e.stack); }
  srv.close(); await pool.end(); console.log(`routes-242: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
})();

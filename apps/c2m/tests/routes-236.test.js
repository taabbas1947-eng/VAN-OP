// D-236 (Tahir, 7 Dec 2026): "only price change in the list should trigger a new number or when reissued; cost changes or other changes
// shouldn't change the number or the status of the price list ... there should never be a reissue by itself". An issued list is older than
// today only when a price it prints differs; C2M never issues a list by itself for any other change; a white label client gets a list only
// once its first one is made; History shows 12 months.
// Run: node apps/c2m/tests/routes-236.test.js (or give a routes file as the first argument). Needs the test database: see README.md.
const path = require('path');
const express = require('express'); const db = require('./_db.js'); const PL = require('../c2m-pricelist.js');
const ROUTES = path.resolve(process.argv[2] || path.join(__dirname, '..', 'c2m-routes.js'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
(async () => {
  const pool = (await db.fresh(), db.pool(5));
  const pdq = (s, p) => pool.execute(s, p || []);
  const pdqT = (s, p) => pdq(s, p).then(r => { if (!/^\s*SELECT/i.test(s) && global.__c2mForget) global.__c2mForget(); return r; });
  await pdqT('DELETE FROM user_module_roles');
  for (const [u, r] of [['tahir', 'coo'], ['yawar', 'cfo'], ['ali', 'viewer']]) await pdqT('INSERT INTO user_module_roles (username, module, role) VALUES (?,?,?)', [u, 'c2m', r]);
  const cust = async n => (await pdqT("INSERT INTO c2m_customer (name, o2s_names, grp, segment, price_rule) VALUES (?, ?, 'White label', 'White label', 'time')", [n, n]))[0].insertId;
  const prod = async (c, b) => (await pdqT("INSERT INTO c2m_client_product (customer_id, channel, brand, o2s_brand) VALUES (?, 'White label', ?, ?)", [c, b, b]))[0].insertId;
  const pack = async cp => (await pdqT('INSERT INTO c2m_client_pack (client_product_id, pack_size) VALUES (?, 10)', [cp]))[0].insertId;
  const cR = await cust('Rudolf'), cZ = await cust('Zeta');
  const cpR = await prod(cR, 'Basic'), cpZ = await prod(cZ, 'Gold');
  const cpR2 = await prod(cR, 'Extra'); const pkR = await pack(cpR), pkZ = await pack(cpZ), pkR2 = await pack(cpR2);
  for (const pk of [pkR, pkZ, pkR2]) await pdqT("INSERT INTO c2m_price (client_pack_id, price, valid_from, reason, status, proposed_by, proposed_at, decided_by, decided_at) VALUES (?, 100, '2026-10-01', 'First', 'approved', 'yawar', '2026-10-01', 'tahir', '2026-10-01')", [pk]);
  await pdqT("INSERT INTO c2m_list_grant (username, grant_kind, grant_value, granted_by, granted_at) VALUES ('ali', 'client', 'Rudolf', 'tahir', NOW())");
  await pdqT("INSERT INTO c2m_list_price (list_name, product, pack, data_json, issued, valid_till) VALUES ('dist', 'Vital Urea', '25 kg', ?, '2026-10-11', '2027-12-31')", [JSON.stringify({ p: 'Vital Urea', d: 'Urea', pack: '25 kg', now: 4950, prev: 4800, fed: 5197.5, mrp: 6500 })]);

  const app = express(); app.use(express.json());
  const auth = (req, res, next) => { req.user = { u: req.get('x-user') || 'tahir' }; next(); };
  require(ROUTES)(app, { pdq, pool, auth, path, fs: require('fs'), crypto: require('crypto'), services: {}, noAutoPull: true });
  global.__c2mForget = app.locals.c2mForgetKept;
  app.use((e, req, res, next) => res.status(e.status || 500).json({ error: e.message }));
  const srv = app.listen(0); const port = srv.address().port;
  const call = async (u, m, p, b) => { const r = await fetch(`http://localhost:${port}${p}`, { method: m, headers: { 'x-user': u, 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); let j = null; try { j = await r.json(); } catch (_) {} return { s: r.status, j }; };
  const post = (u, p, b) => call(u, 'POST', p, b || {});
  const latest = async () => ((await call('tahir', 'GET', '/api/c2m/pricedocs/latest')).j || {}).docs || [];
  const nDocs = async aud => Number((await pdq('SELECT COUNT(*) n FROM c2m_price_doc WHERE audience=?', [aud]))[0][0].n);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const today = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
  try {
    // 1. A white label client gets a list only once its first one is made
    let P = await pdqT("INSERT INTO c2m_price (client_pack_id, price, prev_price, valid_from, reason, status, proposed_by, proposed_at) VALUES (?, 120, 100, ?, 'Raw material cost change', 'proposed', 'yawar', NOW())", [pkZ, today]);
    let R = await post('tahir', `/api/c2m/prices/${P[0].insertId}/approve`); ok(R.s === 200, '(1) the COO approves a price for Zeta: ' + JSON.stringify(R.j));
    await wait(300); ok(await nDocs('wl') === 0, '(1) Zeta has no price list, so none is made for it');
    R = await post('tahir', '/api/c2m/pricedocs', { audience: 'wl', client: 'Rudolf' }); ok(R.s === 200 && R.j.ref, '(1) the COO makes Rudolf\'s first list: ' + JSON.stringify(R.j));
    P = await pdqT("INSERT INTO c2m_price (client_pack_id, price, prev_price, valid_from, reason, status, proposed_by, proposed_at) VALUES (?, 130, 100, ?, 'Raw material cost change', 'proposed', 'yawar', NOW())", [pkR, today]);
    R = await post('tahir', `/api/c2m/prices/${P[0].insertId}/approve`); ok(R.s === 200, '(1) the COO approves a price for Rudolf: ' + JSON.stringify(R.j));
    await wait(500); ok(await nDocs('wl') === 2, '(1) the approval issues Rudolf\'s list (a client that uses one): ' + await nDocs('wl'));
    let L = await latest(); const cur = L.find(x => x.audience === 'wl' && x.client === 'Rudolf');
    ok(cur && cur.behind === false, '(1) the list just issued matches today: ' + JSON.stringify(cur));
    // 2. A change other than a price: no new number, no status
    await pdqT("UPDATE c2m_client_product SET brand='Basic Plus' WHERE id=?", [cpR]);
    await pdqT("UPDATE c2m_customer SET print_name='Rudolf Life Sciences (Private) Limited' WHERE id=?", [cR]);
    L = await latest(); let now = L.find(x => x.audience === 'wl' && x.client === 'Rudolf');
    ok(now && now.id === cur.id && now.behind === false, '(2) a renamed product and a new printed name: the same list, still in force, not older: ' + JSON.stringify(now));
    await post('tahir', '/api/c2m/notices/read', { upto: 1 }); await wait(5000); await latest(); await call('yawar', 'GET', '/api/c2m/state'); await call('ali', 'GET', '/api/c2m/pricedocs/latest-mine');
    ok(await nDocs('wl') === 2, '(2) C2M never issues a list by itself: still 2 documents after saves and loads: ' + await nDocs('wl'));
    // 3. A price on the list that differs from the issued one: older, and nothing issued by C2M
    await pdqT("UPDATE c2m_price SET price=140 WHERE client_pack_id=? AND status='approved' AND price=130", [pkR]);
    L = await latest(); now = L.find(x => x.audience === 'wl' && x.client === 'Rudolf');
    ok(now && now.id === cur.id && now.behind === true, '(3) a price not on the issued list: the list is older than today: ' + JSON.stringify(now));
    ok(await nDocs('wl') === 2, '(3) and C2M does not issue it by itself');
    { const r = await call('ali', 'GET', '/api/c2m/pricedocs/latest-mine'); const d = ((r.j || {}).docs || []).find(x => x.audience === 'wl'); ok(d && d.behind === true, '(3) the KAM is told the PDF has an older price: ' + JSON.stringify(r.j)); }
    // 4. The Distributor list: a name or an MRP is no change; a price is
    R = await post('tahir', '/api/c2m/pricedocs', { audience: 'dist' }); ok(R.s === 200, '(4) the COO issues the Distributor list: ' + JSON.stringify(R.j)); const d1 = R.j;
    const setDist = async f => { const [[lp]] = await pdq("SELECT data_json FROM c2m_list_price WHERE list_name='dist'"); const d = JSON.parse(lp.data_json); f(d); await pdqT("UPDATE c2m_list_price SET data_json=? WHERE list_name='dist'", [JSON.stringify(d)]); };
    const distNow = async () => (await latest()).find(x => x.audience === 'dist');
    await setDist(d => { d.mrp = 6700; d.p = 'Vital Urea S'; d.d = 'SCU'; d.fed = 5300; });
    let dn = await distNow(); ok(dn && d1 && dn.id === d1.id && dn.behind === false, '(4) a new MRP, name, description and FED: the list stays in force, not older: ' + JSON.stringify(dn));
    await setDist(d => { d.now = 5100; });
    dn = await distNow(); ok(dn && d1 && dn.id === d1.id && dn.behind === true, '(4) a new price: older than today: ' + JSON.stringify(dn));
    ok(await nDocs('dist') === 1, '(4) and nothing issued by C2M');
    // 5. History: 12 months, newest first, in force from and to
    await pdqT("INSERT INTO c2m_price_doc (ref, audience, addressee, fields_json, effective, valid_till, created_by, created_at) VALUES ('VAN/PL/2025/050', 'wl', 'Rudolf', ?, '2025-10-01', '2025-10-31', 'yawar', DATE_SUB(NOW(), INTERVAL 400 DAY))", [JSON.stringify({ client: 'Rudolf' })]);
    R = await call('tahir', 'GET', '/api/c2m/pricedocs/history?aud=wl&client=Rudolf'); let H = (R.j || {}).docs || [];
    ok(R.s === 200 && H.length === 2 && !H.some(x => x.ref === 'VAN/PL/2025/050'), '(5) History: the versions of the last 12 months only: ' + JSON.stringify(H.map(x => [x.ref, x.effective, x.to, x.state])));
    ok(H[0].id === cur.id && H[0].state === 'now' && H[1].state === 'replaced', '(5) newest first: the one in force, then the one it replaced: ' + JSON.stringify(H.map(x => x.state)));
    ok(H[0].by === 'tahir' && H[1].by === 'tahir', '(5) who issued each');
    // 6. 2 packs that swap prices: a price change (review of D-236)
    R = await post('tahir', '/api/c2m/pricedocs', { audience: 'wl', client: 'Rudolf' }); ok(R.s === 200, '(6) a new Rudolf list is issued');
    { const n = (await latest()).find(x => x.audience === 'wl' && x.client === 'Rudolf'); ok(n && n.behind === false, '(6) it matches today'); }
    { const [[a]] = await pdq("SELECT price FROM c2m_price WHERE client_pack_id=? AND status='approved' AND valid_to IS NULL", [pkR]); const [[b]] = await pdq("SELECT price FROM c2m_price WHERE client_pack_id=? AND status='approved' AND valid_to IS NULL", [pkR2]);
      await pdqT("UPDATE c2m_price SET price=? WHERE client_pack_id=? AND status='approved' AND valid_to IS NULL", [b.price, pkR]); await pdqT("UPDATE c2m_price SET price=? WHERE client_pack_id=? AND status='approved' AND valid_to IS NULL", [a.price, pkR2]);
      const n = (await latest()).find(x => x.audience === 'wl' && x.client === 'Rudolf'); ok(Number(a.price) !== Number(b.price) && n && n.behind === true, '(6) 2 packs swap prices: the list is older than today: ' + JSON.stringify([a, b, n])); }
    // 7. The monthly review No change keeps the number (Tahir, 7 Dec 2026); a PDF with an old price is never kept in force
    { const M = today.slice(0, 7), te = new Date(Date.UTC(+M.slice(0, 4), +M.slice(5, 7), 0)).toISOString().slice(0, 10);
      R = await post('tahir', '/api/c2m/pricedocs', { audience: 'dist' }); ok(R.s === 200, '(7) a current Distributor list is issued'); const d2 = R.j; const n0 = await nDocs('dist');
      R = await post('yawar', '/api/c2m/reviews', { kind: 'list', ref: 'dist', month: M }); ok(R.s === 200, '(7) No change for the Distributor list: ' + JSON.stringify(R.j)); await wait(500);
      const [[x]] = await pdq('SELECT id, valid_till, fields_json FROM c2m_price_doc WHERE id=?', [d2.id]);
      ok(await nDocs('dist') === n0 && String(x.valid_till).slice(0, 10) === te && JSON.parse(x.fields_json).snapshot.till === te, '(7) the same number, now running to the month end: ' + (await nDocs('dist')) + ' ' + String(x.valid_till).slice(0, 10));
      { const [[a]] = await pdq("SELECT COUNT(*) n FROM c2m_audit WHERE entity='price_doc' AND entity_id=? AND action='extend'", [String(d2.id)]); ok(Number(a.n) === 1, '(7) the extension is in the change record'); }
      { const sn = JSON.parse(x.fields_json).snapshot; const e = (sn.ext || [])[0] || {}; ok((sn.ext || []).length === 1 && e.on === today && e.till === te, '(7) D-238: the snapshot records the extension (on, till, was), so the PDF prints "Extended on": ' + JSON.stringify(sn.ext));
        ok(/\['Extended on', fmtD\(data\.ext\[data\.ext\.length - 1\]\.on\)\]/.test(require('fs').readFileSync(require('path').join(__dirname, '..', 'c2m-pricelist.js'), 'utf8')), '(7) D-238: the PDF prints "Extended on" under Valid till'); }
      const w0 = await nDocs('wl');
      R = await post('yawar', '/api/c2m/reviews', { kind: 'client', ref: 'Rudolf', month: M }); ok(R.s === 200, '(7) No change for Rudolf, whose list has an old price: ' + JSON.stringify(R.j)); await wait(500);
      const n = (await latest()).find(x => x.audience === 'wl' && x.client === 'Rudolf'); ok(await nDocs('wl') === w0 + 1 && n && n.behind === false, '(7) a list with an old price is not kept: a new one is issued: ' + (await nDocs('wl'))); }
    // 8. Review: a PDF with the retired Recommended retail price column, or one that ended before the new dates, is replaced, never stretched
    { const M = today.slice(0, 7); const ins = (aud, till, fields) => pdqT("INSERT INTO c2m_price_doc (ref, audience, addressee, fields_json, effective, valid_till, created_by, created_at) VALUES (?, ?, 'x', ?, '2026-01-01', ?, 'yawar', NOW())", ['VAN/PL/2026/9' + aud.length + fields.length, aud, JSON.stringify({ fields, client: null, snapshot: { till } }), till]);
      await ins('dealer', '2027-12-31', ['product', 'cur', 'netfed', 'rrp']); await ins('farmer_pb', '2026-01-31', ['product', 'cur']);
      const n0 = await nDocs('dealer'), f0 = await nDocs('farmer_pb');
      R = await post('yawar', '/api/c2m/reviews', { kind: 'list', ref: 'dealer', month: M }); ok(R.s === 200, '(8) No change for the Dealer list Sindh: ' + JSON.stringify(R.j)); await wait(500);
      { const [[d]] = await pdq("SELECT fields_json FROM c2m_price_doc WHERE audience='dealer' ORDER BY id DESC LIMIT 1"); ok(await nDocs('dealer') === n0 + 1 && !JSON.parse(d.fields_json).fields.includes('rrp'), '(8) the old PDF printed the Recommended retail price: a new one is issued, without it: ' + (await nDocs('dealer'))); }
      R = await post('yawar', '/api/c2m/reviews', { kind: 'list', ref: 'farmer', month: M }); ok(R.s === 200, '(8) No change for the farmer lists: ' + JSON.stringify(R.j)); await wait(800);
      { const [[d]] = await pdq("SELECT effective FROM c2m_price_doc WHERE audience='farmer_pb' ORDER BY id DESC LIMIT 1"); ok(await nDocs('farmer_pb') === f0 + 1 && String(d.effective).slice(0, 10) !== '2026-01-01', '(8) a list that ended in January is not stretched over the gap: a new PDF from the new date: ' + String(d.effective).slice(0, 10)); } }
    ok(PL.title('wl', { date: '2026-11-03', addressee: 'R', till: '2026-12-31' }).sub === 'Monthly price list for November 2026, in force to 31 Dec 2026' && PL.title('wl', { date: '2026-11-03', addressee: 'R', till: '2026-11-30' }).sub === 'Monthly price list for November 2026', '(8) a client list kept in force by No change says to when, so it never reads as last month alone');
    R = await call('tahir', 'GET', '/api/c2m/pricedocs/history?aud=wl&client=Zeta'); ok(R.s === 200 && R.j.docs.length === 0, '(5) a client with no list has no history');
    R = await call('ali', 'GET', '/api/c2m/pricedocs/history?aud=wl&client=Rudolf'); ok(R.s === 403, '(5) History is for the CFO and the COO: ' + R.s);
    R = await call('tahir', 'GET', '/api/c2m/pricedocs/history?aud=nope'); ok(R.s === 400, '(5) an unknown list is refused');
  } catch (e) { fail++; console.log('FAIL crashed: ' + (e && e.stack || e)); }
  srv.close(); await pool.end(); console.log(`routes-236: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
})();

// D-198 (1 Dec 2026): issued price lists behind today's prices or ended, a list renewed with no price change, and waiting items never cut off: route checks.
// Run: node apps/c2m/tests/routes-198.test.js (or give a routes file as the first argument). Needs the test database: see README.md.
const path = require('path');
const express = require('express'); const db = require('./_db.js');
const ROUTES = path.resolve(process.argv[2] || path.join(__dirname, '..', 'c2m-routes.js'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
(async () => {
  const pool = (await db.fresh(), db.pool(5));
  const pdq = (s, p) => pool.execute(s, p || []);
  const pdqT = (s, p) => pdq(s, p).then(r => { if (!/^\s*SELECT/i.test(s) && global.__c2mForget) global.__c2mForget(); return r; });
  await pdqT('DELETE FROM user_module_roles');
  for (const [u, r] of [['tahir', 'coo'], ['ahmer', 'coo'], ['zara', 'coo'], ['yawar', 'cfo'], ['ali', 'viewer']]) await pdqT('INSERT INTO user_module_roles (username, module, role) VALUES (?,?,?)', [u, 'c2m', r]);
  const [c] = await pdqT("INSERT INTO c2m_customer (name, o2s_names, grp, segment) VALUES ('Rudolf','Rudolf','White label','White label')");
  const [p1] = await pdqT("INSERT INTO c2m_client_product (customer_id, channel, brand, o2s_brand) VALUES (?, 'White label', 'Basic', 'Basic')", [c.insertId]); const cp = p1.insertId;
  const [k1] = await pdqT('INSERT INTO c2m_client_pack (client_product_id, pack_size) VALUES (?, 10)', [cp]); const pk = k1.insertId;
  await pdqT("INSERT INTO c2m_price (client_pack_id, price, valid_from, reason, status, proposed_by, proposed_at, decided_by, decided_at) VALUES (?, 100, '2026-10-01', 'First', 'approved', 'yawar', '2026-10-01', 'tahir', '2026-10-01')", [pk]);
  await pdqT("INSERT INTO c2m_list_grant (username, grant_kind, grant_value, granted_by, granted_at) VALUES ('ali', 'client', 'Rudolf', 'tahir', NOW())");
  await pdqT("INSERT INTO c2m_list_price (list_name, product, pack, data_json, issued, valid_till) VALUES ('dist', 'Vital Urea', '25 kg', ?, '2026-10-11', '2026-10-20')", [JSON.stringify({ p: 'Vital Urea', d: 'Urea', pack: '25 kg', now: 4950, prev: 4950, fed: 5197.5, mrp: 6500 })]);

  const app = express(); app.use(express.json());
  const auth = (req, res, next) => { req.user = { u: req.get('x-user') || 'tahir' }; next(); };
  require(ROUTES)(app, { pdq, pool, auth, path, fs: require('fs'), crypto: require('crypto'), services: {}, noAutoPull: true });
  global.__c2mForget = app.locals.c2mForgetKept;
  app.use((e, req, res, next) => res.status(e.status || 500).json({ error: e.message }));
  const srv = app.listen(0); const port = srv.address().port;
  const call = async (u, m, p, b) => { const r = await fetch(`http://localhost:${port}${p}`, { method: m, headers: { 'x-user': u, 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); let j = null; try { j = await r.json(); } catch (_) {} return { s: r.status, j }; };
  const post = (u, p, b) => call(u, 'POST', p, b || {});
  const state = async u => (await call(u, 'GET', '/api/c2m/state')).j || {};
  const today = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10); // Pakistan date, as the server

  // K1: a white label list issued, then a newer approved price
  let R = await post('tahir', '/api/c2m/pricedocs', { audience: 'wl', client: 'Rudolf' }); ok(R.s === 200 && R.j && R.j.ref, 'K1: the COO issues the Rudolf list: ' + JSON.stringify(R.j));
  const docId = R.j && R.j.id;
  { const s = await state('yawar'); const d = ((s.docsState || {}).docs || []).find(x => x.audience === 'wl' && x.client === 'Rudolf'); ok(d && d.behind === false && d.ended === false, 'K1: just issued, the list matches today: ' + JSON.stringify(d)); }
  { const s = await state('ali'); ok(s.docsState === undefined, 'K1: a KAM is not sent docsState'); }
  await pdqT("UPDATE c2m_price SET valid_to=DATE_SUB(?, INTERVAL 1 DAY) WHERE client_pack_id=? AND status='approved'", [today, pk]);
  await pdqT("INSERT INTO c2m_price (client_pack_id, price, prev_price, valid_from, reason, status, proposed_by, proposed_at, decided_by, decided_at) VALUES (?, 110, 100, ?, 'Raw material cost change', 'approved', 'yawar', NOW(), 'tahir', NOW())", [pk, today]);
  { const s = await state('yawar'); const d = ((s.docsState || {}).docs || []).find(x => x.audience === 'wl' && x.client === 'Rudolf'); ok(d && d.behind === true, 'K1: after a newer approved price the issued list is behind: ' + JSON.stringify(d)); }
  { const r = await call('tahir', 'GET', '/api/c2m/pricedocs/latest'); const d = ((r.j || {}).docs || []).find(x => x.id === docId); ok(d && d.behind === true && d.ended === false, 'K1: Price lists marks the card behind: ' + JSON.stringify(d)); }
  { const r = await call('ali', 'GET', '/api/c2m/pricedocs/latest-mine'); const d = ((r.j || {}).docs || []).find(x => x.id === docId); ok(r.s === 200 && d && d.behind === true, 'K1: the KAM is told his PDF is older than today: ' + JSON.stringify(r.j)); }
  R = await post('tahir', '/api/c2m/pricedocs', { audience: 'wl', client: 'Rudolf' });
  { const s = await state('yawar'); const d = ((s.docsState || {}).docs || []).find(x => x.audience === 'wl' && x.client === 'Rudolf'); ok(d && d.id === R.j.id && d.behind === false, 'K1: a new PDF clears it: ' + JSON.stringify(d)); }
  // ended
  await pdqT("INSERT INTO c2m_price_doc (ref, audience, addressee, fields_json, effective, valid_till, created_by, created_at) VALUES ('VAN/PL/2026/090', 'dist', 'Distribution partners', '{}', '2026-10-11', '2026-10-20', 'yawar', '2026-10-11')");
  /* the state is kept 30 s per person (a direct write here does not end it): each check after a direct write reads as a person not read since */
  { const s = await state('tahir'); const d = ((s.docsState || {}).docs || []).find(x => x.audience === 'dist'); ok(d && d.ended === true && d.behind === false, "K1: a list past its Till is ended: " + JSON.stringify(s.docsState));
    ok(s.docsState && s.docsState.lists && s.docsState.lists.dist && s.docsState.lists.dist.till === '2026-10-20', 'K1: the VAN list dates go with it: ' + JSON.stringify(s.docsState && s.docsState.lists)); }

  // Renew with no price change
  R = await post('yawar', '/api/c2m/lists/revise', { list: 'dist', items: [], reason: 'Prices unchanged', urgent: true, urgentWhy: 'list ended' }); ok(R.s === 400 && /Change at least 1 price/.test(R.j.error), 'Renew: no item and no renew is refused, as before: ' + JSON.stringify(R.j));
  R = await post('yawar', '/api/c2m/lists/revise', { list: 'dist', items: [], renew: true, reason: 'Prices unchanged, list renewed', validTill: '2026-12-31', urgent: true, urgentWhy: 'list ended' }); ok(R.s === 200, 'Renew: new dates only are sent: ' + JSON.stringify(R.j));
  const [[rv]] = await pdq("SELECT id, items_json, status FROM c2m_list_revision WHERE list_name='dist' ORDER BY id DESC LIMIT 1");
  ok(rv && rv.items_json === '[]' && rv.status === 'proposed', 'Renew: the revision carries no price and waits for the COO');
  R = await post('tahir', `/api/c2m/lists/revisions/${rv.id}/approve`); ok(R.s === 200, 'Renew: the COO approves it: ' + JSON.stringify(R.j));
  { const [[lp]] = await pdq("SELECT data_json, issued, valid_till FROM c2m_list_price WHERE list_name='dist'"); const d = JSON.parse(lp.data_json);
    ok(String(lp.valid_till).slice(0, 10) === '2026-12-31' || (lp.valid_till instanceof Date && lp.valid_till.getDate() === 31), 'Renew: the list has its new Till: ' + lp.valid_till);
    ok(d.now === 4950, 'Renew: no price moved: ' + d.now); }
  // review of D-198: a renewal sent back is resent as a renewal
  R = await post('yawar', '/api/c2m/lists/revise', { list: 'dist', items: [], renew: true, reason: 'Renew again', validTill: '2027-01-31', urgent: true, urgentWhy: 'test' }); const [[rv2]] = await pdq("SELECT id FROM c2m_list_revision WHERE list_name='dist' ORDER BY id DESC LIMIT 1");
  R = await post('tahir', `/api/c2m/lists/revisions/${rv2.id}/sendback`, { reason: 'Till too far' }); ok(R.s === 200, 'Renew: the COO sends a renewal back: ' + JSON.stringify(R.j));
  R = await post('yawar', '/api/c2m/lists/revise', { list: 'dist', items: [], renew: true, reason: 'Renew, shorter', validTill: '2026-12-31', urgent: true, urgentWhy: 'test', replaceId: rv2.id }); ok(R.s === 200, 'Renew: resent as a renewal, replacing the one sent back: ' + JSON.stringify(R.j));
  { const [[o]] = await pdq('SELECT status FROM c2m_list_revision WHERE id=?', [rv2.id]); ok(o.status === 'replaced', 'Renew: the sent-back renewal is replaced: ' + o.status); }
  { const [[n]] = await pdq("SELECT id FROM c2m_list_revision WHERE list_name='dist' AND status='proposed'"); await post('tahir', `/api/c2m/lists/revisions/${n.id}/approve`); }

  // review of D-198: a VAN brand list issued today is not behind; a price approved after it makes it behind
  await pdqT("INSERT INTO c2m_list_price (list_name, product, pack, data_json, issued, valid_till) VALUES ('farmer', 'Humi Grow 8 KG', NULL, ?, '2026-11-01', NULL)", [JSON.stringify({ p: 'Humi Grow 8 KG', d: 'Potassium Humate', pb: 2850, sn: 2900, snc: 3000 })]);
  R = await post('tahir', '/api/c2m/pricedocs', { audience: 'dist' }); ok(R.s === 200, 'Lists: the distributor list is issued: ' + JSON.stringify(R.j)); const distDoc = R.j && R.j.id;
  R = await post('tahir', '/api/c2m/pricedocs', { audience: 'farmer_pb' }); ok(R.s === 200, 'Lists: the farmer list is issued: ' + JSON.stringify(R.j)); const farmDoc = R.j && R.j.id;
  { const r = await call('tahir', 'GET', '/api/c2m/pricedocs/latest'); const D1 = ((r.j || {}).docs || []); const a = D1.find(x => x.id === distDoc), b = D1.find(x => x.id === farmDoc);
    ok(a && a.behind === false && a.ended === false, 'Lists: a distributor list issued today is not behind (its previous prices changed on issue): ' + JSON.stringify(a));
    ok(b && b.behind === false, 'Lists: a farmer list issued today is not behind: ' + JSON.stringify(b)); }
  { const [[row]] = await pdq("SELECT id FROM c2m_list_price WHERE list_name='dist'");
    R = await post('yawar', '/api/c2m/lists/revise', { list: 'dist', items: [{ id: row.id, values: { now: '5100' } }], reason: 'Urea up', urgent: true, urgentWhy: 'test' }); ok(R.s === 200, 'Lists: a distributor price revision is sent: ' + JSON.stringify(R.j));
    const [[n]] = await pdq("SELECT id FROM c2m_list_revision WHERE list_name='dist' AND status='proposed'"); R = await post('tahir', `/api/c2m/lists/revisions/${n.id}/approve`); ok(R.s === 200, 'Lists: approved');
    const r = await call('tahir', 'GET', '/api/c2m/pricedocs/latest'); const a = ((r.j || {}).docs || []).find(x => x.id === distDoc), b = ((r.j || {}).docs || []).find(x => x.id === farmDoc);
    const dNew = ((r.j || {}).docs || []).find(x => x.audience === 'dist'); /* D-200: C2M issues the distributor PDF itself the day the revision takes effect, so the latest is current */
    ok(!a && dNew && dNew.id > distDoc && dNew.behind === false, 'Lists: after the approved revision C2M issued a new distributor PDF, not behind: ' + JSON.stringify(dNew));
    ok(b && b.behind === false, 'Lists: the farmer PDF, untouched, is not: ' + JSON.stringify(b)); }

  // A1: a waiting price is never cut off by the last 60
  const [op] = await pdqT("INSERT INTO c2m_price (client_pack_id, price, valid_from, reason, status, proposed_by, proposed_at) VALUES (?, 120, ?, 'Old waiting', 'proposed', 'yawar', NOW())", [pk, today]);
  for (let i = 0; i < 65; i++) await pdqT("INSERT INTO c2m_price (client_pack_id, price, valid_from, reason, status, proposed_by, proposed_at, decided_by, decided_at, back_reason) VALUES (?, 90, '2026-09-01', 'Old', 'replaced', 'yawar', '2026-09-01', 'tahir', '2026-09-01', NULL)", [pk]);
  { const s = await state('ahmer'); const P = s.proposals || []; ok(P.some(p => p.id === op.insertId && p.status === 'proposed'), 'A1: the waiting price is sent though 65 rows came after it');
    ok(P.length <= 62, 'A1: the decided ones are still cut at 60: ' + P.length); }
  // A1: an open setting request is never cut off by the last 20
  const [sq] = await pdqT("INSERT INTO c2m_setting_request (changes_json, summary, status, by_user, at) VALUES ('{}', 'Old open request', 'open', 'yawar', NOW())").catch(e => [{ insertId: null, e }]);
  if (sq.insertId) { for (let i = 0; i < 25; i++) await pdqT("INSERT INTO c2m_setting_request (changes_json, summary, status, by_user, at) VALUES ('{}', 'Decided', 'approved', 'yawar', NOW())");
    const s = await state('zara'); ok((s.settingRequests || []).some(r => r.id === sq.insertId), 'A1: an open setting request is sent though 25 came after it'); }
  else ok(false, 'A1: setting request insert failed: ' + (sq.e && sq.e.message));

  // D-210 (Tahir, 2 Dec 2026): the MRP printing list is checked against today's printed MRP
  R = await post('tahir', '/api/c2m/pricedocs', { audience: 'mrp' }); ok(R.s === 200, 'D-210: the MRP list is issued: ' + JSON.stringify(R.j)); const mrpDoc = R.j && R.j.id;
  { const r = await call('tahir', 'GET', '/api/c2m/pricedocs/latest'); const m = ((r.j || {}).docs || []).find(x => x.id === mrpDoc); ok(m && m.behind === false, 'D-210: an MRP list issued now matches today: ' + JSON.stringify(m)); }
  { const [[fr]] = await pdq("SELECT id, data_json FROM c2m_list_price WHERE list_name='farmer' AND product='Humi Grow 8 KG'"); const d = JSON.parse(fr.data_json); d.pmrp = 3300; await pdqT('UPDATE c2m_list_price SET data_json=? WHERE id=?', [JSON.stringify(d), fr.id]); }
  { const r = await call('tahir', 'GET', '/api/c2m/pricedocs/latest'); const m = ((r.j || {}).docs || []).find(x => x.id === mrpDoc); ok(m && m.behind === true, 'D-210: a new printed MRP makes the MRP list older than today: ' + JSON.stringify(m)); }
  { const r = await call('ali', 'GET', '/api/c2m/pricedocs/latest-mine'); ok(!((r.j || {}).docs || []).some(x => x.audience === 'mrp'), 'D-210: a KAM still never sees the MRP list'); }

  srv.close(); await pool.end();
  console.log(`routes-198: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });

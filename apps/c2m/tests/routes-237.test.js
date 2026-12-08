// D-237 (Tahir, 7 Dec 2026): "What need to be printed on product should be worked out from farmer sindh price but there should be a table
// or place where we can pick an alternate price, higher or lower, and that field ... be used a master table for the printed MRP purpose."
// His answers: worked from Sindh credit as now; never below a list price; stays fixed when a price moves, the table shows the new worked
// figure; its own table, the CFO or the COO sets it with no approval, every change recorded with who and when.
// Run: node apps/c2m/tests/routes-237.test.js (or give a routes file as the first argument). Needs the test database: see README.md.
const path = require('path');
const express = require('express'); const db = require('./_db.js');
const ROUTES = path.resolve(process.argv[2] || path.join(__dirname, '..', 'c2m-routes.js'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
(async () => {
  const pool = (await db.fresh(), db.pool(5));
  const pdq = (s, p) => pool.execute(s, p || []);
  const pdqT = (s, p) => pdq(s, p).then(r => { if (!/^\s*SELECT/i.test(s) && global.__c2mForget) global.__c2mForget(); return r; });
  await pdqT('DELETE FROM user_module_roles');
  for (const [u, r] of [['tahir', 'coo'], ['yawar', 'cfo'], ['majid', 'production'], ['ali', 'viewer']]) await pdqT('INSERT INTO user_module_roles (username, module, role) VALUES (?,?,?)', [u, 'c2m', r]);
  const [c] = await pdqT("INSERT INTO c2m_customer (name, o2s_names, grp, segment) VALUES ('VAN','VAN','VAN brand','VAN brand')");
  const [p1] = await pdqT("INSERT INTO c2m_client_product (customer_id, channel, brand, o2s_brand) VALUES (?, 'VAN brand', 'Vital Urea', 'Vital Urea')", [c.insertId]);
  const [k1] = await pdqT('INSERT INTO c2m_client_pack (client_product_id, pack_size) VALUES (?, 25)', [p1.insertId]); const P = k1.insertId;
  const [k2] = await pdqT('INSERT INTO c2m_client_pack (client_product_id, pack_size) VALUES (?, 50)', [p1.insertId]); const P2 = k2.insertId;
  const [k3] = await pdqT('INSERT INTO c2m_client_pack (client_product_id, pack_size) VALUES (?, 10)', [p1.insertId]); const P3 = k3.insertId;
  const row = async (list, product, pack, d) => (await pdqT('INSERT INTO c2m_list_price (list_name, product, pack, data_json, issued, valid_till) VALUES (?,?,?,?,?,NULL)', [list, product, pack, JSON.stringify(d), '2026-10-11']))[0].insertId;
  const dr = await row('dist', 'Vital Urea', '25 kg', { p: 'Vital Urea', pack: '25 kg', now: 4950, prev: 4950, fed: 5197.5, terms: 'TBD', packId: P });
  await row('dealer', 'Vital Urea', '25 kg', { p: 'Vital Urea', pack: '25 kg', nsv: 5000, disc: 0, net: 5000, netfed: 5250, packId: P });
  const f1 = await row('farmer', 'Vital Urea 25 kg', null, { p: 'Vital Urea 25 kg', pb: 5800, sn: 5900, snc: 6082.5, pmrp: 6100, packId: P });
  const f2 = await row('farmer', 'Vital Urea 50 kg', null, { p: 'Vital Urea 50 kg', pb: 9000, sn: 9100, snc: 9150, pmrp: 9200, packId: P2 });
  await row('dist', 'Vital Urea', '10 kg', { p: 'Vital Urea', pack: '10 kg', now: 2000, prev: 2000, fed: 2100, packId: P3 }); // on list 1 only: no farmer row, no MRP

  const app = express(); app.use(express.json());
  const auth = (req, res, next) => { req.user = { u: req.get('x-user') || 'tahir' }; next(); };
  require(ROUTES)(app, { pdq, pool, auth, path, fs: require('fs'), crypto: require('crypto'), services: {}, noAutoPull: true });
  global.__c2mForget = app.locals.c2mForgetKept;
  app.use((e, req, res, next) => res.status(e.status || 500).json({ error: e.message }));
  const srv = app.listen(0); const port = srv.address().port;
  const call = async (u, mt, p, b) => { const r = await fetch(`http://localhost:${port}${p}`, { method: mt, headers: { 'x-user': u, 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); let j = null; try { j = await r.json(); } catch (_) {} return { s: r.status, j }; };
  const post = (u, p, b) => call(u, 'POST', p, b || {});
  const data = async id => JSON.parse((await pdq('SELECT data_json FROM c2m_list_price WHERE id=?', [id]))[0][0].data_json);
  const table = async (u = 'yawar') => ((await call(u, 'GET', '/api/c2m/mrp')).j || {}).rows || [];
  try {
    await call('tahir', 'GET', '/api/c2m/state'); // the first load carries the lists as they are
    // 1. The table: worked MRP beside the printed one, and the highest list price
    let T = await table(); const t1 = () => T.find(x => x.packId === P), t2 = () => T.find(x => x.packId === P2);
    ok(T.length === 2 && !T.some(x => x.packId === P3), '(1) 1 row per VAN pack on the farmer lists; a pack on list 1 only has none: ' + T.length);
    ok(t1() && t1().worked === 6100 && t1().mrp === 6100 && t1().snc === 6082.5 && t1().basis === 'Sindh credit', '(1) worked MRP = Sindh credit 6,082.50 up to the next Rs 50 = 6,100; printed 6,100: ' + JSON.stringify(t1()));
    ok(t1().floor === 6082.5 && t1().floorWord === 'Farmer, Sindh credit', '(1) the highest list price it may not go below: Sindh credit 6,082.50: ' + JSON.stringify(t1()));
    ok(t2() && t2().worked === 9150 && t2().mrp === 9200 && t2().by === null, '(1) the 50 kg pack: worked 9,150 (Sindh credit 9,150 is already a step of Rs 50), printed 9,200 (an alternate), set by nobody yet: ' + JSON.stringify(t2()));
    // 2. Who may set it
    for (const u of ['majid', 'ali']) { const R = await post(u, `/api/c2m/mrp/${P}`, { mrp: 6500 }); ok(R.s === 403, `(2) ${u} cannot set a printed MRP: ${R.s}`); }
    ok((await call('ali', 'GET', '/api/c2m/mrp')).s === 403, '(2) a price list viewer cannot read the table');
    // 3. Never below a list price; whole rupees
    let R = await post('yawar', `/api/c2m/mrp/${P}`, { mrp: 6050 }); ok(R.s === 400 && /Farmer, Sindh credit Rs 6,083/.test(R.j.error) && /Rs 6,083 or more/.test(R.j.error), '(3) below Sindh credit 6,082.50 is refused, naming it and the lowest allowed: ' + JSON.stringify(R.j));
    R = await post('yawar', `/api/c2m/mrp/${P}`, { mrp: '6150.5' }); ok(R.s === 400 && /whole rupees/.test(R.j.error), '(3) whole rupees only');
    R = await post('yawar', `/api/c2m/mrp/${P}`, { mrp: 6100 }); ok(R.s === 400 && /already Rs 6,100/.test(R.j.error), '(3) the same figure is no change');
    R = await post('yawar', `/api/c2m/mrp/${P3}`, { mrp: 2500 }); ok(R.s === 400 && /no farmer list/.test(R.j.error), '(3) a pack on no farmer list has no printed MRP to set');
    ok((await data(f1)).pmrp === 6100, '(3) nothing refused was saved');
    // 4. Lower than the worked figure (at or above every list price), no approval, recorded
    R = await post('yawar', `/api/c2m/mrp/${P}`, { mrp: 6090 }); ok(R.s === 200 && R.j.mrp === 6090 && R.j.was === 6100, '(4) the CFO sets 6,090, below the worked 6,100 and above every list price: ' + JSON.stringify(R.j));
    { const d = await data(f1); ok(d.pmrp === 6090 && d.pmrpBy === 'yawar' && /^\d{4}-\d{2}-\d{2}/.test(d.pmrpAt || ''), '(4) in force at once, with who and when: ' + JSON.stringify(d)); }
    ok(Number((await pdq('SELECT COUNT(*) n FROM c2m_list_revision'))[0][0].n) === 0, '(4) no approval: no revision made');
    { const [[a]] = await pdq("SELECT by_user, old_value, new_value, why FROM c2m_audit WHERE entity='list_price' AND action='printed_mrp' ORDER BY id DESC LIMIT 1"); ok(a && a.by_user === 'yawar' && /6100/.test(a.old_value) && /6090/.test(a.new_value) && /D-237/.test(a.why), '(4) the change record: ' + JSON.stringify(a)); }
    T = await table(); ok(t1().mrp === 6090 && t1().worked === 6100 && t1().by === 'yawar', '(4) the table: printed 6,090 beside worked 6,100, set by the CFO');
    R = await post('tahir', `/api/c2m/mrp/${P2}`, { mrp: 9500 }); ok(R.s === 200 && (await data(f2)).pmrp === 9500, '(4) the COO sets a higher one, 9,500, no approval');
    // 5. It never follows a price by itself; the worked figure shows the new one
    await pdqT('UPDATE c2m_list_price SET data_json=? WHERE id=?', [JSON.stringify({ ...(await data(f1)), snc: 6200 }), f1]);
    T = await table(); ok(t1().mrp === 6090 && t1().worked === 6200, '(5) Sindh credit moves to 6,200: the printed MRP stays 6,090, the worked figure shows 6,200: ' + JSON.stringify(t1()));
    { const S = (await call('tahir', 'GET', '/api/c2m/state')).j || {}; ok((S.mrpIssues || []).some(x => x.packId === P && x.field === 'snc'), '(5) and Approvals names the price above it, as before (D-122)'); }
    await pdqT('UPDATE c2m_list_price SET data_json=? WHERE id=?', [JSON.stringify({ ...(await data(f1)), snc: 6082.5 }), f1]);
    // 6. A price waiting for approval counts too, and the worked figure after it shows
    R = await post('yawar', '/api/c2m/lists/revise-all', { lists: { farmer: [{ id: f2, values: { pb: '9000', sn: '9100', snc: '9400' } }] }, reason: 'Up', when: 'now' }); ok(R.s === 200, '(6) a farmer price package waits for the COO: ' + JSON.stringify(R.j)); const b6 = R.j && R.j.bundle;
    T = await table(); ok(t2().workedNext === 9400 && t2().floor === 9400, '(6) the table shows the worked 9,400 once it is in force, and counts its price: ' + JSON.stringify(t2()));
    R = await post('tahir', `/api/c2m/mrp/${P2}`, { mrp: 9300 }); ok(R.s === 400 && /Rs 9,400 or more/.test(R.j.error), '(6) the MRP cannot go below a waiting price: ' + JSON.stringify(R.j));
    // 6b. Review: today's price always counts, even while a cut waits for the COO
    R = await post('tahir', `/api/c2m/lists/bundle/${b6}/approve`); ok(R.s === 200, '(6b) the waiting package is approved');
    R = await post('yawar', '/api/c2m/lists/revise-all', { lists: { farmer: [{ id: f1, values: { pb: '5800', sn: '5900', snc: '5000' } }] }, reason: 'Cut', when: 'now' }); ok(R.s === 200, '(6b) a cut of Sindh credit to 5,000 waits for the COO: ' + JSON.stringify(R.j)); const bc = R.j && R.j.bundle;
    R = await post('yawar', `/api/c2m/mrp/${P}`, { mrp: 6000 }); ok(R.s === 400 && /Rs 6,083 or more/.test(R.j.error), '(6b) the MRP cannot go below today\'s Sindh credit 6,082.50 while the cut waits: ' + JSON.stringify(R.j));
    R = await post('tahir', `/api/c2m/lists/bundle/${bc}/approve`); ok(R.s === 200, '(6b) the cut is approved');
    // 7. D-238 (Tahir, 8 Dec 2026): a higher MRP goes with its price and waits for the COO; a lower one is set on Printed MRP
    R = await post('yawar', '/api/c2m/lists/revise-all', { lists: { farmer: [{ id: f1, values: { pmrp: '6000' } }] }, reason: 'MRP', when: 'now' }); ok(R.s === 400 && /lower printed MRP/.test(R.j.error) && /Printed MRP/.test(R.j.error), '(7) a lower MRP sent with prices is refused: it is set on Printed MRP: ' + JSON.stringify(R.j));
    R = await post('yawar', '/api/c2m/lists/revise-all', { lists: { farmer: [{ id: f1, values: { pb: '6200' } }] }, reason: 'Up', when: 'now' }); ok(R.s === 400 && /raise the printed MRP in the same send/.test(R.j.error), '(7) Punjab 6,200 above the MRP 6,090 alone is refused, pointing to the same send: ' + JSON.stringify(R.j));
    R = await post('yawar', '/api/c2m/lists/revise-all', { lists: { farmer: [{ id: f1, values: { pb: '6200', pmrp: '6300' } }] }, reason: 'Up', when: 'now' }); ok(R.s === 200, '(7) Punjab 6,200 with MRP 6,300 in the same send is accepted: ' + JSON.stringify(R.j)); const bu = R.j && R.j.bundle;
    ok((await data(f1)).pmrp === 6090, '(7) the higher MRP is not in force before the COO approves');
    T = await table(); ok(t1().mrp === 6090 && t1().mrpNext === 6300, '(7) Printed MRP shows 6,300 waiting with the prices: ' + JSON.stringify(t1()));
    R = await post('yawar', `/api/c2m/mrp/${P}`, { mrp: 6400 }); ok(R.s === 400 && /not yet in force/.test(R.j.error), '(7) and cannot be changed on Printed MRP while it waits');
    R = await post('tahir', `/api/c2m/lists/bundle/${bu}/approve`); ok(R.s === 200, '(7) the COO approves the prices');
    { const d = await data(f1); ok(d.pmrp === 6300 && d.pb === 6200 && d.pmrpBy === 'yawar' && !!d.pmrpAt, '(7) the MRP takes effect with the price; Set by names the CFO who typed it: ' + JSON.stringify({ pmrp: d.pmrp, pb: d.pb, by: d.pmrpBy })); }
    // 7b. Review of D-238: 0 is refused; a revision never lowers the MRP in force; Withdraw takes back the whole send; terms never reach a page
    R = await post('yawar', '/api/c2m/lists/revise-all', { lists: { farmer: [{ id: f1, values: { pmrp: '0' } }] }, reason: 'x', when: 'now' }); ok(R.s === 400 && /whole rupee above 0/.test(R.j.error), '(7b) an MRP of 0 sent with prices is refused: ' + JSON.stringify(R.j));
    R = await post('yawar', '/api/c2m/lists/revise-all', { lists: { farmer: [{ id: f1, values: { pb: '6250', pmrp: '6400' } }] }, reason: 'Up', when: 'now' }); ok(R.s === 200, '(7b) Punjab 6,250 with MRP 6,400 waits: ' + JSON.stringify(R.j)); const b7 = R.j && R.j.bundle;
    { const d = await data(f1); d.pmrp = 6500; await pdqT('UPDATE c2m_list_price SET data_json=? WHERE id=?', [JSON.stringify(d), f1]); } // the MRP in force moved above 6,400 meanwhile
    R = await post('tahir', `/api/c2m/lists/bundle/${b7}/approve`); ok(R.s === 200, '(7b) approved');
    { const d = await data(f1); ok(d.pmrp === 6500 && d.pb === 6250, '(7b) the waiting 6,400 never lowers the 6,500 in force; the price still applies: ' + JSON.stringify({ pmrp: d.pmrp, pb: d.pb })); }
    R = await post('yawar', '/api/c2m/lists/revise-all', { lists: { farmer: [{ id: f1, values: { pb: '6300', pmrp: '6600' } }], dist: [{ id: dr, values: { now: '5100' } }] }, reason: 'Next month', when: 'month' }); ok(R.s === 200 && R.j.lists === 2, '(7b) a send of 2 lists for the 1st: ' + JSON.stringify(R.j)); const b8 = R.j && R.j.bundle;
    R = await post('tahir', `/api/c2m/lists/bundle/${b8}/approve`); ok(R.s === 200 && R.j.waitsUntil, '(7b) approved, waiting for the 1st: ' + JSON.stringify(R.j));
    { const [rv] = await pdq('SELECT id, list_name FROM c2m_list_revision WHERE bundle_id=?', [b8]); const fr = rv.find(x => x.list_name === 'farmer');
      R = await post('tahir', `/api/c2m/lists/revisions/${fr.id}/withdraw`, { why: 'Not now' }); ok(R.s === 200, '(7b) the COO withdraws the farmer part: ' + JSON.stringify(R.j));
      const [st] = await pdq('SELECT status FROM c2m_list_revision WHERE bundle_id=?', [b8]); ok(st.length === 2 && st.every(x => x.status === 'withdrawn'), '(7b) Withdraw takes back the whole send, so the distributor price never comes in without its MRP: ' + JSON.stringify(st)); }
    { const S = (await call('tahir', 'GET', '/api/c2m/state')).j || {}; const L = (S.lists || {}).dist || []; const raw = (S.listItems || []).filter(x => x.list === 'dist'); ok(L.length && !L.some(x => 'terms' in x) && !raw.some(x => x.data && 'terms' in x.data) && (await pdq('SELECT data_json FROM c2m_list_price WHERE id=?', [dr]))[0][0].data_json.includes('TBD'), '(7b) payment terms stay in the database and never reach a list page'); }
    // 8. The MRP printing list asks for a new PDF after a change (D-236: its MRP is its price)
    R = await post('tahir', '/api/c2m/pricedocs', { audience: 'mrp' }); ok(R.s === 200, '(8) the MRP printing list is issued: ' + JSON.stringify(R.j)); const md = R.j && R.j.id;
    R = await post('tahir', `/api/c2m/mrp/${P}`, { mrp: 6550 }); ok(R.s === 200, '(8) a printed MRP changes on Printed MRP: ' + JSON.stringify(R.j));
    { const D = ((await call('tahir', 'GET', '/api/c2m/pricedocs/latest')).j || {}).docs || []; const m = D.find(x => x.id === md); ok(m && m.behind === true, '(8) the MRP printing list now asks for a new PDF: ' + JSON.stringify(m));
      const dd = D.find(x => x.audience === 'dist'); ok(!dd || dd.behind === false, '(8) no other list is touched'); }
  } catch (e) { fail++; console.log('FAIL crashed: ' + (e && e.stack)); }
  srv.close(); await pool.end(); console.log(`routes-237: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
})();

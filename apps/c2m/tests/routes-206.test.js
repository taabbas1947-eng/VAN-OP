// D-206 (1 Dec 2026): the open items of the review of 1 Dec. A5: 1 waiting request per company setting, a second is refused.
// F5: forward months are whole months from 1 to 24. F3: a revision that adds a pack already on a row of its list records the
// change of that row, so the price check of an older PO puts the row back as it was instead of taking it off the list.
// Run: node apps/c2m/tests/routes-206.test.js (or give a routes file as the first argument). Needs the test database: see README.md.
const path = require('path');
const express = require('express'); const db = require('./_db.js');
const pc = require('../c2m-pricecheck.js');
const ROUTES = path.resolve(process.argv[2] || path.join(__dirname, '..', 'c2m-routes.js'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
(async () => {
  const pool = (await db.fresh(), db.pool(5));
  const pdq = (s, p) => pool.execute(s, p || []);
  const pdqT = (s, p) => pdq(s, p).then(r => { if (!/^\s*SELECT/i.test(s) && global.__c2mForget) global.__c2mForget(); return r; });
  await pdqT('DELETE FROM user_module_roles');
  for (const [u, r] of [['tahir', 'coo'], ['yawar', 'cfo']]) await pdqT('INSERT INTO user_module_roles (username, module, role) VALUES (?,?,?)', [u, 'c2m', r]);
  const today = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
  const yday = new Date(Date.parse(today + 'T00:00:00Z') - 864e5).toISOString().slice(0, 10);

  const app = express(); app.use(express.json());
  const auth = (req, res, next) => { req.user = { u: req.get('x-user') || 'tahir' }; next(); };
  require(ROUTES)(app, { pdq, pool, auth, path, fs: require('fs'), crypto: require('crypto'), services: {}, noAutoPull: true });
  global.__c2mForget = app.locals.c2mForgetKept;
  app.use((e, req, res, next) => res.status(e.status || 500).json({ error: e.message }));
  const srv = app.listen(0); const port = srv.address().port;
  const call = async (u, mt, p, b) => { const r = await fetch(`http://localhost:${port}${p}`, { method: mt, headers: { 'x-user': u, 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); let j = null; try { j = await r.json(); } catch (_) {} return { s: r.status, j }; };
  const post = (u, p, b) => call(u, 'POST', p, b || {});
  const openReqs = async () => (await pdq("SELECT id, changes_json FROM c2m_setting_request WHERE status='open' ORDER BY id"))[0];

  // F5: forward months
  for (const v of ['0', '2.5', '25']) { const R = await post('yawar', '/api/c2m/settings', { changes: { forward_months: v } }); ok(R.s === 400 && /whole months, from 1 to 24/.test((R.j || {}).error), `forward months ${v} is refused: ` + JSON.stringify(R.j)); }
  // A5: 1 waiting request per setting
  let R = await post('yawar', '/api/c2m/settings', { changes: { reapprove_pct: '4' } }); ok(R.s === 200 && R.j.pending === 1, 'a change to the re-approval % waits for the COO: ' + JSON.stringify(R.j));
  R = await post('yawar', '/api/c2m/settings', { changes: { reapprove_pct: '5' } }); ok(R.s === 400 && /already waits for the COO/.test(R.j.error), 'a second change to the same setting is refused: ' + JSON.stringify(R.j));
  ok((await openReqs()).length === 1, '1 request waits, not 2');
  R = await post('yawar', '/api/c2m/settings', { changes: { reapprove_pct: '5', forward_months: '6' } }); ok(R.s === 400 && (await openReqs()).length === 1, 'a send with the busy setting and another is refused whole, nothing saved');
  R = await post('yawar', '/api/c2m/settings', { changes: { ambition_gp: '30', reapprove_pct: '6' } }); { const [[amb]] = await pdq("SELECT v FROM c2m_setting WHERE k='ambition_gp'"); const [[nt]] = await pdq("SELECT COUNT(*) n FROM c2m_notice WHERE text LIKE '%ambition%'").catch(() => [[{ n: 0 }]]); ok(R.s === 400 && String(amb.v) !== '30' && Number(nt.n) === 0, 'a setting that saves at once is not saved either when the send names a waiting one (refused whole): ' + amb.v); }
  R = await post('yawar', '/api/c2m/settings', { changes: { forward_months: '6' } }); ok(R.s === 200 && R.j.pending === 1 && (await openReqs()).length === 2, 'another setting can still be sent: ' + JSON.stringify(R.j));
  { const first = (await openReqs()).find(o => 'reapprove_pct' in JSON.parse(o.changes_json)); R = await post('tahir', `/api/c2m/settings/requests/${first.id}/refuse`, { reason: 'Keep 3' }); ok(R.s === 200, 'the COO refuses the waiting one'); }
  R = await post('yawar', '/api/c2m/settings', { changes: { reapprove_pct: '5' } }); ok(R.s === 200 && R.j.pending === 1, 'after his decision a new change can be sent: ' + JSON.stringify(R.j));

  // F3: a revision adding a pack that a row of the list is already on
  const [c] = await pdqT("INSERT INTO c2m_customer (name, o2s_names, grp, segment) VALUES ('VAN','VAN','VAN brand','VAN brand')");
  const [p1] = await pdqT("INSERT INTO c2m_client_product (customer_id, channel, brand, o2s_brand) VALUES (?, 'VAN brand', 'Vital Urea', 'Vital Urea')", [c.insertId]);
  const [k] = await pdqT('INSERT INTO c2m_client_pack (client_product_id, pack_size) VALUES (?, 25)', [p1.insertId]); const pid = k.insertId;
  const [row] = await pdqT("INSERT INTO c2m_list_price (list_name, product, pack, data_json, issued, valid_till) VALUES ('dist', 'Vital Urea', '25 kg', ?, '2026-10-11', NULL)", [JSON.stringify({ p: 'Vital Urea', pack: '25 kg', now: 4950, prev: 4950, packId: pid })]);
  const items = [{ id: null, packId: pid, added: 1, product: 'Vital Urea', pack: '25 kg', from: {}, to: { now: 5100 } }];
  const [rv] = await pdqT("INSERT INTO c2m_list_revision (list_name, items_json, reason, valid_from, status, proposed_by, proposed_at, decided_by, decided_at, applied) VALUES ('dist', ?, 'Urea up', ?, 'approved', 'yawar', ?, 'tahir', ?, 0)", [JSON.stringify(items), today, today + ' 08:00:00', today + ' 09:00:00']);
  R = await call('tahir', 'GET', '/api/c2m/state'); ok(R.s === 200, 'the state loads and applies the revision due today');
  { const [[x]] = await pdq('SELECT applied, items_json FROM c2m_list_revision WHERE id=?', [rv.insertId]); const it = JSON.parse(x.items_json)[0];
    ok(Number(x.applied) === 1, 'the revision is applied');
    ok(Number(it.id) === row.insertId && !it.added && it.linked === 1 && it.from && it.from.now === 4950, 'the item is recorded as a change of the row already on the pack, with its price before: ' + JSON.stringify(it));
    const [L] = await pdq("SELECT id, data_json FROM c2m_list_price WHERE list_name='dist'"); ok(L.length === 1 && JSON.parse(L[0].data_json).now === 5100, 'no second row; the row takes the new price');
    const now = L.map(r => ({ id: r.id, d: JSON.parse(r.data_json) }));
    const before = pc.rowsOnDate('dist', now, [], [{ id: rv.insertId, valid_from: today, decided_at: today + ' 09:00:00', items: JSON.parse(x.items_json) }], yday);
    ok(before.length === 1 && before[0].now === 4950, 'a PO of the day before still finds the row, at its price then: ' + JSON.stringify(before));
    const chk = pc.check({ received: yday, channel: 'Distributor', region: 'Punjab', net: 4950 / 25, size: 25, packId: pid }, { fedPct: 5, listsOn: () => before, packNames: () => ['Vital Urea'], soldPer: () => 'kg' });
    ok(chk.state === 'at', 'that PO is "At list price", not "Not on its list": ' + JSON.stringify(chk)); }

  srv.close(); await pool.end(); await db.close?.();
  console.log(`routes-206: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); console.log(`routes-206: ${pass} pass, ${fail + 1} fail`); process.exit(1); });

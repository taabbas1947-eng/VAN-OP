// D-200 (1 Dec 2026): the monthly price cycle: VAN list dates (1st to month end; monthly or mid-month), "No change" renews by itself,
// white label packages, prices in force the day approved, C2M issues the PDFs itself: route checks.
// Run: node apps/c2m/tests/routes-200.test.js (or give a routes file as the first argument). Needs the test database: see README.md.
const path = require('path');
const express = require('express'); const db = require('./_db.js');
const ROUTES = path.resolve(process.argv[2] || path.join(__dirname, '..', 'c2m-routes.js'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
(async () => {
  const pool = (await db.fresh(), db.pool(5));
  const pdq = (s, p) => pool.execute(s, p || []);
  const pdqT = (s, p) => pdq(s, p).then(r => { if (!/^\s*SELECT/i.test(s) && global.__c2mForget) global.__c2mForget(); return r; });
  await pdqT('DELETE FROM user_module_roles');
  for (const [u, r] of [['tahir', 'coo'], ['ahmer', 'coo'], ['zara', 'coo'], ['yawar', 'cfo'], ['majid', 'production']]) await pdqT('INSERT INTO user_module_roles (username, module, role) VALUES (?,?,?)', [u, 'c2m', r]);
  const today = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10), M = today.slice(0, 7);
  const [y, m] = M.split('-').map(Number); const N = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 7);
  const end = mm => { const [a, b] = mm.split('-').map(Number); return new Date(Date.UTC(a, b, 0)).toISOString().slice(0, 10); };
  const [c] = await pdqT("INSERT INTO c2m_customer (name, o2s_names, grp, segment, price_rule) VALUES ('Rudolf','Rudolf','White label','White label','time')");
  const [p1] = await pdqT("INSERT INTO c2m_client_product (customer_id, channel, brand, o2s_brand, target_gp) VALUES (?, 'White label', 'Basic', 'Basic', 10)", [c.insertId]); const cp = p1.insertId;
  const [k1] = await pdqT('INSERT INTO c2m_client_pack (client_product_id, pack_size) VALUES (?, 10)', [cp]); const pk1 = k1.insertId;
  const [k2] = await pdqT('INSERT INTO c2m_client_pack (client_product_id, pack_size) VALUES (?, 25)', [cp]); const pk2 = k2.insertId;
  await pdqT("INSERT INTO c2m_list_price (list_name, product, pack, data_json, issued, valid_till) VALUES ('dist', 'Vital Urea', '25 kg', ?, '2026-10-11', '2026-10-20')", [JSON.stringify({ p: 'Vital Urea', d: 'Urea', pack: '25 kg', now: 4950, prev: 4950, fed: 5197.5, mrp: 6500 })]);
  await pdqT("INSERT INTO c2m_list_price (list_name, product, pack, data_json, issued, valid_till) VALUES ('dealer', 'Vital Urea', '25 kg', ?, '2026-10-11', '2026-10-20')", [JSON.stringify({ p: 'Vital Urea', d: 'Urea', pack: '25 kg', nsv: 4800, disc: 0.02 })]);

  const app = express(); app.use(express.json());
  const auth = (req, res, next) => { req.user = { u: req.get('x-user') || 'tahir' }; next(); };
  require(ROUTES)(app, { pdq, pool, auth, path, fs: require('fs'), crypto: require('crypto'), services: {}, noAutoPull: true });
  global.__c2mForget = app.locals.c2mForgetKept;
  app.use((e, req, res, next) => res.status(e.status || 500).json({ error: e.message }));
  const srv = app.listen(0); const port = srv.address().port;
  const call = async (u, mt, p, b) => { const r = await fetch(`http://localhost:${port}${p}`, { method: mt, headers: { 'x-user': u, 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); let j = null; try { j = await r.json(); } catch (_) {} return { s: r.status, j }; };
  const post = (u, p, b) => call(u, 'POST', p, b || {});
  const docs = async aud => (await pdq('SELECT id, ref, audience, effective, valid_till, fields_json FROM c2m_price_doc WHERE audience=? ORDER BY id', [aud]))[0];

  // 1. "No change" for a VAN list this month renews it today, to the month's end, and C2M issues its PDF; no COO step
  let R = await post('yawar', '/api/c2m/reviews', { kind: 'list', ref: 'dist', month: M }); ok(R.s === 200 && R.j.renewedFrom === today && R.j.till === end(M), 'No change, this month: renewed from today to the month end: ' + JSON.stringify(R.j));
  { const [[lp]] = await pdq("SELECT issued, valid_till FROM c2m_list_price WHERE list_name='dist'"); ok(String(lp.issued).slice(0, 10) === today && String(lp.valid_till).slice(0, 10) === end(M), 'the list has its new dates: ' + JSON.stringify(lp)); }
  { const D = await docs('dist'); ok(D.length === 1 && String(D[0].effective).slice(0, 10) === today && String(D[0].valid_till).slice(0, 10) === end(M), 'C2M issued the distributor PDF itself: ' + JSON.stringify(D.map(d => [d.ref, d.effective, d.valid_till]))); }
  R = await post('yawar', '/api/c2m/reviews', { kind: 'list', ref: 'dist', month: M }); ok(R.s === 400 && /Already reviewed/.test(R.j.error), 'a list is reviewed once a month');
  R = await post('yawar', '/api/c2m/reviews', { kind: 'list', ref: 'dist', month: '2025-01' }); ok(R.s === 400 && /this month or the next/.test(R.j.error), 'only this month or the next');
  R = await post('majid', '/api/c2m/reviews', { kind: 'list', ref: 'dist', month: N }); ok(R.s === 403, 'a role without the right cannot review: ' + R.s);
  // 2. "No change" for next month waits for the 1st (approved, not applied)
  R = await post('yawar', '/api/c2m/reviews', { kind: 'list', ref: 'dist', month: N }); ok(R.s === 200 && R.j.renewedFrom === N + '-01' && R.j.till === end(N), 'No change, next month: from the 1st to its last day: ' + JSON.stringify(R.j));
  { const [[r]] = await pdq("SELECT status, applied, items_json FROM c2m_list_revision WHERE list_name='dist' ORDER BY id DESC LIMIT 1"); ok(r.status === 'approved' && Number(r.applied) === 0 && r.items_json === '[]', 'it waits for the 1st with no price: ' + JSON.stringify(r)); }
  { const [n] = await pdq("SELECT text FROM c2m_notice WHERE for_role='coo' AND text LIKE '%no change%'"); ok(n.length === 2, 'the COO is told each time: ' + n.length); }
  // review of D-200: next month's No change (waiting for the 1st) does not block a mid-month change of the same list
  { const [[drow0]] = await pdq("SELECT id FROM c2m_list_price WHERE list_name='dist'"); R = await post('yawar', '/api/c2m/lists/revise', { list: 'dist', items: [{ id: drow0.id, values: { now: '5000' } }], reason: 'Urea up mid-month', when: 'now' }); ok(R.s === 200, 'a mid-month package goes while next month\'s renewal waits: ' + JSON.stringify(R.j));
    R = await post('yawar', '/api/c2m/lists/revise', { list: 'dist', items: [{ id: drow0.id, values: { now: '5050' } }], reason: 'x', when: 'month' }); ok(R.s === 400, 'a second package of the same list still waits its turn: ' + R.s);
    const [[rid]] = await pdq("SELECT id FROM c2m_list_revision WHERE list_name='dist' AND status='proposed'"); R = await post('tahir', `/api/c2m/lists/revisions/${rid.id}/sendback`, { reason: 'Hold' }); ok(R.s === 200, 'sent back'); }
  // 3. A mid-month package: from the day approved, to the month's end
  const [[drow]] = await pdq("SELECT id FROM c2m_list_price WHERE list_name='dealer'");
  R = await post('yawar', '/api/c2m/lists/revise', { list: 'dealer', items: [{ id: drow.id, values: { nsv: '4900' } }], reason: 'Urea up', when: 'now' }); ok(R.s === 200, 'a mid-month package is sent: ' + JSON.stringify(R.j));
  { const [[r]] = await pdq("SELECT id, valid_from, valid_till FROM c2m_list_revision WHERE list_name='dealer' AND status='proposed'"); ok(String(r.valid_from).slice(0, 10) === today && String(r.valid_till).slice(0, 10) === end(M), 'its dates: today to the month end');
    R = await post('tahir', `/api/c2m/lists/revisions/${r.id}/approve`); ok(R.s === 200 && R.j.waitsUntil == null, 'approved: in force today (no Monday): ' + JSON.stringify(R.j)); }
  { const D = await docs('dealer'); ok(D.length === 1 && String(D[0].effective).slice(0, 10) === today, 'C2M issued the dealer PDF the same day'); const [[lp]] = await pdq("SELECT data_json FROM c2m_list_price WHERE list_name='dealer'"); ok(JSON.parse(lp.data_json).nsv === 4900, 'the price is in force'); }
  // 4. The monthly package: from the 1st of next month; recorded as the review
  R = await post('yawar', '/api/c2m/lists/revise', { list: 'dealer', items: [{ id: drow.id, values: { nsv: '5000' } }], reason: 'January', when: 'month' }); ok(R.s === 200, 'the monthly package is sent');
  { const [[r]] = await pdq("SELECT id, valid_from, valid_till FROM c2m_list_revision WHERE list_name='dealer' AND status='proposed'"); ok(String(r.valid_from).slice(0, 10) === N + '-01' && String(r.valid_till).slice(0, 10) === end(N), 'its dates: the 1st to the last of next month');
    const [[rv]] = await pdq("SELECT outcome, ref_id FROM c2m_review WHERE kind='list' AND ref='dealer' AND month=?", [N]); ok(rv && rv.outcome === 'package' && Number(rv.ref_id) === Number(r.id), 'it counts as next month\'s review');
    R = await post('tahir', `/api/c2m/lists/revisions/${r.id}/approve`); ok(R.s === 200 && R.j.waitsUntil === N + '-01', 'approved early: it waits for the 1st: ' + JSON.stringify(R.j)); }
  R = await post('yawar', '/api/c2m/reviews', { kind: 'list', ref: 'dealer', month: N }); ok(R.s === 400, 'no No change on top of a package of the same month');
  // 5. White label: a package of 2 prices, approved as a whole, in force today; the client's list is issued
  R = await post('yawar', '/api/c2m/prices/package', { client: 'Rudolf', items: [{ packId: pk1, price: 120 }, { packId: pk2, price: 118 }], reason: 'Raw material cost change' });
  ok(R.s === 400 && /not costed/.test(R.j.error) && /Basic 10 kg for Rudolf/.test(R.j.error), 'a package names the pack that stops it (not costed here): ' + JSON.stringify(R.j));
  { const [n] = await pdq('SELECT COUNT(*) n FROM c2m_price'); ok(Number(n[0].n) === 0, 'and nothing of it is saved'); }
  // costed packs: give them prices directly as a package would (the cost engine needs a full recipe; the package rules are checked above)
  const [a1] = await pdqT("INSERT INTO c2m_price (client_pack_id, price, valid_from, reason, status, proposed_by, proposed_at) VALUES (?, 120, ?, 'Raw material cost change', 'proposed', 'yawar', NOW())", [pk1, today]);
  const [a2] = await pdqT("INSERT INTO c2m_price (client_pack_id, price, valid_from, reason, status, proposed_by, proposed_at) VALUES (?, 118, ?, 'Raw material cost change', 'proposed', 'yawar', NOW())", [pk2, today]);
  await pdqT('UPDATE c2m_price SET batch_id=? WHERE id IN (?,?)', [a1.insertId, a1.insertId, a2.insertId]);
  R = await post('tahir', `/api/c2m/prices/${a1.insertId}/approve`); ok(R.s === 400 && /part of a package/.test(R.j.error), 'a price of a package is not approved alone');
  R = await post('tahir', `/api/c2m/prices/${a1.insertId}/sendback`, { reason: 'x' }); ok(R.s === 400 && /part of a package/.test(R.j.error), 'nor sent back alone');
  { const s = (await call('tahir', 'GET', '/api/c2m/state')).j || {}; ok((s.proposals || []).filter(p => p.batchId === a1.insertId).length === 2 && s.m019 === true, 'the state carries the package and m019'); }
  /* D-236: a white label client gets a list only once its first one is made: the COO makes Rudolf's first, then C2M keeps issuing it */
  { const r0 = await post('tahir', '/api/c2m/pricedocs', { audience: 'wl', client: 'Rudolf' }); ok(r0.s === 200, 'D-236: Rudolf\'s first list is made in the builder'); }
  R = await post('tahir', `/api/c2m/prices/package/${a1.insertId}/approve`); ok(R.s === 200 && R.j.n === 2 && /^VAN\/PL\//.test(R.j.ref || ''), 'the COO approves the package; its list is issued: ' + JSON.stringify(R.j));
  { const [P] = await pdq('SELECT status, valid_from FROM c2m_price WHERE batch_id=?', [a1.insertId]); ok(P.every(p => p.status === 'approved' && String(p.valid_from).slice(0, 10) === today), 'both in force today: ' + JSON.stringify(P)); }
  { const D = await docs('wl'); ok(D.length === 2 && JSON.parse(D[1].fields_json).client === 'Rudolf' && String(D[1].valid_till).slice(0, 10) === end(M), 'the client\'s monthly list, to the month end'); }
  { const [n] = await pdq("SELECT text FROM c2m_notice WHERE for_role='cfo' ORDER BY id DESC LIMIT 1"); ok(/^Approved by the COO: 2 prices for Rudolf, in force from today\. Its price list VAN\/PL\//.test(n[0].text), 'the CFO is told once: ' + n[0].text); }
  // send back as a whole
  const [b1] = await pdqT("INSERT INTO c2m_price (client_pack_id, price, valid_from, reason, status, proposed_by, proposed_at) VALUES (?, 125, ?, 'Up', 'proposed', 'yawar', NOW())", [pk1, today]);
  const [b2] = await pdqT("INSERT INTO c2m_price (client_pack_id, price, valid_from, reason, status, proposed_by, proposed_at) VALUES (?, 124, ?, 'Up', 'proposed', 'yawar', NOW())", [pk2, today]);
  await pdqT('UPDATE c2m_price SET batch_id=? WHERE id IN (?,?)', [b1.insertId, b1.insertId, b2.insertId]);
  R = await post('tahir', `/api/c2m/prices/package/${b1.insertId}/sendback`, {}); ok(R.s === 400 && /note/.test(R.j.error), 'send back needs a note');
  R = await post('tahir', `/api/c2m/prices/package/${b1.insertId}/sendback`, { reason: 'Hold 10 kg at 120' }); ok(R.s === 200, 'sent back with a note');
  { const [P] = await pdq('SELECT status, back_reason FROM c2m_price WHERE batch_id=?', [b1.insertId]); ok(P.length === 2 && P.every(p => p.status === 'sent_back' && p.back_reason === 'Hold 10 kg at 120'), 'both sent back with the note'); }
  // review of D-200: a package sent back leaves the client's month open for No change
  await pdqT("INSERT INTO c2m_review (kind, ref, month, outcome, ref_id, by_user, at, issued) VALUES ('client', 'Rudolf', ?, 'package', ?, 'yawar', NOW(), 1)", [M, b1.insertId]);
  R = await post('yawar', '/api/c2m/reviews', { kind: 'client', ref: 'Rudolf', month: M }); ok(R.s === 200 && /^VAN\/PL\//.test(R.j.ref || '') === false, 'after a send-back the month is open: No change goes through (its list is issued after the save): ' + JSON.stringify(R.j));
  { const D = await docs('wl'); const L = D[D.length - 1], te = new Date(Date.UTC(+today.slice(0, 4), +today.slice(5, 7), 0)).toISOString().slice(0, 10); ok(D.length === 2 && String(L.valid_till).slice(0, 10) === te && JSON.parse(L.fields_json).snapshot.till === te, 'D-236: No change keeps the client\'s list number; its PDF runs to the month end: ' + D.length + ' ' + String(L.valid_till).slice(0, 10)); }
  // review of D-200: taking back 1 price of a package takes back the whole package
  const [c1] = await pdqT("INSERT INTO c2m_price (client_pack_id, price, valid_from, reason, status, proposed_by, proposed_at) VALUES (?, 126, ?, 'Up', 'proposed', 'yawar', NOW())", [pk1, today]);
  const [c2] = await pdqT("INSERT INTO c2m_price (client_pack_id, price, valid_from, reason, status, proposed_by, proposed_at) VALUES (?, 127, ?, 'Up', 'proposed', 'yawar', NOW())", [pk2, today]);
  await pdqT('UPDATE c2m_price SET batch_id=? WHERE id IN (?,?)', [c1.insertId, c1.insertId, c2.insertId]);
  R = await post('yawar', `/api/c2m/prices/${c2.insertId}/retract`); { const [P] = await pdq('SELECT status FROM c2m_price WHERE batch_id=?', [c1.insertId]); ok(R.s === 200 && P.every(p => p.status === 'withdrawn'), 'the whole package is taken back: ' + JSON.stringify(P)); }
  // 6. Client "No change": this month issues its list now; next month on the 1st
  R = await post('yawar', '/api/c2m/reviews', { kind: 'client', ref: 'Rudolf', month: N }); ok(R.s === 200 && R.j.issueOn === N + '-01', 'client No change for next month: its list is issued on the 1st: ' + JSON.stringify(R.j));
  { const [[r]] = await pdq("SELECT issued FROM c2m_review WHERE kind='client' AND ref='Rudolf' AND month=?", [N]); ok(Number(r.issued) === 0, 'it waits for the 1st'); }
  R = await post('yawar', '/api/c2m/reviews', { kind: 'client', ref: 'Nobody', month: N }); ok(R.s === 400, 'an unknown client is refused');

  srv.close(); await pool.end();
  console.log(`routes-200: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });

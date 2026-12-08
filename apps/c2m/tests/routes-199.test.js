// D-199 (1 Dec 2026): the sender is told what became of what he sent; a refusal needs a reason; accepted below target: route checks.
// Run: node apps/c2m/tests/routes-199.test.js (or give a routes file as the first argument). Needs the test database: see README.md.
const path = require('path');
const express = require('express'); const db = require('./_db.js');
const ROUTES = path.resolve(process.argv[2] || path.join(__dirname, '..', 'c2m-routes.js'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
(async () => {
  const pool = (await db.fresh(), db.pool(5));
  const pdq = (s, p) => pool.execute(s, p || []);
  const pdqT = (s, p) => pdq(s, p).then(r => { if (!/^\s*SELECT/i.test(s) && global.__c2mForget) global.__c2mForget(); return r; });
  await pdqT('DELETE FROM user_module_roles');
  for (const [u, r] of [['tahir', 'coo'], ['ahmer', 'coo'], ['yawar', 'cfo']]) await pdqT('INSERT INTO user_module_roles (username, module, role) VALUES (?,?,?)', [u, 'c2m', r]);
  const [c] = await pdqT("INSERT INTO c2m_customer (name, o2s_names, grp, segment) VALUES ('Rudolf','Rudolf','White label','White label')");
  const [p1] = await pdqT("INSERT INTO c2m_client_product (customer_id, channel, brand, o2s_brand) VALUES (?, 'White label', 'Basic', 'Basic')", [c.insertId]); const cp = p1.insertId;
  const [k1] = await pdqT('INSERT INTO c2m_client_pack (client_product_id, pack_size) VALUES (?, 10)', [cp]); const pk = k1.insertId;
  const today = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
  const addD = n => new Date(Date.parse(today) + n * 864e5).toISOString().slice(0, 10);

  const app = express(); app.use(express.json());
  const auth = (req, res, next) => { req.user = { u: req.get('x-user') || 'tahir' }; next(); };
  require(ROUTES)(app, { pdq, pool, auth, path, fs: require('fs'), crypto: require('crypto'), services: {}, noAutoPull: true });
  global.__c2mForget = app.locals.c2mForgetKept;
  app.use((e, req, res, next) => res.status(e.status || 500).json({ error: e.message }));
  const srv = app.listen(0); const port = srv.address().port;
  const call = async (u, m, p, b) => { const r = await fetch(`http://localhost:${port}${p}`, { method: m, headers: { 'x-user': u, 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); let j = null; try { j = await r.json(); } catch (_) {} return { s: r.status, j }; };
  const post = (u, p, b) => call(u, 'POST', p, b || {});
  const notes = async () => (await pdq("SELECT for_role, text, by_user FROM c2m_notice WHERE for_role='cfo' ORDER BY id"))[0];
  let n0 = (await notes()).length;

  // Prices: approved and sent back, the CFO is told
  const [a] = await pdqT("INSERT INTO c2m_price (client_pack_id, price, valid_from, reason, status, proposed_by, proposed_at) VALUES (?, 100, ?, 'First', 'proposed', 'yawar', NOW())", [pk, today]);
  await pdqT("INSERT INTO c2m_audit (at, by_user, entity, entity_id, action, why) VALUES (NOW(), 'yawar', 'price', ?, 'urgent', 'test')", [String(a.insertId)]).catch(() => {});
  let R = await post('tahir', `/api/c2m/prices/${a.insertId}/approve`); ok(R.s === 200, 'price approved: ' + JSON.stringify(R.j));
  let N = await notes(); ok(N.length === n0 + 1 && /^Approved by the COO: Rs 100\.00 for Basic 10 kg for Rudolf, in force from/.test(N[N.length - 1].text) && N[N.length - 1].by_user === 'tahir', 'the CFO is told the price is approved: ' + JSON.stringify(N[N.length - 1])); n0 = N.length;
  const [b] = await pdqT("INSERT INTO c2m_price (client_pack_id, price, valid_from, reason, status, proposed_by, proposed_at) VALUES (?, 90, ?, 'Lower', 'proposed', 'yawar', NOW())", [pk, addD(7)]);
  R = await post('tahir', `/api/c2m/prices/${b.insertId}/sendback`, { reason: 'Too low for this client' }); ok(R.s === 200, 'price sent back');
  N = await notes(); ok(N.length === n0 + 1 && /Sent back by the COO: Rs 90\.00 for Basic 10 kg for Rudolf\. Reason: Too low for this client/.test(N[N.length - 1].text), 'the CFO is told it was sent back, with the reason: ' + (N[N.length - 1] || {}).text); n0 = N.length;
  // Own item: no notice to oneself
  const [c1] = await pdqT("INSERT INTO c2m_price (client_pack_id, price, valid_from, reason, status, proposed_by, proposed_at) VALUES (?, 95, ?, 'Own', 'proposed', 'ahmer', NOW())", [pk, addD(7)]);
  R = await post('ahmer', `/api/c2m/prices/${c1.insertId}/sendback`, { reason: 'mine' }); ok(R.s === 200 && (await pdq("SELECT COUNT(*) n FROM c2m_notice WHERE text LIKE 'Sent back by the COO: Rs 95%'"))[0][0].n === 0, 'no notice to a person for his own item');

  // Settings and targets: a refusal needs a reason, which is kept and told
  const [s1] = await pdqT("INSERT INTO c2m_setting_request (changes_json, summary, status, by_user, at) VALUES ('{\"rate_warn_pct\":\"12\"}', 'Rate warning to 12%', 'open', 'yawar', NOW())");
  R = await post('tahir', `/api/c2m/settings/requests/${s1.insertId}/refuse`, {}); ok(R.s === 400 && /Write why it is refused/.test(R.j.error), 'a refusal with no reason is refused: ' + JSON.stringify(R.j));
  R = await post('tahir', `/api/c2m/settings/requests/${s1.insertId}/refuse`, { reason: 'Keep 10% this quarter' }); ok(R.s === 200, 'refused with a reason');
  { const [[r]] = await pdq('SELECT status, decide_reason FROM c2m_setting_request WHERE id=?', [s1.insertId]); ok(r.status === 'refused' && r.decide_reason === 'Keep 10% this quarter', 'the reason is kept: ' + JSON.stringify(r)); }
  N = await notes(); ok(/^Refused by the COO: Rate warning to 12%\. Reason: Keep 10% this quarter/.test(N[N.length - 1].text), 'the CFO is told the refusal and why: ' + N[N.length - 1].text); n0 = N.length;
  const [t1] = await pdqT("INSERT INTO c2m_target_request (client_product_id, from_gp, to_gp, reason, by_user, at) VALUES (?, NULL, 18, 'Strategic client', 'yawar', NOW())", [cp]);
  R = await post('tahir', `/api/c2m/targets/${t1.insertId}/refuse`, { reason: 'Hold the company target' }); ok(R.s === 200, 'target refused with a reason');
  { const [[r]] = await pdq('SELECT decide_reason FROM c2m_target_request WHERE id=?', [t1.insertId]); ok(r.decide_reason === 'Hold the company target', 'the target refusal reason is kept'); }
  N = await notes(); ok(/^Refused by the COO: the target of Basic for Rudolf\. Reason: Hold the company target/.test(N[N.length - 1].text), 'the CFO is told: ' + N[N.length - 1].text);
  const [t2] = await pdqT("INSERT INTO c2m_target_request (client_product_id, from_gp, to_gp, reason, by_user, at) VALUES (?, NULL, 20, 'Again', 'yawar', NOW())", [cp]);
  R = await post('tahir', `/api/c2m/targets/${t2.insertId}/approve`); N = await notes(); ok(R.s === 200 && /^Approved by the COO: the target of Basic for Rudolf, 20%/.test(N[N.length - 1].text), 'target approved and told: ' + N[N.length - 1].text);

  // List revisions: approved and sent back, the CFO is told (the notice goes out once the decision is saved)
  { const [l1] = await pdqT("INSERT INTO c2m_list_revision (list_name, items_json, reason, valid_from, status, proposed_by, proposed_at) VALUES ('dist', '[]', 'Renew', ?, 'proposed', 'yawar', NOW())", [addD(7)]);
    R = await post('tahir', `/api/c2m/lists/revisions/${l1.insertId}/approve`); N = await notes(); ok(R.s === 200 && /^Approved by the COO: Distributor list, new dates only, in force from .*Its PDFs keep their numbers with the new dates \(D-236\)/.test(N[N.length - 1].text), 'list revision approved and told: ' + JSON.stringify(R.j) + ' ' + (N[N.length - 1] || {}).text);
    const [l2] = await pdqT("INSERT INTO c2m_list_revision (list_name, items_json, reason, valid_from, status, proposed_by, proposed_at) VALUES ('dealer', '[]', 'Renew', ?, 'proposed', 'yawar', NOW())", [addD(7)]);
    R = await post('tahir', `/api/c2m/lists/revisions/${l2.insertId}/sendback`, { reason: 'Dates wrong' }); N = await notes(); ok(R.s === 200 && /^Sent back by the COO: the Dealer list, Sindh revision\. Reason: Dates wrong/.test(N[N.length - 1].text), 'list revision sent back and told: ' + (N[N.length - 1] || {}).text);
    const [l3] = await pdqT("INSERT INTO c2m_list_revision (list_name, items_json, reason, valid_from, status, proposed_by, proposed_at) VALUES ('farmer', '[]', 'Renew', ?, 'proposed', 'yawar', NOW())", [addD(7)]); const n1 = (await notes()).length;
    R = await post('tahir', `/api/c2m/lists/revisions/${l3.insertId}/sendback`, { reason: '' }); ok(R.s === 400 && (await notes()).length === n1, 'a decision that fails sends no notice'); }

  // Accept below target
  R = await post('yawar', '/api/c2m/accepts', { kind: 'pack', ref: pk, reason: 'x', until: addD(30) }); ok(R.s === 403, 'only the COO accepts below target: ' + R.s);
  R = await post('tahir', '/api/c2m/accepts', { kind: 'pack', ref: pk, reason: '', until: addD(30) }); ok(R.s === 400 && /Write why/.test(R.j.error), 'a reason is needed');
  R = await post('tahir', '/api/c2m/accepts', { kind: 'pack', ref: pk, reason: 'Volume client', until: today }); ok(R.s === 400 && /after today/.test(R.j.error), 'the review date is after today');
  R = await post('tahir', '/api/c2m/accepts', { kind: 'pack', ref: pk, reason: 'Volume client', until: addD(400) }); ok(R.s === 400 && /within a year/.test(R.j.error), 'the review date is within a year');
  R = await post('tahir', '/api/c2m/accepts', { kind: 'pack', ref: 999999, reason: 'x', until: addD(30) }); ok(R.s === 400 && /no longer in C2M/.test(R.j.error), 'an unknown pack is refused');
  R = await post('tahir', '/api/c2m/accepts', { kind: 'pack', ref: pk, reason: 'Volume client', until: addD(90), gp: 18.5, cost: 81.5, price: 100 }); ok(R.s === 200 && R.j.id, 'the COO accepts a pack below target: ' + JSON.stringify(R.j)); const acc1 = R.j.id;
  { const s = (await call('tahir', 'GET', '/api/c2m/state')).j || {}; const A = (s.accepts || []).find(x => x.id === acc1);
    ok(s.acceptReady === true && A && A.kind === 'pack' && String(A.ref) === String(pk) && A.until === addD(90) && A.gp === 18.5 && A.cost === 81.5 && A.price === 100, 'the state carries it: ' + JSON.stringify(A)); }
  R = await post('tahir', '/api/c2m/accepts', { kind: 'pack', ref: pk, reason: 'Again, later date', until: addD(120), gp: 18, cost: 82, price: 100 }); const acc2 = R.j && R.j.id;
  { const [rows] = await pdq("SELECT id, status FROM c2m_accept WHERE kind='pack' AND ref=? ORDER BY id", [String(pk)]); ok(rows.length === 2 && rows[0].status === 'replaced' && rows[1].status === 'active', '1 active per pack: the older is replaced: ' + JSON.stringify(rows)); }
  R = await post('tahir', '/api/c2m/accepts', { kind: 'client', ref: 'Rudolf', reason: 'Strategic', until: addD(60), gp: 12 }); ok(R.s === 200, 'a white label client is accepted');
  R = await post('tahir', '/api/c2m/accepts', { kind: 'client', ref: 'Nobody', reason: 'x', until: addD(60) }); ok(R.s === 400, 'an unknown client is refused');
  R = await post('tahir', `/api/c2m/accepts/${acc2}/end`); ok(R.s === 200, 'the COO ends an acceptance');
  R = await post('tahir', `/api/c2m/accepts/${acc2}/end`); ok(R.s === 409 || R.s === 400, 'it cannot end twice: ' + R.s);
  { const s = (await call('ahmer', 'GET', '/api/c2m/state')).j || {}; ok(!(s.accepts || []).some(x => x.id === acc2) && (s.accepts || []).some(x => x.kind === 'client'), 'the ended one leaves the state; the client stays'); }
  { const [rows] = await pdq("SELECT action FROM c2m_audit WHERE entity='accept' ORDER BY id"); ok(rows.map(r => r.action).join() === 'accept,replaced,accept,accept,end', 'every step is in the change record: ' + rows.map(r => r.action).join()); }

  srv.close(); await pool.end();
  console.log(`routes-199: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });

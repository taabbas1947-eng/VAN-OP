// D-202 (1 Dec 2026): 1 send for the 5 VAN price lists, approved or sent back as a whole; 1 price for distributors and dealers;
// 1 No change for every list; the PDFs C2M issues: route checks.
// Run: node apps/c2m/tests/routes-202.test.js (or give a routes file as the first argument). Needs the test database: see README.md.
const path = require('path');
const express = require('express'); const db = require('./_db.js');
const ROUTES = path.resolve(process.argv[2] || path.join(__dirname, '..', 'c2m-routes.js'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
(async () => {
  const pool = (await db.fresh(), db.pool(5));
  const pdq = (s, p) => pool.execute(s, p || []);
  const pdqT = (s, p) => pdq(s, p).then(r => { if (!/^\s*SELECT/i.test(s) && global.__c2mForget) global.__c2mForget(); return r; });
  await pdqT('DELETE FROM user_module_roles');
  for (const [u, r] of [['tahir', 'coo'], ['yawar', 'cfo']]) await pdqT('INSERT INTO user_module_roles (username, module, role) VALUES (?,?,?)', [u, 'c2m', r]);
  const today = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10), M = today.slice(0, 7);
  const [y, m] = M.split('-').map(Number); const N = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 7);
  const [d1] = await pdqT("INSERT INTO c2m_list_price (list_name, product, pack, data_json, issued, valid_till) VALUES ('dist', 'Vital Urea', '25 kg', ?, '2026-10-11', '2026-10-20')", [JSON.stringify({ p: 'Vital Urea', d: 'Urea', pack: '25 kg', now: 4950, prev: 4950, fed: 5197.5, mrp: 6500 })]);
  const [d2] = await pdqT("INSERT INTO c2m_list_price (list_name, product, pack, data_json, issued, valid_till) VALUES ('dealer', 'Vital Urea', '25 kg', ?, '2026-10-11', '2026-10-20')", [JSON.stringify({ p: 'Vital Urea', d: 'Urea', pack: '25 kg', nsv: 4800, disc: 0.02, net: 4704, frp: 5200, mrp: 6500 })]);
  const [d3] = await pdqT("INSERT INTO c2m_list_price (list_name, product, pack, data_json, issued, valid_till) VALUES ('farmer', 'Vital Urea 25 kg', NULL, ?, '2026-10-11', '2026-10-20')", [JSON.stringify({ p: 'Vital Urea 25 kg', d: 'Urea', pb: 5800, sn: 5900, snc: 6100 })]);

  const app = express(); app.use(express.json());
  const auth = (req, res, next) => { req.user = { u: req.get('x-user') || 'tahir' }; next(); };
  require(ROUTES)(app, { pdq, pool, auth, path, fs: require('fs'), crypto: require('crypto'), services: {}, noAutoPull: true });
  global.__c2mForget = app.locals.c2mForgetKept;
  app.use((e, req, res, next) => res.status(e.status || 500).json({ error: e.message }));
  const srv = app.listen(0); const port = srv.address().port;
  const call = async (u, mt, p, b) => { const r = await fetch(`http://localhost:${port}${p}`, { method: mt, headers: { 'x-user': u, 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); let j = null; try { j = await r.json(); } catch (_) {} return { s: r.status, j }; };
  const post = (u, p, b) => call(u, 'POST', p, b || {});
  const send = (now, dealer, sn, when) => post('yawar', '/api/c2m/lists/revise-all', { lists: { dist: [{ id: d1.insertId, values: { now: String(now) } }], dealer: [{ id: d2.insertId, values: { nsv: String(dealer) } }], farmer: [{ id: d3.insertId, values: { sn: String(sn) } }] }, reason: 'Urea up', when: when || 'now' });
  const revs = async () => (await pdq('SELECT id, list_name, status, applied, bundle_id FROM c2m_list_revision ORDER BY id'))[0];

  { const s = (await call('tahir', 'GET', '/api/c2m/state')).j || {}; ok(s.m020 === true, 'the state says migration 020 is there'); }
  // 1. 1 send for every list
  let R = await post('yawar', '/api/c2m/lists/revise-all', { lists: {}, reason: 'x', when: 'now' }); ok(R.s === 400, 'an empty send is refused');
  R = await post('yawar', '/api/c2m/lists/revise-all', { lists: { dist: [{ id: d1.insertId, values: { now: '5000.5' } }] }, reason: 'x', when: 'now' }); ok(R.s === 400 && /whole rupee/.test(R.j.error) && /Type 5001/.test(R.j.error), 'D-203: a list price with a decimal is refused, named: ' + JSON.stringify(R.j));
  R = await send(5000, 5100, 6000); ok(R.s === 200 && R.j.lists === 3 && R.j.rows === 3, 'the CFO sends 3 lists at once: ' + JSON.stringify(R.j)); const b1 = R.j.bundle;
  { const V = await revs(); ok(V.length === 3 && V.every(v => v.status === 'proposed' && Number(v.bundle_id) === b1), 'they are 1 send (1 bundle): ' + JSON.stringify(V)); }
  { const s = (await call('yawar', 'GET', '/api/c2m/state')).j || {}; ok((s.listRevisions || []).filter(r => Number(r.bundle_id) === b1).length === 3, 'the state carries the send'); }
  { const V = await revs(); R = await post('tahir', `/api/c2m/lists/revisions/${V[0].id}/approve`); ok(R.s === 400 && /part of 1 send/.test(R.j.error), '1 list of a send is not approved alone');
    R = await post('tahir', `/api/c2m/lists/revisions/${V[1].id}/sendback`, { reason: 'x' }); ok(R.s === 400 && /part of 1 send/.test(R.j.error), 'nor sent back alone'); }
  // 2. sent back as a whole, with a note
  R = await post('tahir', `/api/c2m/lists/bundle/${b1}/sendback`, {}); ok(R.s === 400 && /note/.test(R.j.error), 'send back needs a note');
  R = await post('tahir', `/api/c2m/lists/bundle/${b1}/sendback`, { reason: 'Sindh too low' }); ok(R.s === 200 && R.j.lists === 3, 'the COO sends the whole send back');
  { const V = await revs(); ok(V.every(v => v.status === 'sent_back'), 'all 3 sent back'); }
  // 3. a new send replaces the sent-back one; taking back 1 list takes back the send
  R = await post('yawar', '/api/c2m/lists/revise-all', { lists: { dist: [{ id: d1.insertId, values: { now: '5000' } }], dealer: [{ id: d2.insertId, values: { nsv: '5200' } }] }, reason: 'Again', when: 'now', replace: {} }); ok(R.s === 200 && R.j.lists === 2, 'a new send of 2 lists'); const b2 = R.j.bundle;
  { const V = await revs(); ok(V.filter(v => Number(v.bundle_id) === b1).every(v => v.status === 'replaced'), 'the older send sent back is closed whole, also its farmer list not typed again (review of D-202): ' + JSON.stringify(V)); }
  { const V = await revs(); const one = V.find(v => Number(v.bundle_id) === b2); R = await post('yawar', `/api/c2m/lists/revisions/${one.id}/retract`); const W = (await revs()).filter(v => Number(v.bundle_id) === b2); ok(R.s === 200 && W.every(v => v.status === 'withdrawn'), 'taking back 1 list takes back the whole send'); }
  // 4. approved as a whole: in force today, 1 price for the Sindh list, PDFs issued by C2M
  R = await send(5000, 5300, 6050); const b3 = R.j.bundle;
  R = await post('tahir', `/api/c2m/lists/bundle/${b3}/approve`); ok(R.s === 200 && R.j.lists === 3 && R.j.waitsUntil == null, 'the COO approves the whole send, in force today: ' + JSON.stringify(R.j));
  { const V = (await revs()).filter(v => Number(v.bundle_id) === b3); ok(V.every(v => v.status === 'approved' && Number(v.applied) === 1), 'all 3 applied'); }
  { const [[r]] = await pdq('SELECT data_json FROM c2m_list_price WHERE id=?', [d2.insertId]); const d = JSON.parse(r.data_json); ok(d.nsv === 5300 && d.net === 5300 && d.disc === 0 && Math.abs(d.netfed - 5565) < 0.01, '1 price for distributors and dealers in Sindh: no extra discount, with FED 5,565: ' + JSON.stringify(d)); }
  { const [[r]] = await pdq('SELECT data_json FROM c2m_list_price WHERE id=?', [d2.insertId]); const d = JSON.parse(r.data_json); ok(d.wasDisc === 0.02 && d.wasFrp === 5200 && d.frp === undefined, 'the old discount and FRP are kept as a record (review of D-202): ' + JSON.stringify(d)); }
  { const [D] = await pdq('SELECT audience, fields_json FROM c2m_price_doc ORDER BY id'); const auds = D.map(x => x.audience).sort().join(','); ok(auds === 'dealer,dist,farmer_pb,farmer_sn,farmer_snc,web', 'C2M issued every list\'s PDF: ' + auds);
    const dl = JSON.parse(D.find(x => x.audience === 'dealer').fields_json); ok(dl.fields.join() === 'product,spec,pack,cur,netfed,rrp', 'the Sindh PDF prints the price without and with FED and the recommended retail price (D-220), no discount, no FRP: ' + dl.fields.join()); }
  // 5. 1 No change renews every VAN list for next month
  R = await post('yawar', '/api/c2m/reviews', { kind: 'lists', month: M }); ok(R.s === 200 && R.j.renewed.length + R.j.skipped.length === 3, 'No change for this month answers for every list, never failing as a whole (review of D-202): ' + JSON.stringify(R.j));
  R = await post('yawar', '/api/c2m/reviews', { kind: 'lists', month: N }); ok(R.s === 200 && R.j.renewed.length === 3 && R.j.skipped.length === 0, 'No change for next month renews the 3 stores of the 5 lists: ' + JSON.stringify(R.j));
  R = await post('yawar', '/api/c2m/reviews', { kind: 'lists', month: N }); ok(R.s === 200 && R.j.renewed.length === 0 && R.j.skipped.length === 3, 'a second press renews nothing');
  R = await post('tahir', '/api/c2m/lists/bundle/999999/approve'); ok(R.s === 409, 'an unknown send: ' + R.s);

  { const PC = require(path.join(__dirname, '..', 'c2m-pricecheck.js')); const k = (c, r) => JSON.stringify(PC.listFor(c, r, null, {}));
    ok(k('Distributor', 'Sindh') === JSON.stringify({ list: 'dealer', col: 'net' }) && k('Distributor', 'Punjab') === JSON.stringify({ list: 'dist', col: 'now' }) && k('Distributor', null) === JSON.stringify({ list: 'dist', col: 'now' }) && k('Dealer', 'Sindh') === JSON.stringify({ list: 'dealer', col: 'net' }), 'D-205: a Sindh distributor is on list 2; others and unknown on list 1; a Sindh dealer stays on list 2'); }
  srv.close(); await pool.end();
  console.log(`routes-202: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });

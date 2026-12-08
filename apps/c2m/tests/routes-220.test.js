// D-220 (Tahir, 3 Dec 2026, "A, farmer price"): the Distributor list and the Dealer list Sindh print a recommended retail price, the
// pack's farmer price for the region (Punjab; Sindh cash), never the credit price; the printed MRP is a field off by default.
// Run: node apps/c2m/tests/routes-220.test.js. Needs the test database: see README.md.
const path = require('path');
const express = require('express'); const db = require('./_db.js');
const PL = require('../c2m-pricelist.js');
const ROUTES = path.resolve(process.argv[2] || path.join(__dirname, '..', 'c2m-routes.js'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
(async () => {
  const pool = (await db.fresh(), db.pool(5));
  const pdq = (s, p) => pool.execute(s, p || []);
  const pdqT = (s, p) => pdq(s, p).then(r => { if (!/^\s*SELECT/i.test(s) && global.__c2mForget) global.__c2mForget(); return r; });
  await pdqT('DELETE FROM user_module_roles');
  for (const [u, r] of [['tahir', 'coo'], ['yawar', 'cfo']]) await pdqT('INSERT INTO user_module_roles (username, module, role) VALUES (?,?,?)', [u, 'c2m', r]);
  const [c] = await pdqT("INSERT INTO c2m_customer (name, o2s_names, grp, segment) VALUES ('VAN','VAN','VAN brand','VAN brand')");
  const [p1] = await pdqT("INSERT INTO c2m_client_product (customer_id, channel, brand, o2s_brand) VALUES (?, 'VAN brand', 'Vital Urea', 'Vital Urea')", [c.insertId]);
  const [k1] = await pdqT('INSERT INTO c2m_client_pack (client_product_id, pack_size) VALUES (?, 25)', [p1.insertId]); const P = k1.insertId;
  const row = async (list, product, pack, d) => (await pdqT('INSERT INTO c2m_list_price (list_name, product, pack, data_json, issued, valid_till) VALUES (?,?,?,?,?,NULL)', [list, product, pack, JSON.stringify(d), '2026-10-11']))[0].insertId;
  await row('dist', 'Vital Urea', '25 kg', { p: 'Vital Urea', pack: '25 kg', now: 4950, prev: 4950, fed: 5197.5, packId: P });
  await row('dealer', 'Vital Urea', '25 kg', { p: 'Vital Urea', pack: '25 kg', nsv: 5000, disc: 0, net: 5000, netfed: 5250, packId: P });
  const fId = await row('farmer', 'Vital Urea 25 kg', null, { p: 'Vital Urea 25 kg', pb: 5800, sn: 5900, snc: 6100, pmrp: 6500, packId: P });

  const app = express(); app.use(express.json());
  const auth = (req, res, next) => { req.user = { u: req.get('x-user') || 'tahir' }; next(); };
  require(ROUTES)(app, { pdq, pool, auth, path, fs: require('fs'), crypto: require('crypto'), services: {}, noAutoPull: true });
  global.__c2mForget = app.locals.c2mForgetKept;
  app.use((e, req, res, next) => res.status(e.status || 500).json({ error: e.message }));
  const srv = app.listen(0); const port = srv.address().port;
  const call = async (u, m, p, b) => { const r = await fetch(`http://localhost:${port}${p}`, { method: m, headers: { 'x-user': u, 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); let j = null; try { j = await r.json(); } catch (_) {} return { s: r.status, j }; };

  // the page receives it on lists 1 and 2
  const S = (await call('tahir', 'GET', '/api/c2m/state')).j || {}; const L = S.lists || {};
  ok(L.dist && L.dist[0] && L.dist[0].rrp === 5800, 'the Distributor row carries the Farmer Punjab price 5,800: ' + JSON.stringify(L.dist && L.dist[0]));
  ok(L.dealer && L.dealer[0] && L.dealer[0].rrp === 5900, 'the Dealer Sindh row carries the Farmer Sindh cash price 5,900, never credit 6,100: ' + JSON.stringify(L.dealer && L.dealer[0]));
  // the fields: printed by default, the printed MRP off
  const dflt = a => PL.fieldsFor(a).filter(f => f[2]).map(f => f[0]);
  ok(!PL.fieldsFor('dist').some(f => f[0] === 'rrp') && !PL.fieldsFor('dealer').some(f => f[0] === 'rrp') && !dflt('dist').includes('mrp') && !dflt('dealer').includes('mrp'), 'D-236: lists 1 and 2 no longer offer the recommended retail price; the printed MRP stays off by default');
  // a PDF issued now carries it; its rows say so
  let R = await call('tahir', 'POST', '/api/c2m/pricedocs', { audience: 'dist', fields: dflt('dist') }); /* as the builder sends its default picks */ ok(R.s === 200, 'the Distributor list is issued: ' + JSON.stringify(R.j)); const distDoc = R.j && R.j.id;
  const [[doc]] = await pdq('SELECT fields_json FROM c2m_price_doc WHERE id=?', [distDoc]); const meta = JSON.parse(doc.fields_json);
  ok(!meta.fields.includes('rrp') && !meta.fields.includes('mrp'), 'D-236: the issued document picked neither rrp nor mrp: ' + meta.fields.join(','));
  const rows = PL.rows('dist', meta.snapshot); ok(rows[0] && rows[0].rrp === 'Rs 5,800', 'its row prints Rs 5,800: ' + JSON.stringify(rows[0]));
  ok(!PL.notes('dist', meta.snapshot, meta.fields).some(n => /Recommended retail price/.test(n)) && PL.notes('dist', meta.snapshot, meta.fields.concat('rrp')).some(n => /Recommended retail price: the farmer price, Punjab, with FED/.test(n)), 'D-236: no RRP note on a new PDF; an older PDF that printed it keeps its note');
  R = await call('tahir', 'POST', '/api/c2m/pricedocs', { audience: 'dealer', fields: dflt('dealer') }); const dealerDoc = R.j && R.j.id;
  { const [[d]] = await pdq('SELECT fields_json FROM c2m_price_doc WHERE id=?', [dealerDoc]); const m = JSON.parse(d.fields_json); ok(!m.fields.includes('rrp') && !PL.notes('dealer', m.snapshot, m.fields).some(n => /farmer price, Sindh/.test(n)), 'D-236: the Dealer Sindh PDF prints no recommended retail price and no RRP note'); }
  // a farmer price change makes both lists older than today
  { const r1 = await call('tahir', 'GET', '/api/c2m/pricedocs/latest'); const D = (r1.j || {}).docs || []; ok(D.find(x => x.id === distDoc) && D.find(x => x.id === distDoc).behind === false, 'just issued: current'); }
  { const [[fr]] = await pdq('SELECT data_json FROM c2m_list_price WHERE id=?', [fId]); const d = JSON.parse(fr.data_json); d.pb = 5850; d.sn = 5950; await pdqT('UPDATE c2m_list_price SET data_json=? WHERE id=?', [JSON.stringify(d), fId]); }
  { const r1 = await call('tahir', 'GET', '/api/c2m/pricedocs/latest'); const D = (r1.j || {}).docs || []; ok(D.find(x => x.id === distDoc).behind === false && D.find(x => x.id === dealerDoc).behind === false, 'D-236: a farmer price change no longer touches lists 1 and 2'); }
  // a document issued before, with mrp picked, still prints it
  ok(PL.fieldsFor('dist').filter(f => ['product', 'mrp'].includes(f[0])).map(f => f[0]).join() === 'product,mrp', 'an older document that picked mrp still prints it');
  // the public trade page shows the column
  { const st = (await call('tahir', 'GET', '/api/c2m/state')).j || {}; const r1 = await call('', 'GET', '/api/public/c2m-prices/trade/' + st.pubTrade); const T = (r1.j || {}).lists || [];
    const d = T.find(l => l.aud === 'dist'); ok(d && !d.cols.includes('Recommended retail price, with FED') && !d.cols.includes('MRP printed on the pack') && !JSON.stringify(T).includes('6,100'), 'D-236: the trade page: no recommended retail price, no credit price: ' + JSON.stringify(d && d.cols)); }

  srv.close(); await pool.end();
  console.log(`routes-220: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });

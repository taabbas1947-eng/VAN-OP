// D-215 (Tahir, 2 Dec 2026): 2 public price links. Farmers (open): Farmer Punjab and Farmer Sindh cash. Distributors and dealers: a
// secret link. No credit price on either; the old feed carries farmer prices only; PDFs in the price list layout with no number.
// Run: node apps/c2m/tests/routes-215.test.js (or give a routes file as the first argument). Needs the test database: see README.md.
const path = require('path');
const express = require('express'); const db = require('./_db.js');
const ROUTES = path.resolve(process.argv[2] || path.join(__dirname, '..', 'c2m-routes.js'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
(async () => {
  const pool = (await db.fresh(), db.pool(5));
  const pdq = (s, p) => pool.execute(s, p || []);
  const pdqT = (s, p) => pdq(s, p).then(r => { if (!/^\s*SELECT/i.test(s) && global.__c2mForget) global.__c2mForget(); return r; });
  await pdqT('DELETE FROM user_module_roles');
  for (const [u, r] of [['tahir', 'coo'], ['yawar', 'cfo'], ['ali', 'viewer']]) await pdqT('INSERT INTO user_module_roles (username, module, role) VALUES (?,?,?)', [u, 'c2m', r]);
  await pdqT("INSERT INTO c2m_list_price (list_name, product, pack, data_json, issued, valid_till) VALUES ('dist', 'Vital Urea', '25 kg', ?, '2026-11-01', NULL)", [JSON.stringify({ p: 'Vital Urea', d: 'Urea', pack: '25 kg', now: 4950, prev: 4950, fed: 5197.5 })]);
  await pdqT("INSERT INTO c2m_list_price (list_name, product, pack, data_json, issued, valid_till) VALUES ('dealer', 'Vital Urea', '25 kg', ?, '2026-11-01', NULL)", [JSON.stringify({ p: 'Vital Urea', d: 'Urea', pack: '25 kg', nsv: 5000, disc: 0, net: 5000, netfed: 5250 })]);
  await pdqT("INSERT INTO c2m_list_price (list_name, product, pack, data_json, issued, valid_till) VALUES ('farmer', 'Humi Grow 8 KG', NULL, ?, '2026-11-01', NULL)", [JSON.stringify({ p: 'Humi Grow 8 KG', d: 'Potassium Humate', pb: 2850, sn: 2900, snc: 3111 })]);
  await pdqT("DELETE FROM c2m_setting WHERE k='pub_trade_code'");

  const app = express(); app.use(express.json());
  const auth = (req, res, next) => { req.user = { u: req.get('x-user') || 'tahir' }; next(); };
  require(ROUTES)(app, { pdq, pool, auth, path, fs: require('fs'), crypto: require('crypto'), services: {}, noAutoPull: true });
  global.__c2mForget = app.locals.c2mForgetKept;
  app.use((e, req, res, next) => res.status(e.status || 500).json({ error: e.message }));
  const srv = app.listen(0); const port = srv.address().port;
  const call = async (u, m, p, b, raw) => { const r = await fetch(`http://localhost:${port}${p}`, { method: m, redirect: 'manual', headers: { 'x-user': u, 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const ct = r.headers.get('content-type') || ''; let j = null, t = null; if (ct.includes('json')) j = await r.json(); else t = raw ? Buffer.from(await r.arrayBuffer()) : await r.text(); return { s: r.status, j, t, ct, cd: r.headers.get('content-disposition') || '', loc: r.headers.get('location') }; };
  const pub = p => call('', 'GET', p);
  const has = (o, s) => JSON.stringify(o).includes(s);

  // the old link goes to the farmer page
  let R = await pub('/c2m/prices'); ok(R.s === 302 && R.loc === '/c2m/prices/farmers', 'the old link goes to the farmer page: ' + R.s + ' ' + R.loc);
  R = await pub('/c2m/prices/farmers'); ok(R.s === 200 && /<html/i.test(R.t || ''), 'the farmer page opens with no sign-in');
  // farmers: Punjab and Sindh cash, never credit or trade
  R = await pub('/api/public/c2m-prices/farmers'); const F = R.j || {};
  ok(R.s === 200 && (F.lists || []).map(l => l.aud).join() === 'farmer_pb,farmer_sn', 'farmers: Punjab and Sindh: ' + JSON.stringify(F).slice(0, 200));
  ok(has(F, '2,850') && has(F, '2,900') && !has(F, '3,111') && !has(F, '4,950') && !has(F, '5,250'), 'farmers: Punjab 2,850 and Sindh 2,900; no credit price, no distributor or dealer price: ' + JSON.stringify((F.lists || []).map(l => l.rows)));
  ok((F.lists || []).every(l => l.date && l.eff && Array.isArray(l.notes) && l.cols.length === l.rows[0].length), 'farmers: each list has its dates, columns and notes');
  // the older feed: farmer prices only
  R = await pub('/api/public/c2m-prices'); ok(R.s === 200 && (R.j.sindh.farmer.rows || []).some(r => r.price === 'Rs 2,900') && (R.j.punjab.farmer.rows || []).some(r => r.price === 'Rs 2,850'), 'review (1): the older feed has Sindh cash 2,900 and Punjab 2,850: ' + JSON.stringify(R.j));
  ok(R.s === 200 && R.j && R.j.punjab && R.j.punjab.farmer && !R.j.punjab.dist && !R.j.sindh.dist && !R.j.sindh.dealer && !has(R.j, '3,111') && !has(R.j, '4,950'), 'the older feed has farmer prices only: ' + JSON.stringify(R.j).slice(0, 200));
  // the trade link: secret
  R = await pub('/api/public/c2m-prices/trade/0123456789abcdef0123456789abcdef'); ok(R.s === 404, 'trade: no code made yet, a guess is refused');
  const st = (await call('tahir', 'GET', '/api/c2m/state')).j || {}; const code = st.pubTrade;
  ok(/^[0-9a-f]{32}$/.test(code || ''), 'the COO receives the secret code: ' + code);
  ok(!((st.settings || []).some(s => /^pub_/.test(s.k))), 'the code is never sent with the settings');
  { const v = (await call('ali', 'GET', '/api/c2m/state')).j || {}; ok(v.pubTrade === undefined, 'a KAM never receives the code'); }
  R = await pub('/c2m/prices/trade/' + code); ok(R.s === 200 && /<html/i.test(R.t || ''), 'the trade page opens with the code');
  R = await pub('/c2m/prices/trade/' + code.replace(/.$/, c => c === '0' ? '1' : '0')); ok(R.s === 404, 'a wrong code: not found');
  R = await pub('/c2m/prices/trade/' + encodeURIComponent('\u00e9'.repeat(32))); ok(R.s === 404, 'review (4): 32 non-hex characters: not found, not 503: ' + R.s);
  R = await pub('/api/public/c2m-prices/trade/' + encodeURIComponent('\u00e9'.repeat(32))); ok(R.s === 404, 'review (4): the JSON too: ' + R.s);
  R = await call('tahir', 'POST', '/api/c2m/settings', { changes: { pub_trade_code: '5' } }); ok(R.s === 400 && /Make a new link/.test((R.j || {}).error || ''), 'review (3): the code is never set in Company settings: ' + JSON.stringify(R.j));
  R = await call('tahir', 'POST', '/api/c2m/settings', { pub_trade_code: '5' }); ok(R.s >= 400 || (await pdq("SELECT v FROM c2m_setting WHERE k='pub_trade_code'"))[0][0].v === code, 'review (3): the code is unchanged');
  R = await pub('/api/public/c2m-prices/trade/' + code); const T = R.j || {};
  ok(R.s === 200 && (T.lists || []).map(l => l.aud).join() === 'dist,dealer' && has(T, '4,950') && has(T, '5,250') && !has(T, '2,850') && !has(T, '3,111'), 'trade: the distributor and dealer lists only: ' + JSON.stringify(T).slice(0, 300));
  // PDFs: inline to view, attachment to download, no number; a list not on the link is refused
  R = await call('', 'GET', '/api/public/c2m-prices/farmers/pdf/farmer_sn', null, true); ok(R.s === 200 && /pdf/.test(R.ct) && /^inline/.test(R.cd) && /Farmer-Price-List-Sindh/.test(R.cd), 'farmer PDF opens to view, its own name (review 5): ' + R.cd);
  R = await call('', 'GET', '/api/public/c2m-prices/farmers/pdf/farmer_pb?download=1', null, true); ok(R.s === 200 && /^attachment/.test(R.cd), 'farmer PDF downloads: ' + R.cd);
  R = await pub('/api/public/c2m-prices/farmers/pdf/farmer_snc'); ok(R.s === 404, 'no credit PDF');
  R = await pub('/api/public/c2m-prices/farmers/pdf/dist'); ok(R.s === 404, 'no distributor PDF on the farmer link');
  R = await call('', 'GET', `/api/public/c2m-prices/trade/${code}/pdf/dist`, null, true); ok(R.s === 200 && /pdf/.test(R.ct), 'trade PDF with the code');
  R = await pub('/api/public/c2m-prices/trade/0123456789abcdef0123456789abcdef/pdf/dist'); ok(R.s === 404, 'trade PDF refused without the code');
  { const [[n]] = await pdq('SELECT COUNT(*) n FROM c2m_price_doc'); ok(Number(n.n) === 0, 'public pages make no document and no VAN/PL number'); }
  // a new code stops the old link
  R = await call('ali', 'POST', '/api/c2m/pubprices/newcode', {}); ok(R.s === 403, 'a KAM cannot make a new code');
  R = await call('yawar', 'POST', '/api/c2m/pubprices/newcode', {}); const code2 = R.j && R.j.code; ok(R.s === 200 && /^[0-9a-f]{32}$/.test(code2 || '') && code2 !== code, 'the CFO makes a new code');
  R = await pub('/api/public/c2m-prices/trade/' + code); ok(R.s === 404, 'the old link stops');
  R = await pub('/api/public/c2m-prices/trade/' + code2); ok(R.s === 200, 'the new link works');
  // in the app: View opens an issued PDF in the browser
  R = await call('tahir', 'POST', '/api/c2m/pricedocs', { audience: 'dist' }); const id = R.j && R.j.id;
  R = await call('tahir', 'GET', `/api/c2m/pricedocs/${id}/pdf?view=1`, null, true); ok(R.s === 200 && /^inline/.test(R.cd), 'View: inline: ' + R.cd);
  R = await call('tahir', 'GET', `/api/c2m/pricedocs/${id}/pdf`, null, true); ok(R.s === 200 && /^attachment/.test(R.cd), 'Download: attachment');

  srv.close(); await pool.end();
  console.log(`routes-215: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });

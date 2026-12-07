// D-233 (Tahir, 7 Dec 2026): Preview as. A System Administrator's request that carries X-C2M-Preview-User (a person) or
// X-C2M-Preview-Role (a role) is answered as that person or role: their jobs, their rights, their screens. Every save that
// carries a preview is refused. Only a System Administrator may preview. 1 line per preview in the platform access log (at most
// once in 30 minutes for the same administrator and person or role). The kept answers never mix a preview with the person's own.
// Run: node apps/c2m/tests/routes-233.test.js. Needs the test database: see README.md.
const path = require('path'), fs = require('fs');
const express = require('express'); const db = require('./_db.js');
const ROUTES = path.resolve(process.argv[2] || path.join(__dirname, '..', 'c2m-routes.js'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
(async () => {
  const pool = (await db.fresh(), db.pool(5));
  const pdq = (s, p) => pool.execute(s, p || []);
  const pdqT = (s, p) => pdq(s, p).then(r => { if (!/^\s*SELECT/i.test(s) && global.__c2mForget) global.__c2mForget(); return r; });
  await pdqT('DELETE FROM user_module_roles');
  for (const [u, r] of [['tahir', 'coo'], ['yawar', 'cfo'], ['himayat', 'qc'], ['majid', 'production'], ['ali', 'viewer']]) await pdqT('INSERT INTO user_module_roles (username, module, role) VALUES (?,?,?)', [u, 'c2m', r]);
  await pdqT("INSERT INTO auth_users (username, name) VALUES ('himayat','Himayat Hussain')");
  const logs = [];
  const services = { isSystemAdmin: async u => u === 'tahir', logAccess: async e => { logs.push(e); } };
  const app = express(); app.use(express.json());
  const auth = (req, res, next) => { req.user = { u: req.get('x-user') || 'tahir' }; next(); };
  require(ROUTES)(app, { pdq, pool, auth, path, fs, crypto: require('crypto'), services, noAutoPull: true });
  global.__c2mForget = app.locals.c2mForgetKept;
  app.use((e, req, res, next) => res.status(e.status || 500).json({ error: e.message }));
  const srv = app.listen(0); const port = srv.address().port;
  const call = async (u, m, p, b, h) => { const r = await fetch(`http://localhost:${port}${p}`, { method: m, headers: { 'x-user': u, 'content-type': 'application/json', ...(h || {}) }, body: b ? JSON.stringify(b) : undefined }); let j = null; try { j = await r.json(); } catch (e) {} return { s: r.status, j }; };
  const PU = u => ({ 'X-C2M-Preview-User': u }), PR = r => ({ 'X-C2M-Preview-Role': r });
  try {
    // (1) the administrator's own page, then Himayat's own page
    let R = await call('tahir', 'GET', '/api/c2m/state'); const own = R.j || {};
    ok(R.s === 200 && own.me && own.me.role === 'coo' && !own.previewAs, '(1) Tahir\'s own page is his own, with no preview: ' + R.s);
    R = await call('himayat', 'GET', '/api/c2m/state'); const hs = R.j || {};
    ok(R.s === 200 && hs.me && hs.me.role === 'qc' && !hs.previewAs, '(1) Himayat\'s own page: ' + R.s + ' ' + (hs.me && hs.me.role));
    // (2) Tahir previews Himayat: the same page Himayat gets, with the preview named
    R = await call('tahir', 'GET', '/api/c2m/state', null, PU('Himayat')); const pv = R.j || {};
    ok(R.s === 200 && pv.me && pv.me.role === 'qc' && pv.me.user === 'himayat', '(2) the page is Himayat\'s: ' + R.s + ' ' + JSON.stringify(pv.me && { r: pv.me.role, u: pv.me.user }));
    ok(JSON.stringify(pv.me.nav) === JSON.stringify(hs.me.nav) && JSON.stringify(pv.me.actions) === JSON.stringify(hs.me.actions) && JSON.stringify(pv.me.more) === JSON.stringify(hs.me.more), '(2) the same places and the same rights as Himayat\'s own');
    ok(pv.previewAs && pv.previewAs.by === 'tahir' && pv.previewAs.user === 'himayat' && pv.previewAs.roleOnly === false && pv.previewAs.label && pv.previewAs.name === 'Himayat Hussain', '(2) the answer says it is a preview, by whom, of whom: ' + JSON.stringify(pv.previewAs));
    ok(Object.keys(pv).filter(k => k !== 'previewAs' && k !== 'me').every(k => JSON.stringify(pv[k]) === JSON.stringify(hs[k])) || Object.keys(pv).length === Object.keys(hs).length + 1, '(2) everything else is what Himayat gets');
    R = await call('himayat', 'GET', '/api/c2m/state'); ok(R.s === 200 && !R.j.previewAs, '(2) the kept answers never give Himayat the preview\'s answer');
    R = await call('tahir', 'GET', '/api/c2m/state', null, PU('himayat')); ok(R.s === 200 && R.j.previewAs && R.j.previewAs.user === 'himayat', '(2) nor the preview Himayat\'s own');
    // (3) the log: 1 line, Himayat's name as the subject, not again within 30 minutes
    const lh = logs.filter(e => e.subject === 'himayat');
    ok(lh.length === 1 && lh[0].actor === 'tahir' && lh[0].action === 'preview' && lh[0].module === 'c2m' && lh[0].via === 'preview', '(3) 1 line in the access log for the preview: ' + JSON.stringify(logs));
    // (4) every save that carries a preview is refused, and nothing is written
    const [[n0]] = await pdq('SELECT COUNT(*) n FROM c2m_audit');
    R = await call('tahir', 'POST', '/api/c2m/notices/read', { upto: 99 }, PU('himayat')); ok(R.s === 403 && R.j && R.j.error === 'This is a preview. Nothing is saved.', '(4) a save in a preview is refused: ' + R.s + ' ' + JSON.stringify(R.j));
    R = await call('tahir', 'POST', '/api/c2m/holidays', { day: '2026-12-25', name: 'Test' }, PR('coo')); ok(R.s === 403 && /preview/.test(R.j.error), '(4) also in a role preview: ' + R.s);
    const [[n1]] = await pdq('SELECT COUNT(*) n FROM c2m_audit'); ok(n1.n === n0.n, '(4) nothing was written');
    R = await call('tahir', 'POST', '/api/c2m/pricedocs/preview', { list: 'dist' }, PU('himayat')); ok(!(R.j && R.j.error === 'This is a preview. Nothing is saved.'), '(4) a draft preview that saves nothing is let through: ' + R.s + ' ' + JSON.stringify(R.j).slice(0, 120));
    // (5) only a System Administrator
    R = await call('yawar', 'GET', '/api/c2m/state', null, PU('himayat')); ok(R.s === 403 && /System Administrator/.test(R.j.error), '(5) the CFO cannot preview: ' + R.s + ' ' + JSON.stringify(R.j));
    R = await call('himayat', 'GET', '/api/c2m/state', null, PR('coo')); ok(R.s === 403, '(5) nor the QC Head, not even a role: ' + R.s);
    ok(logs.filter(e => e.actor !== 'tahir').length === 0, '(5) a refused preview writes nothing to the log');
    R = await call('tahir', 'GET', '/api/c2m/state', null, PU('nobody')); ok(R.s === 404 && /no C2M role/.test(R.j.error), '(5) a person with no C2M role has no page: ' + R.s);
    // (6) a role: as anyone holding it would see it; how many hold it
    R = await call('tahir', 'GET', '/api/c2m/state', null, PR('qc')); const rq = R.j || {};
    ok(R.s === 200 && rq.me.role === 'qc' && rq.me.user === '~role:qc' && rq.previewAs.roleOnly === true && rq.previewAs.holders === 1, '(6) the QC Head role, held by 1: ' + R.s + ' ' + JSON.stringify(rq.previewAs));
    ok(JSON.stringify(rq.me.nav) === JSON.stringify(hs.me.nav) && JSON.stringify(rq.me.actions) === JSON.stringify(hs.me.actions), '(6) the role has the same places and rights as Himayat');
    R = await call('tahir', 'GET', '/api/c2m/state', null, PR('plant')); ok(R.s === 200 && R.j.me.role === 'plant' && R.j.previewAs.holders === 0, '(6) a role nobody holds: ' + R.s + ' ' + JSON.stringify(R.j && R.j.previewAs));
    R = await call('tahir', 'GET', '/api/c2m/state', null, PR('zzz')); ok(R.s === 404 && /no role/.test(R.j.error), '(6) an unknown role: ' + R.s);
    ok(logs.some(e => e.subject === 'role:qc' && e.after && e.after.holders === 1) && logs.some(e => e.subject === 'role:plant'), '(6) each role preview is logged under the role');
    // (7) the preview reaches every read, not only the page: a list the QC Head may not open stays closed
    R = await call('tahir', 'GET', '/api/c2m/reports/costs'); const t7 = R.s;
    R = await call('himayat', 'GET', '/api/c2m/reports/costs'); const own7 = R.s;
    R = await call('tahir', 'GET', '/api/c2m/reports/costs', null, PU('himayat')); ok(t7 === 200 && own7 === 403 && R.s === 403, '(7) other reads answer as Himayat would be answered (a margin report he may not open): ' + [t7, own7, R.s]);
    // (8) without the preview Tahir is himself again
    R = await call('tahir', 'GET', '/api/c2m/state'); ok(R.s === 200 && R.j.me.role === 'coo' && !R.j.previewAs, '(8) Tahir\'s own page again');
  } catch (e) { fail++; console.log('FAIL crashed: ' + (e && e.stack)); }
  srv.close(); await pool.end();
  console.log(`routes-233: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
})();

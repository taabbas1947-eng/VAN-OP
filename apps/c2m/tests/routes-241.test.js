// D-241 (Tahir, 21 Dec 2026): last year's sales kept at the year-end reset, a large drop refused with the COO's Pull anyway,
// and each truck's sales taken out of FED at the rate in force on its own date.
// Throwaway database only (see _db.js). Run: node apps/c2m/tests/routes-241.test.js [folder of the C2M code, default ..]
// The folder argument lets the same checks run against an older copy of C2M, to prove they fail without the change.
const path = require('path'); const fs = require('fs'); const express = require('express'); const tdb = require('./_db.js');
const DIR = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const tryIt = async f => { try { return { r: await f() }; } catch (e) { return { e }; } };
(async () => {
  const P = (await tdb.fresh(), tdb.pool(8));
  const q = (s, p) => P.query(s, p || []);
  const near = (a, b) => Math.abs(Number(a) - Number(b)) < 0.001;
  const O2S = require(path.join(DIR, 'c2m-o2s.js'));
  await q("INSERT INTO c2m_setting (k, v, label, needs_approval) VALUES ('fed_pct','5','FED %',1) ON DUPLICATE KEY UPDATE v='5'");
  const setO2S = async d => { await q('DELETE FROM app_state'); await q('INSERT INTO app_state (id, data, rev) VALUES (1, ?, 1)', [JSON.stringify(d)]); };
  const order = (po, lines, received) => ({ po, client: 'Test Client', channel: 'Distributor', fedMode: 'Inclusive', received: received || '2026-07-05', lines });
  const line = (id, kg, disp) => ({ id, brand: 'Test Brand', pack: 25, ordered: kg, dispatched: disp || 0, invoicePrice: 105 });
  const rows = async t => (await q(`SELECT * FROM ${t}`))[0];

  /* ---------- 1. The year-end reset keeps last year as history ---------- */
  const yearOld = { orders: [order('Y-1', [line('A1', 100, 50), line('A2', 50)])], shipments: [{ id: 'T1', lid: 'A1', po: 'Y-1', kg: 50, approvedDate: '2026-07-10' }],
    productionLog: [{ id: 'B1', date: '2026-07-08', base: 'Test Base', brand: 'Test Brand', po: 'Y-1', kg: 50 }] };
  await setO2S(yearOld); await O2S.pullO2S(q, 'tahir');
  const prod0 = (await rows('c2m_o2s_production')).length;
  const reset = { at: '2027-07-01T04:00:00.000Z', by: 'Tahir', why: 'Year-end reset' };
  const tag = 'O2S year-end reset of 2027-07-01T04:00:00.000Z';
  await setO2S({ orders: [], shipments: [], productionLog: [], _wholeReplace: reset });
  const r1 = await tryIt(() => O2S.pullO2S(q, 'tahir'));
  const L = await rows('c2m_o2s_po_line'), T = await rows('c2m_o2s_truck'), PR = await rows('c2m_o2s_production');
  ok(r1.r && L.length === 2 && L.every(l => l.kept_at && l.kept_tag === tag), '(1) after the reset, last year\'s PO lines are kept, marked with the reset: ' + (r1.e ? r1.e.message : JSON.stringify(L.map(l => [l.line_id, l.kept_tag]))));
  ok(T.length === 1 && T[0].kept_at && T[0].kept_tag === tag, '(2) and its truck is kept: ' + JSON.stringify(T.map(t => [t.id, t.kept_tag])));
  ok(prod0 > 0 && PR.length === prod0 && PR.every(p => p.kept_at), '(3) and its production is kept: ' + prod0 + ' ' + PR.length);
  ok(L.every(l => Number(l.open_kg) === 0), '(4) a kept PO line has no open kg (it is not an open order any more): ' + JSON.stringify(L.map(l => l.open_kg)));
  ok(r1.r && r1.r.issues.some(i => i.includes(tag) && /kept in C2M as history/.test(i)), '(5) the pull says last year was kept: ' + JSON.stringify(r1.r && r1.r.issues));
  // the new year: a new PO; a PO deleted in O2S mid-year still leaves C2M; kept rows stay
  await setO2S({ orders: [order('N-1', [line('B1', 40), line('B2', 40)], '2027-07-03')], shipments: [], productionLog: [] });
  await O2S.pullO2S(q, 'tahir');
  await setO2S({ orders: [order('N-1', [line('B1', 40)], '2027-07-03')], shipments: [], productionLog: [] });
  await O2S.pullO2S(q, 'tahir');
  const L2 = await rows('c2m_o2s_po_line');
  ok(!L2.some(l => l.line_id === 'B2') && L2.filter(l => l.kept_at).length === 2 && L2.some(l => l.line_id === 'B1' && !l.kept_at), '(6) a PO line deleted in O2S mid-year leaves C2M; last year\'s kept lines stay: ' + JSON.stringify(L2.map(l => [l.line_id, !!l.kept_at])));
  ok((await rows('c2m_o2s_truck')).length === 1, '(7) the kept truck stays through later pulls');
  // the same line id coming back (e.g. a snapshot that undoes the reset) is current again, once
  await setO2S({ orders: [order('N-1', [line('B1', 40)], '2027-07-03'), order('Y-1', [line('A1', 100, 50)])], shipments: [{ id: 'T1', lid: 'A1', po: 'Y-1', kg: 50, approvedDate: '2026-07-10' }], productionLog: [] });
  await O2S.pullO2S(q, 'tahir');
  const A1 = (await rows('c2m_o2s_po_line')).filter(l => l.line_id === 'A1'), T1 = (await rows('c2m_o2s_truck')).filter(t => t.id === 'T1');
  ok(A1.length === 1 && !A1[0].kept_at && near(A1[0].open_kg, 50) && T1.length === 1 && !T1[0].kept_at, '(8) a kept line O2S holds again is current again, not counted twice: ' + JSON.stringify(A1.map(l => [l.kept_at, l.open_kg])));

  /* ---------- 2. A large drop is refused; the COO may pull anyway ---------- */
  const many = Array.from({ length: 24 }, (_, i) => line('M' + i, 10));
  await setO2S({ orders: [order('M-1', many, '2027-07-04')], shipments: [], productionLog: [] }); await O2S.pullO2S(q, 'tahir', { force: true, why: 'test set-up: a new list' });
  const cur = async () => Number((await q('SELECT COUNT(*) n FROM c2m_o2s_po_line WHERE kept_at IS NULL'))[0][0].n);
  const n0 = await cur();
  await setO2S({ orders: [order('M-1', many.slice(0, 5), '2027-07-04')], shipments: [], productionLog: [] });
  const r2 = await tryIt(() => O2S.pullO2S(q, 'tahir'));
  ok(r2.e && /only 5 PO lines \(C2M holds \d+\)/.test(r2.e.message) && /last pull stays/.test(r2.e.message) && /only the COO can pull anyway/.test(r2.e.message), '(9) O2S suddenly holds 5 of 24+ PO lines: refused, with the counts: ' + (r2.e ? r2.e.message : 'not refused'));
  ok(await cur() === n0, '(10) and C2M keeps every line of the last pull');
  const r3 = await tryIt(() => O2S.pullO2S(q, 'tahir', { force: true, why: 'Checked O2S: 19 POs were closed' }));
  ok(r3.r && await cur() === 5 && r3.r.issues.some(i => /Pulled anyway by tahir \(COO\).*Why: Checked O2S/.test(i)), '(11) Pull anyway goes through and records who and why: ' + (r3.e ? r3.e.message : JSON.stringify(r3.r.issues)));
  await setO2S({ orders: [order('M-1', many.slice(0, 18), '2027-07-04')], shipments: [], productionLog: [] }); await O2S.pullO2S(q, 'tahir');
  await setO2S({ orders: [order('M-1', many.slice(0, 10), '2027-07-04')], shipments: [], productionLog: [] });
  ok(!(await tryIt(() => O2S.pullO2S(q, 'tahir'))).e, '(12) below 20 lines held, a smaller list is a normal pull (no false refusal)');

  /* ---------- 3. Pull anyway on the page: the COO only, with a reason, audited ---------- */
  const pdq = (s, p) => P.execute(s, p || []);
  const pool = { pool: { config: { connectionLimit: 8 } }, execute: pdq, getConnection: async () => { const c = await P.getConnection(); return { execute: (s, p) => c.execute(s, p || []), query: (s, p) => c.query(s, p || []), beginTransaction: () => c.beginTransaction(), commit: () => c.commit(), rollback: () => c.rollback(), release: () => c.release() }; } };
  const app = express(); app.use(express.json());
  require(path.join(DIR, 'c2m-routes.js'))(app, { pdq, pool, auth: (rq, r, n) => { rq.user = { u: rq.get('x-user') || 'tahir' }; n(); }, path, fs, crypto: require('crypto'), services: {}, noAutoPull: true });
  const srv = app.listen(0); const B = `http://localhost:${srv.address().port}`;
  const post = (u, url, b) => fetch(B + url, { method: 'POST', headers: { 'content-type': 'application/json', 'x-user': u }, body: JSON.stringify(b || {}) }).then(async r => ({ s: r.status, j: await r.json().catch(() => ({})) }));
  const get = (u, url) => fetch(B + url, { headers: { 'x-user': u } }).then(async r => ({ s: r.status, j: await r.json().catch(() => ({})) }));
  await setO2S({ orders: [order('M-1', many, '2027-07-04')], shipments: [], productionLog: [] }); await post('tahir', '/api/c2m/sync', {});
  await setO2S({ orders: [order('M-1', many.slice(0, 3), '2027-07-04')], shipments: [], productionLog: [] });
  const s1 = await post('tahir', '/api/c2m/sync', {});
  ok(s1.s === 400 && /last pull stays/.test(s1.j.error || ''), '(13) Pull now refused on the page with the message, not "Something went wrong": ' + s1.s + ' ' + JSON.stringify(s1.j));
  const s2 = await post('yawar', '/api/c2m/sync', { force: true, why: 'checked' });
  ok(s2.s === 400 && /Only the COO/.test(s2.j.error || '') && await cur() > 3, '(14) the CFO cannot pull anyway: ' + s2.s + ' ' + JSON.stringify(s2.j));
  const s3 = await post('tahir', '/api/c2m/sync', { force: true, why: '  ' });
  ok(s3.s === 400 && /Write why/.test(s3.j.error || '') && await cur() > 3, '(15) the COO must say why: ' + s3.s + ' ' + JSON.stringify(s3.j));
  const s4 = await post('tahir', '/api/c2m/sync', { force: true, why: 'Checked O2S with Saad' });
  const [[au]] = await q("SELECT action, why FROM c2m_audit WHERE entity='sync' ORDER BY id DESC LIMIT 1");
  ok(s4.s === 200 && await cur() === 3 && au && au.action === 'pull anyway' && /Checked O2S with Saad/.test(au.why || ''), '(16) the COO pulls anyway; the audit says pull anyway and why: ' + s4.s + ' ' + JSON.stringify(au));

  /* ---------- 4. FED by truck date ---------- */
  const fl = await rows('c2m_fed_rate');
  ok(fl.length === 1 && near(fl[0].pct, 5), '(17) migration 022 starts the dated FED list at today\'s FED: ' + JSON.stringify(fl));
  await q("INSERT INTO c2m_fed_rate (from_date, pct, set_by, set_at) VALUES ('2026-11-20', 10, 'tahir', '2026-11-19 10:00:00')");
  await setO2S({ orders: [order('F-1', [line('F1', 100, 50)], '2026-11-04')], shipments: [{ id: 'FT1', lid: 'F1', po: 'F-1', kg: 25, approvedDate: '2026-11-15' }, { id: 'FT2', lid: 'F1', po: 'F-1', kg: 25, approvedDate: '2026-11-25' }], productionLog: [] });
  await O2S.pullO2S(q, 'tahir', { force: true, why: 'test' });
  const ft = Object.fromEntries((await rows('c2m_o2s_truck')).map(t => [t.id, t.net_price]));
  const [[fp]] = await q("SELECT net_price FROM c2m_o2s_po_line WHERE line_id='F1'");
  ok(near(ft.FT1, 100), '(18) a truck before the change: Rs 105 at FED 5% is Rs 100: ' + ft.FT1);
  ok(near(ft.FT2, 95.4545), '(19) a truck after the change: Rs 105 at FED 10% is Rs 95.45: ' + ft.FT2);
  ok(near(fp.net_price, 100), '(20) the PO line (open orders, PO checks) stays at today\'s FED: ' + fp.net_price);
  const st = await get('tahir', '/api/c2m/state');
  const sp = (st.j.sales || []).filter(s => s.po === 'F-1').map(s => Number(s.price)).sort((a, b) => a - b);
  ok(sp.length === 2 && near(sp[0], 95.4545) && near(sp[1], 100), '(21) sales and margin read each truck\'s own price: ' + JSON.stringify(sp));
  ok(Array.isArray(st.j.fedRates) && st.j.fedRates.length === 2 && st.j.fedRates[1].from === '2026-11-20', '(22) Company settings gets the dated FED list: ' + JSON.stringify(st.j.fedRates));

  // (a) Tahir, 21 Dec 2026: a white label pack with no PO this year shows last year's PO price, marked last year
  const [wc] = await q("INSERT INTO c2m_customer (name, o2s_names, grp, segment) VALUES ('Test Client','Test Client','White label','White label')");
  const [wp] = await q("INSERT INTO c2m_client_product (customer_id, channel, brand, o2s_brand) VALUES (?, 'White label', 'Test Brand', 'Test Brand')", [wc.insertId]);
  const [wk] = await q("INSERT INTO c2m_client_pack (client_product_id, pack_size) VALUES (?, 25)", [wp.insertId]);
  await q("UPDATE c2m_o2s_po_line SET channel='White Label' WHERE line_id='A2' AND kept_at IS NOT NULL"); app.locals.c2mForgetKept(); const fresh = () => fetch(B + '/api/c2m/none', { method: 'POST', headers: { 'x-user': 'tahir' } }); await fresh(); // a direct database write: any post clears the 30 s state cache
  const packOf = j => { for (const pr of j.products || []) for (const k of pr.packs || []) if (k.id === wk.insertId) return k; return null; };
  const w1 = packOf((await get('tahir', '/api/c2m/state')).j);
  ok(w1 && w1.lastPoPrice > 0 && w1.lastPoOld === true && w1.priceSource === 'O2S PO', '(36) only last year\'s PO: its price is shown, marked last year: ' + JSON.stringify(w1 && { p: w1.lastPoPrice, old: w1.lastPoOld, src: w1.priceSource }));
  await q("UPDATE c2m_o2s_po_line SET channel='White Label', net_price=90 WHERE line_id='F1'"); app.locals.c2mForgetKept(); await fresh();
  const w2 = packOf((await get('tahir', '/api/c2m/state')).j);
  ok(w2 && Number(w2.lastPoPrice) === 90 && !w2.lastPoOld, '(37) a PO this year wins, not marked: ' + JSON.stringify(w2 && { p: w2.lastPoPrice, old: w2.lastPoOld }));

  /* ---------- 5. Changing FED asks the day it starts ---------- */
  const today = require(path.join(DIR, 'c2m-lib.js')).pkToday();
  const f1 = await post('yawar', '/api/c2m/settings', { changes: { fed_pct: '12' }, fedFrom: '2999-01-01' });
  ok(f1.s === 400 && /cannot be after today/.test(f1.j.error || ''), '(23) a FED start after today is refused: ' + f1.s + ' ' + JSON.stringify(f1.j));
  const f2 = await post('yawar', '/api/c2m/settings', { changes: { fed_pct: '12' }, fedFrom: '2026-11-01' });
  ok(f2.s === 400 && /cannot start before this month/.test(f2.j.error || ''), '(24) a FED start in a past month is refused (past months never move): ' + f2.s + ' ' + JSON.stringify(f2.j));
  const f3 = await post('yawar', '/api/c2m/settings', { changes: { fed_pct: '12' }, fedFrom: today });
  const [[rq]] = await q("SELECT id, changes_json FROM c2m_setting_request ORDER BY id DESC LIMIT 1");
  ok(f3.s === 200 && rq && JSON.parse(rq.changes_json)._fed_from === today, '(25) a FED change waits for the COO with its start day: ' + f3.s + ' ' + JSON.stringify(f3.j) + ' ' + (rq && rq.changes_json));
  const f4 = await post('tahir', `/api/c2m/settings/requests/${rq && rq.id}/approve`, {});
  const [[nr]] = await q('SELECT pct FROM c2m_fed_rate WHERE from_date=?', [today]);
  const [[sv]] = await q("SELECT v FROM c2m_setting WHERE k='fed_pct'");
  ok(f4.s === 200 && nr && near(nr.pct, 12) && String(sv.v) === '12', '(26) on approval the dated list gets FED 12% from that day: ' + f4.s + ' ' + JSON.stringify(f4.j) + ' ' + JSON.stringify(nr));
  ok(!(await q("SELECT 1 FROM c2m_setting WHERE k='_fed_from'"))[0].length, '(27) the start day is not saved as a setting of its own');

  const mon = today.slice(0, 7);
  await q("INSERT INTO c2m_monthly_check (month, kind, data_json, done_by, done_at) VALUES (?, 'lock', '{}', 'tahir', ?)", [mon, today + ' 09:00:00']); app.locals.c2mForgetKept(); // written by hand, as in phpMyAdmin
  const f5 = await post('yawar', '/api/c2m/settings', { changes: { fed_pct: '11' }, fedFrom: today });
  ok(f5.s === 400 && /is locked/.test(f5.j.error || ''), '(30) a FED start in a locked month is refused: ' + f5.s + ' ' + JSON.stringify(f5.j));
  await q("DELETE FROM c2m_monthly_check WHERE month=? AND kind='lock'", [mon]); app.locals.c2mForgetKept();
  // a refused Pull now by someone else than the COO tells the COO
  await setO2S({ orders: [order('M-1', many, '2027-07-04')], shipments: [], productionLog: [] }); await post('tahir', '/api/c2m/sync', { force: true, why: 'set-up' });
  await setO2S({ orders: [order('M-1', many.slice(0, 2), '2027-07-04')], shipments: [], productionLog: [] });
  const y1 = await post('yawar', '/api/c2m/sync', {});
  const [[nt]] = await q("SELECT text FROM c2m_notice WHERE for_role='coo' ORDER BY id DESC LIMIT 1");
  ok(y1.s === 400 && nt && /yawar's O2S pull was refused/.test(nt.text) && /only 2 PO lines/.test(nt.text) && /Setup, From O2S/.test(nt.text), '(31) the CFO\'s refused pull sends the COO a notice saying what and where: ' + y1.s + ' ' + JSON.stringify(nt));
  // a FED request sent in a past month cannot be approved, and the COO is told what to do
  await post('yawar', '/api/c2m/settings', { changes: { fed_pct: '13' }, fedFrom: today });
  const [[rq2]] = await q("SELECT id, changes_json FROM c2m_setting_request ORDER BY id DESC LIMIT 1");
  await q('UPDATE c2m_setting_request SET changes_json=? WHERE id=?', [JSON.stringify(Object.assign(JSON.parse(rq2.changes_json), { _fed_from: '2026-11-25' })), rq2.id]); app.locals.c2mForgetKept();
  const ap = await post('tahir', `/api/c2m/settings/requests/${rq2.id}/approve`, {});
  ok(ap.s === 400 && /before this month/.test(ap.j.error || '') && /Refuse this request/.test(ap.j.error || ''), '(33) a FED request starting in a past month is not approved, and the COO is told to refuse it: ' + ap.s + ' ' + JSON.stringify(ap.j));
  // the kept rows are guarded by their own column: a missing FED list never deletes last year (data-safety review)
  const keptN = async () => Number((await q('SELECT (SELECT COUNT(*) FROM c2m_o2s_po_line WHERE kept_at IS NOT NULL) + (SELECT COUNT(*) FROM c2m_o2s_truck WHERE kept_at IS NOT NULL) n'))[0][0].n);
  const k0 = await keptN();
  await q('DROP TABLE c2m_fed_rate');
  await setO2S({ orders: [order('M-1', many.slice(0, 2), '2027-07-04')], shipments: [], productionLog: [] });
  const r8 = await tryIt(() => O2S.pullO2S(q, 'tahir', { force: true, why: 'test: a normal pull that deletes current rows' }));
  ok(!r8.e && k0 > 0 && await keptN() === k0, '(32) with the FED list missing, a pull still keeps every kept row: ' + k0 + ' ' + (await keptN()) + ' ' + (r8.e && r8.e.message));
  // before migration 022 (no kept_at) a year-end reset is refused, even when the COO pulls anyway
  await q('ALTER TABLE c2m_o2s_truck DROP COLUMN kept_at');
  await setO2S({ orders: [], shipments: [], productionLog: [], _wholeReplace: { at: '2028-07-01T04:00:00.000Z', by: 'Tahir', why: 'Year-end reset' } });
  const r9 = await tryIt(() => O2S.pullO2S(q, 'tahir', { force: true, why: 'test' }));
  ok(r9.e && /migration 022/.test(r9.e.message) && await cur() > 0, '(34) before migration 022 the year-end reset is refused, even pulled anyway, and nothing leaves C2M: ' + (r9.e ? r9.e.message : 'not refused'));

  /* ---------- 6. The page ---------- */
  const page = fs.readFileSync(path.join(DIR, 'c2m.js'), 'utf8');
  ok(/\/the last pull stays\/\.test\(e\.message\) && \/pull anyway\/i\.test\(e\.message\)/.test(page) && r2.e && /the last pull stays/.test(r2.e.message) && /pull anyway/i.test(r2.e.message), '(35) the page opens the box on the very message the server sends (review: a case mismatch hid it)');
  ok(/A\.kind === 'pullany' \? await act\('\/api\/c2m\/sync', \{ force: true, why \}/.test(page) && /ask = \{ kind: 'pullany'/.test(page), '(28) the page offers the COO Pull anyway, with a reason, after a refused pull');
  ok(/id="setfedfrom" type="date"/.test(page) && !/function boLinks[\s\S]{0,1500}pullany/.test(page) && /fedFrom: val\('setfedfrom'\)/.test(page), '(29) Company settings asks the day a FED change starts, and sends it');

  srv.close(); await P.end();
  console.log(`routes-241: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('ERROR', e.stack); process.exit(2); });

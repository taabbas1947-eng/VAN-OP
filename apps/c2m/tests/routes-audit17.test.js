// Audit of 17 Dec 2026, the C2M findings (D-240): the O2S pull, cost order, nutrients, import correct, Make default.
// Throwaway database only (see _db.js). Run: node apps/c2m/tests/routes-audit17.test.js [folder of the C2M code, default ..]
// The folder argument lets the same checks run against an older copy of C2M, to prove they fail without the fixes.
const path = require('path'); const fs = require('fs'); const express = require('express'); const tdb = require('./_db.js');
const DIR = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
(async () => {
  const P = (await tdb.fresh(), tdb.pool(8));
  const q = (s, p) => P.query(s, p || []);
  const near = (a, b) => Math.abs(Number(a) - Number(b)) < 0.001;

  /* ---------- 1. The O2S pull (findings 2, 7 and 14) ---------- */
  const O2S = require(path.join(DIR, 'c2m-o2s.js'));
  await q("INSERT INTO c2m_customer (name, o2s_names, grp, segment) VALUES ('AXB Traders','AXB Traders','VAN brand','Distributor')");
  await q("INSERT INTO c2m_setting (k, v, label, needs_approval) VALUES ('fed_pct','5','FED %',1) ON DUPLICATE KEY UPDATE v='5'");
  const order = lines => ({ po: 'T-1', client: 'A_B Traders', channel: 'Distributor', fedMode: 'Inclusive', received: '2026-12-01', lines });
  const L1 = { id: 'L1', brand: 'Test Brand', pack: 25, ordered: 100, dispatched: 25, invoicePrice: 105 };
  const L2 = { id: 'L2', brand: 'Test Brand', pack: 25, ordered: 50, dispatched: 0, invoicePrice: 105 };
  const ship = [{ id: 'S1', lid: 'L1', po: 'T-1', kg: 25, approvedDate: '2026-12-02' }];
  const setO2S = async d => { await q('DELETE FROM app_state'); await q('INSERT INTO app_state (id, data, rev) VALUES (1, ?, 1)', [d == null ? null : JSON.stringify(d)]); };
  const lines = async () => (await q('SELECT line_id, net_price FROM c2m_o2s_po_line ORDER BY line_id'))[0];
  const trucks = async () => Number((await q('SELECT COUNT(*) n FROM c2m_o2s_truck WHERE kept_at IS NULL'))[0][0].n); // current trucks; last year's kept at a reset are history (D-241)
  const curLines = async () => Number((await q('SELECT COUNT(*) n FROM c2m_o2s_po_line WHERE kept_at IS NULL'))[0][0].n);
  await setO2S({ orders: [order([L1])], shipments: ship, productionLog: [] });
  const r1 = await O2S.pullO2S(q, 'tahir');
  ok(near((await lines())[0].net_price, 100), '(1) first pull at FED 5%: Rs 105 with FED is Rs 100: ' + JSON.stringify(await lines()));
  ok(r1.issues.some(i => /Customer not matched in C2M: A_B Traders/.test(i)), '(2) "A_B Traders" is not "AXB Traders": reported as not matched (the _ is not a wildcard): ' + JSON.stringify(r1.issues));
  await setO2S({ orders: [order([L1, L2])], shipments: ship, productionLog: [] });
  await O2S.pullO2S(q, 'tahir'); const after = await lines();
  ok(after.length === 2 && near(after.find(l => l.line_id === 'L2').net_price, 100), '(3) a second pull adds the new line, at today\'s FED as before (I-38 parked): ' + JSON.stringify(after));
  const before = (await lines()).length, tBefore = await trucks();
  await setO2S({ orders: [], shipments: [], productionLog: [] });
  let e1 = null; try { await O2S.pullO2S(q, 'tahir'); } catch (e) { e1 = e; }
  ok(e1 && /no orders, no trucks/.test(e1.message) && /last pull stays/.test(e1.message), '(6) an O2S copy with no orders and no shipments is refused, by name: ' + (e1 && e1.message));
  ok((await lines()).length === before && before === 2 && (await trucks()) === tBefore && tBefore === 1, '(7) and C2M keeps every PO line and truck of the last pull');
  await setO2S({ orders: [order([L1, L2])], shipments: [], productionLog: [] });
  let e1b = null; try { await O2S.pullO2S(q, 'tahir'); } catch (e) { e1b = e; }
  ok(e1b && /no trucks/.test(e1b.message) && (await trucks()) === 1, '(8) orders there but no shipments, while C2M holds trucks: refused, the truck stays: ' + (e1b && e1b.message));
  await setO2S(null);
  let e2 = null; try { await O2S.pullO2S(q, 'tahir'); } catch (e) { e2 = e; }
  ok(e2 && /has not saved any data yet/.test(e2.message), '(9) O2S data NULL: a clear message, not a crash: ' + (e2 && e2.message));
  await q('DELETE FROM app_state'); await q("INSERT INTO app_state (id, data, rev) VALUES (1, '{not json', 1)");
  let e3 = null; try { await O2S.pullO2S(q, 'tahir'); } catch (e) { e3 = e; }
  ok(e3 && /not readable/.test(e3.message) && (await lines()).length === 2, '(10) unreadable O2S data: refused with a clear message, nothing changed: ' + (e3 && e3.message));
  // the COO's year-end reset and Import a snapshot in O2S (marked _wholeReplace): the first pull that sees a mark records it; an empty list goes through on that pull only
  const snap = { at: '2027-06-01T04:00:00.000Z', by: 'Tahir', why: 'Import a snapshot' };
  await setO2S({ orders: [order([L1, L2])], shipments: ship, productionLog: [], _wholeReplace: snap });
  const r4 = await O2S.pullO2S(q, 'tahir');
  ok(r4.issues.some(i => /O2S import a snapshot of 2027-06-01T04:00:00.000Z \(by Tahir\): seen; nothing C2M holds was missing/.test(i)) && (await lines()).length === 2, '(24) a snapshot mark is recorded on the first pull that sees it, though nothing was empty: ' + JSON.stringify(r4.issues));
  await setO2S({ orders: [], shipments: [], productionLog: [], _wholeReplace: snap });
  let e5 = null; try { await O2S.pullO2S(q, 'tahir'); } catch (e) { e5 = e; }
  ok(e5 && /no orders/.test(e5.message) && (await lines()).length === 2, '(25) so a later empty copy with that old mark is refused: ' + (e5 && e5.message));
  const mark = { at: '2027-07-01T04:00:00.000Z', by: 'Tahir', why: 'Year-end reset' };
  await setO2S({ orders: [], shipments: [], productionLog: [], _wholeReplace: mark });
  let r5 = null, e6 = null; try { r5 = await O2S.pullO2S(q, 'tahir'); } catch (e) { e6 = e; }
  ok(r5 && r5.issues.some(i => /O2S year-end reset of 2027-07-01T04:00:00.000Z \(by Tahir\): last year's PO lines, trucks and production are kept in C2M as history/.test(i)) && (await curLines()) === 0 && (await trucks()) === 0 && (await lines()).length === 2, '(26) the first pull after a year-end reset goes through, keeps last year as history (D-241) and says so: ' + (e6 ? e6.message : JSON.stringify(r5 && r5.issues)));
  await setO2S({ orders: [order([L1])], shipments: ship, productionLog: [], _wholeReplace: mark }); await O2S.pullO2S(q, 'tahir');
  await setO2S({ orders: [], shipments: [], productionLog: [], _wholeReplace: mark });
  let e7 = null; try { await O2S.pullO2S(q, 'tahir'); } catch (e) { e7 = e; }
  ok(e7 && /no orders/.test(e7.message) && (await curLines()) === 1, '(27) the same reset mark does not let a later empty copy through: ' + (e7 && e7.message));

  /* ---------- 2. Engine: nutrients and the order of costs (findings 13 and 8) ---------- */
  const engine = require(path.join(DIR, 'c2m-engine.js'));
  const [m] = await q("INSERT INTO c2m_raw_material (name, unit) VALUES ('Audit Material','kg')");
  const [g] = await q("INSERT INTO c2m_material_grade (material_id, grade, nutrients_json) VALUES (?, 'Standard', '{broken')", [m.insertId]);
  const [g2] = await q("INSERT INTO c2m_material_grade (material_id, grade, nutrients_json) VALUES (?, 'Good', '{\"K%\": 50}')", [m.insertId]);
  let D = null, e4 = null; try { D = await engine.loadAll(q); } catch (e) { e4 = e; }
  ok(D && !e4, '(11) 1 unreadable nutrients value: C2M still loads: ' + (e4 && e4.message));
  ok(D && D.rates.get(g.insertId) && D.rates.get(g.insertId).nutrientsBad === true && JSON.stringify(D.rates.get(g.insertId).nutrients) === '{}', '(12) that grade reads as no nutrients and is marked');
  ok(D && D.rates.get(g2.insertId) && !D.rates.get(g2.insertId).nutrientsBad && D.rates.get(g2.insertId).name === 'Audit Material', '(13) a good grade beside it loads as before, not marked'); // since migration 014 nutrients come from c2m_grade_nutrient
  const engSrc = fs.readFileSync(path.join(DIR, 'c2m-engine.js'), 'utf8');
  ok(/FROM c2m_cost_version ORDER BY client_pack_id, valid_from, id'/.test(engSrc), '(14) costs are read in the order saved when 2 share a time (ORDER BY ... valid_from, id)');

  /* ---------- 3. Routes: import correct, retract, Make default message ---------- */
  await q("UPDATE c2m_material_grade SET nutrients_json=NULL WHERE id=?", [g.insertId]); // the broken value of part 2 is repaired, so each check below stands alone
  const pdq = (s, p) => P.execute(s, p || []);
  const pool = { pool: { config: { connectionLimit: 8 } }, execute: pdq, getConnection: async () => { const c = await P.getConnection(); return { execute: (s, p) => c.execute(s, p || []), query: (s, p) => c.query(s, p || []), beginTransaction: () => c.beginTransaction(), commit: () => c.commit(), rollback: () => c.rollback(), release: () => c.release() }; } };
  const app = express(); app.use(express.json());
  require(path.join(DIR, 'c2m-routes.js'))(app, { pdq, pool, auth: (rq, r, n) => { rq.user = { u: rq.get('x-user') || 'tahir' }; n(); }, path, fs, crypto: require('crypto'), services: {}, noAutoPull: true });
  const srv = app.listen(0); const B = `http://localhost:${srv.address().port}`;
  const post = (u, url, b) => fetch(B + url, { method: 'POST', headers: { 'content-type': 'application/json', 'x-user': u }, body: JSON.stringify(b || {}) }).then(async r => ({ s: r.status, j: await r.json().catch(() => ({})) }));
  await q("INSERT INTO c2m_material_rate (grade_id, rate, rate_date, source, entered_by, entered_at) VALUES (?, 100, '2026-12-01', 'seed', 'yawar', '2026-12-01 10:00:00')", [g2.insertId]);
  const [it] = await q("INSERT INTO c2m_import_item (area, item, found_text, prefill_text, kind, payload) VALUES ('Rates','Audit Material Good','100','100','rate',?)", [JSON.stringify({ gradeId: g2.insertId })]);
  const body = { value: '101', why: 'audit double click', confirmed: true };
  const [a, b] = await Promise.all([post('yawar', `/api/c2m/import/${it.insertId}/correct`, body), post('yawar', `/api/c2m/import/${it.insertId}/correct`, body)]);
  const [[nr]] = await q("SELECT COUNT(*) n FROM c2m_material_rate WHERE source LIKE 'Import queue correction%'");
  let np = 0; try { const [[x]] = await q("SELECT COUNT(*) n FROM c2m_cost_pending WHERE body_json LIKE '%audit double click%'"); np = Number(x.n); } catch (_) { np = 0; }
  ok(Number(nr.n) + np === 1, `(15) 2 corrects at once save the rate once (rates ${nr.n}, held for Monday ${np}); answers ${a.s} and ${b.s}`);
  ok([a.s, b.s].filter(s => s === 200).length === 1, '(16) one answer is saved, the other is told it moved: ' + a.s + ' ' + b.s + ' ' + JSON.stringify([a.j, b.j]).slice(0, 300));
  const [[st]] = await q('SELECT status FROM c2m_import_item WHERE id=?', [it.insertId]); ok(st.status === 'corrected', '(17) the item is corrected: ' + st.status);
  const [it2] = await q("INSERT INTO c2m_import_item (area, item, found_text, prefill_text, kind, payload) VALUES ('Rates','Audit Material Good','x','x','rate',?)", [JSON.stringify({ gradeId: g2.insertId })]);
  const bad1 = await post('yawar', `/api/c2m/import/${it2.insertId}/correct`, { value: 'abc', why: 'bad value', confirmed: true });
  const [[st2]] = await q('SELECT status FROM c2m_import_item WHERE id=?', [it2.insertId]);
  ok(bad1.s === 400 && st2.status === 'open', '(18) a refused correct leaves the item open, nothing saved: ' + bad1.s + ' ' + st2.status);
  const rsrc = fs.readFileSync(path.join(DIR, 'c2m-routes.js'), 'utf8');
  ok(/res\.json\(\{ ok: true, packs: n, skipped \}\)/.test(rsrc) && /skipped\.push/.test(rsrc), '(21) Make default names the follower packs not costed on the recipe');
  const page = fs.readFileSync(path.join(DIR, 'c2m.js'), 'utf8'); ok(/Not costed on it, so they keep their cost: \$\{j\.skipped\.join/.test(page), '(22) and the page says so');
  // a locked month still refuses actuals (unchanged guard: the re-check inside the save was taken out, it deadlocked; review 21 Dec 2026)
  await q("INSERT INTO c2m_monthly_check (month, kind, data_json, done_by, done_at) VALUES ('2026-10','lock','{}','tahir','2026-11-02 10:00:00')");
  const lk = await post('yawar', '/api/c2m/actuals', { month: '2026-10', labour: 1, foh: 1 });
  ok(lk.s === 400 && /locked/.test(lk.j.error || ''), '(23) a locked month refuses actuals: ' + lk.s + ' ' + JSON.stringify(lk.j));

  srv.close(); await P.end();
  console.log(`routes-audit17: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('ERROR', e.stack); process.exit(2); });

/* BUILD 2026-12-17c. A3 of the O2S Pending List (code audit of 16 Dec 2026). Tahir, 17 Dec 2026 (panel):
   "Shape, and no big drop" and "Every hour, keep 24".
   Before 17c, POST /api/state took any body as the whole O2S data and kept no earlier copy.
   17c: apps/o2s/o2s-statesafe.js refuses a body that is not O2S data, or that would remove more than half
   of the orders (unless it is the COO's year-end reset or Import a snapshot, marked _wholeReplace in the
   ): the route answers 422 and writes nothing, and O2S says Not saved with the server's
   reason. Before a save it copies the stored data to o2s_state_history at most once an hour, keeping 24.
   Review of 17 Dec: the replace mark counts only when it is NEW (not the one the stored data holds), with no
   clock; the missing table is asked for again each hour; a refused save stops at once; the route is run.
   Fails against the build before 17c (the module does not exist). Run: node apps/o2s/tests/statesafe1217c.test.js */
const fs = require('fs'); const path = require('path'); const vm = require('vm');
const H = require('./harness.js'); const { ok, eq, report, grab, html } = H;
const SRV = fs.readFileSync(path.join(__dirname, '..', '..', '..', 'server.js'), 'utf8');
let make = null; try { make = require('../o2s-statesafe.js'); } catch (e) { }
ok('apps/o2s/o2s-statesafe.js exists and loads', typeof make === 'function');
const migr = (() => { try { return fs.readFileSync(path.join(__dirname, '..', 'migrations', 'O002_state_history.sql'), 'utf8'); } catch (e) { return ''; } })();
ok('migration O002 creates o2s_state_history, new table only, safe to run twice', /CREATE TABLE IF NOT EXISTS o2s_state_history/.test(migr) && !/\b(DROP|ALTER|UPDATE|DELETE|INSERT)\b/i.test(migr.replace(/--[^\n]*/g, '')));

const orders = n => Array.from({ length: n }, (_, i) => ({ id: 'O' + i }));
const body = n => ({ orders: orders(n), batches: [], shipments: [], masters: {} });
function fakeStore(n) { let reads = 0; return { reads: () => reads, getState: async () => { reads++; return { rev: 5, data: body(n) }; } }; }
function fakeDb(opts) {
  opts = opts || {};
  const d = { now: Date.UTC(2026, 11, 17, 6, 0, 0), hist: [], n: 0, queries: [] };
  d.q = async (sql) => {
    d.queries.push(sql);
    if (opts.noTable && /o2s_state_history/.test(sql)) throw new Error("Table 'van_platform.o2s_state_history' doesn't exist");
    if (/^SELECT TIMESTAMPDIFF\(SECOND, MAX\(saved_at\), NOW\(\)\) AS age FROM o2s_state_history$/.test(sql))
      return [[{ age: d.hist.length ? Math.floor((d.now - Math.max(...d.hist.map(h => h.at))) / 1000) : null }]];
    if (/^INSERT INTO o2s_state_history \(rev, saved_at, bytes, data\) SELECT rev, NOW\(\), LENGTH\(data\), data FROM app_state WHERE id=1 AND data IS NOT NULL$/.test(sql)) { d.hist.push({ id: ++d.n, at: d.now }); return [{ affectedRows: 1 }]; }
    let m = /^DELETE FROM o2s_state_history WHERE id < \(SELECT id FROM \(SELECT id FROM o2s_state_history ORDER BY id DESC LIMIT 1 OFFSET (\d+)\) t\)$/.exec(sql);
    if (m) { const ids = d.hist.map(h => h.id).sort((a, b) => b - a); const cut = ids[+m[1]]; if (cut !== undefined) d.hist = d.hist.filter(h => h.id >= cut); return [{ affectedRows: 1 }]; }
    throw new Error('unexpected sql: ' + sql);
  };
  return d;
}

(async () => {
  if (make) {
    const S = make.shapeProblem;
    /* 1. shape */
    ok('an empty object is refused', !!S({}));
    ok('a list is refused', !!S([]));
    ok('null is refused', !!S(null));
    ok('no batches list is refused, and says which', /batches/.test(S({ orders: [], shipments: [], masters: {} }) || ''));
    ok('orders that is not a list is refused', !!S({ orders: {}, batches: [], shipments: [], masters: {} }));
    ok('no master lists is refused', !!S({ orders: [], batches: [], shipments: [] }));
    eq('O2S data passes', S(body(3)), null);

    /* 2. no big drop */
    { const st = fakeStore(100), safe = make({ store: st, q: null, log() {} }), now = Date.UTC(2026, 11, 17, 6);
      eq('the same orders: accepted', await safe.check(body(100), now), null);
      eq('half of the orders: accepted (not more than half removed)', await safe.check(body(50), now), null);
      ok('49 of 100 left: refused, saying how many and to tell the COO', /remove 51 of the 100 orders.*Tell the COO/.test(await safe.check(body(49), now) || ''));
      ok('...0 orders: refused', !!(await safe.check(body(0), now)));
      eq('the stored count is read once, not on every save', st.reads(), 1);
      const reset = body(0); reset._wholeReplace = { at: '2026-12-17T05:40:00.000Z', by: 'Tahir', why: 'Year-end reset' };
      eq('the year-end reset (a new mark): accepted', await safe.check(reset, now), null);
      const imp = body(30); imp._wholeReplace = { at: '2020-01-01T00:00:00.000Z', why: 'Import a snapshot' };
      eq('Import a snapshot with a device clock years off: still accepted (no clock is used)', await safe.check(imp, now), null);
      const nomark = body(0); nomark._wholeReplace = { why: 'Year-end reset' };
      ok('a mark without a time allows nothing', !!(await safe.check(nomark, now)));
      safe.saved(imp);
      const again = body(0); again._wholeReplace = { at: '2020-01-01T00:00:00.000Z', why: 'Import a snapshot' };
      safe.saved(body(30)); safe.saved(imp);
      ok('after the import is stored, the same mark sent back by another screen allows no drop', !!(await safe.check(again, now)));
      safe.saved(body(30));
      eq('after an accepted save of 30 orders, 15 is accepted (the count follows the saves)', await safe.check(body(15), now), null);
      ok('...and 14 is refused', !!(await safe.check(body(14), now))); }
    { const st = { getState: async () => ({ rev: 5, data: Object.assign(body(100), { _wholeReplace: { at: '2026-12-01T00:00:00.000Z', why: 'Year-end reset' } }) }) };
      const safe = make({ store: st, q: null, log() {} });
      const same = body(0); same._wholeReplace = { at: '2026-12-01T00:00:00.000Z', why: 'Year-end reset' };
      ok('after a server restart, the mark already in the stored data allows no drop', !!(await safe.check(same)));
      const fresh = body(0); fresh._wholeReplace = { at: '2026-12-17T05:00:00.000Z', why: 'Year-end reset' };
      eq('...and a new mark does', await safe.check(fresh), null); }
    { const safe = make({ store: fakeStore(10), q: null, log() {} });
      eq('under 20 orders on the server the drop rule does not apply (empty or test database)', await safe.check(body(0), Date.now()), null); }

    /* 3. hourly copies, 24 kept */
    { const d = fakeDb(), safe = make({ store: fakeStore(100), q: d.q, log() {} });
      eq('no copy yet: the first save makes one', await safe.snapshot(d.now), true);
      eq('...1 copy', d.hist.length, 1);
      d.now += 10 * 60 * 1000; const nq = d.queries.length;
      eq('10 minutes later: no copy', await safe.snapshot(d.now), false);
      eq('...and no query at all (it knows the next copy is due in 50 minutes)', d.queries.length, nq);
      d.now += 50 * 60 * 1000;
      eq('an hour after the first: a copy', await safe.snapshot(d.now), true);
      for (let i = 0; i < 40; i++) { d.now += 61 * 60 * 1000; await safe.snapshot(d.now); }
      eq('after 42 copies only the newest 24 are kept', d.hist.length, 24);
      eq('...the newest is kept', Math.max(...d.hist.map(h => h.id)), 42);
      eq('...the oldest kept is the 19th', Math.min(...d.hist.map(h => h.id)), 19); }
    { const d = fakeDb(); d.hist.push({ id: 1, at: d.now - 30 * 60 * 1000 }); d.n = 1;
      const safe = make({ store: fakeStore(100), q: d.q, log() {} });
      eq('after a server restart, a copy made 30 minutes ago is respected', await safe.snapshot(d.now), false); }
    { const d = fakeDb({ noTable: true }); const said = [];
      const safe = make({ store: fakeStore(100), q: d.q, log: m => said.push(m) });
      eq('without the O002 table: no copy, and no error for the save', await safe.snapshot(d.now), false);
      await safe.snapshot(d.now + 2 * 3600 * 1000);
      eq('...said once in the server log, naming the migration', said.length === 1 && /O002_state_history/.test(said[0]), true);
      eq('...and asked once an hour, not on every save', d.queries.length, 2);
      d.q2 = d.q; }
    { /* O002 is applied by hand while the server runs: the copies start without a restart (review of 17 Dec) */
      let has = false; const d = fakeDb(); const said = [];
      const q = async (sql) => { if (!has && /o2s_state_history/.test(sql)) { const e = new Error('no table'); e.code = 'ER_NO_SUCH_TABLE'; throw e; } return d.q(sql); };
      const safe = make({ store: fakeStore(100), q, log: m => said.push(m) });
      eq('the table missing (mysql2 code ER_NO_SUCH_TABLE): no copy', await safe.snapshot(d.now), false);
      has = true; d.now += 30 * 60 * 1000;
      eq('O002 applied, 30 minutes later: not asked yet', await safe.snapshot(d.now), false);
      d.now += 31 * 60 * 1000;
      eq('an hour later: the first copy, with no restart', await safe.snapshot(d.now), true);
      ok('...and the server log says copies are on, once', said.length === 2 && /copies are on/.test(said[1]));
      d.now += 61 * 60 * 1000; await safe.snapshot(d.now);
      eq('...not said again', said.length, 2); }
    { const safe = make({ store: fakeStore(100), q: null, log() {} });
      eq('local-file mode (no MySQL): no copies, nothing breaks', await safe.snapshot(Date.now()), false); }
    { const d = fakeDb(); const said = []; const q2 = async (sql) => { if (/^INSERT/.test(sql)) throw new Error('disk full'); return d.q(sql); };
      const safe = make({ store: fakeStore(100), q: q2, log: m => said.push(m) });
      eq('a copy that fails does not stop the save', await safe.snapshot(d.now), false);
      ok('...it is logged', /copy before save failed/.test(said[0] || ''));
      d.now += 6 * 60 * 1000; const nq = d.queries.length; await safe.snapshot(d.now);
      ok('...and tried again after 5 minutes, not on every save', d.queries.length > nq); }
  }

  /* 4. the route in server.js */
  { const i = SRV.indexOf("app.post('/api/state', auth, async (req, res) => {"); const r = SRV.slice(i, SRV.indexOf('\n});', i));
    ok('server.js creates the save safety with one guarded line', /let o2sStateSafe = null;\ntry \{ o2sStateSafe = require\('\.\/apps\/o2s\/o2s-statesafe'\)\(\{ store, q: pdq \}\); \} catch \(e\) \{ console\.error/.test(SRV));
    ok('the route checks before it writes and answers 422 with the reason', r.indexOf('o2sStateSafe.check(') > 0 && r.indexOf('o2sStateSafe.check(') < r.indexOf('store.setStateGuarded(') && /res\.status\(422\)\.json\(\{ refused: true, error: bad \}\)/.test(r));
    ok('the copy is taken before the write', r.indexOf('o2sStateSafe.snapshot(') > 0 && r.indexOf('o2sStateSafe.snapshot(') < r.indexOf('store.setStateGuarded('));
    ok('both write paths note the accepted save', (r.match(/o2sStateSafe\.saved\(req\.body\)/g) || []).length === 2);
    ok('a conflict (409) does not note a save', r.indexOf('if (out.conflict) return') < r.indexOf('o2sStateSafe.saved(req.body)')); }

  /* 4b. the route itself, run with a fake store (review of 17 Dec: a refused save writes nothing) */
  if (make) { const a = SRV.indexOf('let o2sStateSafe = null;'), b = SRV.indexOf('\n});', SRV.indexOf("app.post('/api/state'", a)) + 4;
    let handler = null; const writes = [];
    const store = { getState: async () => ({ rev: 7, data: body(100) }), getRev: async () => 7,
      setStateGuarded: async (base, d) => { writes.push(d); return { conflict: false, rev: base + 1 }; }, setState: async d => { writes.push(d); return 8; } };
    const ctx = { require: m => m === './apps/o2s/o2s-statesafe' ? make : require(m), store, pdq: null, console: { error() {} }, Date,
      stripUsers: d => d, auth: null, app: { post: (p, au, h) => { handler = h; } } };
    vm.createContext(ctx); vm.runInContext(SRV.slice(a, b), ctx);
    const call = async (bodyIn, hdr) => { let code = 200, out = null; await handler({ headers: hdr || { 'x-base-rev': '7' }, body: bodyIn }, { status(c) { code = c; return this; }, json(o) { out = o; return this; } }); return { code, out }; };
    let r = await call({});
    ok('the route: an empty object gets 422 with the reason', r.code === 422 && r.out.refused === true && /is not the whole O2S data/.test(r.out.error));
    eq('...and nothing is written', writes.length, 0);
    r = await call(body(10));
    ok('the route: 10 of 100 orders gets 422', r.code === 422 && /remove 90 of the 100 orders/.test(r.out.error));
    eq('...and nothing is written', writes.length, 0);
    r = await call(body(100));
    ok('the route: a normal save is written and gets its rev', r.code === 200 && r.out.rev === 8 && writes.length === 1);
    r = await call(body(60), {});
    ok('the route without X-Base-Rev: checked too, written when fine', r.code === 200 && writes.length === 2);
    r = await call(body(20), {});
    ok('...and refused when it would remove more than half (60 to 20)', r.code === 422 && writes.length === 2); }

  /* 5. the app: the 2 whole-data replaces carry the marker; a refused save says why and keeps the change */
  { const reset = grab('startNewYearClean'), imp = grab('importSnapshotApply');
    ok('the year-end reset marks its save as a whole-data replace', /state\._wholeReplace=\{at:new Date\(\)\.toISOString\(\)[^}]*why:'Year-end reset'\}/.test(reset) && reset.indexOf('_wholeReplace') < reset.indexOf('save();'));
    ok('Import a snapshot marks its save as a whole-data replace', /state\._wholeReplace=\{at:new Date\(\)\.toISOString\(\)[^}]*why:'Import a snapshot'\}/.test(imp) && imp.indexOf('_wholeReplace') < imp.indexOf('save();'));
    const C = o => JSON.parse(JSON.stringify(o)); const shown = [];
    const ctx = { console, JSON, Math, Array, Object, String, Date, Promise, setTimeout: () => 1, clearTimeout() {}, navigator: { onLine: true },
      document: { getElementById: () => null, body: null }, toast() {}, render() {}, authHdr: () => ({}), setSession() {}, renderApp() {},
      authStopFrom: async () => false, stopSession() {}, pushAfterSave() {}, mergeDupNumbers: () => [], logAction() {}, tdAfterSave() {}, tdLastTaken: null,
      SESSION_KEYS: ['currentUser', 'role', 'screen', 'expanded'], ensureState: s => s };
    ctx.fetch = async () => ({ status: 422, ok: false, json: async () => ({ refused: true, error: 'This save would remove 51 of the 100 orders on the server, so it was refused and nothing was written. Tell the COO.' }) });
    vm.createContext(ctx);
    vm.runInContext(['var state, _token="t", _buildStale=false, _rev=10, _savePending=false, _saveTimer=null;', 'let _baseSnapshot=null, _saveRetries=0;',
      grab('dataOnly'), grab('_srvCopy'), grab('_snapBase'), grab('_arrId'), grab('_eq'), grab('merge3'), grab('save'), grab('saveNow'), grab('saveZip'), grab('saveSend'),
      (/\nvar _savesOut=[^\n]*;/.exec(html) || [''])[0], (/\nvar SAVE_RETRY_MS=[^\n]*;/.exec(html) || [''])[0],
      ['saveRetryMs', 'saveStateEl', 'saveStateHide', 'saveStateBusy', 'saveStateDone', 'saveFailed', 'saveTryNow', 'saveUnsaved'].map(grab).join('\n'),
      'function saveStateShow(kind,h){ shown.push(kind+": "+h); }'].join('\n'), Object.assign(ctx, { shown }));
    ctx.state = { orders: [{ id: 'O1' }], batches: [], shipments: [], masters: {} };
    vm.runInContext('save()', ctx); await vm.runInContext('saveNow()', ctx);
    ok('a refused save says Not saved with the server\'s reason, nothing written, tell the COO', shown.some(s => /^bad: <b>Not saved\.<\/b> This save would remove 51 of the 100 orders.*Your change is still on this screen; nothing was written\. Do not refresh or close O2S: tell the COO\./.test(s)));
    eq('...it stops at once: no retry is set (the server would refuse it again)', vm.runInContext('_saveTimer', ctx), null);
    eq('...and the change stays waiting to be saved', vm.runInContext('_savePending', ctx), true);
    eq('...and _rev is not moved', vm.runInContext('_rev', ctx), 10); }

  process.exitCode = report('statesafe1217c') ? 1 : 0;
})();

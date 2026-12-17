/* BUILD 2026-12-17b. A2 of the O2S Pending List (code audit of 16 Dec 2026; Tahir, 17 Dec: "yes" to A2):
   "After a save, the server reads the revision in a second step."

   Before 17b, store.setStateGuarded (MySQL) ran the guarded UPDATE and then a separate
   SELECT rev. If another save committed between the two, the first person was told the OTHER
   save's rev (N+2 instead of N+1). Their tab then believed it held N+2: /api/rev matched, so it
   never pulled the other change, and its next save passed the rev guard and overwrote it.
   store.setState (no X-Base-Rev) had the same gap.

   17b: a guarded UPDATE that matched moved rev from baseRev to exactly baseRev+1, so that is
   returned with no second read. setState is a short loop of guarded saves, so its rev is exact too.

   This test pulls the real MySQL store object out of server.js and runs it against a fake
   database whose next query can be preceded by another person's save. It fails against the
   server.js before 17b. Run: node apps/o2s/tests/srvrev1217b.test.js */
const fs = require('fs'); const path = require('path'); const vm = require('vm');
const { ok, eq, report } = require('./harness.js');
const SRV = fs.readFileSync(path.join(__dirname, '..', '..', '..', 'server.js'), 'utf8');

/* brace match that skips strings, template strings and comments */
function block(src, from) {
  let j = src.indexOf('{', from), depth = 0, inS = null, inC = null, prev = '';
  for (let k = j; k < src.length; k++) {
    const c = src[k], n = src[k + 1];
    if (inC) { if (inC === '//' && c === '\n') inC = null; else if (inC === '/*' && prev === '*' && c === '/') { inC = null; prev = ''; continue; } }
    else if (inS) { if (c === inS && prev !== '\\') inS = null; }
    else if (c === '/' && n === '/') inC = '//';
    else if (c === '/' && n === '*') { inC = '/*'; prev = ''; continue; }
    else if (c === '"' || c === "'" || c === '`') inS = c;
    else if (c === '{') depth++;
    else if (c === '}') { depth--; if (depth === 0) return src.slice(j, k + 1); }
    prev = c;
  }
  throw new Error('unbalanced');
}
const MYSQL_START = SRV.indexOf("  store = {\n    async init() {\n      // LONGTEXT");
ok('the MySQL store is found in server.js', MYSQL_START > 0);
const storeSrc = block(SRV, MYSQL_START);
const guarded = block(storeSrc, storeSrc.indexOf('async setStateGuarded('));
ok('A2: a guarded save that matched returns its rev without a second read', !/SELECT rev FROM app_state/.test(guarded) && /baseRev\s*\+\s*1/.test(guarded));

/* a fake app_state row; `between` runs once before the next query (another person's save committing) */
function db() {
  const d = { rev: 10, data: JSON.stringify({ orders: [{ id: 'O1', who: 'start' }] }), between: null, queries: [] };
  d.q = async (sql, params) => {
    if (d.between) { const f = d.between; d.between = null; f(); }
    d.queries.push(sql);
    if (/^SELECT rev, data FROM app_state/.test(sql)) return [[{ rev: d.rev, data: d.data }]];
    if (/^SELECT rev FROM app_state/.test(sql)) return [[{ rev: d.rev }]];
    if (/^UPDATE app_state SET rev=rev\+1, data=\? WHERE id=1 AND rev=\?/.test(sql)) {
      if (d.rev !== params[1]) return [{ affectedRows: 0 }];
      d.rev++; d.data = params[0]; return [{ affectedRows: 1 }];
    }
    if (/^UPDATE app_state SET rev=rev\+1, data=\? WHERE id=1$/.test(sql)) { d.rev++; d.data = params[0]; return [{ affectedRows: 1 }]; }
    throw new Error('unexpected sql: ' + sql);
  };
  d.otherSaves = () => { d.rev++; d.data = JSON.stringify({ orders: [{ id: 'O1', who: 'Saad' }] }); };
  const ctx = { JSON, console, q: d.q, Number, Math };
  vm.createContext(ctx);
  d.store = vm.runInContext('(function(){ var store; store = ' + storeSrc + '; return store; })()', ctx);
  return d;
}
const mine = { orders: [{ id: 'O1', who: 'Zain' }] };

(async () => {
  /* 1. THE A2 CASE: Zain's guarded save commits as rev 11; Saad's save commits right after it,
        before any further read. Zain must be told 11, not 12. */
  { const d = db(); const realQ = d.q; let n = 0;
    /* after Zain's UPDATE, the next query (if any) is preceded by Saad's save */
    const wrap = async (sql, params) => { const r = await realQ(sql, params); if (/^UPDATE/.test(sql) && !n++) d.between = d.otherSaves; return r; };
    const ctx2 = { JSON, console, q: wrap, Number, Math }; vm.createContext(ctx2);
    const st = vm.runInContext('(function(){ var store; store = ' + storeSrc + '; return store; })()', ctx2);
    const out = await st.setStateGuarded(10, mine);
    eq('A2: Zain is told the rev of his own save', out.rev, 11);
    eq('...it is not a conflict', out.conflict, false);
    d.between = null; if (d.rev === 11) d.otherSaves();   /* Saad's save lands now if it did not already */
    eq('Saad\'s save is rev 12', d.rev, 12);
    /* Zain's tab now holds 11; the server is at 12, so /api/rev differs and his tab pulls Saad's change,
       and his next save at base 11 is refused (409) instead of overwriting Saad's. */
    const next = await st.setStateGuarded(out.rev, { orders: [{ id: 'O1', who: 'Zain again' }] });
    eq('A2: Zain\'s next save at his true rev is refused (409), so Saad\'s change is not overwritten', next.conflict, true);
    eq('...and the 409 carries Saad\'s copy', ((next.data || {}).orders || [{}])[0].who, 'Saad');
    eq('...and Saad\'s change is still on the server', JSON.parse(d.data).orders[0].who, 'Saad'); }

  /* 2. A plain guarded save */
  { const d = db(); const out = await d.store.setStateGuarded(10, mine);
    eq('a guarded save returns base + 1', out.rev, 11);
    eq('...and stores the body', JSON.parse(d.data).orders[0].who, 'Zain');
    ok('...with one query', d.queries.length === 1); }

  /* 3. A guarded save at an old rev */
  { const d = db(); d.otherSaves();
    const out = await d.store.setStateGuarded(10, mine);
    eq('a save at an old rev is a conflict', out.conflict, true);
    eq('...with the server rev', out.rev, 11);
    eq('...and the server copy', out.data.orders[0].who, 'Saad');
    eq('...and nothing is written', JSON.parse(d.data).orders[0].who, 'Saad'); }

  /* 4. setState (no X-Base-Rev): another save lands between its read and its write: it still writes,
        and returns the rev of its own write */
  { const d = db(); let n = 0;
    const realQ = d.q;
    const wrap = async (sql, params) => { if (/^SELECT rev FROM/.test(sql) && !n++) { const r = await realQ(sql, params); d.otherSaves(); return r; } return realQ(sql, params); };
    const ctx = { JSON, console, q: wrap, Number, Math }; vm.createContext(ctx);
    const st = vm.runInContext('(function(){ var store; store = ' + storeSrc + '; return store; })()', ctx);
    const rev = await st.setState(mine);
    eq('setState: its body is written', JSON.parse(d.data).orders[0].who, 'Zain');
    eq('setState: it returns the rev of its own write', rev, d.rev);
    eq('...which is 12 (after Saad\'s 11)', rev, 12); }

  /* 5. setState: another save lands right after its write, before any further read */
  { const d = db(); let n = 0; const realQ = d.q;
    const wrap = async (sql, params) => { const r = await realQ(sql, params); if (/^UPDATE/.test(sql) && !n++) d.between = d.otherSaves; return r; };
    const ctx = { JSON, console, q: wrap, Number, Math }; vm.createContext(ctx);
    const st = vm.runInContext('(function(){ var store; store = ' + storeSrc + '; return store; })()', ctx);
    const rev = await st.setState(mine);
    eq('A2: setState is told the rev of its own write, not the next save\'s', rev, 11); }

  /* 6. The local-file store was already exact (1 read and 1 write, no await between) */
  ok('the local-file store still writes rev+1 and returns it', /async setStateGuarded\(baseRev, d\) \{ const c = rd\(SF/.test(SRV) && /return \{ conflict: false, rev \}/.test(SRV));
  ok('the route still answers {rev} from the store', /return res\.json\(\{ rev: out\.rev \}\);/.test(SRV));

  process.exitCode = report('srvrev1217b') ? 1 : 0;
})();

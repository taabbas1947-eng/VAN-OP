/* PLATFORM · everyone chooses a new password once, and an administrator-set password is only a way in (5 Dec 2026)
 *
 * RUNS ONLY AGAINST A THROWAWAY COPY OF THE DATABASE. It resets every password to a test value and
 * changes several. Never point it at van_platform on XAMPP or at production.
 *
 *   PLATFORM_TEST_DB=throwaway \
 *   DATABASE_URL=mysql://user:pass@127.0.0.1:3306/<copy> node tests/password-force.test.js
 *
 * The copy must have platform migrations P001, P003 and P004 applied. The test boots its own server
 * from this folder on port 3959 (several times, with different settings) and stops it at the end.
 * The leaked-passwords list is switched off (PW_BREACH_CHECK=off), so the test needs no network.
 */
const { spawn } = require('child_process');
const path = require('path');
const crypto = require('crypto');
const assert = require('assert');

const URL_ = process.env.DATABASE_URL || '';
if (process.env.PLATFORM_TEST_DB !== 'throwaway') { console.error('Refusing: set PLATFORM_TEST_DB=throwaway to confirm this is a throwaway copy.'); process.exit(2); }
if (/jodilkah|vanop_db|\/van_platform$/.test(URL_)) { console.error('Refusing: DATABASE_URL looks like a real database (' + URL_.replace(/:[^:@]*@/, ':***@') + ').'); process.exit(2); }

const ROOT = path.join(__dirname, '..');
const PORT = 3959, BASE = 'http://127.0.0.1:' + PORT, PW = 'old-style-1';
const mysql = require(path.join(ROOT, 'node_modules', 'mysql2', 'promise'));
let db, srv, out = '', passed = 0;
const results = [];

async function call(method, p, token, body) {
  const r = await fetch(BASE + p, { method, headers: Object.assign({ 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}), body: body ? JSON.stringify(body) : undefined });
  let j = null; try { j = await r.json(); } catch (e) {}
  return { status: r.status, body: j || {} };
}
const login = (u, pw) => call('POST', '/api/login', null, { username: u, password: pw || PW });
const renew = (u, cur, nw) => call('POST', '/api/password/renew', null, { username: u, current: cur, password: nw });
async function test(name, fn) {
  try { await fn(); passed++; results.push('PASS  ' + name); }
  catch (e) { results.push('FAIL  ' + name + '\n        ' + (e && e.message)); }
}
const q = async (sql, a) => (await db.query(sql, a || []))[0];
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function boot(extra) {
  if (srv) { srv.kill(); await sleep(700); }
  srv = spawn('node', ['server.js'], { cwd: ROOT, env: Object.assign({}, process.env, { PORT: String(PORT), SESSION_SECRET: 'force-test', MAIL_TRANSPORT: '', MAIL_DEV_LOG: '', EMAIL_GATE: 'off', PW_BREACH_CHECK: 'off', PW_CHANGE: '', PW_CHANGE_FROM: '2099-12-31' }, extra || {}), stdio: ['ignore', 'pipe', 'pipe'] });
  srv.stdout.on('data', d => out += d); srv.stderr.on('data', d => out += d);
  for (let i = 0; i < 80; i++) { await sleep(250); try { if ((await fetch(BASE + '/api/health')).ok) { await sleep(400); return; } } catch (e) {} }
  throw new Error('server did not start:\n' + out.slice(-800));
}
const stateOf = async u => (await q('SELECT s.chosen_at, s.set_by_admin_at FROM auth_users a LEFT JOIN platform_password_state s ON s.account_id=a.id WHERE a.username=?', [u]))[0];

(async () => {
  const m = URL_.match(/^mysql:\/\/([^:]+):([^@]*)@([^:/]+)(?::(\d+))?\/(.+)$/);
  db = await mysql.createConnection({ host: m[3], port: Number(m[4] || 3306), user: m[1], password: m[2], database: m[5] });
  const accounts = (await q('SELECT username FROM auth_users ORDER BY username')).map(r => r.username);
  for (const u of accounts) { const s = crypto.randomBytes(16).toString('hex'); await q('UPDATE auth_users SET pass_hash=?, active=1 WHERE username=?', [s + ':' + crypto.scryptSync(PW, s, 64).toString('hex'), u]); }
  await q('DELETE FROM platform_password_state');
  await q("DELETE FROM auth_users WHERE username IN ('force.new')");
  const logFrom = Number((await q('SELECT COALESCE(MAX(log_id),0) m FROM platform_access_log'))[0].m);
  const rolesBefore = JSON.stringify(await q('SELECT username, module, role FROM user_module_roles ORDER BY username, module'));
  const revBefore = (await q('SELECT rev FROM app_state WHERE id=1'))[0].rev;
  const spare = accounts.filter(u => u !== 'tahir');
  const [A, B, C, D, E] = spare;      // 5 ordinary logins of the copy
  const tok = {};

  // ---- before the day ----
  await boot();
  await test('before the day: everyone signs in as before, the apps answer, and each person is told they still have to choose', async () => {
    for (const u of accounts) { const l = await login(u); assert.strictEqual(l.status, 200, u + ' got ' + l.status); tok[u] = l.body.token; }
    const me = await call('GET', '/api/me', tok[A]);
    assert.deepStrictEqual(me.body.passwordState, { from: '2099-12-31', started: false, needed: true, forced: false, why: 'rule', chosenAt: null });
    assert.strictEqual((await call('GET', '/api/state', tok[A])).status, 200);
    assert.strictEqual((await renew(A, PW, 'river stone 42')).status, 409, 'the sign-in card\'s change works only for a login that is being made to choose');
  });
  await test('before the day: a person who changes their own password on Your page has chosen, and is recorded', async () => {
    assert.strictEqual((await call('POST', '/api/me/password', tok[A], { current: PW, password: 'Welcome@123' })).status, 400, 'a weak one is refused and counts for nothing');
    assert.strictEqual((await stateOf(A)).chosen_at, null);
    assert.strictEqual((await call('POST', '/api/me/password', tok[A], { current: PW, password: 'early bird 77' })).status, 200);
    assert.ok((await stateOf(A)).chosen_at);
    const after = (await call('GET', '/api/me', tok[A])).body.passwordState;
    assert.strictEqual(after.needed, false);
    assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(String(after.chosenAt)), 'Your page is told the day the password was chosen, got ' + after.chosenAt);
  });

  // ---- the day has come ----
  await boot({ PW_CHANGE_FROM: '2000-01-01' });
  await test('from the day: a login that has not chosen is refused at sign-in with the reason and no token; one that has chosen signs in', async () => {
    const l = await login(B);
    assert.strictEqual(l.status, 403); assert.strictEqual(l.body.code, 'PASSWORD_CHANGE_NEEDED'); assert.ok(!l.body.token);
    assert.ok(/choose a new password/i.test(l.body.error) && /front page/.test(l.body.error), 'the sentence O2S\'s own sign-in page will show: ' + l.body.error);
    assert.strictEqual((await login(B, 'wrong-pass-9')).status, 401, 'a wrong password is still just wrong');
    const a = await login(A, 'early bird 77'); assert.strictEqual(a.status, 200); tok[A] = a.body.token;
    assert.strictEqual((await call('GET', '/api/state', tok[A])).status, 200);
  });
  await test('from the day: everyone who has not chosen is signed out once: an earlier sign-in no longer opens the apps', async () => {
    const st = await call('GET', '/api/state', tok[B]);
    assert.strictEqual(st.status, 401); assert.strictEqual(st.body.code, 'PASSWORD_CHANGE_NEEDED');
    assert.strictEqual((await call('GET', '/api/rev', tok[B])).status, 401);
    assert.strictEqual((await call('GET', '/api/platform/users', tok.tahir)).status, 401, 'a System Administrator who has not chosen is stopped too');
    const me = await call('GET', '/api/me', tok[B]);
    assert.strictEqual(me.status, 200, 'the person\'s own page still answers, so the launcher can say why');
    assert.deepStrictEqual([me.body.passwordState.needed, me.body.passwordState.forced, me.body.passwordState.why], [true, true, 'rule']);
  });
  await test('the sign-in card\'s change: wrong current, the same password, a weak one are refused; a good one signs the person in', async () => {
    assert.strictEqual((await renew(B, 'wrong-pass-9', 'river stone 42')).status, 401);
    assert.strictEqual((await renew('nobody.here', PW, 'river stone 42')).status, 401, 'an unknown login answers as a wrong password does');
    assert.strictEqual((await renew(B, PW, PW)).status, 400, 'the same password again');
    for (const bad of ['abc12', 'abcdefgh', 'Password1', 'van@2026', B.replace(/[^a-z]/g, '') + '#2026']) { const x = await renew(B, PW, bad); assert.strictEqual(x.status, 400, bad + ' got ' + x.status); assert.ok(!x.body.error.includes(bad)); }
    assert.strictEqual((await stateOf(B)).chosen_at || null, null, 'nothing is recorded by a refused try');
    const r = await renew(B, PW, 'river stone 42');
    assert.strictEqual(r.status, 200); assert.ok(r.body.token); assert.strictEqual(r.body.user.username, B);
    tok[B] = r.body.token;
    assert.strictEqual((await call('GET', '/api/state', tok[B])).status, 200, 'the apps open at once');
    assert.strictEqual((await login(B)).status, 401, 'the old password stops');
    assert.strictEqual((await login(B, 'river stone 42')).status, 200);
    assert.strictEqual((await renew(B, 'river stone 42', 'another one 55')).status, 409, 'and it is asked once only');
    const rows = await q('SELECT action, actor, via, before_val, after_val FROM platform_access_log WHERE subject=? AND log_id > ? ORDER BY log_id', [B, logFrom]);
    assert.ok(rows.some(x => x.action === 'account.password_renew' && x.actor === B && x.via === 'sign-in'));
    assert.ok(!JSON.stringify(rows).includes('river stone'), 'the password is never in the log');
  });
  await test('wrong passwords on the sign-in card are counted with sign-in\'s own count: 10, then a wait', async () => {
    for (let i = 0; i < 10; i++) await renew(C, 'wrong-pass-' + i, 'river stone 42');
    assert.strictEqual((await renew(C, PW, 'river stone 42')).status, 429);
    assert.strictEqual((await login(C)).status, 429, 'the same count as sign-in');
  });
  await test('a switched-off login is told it is switched off, not asked for a new password', async () => {
    await q('UPDATE auth_users SET active=0 WHERE username=?', [D]);
    await boot({ PW_CHANGE_FROM: '2000-01-01' });
    assert.strictEqual((await login(D)).status, 403); assert.ok(/switched off/.test((await login(D)).body.error));
    assert.strictEqual((await renew(D, PW, 'river stone 42')).status, 403);
    await q('UPDATE auth_users SET active=1 WHERE username=?', [D]);
    await boot({ PW_CHANGE_FROM: '2000-01-01' });
  });

  // ---- a password set by a System Administrator is only a way in ----
  let T;
  await test('the System Administrator chooses their own first, then People and access shows who still has to', async () => {
    const r = await renew('tahir', PW, 'admin chooses 31'); assert.strictEqual(r.status, 200); T = r.body.token;
    const pu = await call('GET', '/api/platform/users', T);
    assert.strictEqual(pu.status, 200);
    assert.deepStrictEqual(pu.body.passwordChange, { from: '2000-01-01', started: true });
    const due = u => pu.body.users.find(x => x.username === u).passwordDue;
    assert.strictEqual(due('tahir'), null); assert.strictEqual(due(A), null); assert.strictEqual(due(B), null); assert.strictEqual(due(E), 'rule');
    assert.strictEqual((await call('GET', '/api/platform/users', tok[A])).status, 403, 'only a System Administrator sees it');
  });
  await test('"Set new password" stays: the password an administrator sets lets the person in only to choose their own', async () => {
    assert.strictEqual((await call('POST', '/api/platform/people/' + A + '/password', T, { password: 'Password1' })).status, 400);
    assert.ok((await stateOf(A)).chosen_at, 'a refused password changes nothing');
    assert.strictEqual((await call('POST', '/api/platform/people/' + A + '/password', T, { password: 'given by admin 5' })).status, 200);
    const s = await stateOf(A); assert.ok(s.set_by_admin_at); assert.strictEqual(s.chosen_at, null);
    assert.strictEqual((await call('GET', '/api/state', tok[A])).status, 401, 'the person\'s earlier sign-in stops at once');
    const l = await login(A, 'given by admin 5'); assert.strictEqual(l.status, 403); assert.strictEqual(l.body.code, 'PASSWORD_CHANGE_NEEDED');
    assert.strictEqual((await call('GET', '/api/me', tok[A])).body.passwordState.why, 'admin');
    const r = await renew(A, 'given by admin 5', 'my own words 88'); assert.strictEqual(r.status, 200);
    assert.strictEqual((await login(A, 'my own words 88')).status, 200);
    const s2 = await stateOf(A); assert.ok(s2.chosen_at); assert.strictEqual(s2.set_by_admin_at, null);
  });
  await test('a new login: its first password lets the person in only to choose their own', async () => {
    assert.strictEqual((await call('POST', '/api/platform/users', T, { username: 'force.new', name: 'Force New', password: 'first light 7' })).status, 200);
    assert.ok((await stateOf('force.new')).set_by_admin_at);
    assert.strictEqual((await login('force.new', 'first light 7')).body.code, 'PASSWORD_CHANGE_NEEDED');
    assert.strictEqual((await renew('force.new', 'first light 7', 'second light 8')).status, 200);
    assert.strictEqual((await login('force.new', 'second light 8')).status, 200);
  });

  // ---- an administrator-set password is asked for at once, even before the day ----
  await boot({ PW_CHANGE_FROM: '2099-12-31' });
  await test('before the day, a login whose password an administrator set is still made to choose; the others are not', async () => {
    const t2 = (await login('tahir', 'admin chooses 31')).body.token;
    assert.strictEqual((await call('POST', '/api/platform/people/' + B + '/password', t2, { password: 'given by admin 6' })).status, 200);
    assert.strictEqual((await login(B, 'given by admin 6')).body.code, 'PASSWORD_CHANGE_NEEDED');
    assert.strictEqual((await login(E)).status, 200, 'a login that has simply not chosen yet is not stopped before the day');
    assert.strictEqual((await renew(B, 'given by admin 6', 'chosen again 19')).status, 200);
  });

  // ---- nothing is forced when it is switched off or the table is not there ----
  await boot({ PW_CHANGE_FROM: '2000-01-01', PW_CHANGE: 'off' });
  await test('PW_CHANGE=off: nobody is made to choose, and the apps answer', async () => {
    const l = await login(E); assert.strictEqual(l.status, 200);
    assert.strictEqual((await call('GET', '/api/state', l.body.token)).status, 200);
    assert.strictEqual((await call('GET', '/api/me', l.body.token)).body.passwordState, null);
  });
  await test('without migration P004 nothing is forced: sign-in and the apps work as before, and a password can still be changed', async () => {
    await q('RENAME TABLE platform_password_state TO platform_password_state_away');
    try {
      await boot({ PW_CHANGE_FROM: '2000-01-01' });
      const l = await login(E); assert.strictEqual(l.status, 200);
      assert.strictEqual((await call('GET', '/api/state', l.body.token)).status, 200);
      assert.strictEqual((await call('GET', '/api/me', l.body.token)).body.passwordState, null);
      assert.strictEqual((await renew(E, PW, 'river stone 42')).status, 409);
      assert.strictEqual((await call('POST', '/api/me/password', l.body.token, { current: PW, password: 'no table yet 3' })).status, 200);
      assert.strictEqual((await login(E, 'no table yet 3')).status, 200);
      const t3 = (await login('tahir', 'admin chooses 31')).body.token;
      assert.strictEqual((await call('GET', '/api/platform/users', t3)).body.passwordChange, null);
    } finally { await q('RENAME TABLE platform_password_state_away TO platform_password_state'); }
  });

  await test('nothing else moved: every role grant is as it was, and O2S\'s data was not written', async () => {
    assert.strictEqual(JSON.stringify(await q("SELECT username, module, role FROM user_module_roles WHERE username <> 'force.new' ORDER BY username, module")), rolesBefore);
    assert.strictEqual((await q('SELECT rev FROM app_state WHERE id=1'))[0].rev, revBefore);
  });

  srv.kill(); await db.end();
  console.log(results.join('\n'));
  console.log('\n' + passed + ' of ' + results.length + ' passed');
  process.exit(passed === results.length ? 0 : 1);
})().catch(e => { console.error(e); try { srv && srv.kill(); } catch (x) {} process.exit(1); });

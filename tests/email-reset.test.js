/* PLATFORM · company email on every login, and password reset by email (5 Dec 2026)
 *
 * RUNS ONLY AGAINST A THROWAWAY COPY OF THE DATABASE. It resets every password to a test value,
 * adds and removes emails and switches a person off and on. Never point it at van_platform on XAMPP
 * or at production.
 *
 *   PLATFORM_TEST_DB=throwaway \
 *   DATABASE_URL=mysql://user:pass@127.0.0.1:3306/<copy> node tests/email-reset.test.js
 *
 * The copy must have platform migrations P001 and P003 applied. The test boots its own server from
 * this folder on port 3957 (several times, with different settings) and stops it at the end. No email
 * is sent: MAIL_DEV_LOG=1 makes the server print each link, and the test reads it from there.
 */
const { spawn } = require('child_process');
const path = require('path');
const crypto = require('crypto');
const assert = require('assert');

const URL_ = process.env.DATABASE_URL || '';
if (process.env.PLATFORM_TEST_DB !== 'throwaway') { console.error('Refusing: set PLATFORM_TEST_DB=throwaway to confirm this is a throwaway copy.'); process.exit(2); }
if (/jodilkah|vanop_db|\/van_platform$/.test(URL_)) { console.error('Refusing: DATABASE_URL looks like a real database (' + URL_.replace(/:[^:@]*@/, ':***@') + ').'); process.exit(2); }

const ROOT = path.join(__dirname, '..');
const PORT = 3957, BASE = 'http://127.0.0.1:' + PORT, PW = 'test1234';
const mysql = require(path.join(ROOT, 'node_modules', 'mysql2', 'promise'));
let db, srv, out = '', passed = 0;
const results = [];

async function call(method, p, token, body) {
  const r = await fetch(BASE + p, { method, headers: Object.assign({ 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}), body: body ? JSON.stringify(body) : undefined });
  let j = null; try { j = await r.json(); } catch (e) {}
  return { status: r.status, body: j };
}
async function login(u, pw) { const r = await call('POST', '/api/login', null, { username: u, password: pw || PW }); return { status: r.status, token: r.body && r.body.token }; }
async function test(name, fn) {
  try { await fn(); passed++; results.push('PASS  ' + name); }
  catch (e) { results.push('FAIL  ' + name + '\n        ' + (e && e.message)); }
}
const q = async (sql, a) => (await db.query(sql, a || []))[0];
let logFrom = 0;   // only this run's log rows: the throwaway copy may hold rows from an earlier run
const logRows = async (subject) => q('SELECT action, actor, before_val, after_val, via FROM platform_access_log WHERE subject=? AND log_id > ? ORDER BY log_id', [subject, logFrom]);
const sleep = ms => new Promise(r => setTimeout(r, ms));
// The newest link the server printed for this mailbox and kind ('confirm' or 'reset'); null when none since `from`.
function lastLink(to, kind, from) {
  const re = new RegExp('\\[MAIL_DEV_LOG\\] to=' + to.replace(/[.+]/g, '\\$&') + ' .*link=(\\S+[?]' + kind + '=(\\S+))', 'g');
  let m, last = null; const text = out.slice(from || 0);
  while ((m = re.exec(text))) last = { link: m[1], token: m[2] };
  return last;
}
async function boot(extra) {
  if (srv) { srv.kill(); await sleep(700); }
  srv = spawn('node', ['server.js'], { cwd: ROOT, env: Object.assign({}, process.env, { PORT: String(PORT), SESSION_SECRET: 'email-test', MAIL_TRANSPORT: '', PUBLIC_URL: 'http://launcher.test', EMAIL_GATE: '', EMAIL_LAST_DATE: '2099-12-31', MAIL_DEV_LOG: '1', PW_BREACH_CHECK: 'off', PW_CHANGE: 'off' }, extra || {}), stdio: ['ignore', 'pipe', 'pipe'] });
  srv.stdout.on('data', d => out += d); srv.stderr.on('data', d => out += d);
  for (let i = 0; i < 80; i++) { await sleep(250); try { if ((await fetch(BASE + '/api/health')).ok) return; } catch (e) {} }
  throw new Error('server did not start:\n' + out.slice(-800));
}

(async () => {
  const m = URL_.match(/^mysql:\/\/([^:]+):([^@]*)@([^:/]+)(?::(\d+))?\/(.+)$/);
  db = await mysql.createConnection({ host: m[3], port: Number(m[4] || 3306), user: m[1], password: m[2], database: m[5] });
  const accounts = (await q('SELECT username FROM auth_users ORDER BY username')).map(r => r.username);
  for (const u of accounts) { const s = crypto.randomBytes(16).toString('hex'); await q('UPDATE auth_users SET pass_hash=?, active=1 WHERE username=?', [s + ':' + crypto.scryptSync(PW, s, 64).toString('hex'), u]); }
  await q('DELETE FROM platform_email_token'); await q('DELETE FROM platform_login_email');
  logFrom = Number((await q('SELECT COALESCE(MAX(log_id),0) m FROM platform_access_log'))[0].m);
  const rolesBefore = JSON.stringify(await q('SELECT username, module, role FROM user_module_roles ORDER BY username, module'));
  const revBefore = (await q('SELECT rev FROM app_state WHERE id=1'))[0].rev;

  await boot();
  const tok = {};
  await test('every account signs in, and nobody is asked or locked before they add an email', async () => {
    for (const u of accounts) { const l = await login(u); assert.strictEqual(l.status, 200, u + ' got ' + l.status); tok[u] = l.token; }
    const me = await call('GET', '/api/me', tok.zain);
    assert.strictEqual(me.status, 200);
    assert.deepStrictEqual({ ready: me.body.account.ready, email: me.body.account.email, locked: me.body.account.locked, lastDate: me.body.account.lastDate, gate: me.body.account.gate },
      { ready: true, email: null, locked: false, lastDate: '2099-12-31', gate: 'launcher' });
    assert.deepStrictEqual(me.body.account.domains, ['van.com.pk', 'vgreen.com.pk']);
  });
  const T = tok.tahir;

  await test('adding an email: sign-in needed, a company mailbox only, and the current password must be right', async () => {
    assert.strictEqual((await call('POST', '/api/me/email', null, { email: 'zain@van.com.pk', current: PW })).status, 401, 'no sign-in');
    assert.strictEqual((await call('POST', '/api/me/email', tok.zain, { email: 'zain@gmail.com', current: PW })).status, 400, 'gmail refused');
    assert.strictEqual((await call('POST', '/api/me/email', tok.zain, { email: 'zain@evil-van.com.pk', current: PW })).status, 400, 'look-alike domain refused');
    assert.strictEqual((await call('POST', '/api/me/email', tok.zain, { email: 'not an email', current: PW })).status, 400);
    assert.strictEqual((await call('POST', '/api/me/email', tok.zain, { email: 'zain+second@van.com.pk', current: PW })).status, 400, 'a +tag form of a mailbox is refused: 1 mailbox, 1 address');
    assert.strictEqual((await call('POST', '/api/me/email', tok.zain, { email: 'zain@van.com.pk', current: 'wrong-pass' })).status, 401, 'wrong password');
    assert.strictEqual((await q('SELECT COUNT(*) n FROM platform_login_email'))[0].n, 0, 'nothing stored by a refused try');
  });

  let zainLink;
  await test('a good request stores the address as waiting, sends 1 link, and confirms nothing yet', async () => {
    const at = out.length;
    const r = await call('POST', '/api/me/email', tok.zain, { email: ' Zain@VAN.com.pk ', current: PW });
    assert.strictEqual(r.status, 200); assert.strictEqual(r.body.sentTo, 'zain@van.com.pk');
    await sleep(150);
    zainLink = lastLink('zain@van.com.pk', 'confirm', at);
    assert.ok(zainLink, 'a link was written for the mailbox');
    assert.ok(zainLink.link.startsWith('http://launcher.test/?confirm='), 'the link opens the launcher at PUBLIC_URL, never the caller\'s host: ' + zainLink.link);
    const me = await call('GET', '/api/me', tok.zain);
    assert.strictEqual(me.body.account.email, null); assert.strictEqual(me.body.account.pendingEmail, 'zain@van.com.pk');
    const t = await q('SELECT token_hash, purpose, used_at, TIMESTAMPDIFF(MINUTE, UTC_TIMESTAMP(), expires_at) mins FROM platform_email_token');
    assert.strictEqual(t.length, 1); assert.strictEqual(t[0].purpose, 'confirm'); assert.ok(t[0].mins > 1430 && t[0].mins <= 1440, '24 hours: ' + t[0].mins);
    assert.notStrictEqual(t[0].token_hash, zainLink.token, 'the token itself is not stored');
    assert.strictEqual(t[0].token_hash, crypto.createHash('sha256').update(zainLink.token).digest('hex'), 'only its SHA-256');
  });

  await test('a new request makes the older link stop working', async () => {
    const at = out.length;
    assert.strictEqual((await call('POST', '/api/me/email', tok.zain, { email: 'zain@van.com.pk', current: PW })).status, 200);
    await sleep(150);
    const newer = lastLink('zain@van.com.pk', 'confirm', at);
    assert.strictEqual((await call('POST', '/api/email/confirm', null, { token: zainLink.token })).status, 410, 'the older link');
    zainLink = newer;
  });

  await test('confirm: a made-up token is refused; the real link confirms once; the log has both steps', async () => {
    assert.strictEqual((await call('POST', '/api/email/confirm', null, { token: 'x'.repeat(43) })).status, 410);
    assert.strictEqual((await call('POST', '/api/email/confirm', null, {})).status, 410);
    // Opening the link only asks: the check names the mailbox and the login, confirms nothing and does not use the link up.
    assert.strictEqual((await call('POST', '/api/email/confirm/check', null, { token: 'x'.repeat(43) })).status, 410);
    const ck = await call('POST', '/api/email/confirm/check', null, { token: zainLink.token });
    assert.strictEqual(ck.status, 200); assert.strictEqual(ck.body.username, 'zain'); assert.strictEqual(ck.body.email, 'zain@van.com.pk');
    assert.strictEqual((await call('GET', '/api/me', tok.zain)).body.account.email, null, 'the check alone confirms nothing');
    const r = await call('POST', '/api/email/confirm', null, { token: zainLink.token });
    assert.strictEqual(r.status, 200); assert.deepStrictEqual(r.body, { ok: true, username: 'zain', email: 'zain@van.com.pk' });
    assert.strictEqual((await call('POST', '/api/email/confirm', null, { token: zainLink.token })).status, 410, 'a link works once');
    const me = await call('GET', '/api/me', tok.zain);
    assert.strictEqual(me.body.account.email, 'zain@van.com.pk'); assert.strictEqual(me.body.account.pendingEmail, null); assert.ok(me.body.account.confirmedAt);
    assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(String(me.body.account.confirmedDay)), 'Your page is told the day the email was confirmed, got ' + me.body.account.confirmedDay);
    const acts = (await logRows('zain')).filter(x => /^email\./.test(x.action));
    assert.deepStrictEqual(acts.map(x => x.action), ['email.add', 'email.add', 'email.confirm']);
    assert.strictEqual(acts[2].actor, 'zain'); assert.strictEqual(acts[2].via, 'email-link');
    assert.ok(!JSON.stringify(acts).includes(zainLink.token), 'no token in the log');
  });

  await test('no shared mailbox: a second login cannot take a confirmed address', async () => {
    const r = await call('POST', '/api/me/email', tok.saad, { email: 'zain@van.com.pk', current: PW });
    assert.strictEqual(r.status, 409); assert.ok(/another login/.test(r.body.error));
  });

  await test('no shared mailbox: 2 logins waiting on the same address, only the first to confirm gets it', async () => {
    let at = out.length;
    assert.strictEqual((await call('POST', '/api/me/email', tok.saad, { email: 'stores@vgreen.com.pk', current: PW })).status, 200);
    await sleep(150); const a = lastLink('stores@vgreen.com.pk', 'confirm', at);
    at = out.length;
    assert.strictEqual((await call('POST', '/api/me/email', tok.imran, { email: 'stores@vgreen.com.pk', current: PW })).status, 200);
    await sleep(150); const b = lastLink('stores@vgreen.com.pk', 'confirm', at);
    assert.strictEqual((await call('POST', '/api/email/confirm', null, { token: a.token })).status, 200);
    assert.strictEqual((await call('POST', '/api/email/confirm', null, { token: b.token })).status, 409);
    assert.strictEqual((await q("SELECT COUNT(*) n FROM platform_login_email WHERE email='stores@vgreen.com.pk'"))[0].n, 1);
  });

  await test('the confirm button pressed 6 times at the same moment: 1 press confirms, the email stays set', async () => {
    const who = accounts.find(u => !['zain', 'saad', 'imran', 'yawar', 'fahim', 'tahir'].includes(u));
    const at = out.length, addr = 'race.check@van.com.pk';
    assert.strictEqual((await call('POST', '/api/me/email', tok[who], { email: addr, current: PW })).status, 200);
    await sleep(150); const l = lastLink(addr, 'confirm', at);
    const all = await Promise.all([1, 2, 3, 4, 5, 6].map(() => call('POST', '/api/email/confirm', null, { token: l.token })));
    assert.deepStrictEqual(all.map(x => x.status).sort(), [200, 410, 410, 410, 410, 410]);
    const row = (await q('SELECT e.email, e.pending_email FROM platform_login_email e JOIN auth_users a ON a.id=e.account_id WHERE a.username=?', [who]))[0];
    assert.strictEqual(row.email, addr, 'the confirmed address is still there'); assert.strictEqual(row.pending_email, null);
  });

  await test('a link that has run out is refused', async () => {
    const at = out.length;
    assert.strictEqual((await call('POST', '/api/me/email', tok.yawar, { email: 'yawar@van.com.pk', current: PW })).status, 200);
    await sleep(150); const l = lastLink('yawar@van.com.pk', 'confirm', at);
    await q("UPDATE platform_email_token t JOIN auth_users a ON a.id=t.account_id SET t.expires_at = UTC_TIMESTAMP() - INTERVAL 1 MINUTE WHERE a.username='yawar'");
    assert.strictEqual((await call('POST', '/api/email/confirm', null, { token: l.token })).status, 410);
    assert.strictEqual((await call('GET', '/api/me', tok.yawar)).body.account.email, null);
  });

  await test('forgot password: the same answer for a real login, a login with no email and a made-up one; only the real one gets a link', async () => {
    const at = out.length;
    const a = await call('POST', '/api/password/forgot', null, { login: 'zain' });
    const b = await call('POST', '/api/password/forgot', null, { login: 'fahim' });          // no confirmed email
    const c = await call('POST', '/api/password/forgot', null, { login: 'nobody.here' });
    assert.deepStrictEqual([a.status, b.status, c.status], [200, 200, 200]);
    assert.strictEqual(a.body.message, b.body.message); assert.strictEqual(a.body.message, c.body.message);
    await sleep(400);
    const sent = out.slice(at).match(/\[MAIL_DEV_LOG\][^\n]*reset=/g) || [];
    assert.strictEqual(sent.length, 1, 'exactly 1 link: ' + sent.length);
    assert.ok(lastLink('zain@van.com.pk', 'reset', at));
    assert.strictEqual((await call('POST', '/api/password/forgot', null, {})).status, 400);
  });

  await test('reset: the link names the login, refuses a short password, sets the new one once, and is logged without the password', async () => {
    const at = out.length;
    await call('POST', '/api/password/forgot', null, { login: 'ZAIN@van.com.pk' });   // by email, any capitals
    await sleep(400);
    const l = lastLink('zain@van.com.pk', 'reset', at); assert.ok(l, 'a link by email');
    assert.ok(l.link.startsWith('http://launcher.test/?reset='));
    const mins = (await q("SELECT TIMESTAMPDIFF(MINUTE, UTC_TIMESTAMP(), expires_at) mins FROM platform_email_token WHERE purpose='reset' AND used_at IS NULL"))[0].mins;
    assert.ok(mins >= 28 && mins <= 30, '30 minutes: ' + mins);
    const chk = await call('POST', '/api/password/reset/check', null, { token: l.token });
    assert.strictEqual(chk.status, 200); assert.strictEqual(chk.body.username, 'zain');
    // The password rule (5 Dec 2026). A refused password does not use the link up.
    for (const [bad, why] of [['123', 'short'], ['abcdefgh', '1 kind only'], ['Password1', 'commonly guessed'], ['P@ssw0rd!', 'commonly guessed, with swaps'], ['zain@2026', 'the login name'], ['van@2026', 'the company name']]) {
      const x = await call('POST', '/api/password/reset', null, { token: l.token, password: bad });
      assert.strictEqual(x.status, 400, why + ' got ' + x.status); assert.ok(x.body.error && !x.body.error.includes(bad), 'the answer never repeats the password');
    }
    assert.strictEqual((await call('POST', '/api/password/reset', null, { token: 'y'.repeat(43), password: 'brand-new-1' })).status, 410);
    const r = await call('POST', '/api/password/reset', null, { token: l.token, password: 'brand-new-1' });
    assert.strictEqual(r.status, 200); assert.strictEqual(r.body.username, 'zain');
    assert.strictEqual((await login('zain', PW)).status, 401, 'the old password stops');
    const nl = await login('zain', 'brand-new-1'); assert.strictEqual(nl.status, 200); tok.zain = nl.token;
    assert.strictEqual((await call('POST', '/api/password/reset', null, { token: l.token, password: 'another-one-2' })).status, 410, 'a link works once');
    assert.strictEqual((await call('POST', '/api/password/reset/check', null, { token: l.token })).status, 410);
    const rows = await logRows('zain');
    assert.ok(rows.some(x => x.action === 'account.reset_request') && rows.some(x => x.action === 'account.password_reset_email'));
    assert.ok(!JSON.stringify(rows).includes('brand-new-1'), 'the password is never in the log');
  });

  await test('a switched-off login gets no reset link, and an open link stops working', async () => {
    let at = out.length;
    await call('POST', '/api/password/forgot', null, { login: 'saad' }); await sleep(400);
    const l = lastLink('stores@vgreen.com.pk', 'reset', at); assert.ok(l);
    assert.strictEqual((await call('POST', '/api/platform/people/saad/active', T, { active: false })).status, 200);
    assert.strictEqual((await call('POST', '/api/password/reset', null, { token: l.token, password: 'should-not-1' })).status, 410);
    at = out.length;
    await call('POST', '/api/password/forgot', null, { login: 'saad' }); await sleep(400);
    assert.strictEqual(lastLink('stores@vgreen.com.pk', 'reset', at), null);
    assert.strictEqual((await call('POST', '/api/platform/people/saad/active', T, { active: true })).status, 200);
    assert.strictEqual((await login('saad')).status, 200, 'and the password was not changed');
  });

  await test('People and access shows each login\'s email to the System Administrator only, and can take one away', async () => {
    const pu = await call('GET', '/api/platform/users', T);
    assert.strictEqual(pu.status, 200);
    const z = pu.body.users.find(u => u.username === 'zain'), y = pu.body.users.find(u => u.username === 'yawar'), f = pu.body.users.find(u => u.username === 'fahim');
    assert.strictEqual(z.loginEmail, 'zain@van.com.pk'); assert.ok(z.loginEmailConfirmedAt);
    assert.strictEqual(y.loginEmail, null); assert.strictEqual(y.loginEmailPending, 'yawar@van.com.pk');
    assert.strictEqual(f.loginEmail, null); assert.strictEqual(f.loginEmailPending, null);
    assert.deepStrictEqual(pu.body.platform, { people: true, log: true, switchOff: true }, 'the platform block is unchanged');
    assert.strictEqual(pu.body.loginEmail.lastDate, '2099-12-31');
    assert.strictEqual((await call('GET', '/api/platform/users', tok.zain)).status, 403);
    assert.strictEqual((await call('DELETE', '/api/platform/people/zain/email', tok.imran)).status, 403);
    const d = await call('DELETE', '/api/platform/people/zain/email', T);
    assert.strictEqual(d.status, 200); assert.strictEqual(d.body.changed, true);
    assert.strictEqual((await call('GET', '/api/me', tok.zain)).body.account.email, null);
    const row = (await logRows('zain')).filter(x => x.action === 'email.remove')[0];
    assert.ok(row && row.actor === 'tahir');
    assert.strictEqual((await call('DELETE', '/api/platform/people/zain/email', T)).body.changed, false);
  });

  await test('the password rule holds wherever the platform sets a password', async () => {
    const who = accounts.find(u => !['zain', 'saad', 'imran', 'yawar', 'fahim', 'tahir'].includes(u));
    // a person's own change
    assert.strictEqual((await call('POST', '/api/me/password', tok[who], { current: PW, password: 'Welcome@123' })).status, 400);
    assert.strictEqual((await call('POST', '/api/me/password', tok[who], { current: PW, password: who.replace(/[^a-z]/g, '') + '#2026' })).status, 400, 'own login name');
    assert.strictEqual((await call('POST', '/api/me/password', tok[who], { current: 'wrong-one-9', password: 'river stone 42' })).status, 401);
    assert.strictEqual((await call('POST', '/api/me/password', tok[who], { current: PW, password: 'river stone 42' })).status, 200, 'a phrase of several words passes');
    assert.strictEqual((await login(who, 'river stone 42')).status, 200);
    // a System Administrator setting one, and a new login
    assert.strictEqual((await call('POST', '/api/platform/people/' + who + '/password', T, { password: 'qwerty123' })).status, 400);
    assert.strictEqual((await call('POST', '/api/platform/people/' + who + '/password', T, { password: 'abcdefg1' })).status, 400, 'a keyboard or alphabet run');
    assert.strictEqual((await call('POST', '/api/platform/users', T, { username: 'rule.check', name: 'Rule Check', password: 'Pakistan786' })).status, 400);
    assert.strictEqual((await call('POST', '/api/platform/users', T, { username: 'rule.check', name: 'Rule Check', password: 'RuleCheck#9' })).status, 400, 'own name');
    assert.strictEqual((await q("SELECT COUNT(*) n FROM auth_users WHERE username='rule.check'"))[0].n, 0, 'a refused password creates no login');
  });

  await test('a sending mailbox that is set but does not answer switches nothing on and locks nobody', async () => {
    await boot({ EMAIL_LAST_DATE: '2000-01-01', EMAIL_GATE: 'enforce', MAIL_DEV_LOG: '', MAIL_TRANSPORT: 'smtp://127.0.0.1:9' });
    await sleep(1200);
    const me = await call('GET', '/api/me', tok.yawar);
    assert.strictEqual(me.body.account.mail, false); assert.strictEqual(me.body.account.ready, false); assert.strictEqual(me.body.account.locked, false);
    assert.strictEqual((await call('GET', '/api/state', tok.yawar)).status, 200, 'O2S still answers');
    assert.strictEqual((await call('POST', '/api/me/email', tok.yawar, { email: 'yawar@van.com.pk', current: PW })).status, 503);
    assert.ok(/did not answer/.test(out), 'the server says why in its own log');
  });

  // ---- the last date ----
  await boot({ EMAIL_LAST_DATE: '2000-01-01' });   // the date has passed; lock on the launcher only (the default)
  await test('after the last date (launcher lock): an unconfirmed login is marked locked, a confirmed one is not, and the apps still answer', async () => {
    assert.strictEqual((await call('GET', '/api/me', tok.fahim)).body.account.locked, true);
    assert.strictEqual((await call('GET', '/api/me', tok.saad)).body.account.locked, false, 'saad confirmed stores@vgreen.com.pk');
    assert.strictEqual((await call('GET', '/api/state', tok.fahim)).status, 200, 'O2S still answers: the server lock is off by default');
  });

  await boot({ EMAIL_LAST_DATE: '2000-01-01', EMAIL_GATE: 'enforce' });
  await test('server lock on (EMAIL_GATE=enforce): the apps refuse an unconfirmed login, its own page stays open, a confirmed login works', async () => {
    const st = await call('GET', '/api/state', tok.fahim);
    assert.strictEqual(st.status, 401); assert.strictEqual(st.body.code, 'EMAIL_NOT_CONFIRMED');
    assert.strictEqual((await call('GET', '/api/rev', tok.fahim)).status, 401);
    assert.strictEqual((await login('fahim')).status, 200, 'sign-in itself still works');
    assert.strictEqual((await call('GET', '/api/me', tok.fahim)).status, 200);
    assert.strictEqual((await call('GET', '/api/state', tok.saad)).status, 200, 'a confirmed login');
    assert.strictEqual((await call('GET', '/api/platform/users', T)).status, 200, 'People and access stays open to the System Administrator');
  });
  await test('server lock on: adding and confirming an email opens the apps again at once', async () => {
    const at = out.length;
    assert.strictEqual((await call('POST', '/api/me/email', tok.fahim, { email: 'fahim@van.com.pk', current: PW })).status, 200);
    await sleep(150); const l = lastLink('fahim@van.com.pk', 'confirm', at);
    assert.strictEqual((await call('GET', '/api/state', tok.fahim)).status, 401, 'not before the link is opened');
    assert.strictEqual((await call('POST', '/api/email/confirm', null, { token: l.token })).status, 200);
    assert.strictEqual((await call('GET', '/api/state', tok.fahim)).status, 200);
    assert.strictEqual((await call('GET', '/api/me', tok.fahim)).body.account.locked, false);
  });

  await boot({ EMAIL_LAST_DATE: '2000-01-01', EMAIL_GATE: 'off' });
  await test('EMAIL_GATE=off: nobody is locked anywhere', async () => {
    assert.strictEqual((await call('GET', '/api/me', tok.yawar)).body.account.locked, false);
    assert.strictEqual((await call('GET', '/api/state', tok.yawar)).status, 200);
  });

  await boot({ EMAIL_LAST_DATE: '2000-01-01', EMAIL_GATE: 'enforce', MAIL_DEV_LOG: '' });   // no sending mailbox at all
  await test('with no sending mailbox nobody is asked or locked, even past the date with the server lock on', async () => {
    const me = await call('GET', '/api/me', tok.yawar);
    assert.strictEqual(me.body.account.ready, false); assert.strictEqual(me.body.account.locked, false);
    assert.strictEqual((await call('GET', '/api/state', tok.yawar)).status, 200);
    assert.strictEqual((await call('POST', '/api/me/email', tok.yawar, { email: 'yawar@van.com.pk', current: PW })).status, 503);
    assert.strictEqual((await call('POST', '/api/password/forgot', null, { login: 'zain' })).status, 503);
  });

  await test('nothing else moved: every role grant is as it was, and O2S\'s data was not written', async () => {
    assert.strictEqual(JSON.stringify(await q('SELECT username, module, role FROM user_module_roles ORDER BY username, module')), rolesBefore);
    assert.strictEqual((await q('SELECT rev FROM app_state WHERE id=1'))[0].rev, revBefore);
  });

  srv.kill(); await db.end();
  console.log(results.join('\n'));
  console.log('\n' + passed + ' of ' + results.length + ' passed');
  process.exit(passed === results.length ? 0 : 1);
})().catch(e => { console.error(e); try { srv && srv.kill(); } catch (x) {} process.exit(1); });

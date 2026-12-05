'use strict';
/* PLATFORM · everyone chooses a new password once, and an administrator-set password is only a way in
 * (Tahir, 5 Dec 2026).
 *
 * Tahir's rulings, 5 Dec 2026:
 *   1. "Yes, force them to set a new password": every login chooses a new password once, from 10 Dec 2026.
 *      (A password set before the password rule cannot be judged: the server holds only its scrambled form.)
 *   2. Everyone is signed out once on that day, so everyone chooses the same day.
 *   3. The System Administrator's "Set new password" stays. A password an administrator sets, and the first
 *      password of a new login, must be replaced by the person's own at their next sign-in.
 *
 * Table (migration P004): platform_password_state. A login with chosen_at has chosen; a login with
 * set_by_admin_at must choose now; a login with no row has not chosen yet.
 *
 * How a login is made to choose:
 *   - POST /api/login answers 403, code PASSWORD_CHANGE_NEEDED, with a sentence that O2S's own sign-in page
 *     shows as it is. No token is given.
 *   - The launcher's sign-in card then shows "Choose a new password" and posts POST /api/password/renew
 *     (username, the password just typed, the new one). That signs the person in.
 *   - A token given earlier stops opening the apps (auth() asks blocks()), which is the "signed out once".
 *     The person's own page stays readable so the launcher can say why.
 *
 * Nothing is forced when: the table is not there, PW_CHANGE=off, the state cannot be read, or the server runs
 * without a database. A fault here must never stop sign-in, O2S or C2M.
 *
 * Settings (environment):
 *   PW_CHANGE_FROM  the day everyone must have chosen, default 2026-12-10 (Pakistan time, from 00:00).
 *                   A time may follow: 2026-12-10T06:00.
 *   PW_CHANGE       off = nobody is made to choose (the table is still kept up to date).
 */
module.exports = function mountPasswordState(app, deps) {
  const { pdq, store, hashPw, verifyPw, logAccess, loginFails, switchedOff, pwRule, makeToken, loginBlockedFor, noteLoginFail } = deps;
  const env = process.env;
  const FROM = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.test(String(env.PW_CHANGE_FROM || '')) ? env.PW_CHANGE_FROM : '2026-12-10';
  const OFF = String(env.PW_CHANGE || '').toLowerCase() === 'off';
  // Pakistan time is UTC+5 with no summer time.
  const nowPK = () => new Date(Date.now() + 5 * 3600 * 1000).toISOString().slice(0, 16);
  const started = () => (FROM.length === 10 ? nowPK().slice(0, 10) >= FROM : nowPK() >= FROM);
  const low = v => String(v || '').trim().toLowerCase();

  const LOGIN_MSG = 'You must choose a new password before you can sign in. Open the VAN Systems front page, sign in there and choose it. It takes 1 minute; after that every app opens as usual.';
  const BLOCK_MSG = 'Choose a new password first: open the VAN Systems front page and sign in there. After that every app opens as usual.';

  /* ---- is the table there (checked at most every 30 seconds) ---- */
  let _table = null, _tableAt = 0;
  async function tableReady() {
    if (!pdq) return false;
    if (_table !== null && Date.now() - _tableAt < 30000) return _table;
    try {
      const [t] = await pdq("SELECT COUNT(*) AS n FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'platform_password_state'");
      _table = Number(t[0].n) === 1;
    } catch (e) { _table = false; }
    _tableAt = Date.now();
    return _table;
  }
  const on = async () => !OFF && (await tableReady());

  /* ---- who has chosen, and whose password an administrator set: kept in memory for auth() ----
     Refreshed every 60 seconds and at each change. If it cannot be read, nobody is stopped. */
  let chosen = null, adminSet = null;
  async function load() {
    if (!(await tableReady())) { chosen = adminSet = null; return; }
    const [rows] = await pdq('SELECT a.username, s.chosen_at, s.set_by_admin_at FROM platform_password_state s JOIN auth_users a ON a.id = s.account_id');
    const c = new Set(), s = new Set();
    rows.forEach(r => { const u = low(r.username); if (r.set_by_admin_at) s.add(u); else if (r.chosen_at) c.add(u); });
    chosen = c; adminSet = s;
  }
  const loadSafe = () => load().catch(e => { chosen = adminSet = null; console.error('Password state not loaded (nobody is stopped):', e && e.message); });
  if (pdq) { loadSafe(); setInterval(loadSafe, 60000).unref(); }

  const OPEN_PATHS = /^\/api\/(me|login|email|password|health)(\/|\?|$)/;
  /* Called by auth() on every signed-in request. True = this login must choose a new password before the apps
     answer it. Its own page, sign-in, the email links and the password routes stay open. */
  function blocks(username, url) {
    if (OFF || !chosen || !adminSet) return false;
    if (OPEN_PATHS.test(String(url || ''))) return false;
    const u = low(username);
    if (adminSet.has(u)) return true;
    return started() && !chosen.has(u);
  }

  /* Read fresh from the database (sign-in asks this). { needed, forced, why, chosenAt }:
       needed = this login has not chosen its own password yet;
       forced = it is stopped now (set by an administrator, or the day has come);
       chosenAt = the day (Pakistan time, YYYY-MM-DD) the person last chose their own password, else null.
                  Your page shows it, so a person can see that they have already done it. */
  async function state(username) {
    const out = { on: false, from: FROM, started: started(), needed: false, forced: false, why: null, chosenAt: null };
    if (!(await on())) return out;
    out.on = true;
    const [r] = await pdq("SELECT s.chosen_at, s.set_by_admin_at, DATE_FORMAT(COALESCE(CONVERT_TZ(s.chosen_at, @@session.time_zone, '+05:00'), s.chosen_at), '%Y-%m-%d') AS chosen_day FROM auth_users a LEFT JOIN platform_password_state s ON s.account_id = a.id WHERE a.username = ?", [low(username)]);
    if (!r[0]) return out;
    if (r[0].set_by_admin_at) { out.needed = out.forced = true; out.why = 'admin'; }
    else if (!r[0].chosen_at) { out.needed = true; out.forced = out.started; out.why = 'rule'; }
    else out.chosenAt = r[0].chosen_day || null;
    return out;
  }
  async function needs(username) {
    try { return (await state(username)).forced; }
    catch (e) { console.error('Password state not read (sign-in goes on):', e && e.message); return false; }
  }
  async function write(username, sql) {
    if (!(await tableReady())) return false;
    const [a] = await pdq('SELECT id FROM auth_users WHERE username = ?', [low(username)]);
    if (!a[0]) return false;
    await pdq(sql, [a[0].id]);
    return true;
  }
  /* The person chose their own password under the rule. */
  async function chose(username) {
    const u = low(username);
    if (chosen) chosen.add(u);
    if (adminSet) adminSet.delete(u);
    try { await write(u, 'INSERT INTO platform_password_state (account_id, chosen_at, set_by_admin_at) VALUES (?, NOW(), NULL) ON DUPLICATE KEY UPDATE chosen_at = NOW(), set_by_admin_at = NULL'); }
    catch (e) { console.error('Password state not written for a chosen password:', e && e.message); }
  }
  /* A System Administrator set this login's password (or created the login): the person must choose their own. */
  async function setByAdmin(username) {
    const u = low(username);
    try {
      if (await write(u, 'INSERT INTO platform_password_state (account_id, chosen_at, set_by_admin_at) VALUES (?, NULL, NOW()) ON DUPLICATE KEY UPDATE chosen_at = NULL, set_by_admin_at = NOW()')) {
        if (adminSet) adminSet.add(u);
        if (chosen) chosen.delete(u);
      }
    } catch (e) { console.error('Password state not written for an administrator-set password:', e && e.message); }
  }
  /* For People and access (System Administrator only): which logins still have to choose. null = not switched on. */
  async function dueMap() {
    if (!(await on())) return null;
    const [rows] = await pdq('SELECT a.username, s.chosen_at, s.set_by_admin_at FROM auth_users a LEFT JOIN platform_password_state s ON s.account_id = a.id');
    const m = {}; rows.forEach(r => { m[r.username] = r.set_by_admin_at ? 'admin' : (r.chosen_at ? null : 'rule'); });
    return m;
  }

  /* The sign-in card's "Choose a new password": the username, the password just typed, and the new one.
     It works only for a login that is being made to choose, counts wrong passwords exactly as sign-in does,
     and answers as sign-in does, so the person is signed in at once. */
  app.post('/api/password/renew', async (req, res) => {
    try {
      const u = low(req.body && req.body.username);
      const cur = String((req.body && req.body.current) || ''), nw = String((req.body && req.body.password) || '');
      const mins = loginBlockedFor(u);
      if (mins) return res.status(429).json({ error: 'Too many failed sign-ins for this account. Try again in about ' + mins + ' minute' + (mins === 1 ? '' : 's') + '.' });
      const usr = await store.getUser(u);
      if (!usr || !verifyPw(cur, usr.pass_hash)) { noteLoginFail(u); return res.status(401).json({ error: 'Incorrect username or password' }); }
      if (switchedOff.has(u)) return res.status(403).json({ error: 'This account has been switched off. Ask your System Administrator.' });
      if (!(await needs(u))) return res.status(409).json({ error: 'This login does not need a new password now. Sign in as usual.' });
      if (nw === cur) return res.status(400).json({ error: 'The new password must be different from the one you use now.' });
      const weak = await pwRule.check(nw, { username: u, name: usr.name });
      if (weak) return res.status(400).json({ error: weak });
      await store.putUser({ username: usr.username, name: usr.name, role: usr.role, pass_hash: hashPw(nw) });
      await chose(u);
      loginFails.delete(u);
      await logAccess({ actor: u, action: 'account.password_renew', subject: u, via: 'sign-in' });   // never the password itself
      res.json({ token: makeToken(usr), user: { name: usr.name, username: usr.username, role: usr.role } });
    } catch (e) { console.error('Password renew:', e && e.message); res.status(500).json({ error: 'Something went wrong on the server. Try again.' }); }
  });

  return { blocks, needs, state, chose, setByAdmin, dueMap, LOGIN_MSG, BLOCK_MSG, reload: loadSafe };
};

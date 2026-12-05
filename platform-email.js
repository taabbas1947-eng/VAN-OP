'use strict';
/* PLATFORM · company email on every login, and password reset by email (Tahir, 5 Dec 2026).
 *
 * Tahir's rulings, 5 Dec 2026:
 *   1. Every login is linked to the person's own company mailbox (van.com.pk or vgreen.com.pk).
 *   2. The person adds the address themself, with their current password, and confirms it from a
 *      link sent to that mailbox.
 *   3. No login without a company mailbox, and no shared login: 1 login has 1 mailbox, and 1 mailbox
 *      belongs to 1 login (the table refuses a second).
 *   4. Last date to confirm: 10 Dec 2026. After it, a login with no confirmed email cannot open the apps.
 *   5. A person who forgot their password asks for a link to their confirmed mailbox and sets a new one.
 *
 * Tables (migration P003): platform_login_email, platform_email_token. Until P003 is applied, or until a
 * sending mailbox is set (MAIL_TRANSPORT), everything here answers "not switched on yet" and nobody is
 * asked for anything or locked: sign-in, O2S and C2M work exactly as before.
 *
 * A link carries a random token. Only its SHA-256 is stored, it works once, and it expires (confirm:
 * 24 hours; reset: 30 minutes). A link opens the launcher, the launcher asks the person to press a button,
 * and only then posts the token: a mail scanner that opens the address changes nothing. Passwords and
 * tokens are never logged.
 *
 * Settings (environment):
 *   MAIL_TRANSPORT   the sending mailbox as an SMTP address, for example smtps://user:password@mail.van.com.pk:465
 *   MAIL_FROM        the sender shown, for example "VAN Systems <no-reply@van.com.pk>"
 *   PUBLIC_URL       the site's own address for links (on Render, RENDER_EXTERNAL_URL is used when this is not set)
 *   EMAIL_DOMAINS    allowed mailbox domains, default van.com.pk,vgreen.com.pk
 *   EMAIL_LAST_DATE  last date to confirm, default 2026-12-10 (Pakistan time)
 *   EMAIL_GATE       off | launcher (default) | enforce. launcher: after the last date the launcher will not open
 *                    an app for an unconfirmed login. enforce: the server also refuses that login's app calls.
 *   MAIL_DEV_LOG=1   LOCAL TESTING ONLY, and only when MAIL_TRANSPORT is not set: the link is printed to the
 *                    server console instead of being sent. Never set this on the live server.
 */
const crypto = require('crypto');
const pwRule = require('./platform-password');

module.exports = function mountPlatformEmail(app, deps) {
  const { pdq, auth, admin, store, hashPw, verifyPw, logAccess, loginFails, switchedOff, port, pwChosen } = deps;
  const env = process.env;
  const DOMAINS = String(env.EMAIL_DOMAINS || 'van.com.pk,vgreen.com.pk').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  const LAST_DATE = /^\d{4}-\d{2}-\d{2}$/.test(String(env.EMAIL_LAST_DATE || '')) ? env.EMAIL_LAST_DATE : '2026-12-10';
  const GATE = ['off', 'launcher', 'enforce'].includes(String(env.EMAIL_GATE || '').toLowerCase()) ? String(env.EMAIL_GATE).toLowerCase() : 'launcher';
  const DEV_LOG = !env.MAIL_TRANSPORT && env.MAIL_DEV_LOG === '1';
  const MAIL_FROM = env.MAIL_FROM || 'VAN Systems <no-reply@van.com.pk>';
  const BASE = String(env.PUBLIC_URL || env.RENDER_EXTERNAL_URL || ('http://localhost:' + (port || 3000))).replace(/\/+$/, '');
  const CONFIRM_MIN = 24 * 60, RESET_MIN = 30;

  /* ---- sending ---- */
  /* The sending mailbox counts as "set" only once it has ANSWERED a test sign-in (checked at start and every
     10 minutes). A wrong password or host in MAIL_TRANSPORT therefore leaves email switched off, and nobody is
     asked or locked because of a mailbox that cannot send. The timeouts stop a dead mail host holding a request. */
  let transport = null, transportError = null, mailOk = false;
  if (env.MAIL_TRANSPORT) {
    try {
      const nodemailer = require('nodemailer');
      const opts = Object.assign(require('nodemailer/lib/shared').parseConnectionUrl(env.MAIL_TRANSPORT), { connectionTimeout: 15000, greetingTimeout: 15000, socketTimeout: 30000 });
      transport = nodemailer.createTransport(opts);
    } catch (e) { transport = null; transportError = e && e.message; console.error('Platform email: the sending mailbox could not be set up (MAIL_TRANSPORT):', transportError); }
  }
  function checkMailbox() {
    if (!transport) return;
    transport.verify().then(() => { if (!mailOk) console.log('Platform email: the sending mailbox answered. Email is on.'); mailOk = true; transportError = null; })
      .catch(e => { mailOk = false; transportError = e && (e.code || e.message); console.error('Platform email: the sending mailbox did not answer, so email stays off and nobody is locked:', transportError); });
  }
  if (transport) { checkMailbox(); setInterval(checkMailbox, 600000).unref(); }
  const mailReady = () => (!!transport && mailOk) || DEV_LOG;
  async function sendMail(to, subject, lines, link) {
    if (transport) {
      const text = lines.concat(['', link, '', 'VAN Systems · Vital Agri Nutrients (Pvt) Ltd']).join('\n');
      const escH = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
      const html = '<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#171a16;max-width:520px">'
        + lines.map(l => l ? '<p style="margin:0 0 12px">' + escH(l) + '</p>' : '').join('')
        + '<p style="margin:18px 0"><a href="' + escH(link) + '" style="background:#171a16;color:#f7f4ee;text-decoration:none;border-radius:999px;padding:11px 20px;display:inline-block">' + escH(subject.replace(/^VAN Systems: /, '')) + '</a></p>'
        + '<p style="margin:0 0 12px;font-size:13px;color:#5c6157">If the button does not open, copy this address into your browser:<br>' + escH(link) + '</p>'
        + '<p style="margin:18px 0 0;font-size:13px;color:#5c6157">VAN Systems · Vital Agri Nutrients (Pvt) Ltd</p></div>';
      await transport.sendMail({ from: MAIL_FROM, to, subject, text, html });
      return;
    }
    if (DEV_LOG) { console.log('[MAIL_DEV_LOG] to=' + to + ' subject=' + JSON.stringify(subject) + ' link=' + link); return; }
    throw new Error('no sending mailbox is set');
  }

  /* ---- are the 2 tables there (checked at most every 30 seconds, like the platform's other tables) ---- */
  let _tables = null, _tablesAt = 0;
  async function tablesReady() {
    if (!pdq) return false;
    if (_tables !== null && Date.now() - _tablesAt < 30000) return _tables;
    try {
      const [t] = await pdq("SELECT COUNT(*) AS n FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME IN ('platform_login_email','platform_email_token')");
      _tables = Number(t[0].n) === 2;
    } catch (e) { _tables = false; }
    _tablesAt = Date.now();
    return _tables;
  }
  const ready = async () => (await tablesReady()) && mailReady();

  /* ---- the last date, in Pakistan time (UTC+5, no summer time) ---- */
  const todayPK = () => new Date(Date.now() + 5 * 3600 * 1000).toISOString().slice(0, 10);
  const pastLastDate = () => todayPK() > LAST_DATE;

  /* ---- who has a confirmed email, kept in memory for the server-side lock (EMAIL_GATE=enforce) ----
     Refreshed every 60 seconds and at each confirmation. If it cannot be read, nobody is locked: a database
     fault must never stop O2S or C2M working. */
  let confirmedSet = null;
  async function loadConfirmed() {
    if (!(await tablesReady())) { confirmedSet = null; return; }
    const [rows] = await pdq('SELECT a.username FROM platform_login_email e JOIN auth_users a ON a.id = e.account_id WHERE e.email IS NOT NULL');
    confirmedSet = new Set(rows.map(r => String(r.username).toLowerCase()));
  }
  const loadConfirmedSafe = () => loadConfirmed().catch(e => { confirmedSet = null; console.error('Platform email: confirmed list not loaded (nobody is locked):', e.message); });
  if (pdq) { loadConfirmedSafe(); setInterval(loadConfirmedSafe, 60000).unref(); }
  const OPEN_PATHS = /^\/api\/(me|platform|login|email|password|health)(\/|\?|$)/;
  /* Called by auth() on every signed-in request. True = refuse this call (the login has no confirmed email, the last
     date has passed, and the server-side lock is on). The person's own page and People and access stay open. */
  function blocks(username, url) {
    if (GATE !== 'enforce' || !confirmedSet || !mailReady() || !pastLastDate()) return false;
    if (OPEN_PATHS.test(String(url || ''))) return false;
    return !confirmedSet.has(String(username || '').toLowerCase());
  }
  const BLOCK_MSG = 'Confirm your company email first: open VAN Systems (the front page), then Your page. Until then the apps stay closed for this login.';

  /* ---- small helpers ---- */
  const sha = s => crypto.createHash('sha256').update(String(s)).digest('hex');
  const newToken = () => crypto.randomBytes(32).toString('base64url');
  function cleanCompanyEmail(v) {
    const s = String(v || '').trim().toLowerCase();
    if (!s || s.length > 191 || !/^[a-z0-9._-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(s)) return { ok: false, error: 'That email address does not look right.' };
    if (!DOMAINS.includes(s.split('@')[1])) return { ok: false, error: 'Use your own company mailbox: an address ending in ' + DOMAINS.map(d => '@' + d).join(' or ') + '.' };
    return { ok: true, v: s };
  }
  // A simple count per key per time window, in memory (1 process; a restart clearing it is acceptable).
  const hits = new Map();
  function tooMany(key, max, windowMs) {
    const now = Date.now(), e = hits.get(key);
    if (!e || now - e.first > windowMs) { hits.set(key, { n: 1, first: now }); return false; }
    e.n++; return e.n > max;
  }
  setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (now - v.first > 3600000) hits.delete(k); }, 300000).unref();
  /* Behind Render every caller can show the same address, so the per-address counts are wide safety nets only.
     What protects a link is its 256-bit random token; what protects a login is the per-login count. */
  const ipOf = req => String(req.ip || (req.socket && req.socket.remoteAddress) || 'unknown');
  const wrap = fn => async (req, res) => { try { await fn(req, res); } catch (e) { console.error('Platform email:', e && e.message); res.status(500).json({ error: 'Something went wrong on the server. Try again.' }); } };
  async function accountOf(username) {
    const [r] = await pdq('SELECT id, username, name, pass_hash, active FROM auth_users WHERE username = ?', [String(username || '').toLowerCase()]);
    return r[0] || null;
  }
  async function makeLink(accountId, purpose, email, minutes, param) {
    // Any older unused link of the same kind stops working: only the newest link is good.
    await pdq('UPDATE platform_email_token SET used_at = NOW() WHERE account_id = ? AND purpose = ? AND used_at IS NULL', [accountId, purpose]);
    const token = newToken();
    await pdq('INSERT INTO platform_email_token (account_id, purpose, email, token_hash, expires_at) VALUES (?,?,?,?, UTC_TIMESTAMP() + INTERVAL ? MINUTE)', [accountId, purpose, email, sha(token), minutes]);
    return BASE + '/?' + param + '=' + token;
  }
  async function findToken(token, purpose) {
    if (!token || typeof token !== 'string' || token.length < 20 || token.length > 200) return null;
    const [r] = await pdq('SELECT t.token_id, t.account_id, t.email, a.username, a.name, a.active FROM platform_email_token t JOIN auth_users a ON a.id = t.account_id WHERE t.token_hash = ? AND t.purpose = ? AND t.used_at IS NULL AND t.expires_at > UTC_TIMESTAMP()', [sha(token), purpose]);
    return r[0] || null;
  }

  /* ---- what the launcher shows a person about their own email (part of /api/me) ---- */
  async function status(username) {
    const tables = await tablesReady(), mail = mailReady();
    const out = { tables, mail, ready: tables && mail, domains: DOMAINS, lastDate: LAST_DATE, gate: GATE, past: pastLastDate(), email: null, confirmedAt: null, confirmedDay: null, pendingEmail: null, locked: false };
    if (!tables) return out;
    // confirmedDay: the day in Pakistan time (YYYY-MM-DD), for Your page; confirmedAt stays as it was.
    const [r] = await pdq("SELECT e.email, e.confirmed_at, DATE_FORMAT(COALESCE(CONVERT_TZ(e.confirmed_at, @@session.time_zone, '+05:00'), e.confirmed_at), '%Y-%m-%d') AS confirmed_day, e.pending_email FROM platform_login_email e JOIN auth_users a ON a.id = e.account_id WHERE a.username = ?", [String(username || '').toLowerCase()]);
    if (r[0]) { out.email = r[0].email || null; out.confirmedAt = r[0].confirmed_at || null; out.confirmedDay = (r[0].email && r[0].confirmed_day) || null; out.pendingEmail = r[0].pending_email || null; }
    out.locked = GATE !== 'off' && out.ready && pastLastDate() && !out.email;
    return out;
  }
  /* For People and access (System Administrator only): each login's email and whether it is confirmed. */
  async function byUsername() {
    if (!(await tablesReady())) return null;
    const [rows] = await pdq('SELECT a.username, e.email, e.confirmed_at, e.pending_email FROM platform_login_email e JOIN auth_users a ON a.id = e.account_id');
    const m = {}; rows.forEach(r => { m[r.username] = { email: r.email || null, confirmedAt: r.confirmed_at || null, pendingEmail: r.pending_email || null }; });
    return m;
  }

  const NOT_ON = 'Company email is not switched on yet on this server. Ask your System Administrator.';

  /* 1. The signed-in person adds (or changes) their company email. The current password must be right.
        A confirm link goes to that mailbox; the address counts only once the link is opened. */
  app.post('/api/me/email', auth, wrap(async (req, res) => {
    if (!pdq || !(await tablesReady())) return res.status(409).json({ error: 'Company email needs the platform migration P003 on this database first.' });
    if (!mailReady()) return res.status(503).json({ error: NOT_ON });
    const username = String(req.user.u || '').toLowerCase();
    const m = cleanCompanyEmail(req.body && req.body.email);
    if (!m.ok) return res.status(400).json({ error: m.error });
    // Counted only once the address is a proper company one: a mistyped address is not a try at the password.
    if (tooMany('add:' + username, 6, 3600000)) return res.status(429).json({ error: 'Too many tries. Wait an hour, then try again.' });
    const acc = await accountOf(username);
    if (!acc || !verifyPw(String((req.body && req.body.current) || ''), acc.pass_hash)) return res.status(401).json({ error: 'The current password is not right.' });
    const [mine] = await pdq('SELECT email FROM platform_login_email WHERE account_id = ?', [acc.id]);
    if (mine[0] && mine[0].email === m.v) return res.json({ ok: true, already: true, email: m.v });
    const [other] = await pdq('SELECT 1 FROM platform_login_email WHERE email = ? AND account_id <> ? LIMIT 1', [m.v, acc.id]);
    if (other.length) return res.status(409).json({ error: 'That mailbox is already linked to another login. Each login needs its own mailbox.' });
    await pdq('INSERT INTO platform_login_email (account_id, pending_email, pending_at) VALUES (?,?,NOW()) ON DUPLICATE KEY UPDATE pending_email = VALUES(pending_email), pending_at = NOW()', [acc.id, m.v]);
    const link = await makeLink(acc.id, 'confirm', m.v, CONFIRM_MIN, 'confirm');
    try {
      await sendMail(m.v, 'VAN Systems: confirm your email', ['Hello ' + (acc.name || acc.username) + ',', 'You asked to link this mailbox to your VAN Systems login "' + acc.username + '". Open the link below to confirm it. The link works once and for 24 hours.', 'If you did not ask for this, ignore this email: nothing changes.'], link);
    } catch (e) {
      console.error('Platform email: confirm link not sent:', e && e.message);
      // Nothing was sent, so nothing is left waiting: Your page must not say "we sent a link".
      await pdq('UPDATE platform_login_email SET pending_email = NULL, pending_at = NULL WHERE account_id = ? AND pending_email = ?', [acc.id, m.v]).catch(() => {});
      await pdq("UPDATE platform_email_token SET used_at = NOW() WHERE account_id = ? AND purpose = 'confirm' AND used_at IS NULL", [acc.id]).catch(() => {});
      return res.status(502).json({ error: 'The email could not be sent. Try again in a few minutes, or tell your System Administrator.' });
    }
    await logAccess({ action: 'email.add', subject: username, after: { email: m.v, confirmed: false }, via: 'my-page' });
    res.json({ ok: true, sentTo: m.v });
  }));

  /* 2. The confirm link: the launcher posts the token. No sign-in needed: holding the link proves the mailbox. */
  const CONFIRM_STALE = 'This link has been used or has run out. Sign in, open Your page and send a new one.';
  /* Opening the link only ASKS (this check); the email is confirmed when the person presses the button. So a mail
     scanner that opens links, or a page loaded by accident, confirms nothing. */
  app.post('/api/email/confirm/check', wrap(async (req, res) => {
    if (!pdq || !(await tablesReady())) return res.status(503).json({ error: NOT_ON });
    if (tooMany('confirm:' + ipOf(req), 200, 900000)) return res.status(429).json({ error: 'Too many tries. Wait a few minutes.' });
    const t = await findToken(req.body && req.body.token, 'confirm');
    if (!t) return res.status(410).json({ error: CONFIRM_STALE });
    res.json({ ok: true, username: t.username, name: t.name, email: t.email });
  }));
  app.post('/api/email/confirm', wrap(async (req, res) => {
    if (!pdq || !(await tablesReady())) return res.status(503).json({ error: NOT_ON });
    if (tooMany('confirm:' + ipOf(req), 200, 900000)) return res.status(429).json({ error: 'Too many tries. Wait a few minutes.' });
    const t = await findToken(req.body && req.body.token, 'confirm');
    if (!t) return res.status(410).json({ error: CONFIRM_STALE });
    const [row] = await pdq('SELECT email, pending_email FROM platform_login_email WHERE account_id = ?', [t.account_id]);
    // The link is used up FIRST, so 2 presses at the same moment cannot both act on it (as the reset link does).
    const [claim] = await pdq('UPDATE platform_email_token SET used_at = NOW() WHERE token_id = ? AND used_at IS NULL', [t.token_id]);
    if (!claim.affectedRows) return res.status(410).json({ error: CONFIRM_STALE });
    let done;
    try {
      // Only the address this link was made for, and only while it is still the one waiting.
      [done] = await pdq('UPDATE platform_login_email SET email = ?, confirmed_at = NOW(), pending_email = NULL, pending_at = NULL WHERE account_id = ? AND pending_email = ?', [t.email, t.account_id, t.email]);
    } catch (e) {
      if (e && (e.code === 'ER_DUP_ENTRY' || e.errno === 1062)) return res.status(409).json({ error: 'That mailbox is already linked to another login. Each login needs its own mailbox.' });
      throw e;
    }
    if (!done.affectedRows) return res.status(410).json({ error: CONFIRM_STALE });
    if (confirmedSet) confirmedSet.add(String(t.username).toLowerCase());
    await logAccess({ actor: t.username, action: 'email.confirm', subject: t.username, before: { email: row[0].email || null }, after: { email: t.email, confirmed: true }, via: 'email-link' });
    res.json({ ok: true, username: t.username, email: t.email });
  }));

  /* 3. Forgot password: a link goes to the login's CONFIRMED mailbox. The answer is the same whether or not the
        login exists or has an email, so this cannot be used to find out who has a login. */
  const FORGOT_OK = 'If that login has a confirmed company email, a link to set a new password is on its way to it. It works for 30 minutes. If nothing arrives, ask your System Administrator to reset your password.';
  app.post('/api/password/forgot', wrap(async (req, res) => {
    if (!pdq || !(await ready())) return res.status(503).json({ error: 'Password reset by email is not switched on yet. Ask your System Administrator to reset your password.' });
    const who = String((req.body && req.body.login) || '').trim().toLowerCase();
    if (!who) return res.status(400).json({ error: 'Type your username or your company email.' });
    if (tooMany('forgot-ip:' + ipOf(req), 60, 900000)) return res.status(429).json({ error: 'Too many tries. Wait 15 minutes, then try again.' });
    res.json({ ok: true, message: FORGOT_OK });
    // The sending happens after the answer, so the time taken says nothing either.
    (async () => {
      const [r] = await pdq(who.includes('@')
        ? 'SELECT a.id, a.username, a.name, a.active, e.email FROM platform_login_email e JOIN auth_users a ON a.id = e.account_id WHERE e.email = ?'
        : 'SELECT a.id, a.username, a.name, a.active, e.email FROM auth_users a JOIN platform_login_email e ON e.account_id = a.id WHERE a.username = ? AND e.email IS NOT NULL', [who]);
      const acc = r[0];
      if (!acc || Number(acc.active) === 0 || switchedOff.has(String(acc.username).toLowerCase())) return;
      if (tooMany('forgot:' + acc.username, 3, 3600000)) return;
      const link = await makeLink(acc.id, 'reset', acc.email, RESET_MIN, 'reset');
      await sendMail(acc.email, 'VAN Systems: set a new password', ['Hello ' + (acc.name || acc.username) + ',', 'Someone asked to set a new password for your VAN Systems login "' + acc.username + '". Open the link below to choose it. The link works once and for 30 minutes.', 'If this was not you, ignore this email: your password stays as it is.'], link);
      await logAccess({ actor: acc.username, action: 'account.reset_request', subject: acc.username, via: 'forgot-password' });
    })().catch(e => console.error('Platform email: reset link not sent:', e && e.message));
  }));

  /* 4. The reset link: first the launcher asks whether the link is still good (and for whom), then posts the new password. */
  const RESET_STALE = 'This link has been used or has run out. Ask for a new one from the sign-in page.';
  app.post('/api/password/reset/check', wrap(async (req, res) => {
    if (!pdq || !(await tablesReady())) return res.status(503).json({ error: NOT_ON });
    if (tooMany('reset:' + ipOf(req), 200, 900000)) return res.status(429).json({ error: 'Too many tries. Wait a few minutes.' });
    const t = await findToken(req.body && req.body.token, 'reset');
    if (!t || Number(t.active) === 0) return res.status(410).json({ error: RESET_STALE });
    res.json({ ok: true, username: t.username, name: t.name });
  }));
  app.post('/api/password/reset', wrap(async (req, res) => {
    if (!pdq || !(await tablesReady())) return res.status(503).json({ error: NOT_ON });
    if (tooMany('reset:' + ipOf(req), 200, 900000)) return res.status(429).json({ error: 'Too many tries. Wait a few minutes.' });
    const pw = String((req.body && req.body.password) || '');
    const t = await findToken(req.body && req.body.token, 'reset');
    if (!t || Number(t.active) === 0) return res.status(410).json({ error: RESET_STALE });
    // The one password rule (platform-password.js). A refused password does not use the link up.
    const weak = await pwRule.check(pw, { username: t.username, name: t.name, email: t.email });
    if (weak) return res.status(400).json({ error: weak });
    // The link is used up first, so it can never set 2 passwords.
    const [u] = await pdq('UPDATE platform_email_token SET used_at = NOW() WHERE token_id = ? AND used_at IS NULL', [t.token_id]);
    if (!u.affectedRows) return res.status(410).json({ error: RESET_STALE });
    await pdq('UPDATE auth_users SET pass_hash = ? WHERE id = ?', [hashPw(pw), t.account_id]);
    await pdq("UPDATE platform_email_token SET used_at = NOW() WHERE account_id = ? AND purpose = 'reset' AND used_at IS NULL", [t.account_id]);
    if (loginFails) loginFails.delete(String(t.username).toLowerCase());
    if (pwChosen) await pwChosen(t.username);   // the person chose their own password under the rule (platform-pwstate.js)
    await logAccess({ actor: t.username, action: 'account.password_reset_email', subject: t.username, via: 'email-link' });   // never the password itself
    res.json({ ok: true, username: t.username });
  }));

  /* 5. System Administrator: take a login's email away (a mailbox handed to someone else, or a wrong one confirmed).
        The person then adds and confirms again. */
  app.delete('/api/platform/people/:username/email', auth, admin, wrap(async (req, res) => {
    if (!pdq || !(await tablesReady())) return res.status(409).json({ error: 'Company email needs the platform migration P003 on this database first.' });
    const acc = await accountOf(req.params.username);
    if (!acc) return res.status(404).json({ error: 'No login called ' + String(req.params.username || '').toLowerCase() + '.' });
    const [row] = await pdq('SELECT email, pending_email FROM platform_login_email WHERE account_id = ?', [acc.id]);
    if (!row[0]) return res.json({ ok: true, changed: false });
    await pdq('DELETE FROM platform_login_email WHERE account_id = ?', [acc.id]);
    await pdq('UPDATE platform_email_token SET used_at = NOW() WHERE account_id = ? AND used_at IS NULL', [acc.id]);
    if (confirmedSet) confirmedSet.delete(String(acc.username).toLowerCase());
    await logAccess({ action: 'email.remove', subject: acc.username, before: { email: row[0].email || null, pending: row[0].pending_email || null }, after: null });
    res.json({ ok: true, changed: true });
  }));

  console.log('Platform email: ' + (transport ? 'sending mailbox set' : DEV_LOG ? 'LOCAL TEST MODE, links are printed here, not sent' : 'no sending mailbox yet (MAIL_TRANSPORT), so nobody is asked or locked')
    + '; last date ' + LAST_DATE + '; lock ' + GATE + '; links open ' + BASE + '.');
  return { status, byUsername, blocks, BLOCK_MSG, ready, mailReady, tablesReady, reload: loadConfirmedSafe };
};

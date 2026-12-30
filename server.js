const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { AsyncLocalStorage } = require('async_hooks');
// PLATFORM, 27 Sept 2026: who is making this request, for the access log (set in auth()).
const reqCtx = new AsyncLocalStorage();
// PD (Product Development) was removed on 17 Oct 2026 (Tahir): the collaborator's C2L replaces it. Its pd_* tables are dropped on the databases by hand.

// Local-dev convenience: load a gitignored .env if present, WITHOUT overriding real env vars.
// This keeps `npm start` working locally (DATABASE_URL / SESSION_SECRET) without exporting them by
// hand each time. On the hosted deploy there is no .env, and any platform env var always wins.
try {
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
      if (!line.trim() || line.trim().startsWith('#')) continue;
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
      if (!m) continue;
      let v = m[2];
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
      if (process.env[m[1]] === undefined) process.env[m[1]] = v;
    }
    console.log('Loaded local .env (values not already set in the environment).');
  }
} catch (e) { /* .env is optional */ }

const app = express();
app.use(require('compression')());
app.use(express.json({ limit: '25mb' })); // 25mb so a 15MB Library upload (base64 ~+37%) fits in the JSON body
/* FIX C5 — a malformed body used to return the framework's HTML stack trace, complete with server
   file paths, to anyone — including unauthenticated callers on /api/login. */
app.use((err, req, res, next) => {
  if (!err) return next();
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'That is too large to upload here.' });
  if (err instanceof SyntaxError || err.type === 'entity.parse.failed') return res.status(400).json({ error: 'The request could not be read.' });
  return next(err);
});

const PORT = process.env.PORT || 3000;
const DATABASE_URL = process.env.DATABASE_URL;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
if (!process.env.SESSION_SECRET) console.log('WARNING: SESSION_SECRET not set — using a temporary one (logins reset on each restart). Set SESSION_SECRET in Render for stable sessions.');

const DEFAULT_USERS = [
  { name: 'Administrator', username: 'admin', password: 'van@2026', role: 'COO' },
  { name: 'KAM', username: 'kam', password: 'van@2026', role: 'KAM' },
  { name: 'Supply Chain', username: 'supply', password: 'van@2026', role: 'Supply Chain' },
  { name: 'Production', username: 'production', password: 'van@2026', role: 'Production' },
  { name: 'Lab Rep', username: 'lab', password: 'van@2026', role: 'Lab Rep' },
  { name: 'QA Inspector', username: 'qa', password: 'van@2026', role: 'QA Inspector' },
  { name: 'Plant Manager', username: 'plant', password: 'van@2026', role: 'Plant Manager' },
  { name: 'CFO', username: 'cfo', password: 'van@2026', role: 'CFO' }
];

/* PLATFORM, 5 Dec 2026 (Tahir): the one password rule, platform-password.js: 8 or more characters, at least 2 of
   letters / numbers / special characters, not a commonly guessed one, not one known from a data breach. It is asked
   wherever the platform sets a password. If that file cannot load, the length is still held. */
let pwRule;
try { pwRule = require('./platform-password'); }
catch (e) { console.error('Password rule not loaded:', e && e.message); pwRule = { local: pw => (String(pw || '').length < 8 ? 'The password needs 8 or more characters.' : null), breached: async () => null }; pwRule.check = async pw => pwRule.local(pw); }

/* ---------- password hashing (scrypt, built-in) ---------- */
function hashPw(pw) { const salt = crypto.randomBytes(16).toString('hex'); return salt + ':' + crypto.scryptSync(String(pw), salt, 64).toString('hex'); }
function verifyPw(pw, stored) {
  if (!stored || stored.indexOf(':') < 0) return false;
  const [salt, h] = stored.split(':');
  const hh = crypto.scryptSync(String(pw), salt, 64).toString('hex');
  try { return crypto.timingSafeEqual(Buffer.from(h, 'hex'), Buffer.from(hh, 'hex')); } catch (e) { return false; }
}

/* ---------- stateless signed session token ---------- */
function makeToken(u) {
  const payload = Buffer.from(JSON.stringify({ u: u.username, r: u.role, n: u.name, exp: Date.now() + 1000 * 60 * 60 * 24 * 30 })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return payload + '.' + sig;
}
function readToken(tok) {
  if (!tok) return null;
  const i = tok.indexOf('.'); if (i < 0) return null;
  const payload = tok.slice(0, i), sig = tok.slice(i + 1);
  const expect = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  if (sig.length !== expect.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expect))) return null;
  try { const p = JSON.parse(Buffer.from(payload, 'base64url').toString()); if (!p.exp || p.exp < Date.now()) return null; return p; } catch (e) { return null; }
}

/* ---------- parse DATABASE_URL into mysql2 config ---------- */
function parseMysqlUrl(url) {
  // Supports:  mysql://user:pass@host:port/dbname
  // Also handles blank password: mysql://user:@host:port/dbname
  // PLATFORM 21 Dec 2026 (audit of 17 Dec): the password runs to the LAST @, so a password with @ in it is read whole.
  // Nothing is decoded: a working address reads exactly as before.
  const m = url.match(/^mysql:\/\/([^:]+):(.*)@([^:/@]+)(?::(\d+))?\/(.+)$/);
  if (!m) throw new Error('DATABASE_URL must be in the form mysql://user:pass@host:port/dbname');
  return {
    host: m[3],
    port: m[4] ? parseInt(m[4]) : 3306,
    user: m[1],
    password: m[2],  // blank string is fine for XAMPP default root
    database: m[5],
    ssl: false,
    waitForConnections: true,
    connectionLimit: 5,
  };
}

/* ---------- storage (MySQL or local file) ---------- */
let store;
let dbPool = null; // a SEPARATE small mysql2 pool for apps that run transactions (C2M, 17 Oct 2026); null in local-file mode
let pdq = null; // set below when DATABASE_URL is present — PD (Product Development) needs real relational SQL, not the local-file fallback.
if (DATABASE_URL) {
  const mysql = require('mysql2/promise');
  // dateStrings: return DATE/DATETIME/TIMESTAMP as strings, not JS Date objects — avoids the
  // UTC toISOString() shift that would move a DATE back a day in +05:00 (PKT) when JSON-serialised.
  const pool = mysql.createPool({ ...parseMysqlUrl(DATABASE_URL), dateStrings: true });

  // Helper: run a query, return [rows, fields]. mysql2 always returns [rows, fields].
  const q = (sql, params) => pool.execute(sql, params || []);
  pdq = q;
  /* C2M's own pool (17 Oct 2026, review): its O2S pull and approvals hold a connection for a whole transaction.
     On the shared 5-connection pool that could keep O2S saves waiting; with its own connections it never can.
     Same settings as above (dateStrings: true, which C2M checks). No connection opens until C2M uses one.
     21 Nov 2026 (Tahir): 3 to 8. C2M sends about 60 short reads when it opens; over 3 connections they waited about 3 s.
     maxIdle 2, idleTimeout 5 minutes: without them mysql2 keeps every opened connection for ever, so 8 would stay open all
     day. HostGator shared hosting allows 25 MySQL connections per cPanel account, all users together. Normal use is now
     O2S's 5 + C2M's 2 kept = 7; 13 only while C2M opens are running. */
  dbPool = mysql.createPool({ ...parseMysqlUrl(DATABASE_URL), dateStrings: true, connectionLimit: 8, maxIdle: 2, idleTimeout: 300000 });

  store = {
    async init() {
      // LONGTEXT for data — MySQL's TEXT max is 65KB, app_state JSON can be much larger.
      await q(`CREATE TABLE IF NOT EXISTS app_state (
        id INT PRIMARY KEY,
        rev INT NOT NULL DEFAULT 0,
        data LONGTEXT
      )`);
      // INSERT IGNORE = ON CONFLICT DO NOTHING in MySQL
      await q('INSERT IGNORE INTO app_state (id, rev, data) VALUES (1, 0, NULL)');
      await q(`CREATE TABLE IF NOT EXISTS auth_users (
        username VARCHAR(191) PRIMARY KEY,
        name TEXT,
        role TEXT,
        pass_hash TEXT
      )`);
    },

    async getState() {
      const [rows] = await q('SELECT rev, data FROM app_state WHERE id=1');
      const row = rows[0] || { rev: 0, data: null };
      return { rev: row.rev, data: row.data ? JSON.parse(row.data) : null };
    },

    async getRev() { const [rows] = await q('SELECT rev FROM app_state WHERE id=1'); return rows[0] ? rows[0].rev : 0; },

    /* O2S, 2026-12-17b (A2 of the O2S Pending List, code audit of 16 Dec 2026): the rev returned after a save
       is the rev of THAT save. Before 17b both functions ran their UPDATE and then a separate SELECT rev; a
       save committed in between made the first person's tab believe it held the other save's rev, so it never
       pulled that change and its next save overwrote it. A guarded UPDATE that matched moved rev from baseRev
       to exactly baseRev+1, so that is returned with no second read. setState (a save without X-Base-Rev)
       is a short loop of guarded saves for the same reason. apps/o2s/tests/srvrev1217b.test.js. */
    async setState(d) {
      let base = await this.getRev();
      for (let i = 0; i < 20; i++) {
        const out = await this.setStateGuarded(base, d);
        if (!out.conflict) return out.rev;
        base = out.rev;   // the conflict already read the current rev
      }
      throw new Error('O2S save: the data kept changing; not saved, try again');
    },

    async setStateGuarded(baseRev, d) {
      const [result] = await q(
        'UPDATE app_state SET rev=rev+1, data=? WHERE id=1 AND rev=?',
        [JSON.stringify(d), baseRev]
      );
      // result.affectedRows === 0 means the rev didn't match — conflict
      if (result.affectedRows === 0) {
        const cur = await this.getState();
        return { conflict: true, rev: cur.rev, data: cur.data };
      }
      return { conflict: false, rev: baseRev + 1 };   // 17b (A2): exact; a second read could see a later save
    },

    async usersCount() {
      const [rows] = await q('SELECT count(*) AS c FROM auth_users');
      return rows[0].c;
    },

    async listUsers() {
      const [rows] = await q('SELECT username, name, role FROM auth_users ORDER BY username');
      return rows;
    },

    async getUser(u) {
      const [rows] = await q('SELECT username, name, role, pass_hash FROM auth_users WHERE username=?', [u]);
      return rows[0] || null;
    },

    async putUser(u) {
      // ON DUPLICATE KEY UPDATE = ON CONFLICT DO UPDATE in MySQL
      await q(
        'INSERT INTO auth_users(username,name,role,pass_hash) VALUES(?,?,?,?) ON DUPLICATE KEY UPDATE name=VALUES(name), role=VALUES(role), pass_hash=VALUES(pass_hash)',
        [u.username, u.name, u.role, u.pass_hash]
      );
    },

    // PLATFORM 21 Dec 2026 (Tahir: "Refuse rename", "Refuse, switch off"): renameUser and delUser were taken out, so
    // nothing can rename or delete a login. Leavers are switched off on People and access.
  };
  console.log('Storage: MySQL');
} else {
  const SDIR = path.join(__dirname, 'data'); fs.mkdirSync(SDIR, { recursive: true });
  const SF = path.join(SDIR, 'state.json'), AF = path.join(SDIR, 'auth.json');
  const rd = (f, def) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return def; } };
  store = {
    async init() {},
    async getState() { return rd(SF, { rev: 0, data: null }); },
    async getRev() { return (rd(SF, { rev: 0 }).rev) || 0; },
    async setState(d) { const c = rd(SF, { rev: 0 }); const rev = (c.rev || 0) + 1; fs.writeFileSync(SF, JSON.stringify({ rev, data: d })); return rev; },
    async setStateGuarded(baseRev, d) { const c = rd(SF, { rev: 0, data: null }); if ((c.rev || 0) !== baseRev) { return { conflict: true, rev: c.rev || 0, data: c.data }; } const rev = (c.rev || 0) + 1; fs.writeFileSync(SF, JSON.stringify({ rev, data: d })); return { conflict: false, rev }; },
    async usersCount() { return rd(AF, []).length; },
    async listUsers() { return rd(AF, []).map(u => ({ username: u.username, name: u.name, role: u.role })); },
    async getUser(u) { return rd(AF, []).find(x => x.username === u) || null; },
    async putUser(u) { const a = rd(AF, []); const i = a.findIndex(x => x.username === u.username); if (i >= 0) a[i] = u; else a.push(u); fs.writeFileSync(AF, JSON.stringify(a)); },
  };
  console.log('Storage: local file');
}

/* ---------- one-time migration: move existing users into hashed auth ---------- */
async function migrateAuth() {
  if ((await store.usersCount()) > 0) return;
  let seed = DEFAULT_USERS;
  try { const st = await store.getState(); if (st.data && Array.isArray(st.data.users) && st.data.users.length) seed = st.data.users; } catch (e) {}
  for (const u of seed) {
    if (!u.username) continue;
    await store.putUser({ username: String(u.username).toLowerCase(), name: u.name || u.username, role: u.role || 'KAM', pass_hash: hashPw(u.password || 'van@2026') });
  }
  console.log('Auth migrated: ' + seed.length + ' users (passwords hashed).');
}

/* ---------- auth middleware ---------- */
/* PLATFORM, 27 Sept 2026 (Tahir: leavers are switched off, never deleted). The usernames
   whose login is switched off (auth_users.active = 0), held in memory so this check costs
   nothing on each request. Loaded at boot and kept current by the switch-off route. Only
   an explicit switch-off ever puts a name here; every other account passes exactly as
   before. A token already issued to a switched-off person stops working at once. */
const switchedOff = new Set();
let emailSvc = null;   // company email and password reset by email (platform-email.js), set where it is mounted below
let pwState = null;    // everyone chooses a new password once; an administrator-set one is only a way in (platform-pwstate.js)
const SWITCHED_OFF_MSG = 'This account has been switched off. Ask your System Administrator.';
function auth(req, res, next) {
  const p = readToken((req.headers.authorization || '').replace(/^Bearer /, ''));
  if (!p) return res.status(401).json({ error: 'unauthorized' });
  if (switchedOff.has(String(p.u || '').toLowerCase())) return res.status(401).json({ error: SWITCHED_OFF_MSG });
  // PLATFORM 5 Dec 2026: only when EMAIL_GATE=enforce, after the last date, a login with no confirmed company email is
  // refused by the apps (platform-email.js). The person's own page and People and access stay open. Off by default.
  if (emailSvc && emailSvc.blocks(p.u, req.originalUrl || req.url)) return res.status(401).json({ error: emailSvc.BLOCK_MSG, code: 'EMAIL_NOT_CONFIRMED' });
  // PLATFORM 5 Dec 2026 (Tahir: everyone chooses a new password once, and is signed out once on that day): a login that
  // must choose is not answered by the apps until it has (platform-pwstate.js). Needs migration P004; off without it.
  if (pwState && pwState.blocks(p.u, req.originalUrl || req.url)) return res.status(401).json({ error: pwState.BLOCK_MSG, code: 'PASSWORD_CHANGE_NEEDED' });
  req.user = p;
  reqCtx.run({ actor: p.u, path: req.originalUrl || req.url || '' }, next);
}
/* PLATFORM, 25 Sept 2026 (Tahir's ruling R2): the platform administrator is a grant of
   its own - user_module_roles (module 'platform', role 'admin'). 21 Oct 2026: called
   System Administrator, and the only access power; the O2S COO role in the token no
   longer counts (except in local-file mode, where there is no role table). */
async function admin(req, res, next) {
  try {
    if (!req.user) return res.status(403).json({ error: 'admin only' });
    // Tahir, 21 Oct 2026: the System Administrator holds all access power; COO is an ordinary role. Only local-file mode (no database, development only) has no role table, so there the O2S COO stands in.
    if (!pdq && req.user.r === 'COO') return next();
    if (pdq && await isPlatformAdmin(req.user.u)) return next();
    return res.status(403).json({ error: 'admin only' });
  } catch (e) { res.status(500).json({ error: String(e) }); }
}
const stripUsers = (d) => { if (d && typeof d === 'object') { const o = { ...d }; delete o.users; return o; } return d; };


/* ---------- routes ---------- */
app.get('/api/health', (req, res) => res.json({ ok: true }));

/* FIX C1 — sign-in throttle. Ten failures per username per fifteen minutes, then a cool-off.
   In-memory is deliberate: one process, and a restart clearing it is an acceptable trade. */
const LOGIN_MAX = 10, LOGIN_WINDOW_MS = 15 * 60 * 1000;
const loginFails = new Map(); // username -> { n, first }
function loginBlockedFor(u) {
  const e = loginFails.get(u);
  if (!e) return 0;
  if (Date.now() - e.first > LOGIN_WINDOW_MS) { loginFails.delete(u); return 0; }
  return e.n >= LOGIN_MAX ? Math.ceil((LOGIN_WINDOW_MS - (Date.now() - e.first)) / 60000) : 0;
}
function noteLoginFail(u) {
  const e = loginFails.get(u);
  if (!e || Date.now() - e.first > LOGIN_WINDOW_MS) loginFails.set(u, { n: 1, first: Date.now() });
  else e.n++;
}
setInterval(() => { const now = Date.now(); for (const [k, v] of loginFails) if (now - v.first > LOGIN_WINDOW_MS) loginFails.delete(k); }, 60000).unref();

app.post('/api/login', async (req, res) => {
  try {
    const u = String((req.body && req.body.username) || '').trim().toLowerCase();
    const p = String((req.body && req.body.password) || '');
    const mins = loginBlockedFor(u);
    if (mins) return res.status(429).json({ error: 'Too many failed sign-ins for this account. Try again in about ' + mins + ' minute' + (mins === 1 ? '' : 's') + ', or ask your System Administrator to reset the password.' });
    const usr = await store.getUser(u);
    if (!usr || !verifyPw(p, usr.pass_hash)) { noteLoginFail(u); return res.status(401).json({ error: 'Incorrect username or password' }); }
    // PLATFORM 27 Sept: only a login switched off on People and access is refused here.
    if (switchedOff.has(u)) return res.status(403).json({ error: SWITCHED_OFF_MSG });
    loginFails.delete(u);
    // PLATFORM 5 Dec 2026: the password is right, but this login must choose a new one first. No token is given; the
    // launcher's sign-in card then asks for the new password (POST /api/password/renew). O2S's sign-in shows the sentence.
    if (pwState && await pwState.needs(u)) return res.status(403).json({ error: pwState.LOGIN_MSG, code: 'PASSWORD_CHANGE_NEEDED' });
    res.json({ token: makeToken(usr), user: { name: usr.name, username: usr.username, role: usr.role } });
  } catch (e) { res.status(500).json({ error: String(e) }); }
});

/* PLATFORM, 24 Sep 2026 (Tahir: "can users change their password on their own?" - yes, please).
   A signed-in person changes their OWN password: the current one must verify, the new one
   passes the password rule (5 Dec 2026), and the hash is rewritten in place. Nobody can change anyone
   else's here; the COO's reset on People (PUT /api/users) is untouched. */
app.post('/api/me/password', auth, async (req, res) => {
  try {
    const u = String(req.user.u || '').toLowerCase();
    const cur = String((req.body && req.body.current) || '');
    const nw = String((req.body && req.body.password) || '');
    const weak = pwRule.local(nw, { username: u, name: req.user.n });
    if (weak) return res.status(400).json({ error: weak });
    if (nw === cur) return res.status(400).json({ error: 'The new password is the same as the current one.' });
    const usr = await store.getUser(u);
    if (!usr || !verifyPw(cur, usr.pass_hash)) return res.status(401).json({ error: 'The current password is not right.' });
    // The leaked-passwords list is asked only once the current password has proved who is asking.
    if ((await pwRule.breached(nw)) === true) return res.status(400).json({ error: pwRule.MSG.breach });
    await store.putUser({ username: usr.username, name: usr.name, role: usr.role, pass_hash: hashPw(nw) });
    if (pwState) await pwState.chose(u);   // the person chose their own password under the rule
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: String(e) }); }
});

/* PLATFORM, 5 Dec 2026 (Tahir): a company email on every login, confirmed by the person, and password reset by email.
   All of it lives in platform-email.js (tables from migration P003). A broken file is logged and skipped, so it can
   never stop sign-in, the launcher, O2S or C2M. */
/* PLATFORM, 5 Dec 2026 (Tahir): everyone chooses a new password once, from 10 Dec 2026, and a password set by a System
   Administrator must be replaced by the person's own. All of it lives in platform-pwstate.js (table from migration P004).
   A broken file is logged and skipped, so it can never stop sign-in or the apps. */
try { pwState = require('./platform-pwstate')(app, { pdq, store, hashPw, verifyPw, logAccess, loginFails, switchedOff, pwRule, makeToken, loginBlockedFor, noteLoginFail }); }
catch (e) { pwState = null; console.error('Password state not mounted:', e && e.message); }
try { emailSvc = require('./platform-email')(app, { pdq, auth, admin, store, hashPw, verifyPw, logAccess, loginFails, switchedOff, port: PORT, pwChosen: u => (pwState ? pwState.chose(u) : null) }); }
catch (e) { emailSvc = null; console.error('Platform email not mounted:', e && e.message); }

/* ---------- PLATFORM, 25 Sept 2026: ONE WRITER FOR ROLES (Tahir's ruling R1) ----------
   The platform is the only writer of who holds which role. Every route that sets or
   clears a person's role in a module - Manage access on the launcher AND the /api/users
   routes O2S's Users & Access has always called - goes through these two functions, so
   user_module_roles and the module's own column can no longer disagree. Nothing in
   o2s.html changes; an O2S user sees nothing. Each module still owns WHAT its roles are
   (its catalogue) and what they may do; the platform owns WHO holds them. */
const LEGACY_COL = { o2s: 'role' };   // the column O2S reads today; PD's pd_role is no longer written (PD removed 17 Oct 2026)
async function heldRole(username, module) {
  const [r] = await pdq('SELECT role FROM user_module_roles WHERE username=? AND module=?', [username, module]);
  return r[0] ? r[0].role : null;
}
async function setModuleRole(username, module, role) {
  if (!pdq) return;
  const before = await heldRole(username, module);
  await pdq('INSERT INTO user_module_roles (username, module, role) VALUES (?,?,?) ON DUPLICATE KEY UPDATE role=VALUES(role)', [username, module, role]);
  if (LEGACY_COL[module]) await pdq(`UPDATE auth_users SET ${LEGACY_COL[module]}=? WHERE username=?`, [role, username]);
  // PLATFORM 27 Sept: every change of role is written to the access log (no entry when nothing changed).
  if (before !== role) await logAccess({ action: before ? 'role.change' : 'role.grant', subject: username, module, before: before, after: role });
}
async function clearModuleRole(username, module) {
  if (!pdq) return;
  const before = await heldRole(username, module);
  await pdq('DELETE FROM user_module_roles WHERE username=? AND module=?', [username, module]);
  if (LEGACY_COL[module]) await pdq(`UPDATE auth_users SET ${LEGACY_COL[module]}=NULL WHERE username=?`, [username]);
  if (before) await logAccess({ action: 'role.revoke', subject: username, module, before: before, after: null });
}
// Platform administrator (R2): the 'platform'/'admin' grant.
async function isPlatformAdmin(username) {
  if (!pdq) return false;
  // System Administrator = the 'platform'/'admin' grant only (Tahir, 21 Oct 2026: the System Administrator holds all access power; COO is an ordinary role).
  const [rows] = await pdq("SELECT 1 FROM user_module_roles WHERE username=? AND module='platform' AND role='admin' LIMIT 1", [username]);
  return rows.length > 0;
}

/* ---------- PLATFORM, 27 Sept 2026: people, switch-off and the access log ----------
   Tahir's rulings (docs/PLATFORM-DESIGN.md): a person is separate from a login
   (platform_people holds the human, auth_users stays the login and is never restructured);
   an access log from day 1 (platform_access_log, append-only by trigger); leavers are
   switched off, never deleted. Migration P001 creates both tables. Until it is applied,
   everything here quietly does nothing: sign-in, O2S and PD work exactly as before, and
   People and access says the migration is waiting. The checks are cached for 30 seconds,
   so applying the migration on a running server takes effect without a restart. */
let _platTables = null, _platTablesAt = 0;
async function platformTables() {
  if (!pdq) return { people: false, log: false, active: false };
  if (_platTables && Date.now() - _platTablesAt < 30000) return _platTables;
  try {
    const [t] = await pdq("SELECT TABLE_NAME AS t FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME IN ('platform_people','platform_access_log')");
    const [c] = await pdq("SELECT COUNT(*) AS n FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'auth_users' AND COLUMN_NAME IN ('active','id')");
    const names = t.map(r => r.t);
    _platTables = { people: names.includes('platform_people'), log: names.includes('platform_access_log'), active: Number(c[0].n) === 2 };
    _platTablesAt = Date.now();
  } catch (e) { _platTables = { people: false, log: false, active: false }; _platTablesAt = Date.now(); }
  return _platTables;
}
// Where a change came from, for the log: the launcher's People and access, or O2S's Users & Access.
function changeVia(path) {
  path = String(path || '');
  if (path.indexOf('/api/users') === 0) return 'o2s-users';
  if (path.indexOf('/api/platform') === 0) return 'launcher';
  return 'server';
}
/* Write 1 row to the access log. Best effort by design: if the log cannot be written
   (migration not applied, database hiccup) the change itself still stands and the reason
   is printed to the server log, so a logging fault can never stop O2S working. */
async function logAccess(e) {
  try {
    if (!pdq || !(await platformTables()).log) return;
    const ctx = reqCtx.getStore() || {};
    const str = v => (v === undefined || v === null) ? null : (typeof v === 'string' ? v : JSON.stringify(v)).slice(0, 4000);
    await pdq('INSERT INTO platform_access_log (actor, action, subject, module, before_val, after_val, via) VALUES (?,?,?,?,?,?,?)',
      [String(e.actor || ctx.actor || 'unknown').slice(0, 191), e.action, String(e.subject).slice(0, 191), e.module || null, str(e.before), str(e.after), e.via || changeVia(ctx.path)]);
  } catch (err) { console.error('access log write failed (the change itself stands):', err.message); }
}
// Every login gets a person. Accounts created by O2S's Users & Access get theirs here too.
async function ensurePeople() {
  if (!pdq || !(await platformTables()).people) return;
  await pdq("INSERT INTO platform_people (account_id, full_name) SELECT a.id, LEFT(COALESCE(NULLIF(TRIM(a.name), ''), a.username), 150) FROM auth_users a WHERE NOT EXISTS (SELECT 1 FROM platform_people p WHERE p.account_id = a.id)");
}
async function loadSwitchedOff() {
  if (!pdq || !(await platformTables()).active) return;
  const [rows] = await pdq('SELECT username FROM auth_users WHERE active = 0');
  switchedOff.clear();
  rows.forEach(r => switchedOff.add(String(r.username).toLowerCase()));
  console.log('Platform: ' + switchedOff.size + ' switched-off login(s)' + (switchedOff.size ? ': ' + Array.from(switchedOff).join(', ') : '') + '.');
}
const PERSON_TEXT = { full_name: 150, title: 120, department: 80, company: 80 };
function cleanWhatsapp(v) {
  const s = String(v || '').replace(/[\s\-().]/g, '');
  if (!s) return { ok: true, v: null };
  return /^\+?\d{10,15}$/.test(s) ? { ok: true, v: s } : { ok: false, error: 'WhatsApp number: digits only, 10 to 15 of them, with an optional + at the start.' };
}
function cleanEmail(v) {
  const s = String(v || '').trim();
  if (!s) return { ok: true, v: null };
  return (s.length <= 191 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) ? { ok: true, v: s } : { ok: false, error: 'That email address does not look right.' };
}
/* Services for the apps, server side only. Nigehbaan (and any app mounted in this server)
   calls these for nudges, cover and summaries; contacts never go to a browser from here.
   holdersOf: the switched-on holders of 1 role in 1 app. contactsFor: the same details for
   a list of usernames (for seats an app keeps itself). An empty list is an answer, not an
   error: a vacant role returns []. */
function activeSql(alias, tables) { return tables.active ? `COALESCE(${alias}.active, 1) <> 0` : '1=1'; }
async function holdersOf(module, role) {
  if (!pdq) return [];
  const t = await platformTables();
  const [rows] = await pdq(`SELECT a.username, a.name${t.people ? ', pp.title, pp.whatsapp, pp.email' : ''}
    FROM user_module_roles r JOIN auth_users a ON a.username = r.username
    ${t.people ? 'LEFT JOIN platform_people pp ON pp.account_id = a.id' : ''}
    WHERE r.module = ? AND r.role = ? AND ${activeSql('a', t)} ORDER BY a.name`, [module, role]);
  return rows.map(r => ({ username: r.username, name: r.name, title: r.title || null, whatsapp: r.whatsapp || null, email: r.email || null }));
}
async function contactsFor(usernames) {
  const list = (Array.isArray(usernames) ? usernames : []).map(u => String(u).toLowerCase()).filter(Boolean).slice(0, 500);
  if (!pdq || !list.length) return [];
  const t = await platformTables();
  const [rows] = await pdq(`SELECT a.username, a.name${t.people ? ', pp.title, pp.whatsapp, pp.email' : ''}
    FROM auth_users a ${t.people ? 'LEFT JOIN platform_people pp ON pp.account_id = a.id' : ''}
    WHERE a.username IN (${list.map(() => '?').join(',')}) AND ${activeSql('a', t)} ORDER BY a.name`, list);
  return rows.map(r => ({ username: r.username, name: r.name, title: r.title || null, whatsapp: r.whatsapp || null, email: r.email || null }));
}
// Handed to each app module when it is mounted (see ACCESS-MODEL.md). 28 Oct 2026: isSystemAdmin and logAccess, so an
// app's roles service (docs/ROLES-DESIGN.md §4) admits only a System Administrator and writes to the one access log.
const platformServices = { holdersOf, contactsFor, isSystemAdmin: isPlatformAdmin, logAccess };

/* The role catalogue: every module's roles, in that module's own words, read from
   where that module keeps them. O2S: its own store (masters.roles carries name,
   deptId, builtin, archived; masters.roleTitles a title if O2S ever writes one).
   PD: pd-lib. QMS and ComPha: not live yet, so an empty list with live:false - the
   day one publishes a catalogue, Manage access grows a column with no launcher edit.
   A role somebody still holds that a module no longer lists stays selectable and is
   NOT flagged (R5): a role belongs to its module, and the platform never judges it. */
/* C2M (Cost to Margin; Tahir, 17 Oct 2026): its roles are the ROLES list exported by apps/c2m/c2m-routes.js.
   Read only when the app is installed. Without its files C2M is invisible: no column in People and access,
   no role can be granted, nothing mounted. A broken file is logged and skipped. */
const C2M_FILE = path.join(__dirname, 'apps', 'c2m', 'c2m-routes.js');
let C2M_ROLES = {};
try { if (fs.existsSync(C2M_FILE)) C2M_ROLES = require(C2M_FILE).ROLES || {}; } catch (e) { console.error('C2M roles not loaded:', e && e.message); }
const C2M_INSTALLED = Object.keys(C2M_ROLES).length > 0;
const MODULE_LIST = [
  { key: 'o2s', name: 'O2S', live: true },
  ...(C2M_INSTALLED ? [{ key: 'c2m', name: 'C2M', live: true }] : []),
  { key: 'qms', name: 'QMS', live: false }, { key: 'compha', name: 'ComPha', live: false },
];
const O2S_DEPT_NAMES = { commercial: 'Commercial', production: 'Production', quality: 'Quality', 'supply-chain': 'Supply Chain', finance: 'Finance', leadership: 'Leadership' };
async function roleCatalogue() {
  const [held] = await pdq('SELECT DISTINCT module, role FROM user_module_roles');
  const heldIn = (mod, list) => held.filter(h => h.module === mod && !list.some(r => r.key === h.role))
    .forEach(h => list.push({ key: h.role, name: h.role, title: null, department: 'Not filed', archived: false, builtin: false }));
  let o2s = [];
  try {
    const st = await store.getState(); const m = (st && st.data && st.data.masters) || {}; const titles = m.roleTitles || {};
    o2s = (Array.isArray(m.roles) ? m.roles : []).filter(r => r && r.name).map(r => ({
      key: r.name, name: r.name, title: r.title || titles[r.name] || null,
      department: r.deptId ? (O2S_DEPT_NAMES[r.deptId] || String(r.deptId)) : 'Not filed',
      archived: !!r.archived, builtin: !!r.builtin }));
  } catch (e) {}
  heldIn('o2s', o2s);
  /* C2M's roles (piece 1b, 21 Oct 2026): from its own table c2m_role (C2M migration 002), so a role made on C2M's
     Roles screen shows here at once. Until 002 has run, or if the read fails, the 6 roles built into C2M's code. */
  let c2mRoles = [];
  if (C2M_INSTALLED) {
    try {
      const [rows] = await pdq('SELECT role_key, label, builtin FROM c2m_role ORDER BY label');
      c2mRoles = rows.map(r => ({ key: r.role_key, name: r.label, title: null, department: 'C2M', archived: false, builtin: !!r.builtin }));
    } catch (e) {
      if (!isNoTable(e)) console.error('C2M roles: c2m_role could not be read, showing the built-in roles:', e && e.message);
      c2mRoles = Object.keys(C2M_ROLES).map(k => ({ key: k, name: (C2M_ROLES[k] || {}).label || k, title: null, department: 'C2M', archived: false, builtin: true }));
    }
  }
  heldIn('c2m', c2mRoles);
  const byKey = { o2s, c2m: c2mRoles };
  const modules = MODULE_LIST.map(m => ({ key: m.key, name: m.name, live: m.live, roles: byKey[m.key] || [] }));
  modules.push({ key: 'platform', name: 'Platform', live: true, roles: [{ key: 'admin', name: 'System Administrator', title: null, department: 'Platform', archived: false, builtin: true }] });
  return modules;
}

// Platform identity: who you are + which modules you may enter. Drives the launcher's tiles and each module's access.
// Reads the authoritative user_module_roles table (seeded from today's role/pd_role by runPlatformMigration).
app.get('/api/me', auth, async (req, res) => {
  try {
    let modules = [];
    if (pdq) {
      // user_module_roles is the single source of truth for ACCESS (which modules you may enter).
      const [rows] = await pdq('SELECT module, role FROM user_module_roles WHERE username=?', [req.user.u]);
      modules = rows.map(r => ({ module: r.module, role: r.role }));
    } else if (req.user.r) {
      modules = [{ module: 'o2s', role: req.user.r }]; // file-store fallback (no relational table)
    }
    const o2s = modules.find(m => m.module === 'o2s');
    // System Administrator: the 'platform'/'admin' grant only (Tahir, 21 Oct 2026: the System Administrator holds all access power; COO is an ordinary role). The name isCOO is kept for the launcher's code.
    const isCOO = modules.some(m => m.module === 'platform' && m.role === 'admin') || (!pdq && !!(o2s && o2s.role === 'COO'));
    // Which apps this person may administer: a System Administrator all, nobody else any (Tahir, 28 Oct 2026: app admin removed).
    const adminModules = isCOO ? REAL_MODULES.slice() : [];
    // PLATFORM 27 Sept: the person's title, when People and access has one (additive; null otherwise).
    let title = null;
    try { if ((await platformTables()).people) { const [t] = await pdq('SELECT pp.title FROM platform_people pp JOIN auth_users a ON a.id = pp.account_id WHERE a.username = ?', [req.user.u]); title = t[0] ? t[0].title || null : null; } } catch (e) {}
    // PLATFORM 5 Dec 2026 (My page): the name C2M gives the person's role (O2S's role key is already its name), and the
    // person's own company email and whether it is confirmed. Both additive; a fault in either leaves the rest as it was.
    try { const c = modules.find(m => m.module === 'c2m'); if (c && C2M_INSTALLED) { const [l] = await pdq('SELECT label FROM c2m_role WHERE BINARY role_key = ? LIMIT 1', [c.role]); c.roleName = l[0] ? l[0].label : ((C2M_ROLES[c.role] || {}).label || c.role); } } catch (e) {}
    let account = null;
    try { if (emailSvc) account = await emailSvc.status(req.user.u); } catch (e) { console.error('/api/me account:', e && e.message); }
    // PLATFORM 5 Dec 2026: has this login chosen its own password under the rule yet (additive; null when not switched on).
    let passwordState = null;
    try { if (pwState) { const ps = await pwState.state(req.user.u); if (ps.on) passwordState = { from: ps.from, started: ps.started, needed: ps.needed, forced: ps.forced, why: ps.why, chosenAt: ps.chosenAt }; } } catch (e) { console.error('/api/me passwordState:', e && e.message); }
    res.json({ username: req.user.u, name: req.user.n, title, o2sRole: o2s ? o2s.role : null, platformAdmin: isCOO, modules, adminModules, account, passwordState });
  } catch (e) { res.status(500).json({ error: String(e) }); }
});

/* ---------- Platform access admin (COO): assign / revoke module roles. Dual-write: user_module_roles + the legacy column,
   so O2S (auth_users.role) and PD (auth_users.pd_role) keep reading their columns unchanged. ---------- */
/* C2M role lookup (piece 1b, 21 Oct 2026; independent review the same day). Returns { key, builtin } when C2M has
   exactly this role (same capitals: "CFO" is not "cfo"), else null. Source: C2M's table c2m_role. ONLY if that table
   is missing (C2M migration 002 not run yet) C2M's 6 built-in roles; any other read error is thrown, not hidden. */
const isNoTable = e => !!e && (e.code === 'ER_NO_SUCH_TABLE' || e.errno === 1146);
async function c2mRole(role) {
  if (!C2M_INSTALLED || !role) return null;
  try {
    const [r] = await pdq('SELECT role_key, builtin FROM c2m_role WHERE BINARY role_key = ? LIMIT 1', [role]);
    return r[0] ? { key: r[0].role_key, builtin: !!r[0].builtin } : null;
  } catch (e) {
    if (isNoTable(e)) return Object.prototype.hasOwnProperty.call(C2M_ROLES, role) ? { key: role, builtin: true } : null;
    throw e;
  }
}
async function validModuleRole(module, role) {
  if (!role) return false;
  if (module === 'o2s') return true; // O2S owns its catalogue (Admin -> Roles); a role created there is grantable at once
  if (module === 'platform') return role === 'admin';
  if (module === 'c2m') return !!(await c2mRole(role)); // C2M's own table c2m_role (piece 1b, 21 Oct 2026)
  return false; // qms/compha not built yet
}
const REAL_MODULES = ['o2s'].concat(C2M_INSTALLED ? ['c2m'] : []);
// Load a caller's platform-admin capabilities fresh from the DB (roles/admin can change between logins).
async function loadAdminCaps(username) {
  const isCOO = await isPlatformAdmin(username);
  // isCOO keeps its name: it means "System Administrator". Tahir, 28 Oct 2026: the System Administrator alone creates
  // roles, sets their rights and assigns them; app admin is removed, so nobody else administers any app.
  return { isCOO, adminModules: isCOO ? REAL_MODULES.slice() : [] };
}
// Gate for access administration: a System Administrator only (28 Oct 2026). Caps land on req.adminCaps.
async function accessAdmin(req, res, next) {
  if (!pdq) return res.status(503).json({ error: 'Platform access admin needs DATABASE_URL (relational store).' });
  try {
    const caps = await loadAdminCaps(req.user.u);
    if (!caps.isCOO) return res.status(403).json({ error: 'Only a System Administrator can manage people and access.' });
    req.adminCaps = caps;
    next();
  } catch (e) { res.status(500).json({ error: String(e) }); }
}
// Every module's roles in its own words (see roleCatalogue). Manage access draws its columns from this.
app.get('/api/platform/catalogue', auth, accessAdmin, async (req, res) => {
  try { res.json({ modules: await roleCatalogue(), caps: req.adminCaps }); } catch (e) { res.status(500).json({ error: String(e) }); }
});
// The admin grid: every user + their module roles (+ which modules each person administers).
app.get('/api/platform/users', auth, accessAdmin, async (req, res) => {
  try {
    // PLATFORM 27 Sept: each row also carries the person (title, department, company) and whether the
    // login is switched on. WhatsApp and email go to the platform administrator only.
    const t = await platformTables();
    try { await ensurePeople(); } catch (e) { console.error('ensurePeople:', e.message); }
    const [users] = await pdq(`SELECT a.username, a.name${t.active ? ', a.active' : ''}${t.people ? ', pp.person_id, pp.title, pp.department, pp.company, pp.whatsapp, pp.email' : ''}
      FROM auth_users a ${t.people ? 'LEFT JOIN platform_people pp ON pp.account_id = a.id' : ''} ORDER BY a.username`);
    const seeContacts = !!req.adminCaps.isCOO;
    const [roles] = await pdq('SELECT username, module, role FROM user_module_roles');
    const byUser = {};
    roles.forEach(r => { (byUser[r.username] = byUser[r.username] || {})[r.module] = r.role; });
    // O2S role options = O2S's master roles list (from app_state) UNION roles already assigned,
    // so a newly-created O2S role shows up in the grid even before anyone holds it.
    let masterRoles = [];
    try { const st = await store.getState(); const rs = st && st.data && st.data.masters && st.data.masters.roles; if (Array.isArray(rs)) masterRoles = rs.filter(r => r && !r.archived).map(r => r.name); } catch (e) {}
    const [o2sRoleRows] = await pdq("SELECT DISTINCT role FROM auth_users WHERE role IS NOT NULL AND role <> ''");
    const o2sRoles = Array.from(new Set(masterRoles.concat(o2sRoleRows.map(r => r.role)))).filter(Boolean).sort();
    // PLATFORM 5 Dec 2026: each login's company email and whether the person has confirmed it (System Administrator only).
    let mail = null; try { if (emailSvc && seeContacts) mail = await emailSvc.byUsername(); } catch (e) { console.error('users email:', e && e.message); }
    let mailInfo = null; try { if (emailSvc) { const st = await emailSvc.status(req.user.u); mailInfo = { tables: st.tables, mail: st.mail, lastDate: st.lastDate, gate: st.gate, domains: st.domains }; } } catch (e) {}
    // PLATFORM 5 Dec 2026: which logins still have to choose their own password ('rule' = not yet chosen under the
    // password rule, 'admin' = set by an administrator). System Administrator only; absent until migration P004.
    let due = null; try { if (pwState && seeContacts) due = await pwState.dueMap(); } catch (e) { console.error('users password state:', e && e.message); }
    let pwInfo = null; try { if (pwState && due) { const ps = await pwState.state(req.user.u); pwInfo = { from: ps.from, started: ps.started }; } } catch (e) {}
    res.json({
      passwordChange: pwInfo,
      users: users.map(u => Object.assign({ username: u.username, name: u.name, modules: byUser[u.username] || {} },
        due ? { passwordDue: due[u.username] || null } : {},
        { active: t.active ? Number(u.active) !== 0 : true },
        t.people ? { personId: u.person_id || null, title: u.title || null, department: u.department || null, company: u.company || null } : {},
        (t.people && seeContacts) ? { whatsapp: u.whatsapp || null, email: u.email || null } : {},
        mail ? { loginEmail: (mail[u.username] || {}).email || null, loginEmailPending: (mail[u.username] || {}).pendingEmail || null, loginEmailConfirmedAt: (mail[u.username] || {}).confirmedAt || null } : {})),
      loginEmail: mailInfo,
      platform: { people: t.people, log: t.log, switchOff: t.active },
      o2sRoles: o2sRoles,
      caps: req.adminCaps
    });
  } catch (e) { res.status(500).json({ error: String(e) }); }
});
// Set/replace a user's role in a module (dual-write). System Administrator only (accessAdmin).
app.post('/api/platform/access', auth, accessAdmin, async (req, res) => {
  try {
    const username = String((req.body && req.body.username) || '').trim().toLowerCase();
    const module = String((req.body && req.body.module) || '').trim().toLowerCase();
    const role = String((req.body && req.body.role) || '').trim();
    if (!username || !module) return res.status(400).json({ error: 'username and module required' });
    // 10 Sept 2026 — "invalid" is one of the eleven words PD bans from anything a
    // person can read (apps/pd/docs/model/RECLASSIFICATION-RULES.md §6). This is
    // platform code, not PD code, but the message lands on a PD screen. Reworded;
    // no behaviour change. Tahir's ruling: the word now, the rest of server.js as
    // its own piece of work with its own test pass.
    if (!(await validModuleRole(module, role))) return res.status(400).json({ error: 'The ' + module.toUpperCase() + ' module has no role called "' + role + '".' });
    const [ex] = await pdq('SELECT username FROM auth_users WHERE username=?', [username]);
    if (!ex[0]) return res.status(404).json({ error: 'no such user' });
    await setModuleRole(username, module, role);
    res.json({ ok: true, username, module, role });
  } catch (e) { res.status(500).json({ error: String(e) }); }
});
// Revoke a user's access to a module (dual-write). System Administrator only (accessAdmin).
app.delete('/api/platform/access', auth, accessAdmin, async (req, res) => {
  try {
    const username = String((req.body && req.body.username) || '').trim().toLowerCase();
    const module = String((req.body && req.body.module) || '').trim().toLowerCase();
    if (!username || !module) return res.status(400).json({ error: 'username and module required' });
    if (module === 'platform') {
      if (username === String(req.user.u).toLowerCase()) return res.status(400).json({ error: 'You cannot remove your own System Administrator role. Ask another System Administrator.' });
      const [left] = await pdq("SELECT COUNT(DISTINCT r.username) AS n FROM user_module_roles r JOIN auth_users a ON a.username = r.username WHERE r.module='platform' AND r.role='admin' AND COALESCE(a.active,1) <> 0 AND r.username <> ?", [username]);
      if (Number(left[0].n) === 0) return res.status(400).json({ error: 'This is the last System Administrator. Appoint another before removing this one.' });
    }
    await clearModuleRole(username, module);
    res.json({ ok: true, username, module, revoked: true });
  } catch (e) { res.status(500).json({ error: String(e) }); }
});
// Create a user — IDENTITY ONLY, no module access. COO-only. Access is granted afterward in Manage access.
app.post('/api/platform/users', auth, admin, async (req, res) => {
  try {
    if (!pdq) return res.status(503).json({ error: 'Platform user admin needs DATABASE_URL (relational store).' });
    const b = req.body || {};
    const username = String(b.username || '').trim().toLowerCase();
    const name = String(b.name || '').trim();
    const password = String(b.password || '');
    if (!username || !name || !password) return res.status(400).json({ error: 'username, name and password are required' });
    if (!USERNAME_OK.test(username)) return res.status(400).json({ error: USERNAME_MSG });   // 21 Dec 2026: the 1 username rule, 2 to 60 characters (was no upper limit)
    const [ex] = await pdq('SELECT username FROM auth_users WHERE username=?', [username]);
    if (ex[0]) return res.status(409).json({ error: 'that username already exists' });
    const weak = await pwRule.check(password, { username, name });
    if (weak) return res.status(400).json({ error: weak });
    // role and pd_role stay NULL — the account exists but has no module access until granted in Manage access.
    await pdq('INSERT INTO auth_users (username, name, pass_hash, active) VALUES (?,?,?,1)', [username, name, hashPw(password)]);
    if (pwState) await pwState.setByAdmin(username);   // a first password is only a way in: the person chooses their own
    // PLATFORM 27 Sept: the person behind the login, and the log entry.
    try { await ensurePeople(); } catch (e) { console.error('ensurePeople:', e.message); }
    await logAccess({ action: 'account.create', subject: username, after: { name } });
    res.json({ ok: true, username, name });
  } catch (e) { res.status(500).json({ error: String(e) }); }
});
// App admin was removed (Tahir, 28 Oct 2026): the System Administrator alone administers every app. The column
// user_module_roles.is_admin stays in the table, unread. The old address answers so nothing fails silently.
app.post('/api/platform/admin', auth, (req, res) => res.status(410).json({ error: 'App admin was removed on 28 Oct 2026. Only a System Administrator manages access.' }));

/* ---------- PLATFORM, 27 Sept 2026: People and access — the person, the login, the history ----------
   Platform administrator only (the admin gate). Each change writes 1 row to the access log.
   Renaming a USERNAME is not offered anywhere: since 21 Dec 2026 (Tahir, "Refuse rename") a username is fixed for
   the life of the login, because C2M, O2S and the history point at it. Make a new login and switch the old one off. */
async function accountRow(username) {
  const [r] = await pdq('SELECT * FROM auth_users WHERE username=?', [username]);
  return r[0] || null;
}
// Edit a person's details: name, title, department, company, WhatsApp, email.
app.patch('/api/platform/people/:username', auth, admin, async (req, res) => {
  try {
    if (!pdq) return res.status(503).json({ error: 'People and access needs the database.' });
    const t = await platformTables();
    if (!t.people) return res.status(409).json({ error: 'Person details need the platform migration P001 applied to this database first.' });
    const username = String(req.params.username || '').trim().toLowerCase();
    const acc = await accountRow(username);
    if (!acc) return res.status(404).json({ error: 'No login called ' + username + '.' });
    await ensurePeople();
    const [pr] = await pdq('SELECT * FROM platform_people WHERE account_id=?', [acc.id]);
    const person = pr[0];
    if (!person) return res.status(500).json({ error: 'The person for this login could not be found.' });
    const b = req.body || {}, sets = [], vals = [], before = {}, after = {};
    const put = (col, v) => { if ((person[col] || null) !== v) { sets.push(col + '=?'); vals.push(v); before[col] = person[col] || null; after[col] = v; } };
    if (b.name !== undefined) {
      const n = String(b.name || '').trim();
      if (!n) return res.status(400).json({ error: 'A name is needed.' });
      if (n.length > PERSON_TEXT.full_name) return res.status(400).json({ error: 'The name is too long.' });
      put('full_name', n);
    }
    for (const f of ['title', 'department', 'company']) {
      if (b[f] === undefined) continue;
      const v = String(b[f] || '').trim();
      if (v.length > PERSON_TEXT[f]) return res.status(400).json({ error: 'The ' + f + ' is too long.' });
      put(f, v || null);
    }
    if (b.whatsapp !== undefined) { const w = cleanWhatsapp(b.whatsapp); if (!w.ok) return res.status(400).json({ error: w.error }); put('whatsapp', w.v); }
    if (b.email !== undefined) { const m = cleanEmail(b.email); if (!m.ok) return res.status(400).json({ error: m.error }); put('email', m.v); }
    if (!sets.length) return res.json({ ok: true, changed: false });
    await pdq('UPDATE platform_people SET ' + sets.join(', ') + ' WHERE person_id=?', vals.concat([person.person_id]));
    // The login's name is the copy O2S and PD read; kept in step with the person's name.
    if (after.full_name !== undefined) await pdq('UPDATE auth_users SET name=? WHERE id=?', [after.full_name, acc.id]);
    await logAccess({ action: 'person.update', subject: username, before, after });
    res.json({ ok: true, changed: true });
  } catch (e) { res.status(500).json({ error: String(e) }); }
});
// Set a new password for someone else (the person can change their own at /api/me/password).
app.post('/api/platform/people/:username/password', auth, admin, async (req, res) => {
  try {
    if (!pdq) return res.status(503).json({ error: 'People and access needs the database.' });
    const username = String(req.params.username || '').trim().toLowerCase();
    const pw = String((req.body && req.body.password) || '');
    const acc = await accountRow(username);
    if (!acc) return res.status(404).json({ error: 'No login called ' + username + '.' });
    const weak = await pwRule.check(pw, { username, name: acc.name });
    if (weak) return res.status(400).json({ error: weak });
    await pdq('UPDATE auth_users SET pass_hash=? WHERE username=?', [hashPw(pw), username]);
    if (pwState) await pwState.setByAdmin(username);   // the person must choose their own at their next sign-in
    loginFails.delete(username);
    await logAccess({ action: 'account.password_reset', subject: username });   // never the password itself
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: String(e) }); }
});
// Switch a login off (a leaver) or back on. Roles are kept, so switching back on restores them.
app.post('/api/platform/people/:username/active', auth, admin, async (req, res) => {
  try {
    if (!pdq) return res.status(503).json({ error: 'People and access needs the database.' });
    const t = await platformTables();
    if (!t.active) return res.status(409).json({ error: 'This database has no switch-off column on logins.' });
    const username = String(req.params.username || '').trim().toLowerCase();
    const on = !!(req.body && req.body.active);
    const acc = await accountRow(username);
    if (!acc) return res.status(404).json({ error: 'No login called ' + username + '.' });
    const wasOn = Number(acc.active) !== 0;
    if (wasOn === on) return res.json({ ok: true, changed: false, active: on });
    if (!on) {
      if (username === String(req.user.u).toLowerCase()) return res.status(400).json({ error: 'You cannot switch off your own login.' });
      const others = async (sql) => { const [r] = await pdq(sql, [username]); return Number(r[0].n); };
      const isAdm = await isPlatformAdmin(username);
      if (isAdm && await others("SELECT COUNT(DISTINCT r.username) AS n FROM user_module_roles r JOIN auth_users a ON a.username = r.username WHERE (r.module='platform' AND r.role='admin') AND COALESCE(a.active,1) <> 0 AND r.username <> ?") === 0)
        return res.status(400).json({ error: 'This is the last System Administrator. Appoint another before switching this login off.' });
      // The 'last O2S COO' guard was dropped (Tahir, 21 Oct 2026): COO is an ordinary role; only the last System Administrator is protected.
    }
    await pdq('UPDATE auth_users SET active=? WHERE username=?', [on ? 1 : 0, username]);
    if (on) switchedOff.delete(username); else switchedOff.add(username);
    await logAccess({ action: on ? 'account.switch_on' : 'account.switch_off', subject: username, before: { active: wasOn }, after: { active: on } });
    res.json({ ok: true, changed: true, active: on });
  } catch (e) { res.status(500).json({ error: String(e) }); }
});
// A person's history: the last 50 log rows about them.
app.get('/api/platform/people/:username/history', auth, admin, async (req, res) => {
  try {
    if (!pdq || !(await platformTables()).log) return res.json({ rows: [], log: false });
    const username = String(req.params.username || '').trim().toLowerCase();
    const [rows] = await pdq('SELECT at, actor, action, module, before_val, after_val, via FROM platform_access_log WHERE subject=? ORDER BY log_id DESC LIMIT 50', [username]);
    res.json({ rows, log: true });
  } catch (e) { res.status(500).json({ error: String(e) }); }
});
/* Activity: every access change, newest first, for the People and access "Activity" tab (piece B, 21 Oct 2026).
   System Administrator only, like a person's history. Read-only; at most 300 rows. */
app.get('/api/platform/activity', auth, admin, async (req, res) => {
  try {
    if (!pdq || !(await platformTables()).log) return res.json({ rows: [], log: false });
    // 7 Dec 2026: Activity lists access changes; a Preview as of a person is not a change, so it shows only in that person's own history.
    // A preview of a role has no person's history, so it stays here.
    const [rows] = await pdq("SELECT log_id, at, actor, action, subject, module, before_val, after_val, via FROM platform_access_log WHERE NOT (action = 'preview' AND subject NOT LIKE 'role:%') ORDER BY log_id DESC LIMIT 300");
    res.json({ rows, log: true });
  } catch (e) { res.status(500).json({ error: String(e) }); }
});
/* Who holds what: every app's roles with the people holding each, so a vacant role shows.
   Names only; contacts are not part of this view. System Administrator only (28 Oct 2026). */
app.get('/api/platform/holders', auth, accessAdmin, async (req, res) => {
  try {
    const t = await platformTables();
    const cat = await roleCatalogue();
    const [grants] = await pdq(`SELECT r.module, r.role, a.username, a.name${t.active ? ', a.active' : ''} FROM user_module_roles r JOIN auth_users a ON a.username = r.username ORDER BY a.name`);
    const modules = cat.filter(m => m.live).map(m => ({
      key: m.key, name: m.name,
      roles: (m.roles || []).map(r => {
        const holders = grants.filter(g => g.module === m.key && g.role === r.key).map(g => ({ username: g.username, name: g.name, active: t.active ? Number(g.active) !== 0 : true }));
        return { key: r.key, name: r.name, department: r.department || null, archived: !!r.archived, notFiled: r.department === 'Not filed', holders, vacant: !holders.some(h => h.active) };
      }).filter(r => !(r.archived && !r.holders.length))
    }));
    res.json({ modules });
  } catch (e) { res.status(500).json({ error: String(e) }); }
});

app.get('/api/state', auth, async (req, res) => { try { const s = await store.getState(); res.json({ rev: s.rev, data: s.data ? stripUsers(s.data) : null }); } catch (e) { res.status(500).json({ error: String(e) }); } });
// Lightweight change-check: returns ONLY the rev (no data blob). The client polls this and pulls full /api/state only when rev changed.
app.get('/api/rev', auth, async (req, res) => { try { res.json({ rev: await store.getRev() }); } catch (e) { res.status(500).json({ error: String(e) }); } });
/* O2S save safety (2026-12-17c, A3 of the O2S Pending List): apps/o2s/o2s-statesafe.js refuses a body that is not O2S data
   or would remove more than half of the orders (422, nothing written), and keeps hourly copies (24) in o2s_state_history.
   Same guard as the alerts: a broken file is logged and the saves go on as before. */
let o2sStateSafe = null;
try { o2sStateSafe = require('./apps/o2s/o2s-statesafe')({ store, q: pdq }); } catch (e) { console.error('[o2s state] save safety not loaded: ' + e.message); }
app.post('/api/state', auth, async (req, res) => {
  try {
    if (o2sStateSafe) {
      const bad = await o2sStateSafe.check(req.body);
      if (bad) { console.error('[o2s state] save refused: ' + bad); return res.status(422).json({ refused: true, error: bad }); }
      await o2sStateSafe.snapshot(Date.now());
    }
    const h = req.headers['x-base-rev'];
    if (h !== undefined && h !== '' && !isNaN(Number(h))) {
      const out = await store.setStateGuarded(Number(h), stripUsers(req.body));
      if (out.conflict) return res.status(409).json({ conflict: true, rev: out.rev, data: out.data ? stripUsers(out.data) : null });
      if (o2sStateSafe) o2sStateSafe.saved(req.body);
      return res.json({ rev: out.rev });
    }
    const rev = await store.setState(stripUsers(req.body));
    if (o2sStateSafe) o2sStateSafe.saved(req.body);
    res.json({ rev });
  } catch (e) { res.status(500).json({ error: String(e) }); }
});

app.get('/api/users', auth, async (req, res) => { try { res.json(await store.listUsers()); } catch (e) { res.status(500).json({ error: String(e) }); } });
/* O2S, Preview as (Tahir, 7 Dec 2026; platform D-233, O2S D-400): the System Administrator opens O2S as any person or any O2S
   role, read only, in 1 tab. O2S already holds the whole order book in that tab and draws each screen by role, so this route only
   checks who may preview, names the person and their O2S role, and writes 1 line in the access log (at most once in 30 minutes
   for the same administrator and person or role). It saves nothing else. */
const o2sPvLogged = new Map();
app.post('/api/o2s/preview', auth, async (req, res) => {
  try {
    if (!pdq) return res.status(503).json({ error: 'Preview needs the database.' });
    if (!(await isPlatformAdmin(req.user.u))) return res.status(403).json({ error: 'Only a System Administrator can preview another person or role.' });
    const b = req.body || {}, u = String(b.user || '').trim().toLowerCase(), role = String(b.role || '').trim().slice(0, 64);
    let out;
    if (u) {
      const [rows] = await pdq("SELECT a.username, a.name, r.role FROM user_module_roles r JOIN auth_users a ON a.username = r.username WHERE r.username = ? AND r.module = 'o2s'", [u]);
      if (!rows[0] || !rows[0].role) return res.status(404).json({ error: 'That person has no O2S role, so there is no O2S page to preview.' });
      out = { user: rows[0].username, name: rows[0].name || rows[0].username, role: rows[0].role, roleOnly: false, holders: null };
    } else if (role) {
      const [[h]] = await pdq("SELECT COUNT(*) n FROM user_module_roles WHERE module = 'o2s' AND role = ?", [role]);
      out = { user: null, name: role, role, roleOnly: true, holders: Number(h.n) || 0 };
    } else return res.status(400).json({ error: 'Name a person or a role to preview.' });
    const subject = out.user || ('role:' + out.role), k = req.user.u + '|' + subject, t = o2sPvLogged.get(k) || 0;
    if (Date.now() - t >= 30 * 60 * 1000) {
      await logAccess({ actor: req.user.u, action: 'preview', subject, module: 'o2s', after: out.roleOnly ? { role: out.role, holders: out.holders } : { as: out.name, role: out.role }, via: 'preview' });
      o2sPvLogged.set(k, Date.now()); if (o2sPvLogged.size > 500) o2sPvLogged.delete(o2sPvLogged.keys().next().value);
    }
    res.json(out);
  } catch (e) { res.status(500).json({ error: String(e) }); }
});
const USERNAME_OK = /^(?!\.+$)[a-z0-9._-]{2,60}$/;   // not dots alone: '..' could never be reached by an address
const USERNAME_MSG = 'username: letters, numbers, . _ - only (2 to 60 characters)';
const RENAME_MSG = 'A login\'s username cannot be changed. Make a new login on People and access, give it its roles, price lists and email again, and switch this one off.';
const DELETE_MSG = 'Deleting a login was removed on 21 Dec 2026. Switch it off on People and access instead: its history and roles are kept.';
app.post('/api/users', auth, admin, async (req, res) => {
  try {
    const b = req.body || {}; const username = String(b.username || '').trim().toLowerCase();
    if (!b.name || !username || !b.password) return res.status(400).json({ error: 'name, username, password required' });
    // PLATFORM 21 Dec 2026 (audit of 17 Dec): the same username check as People and access (POST /api/platform/users), with a length cap.
    if (!USERNAME_OK.test(username)) return res.status(400).json({ error: USERNAME_MSG });
    if (await store.getUser(username)) return res.status(409).json({ error: 'username exists' });
    const role = b.role || 'KAM';
    // O2S 5 Dec 2026 (S-27): the platform's one password rule, and a password set for someone is only a way in.
    const weak = await pwRule.check(String(b.password), { username, name: b.name });
    if (weak) return res.status(400).json({ error: weak });
    await store.putUser({ username, name: b.name, role, pass_hash: hashPw(b.password) });
    if (pwState) await pwState.setByAdmin(username);
    await setModuleRole(username, 'o2s', role);   // PLATFORM 25 Sept: the one writer (R1)
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: String(e) }); }
});
app.put('/api/users/:username', auth, admin, async (req, res) => {
  try {
    const oldU = String(req.params.username || '').trim().toLowerCase();
    const b = req.body || {}; const newU = String(b.username || oldU).trim().toLowerCase();
    /* PLATFORM 21 Dec 2026 (Tahir: "Refuse rename"; audit of 17 Dec, item 6). A rename moved only the role rows: C2M's
       price-list grants and saved reports, O2S alerts, the access history and the switch-off stayed under the old name,
       and whoever was later given that name inherited them. A username is now fixed for the life of the login. */
    if (newU !== oldU) return res.status(400).json({ error: RENAME_MSG });
    const ex = await store.getUser(oldU); if (!ex) return res.status(404).json({ error: 'not found' });
    if (ex.role === 'COO' && (b.role && b.role !== 'COO')) { const all = await store.listUsers(); if (all.filter(x => x.role === 'COO').length <= 1) return res.status(400).json({ error: 'need at least one COO' }); }
    // O2S 5 Dec 2026 (S-27): a password set here meets the platform's one password rule, and is only a way in.
    if (b.password) { const weak = await pwRule.check(String(b.password), { username: newU, name: b.name || ex.name }); if (weak) return res.status(400).json({ error: weak }); }
    const rec = { username: oldU, name: b.name || ex.name, role: b.role || ex.role, pass_hash: b.password ? hashPw(b.password) : ex.pass_hash };
    await store.putUser(rec);
    if (b.password && pwState) await pwState.setByAdmin(newU);   // newU is oldU here (a rename is refused above)
    // PLATFORM 25 Sept (R1): a role change goes through the one writer.
    if (rec.role) await setModuleRole(oldU, 'o2s', rec.role);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: String(e) }); }
});
/* PLATFORM 21 Dec 2026 (Tahir: "Refuse, switch off"; audit of 17 Dec, item 15). Deleting a login removed it for good,
   wrote nothing to the access history, and left its C2M grants and O2S alerts for whoever was later given the name.
   Leavers are switched off on People and access (ruling of 27 Sept 2026), which keeps the history and the roles. */
app.delete('/api/users/:username', auth, admin, (req, res) => res.status(410).json({ error: DELETE_MSG }));


/* O2S public batch check for van.com.pk (no sign-in, read-only): apps/o2s/public-routes.js.
   Mounted before the /api catch-all below so /api/public/* is answered. */
require('./apps/o2s/public-routes')(app, { store });

/* O2S alerts on laptop and phone (Web Push; Tahir, 16 Oct 2026): apps/o2s/notify-routes.js.
   Mounted only when that file exists, so this platform change can go live before the O2S one.
   Same point as the other app routes: before the /api 404 and the O2S catch-all below, which
   would otherwise answer /o2s/sw.js with the app page. The keys come from the environment
   (VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT); without them the routes say alerts are off. */
{ const o2sNotify = path.join(__dirname, 'apps', 'o2s', 'notify-routes.js');
  /* A broken alerts file must never stop the launcher, PD or O2S from starting: it is logged and skipped. */
  if (fs.existsSync(o2sNotify)) { try { require(o2sNotify)(app, { store, pdq, auth, admin, services: platformServices, express, path, fs }); }
    catch (e) { console.error('O2S alerts not mounted:', e && e.message); } } }
/* O2S roles service for the platform's Roles by app screen (Tahir, 28 Oct 2026, trial; docs/ROLES-DESIGN.md §4):
   apps/o2s/o2s-rolesvc.js claims /api/o2s/rolesvc/* only. Same guard as the alerts: a broken file is logged and skipped. */
{ const o2sRoles = path.join(__dirname, 'apps', 'o2s', 'o2s-rolesvc.js');
  if (fs.existsSync(o2sRoles)) { try { require(o2sRoles)(app, { store, pdq, auth, services: platformServices, path, fs }); }
    catch (e) { console.error('O2S roles service not mounted:', e && e.message); } } }

/* C2M (Cost to Margin; Tahir, 17 Oct 2026): apps/c2m/c2m-routes.js claims /c2m and /api/c2m/* only.
   Mounted only when its roles loaded (C2M_INSTALLED), so the mount and People and access always agree; before
   the /api 404 and the O2S catch-all. It runs wholly on its own small pool (dbPool), never on O2S's connections;
   without one (local-file mode) C2M answers 503 itself and everything else carries on.
   A broken C2M file is logged and skipped: it can never stop the launcher, O2S or PD from starting. */
if (C2M_INSTALLED) { try { require(C2M_FILE)(app, { pdq: dbPool ? (sql, params) => dbPool.execute(sql, params || []) : null, pool: dbPool, auth, path, fs, crypto, services: platformServices }); }
  catch (e) { console.error('C2M not mounted:', e && e.message); } }

const _NOCACHE = 'no-store, no-cache, must-revalidate';
// Shared brand assets (VAN logo + horse-emblem trademark), used by the launcher and every module top bar.
// Cacheable — these are stable files; bump the filename if a logo ever changes.
/* FIX B8b — the catch-all at the bottom answers EVERY unmatched path with the O2S page and
   HTTP 200. That means /robots.txt returns a web page, so anything that checks robots first
   — crawlers, link previews in WhatsApp and Slack, uptime monitors, automated fetchers —
   gets HTML where it expected a text file and gives up. It also means a typo'd API path
   returns a 200 full of HTML instead of an error, which is the most silent way for a bug
   to hide. Both are answered here, before the catch-all. */
app.get('/robots.txt', (req, res) => {
  res.type('text/plain').set('Cache-Control', 'public, max-age=86400').send(
    // The app is behind a login and renders everything client-side, so there is nothing for a
    // crawler to index anyway. The API is closed off explicitly. If you would rather the whole
    // site stayed out of search results, change the last two lines to a single "Disallow: /"
    // — but note that also stops link previews and automated page checks from working.
    'User-agent: *\n' +
    'Disallow: /api/\n' +
    'Allow: /\n'
  );
});
// Any /api path that reached this far matched no route. Say so, in JSON, rather than
// handing the caller a web page with a 200 on it.
app.use('/api', (req, res) => res.status(404).json({ error: 'No such endpoint.' }));

app.use('/assets', express.static(path.join(__dirname, 'assets'), { maxAge: '7d', immutable: false }));
// Front door: the platform launcher.
app.get(['/', '/launcher', '/launcher.html'], (req, res) => { res.set('Cache-Control', _NOCACHE); res.sendFile(path.join(__dirname, 'launcher.html')); });
// PD (Product Development) was removed on 17 Oct 2026 (Tahir): the collaborator's C2L replaces it.
// Its old addresses (the app, its API pages and the public drop box) go to the launcher, never into the O2S catch-all.
app.get(['/drop', '/pd', '/pd/*'], (req, res) => res.redirect(302, '/'));
// Nigehbaan, demo for now (7 Oct 2026; must come before the O2S catch-all). The demo file is kept out of git while
// the repository is public, so where it is missing (Render) the address says so instead of falling into O2S.
app.get(['/nigehbaan', '/nigehbaan/*'], (req, res) => {
  res.set('Cache-Control', _NOCACHE);
  const demo = path.join(__dirname, 'apps', 'nigehbaan', 'nigehbaan-demo.html');
  if (fs.existsSync(demo)) return res.sendFile(demo);
  res.status(503).type('html').send('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nigehbaan</title><body style="font-family:system-ui,sans-serif;max-width:560px;margin:15vh auto;padding:0 16px;color:#1f2937"><h1 style="font-size:1.4rem">Nigehbaan <span lang="ur" dir="rtl">نگہبان</span></h1><p>The demo is not available on this server yet. Nigehbaan is being built.</p><p><a href="/">Back to the launcher</a></p></body>');
});
// O2S app: any other non-API path falls through to it.
/* 30 Dec 2026: the page is about 6.5 MB and was downloaded in full on every open (no-store). Now the browser may keep its
   own copy but must ask before using it: unchanged answers 304 (Express ETag), a new build answers 200. 'private': no
   shared cache keeps it. tests/o2s-page-cache.test.js. */
const _REVALIDATE = 'private, no-cache';
app.get('*', (req, res) => { res.set('Cache-Control', _REVALIDATE); res.sendFile(path.join(__dirname, 'apps', 'o2s', 'o2s.html')); });

/* ---------- Platform migration: user_module_roles — the platform's authoritative user->module->role store ----------
   Additive. Creates the table and seeds it once from today's columns (auth_users.role -> o2s, auth_users.pd_role -> pd).
   Idempotent: PK (username, module) means re-runs and manual/admin edits are never overwritten. The legacy columns
   stay in place (dual-write) so O2S and PD keep reading them unchanged; this table is the platform's read model. */
async function runPlatformMigration() {
  if (!pdq) { console.log('Platform migration skipped — no DATABASE_URL (relational store needed).'); return; }
  await pdq(`CREATE TABLE IF NOT EXISTS user_module_roles (
    username VARCHAR(191) NOT NULL,
    module   VARCHAR(32)  NOT NULL,
    role     VARCHAR(64)  NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (username, module)
  )`);
  await pdq("INSERT IGNORE INTO user_module_roles (username, module, role) SELECT username, 'o2s', role FROM auth_users WHERE role IS NOT NULL AND role <> ''");
  // PD rows are no longer seeded from auth_users.pd_role (PD removed 17 Oct 2026); otherwise they would return on every restart.
  // is_admin: marks a grant as a SUBSYSTEM ADMIN of that module (can manage roles within it).
  // Additive + idempotent — error 1060 (duplicate column) on re-run is expected and ignored.
  try { await pdq("ALTER TABLE user_module_roles ADD COLUMN is_admin TINYINT(1) NOT NULL DEFAULT 0"); } catch (e) { if (e && e.errno !== 1060) console.log('is_admin column add skipped: ' + e.message); }
  // PLATFORM 25 Sept 2026 (R2): the platform administrator as a grant of its own, seeded from the O2S COO rows.
  // 21 Oct 2026 (Tahir, 21 Oct 2026: the System Administrator holds all access power; COO is an ordinary role): seeded ONLY when nobody holds it at all (a fresh database), so a new O2S COO no longer becomes
  // System Administrator on the next restart.
  try {
    const [pa] = await pdq("SELECT COUNT(*) AS n FROM user_module_roles WHERE module='platform' AND role='admin'");
    if (Number(pa[0].n) === 0) await pdq("INSERT IGNORE INTO user_module_roles (username, module, role) SELECT username, 'platform', 'admin' FROM user_module_roles WHERE module='o2s' AND role='COO'");
  } catch (e) { console.log('platform admin seed skipped: ' + e.message); }
  try { const [c] = await pdq('SELECT COUNT(*) AS n FROM user_module_roles'); console.log('Platform migration: user_module_roles ready (' + (c[0] ? c[0].n : '?') + ' rows).'); } catch (e) {}
}

// PLATFORM 27 Sept: load the switched-off logins before the first request. Non-fatal: if it
// fails, nobody is switched off in memory, which is exactly today's behaviour.
const loadSwitchedOffSafe = () => loadSwitchedOff().catch(e => console.error('Platform: switched-off list not loaded:', e.message));
// PLATFORM 21 Dec 2026 (audit of 17 Dec): a database that cannot be reached at startup ends the server with 1 plain line
// (Render then shows it in the log and restarts), not an unhandled error.
store.init().then(migrateAuth).then(runPlatformMigration).then(loadSwitchedOffSafe).then(() => app.listen(PORT, () => console.log('VAN Order Control Tower on port ' + PORT)))
  .catch(e => { console.error('Server not started: ' + ((e && (e.code || e.message)) || e) + (e && e.code && e.message ? ' (' + e.message + ')' : '')); process.exit(1); });

/* PLATFORM · the platform findings of the code audit of 17 Dec 2026, fixed 21 Dec 2026 (Tahir).
 * No database needed: it reads server.js, runs its address reader, and boots the server in local-file
 * mode on a free port. Nothing is written: every call below is refused before any login is read or changed.
 *   node tests/audit17-platform.test.js
 *
 *  1. Renaming a login is refused (PUT /api/users/:username with a different username). Tahir, 21 Dec 2026:
 *     "Refuse rename". A rename moved only the roles; C2M grants and saved reports, O2S alerts, the history
 *     and the switch-off stayed under the old name.
 *  2. Deleting a login is refused (DELETE /api/users/:username): switch it off on People and access instead.
 *     Tahir, 21 Dec 2026: "Refuse, switch off".
 *  3. O2S's add-user route checks the username like People and access does.
 *  4. A database password with @ in it is read correctly.
 *  5. A database that cannot be reached at startup ends the server with 1 clear line, not an unhandled error.
 */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { spawn } = require('child_process');
const ROOT = path.join(__dirname, '..');
let pass = 0, fail = 0; const fails = [];
const ok = (n, c, x) => c ? pass++ : (fail++, fails.push(n + (x ? '  [' + x + ']' : '')));
const srv = fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8').replace(/\r\n/g, '\n');

/* 4. the address reader, run as written in server.js */
const m = srv.match(/function parseMysqlUrl\(url\) \{[\s\S]*?\n\}/);
ok('parseMysqlUrl is in server.js', !!m);
if (m) {
  const parse = new Function(m[0] + '\nreturn parseMysqlUrl;')();
  const a = parse('mysql://root:@127.0.0.1:3306/van_platform');
  ok('blank password (XAMPP) still read', a.user === 'root' && a.password === '' && a.host === '127.0.0.1' && a.port === 3306 && a.database === 'van_platform');
  const b = parse('mysql://jod_user:Pa55word!@db.example.com/jod_db');
  ok('a plain password is read as before, default port 3306', b.user === 'jod_user' && b.password === 'Pa55word!' && b.host === 'db.example.com' && b.port === 3306 && b.database === 'jod_db');
  const c = parse('mysql://u:p@ss@w0rd@db.example.com:3307/d');
  ok('a password with @ in it is read whole', c.user === 'u' && c.password === 'p@ss@w0rd' && c.host === 'db.example.com' && c.port === 3307 && c.database === 'd', JSON.stringify(c));
  const d = parse('mysql://u:a:b%25@h/d');
  ok('a : or % in the password is kept as typed (no decoding, so a working address never changes)', d.password === 'a:b%25' && d.host === 'h');
  let threw = false; try { parse('postgres://x'); } catch (e) { threw = /DATABASE_URL must be/.test(e.message); }
  ok('a wrong address still gives the plain sentence', threw);
}

/* 5. startup */
ok('the startup chain ends with a catch that names the fault and exits', /\.then\(\(\) => app\.listen\([\s\S]*?\)\)\)\s*\.catch\(/.test(srv));
ok('nothing in the store can rename or delete a login any more', !/renameUser|delUser/.test(srv.replace(/\/\/.*$/gm, '')));
ok('People and access and O2S share 1 username rule (2 to 60, not dots alone)', /const USERNAME_OK = \/\^\(\?!\\\.\+\$\)\[a-z0-9\._-\]\{2,60\}\$\/;/.test(srv) && (srv.match(/if \(!USERNAME_OK\.test\(username\)\)/g) || []).length === 2);

const sign = (secret, p) => { const payload = Buffer.from(JSON.stringify(p)).toString('base64url'); return payload + '.' + crypto.createHmac('sha256', secret).update(payload).digest('base64url'); };
const freePort = () => new Promise(res => { const t = require('net').createServer(); t.listen(0, '127.0.0.1', () => { const p = t.address().port; t.close(() => res(p)); }); });
let child = null, out = '';
const stop = () => { try { child && child.kill(); } catch (e) {} };

(async () => {
  /* 1 to 3: local-file mode, a COO token (local-file mode's administrator) */
  const PORT = await freePort(), SECRET = 'audit17-platform-test', BASE = 'http://127.0.0.1:' + PORT;
  child = spawn(process.execPath, ['server.js'], { cwd: ROOT, env: Object.assign({}, process.env, { PORT: String(PORT), DATABASE_URL: '', SESSION_SECRET: SECRET }), stdio: ['ignore', 'pipe', 'pipe'] });
  child.stdout.on('data', d => out += d); child.stderr.on('data', d => out += d);
  let up = false;
  for (let i = 0; i < 40 && !up; i++) { await new Promise(r => setTimeout(r, 250)); try { up = (await fetch(BASE + '/api/health')).ok; } catch (e) {} }
  ok('server starts in local-file mode', up, out.slice(-300));
  if (up) {
    const H = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + sign(SECRET, { u: 'audit17-coo', r: 'COO', n: 'Test', exp: Date.now() + 600000 }) };
    const call = async (method, url, body) => { const r = await fetch(BASE + url, { method, headers: H, body: body ? JSON.stringify(body) : undefined }); let j = {}; try { j = await r.json(); } catch (e) {} return { s: r.status, j }; };

    let r = await call('PUT', '/api/users/audit17-nobody', { username: 'audit17-other', name: 'X' });
    ok('rename: refused with 400 and a sentence that says what to do', r.s === 400 && /cannot be changed/.test(r.j.error || '') && /switch/i.test(r.j.error || ''), r.s + ' ' + JSON.stringify(r.j));
    r = await call('PUT', '/api/users/Audit17-Nobody', { username: 'audit17-nobody', name: 'X' });
    ok('the same username in other capitals is not a rename (reaches the lookup: 404)', r.s === 404, r.s + ' ' + JSON.stringify(r.j));
    r = await call('PUT', '/api/users/audit17-nobody', { name: 'X' });
    ok('no username sent is not a rename (404 for a login that does not exist)', r.s === 404, String(r.s));

    r = await call('DELETE', '/api/users/audit17-nobody');
    ok('delete: refused with 410, says to switch the login off on People and access', r.s === 410 && /switch it off/i.test(r.j.error || '') && /People and access/.test(r.j.error || ''), r.s + ' ' + JSON.stringify(r.j));

    for (const bad of ['a', '..', '...', 'two words', 'x'.repeat(61), 'semi;colon', 'ümlaut']) {
      r = await call('POST', '/api/users', { username: bad, name: 'X', password: 'Strong-pass-2026', role: 'KAM' });
      ok('add user: username "' + bad.slice(0, 12) + '" refused with 400', r.s === 400 && /username/i.test(r.j.error || ''), r.s + ' ' + JSON.stringify(r.j));
    }
  }
  stop();

  /* 5. a database that cannot be reached: 1 clear line, exit code 1 */
  const P2 = await freePort(), dead = await freePort();
  const c2 = spawn(process.execPath, ['server.js'], { cwd: ROOT, env: Object.assign({}, process.env, { PORT: String(P2), DATABASE_URL: 'mysql://nobody:x@127.0.0.1:' + dead + '/nothing', SESSION_SECRET: 'x' }), stdio: ['ignore', 'pipe', 'pipe'] });
  let o2 = ''; c2.stdout.on('data', d => o2 += d); c2.stderr.on('data', d => o2 += d);
  const code = await new Promise(res => { const t = setTimeout(() => { try { c2.kill(); } catch (e) {} res('timeout'); }, 20000); c2.on('exit', c => { clearTimeout(t); res(c); }); });
  ok('unreachable database: the server stops with exit code 1', code === 1, String(code));
  ok('and says why in 1 plain line', /Server not started: /.test(o2), o2.slice(-300));

  console.log('\nPLATFORM audit 17 Dec: ' + pass + ' passed, ' + fail + ' failed');
  fails.forEach(f => console.log('  FAIL  ' + f));
  process.exit(fail ? 1 : 0);
})().catch(e => { stop(); console.error(e); process.exit(1); });

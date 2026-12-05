/* PLATFORM · the one password rule (Tahir, 5 Dec 2026). No database, no network.
 *
 *   node tests/password-rule.test.js
 *
 * Tahir's ruling: at least 8 characters (15 or more, or a phrase of several words, is better); at least 2 of
 * letters / numbers / special characters; commonly guessed passwords and passwords known from data breaches
 * are refused. The rule lives in platform-password.js and is asked wherever the platform sets a password.
 * The leaked-passwords list is an outside service, so here it is played by a stand-in.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const assert = require('assert');
const ROOT = path.join(__dirname, '..');
const P = require(path.join(ROOT, 'platform-password.js'));
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

let passed = 0; const results = [];
async function test(name, fn) { try { await fn(); passed++; results.push('PASS  ' + name); } catch (e) { results.push('FAIL  ' + name + '\n        ' + (e && e.message)); } }
const why = (pw, ctx) => { const m = P.local(pw, ctx); return m === null ? null : Object.keys(P.MSG).find(k => P.MSG[k] === m); };
const who = { username: 'jawad.naseer', name: 'Jawad Naseer' };

(async () => {
  await test('length: fewer than 8 characters is refused, 8 is the least', async () => {
    for (const pw of ['', 'a1', 'abc12', 'ab-12cd']) assert.strictEqual(why(pw), 'short', pw);
    assert.strictEqual(why('ab-12cdx'), null);
    assert.strictEqual(P.MIN, 8);
  });
  await test('kinds: at least 2 of letters, numbers, special characters', async () => {
    for (const pw of ['abcdefgh', 'ABCDefgh', '12345678', '!!!!????']) assert.strictEqual(why(pw), 'kinds', pw);
    for (const pw of ['mango-tree-river', 'mangotree52', '5281-6630-91']) assert.strictEqual(why(pw), null, pw);
  });
  await test('a phrase of several words passes: its spaces count as special characters', async () => {
    for (const pw of ['correct horse battery', 'green tea at 4', 'urea & dap 46', 'pakistan zindabad 47', 'summer rain 2024']) assert.strictEqual(why(pw), null, pw);
  });
  await test('commonly guessed passwords are refused, also with capitals, numbers, signs and the usual swaps', async () => {
    for (const pw of ['Password1', 'password123', 'P@ssw0rd', 'P@ssw0rd!', 'Welcome@123', 'we1come1', 'Admin@1234', 'adm1n@123', 'pakistan786', 'Lahore@1947',
      'qwerty123', 'asdf@1234', 'abcdefg1', '1q2w3e4r', 'a1b2c3d4', 'a12345678', 'aa123456', 'aaaa1111', 'test1234', 'iloveyou2']) assert.strictEqual(why(pw), 'common', pw);
  });
  await test('VAN\'s own words and the old starting password are refused', async () => {
    for (const pw of ['van@2026', 'Vgreen2026', 'vangreen#1', 'welcome@van1', 'O2S@2026!']) assert.strictEqual(why(pw), 'common', pw);
  });
  await test('a password built from the person\'s own name or login name is refused', async () => {
    for (const pw of ['Jawad@123', 'naseer2026', 'jawad.naseer1', 'JawadNaseer#9']) assert.strictEqual(why(pw, who), 'own', pw);
    assert.strictEqual(why('Jawad@123', { username: 'someone.else', name: 'Someone Else' }), null, 'another person\'s name is not this person\'s');
  });
  await test('good passwords pass, including ones in Urdu', async () => {
    for (const pw of ['Mango-Tree-52', 'T9v#rQ2m', 'x7!9#2k4', 'brand-new-1', 'river stone 42', 'پاس ورڈ 2026 ٹیسٹ']) assert.strictEqual(why(pw, who), null, pw);
  });

  // The leaked-passwords list, played by a stand-in that answers as the real one does.
  const sha1 = s => crypto.createHash('sha1').update(s, 'utf8').digest('hex').toUpperCase();
  let asked = [];
  const fake = leaked => async (url, o) => { asked.push({ url, headers: o && o.headers }); const tails = leaked.map(sha1).filter(h => url.endsWith('/' + h.slice(0, 5))).map(h => h.slice(5) + ':42'); return { ok: true, text: async () => ['0018A45C4D1DEF81644B54AB7F969B88D65:1'].concat(tails, ['00D4F6E8FA6EECAD2A3AA415EEC418D38EC:0']).join('\r\n') }; };

  await test('a leaked password is refused; one that is not leaked passes', async () => {
    asked = [];
    assert.strictEqual(await P.breached('Mango-Tree-52', { mode: '', fetch: fake(['Mango-Tree-52']) }), true);
    assert.strictEqual(await P.breached('Mango-Tree-53', { mode: '', fetch: fake(['Mango-Tree-52']) }), false);
    assert.strictEqual(await P.check('Mango-Tree-52', who, { mode: '', fetch: fake(['Mango-Tree-52']) }), P.MSG.breach);
    assert.strictEqual(await P.check('Mango-Tree-53', who, { mode: '', fetch: fake(['Mango-Tree-52']) }), null);
  });
  await test('only 5 characters of the scrambled password ever go out: never the password, never who is asking', async () => {
    asked = [];
    await P.breached('Mango-Tree-52', { mode: '', fetch: fake([]) });
    assert.strictEqual(asked.length, 1);
    const h = sha1('Mango-Tree-52');
    assert.ok(asked[0].url.endsWith('/range/' + h.slice(0, 5)), asked[0].url);
    const sent = JSON.stringify(asked[0]);
    assert.ok(!sent.includes('Mango') && !sent.includes(h.slice(5)) && !/jawad|naseer|van\.com|vgreen/i.test(sent), 'nothing else leaves: ' + sent);
  });
  await test('the leaked list never blocks a password when it cannot be asked: off, unreachable, an error answer, a slow answer', async () => {
    assert.strictEqual(await P.breached('Mango-Tree-52', { mode: 'off', fetch: fake(['Mango-Tree-52']) }), null);
    assert.strictEqual(await P.breached('Mango-Tree-52', { mode: '', fetch: async () => { throw new Error('no network'); } }), null);
    assert.strictEqual(await P.breached('Mango-Tree-52', { mode: '', fetch: async () => ({ ok: false, text: async () => '' }) }), null);
    const slow = (url, o) => new Promise((res, rej) => { o.signal.addEventListener('abort', () => rej(new Error('aborted'))); });
    const t0 = Date.now();
    assert.strictEqual(await P.breached('Mango-Tree-52', { mode: '', fetch: slow, timeoutMs: 200 }), null);
    assert.ok(Date.now() - t0 < 2000, 'it gives up at the time limit');
    assert.strictEqual(await P.check('Mango-Tree-52', who, { mode: '', fetch: async () => { throw new Error('no network'); } }), null, 'and the password is accepted on the other rules');
  });
  await test('a weak password is never sent to the leaked list at all', async () => {
    asked = [];
    assert.strictEqual(await P.check('Password1', who, { mode: '', fetch: fake([]) }), P.MSG.common);
    assert.strictEqual(asked.length, 0);
  });
  await test('no message repeats the password, and nothing in the rule writes to the log', async () => {
    const src = read('platform-password.js');
    assert.ok(!/console\.(log|error|warn)/.test(src), 'the rule file never logs');
    Object.values(P.MSG).forEach(m => assert.ok(!/\$\{|\+ *pw|\+ *p\b/.test(m)));
  });

  await test('the rule is asked at every place the platform sets a password, and the 6-character rule is gone', async () => {
    const server = read('server.js'), email = read('platform-email.js'), launcher = read('launcher.html');
    assert.ok(/require\('\.\/platform-password'\)/.test(server) && /require\('\.\/platform-password'\)/.test(email));
    const route = (src, head) => { const i = src.indexOf(head); assert.ok(i >= 0, 'route not found: ' + head); return src.slice(i, src.indexOf('\n});', i) < 0 ? i + 1800 : src.indexOf('\n});', i)); };
    assert.ok(/pwRule\.local\(nw/.test(route(server, "app.post('/api/me/password'")) && /pwRule\.breached\(nw\)/.test(route(server, "app.post('/api/me/password'")), 'a person\'s own change');
    assert.ok(/pwRule\.check\(password, \{ username, name \}\)/.test(route(server, "app.post('/api/platform/users'")), 'a new login');
    assert.ok(/pwRule\.check\(pw, \{ username, name: acc\.name \}\)/.test(route(server, "app.post('/api/platform/people/:username/password'")), 'a System Administrator setting one');
    assert.ok(/pwRule\.check\(pw, \{ username: t\.username/.test(email), 'the reset by emailed link');
    assert.ok(read('platform-pwstate.js').includes('pwRule.check(nw, { username: u, name: usr.name })'), 'the forced change at sign-in');
    // 5 Dec 2026 (O2S build 2026-12-05a): O2S's 2 older people addresses ask the rule too, and mark the login as set by an administrator.
    assert.ok(route(server, "app.post('/api/users'").includes('pwRule.check(String(b.password), { username, name: b.name })') && route(server, "app.post('/api/users'").includes('pwState.setByAdmin(username)'), "O2S's add a person");
    assert.ok(route(server, "app.put('/api/users/:username'").includes('pwRule.check(String(b.password), { username: newU, name: b.name || ex.name })') && route(server, "app.put('/api/users/:username'").includes('pwState.setByAdmin(newU)'), "O2S's change a person");
    for (const [name, src] of [['server.js', server], ['platform-email.js', email], ['launcher.html', launcher]]) {
      assert.ok(!/length\s*<\s*6\b/.test(src), name + ' still tests for 6 characters');
      assert.ok(!/(at least 6|6 or more) characters|6 or more"/.test(src), name + ' still says 6 characters');
    }
  });
  await test('the launcher tells the person the rule before they type, in all 5 password forms', async () => {
    const launcher = read('launcher.html');
    assert.ok(launcher.includes("var PW_HINT = '8 or more characters, with at least 2 of these 3: letters, numbers, special characters."));
    assert.strictEqual((launcher.match(/pwWeak\(/g) || []).length, 6, '1 definition and 5 forms: Your page, the reset link, the forced change on the sign-in card, a new login, a new password for someone');
    assert.ok(/esc\(PW_HINT\)/.test(launcher) && /class="lgtext pwrule"/.test(launcher));
    assert.strictEqual(P.RULE_TEXT.slice(0, 60), launcher.match(/var PW_HINT = '([^']+)'/)[1].slice(0, 60), 'the launcher and the server say the same rule');
  });

  console.log(results.join('\n'));
  console.log('\n' + passed + ' of ' + results.length + ' passed');
  process.exit(passed === results.length ? 0 : 1);
})();

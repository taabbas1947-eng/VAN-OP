/* PLATFORM · the launcher's Your page, company email and forgot password (5 Dec 2026).
 * A reading test: no server and no database. It pins the parts of launcher.html that the person's own page,
 * the email links and People and access depend on, so a later change cannot drop one unnoticed.
 *   node tests/launcher-mypage.test.js
 */
const fs = require('fs'), path = require('path'), assert = require('assert');
const html = fs.readFileSync(path.join(__dirname, '..', 'launcher.html'), 'utf8');
const srv = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
const mod = fs.readFileSync(path.join(__dirname, '..', 'platform-email.js'), 'utf8');
let passed = 0; const results = [];
function test(name, fn) { try { fn(); passed++; results.push('PASS  ' + name); } catch (e) { results.push('FAIL  ' + name + '\n        ' + e.message); } }
const has = (s, what) => assert.ok(html.includes(s), (what || s) + ' is missing from launcher.html');

test('the page script still parses', () => { const m = html.match(/<script>([\s\S]*?)<\/script>/); assert.ok(m); new Function(m[1]); });
test('Your page is under the ring: the cue, the section and its box', () => {
  has('<a class="mycue" href="#mypage">'); has('<section id="mypage" class="my"'); has('id="myBox"'); has('Your account');
  assert.ok(html.indexOf('id="mypage"') > html.indexOf('id="wheel"'), 'Your page comes after the ring');
  assert.ok(html.indexOf('id="mypage"') < html.indexOf('<footer class="foot">'), 'and before the footer');
});
test('Your page is drawn from /api/me: who you are and your roles, a company email card and a password card', () => {
  ['function renderMy()', 'function myWho(me)', 'function myMail(me)', 'function myPw(me)', 'Your roles', 'Company email', 'Change my password'].forEach(x => has(x));
  has("send('POST', '/api/me/email'"); has("send('POST', '/api/me/password'");
});
/* Your page, option A "status cards" (Tahir, 5 Dec 2026): the 3 drawing functions are run here on made-up people,
   so the page is checked by what it shows, not only by the words in the file. */
const mySrc = html.slice(html.indexOf('      var _me = null, _myNote = null'), html.indexOf('      var MY_KEEP = '));
const tiles = [{ m: 'o2s', c: 'O2S' }, { m: 'c2m', c: 'C2M (Costing)' }, { m: null, c: 'QMS' }];
const fakeDoc = { querySelectorAll: () => tiles.map(t => ({ getAttribute: () => t.m, querySelector: () => ({ textContent: t.c }) })) };
let my = null; try { my = new Function('document', 'esc', 'initials', 'PW_HINT', mySrc + '\nreturn { myWho: myWho, myMail: myMail, myPw: myPw, set: function (k, v) { if (k === "mail") _mailEdit = v; else _pwEdit = v; } };')(
  fakeDoc, s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'), n => String(n).slice(0, 2).toUpperCase(), 'the rule'); } catch (e) { /* the tests below fail, each with its own line */ }
const acct = o => Object.assign({ tables: true, mail: true, ready: true, domains: ['van.com.pk', 'vgreen.com.pk'], lastDate: '2026-12-10', gate: 'launcher', past: false, email: null, confirmedAt: null, confirmedDay: null, pendingEmail: null, locked: false }, o);
const tagOf = h => (h.match(/<span class="my-pill (\w+)">([^<]*)<\/span>/) || []).slice(1).join(':');
test('Your page does not list the systems again: only the roles the person holds, on 1 line', () => {
  const fn = html.slice(html.indexOf('function renderMy()'), html.indexOf('function myShow('));
  assert.ok(!/wheelTiles\(/.test(fn) && !/wheelTiles\(/.test(mySrc), 'the page is not built from the ring\'s tiles');
  ['No access', 'Own sign-in', 'Coming', 'my-row', '_myOpen', '__myToggle'].forEach(x => assert.ok(!mySrc.includes(x) && !fn.includes(x), x + ' is gone'));
  const h = my.myWho({ username: 'majid', name: 'Abdul <Majid>', title: 'Production Manager', modules: [{ module: 'o2s', role: 'Production' }, { module: 'c2m', role: 'viewer', roleName: 'Viewer' }, { module: 'pd', role: 'lab_tech' }, { module: 'platform', role: 'admin' }], platformAdmin: false });
  assert.ok(h.includes('Abdul &lt;Majid&gt;') && !h.includes('<Majid>'), 'the name is escaped');
  assert.ok(h.includes('Username <b>majid</b> · Production Manager'));
  assert.deepStrictEqual((h.match(/<span class="my-role"><b>[^<]*<\/b>[^<]*<\/span>/g) || []).map(x => x.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()), ['O2S Production', 'C2M Viewer'], 'held roles only, by the ring\'s short names; the platform grant is not a system, and an old role in a removed system (PD) is not shown');
  assert.ok(!h.includes('QMS') && !h.includes('__manage()') && h.includes('__signout()'));
  const adm = my.myWho({ username: 't', name: 'T', modules: [{ module: 'platform', role: 'admin' }], platformAdmin: true });
  assert.ok(adm.includes('System Administrator') && adm.includes('__manage()') && !adm.includes('None yet'));
  assert.ok(my.myWho({ username: 'n', name: 'N', modules: [] }).includes('None yet. Ask your System Administrator.'));
});
test('the email card says where the email stands without opening anything (Tahir: "no way to check if I have already registered")', () => {
  my.set('mail', false);
  let h = my.myMail({ account: acct({ email: 'majid@van.com.pk', confirmedAt: '2026-12-04 21:10:00', confirmedDay: '2026-12-05' }) });
  assert.strictEqual(tagOf(h), 'ok:Confirmed'); assert.ok(h.includes('majid@van.com.pk') && h.includes('Confirmed on 5 Dec 2026') && h.includes('Nothing more to do') && h.includes('>Change my email<'));
  assert.ok(!h.includes('id="my_email"'), 'the form is shut until its button is pressed');
  h = my.myMail({ account: acct({ pendingEmail: 'majid@van.com.pk' }) });
  assert.strictEqual(tagOf(h), 'warn:One step left'); assert.ok(h.includes('majid@van.com.pk') && h.includes('>Send the link again<'));
  h = my.myMail({ account: acct({}) });
  assert.strictEqual(tagOf(h), 'warn:Not added yet'); assert.ok(h.includes('No company email is on record') && h.includes('Last date: 10 Dec 2026') && h.includes('>Add my email<'));
  h = my.myMail({ account: acct({ past: true, locked: true }) });
  assert.strictEqual(tagOf(h), 'warn:Needed now'); assert.ok(h.includes('The apps stay closed for this login'));
  h = my.myMail({ account: null });
  assert.strictEqual(tagOf(h), 'no:Not open yet'); assert.ok(h.includes('Nothing for you to do today') && !h.includes('__myMailEdit'));
  h = my.myMail({ account: acct({ mail: false, ready: false, email: 'majid@van.com.pk', confirmedDay: '2026-12-05' }) });
  assert.strictEqual(tagOf(h), 'ok:Confirmed'); assert.ok(h.includes('majid@van.com.pk') && h.includes('Confirmed on 5 Dec 2026') && !h.includes('__myMailEdit'), 'an address already confirmed is still shown as confirmed while email is switched off');
  h = my.myMail({ account: acct({ mail: false, ready: false, pendingEmail: 'majid@van.com.pk' }) });
  assert.strictEqual(tagOf(h), 'no:Not open yet'); assert.ok(h.includes('majid@van.com.pk') && h.includes('not confirmed yet') && !h.includes('__myMailEdit'));
  my.set('mail', true);
  h = my.myMail({ account: acct({ pendingEmail: 'majid@van.com.pk' }) });
  assert.ok(h.includes('id="my_email"') && h.includes('value="majid@van.com.pk"') && h.includes('id="my_emailpw"') && h.includes('__myEmail()') && h.includes('__myMailShut()') && h.includes('@van.com.pk or @vgreen.com.pk'));
  assert.ok(!my.myMail({ account: null }).includes('id="my_email"'), 'no form when email is not open');
  my.set('mail', false);
});
test('the password card says whether a new one is still due, or the day it was chosen', () => {
  my.set('pw', false);
  let h = my.myPw({ passwordState: { from: '2026-12-10', started: false, needed: true, forced: false, why: 'rule', chosenAt: null } });
  assert.strictEqual(tagOf(h), 'warn:Due before 10 Dec 2026'); assert.ok(h.includes('>Choose a new password<') && !h.includes('id="my_pwcur"'));
  h = my.myPw({ passwordState: { from: '2026-12-10', started: false, needed: false, forced: false, why: null, chosenAt: '2026-12-05' } });
  assert.strictEqual(tagOf(h), 'ok:Chosen on 5 Dec 2026'); assert.ok(h.includes('Nothing more to do') && h.includes('>Change my password<'));
  h = my.myPw({ passwordState: null });
  assert.strictEqual(tagOf(h), '', 'no tag when the server does not say'); assert.ok(h.includes('>Change my password<'));
  my.set('pw', true);
  h = my.myPw({ passwordState: null });
  ['id="my_pwcur"', 'id="my_pwnew"', 'id="my_pwrep"', 'id="my_pwbtn"', '__myPw()', '__myPwShut()', 'the rule', 'Forgot it?'].forEach(x => assert.ok(h.includes(x), x));
  my.set('pw', false);
});
test('the notes beside the greeting still reach the cards, and a redraw keeps what was typed', () => {
  has("onclick=\"__myGo(\\'me\\')\""); has('onclick="__pwGo()"'); has("myShow('my_mail', 'my_email')"); has("myShow('my_pw', 'my_pwcur')");
  has("var MY_KEEP = ['my_email', 'my_emailpw', 'my_pwcur', 'my_pwnew', 'my_pwrep'];");
  has("_pwEdit = false; _pwNote = 'Password changed. Use the new one next time you sign in.'");
});
test('sign-in card: Forgot password, the forgot form and the new-password form', () => {
  has('Forgot password?'); has('id="fgForm"'); has('id="rsForm"'); has("send('POST', '/api/password/forgot'"); has("send('POST', '/api/password/reset/check'"); has("send('POST', '/api/password/reset'");
});
test('a link from an email: the token leaves the address bar at once and is posted, never fetched by GET', () => {
  has("q.get('confirm')"); has("q.get('reset')"); has("history.replaceState(null, '', location.pathname)"); has("send('POST', '/api/email/confirm'");
  assert.ok(!/app\.get\('\/api\/(email|password)/.test(mod), 'no GET route acts on a token');
});
test('a confirm link only asks: the email is confirmed by the button, never by opening the page', () => {
  has('id="cfForm"'); has('Yes, confirm this email'); has("send('POST', '/api/email/confirm/check'");
  const bootFn = html.slice(html.indexOf('async function boot()'), html.indexOf('function focusUser()'));
  assert.ok(/if \(_link\.confirm\) return openConfirm\(_link\.confirm\);/.test(bootFn) && !/\/api\/email\/confirm'/.test(bootFn), 'boot only opens the card');
  const openFn = html.slice(html.indexOf('async function openConfirm(token)'), html.indexOf('window.__confirmMail'));
  assert.ok(!/'\/api\/email\/confirm',/.test(openFn), 'opening the card posts the check only');
  const pressFn = html.slice(html.indexOf('window.__confirmMail'), html.indexOf('window.__confirmSkip'));
  assert.ok(/send\('POST', '\/api\/email\/confirm', \{token: _confirmTok\}\)/.test(pressFn), 'the button confirms');
  has('<meta name="referrer" content="strict-origin">');
  assert.ok(/setTok\(j\.token\); lgNote\(''\); _bootNote = null;/.test(html), 'a note from a link never reaches the next person who signs in');
});
test('the last date: a locked login cannot open a granted app from the launcher, and is told why', () => {
  has('me.account && me.account.locked'); has('Confirm your company email first'); has("data-lockwhy"); has('Email not confirmed');
});
test('People and access: who has not confirmed, the email on the person, and Remove', () => {
  has("chip('mail', 'Email not confirmed'"); has('Company email for sign-in'); has('__pmailrm'); has("'/email'");
  ['email.add', 'email.confirm', 'email.remove', 'account.reset_request', 'account.password_reset_email'].forEach(a => has("'" + a + "'", 'history sentence for ' + a));
});
test('People and access keeps every control it had (the paper look changed colours only)', () => {
  ['id="paTabPeople"', 'id="paTabRoles"', 'id="paTabActivity"', 'id="pp_add"', 'id="pp_q"', 'id="pp_chips"', 'id="pp_list"', 'id="pp_panel"', 'id="paneRoles"', 'id="paneActivity"', '__psave(', '__pdsave()', '__ppw()', '__pactive(', '__pcreate()'].forEach(x => has(x));
  assert.ok(!/#0e3550|#0d5994/i.test(html.slice(html.indexOf('People and access, piece B'), html.indexOf('</style>'))), 'no navy left in the People and access styles');
});
test('the server mounts the email module safely and keeps /api/me additive', () => {
  assert.ok(/try \{ emailSvc = require\('\.\/platform-email'\)/.test(srv), 'mounted inside try');
  assert.ok(srv.includes("emailSvc && emailSvc.blocks("), 'the lock is asked of the module');
  assert.ok(srv.includes('modules, adminModules, account, passwordState }'), '/api/me still carries everything it did, plus account and passwordState');
  assert.ok(srv.includes('why: ps.why, chosenAt: ps.chosenAt }') && mod.includes('out.confirmedDay = '), 'and the 2 days Your page shows: password chosen, email confirmed');
  assert.ok(/GATE = \[.*\]\.includes\(.*\) \? .* : 'launcher'/.test(mod), 'the server-side lock is off unless EMAIL_GATE=enforce');
});

console.log(results.join('\n')); console.log('\n' + passed + ' of ' + results.length + ' passed');
process.exit(passed === results.length ? 0 : 1);

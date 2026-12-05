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
test('Your page is under the ring: the cue, the section and its rows', () => {
  has('<a class="mycue" href="#mypage">'); has('<section id="mypage" class="my"'); has('id="myRows"'); has('Your work at VAN');
  assert.ok(html.indexOf('id="mypage"') > html.indexOf('id="wheel"'), 'Your page comes after the ring');
  assert.ok(html.indexOf('id="mypage"') < html.indexOf('<footer class="foot">'), 'and before the footer');
});
test('Your page is drawn from /api/me and the tiles: role, what it is for, details, email, password', () => {
  ['function renderMy()', 'function myAccount(me)', 'wheelTiles().forEach', 'Your role', 'What it lets you do', 'Your details and sign-in', 'Company email', 'Change my password'].forEach(x => has(x));
  has("send('POST', '/api/me/email'"); has("send('POST', '/api/me/password'");
});
test('the open-row class is not the gold Open button\'s class', () => { assert.ok(!/my-row' \+ \(open \? ' open'/.test(html)); has(".my-row.opened .my-chev"); });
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
  assert.ok(/GATE = \[.*\]\.includes\(.*\) \? .* : 'launcher'/.test(mod), 'the server-side lock is off unless EMAIL_GATE=enforce');
});

console.log(results.join('\n')); console.log('\n' + passed + ' of ' + results.length + ' passed');
process.exit(passed === results.length ? 0 : 1);

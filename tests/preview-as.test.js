/* PLATFORM · Preview as in People and access (Tahir, 7 Dec 2026; C2M D-233, O2S D-400).
 * A reading test: no server and no database. The System Administrator opens a person's O2S or C2M page (?preview=<username>)
 * or a role's (?previewRole=<role key>) in a new tab, read only, 30 minutes; the person's history says so.
 * It also pins the contract with the 2 apps: the same address words, and each app checks the administrator itself.
 *   node tests/preview-as.test.js
 */
const fs = require('fs'), path = require('path'), assert = require('assert');
const R = p => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const html = R('launcher.html'), srv = R('server.js'), c2mJs = R('apps/c2m/c2m.js'), c2mR = R('apps/c2m/c2m-routes.js'), o2s = R('apps/o2s/o2s.html');
let passed = 0; const results = [];
function test(name, fn) { try { fn(); passed++; results.push('PASS  ' + name); } catch (e) { results.push('FAIL  ' + name + '\n        ' + e.message); } }
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

test('the page script still parses', () => { const m = html.match(/<script>([\s\S]*?)<\/script>/); assert.ok(m); new Function(m[1]); });
test('the 2 apps that can be previewed, and where they live', () => assert.ok(/var PREVIEW_APPS = \{o2s: '\/o2s', c2m: '\/c2m'\};/.test(html)));

const person = html.slice(html.indexOf('// Preview as (Tahir, 7 Dec 2026): see this person'), html.indexOf("if (isCOO && !p0.people)"));
test('a person: a Preview as section, only for the System Administrator', () => {
  assert.ok(person.length > 200, 'the section is in renderPerson'); assert.ok(/^\/\/[^\n]*\n\s*if \(isCOO\) \{/.test(person), 'only when isCOO (the System Administrator)');
});
const draw = (modules, who, o) => { o = o || {}; return new Function('isCOO', '_adm', 'u', 'who', 'esc', 'PREVIEW_APPS', 'off', 'dirty', 'window', 'var h = "";\n' + person.replace(/^\/\/[^\n]*\n/, '') + '\nreturn h;')(
  true, { cols: [{ key: 'o2s', label: 'O2S' }, { key: 'c2m', label: 'C2M' }, { key: 'platform', label: 'System Administrator' }] }, { username: o.user || 'himayat', modules }, who, esc, { o2s: '/o2s', c2m: '/c2m' }, !!o.off, !!o.dirty, { _meUser: 'tahir' }); };
test('a button per app the person has a role in, opening a new tab with ?preview=<login>', () => {
  const h = draw({ o2s: 'QC Manager', c2m: 'qc', platform: '' }, 'Himayat <H>');
  const a = h.match(/<a [^>]*>[^<]*<\/a>/g) || [];
  assert.strictEqual(a.length, 2, 'O2S and C2M: ' + a.join(' '));
  assert.ok(/href="\/o2s\?preview=himayat"/.test(a[0]) && /href="\/c2m\?preview=himayat"/.test(a[1]), 'the addresses');
  assert.ok(a.every(x => /target="_blank" rel="noopener"/.test(x)), 'a new tab');
  assert.ok(/Preview O2S as Himayat &lt;H&gt;/.test(h) && !h.includes('<H>'), 'the name is escaped');
  assert.ok(/read only and ends by itself after 30 minutes\. Each preview is written in the access log; Himayat &lt;H&gt; is not told\./.test(h), 'says what it is');
  assert.ok(/The one-time pages a person sees at sign-in \(a brief to read and sign, a role page to sign, What changed\) are not shown\./.test(h) && !/exactly/.test(h), 'and what it does not show');
});
test('only the apps the person holds a role in', () => {
  const h = draw({ o2s: 'KAM' }, 'Ali'); assert.ok(/\/o2s\?preview=himayat/.test(h) && !/\/c2m\?/.test(h));
  const n = draw({ platform: 'admin' }, 'Nobody'); assert.ok(!/<a /.test(n) && /has no O2S or C2M role, so there is no page to preview\./.test(n));
});
test('the administrator himself gets no button; a switched-off person and unsaved changes are named', () => {
  const me = draw({ o2s: 'COO', c2m: 'coo' }, 'Tahir Abbas', { user: 'tahir' }); assert.ok(!/<a /.test(me) && /This is you\. Open the apps as yourself\./.test(me), 'no preview of himself');
  const off = draw({ o2s: 'KAM' }, 'Ali', { off: true }); assert.ok(/<a /.test(off) && /This login is switched off: Ali cannot sign in now\./.test(off), 'switched off');
  const dr = draw({ o2s: 'KAM' }, 'Ali', { dirty: true }); assert.ok(/It shows the roles as saved, not the changes above\./.test(dr), 'unsaved changes');
});
test('Activity: person previews in their own history, role previews in Activity', () => {
  assert.ok(/FROM platform_access_log WHERE NOT \(action = 'preview' AND subject NOT LIKE 'role:%'\) ORDER BY log_id DESC LIMIT 300/.test(srv), 'Activity leaves person previews out and keeps role previews');
  assert.ok(/SELECT at, actor, action, module, before_val, after_val, via FROM platform_access_log WHERE subject=\? ORDER BY log_id DESC LIMIT 50/.test(srv), 'the person\'s history keeps them');
});
test('a role: Preview <app> as this role, held or not, saved roles only', () => {
  const i = html.indexOf('// Preview as (Tahir, 7 Dec 2026): the role'); const line = html.slice(i, html.indexOf("h += '<div class=\"pa-sec\"><div class=\"pa-form\"><label>Name", i));
  assert.ok(i > 0, 'in the role editor');
  assert.ok(/!isNew && r && !r\.archived && PREVIEW_APPS\[_rapp\]/.test(line), 'not for a new or an archived role');
  assert.ok(/'\?previewRole=' \+ encodeURIComponent\(r\.key\)/.test(line) && /target="_blank" rel="noopener"/.test(line), 'the role key, a new tab');
  assert.ok(/Nobody holds it yet/.test(line) && /It shows the role as saved, not your changes here\./.test(line), 'nobody holds it; unsaved ticks are not previewed');
  assert.ok(/A role shows nothing given to a person by name/.test(line), 'a role shows nothing given by name');
});
test('the history says what was seen, of whom, read only', () => {
  const i = html.indexOf('function sentence(x, withSubject)'), j = html.indexOf('function byLine(x)');
  const sentence = new Function('personName', 'fmtVal', 'modName', html.slice(i, j) + '\nreturn sentence;')(u => ({ himayat: 'Himayat Hussain' })[u] || u, v => v, k => ({ o2s: 'O2S', c2m: 'C2M' })[k] || k);
  assert.strictEqual(sentence({ action: 'preview', module: 'c2m', subject: 'himayat', after_val: '{"as":"Himayat Hussain","role":"QC Head"}' }, false), 'C2M page previewed (QC Head), read only');
  assert.strictEqual(sentence({ action: 'preview', module: 'o2s', subject: 'himayat', after_val: '{"as":"Himayat Hussain","role":"QC Manager"}' }, true), 'O2S page previewed for Himayat Hussain (QC Manager), read only');
  assert.strictEqual(sentence({ action: 'preview', module: 'c2m', subject: 'role:plant', after_val: '{"role":"Plant Manager","holders":0}' }, true), 'C2M previewed as the role Plant Manager, read only');
});
test('the contract with C2M: the same words, the administrator checked, saves refused', () => {
  assert.ok(c2mJs.includes("q.get('preview')") && c2mJs.includes("q.get('previewRole')"), 'c2m.js reads preview and previewRole');
  assert.ok(c2mR.includes("SV.isSystemAdmin && await SV.isSystemAdmin(req.user.u)") && c2mR.includes("if (req.method !== 'GET' && !readOnlyPost(req)) { res.status(403).json({ error: PV_MSG }); return true; }"), 'c2m-routes checks the administrator and refuses saves');
});
test('the contract with O2S: the same words, the administrator checked by the server', () => {
  assert.ok(o2s.includes("q.get('preview')") && o2s.includes("q.get('previewRole')"), 'o2s.html reads preview and previewRole');
  assert.ok(/app\.post\('\/api\/o2s\/preview', auth, async \(req, res\) => \{[\s\S]{0,200}if \(!\(await isPlatformAdmin\(req\.user\.u\)\)\) return res\.status\(403\)/.test(srv), 'server.js checks the System Administrator');
});
test('the sign-in code is not touched: no preview in auth or /api/me', () => {
  const a = srv.slice(srv.indexOf('function auth(req, res, next) {'), srv.indexOf('async function admin(req, res, next)'));
  assert.ok(a.length > 200 && !/preview/i.test(a), 'auth knows nothing of previews');
  const me = srv.slice(srv.indexOf("app.get('/api/me', auth"), srv.indexOf("app.get('/api/me', auth") + 4000);
  assert.ok(!/preview/i.test(me.slice(0, me.indexOf('\n});') + 1)), '/api/me knows nothing of previews');
});

results.forEach(r => console.log(r));
const failed = results.length - passed;
console.log(`\nPreview as (platform): ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

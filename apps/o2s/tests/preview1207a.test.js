/* 2026-12-07 (O2S D-400; platform D-233). Preview as (Tahir's rulings, 7 Dec 2026).
   The System Administrator opens O2S as any person (/o2s?preview=username) or any O2S role (/o2s?previewRole=Role name):
   this tab only, read only, 30 minutes, a red band; every save is stopped in the tab; Sign out ends the preview and never signs
   the administrator out; nothing is marked seen. The server route checks the administrator, names the person's O2S role and
   writes 1 line in the access log (at most once in 30 minutes per administrator and person or role).
   Run: node preview1207a.test.js */
const vm = require('vm');
const fs = require('fs');
const path = require('path');
const H = require('./harness.js');
const html = H.html;
let pass = 0, fail = 0; const fails = [];
const ok = (n, c, x) => c ? pass++ : (fail++, fails.push(n + (x ? '  [' + x + ']' : '')));

/* the Preview as block: from its comment to the end of pvxBandDraw */
const A = html.indexOf('/* 2026-12-07 Preview as (Tahir, 7 Dec 2026');
const Z = html.indexOf('function pvxBandDraw(');
const BLOCK = A > 0 && Z > A ? html.slice(A, Z) + H.grab('pvxBandDraw') + '\n' + H.grab('pktClock') : '';
ok('the Preview as block is in o2s.html', BLOCK.length > 1000);

function box(url, store, opt) {
  opt = opt || {}; const timers = [], calls = [], toasts = [], replaced = [];
  const ss = Object.assign({}, store || {});
  const u = new URL(url);
  const el = { hidden: true, innerHTML: '', className: 'pvx' }, badge = { hidden: true, textContent: '' }, cls = {}, listeners = [];
  const s = { console, Date, Math, JSON, Object, String, Array, Number, RegExp, Promise, URL, URLSearchParams, toasts, calls, timers, replaced,
    location: { search: u.search, pathname: u.pathname, hash: u.hash, replace: x => replaced.push(x) },
    history: { replaceState: (a, b, x) => { s.location.search = x.indexOf('?') >= 0 ? x.slice(x.indexOf('?')) : ''; s.replacedUrl = x; } },
    sessionStorage: { getItem: k => (k in ss ? ss[k] : null), setItem: (k, v) => { ss[k] = String(v); }, removeItem: k => { delete ss[k]; } }, ss,
    setTimeout: (f, ms) => { timers.push({ f, ms }); return timers.length; }, clearTimeout: id => { if (timers[id - 1]) timers[id - 1].cleared = true; },
    toast: m => toasts.push(m), authHdr: () => ({ Authorization: 'Bearer t' }), qsEsc: x => String(x).replace(/</g, '&lt;'),
    rolesOfState: () => [{ name: 'QC Manager' }, { name: 'Plant Manager' }, { name: 'KAM' }],
    state: { currentUser: { name: 'Tahir Abbas', username: 'tahir', role: 'COO' }, role: 'COO', screen: 'approvals', orders: [] },
    ensureState: d => d, _snapBase: () => { s.snapped = (s.snapped || 0) + 1; }, render: () => { s.rendered = (s.rendered || 0) + 1; }, _rev: 1,
    document: { getElementById: id => id === 'pvxBand' ? el : id === 'pvxBadge' ? badge : null, title: '', addEventListener: (t, f, c) => listeners.push({ t, f, c }),
      documentElement: { classList: { toggle: (k, on) => { cls[k] = !!on; } } } }, el, badge, cls, listeners };
  s.window = s;
  s.Response = function (body, init) { this.status = init.status; this.ok = false; this._b = body; this.json = () => Promise.resolve(JSON.parse(body)); };
  s.fetch = (p, o) => { calls.push({ p, o }); return opt.reply ? opt.reply(p, o) : Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}) }); };
  vm.createContext(s); vm.runInContext(BLOCK, s);
  return s;
}
const tick = () => new Promise(r => setImmediate(r));

(async () => {
  try {
    /* 1. a person: the address starts it in this tab, and is cleaned */
    let s = box('https://x.test/o2s?preview=Himayat');
    let v = JSON.parse(s.ss['o2s.preview'] || 'null');
    ok('1. the preview is kept in this tab, the name in small letters', v && v.u === 'himayat' && v.r === null && Math.abs(Date.now() - v.at) < 60000, JSON.stringify(v));
    ok('1. the address no longer carries it', s.location.search === '' && s.replacedUrl === '/o2s', s.replacedUrl);
    ok('1. it ends by itself after 30 minutes', s.timers.some(t => t.ms > 29.9 * 60000 && t.ms <= 30 * 60000), JSON.stringify(s.timers.map(t => t.ms)));
    /* 2. every request that is not a read is stopped; reads pass; the preview's own request passes */
    let r = await s.window.fetch('/api/state', { method: 'POST', body: '{}' });
    ok('2. a save of the order book is stopped', r.status === 403 && s.calls.length === 0);
    ok('2. with the sentence', (await r.json()).error === 'This is a preview. Nothing is saved.');
    r = await s.window.fetch('/api/o2s/push/jobs', { method: 'POST', body: '{}' }); ok('2. so are phone alerts (no jobs sent in the administrator\'s name)', r.status === 403 && s.calls.length === 0);
    r = await s.window.fetch('/api/users/x', { method: 'PUT' }); ok('2. and people changes', r.status === 403 && s.calls.length === 0);
    await s.window.fetch('/api/state', { cache: 'no-store' }); ok('2. a read goes through', s.calls.length === 1 && s.calls[0].p === '/api/state');
    await s.window.fetch('/api/o2s/preview', { method: 'POST', body: '{}' }); ok('2. the start of the preview goes through', s.calls.length === 2);
    /* 3. pvxApply: the server names the person and the role; the screens become theirs */
    s = box('https://x.test/o2s?preview=himayat', null, { reply: (p, o) => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ user: 'himayat', name: 'Himayat Hussain', role: 'QC Manager', roleOnly: false, holders: null }) }) });
    await vm.runInContext('pvxApply()', s);
    const c = s.calls.find(x => x.p === '/api/o2s/preview');
    ok('3. it asks the server, with the administrator\'s sign-in', c && c.o.method === 'POST' && JSON.parse(c.o.body).user === 'himayat' && c.o.headers.Authorization === 'Bearer t');
    ok('3. the screens are Himayat\'s', s.state.role === 'QC Manager' && s.state.currentUser.name === 'Himayat Hussain' && s.state.currentUser.username === 'himayat' && s.state.screen === 'today');
    vm.runInContext('pvxBandDraw()', s);
    ok('3. the red band names him, his role, read only, the end', !s.el.hidden && /^<b>Viewing as Himayat Hussain \(QC Manager\) in O2S<\/b>/.test(s.el.innerHTML) && /Read only: nothing can be saved/.test(s.el.innerHTML) && /Ends \d\d:\d\d/.test(s.el.innerHTML) && /onclick="pvxEnd\(false\)">End preview</.test(s.el.innerHTML), s.el.innerHTML);
    /* 4. the server refuses: the tab stays read only and says why; it never turns into the administrator's own O2S */
    s = box('https://x.test/o2s?preview=nobody', null, { reply: () => Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({ error: 'That person has no O2S role, so there is no O2S page to preview.' }) }) });
    await vm.runInContext('pvxApply()', s);
    ok('4. a refused preview leaves the administrator\'s own screens, still read only', s.state.role === 'COO' && s.state.currentUser.username === 'tahir' && vm.runInContext('!!PVX && PVX_INFO === null', s));
    ok('4. the tab keeps its preview, so a reload tries again and never opens writable', !!s.ss['o2s.preview']);
    ok('4. the band says it did not start, why, whose screens are below, and that nothing can be saved', !s.el.hidden && /^<b>The preview did not start\.<\/b><span>That person has no O2S role, so there is no O2S page to preview\. Below are your own O2S screens, read only: nothing can be saved in this tab\.<\/span>/.test(s.el.innerHTML) && /onclick="pvxEnd\(false\)">Open your own O2S</.test(s.el.innerHTML), s.el.innerHTML);
    r = await s.window.fetch('/api/state', { method: 'POST', body: '{}' }); ok('4. saves stay stopped', r.status === 403 && s.calls.length === 1);
    ok('4. the 30-minute timer is stopped, so the tab never reloads as "ended"', vm.runInContext('PVX_T', s) === null && s.timers.filter(t => t.ms > 60000).every(t => t.cleared));
    ok('4. the red frame stays', s.cls['pvx-on'] === true);
    /* 5. a role: checked against O2S's roles first */
    s = box('https://x.test/o2s?previewRole=Plant%20Manager', null, { reply: () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ user: null, name: 'Plant Manager', role: 'Plant Manager', roleOnly: true, holders: 0 }) }) });
    ok('5. a role preview keeps the role as written', JSON.parse(s.ss['o2s.preview']).r === 'Plant Manager');
    await vm.runInContext('pvxApply()', s); vm.runInContext('pvxBandDraw()', s);
    ok('5. the role\'s screens, under a name no account has', s.state.role === 'Plant Manager' && s.state.currentUser.username === '~role:Plant Manager');
    ok('5. the band says nobody holds it', /Viewing as the role Plant Manager \(nobody holds it\) in O2S/.test(s.el.innerHTML), s.el.innerHTML);
    ok('5. and that a role shows nothing given to a person by name', /A role shows nothing given to a person by name, such as a KAM\u2019s clients\./.test(s.el.innerHTML));
    ok('5. the red frame is on', s.cls['pvx-on'] === true);
    s = box('https://x.test/o2s?previewRole=Nope');
    await vm.runInContext('pvxApply()', s); s.timers.filter(t => t.ms === 300).forEach(t => t.f());
    ok('5. a role O2S does not have is not started and not sent to the server', s.calls.length === 0 && vm.runInContext('PVX_FAIL', s) === 'O2S has no role named Nope. The preview did not start.' && /no role named Nope/.test(s.el.innerHTML));
    /* 6. the 30 minutes */
    s = box('https://x.test/o2s', { 'o2s.preview': JSON.stringify({ u: 'himayat', r: null, at: Date.now() - 31 * 60000 }) });
    ok('6. after 30 minutes the preview is over when the tab opens', vm.runInContext('PVX', s) === null && vm.runInContext('PVX_ENDED', s) === true && !s.ss['o2s.preview']);
    s = box('https://x.test/o2s', { 'o2s.preview': JSON.stringify({ u: 'himayat', r: null, at: Date.now() - 5 * 60000 }) });
    ok('6. a reload inside the 30 minutes stays in it', vm.runInContext('PVX && PVX.u', s) === 'himayat');
    s = box('https://x.test/o2s');
    ok('6. a normal tab has no preview', vm.runInContext('PVX', s) === null);
    r = await s.window.fetch('/api/state', { method: 'POST', body: '{}' }); ok('6. and saves as before', s.calls.length === 1);
    vm.runInContext('pvxBandDraw()', s); ok('6. and shows no band, no frame', s.el.hidden === true && s.el.innerHTML === '' && s.cls['pvx-on'] === false);
    { const s2 = box('https://x.test/o2s?preview=himayat'); await s2.window.fetch('/api/login', { method: 'POST', body: '{}' }); ok('6. signing in again inside a preview tab is let through', s2.calls.length === 1 && s2.calls[0].p === '/api/login'); }
    s = box('https://x.test/o2s?pvEnded=1'); vm.runInContext('pvxBandDraw()', s);
    ok('6. after the 30 minutes the administrator\'s own page says so, and that what he presses is saved', vm.runInContext('PVX', s) === null && s.el.className === 'pvx ended' && /^<b>The preview ended after 30 minutes\.<\/b><span>This is your own O2S page: what you press here is saved\.<\/span>/.test(s.el.innerHTML) && s.replacedUrl === '/o2s', s.el.innerHTML);
    { const s3 = box('https://x.test/o2s?preview=himayat'); const cap = s3.listeners.find(x => x.t === 'click' && x.c === true);
      cap.f({ button: 0, ctrlKey: true, target: { closest: q => q === 'a[href="/"]' ? {} : null } }); ok('6. a Ctrl+click (a new tab) keeps the preview here', !!s3.ss['o2s.preview']);
      cap.f({ button: 0, target: { closest: q => q === 'a[href="/"]' ? {} : null } }); ok('6. going back to the launcher from the tab ends the preview for that tab', !s3.ss['o2s.preview']); }
    /* 7. End preview and the end of the 30 minutes */
    s = box('https://x.test/o2s?preview=himayat'); vm.runInContext('pvxEnd(false)', s);
    ok('7. End preview: the tab returns to the administrator\'s own O2S', s.replaced[0] === '/o2s' && !s.ss['o2s.preview']);
    s = box('https://x.test/o2s?preview=himayat'); s.timers.find(t => t.ms > 60000).f();
    ok('7. after 30 minutes the tab returns and says so', s.replaced[0] === '/o2s?pvEnded=1');
    /* 8. a save in a preview: said, and the order book drawn as the server holds it */
    s = box('https://x.test/o2s?preview=himayat', null, { reply: () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ rev: 7, data: { orders: [{ id: 'server' }] } }) }) });
    s.state.currentUser = { name: 'Himayat Hussain', username: 'himayat', role: 'QC Manager' }; s.state.role = 'QC Manager'; s.state.orders = [{ id: 'unsaved' }];
    vm.runInContext('pvxNoSave()', s); await tick(); await tick(); await tick();
    ok('8. a save says it is a preview', s.toasts[0] === 'This is a preview. Nothing is saved.');
    { const tb = { PVX: { u: 'himayat' }, PVX_MSG: 'This is a preview. Nothing is saved.', _pvxHold: Date.now(), _toastTm: null, shown: [], Date, Math, String, setTimeout: () => 0, clearTimeout: () => {},
        $: () => ({ set textContent(v) { tb.shown.push(v); }, classList: { add() {}, remove() {} } }) };
      vm.createContext(tb); vm.runInContext(H.grab('toast'), tb); vm.runInContext("toast('Granted. Now the QCM sends it.'); toast(PVX_MSG)", tb);
      ok('8. the action\'s own "done" message does not cover it', tb.shown.length === 1 && tb.shown[0] === 'This is a preview. Nothing is saved.', JSON.stringify(tb.shown)); }
    ok('8. the unsaved change is gone; the screens stay Himayat\'s', s.state.orders[0].id === 'server' && s.state.role === 'QC Manager' && s.state.currentUser.username === 'himayat' && s.rendered >= 1 && s.snapped === 1);
  } catch (e) { fail++; fails.push('crashed: ' + (e && e.stack)); }

  /* 9. the guards in the functions that save, sign out or mark seen */
  for (const [n, re] of [['save', /^function save\(\)\{ if\(\(typeof PVX!=='undefined'&&PVX\)\)\{ pvxNoSave\(\); return; \}/], ['saveNow', /^async function saveNow\(\)\{ if\(\(typeof PVX!=='undefined'&&PVX\)\)\{ pvxNoSave\(\); return; \}/],
    ['logout', /^function logout\(\)\{ if\(\(typeof PVX!=='undefined'&&PVX\)\)\{ pvxEnd\(false\); return; \}/], ['logoutAsk', /^function logoutAsk\(\)\{ if\(\(typeof PVX!=='undefined'&&PVX\)\)\{ pvxEnd\(false\); return; \}/],
    ['checkWhatsNew', /^function checkWhatsNew\(\)\{ if\(\(typeof PVX!=='undefined'&&PVX\)\) return;/], ['openReadSign', /^function openReadSign\(manual\)\{ if\(\(typeof PVX!=='undefined'&&PVX\)&&!manual\) return;/],
    ['pushTurnOn', /^async function pushTurnOn\(\)\{ if\(\(typeof PVX!=='undefined'&&PVX\)\)\{ toast\('Alerts cannot be switched on in a preview\.'\); return; \}/], ['rsKeep', /^function rsKeep\(\)\{ if\(\(typeof PVX!=='undefined'&&PVX\)\) return;/], ['cmpInvKeep', /^function cmpInvKeep\(\)\{ if\(\(typeof PVX!=='undefined'&&PVX\)\) return;/]])
    ok('9. ' + n + ' stops in a preview', re.test(H.grab(n)));
  { const sb = { PVX: { u: 'himayat' }, pvxNoSave: () => { sb.no = (sb.no || 0) + 1; }, pvxEnd: x => { sb.ended = x; }, _savePending: false, setSession: () => { sb.signedOut = true; } };
    vm.createContext(sb); vm.runInContext(H.grab('save') + '\n' + H.grab('logout'), sb); vm.runInContext('save(); logout()', sb);
    ok('9. in a preview, save reaches nothing and Sign out keeps the administrator signed in', sb.no === 1 && sb._savePending === false && sb.ended === false && !sb.signedOut); }
  ok('9. the boot starts the preview first, so an administrator without an O2S role can preview', /if\(\(typeof PVX!=='undefined'&&PVX\)\) await pvxApply\(\);[^\n]*\n  if\(!\(\(typeof PVX!=='undefined'&&PVX\)&&PVX_INFO\) && !\(await roleFromServer\(\)\)\) return;/.test(H.grab('bootState')));
  ok('9. a new person or a role is not recorded as seen in a preview (no false "Nothing is saved")', /if\(!\(typeof PVX!=='undefined'&&PVX\)\) save\(\); return r;/.test(H.grab('personFirst')));
  ok('9. signing in again inside a preview tab reloads into the preview', /setSession\(j\.token, j\.user\); if\(\(typeof PVX!=='undefined'&&PVX\)\)\{ location\.reload\(\); return; \}/.test(H.grab('doLogin')));
  ok('9. the red frame is in the page; no badge over the buttons', !/pvxBadge/.test(html) && /html\.pvx-on body::after\{content:'';position:fixed;inset:0;border:5px solid #b3261e/.test(html));
  ok('9. the one-time KAM welcome page does not open in a preview', /^function kamWelcomeDue\(\)\{ if\(\(typeof PVX!=='undefined'&&PVX\)\) return false;/.test(H.grab('kamWelcomeDue')));
  ok('9. a tip closed in a preview closes for that tab only, nothing kept in the browser', /^function dismissHint\(id\)\{ if\(\(typeof PVX!=='undefined'&&PVX\)\)\{ _pvxHints\[id\]=1; render\(\); return; \}/.test(H.grab('dismissHint')) && /^function hintHidden\(id\)\{ if\(typeof _pvxHints!=='undefined'&&_pvxHints\[id\]\) return true;/.test(H.grab('hintHidden')));
  ok('9. every draw draws the band', /^function render\(\)\{\n  try\{ pvxBandDraw\(\); \}catch\(e\)\{\}/.test(H.grab('render')));
  ok('9. the band sits above the top bar, hidden until a preview', /<div id="pvxBand" class="pvx" role="status" hidden><\/div>\s*<header class="qs-top" id="qsTop">/.test(html) && /\.pvx\{display:flex;[^}]*background:#b3261e/.test(html));

  /* 10. the server route (server.js): who may, what it answers, the log */
  try {
    const srv = fs.readFileSync(path.join(__dirname, '..', '..', '..', 'server.js'), 'utf8');
    const a = srv.indexOf('const o2sPvLogged = new Map();'), b = srv.indexOf("\n});\n", srv.indexOf("app.post('/api/o2s/preview'", a)) + 5;
    ok('10. the route is in server.js', a > 0 && b > a);
    const routeSrc = srv.slice(a, b); let handler = null; const logs = [];
    const roles = { himayat: { username: 'himayat', name: 'Himayat Hussain', role: 'QC Manager' } };
    const ctx = { app: { post: (p, mw, h) => { if (p === '/api/o2s/preview') handler = h; } }, auth: () => {}, Map, Date, String, Number, Object,
      isPlatformAdmin: async u => u === 'tahir', logAccess: async e => { logs.push(e); },
      pdq: async (sql, p) => /COUNT/.test(sql) ? [[{ n: p[0] === 'Plant Manager' ? 2 : 0 }]] : [roles[p[0]] ? [roles[p[0]]] : []] };
    vm.createContext(ctx); vm.runInContext(routeSrc, ctx);
    const call = async (u, body) => { let st = 200, js = null; await handler({ user: { u }, body }, { status(x) { st = x; return this; }, json(j) { js = j; return this; } }); return { st, js }; };
    let R = await call('yawar', { user: 'himayat' }); ok('10. only a System Administrator', R.st === 403 && /System Administrator/.test(R.js.error) && logs.length === 0);
    R = await call('tahir', { user: 'Himayat' }); ok('10. a person: the name and the O2S role', R.st === 200 && R.js.user === 'himayat' && R.js.name === 'Himayat Hussain' && R.js.role === 'QC Manager' && R.js.roleOnly === false, JSON.stringify(R.js));
    ok('10. 1 line in the access log, under the person', logs.length === 1 && logs[0].actor === 'tahir' && logs[0].action === 'preview' && logs[0].subject === 'himayat' && logs[0].module === 'o2s' && logs[0].via === 'preview');
    R = await call('tahir', { user: 'himayat' }); ok('10. not again within 30 minutes', R.st === 200 && logs.length === 1);
    R = await call('tahir', { user: 'nobody' }); ok('10. a person with no O2S role', R.st === 404 && /no O2S role/.test(R.js.error));
    R = await call('tahir', { role: 'Plant Manager' }); ok('10. a role, with how many hold it, logged under the role', R.st === 200 && R.js.roleOnly === true && R.js.holders === 2 && logs.some(e => e.subject === 'role:Plant Manager'), JSON.stringify(R.js));
    R = await call('tahir', {}); ok('10. nothing named', R.st === 400);
  } catch (e) { fail++; fails.push('route crashed: ' + (e && e.stack)); }

  console.log('\nPreview as (2026-12-07, D-400): ' + pass + ' passed, ' + fail + ' failed'); fails.forEach(f => console.log('  FAIL ' + f));
  process.exit(fail ? 1 : 0);
})();

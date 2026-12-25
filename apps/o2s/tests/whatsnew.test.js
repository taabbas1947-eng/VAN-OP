/* WHAT'S CHANGED SINCE YOU LAST LOGGED IN — checkWhatsNew() / dismissWhatsNew().
   2026-09-04. Browser-only (localStorage, keyed by username) by deliberate
   choice — no server/auth change, so this stays inside O2S. Guards the
   three things that matter for a notice like this: it actually shows once,
   it never shows twice for the same version, and dismissing it writes the
   RIGHT version (the latest one, not just "any").

   Run: node whatsnew.test.js */
const fs = require('fs');
const vm = require('vm');
const path = require('path');

let pass = 0, fail = 0; const fails = [];
function ok(n, c, x) { if (c) pass++; else { fail++; fails.push(n + (x ? '  [' + x + ']' : '')); } }
function eq(n, g, w) { ok(n, g === w, 'got ' + JSON.stringify(g) + ' want ' + JSON.stringify(w)); }

const APP = path.join(__dirname, '..', 'o2s.html');
const STATE = path.join(__dirname, '..', '..', '..', 'data', 'state.json');
const html = fs.readFileSync(APP, 'utf8');
const BLOCKS = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);

/* a REAL in-memory localStorage this time, not harness's no-op stub —
   the whole point of this file is to check what gets read back. */
function app() {
  const store = {};
  const el = () => ({ innerHTML: '', textContent: '', value: '', style: {},
    classList: { add() {}, remove() {}, contains() { return false; } },
    addEventListener() {}, appendChild() {}, querySelector() { return el(); },
    querySelectorAll() { return []; }, focus() {}, click() {}, getAttribute() { return null; },
    setAttribute() {}, remove() {}, dataset: {}, children: [], parentNode: null, scrollIntoView() {} });
  const doc = { getElementById() { return el(); }, querySelector() { return el(); },
    querySelectorAll() { return []; }, createElement() { return el(); },
    body: el(), documentElement: el(), head: el(), addEventListener() {} };
  const c = { console, JSON, Math, Date, String, Number, Array, Object, Boolean, RegExp, Error,
    isNaN, parseInt, parseFloat, Promise, Intl, URL, encodeURIComponent, decodeURIComponent,
    document: doc,
    localStorage: {
      getItem(k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
      setItem(k, v) { store[k] = String(v); },
      removeItem(k) { delete store[k]; },
    },
    setTimeout() {}, clearTimeout() {}, setInterval() {}, clearInterval() {},
    fetch() { return Promise.resolve({ json: () => ({}) }); },
    alert() {}, confirm() { return true; }, prompt() { return ''; },
    location: { href: '', search: '', reload() {} }, navigator: { userAgent: 'node' },
    history: { pushState() {} }, requestAnimationFrame() {}, performance: { now() { return 0; } },
    Blob: function () {}, btoa: s => s, atob: s => s };
  c.window = c; c.globalThis = c; c.self = c;
  vm.createContext(c);
  BLOCKS.forEach(b => vm.runInContext(b, c));
  const real = JSON.parse(fs.readFileSync(STATE, 'utf8')).data;
  c.__st = JSON.parse(JSON.stringify(real));
  vm.runInContext('state = __st; state.currentUser = {name:"Test User", role:"COO"};', c);
  c.__store = store;
  return c;
}
const run = (c, src) => vm.runInContext(src, c);

/* ================= 1. CHANGELOG itself is sane ================= */
{
  const c = app();
  ok('CHANGELOG is a non-empty array', run(c, 'Array.isArray(CHANGELOG) && CHANGELOG.length>0'));
  ok('every entry has ver/date/title/items', run(c, "CHANGELOG.every(function(x){return x.ver&&x.date&&x.title&&Array.isArray(x.items)&&x.items.length>0;})"));
  const vers = run(c, 'CHANGELOG.map(function(x){return x.ver;})');
  ok('no duplicate ver values', new Set(vers).size === vers.length, JSON.stringify(vers));
}

/* 2 to 5: until 24 Dec 2026 this list opened for everyone at sign-in. Since 2026-12-24f each person gets the note of their
   own role instead (changenotes1224f.test.js), and this list opens from the Guide. */
{ const c = app(); run(c, 'checkWhatsNew()'); eq('the COO gets no note at sign-in', run(c, '_whatsNewShown'), ''); ok('the list opens from the Guide', /openLatest\(\)/.test(run(c, 'guideMyJob()'))); }

/* ================= 6. wired into renderApp() ================= */
{
  ok('renderApp() calls checkWhatsNew() after a logged-in render', /render\(\); (try\{ personFirst\(\); \}catch\(e\)\{\} )?if\(rsPending\(\)\) openReadSign\(\); else (if\(kamWelcomeDue\(\)\)\{ closeReadSign\(\); openKamWelcome\(\); \} else )?\{ closeReadSign\(\); checkWhatsNew\(\); \}/.test(html));
}

/* ================= 7. modal uses the app's real mh/mb/mf structure, not a bare <h3> =========
   2026-09-05 fix: the original version skipped the .mh/.mb wrapper divs every other modal in
   the app uses for padding, so the notice sat flush against the modal edges/footer -- reported
   as "too small ... overlapping". Guards that the fix stays in place. */
{
  const c = app();
  const out = run(c, "renderWhatsNewHtml(CHANGELOG)");
  ok("uses the standard .mh header block", /class="mh"/.test(out));
  ok("uses the standard .mb body block (gives it real padding)", /class="mb"/.test(out));
  ok("uses the standard .mf footer block", /class="mf"/.test(out));
  ok("does not fall back to a bare <h3> (the old, cramped layout)", !/<h3>/.test(out));
  ok("tells the reader how many updates are in the notice", /update/i.test(out));
}

/* ================= 8. wired to the wider 'whatsnew' modal class ("use more space") ========= */
{
  ok("CSS gives .modal.whatsnew extra width", /\.modal\.whatsnew\{width:\d+px\}/.test(html));
  ok("openLatest() tags the modal with the whatsnew class", /\$\('modal'\)\.classList\.add\('whatsnew'\)/.test(html));
  ok("closeModal() cleans up the whatsnew class (no leak onto the next modal)",
     /closeModal\(\)\{[^}]*classList\.remove\('whatsnew'\)/.test(html));
}

console.log(`\nWhat's-changed notice: ${pass} passed, ${fail} failed`);
if (fail) { console.log('FAILURES:'); fails.forEach(f => console.log('  FAIL  ' + f)); process.exit(1); }

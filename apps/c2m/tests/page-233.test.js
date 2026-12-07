// D-233 (Tahir, 7 Dec 2026): Preview as. The System Administrator opens C2M as any person (/c2m?preview=username) or any role
// (/c2m?previewRole=key): this tab only, every request carries the preview, a red band, nothing saved or marked seen, Sign out ends
// the preview and never signs the administrator out, and the preview ends by itself after 30 minutes.
// Run: node apps/c2m/tests/page-233.test.js
const fs = require('fs'); const { JSDOM, html: PAGE, fixture: FIXTURE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const html = fs.readFileSync(process.argv[2] || PAGE, 'utf8');
const open = (url, pre) => {
  const calls = [];
  const dom = new JSDOM(html, { runScripts: 'dangerously', url, beforeParse(w) {
    w.localStorage.setItem('van_token', 't'); if (pre) pre(w);
    w.fetch = (p, o) => { calls.push({ p, h: (o && o.headers) || {} }); return new Promise(() => {}); };
    w.scrollTo = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  } });
  return { w: dom.window, E: s => dom.window.eval(s), calls };
};
setTimeout(() => {
  try {
    // (1) a person: the address starts the preview in this tab and is cleaned
    const A = open('https://x.test/c2m?preview=Himayat');
    const st = JSON.parse(A.w.sessionStorage.getItem('c2m.preview') || 'null');
    ok(st && st.u === 'himayat' && st.r === null && Math.abs(Date.now() - st.at) < 60000, '(1) the preview is kept in this tab only, the name in small letters: ' + JSON.stringify(st));
    ok(A.w.location.search === '', '(1) the address no longer carries the preview, so a reload keeps the same 30 minutes: ' + A.w.location.search);
    ok(A.calls.length >= 1 && A.calls[0].h['X-C2M-Preview-User'] === 'himayat' && A.calls[0].h.Authorization === 'Bearer t', '(1) the first request carries the preview and the administrator\'s own sign-in');
    ok(A.E('PRE()') === true && A.E("authH()['X-C2M-Preview-User']") === 'himayat' && A.E("authH()['X-C2M-Preview-Role']") === undefined, '(1) every request of the tab carries it');
    let refused = null; A.E("api('/api/c2m/notices/read', { upto: 1 }).catch(e => { window.__err = e.message })");
    setTimeout(() => {
      try {
        refused = A.w.__err; ok(refused === 'This is a preview. Nothing is saved.', '(2) a save is stopped in the page: ' + refused);
        // (3) the band
        A.w.eval(fs.readFileSync(FIXTURE, 'utf8'));
        A.E("ST = window.__STF; ST.me = { role: 'qc', admin: false, label: 'QC Head', actions: ['see.products', 'see.materials', 'grade.declare', 'nutrient.edit'], nav: ['today', 'recipes', 'inputs'], more: [], user: 'himayat', name: 'Himayat Hussain' }; ST.previewAs = { by: 'tahir', user: 'himayat', roleOnly: false, role: 'qc', label: 'QC Head', name: 'Himayat Hussain', holders: null }; scr = 'today'; _pi = null; render()");
        const bar = A.w.document.querySelector('.pvx'); const t = bar ? bar.textContent : '';
        ok(!!bar && /^Viewing as Himayat Hussain \(QC Head\) in C2M/.test(t) && /Read only: nothing can be saved/.test(t) && /Ends \d\d:\d\d/.test(t), '(3) the red band names the person, the role and the end: ' + t);
        ok(!!bar && !!bar.querySelector('button[data-pvx-end]') && bar.getAttribute('role') === 'status', '(3) it has End preview');
        ok(!A.w.document.querySelector('.pvx-badge') && A.w.document.documentElement.classList.contains('pvx-on'), '(3) a red frame stays in view, no badge over the buttons');
        let pd = null; A.E("api('/api/c2m/pricedocs/preview', { list: 'dist' }).then(() => { window.__pd = 'sent' }, e => { window.__pd = e.message })");
        A.E("seenSet && 0");
        const end = new Date(st.at + 30 * 60000); ok(t.includes('Ends ' + String(end.getHours()).padStart(2, '0') + ':' + String(end.getMinutes()).padStart(2, '0')), '(3) the end is 30 minutes after the start');
        ok(A.E('rolePageKey()') === null, '(4) the role page that asks to sign does not open in a preview');
        A.E("seenSet('costs', '9')"); ok(A.w.localStorage.getItem('c2m.seen.costs') === null, '(4) nothing is marked seen in the administrator\'s browser');
        // (5) Sign out and End preview end the preview, never the administrator's sign-in
        A.E("window.__ended = []; pvxEnd = x => window.__ended.push(x === true ? 'timer' : 'pressed')");
        const so = A.w.document.createElement('button'); so.dataset.signout = ''; A.w.document.getElementById('app').appendChild(so);
        so.dispatchEvent(new A.w.MouseEvent('click', { bubbles: true }));
        ok(A.w.localStorage.getItem('van_token') === 't' && A.w.__ended.length === 1, '(5) Sign out in a preview ends the preview and keeps the administrator signed in: ' + JSON.stringify(A.w.__ended));
        A.w.document.querySelector('.pvx [data-pvx-end]').dispatchEvent(new A.w.MouseEvent('click', { bubbles: true }));
        ok(A.w.__ended.length === 2 && A.w.__ended[1] === 'pressed', '(5) End preview ends it');
        ok(A.calls.some(c => c.p === '/api/c2m/pricedocs/preview' && c.h['X-C2M-Preview-User'] === 'himayat'), '(3) a draft preview (it saves nothing) is let through, as Himayat');
        // (6) a role
        const B = open('https://x.test/c2m?previewRole=plant');
        ok(B.calls.length >= 1 && B.calls[0].h['X-C2M-Preview-Role'] === 'plant' && !B.calls[0].h['X-C2M-Preview-User'], '(6) a role preview carries the role');
        B.w.eval(fs.readFileSync(FIXTURE, 'utf8'));
        B.E("ST = window.__STF; ST.me = { role: 'plant', admin: false, label: 'Plant Manager', actions: ['see.products'], nav: ['today'], more: [], user: '~role:plant', name: 'Plant Manager' }; ST.previewAs = { by: 'tahir', user: null, roleOnly: true, role: 'plant', label: 'Plant Manager', name: 'Plant Manager', holders: 0 }; scr = 'today'; _pi = null; render()");
        ok(/^Viewing as the role Plant Manager \(nobody holds it\) in C2M/.test((B.w.document.querySelector('.pvx') || {}).textContent || ''), '(6) the band says the role and that nobody holds it');
        ok(/A role shows nothing given to a person by name, such as the price lists given to a KAM\./.test(B.w.document.querySelector('.pvx').textContent), '(6) and that a role shows nothing given by name');
        ok(B.w.document.documentElement.classList.contains('pvx-on'), '(6) the red frame is on');
        B.E("ST.previewAs.holders = 2; render()");
        ok(/held by 2 people/.test(B.w.document.querySelector('.pvx').textContent), '(6) or how many hold it');
        // (7) the 30 minutes: an old preview is over when the tab opens again; the page says so
        const C = open('https://x.test/c2m', w => w.sessionStorage.setItem('c2m.preview', JSON.stringify({ u: 'himayat', r: null, at: Date.now() - 31 * 60000 })));
        ok(C.E('PVX') === null && C.E('PVX_ENDED') === true && C.w.sessionStorage.getItem('c2m.preview') === null, '(7) after 30 minutes the preview is gone');
        C.w.eval(fs.readFileSync(FIXTURE, 'utf8')); C.E("ST = window.__STF; _pi = null; render()");
        const en = C.w.document.querySelector('.pvx.ended');
        ok(!!en && /^The preview ended after 30 minutes\.This is your own C2M page: what you press here is saved\./.test(en.textContent) && !C.w.document.documentElement.classList.contains('pvx-on'), '(7) the administrator\'s own page says so, until OK: ' + (en && en.textContent));
        en.querySelector('[data-pvx-ok]').dispatchEvent(new C.w.MouseEvent('click', { bubbles: true }));
        ok(!C.w.document.querySelector('.pvx'), '(7) OK puts it away');
        ok(C.calls.length >= 1 && !C.calls[0].h['X-C2M-Preview-User'], '(7) and the page loads as the administrator');
        const D = open('https://x.test/c2m', w => w.sessionStorage.setItem('c2m.preview', JSON.stringify({ u: 'himayat', r: null, at: Date.now() - 5 * 60000 })));
        ok(D.E('PVX && PVX.u') === 'himayat' && D.calls[0].h['X-C2M-Preview-User'] === 'himayat', '(7) a reload inside the 30 minutes stays in the preview');
        // (8) no preview: nothing changes
        const F = open('https://x.test/c2m');
        ok(F.E('PRE()') === false && F.calls.length >= 1 && !F.calls[0].h['X-C2M-Preview-User'] && !F.calls[0].h['X-C2M-Preview-Role'], '(8) a normal tab sends no preview');
        F.w.eval(fs.readFileSync(FIXTURE, 'utf8')); F.E("ST = window.__STF; _pi = null; render()");
        ok(!F.w.document.querySelector('.pvx'), '(8) and shows no band');
        // (9) going back to the launcher from the tab ends the preview for that tab
        const G = open('https://x.test/c2m?preview=himayat'); const ln = G.w.document.createElement('a'); ln.href = '/'; ln.addEventListener('click', ev => ev.preventDefault()); G.w.document.body.appendChild(ln);
        ln.dispatchEvent(new G.w.MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true }));
        ok(G.w.sessionStorage.getItem('c2m.preview') !== null, '(9) a Ctrl+click (a new tab) keeps the preview here');
        ln.dispatchEvent(new G.w.MouseEvent('click', { bubbles: true, cancelable: true }));
        ok(G.w.sessionStorage.getItem('c2m.preview') === null, '(9) the launcher link ends the preview for the tab');
      } catch (e) { fail++; console.log('FAIL crashed: ' + (e && e.stack)); }
      console.log(`page-233: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
    }, 50);
  } catch (e) { fail++; console.log('FAIL crashed: ' + (e && e.stack)); console.log(`page-233: ${pass} pass, ${fail} fail`); process.exit(1); }
}, 300);

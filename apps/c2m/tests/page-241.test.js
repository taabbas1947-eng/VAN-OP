// D-241 (21 Dec 2026): the screens. From O2S: a refused Pull O2S now opens the Pull anyway reason box for the COO only, the box
// closes after a pull goes through, and Confirm sends force with the reason. Company settings: the FED start day and the dated list.
// Run: node apps/c2m/tests/page-241.test.js
const fs = require('fs'); const { JSDOM, html: PAGE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const html = fs.readFileSync(process.argv[2] || PAGE, 'utf8');
const REFUSED = 'O2S data has only 3 PO lines (C2M holds 24), though C2M holds them from the last pull. Nothing was changed in C2M; the last pull stays. Check O2S, then press Pull now again. If O2S is right, only the COO can pull anyway (Setup, From O2S).';
let answer = null; const sent = [];
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.scrollTo = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.fetch = (u, o) => { if (!answer) return new Promise(() => {}); sent.push({ u, b: o && o.body ? JSON.parse(o.body) : null }); const a = answer; return Promise.resolve({ ok: a.s === 200, status: a.s, headers: { get: () => null }, json: async () => a.j }); }; } });
const w = dom.window; const E = s => w.eval(s); const wait = ms => new Promise(r => setTimeout(r, ms));
const click = sel => { const b = w.document.querySelector(sel); if (!b) return false; b.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); return true; };
const st = (admin, role) => `ST = { today: '2026-12-21', me: { role: '${role}', admin: ${admin}, actions: ['o2s.sync', 'see.settings', 'settings.edit'], nav: ['setup'], more: [], user: '${role === 'coo' ? 'tahir' : 'yawar'}' },
  settings: [{ k: 'fed_pct', v: '5', label: 'FED %', needs_approval: 1 }], fedRates: [{ from: '2000-01-01', pct: 5 }, { from: '2026-12-01', pct: 6 }], holidays: [], holidaysReady: true,
  lastSync: { finished_at: '2026-12-21 06:00:00', trucks: 10, po_lines: 24, issues_json: '["Pulled anyway by tahir (COO), though O2S had only 3 PO lines. Why: checked"]' },
  products: [], sales: [], recipes: [], pending: [], reapprovals: [], proposals: [], listRevisions: [], settingRequests: [], targetRequests: [], checks: [], notices: [] };`;
const show = () => { w.document.getElementById('app').innerHTML = E('nsuO2s()'); };
setTimeout(async () => {
  try {
    E(st(true, 'coo')); show();
    ok(!!w.document.querySelector('[data-sync]') && !w.document.querySelector('[data-askok]'), '(1) From O2S shows Pull O2S now and no reason box before a refusal');
    ok(/For your information: nothing to do/.test(w.document.getElementById('app').innerHTML), '(2) a Pull anyway note in the last pull is for information, not "check it in O2S"');
    E('render = () => { document.getElementById("app").innerHTML = nsuO2s(); }; load = async () => { render(); };'); // the page's own render needs the whole state; this screen is what it draws on Setup, From O2S
    answer = { s: 400, j: { error: REFUSED } }; click('[data-sync]'); await wait(50);
    const h = w.document.getElementById('app').innerHTML;
    ok(E('ask && ask.kind') === 'pullany' && /Pull anyway: what did you check in O2S/.test(h) && !!w.document.querySelector('[data-askok]'), '(3) the COO presses Pull O2S now, it is refused: the reason box opens under it: ' + E('JSON.stringify(ask)'));
    ok(/only 3 PO lines/.test(h), '(4) the refusal stays on screen above the box');
    w.document.getElementById('askw').value = 'Checked O2S with Saad'; answer = { s: 200, j: { poLines: 3, trucks: 0, issues: [] } }; sent.length = 0; click('[data-askok]'); await wait(50);
    ok(sent.length === 1 && sent[0].u === '/api/c2m/sync' && sent[0].b.force === true && sent[0].b.why === 'Checked O2S with Saad', '(5) Confirm sends Pull anyway with his reason: ' + JSON.stringify(sent));
    ok(!E('ask'), '(6) the box closes after the pull');
    // a refusal, then Pull O2S now goes through: the box closes
    answer = { s: 400, j: { error: REFUSED } }; click('[data-sync]'); await wait(50); answer = { s: 200, j: { poLines: 24, trucks: 10, issues: [] } }; click('[data-sync]'); await wait(50);
    ok(!E('ask') && !w.document.querySelector('[data-askok]'), '(7) a later pull that goes through closes the reason box');
    // the CFO: refused, no box
    E(st(false, 'cfo')); show(); answer = { s: 400, j: { error: REFUSED } }; click('[data-sync]'); await wait(50);
    ok(!E('ask') && !w.document.querySelector('[data-askok]'), '(8) the CFO is refused with the message and gets no Pull anyway box');
    // Company settings
    E(st(true, 'coo')); const s = E('boSettings(true)');
    ok(/id="setfedfrom" type="date"/.test(s) && /for trucks from \(blank: today; this month at the earliest\)/.test(s), '(9) beside FED: the day a new FED starts, blank for today');
    ok(/5% before 1 Dec 2026; 6% from 1 Dec 2026/.test(s), '(10) the dated FED list in words: ' + (s.match(/FED used[^<]*/) || [''])[0]);
    const JS = fs.readFileSync(require('path').join(__dirname, '..', 'c2m.js'), 'utf8');
    ok(/k\.lastPoOld \? ', from the last O2S PO, last year'/.test(JS) && /\$\{k\.lastPoOld \? ', last year' : ''\}/.test(JS) && /k\.lastPoOld && k\.lastPoPrice != null \? '<small>last year<\/small>'/.test(JS), '(12) the 3 places that show the last PO price say last year when it is (D-241 a)');
    ok(/data-l="Price now">\$\{k\.price != null \? k\.price\.toFixed\(2\) \+ \(k\.priceSource === 'O2S PO' && k\.lastPoOld/.test(JS) && /'GP ' \+ pc\(g\) \+ \(k\.priceSource === 'O2S PO' && k\.lastPoOld \? ' on last year/.test(JS) && /lower than \$\{k\.priceSource === 'O2S PO' && k\.lastPoOld \? 'last year/.test(JS), '(13) Price now, the GP line and the propose warning say last year too (review of D-241 a)');
    E('ST.fedRates = null'); ok(!/setfedfrom/.test(E('boSettings(true)')), '(11) before migration 022 there is no date box');
  } catch (e) { fail++; console.log('ERROR ' + e.stack); }
  console.log(`page-241: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 300);

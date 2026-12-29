/* BUILD 2026-12-29e (D-504, R-104): X11 of the Pending List. Run: node apps/o2s/tests/stay1229e.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, report, grab, html } = H, eq = (t, a, b) => H.eq(t, JSON.stringify(a), JSON.stringify(b));
const NAME = 'A refusal stays on screen (2026-12-29e)';
if (!/function stayShow\(/.test(html)) { ok('a refusal stays on screen', false); report(NAME); process.exit(1); }
const code = html.slice(0, html.indexOf('/*SYSDOC_DATA_START*/'));
const els = {}, el = () => ({ innerHTML: '', textContent: '', cls: {}, classList: null, m: { textContent: '' } });
['toast', 'stayBox'].forEach(i => { const e = els[i] = el(); e.classList = { add: c => { e.cls[c] = 1; }, remove: c => { delete e.cls[c]; }, contains: c => !!e.cls[c] }; e.querySelector = () => e.m; });
let merged = 0, drawn = 0, verdict = 'merge', unsaved = false, status = 200;
const c = { Math, Date, String, setTimeout: () => 1, clearTimeout: () => {}, $: i => els[i] || null, _toastTm: null, _savePending: false,
  pullStart: () => ({}), pullCheckVerdict: () => verdict, _saveFailN: 0, mergeSrvCopy: () => merged++, authed: () => true, hasUnsavedEntry: () => unsaved, render: () => drawn++, authHdr: () => ({}),
  fetch: async () => ({ status, ok: status === 200, json: async () => ({}) }), authStopFrom: async () => false, stopSession: () => {}, setSession: () => {}, renderApp: () => {} };
vm.createContext(c); ['toast', 'stayShow', 'stayOff', 'stayDraw', 'stayReload'].forEach(n => vm.runInContext((n === 'stayReload' ? 'async ' : '') + grab(n).replace(/^async /, ''), c));
const box = els.stayBox, shown = () => !!box.cls.show;
c.toast('This truck is no longer in O2S.', 'gone');
ok('a missing record stays, says Not saved, and offers Close and Reload', shown() && /Not saved/.test(box.innerHTML) && />Close</.test(box.innerHTML) && />Reload</.test(box.innerHTML) && !els.toast.cls.show);
eq('the words are put in as text', box.m.textContent, 'This truck is no longer in O2S.');
c.toast('Only the COO can do this. Ask the COO.', 'no');
ok('a refused right stays, with Close only', shown() && />Close</.test(box.innerHTML) && !/Reload/.test(box.innerHTML));
c.stayOff(); ok('Close puts it away', !shown());
c.toast('Saved'); ok('an ordinary message is the short pop-up, as before', els.toast.textContent === 'Saved' && !shown());
(async () => {
  const say = () => els.toast.textContent, go = async () => { els.toast.textContent = ''; await c.stayReload(); };
  await go(); eq('Reload brings newer records and draws them', [merged, drawn, say()], [1, 1, 'The latest records are here. Look again.']);
  verdict = 'current'; await go(); eq('nothing newer on the server: the screen is still drawn again', [merged, drawn], [1, 2]);
  unsaved = true; verdict = 'merge'; await go(); ok('half-typed work is not drawn over, and it says so', merged === 2 && drawn === 2 && /not redrawn/.test(say()));
  unsaved = false; els.modalBg = { classList: { contains: () => true } }; await go(); ok('with a form open it says to close and open it', /Close this form and open it again/.test(say())); delete els.modalBg;
  verdict = 'unknown'; await go(); ok('when it cannot tell, it does not claim to be up to date', /could not check/.test(say()));
  c._saveFailN = 1; await go(); ok('a failed save is named', /not saved yet/.test(say())); c._saveFailN = 0;
  status = 500; await go(); ok('server away: it says so', /could not reach the server/.test(say()));
  c.toast('x', 'look'); ok('a look or print that fails says Cannot open, with Reload', /Cannot open/.test(box.innerHTML) && />Reload</.test(box.innerHTML) && !/Not saved/.test(box.innerHTML));
  c.toast('x', 'noview'); ok('a screen not allowed says Not allowed', /Not allowed/.test(box.innerHTML) && !/Reload/.test(box.innerHTML));
  ok('a print that finds nothing says Cannot open', /'This truck[^']*','look'\)/.test(grab('printDC')));
  ok('the most used "no longer in O2S" message stays', /'gone'\)/.test(grab('goneSay')));
  ok('a stopped sign-in puts the box away', /^function stopSession\(\)\{ if\(typeof stayOff/.test(grab('stopSession')));
  ok('no "not ticked" refusal is a short pop-up', !/toast\('Your role is not ticked to inspect'\)/.test(code));
  ok('each refusal names the roles the check beside it lets through', /Warehouse or the COO/.test(grab('clearQaHold')) && /Production or the COO/.test(grab('bprAdd')) && /Plant Manager or the COO/.test(grab('rejectDC')));
  ok('Reload never loads the page again (typed and kept work stays)', !/location\.reload/.test(grab('stayReload')));
  const calls = re => (code.match(re) || []);
  eq('no "not found" message is left as a short pop-up', calls(/toast\('[^'\n]*not found[^'\n]*'\)/gi), []);
  eq('no "... only" message is left as a short pop-up', calls(/toast\('[^'\n]* only'\)/g), []);
  ok('every refusal of a right stays', !/toast\(denyRight\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)\)/.test(code));
  ok('the access message names the System Administrator, not the COO', /ask your System Administrator/.test(grab('denyRight')) && !/to grant it/.test(grab('denyRight')));
  ok('a later save or a change of screen puts an old message away', /pvxNoSave\(\); return; \} if\(typeof stayOff/.test(code) && /return;\} if\(typeof stayOff==='function'\) stayOff\(\); if\(id!=='admi/.test(code));
  ok('the box is in the page and styled', /id="stayBox" role="alert"/.test(html) && /\.stay\.show\{display:block\}/.test(html));
  ok('the Guide says it', /stays on the screen until you close it/.test(code));
  process.exitCode = report(NAME) ? 1 : 0;
})();

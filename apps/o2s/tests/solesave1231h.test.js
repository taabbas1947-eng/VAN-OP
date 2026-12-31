/* 2026-12-31h (D-522, W4): a DC fix approval is saved whole or not at all. saveSole runs the change on a copy, sends it
   on the revision this tab holds, and changes this screen only when the server has it. */
const H = require('./harness.js'); const vm = require('vm'); const { ok, eq, report, html } = H;
const src = ['merge3', '_srvCopy', 'mergeSrvCopy', 'saveCoverKey', 'saveCover', 'saveSole'].map(n => H.grab(n)).join('\n') + '\nvar SOLE_WAIT_MS=60000;'
  + '\n' + html.match(/function _arrId\([^\n]*/)[0] + '\n' + html.match(/function _eq\([^\n]*/)[0];
let posts = [], toasts = [], answer = null, during = null, timers = 0;
const ctx = { console: { error() {} }, JSON, Math, Object, Array, String, Date, Promise, Number,
  toast: t => toasts.push(t), save() { ctx._saveChg++; }, render() {}, renderApp() {}, pvxNoSave() {}, pushAfterSave() {}, saveStateBusy() {}, saveStateHide() {}, saveNow() {},
  clearTimeout() {}, setTimeout() { timers++; return 1; }, authStopFrom: async () => false, stopSession() {}, setSession() {},
  dataOnly: s => { const o = {}; for (const k in s) if (['currentUser', 'role', 'screen', 'expanded', 'users'].indexOf(k) < 0) o[k] = s[k]; return o; }, ensureState: s => s,
  saveSend: async (body, rev) => { posts.push({ body: JSON.parse(body), rev }); if (during) during(); return answer(JSON.parse(body)); } };
vm.createContext(ctx); vm.runInContext(src, ctx);
const world = () => { posts = []; toasts = []; during = null; timers = 0;
  ctx.state = { currentUser: { name: 'Fahim' }, role: 'Plant Manager', screen: 'today', expanded: {}, orders: [], batches: [{ id: 'B1', producedKg: 200 }, { id: 'B2', producedKg: 50 }], dcFixes: [{ id: 'X', status: 'asked' }] };
  Object.assign(ctx, { _token: 't', _rev: 7, _savePending: false, _savesOut: 0, _saveChg: 0, _saveSess: 0, _saveFailN: 0, _saveShown: false, _saveShownTm: null, _saveTimer: null, _saveQueued: false, _saveOutAt: 0, _buildStale: false });
  ctx._baseSnapshot = JSON.parse(JSON.stringify(ctx.dataOnly(ctx.state))); };
const change = () => { ctx.state.batches[0].producedKg = 300; ctx.state.dcFixes[0].status = 'done'; };
const now = () => [ctx.state.batches[0].producedKg, ctx.state.batches[1].producedKg, ctx.state.dcFixes[0].status, ctx._rev, ctx._savesOut, ctx._savePending].join();
const res = (status, j) => ({ ok: status === 200, status, json: async () => j });
(async () => {
world(); let seen; answer = () => { seen = ctx.state.batches[0].producedKg; return res(200, { rev: 8 }); };
eq('saved: ok', await ctx.saveSole(change), 'ok'); eq('...the screen waited for the server', seen, 200); eq('...then shows it', now(), '300,50,done,8,0,false');
eq('...sent once, on the revision held', posts.map(p => [p.rev, p.body.batches[0].producedKg, p.body.currentUser === undefined].join()).join('|'), '7,300,true'); eq('...who is signed in is kept', ctx.state.currentUser.name, 'Fahim');

world(); answer = () => { const d = JSON.parse(JSON.stringify(ctx._baseSnapshot)); d.batches[0].producedKg = 250; return res(409, { rev: 8, data: d }); };
eq('someone saved meanwhile: clash', await ctx.saveSole(change), 'clash'); eq('...their figure stands, nothing of the fix is kept', now(), '250,50,asked,8,0,false'); eq('...not sent again', posts.length, 1);

world(); during = () => { ctx.state.batches[1].producedKg = 60; ctx._saveChg++; }; answer = () => res(200, { rev: 8 });
await ctx.saveSole(change); eq('a change made while it was on its way is kept and saved next', [now(), timers].join('|'), '300,60,done,8,0,true|2');
world(); during = () => { ctx.state.batches[1].producedKg = 60; ctx._saveChg++; }; answer = () => res(409, { rev: 8, data: JSON.parse(JSON.stringify(ctx._baseSnapshot)) });
await ctx.saveSole(change); eq('...also after a clash, without the fix', now(), '200,60,asked,8,0,true');

world(); answer = () => { throw new Error('net'); }; eq('no answer: stop', await ctx.saveSole(change), 'stop'); eq('...nothing changed here', now(), '200,50,asked,7,0,false'); ok('...it says it cannot tell', /cannot tell if it was saved/.test(toasts.join()));
world(); answer = () => res(502, null); await ctx.saveSole(change); ok('a 502 is the same', /cannot tell/.test(toasts.join()) && now() === '200,50,asked,7,0,false');
world(); answer = () => res(422, { error: 'Refused.' }); await ctx.saveSole(change); ok('refused by the server: said, nothing changed', /nothing was changed\. Refused\./.test(toasts.join()) && now() === '200,50,asked,7,0,false');
world(); ctx._savePending = true; eq('an unsaved change waiting: nothing sent', [await ctx.saveSole(change), posts.length, ctx.state.batches[0].producedKg].join(), 'stop,0,200');
world(); eq('the change cannot be worked out: nothing sent', [await ctx.saveSole(() => { ctx.state.batches[0].producedKg = 1; throw new Error('x'); }), posts.length, ctx.state.batches[0].producedKg].join(), 'stop,0,200');
world(); during = () => { ctx._rev = 9; ctx.state.batches[1].producedKg = 70; }; answer = () => res(200, { rev: 8 }); await ctx.saveSole(change); eq('a reply older than what this tab holds does not put the screen back', [ctx._rev, ctx.state.batches[1].producedKg].join(), '9,70');
world(); let said = 0; ctx.tdLastTaken = { x: 1 }; ctx.tdAfterSave = () => { said++; }; answer = () => res(200, { rev: 8 }); await ctx.saveSole(change); eq('saved: "Done, now waiting on" is said', said, 1);
ctx.tdLastTaken = { x: 1 }; world(); ctx.tdLastTaken = { x: 1 }; answer = () => res(409, null); eq('a clash with no copy is still a clash', await ctx.saveSole(change), 'clash'); eq('...and no "Done" is left for a later action', [said, ctx.tdLastTaken].join(), '1,');
ok('the screen waits, and a send with no answer is given up', /saveCover\(true\)/.test(src) && /saveCover\(false\)/.test(src) && /SOLE_WAIT_MS/.test(src));
ok('a decision made meanwhile is not called "not applied"', html.includes('This fix has just been decided ('));
ok('the approval uses it', /out=await saveSole\(function\(\)\{ q=dcfById\(state,id\); res=dcfApply/.test(html));
report('A DC fix is saved whole or not at all (2026-12-31h)');
})();

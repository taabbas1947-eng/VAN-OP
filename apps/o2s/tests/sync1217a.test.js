/* BUILD 2026-12-17a. A1 of the O2S Pending List (code audit of 16 Dec 2026, ruled for build by
   Tahir on 17 Dec): "The 7-second refresh can undo a save that has just landed."

   Before 17a, startSync's tick checked _savePending only BEFORE its slow /api/state download. A
   save that started and landed during that download moved this tab to rev N+2; the late reply
   (rev N+1, older) was still merged, with base = our own body, so every field we had just saved
   took the server's OLDER value: a gate pass just issued vanished from the screen and _rev went
   back to N+1. Two ticks could also run at once.

   17a: the tick is the named function syncTick(); it never runs twice at once (_syncBusy), and
   after the download it drops the reply (syncReplyStale) when a save started, is still out, or
   landed meanwhile, when the reply is not newer than what this tab holds, or when a box or a
   field was opened meanwhile. The next tick, 7 seconds later, pulls again.

   This test drives the real syncTick, saveNow and merge against a fake server whose /api/state
   reply can be held back. It fails against the build before 17a (syncTick does not exist).
   Run: node apps/o2s/tests/sync1217a.test.js */
const H = require('./harness.js'); const vm = require('vm'); const { ok, eq, report, grab, html } = H;

ok('the refresh tick is a named function the timer calls', /setInterval\(syncTick,\s*7000\)/.test(html));
ok('syncTick exists once', (html.match(/\nasync function syncTick\(/g) || []).length === 1);
ok('syncReplyStale exists once', (html.match(/\nfunction syncReplyStale\(/g) || []).length === 1);
ok('the auto-refresh still takes the server copy as its baseline (26c; since 17d through the one merge, mergeSrvCopy)', /const sb=_srvCopy\(j\.data\);[^\n]*\n\s*state=ensureState\(merge3/.test(grab('mergeSrvCopy')) && /mergeSrvCopy\(j\);/.test(grab('syncTick')));

function world() {
  const C = o => JSON.parse(JSON.stringify(o));
  const server = { rev: 10, data: { orders: [{ id: 'O1', x: 1 }], shipments: [{ id: 'S1', dc: '5400', gatePass: '' }], actionLog: [] } };
  const calls = { rev: 0, state: 0 };
  let held = null;                                   /* a held /api/state reply: { resolve, snap } */
  const ctx = { console, JSON, Math, Array, Object, String, Date, Promise, AbortController,
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0,
    document: { activeElement: null, hidden: false, getElementById: () => null },
    navigator: { onLine: true }, toast() {}, render() {}, authed: () => true, authHdr: () => ({}),
    setSession() {}, renderApp() {}, stopSession() {}, authStopFrom: async () => false,
    ensureState: s => s, checkForNewBuild() {}, hasUnsavedEntry: () => false,
    tdAfterSave() {}, tdLastTaken: null, pushAfterSave() {}, mergeDupNumbers: () => [], logAction() {},
    SESSION_KEYS: ['currentUser', 'role', 'screen', 'expanded'], modalOpen: false };
  ctx.$ = id => (id === 'modalBg' ? { classList: { contains: () => ctx.modalOpen } } : null);
  ctx.fetch = async (url, opt) => {
    const body = opt && opt.body ? JSON.parse(opt.body) : null;
    if (body) {                                       /* POST /api/state, guarded by X-Base-Rev */
      const baseRev = +opt.headers['X-Base-Rev'];
      if (baseRev !== server.rev) return { status: 409, ok: false, json: async () => ({ rev: server.rev, data: C(server.data) }) };
      server.data = body; server.rev++; return { status: 200, ok: true, json: async () => ({ rev: server.rev }) };
    }
    if (url === '/api/rev') { calls.rev++; return { status: 200, ok: true, json: async () => ({ rev: server.rev }) }; }
    calls.state++;
    const snap = { rev: server.rev, data: C(server.data) };   /* what the server had when asked */
    if (w.hold) return new Promise(res => { held = { resolve: () => res({ status: 200, ok: true, json: async () => snap }) }; });
    return { status: 200, ok: true, json: async () => snap };
  };
  vm.createContext(ctx);
  vm.runInContext(['var state, _token="t", _buildStale=false, _rev=10, _savePending=false, _saveTimer=null, _syncOn=false;',
    'let _baseSnapshot=null, _saveRetries=0;',
    grab('dataOnly'), grab('_srvCopy'), grab('_snapBase'), grab('_arrId'), grab('_eq'), grab('merge3'),
    grab('save'), grab('saveNow'), grab('saveZip'), grab('saveSend'),
    (/\nvar _savesOut=[^\n]*;/.exec(html) || [''])[0], (/\nvar SAVE_RETRY_MS=[^\n]*;/.exec(html) || [''])[0],
    (/\nvar _syncBusy=[^\n]*;/.exec(html) || [''])[0],
    ['saveRetryMs', 'saveStateEl', 'saveStateShow', 'saveStateHide', 'saveStateBusy', 'saveStateDone', 'saveFailed', 'saveTryNow', 'saveUnsaved',
     'syncReplyStale', 'pullStart', 'pullReplyStale', 'mergeSrvCopy', 'syncTick'].map(grab).join('\n')].join('\n'), ctx);   /* 2026-12-17d (A4): the shared rule and merge */
  ctx.state = C(server.data); ctx.state.currentUser = { name: 'Zain Ghaffar' }; ctx.state.role = 'Supply Chain';
  vm.runInContext('_snapBase()', ctx);
  const w = { ctx, server, calls, C, hold: false, release: () => { const h = held; held = null; h.resolve(); },
    other: n => { server.data.orders[0].x = n; server.rev++; } };   /* someone else saves */
  return w;
}
const tick = w => vm.runInContext('syncTick()', w.ctx);
const flush = () => new Promise(r => setImmediate(r));

(async () => {
  /* 1. THE A1 CASE: someone saves (rev 11), the tick starts downloading it; meanwhile Zain issues a
        gate pass and his save lands as rev 12; then the rev-11 reply arrives. */
  { const w = world(); w.other(2); w.hold = true;
    const t = tick(w); await flush(); await flush();
    eq('the tick is downloading the other person\'s save', w.calls.state, 1);
    w.ctx.state.shipments[0].gatePass = 'GP-0201';
    vm.runInContext('save()', w.ctx); await vm.runInContext('saveNow()', w.ctx);
    eq('Zain\'s save first meets the other person\'s rev 11 (409), merges and is sent again', w.server.rev, 11);
    await vm.runInContext('saveNow()', w.ctx);
    eq('...and lands as rev 12', w.server.rev, 12);
    eq('the server has the gate pass', w.server.data.shipments[0].gatePass, 'GP-0201');
    w.release(); await t;
    eq('A1: the late, older reply does not take the gate pass off the screen', w.ctx.state.shipments[0].gatePass, 'GP-0201');
    eq('A1: this tab does not go back to the older rev', vm.runInContext('_rev', w.ctx), 12);
    eq('the other person\'s change is still on screen', w.ctx.state.orders[0].x, 2);
    await tick(w);
    eq('the next tick finds nothing new and leaves the gate pass', w.ctx.state.shipments[0].gatePass, 'GP-0201'); }

  /* 2. A save still on its way when the reply arrives: the reply is dropped. */
  { const w = world(); w.other(3); w.hold = true;
    const t = tick(w); await flush(); await flush();
    w.ctx.state.orders[0].mine = 'typed';
    vm.runInContext('save()', w.ctx);                 /* pending, not yet sent */
    w.release(); await t;
    eq('a save waiting to go: the reply is not merged', w.ctx.state.orders[0].x, 1);
    eq('...the local change stays', w.ctx.state.orders[0].mine, 'typed');
    eq('...and _rev is not moved', vm.runInContext('_rev', w.ctx), 10); }

  /* 3. Two ticks never run at once. */
  { const w = world(); w.other(4); w.hold = true;
    const t1 = tick(w); await flush(); await flush();
    await tick(w);
    eq('a second tick while the first downloads asks nothing', w.calls.rev, 1);
    w.release(); await t1;
    eq('...the first tick then merges the other person\'s save', w.ctx.state.orders[0].x, 4);
    eq('...and moves to their rev', vm.runInContext('_rev', w.ctx), 11);
    w.hold = false; w.other(5); await tick(w);
    eq('after it, the next tick runs again', w.ctx.state.orders[0].x, 5); }

  /* 4. The normal case still works: no local activity, someone else saved. */
  { const w = world(); w.other(6); await tick(w);
    eq('another person\'s save shows on this screen', w.ctx.state.orders[0].x, 6);
    eq('...at their rev', vm.runInContext('_rev', w.ctx), 11);
    await tick(w);
    eq('nothing new: no full download', w.calls.state, 1); }

  /* 5. A box opened during the download: not merged under it; merged once it closes. */
  { const w = world(); w.other(7); w.hold = true;
    const t = tick(w); await flush(); await flush();
    w.ctx.modalOpen = true; w.release(); await t;
    eq('a box opened meanwhile: the reply waits', w.ctx.state.orders[0].x, 1);
    w.ctx.modalOpen = false; w.hold = false; await tick(w);
    eq('...and is merged on the next tick after the box closes', w.ctx.state.orders[0].x, 7); }

  /* 6. A failed download does not leave the tick stuck. */
  { const w = world(); const real = w.ctx.fetch; let n = 0;
    w.ctx.fetch = async (u, o) => { if (u === '/api/state' && !n++) throw new Error('dropped'); return real(u, o); };
    w.other(8); await tick(w);
    eq('a dropped download changes nothing', w.ctx.state.orders[0].x, 1);
    await tick(w);
    eq('...and the next tick still runs and merges', w.ctx.state.orders[0].x, 8); }

  /* 7. syncReplyStale on its own */
  { const w = world();
    const st = (j, c, s, r) => { w.ctx.jj = j; return vm.runInContext('syncReplyStale(jj,{chg:' + c + ',sess:' + s + ',rev:' + r + '})', w.ctx); };   /* 17d: the start is 1 object (pullStart) */
    const good = { rev: 11, data: { orders: [] } };
    eq('a newer reply with nothing happening locally is used', st(good, 0, 0, 10), false);
    eq('nothing changed here and a lower rev (the server copy restored): it is taken, as before 17a', st({ rev: 9, data: { orders: [] } }, 0, 0, 10), false);
    eq('the same rev is dropped', st({ rev: 10, data: { orders: [] } }, 0, 0, 10), true);
    eq('a reply without records is dropped', st({ rev: 11 }, 0, 0, 10), true);
    eq('a change made meanwhile drops it', st(good, -1, 0, 10), true);
    eq('signing in again meanwhile drops it', st(good, 0, -1, 10), true);
    eq('our own save landing meanwhile drops it', st(good, 0, 0, 9), true); }

  /* 8. 17a review: a download that stalls gives up after 45 seconds; the refresh does not stop for good. */
  { const w = world(); const real = w.ctx.fetch; const give = []; let stall = true;
    w.ctx.setTimeout = (f, ms) => { if (ms === 45000) give.push(f); return 1; };
    w.ctx.fetch = (u, o) => (u === '/api/state' && stall) ? new Promise((res, rej) => o.signal.addEventListener('abort', () => rej(new Error('aborted')))) : real(u, o);
    w.other(9); const t = tick(w); await flush(); await flush();
    eq('a stalled download: the tick has set a 45-second limit', give.length, 1);
    await tick(w);
    eq('...and while it waits a second tick asks nothing', w.calls.rev, 1);
    give[0](); await t;
    eq('...the limit ends the wait and frees the refresh', vm.runInContext('_syncBusy', w.ctx), false);
    stall = false; await tick(w);
    eq('...and the next tick brings the other person\'s save', w.ctx.state.orders[0].x, 9); }
  ok('both refresh downloads carry the time limit', (H.grab('syncTick').match(/signal:_ac\?_ac\.signal:undefined/g) || []).length === 2);

  report('sync1217a');
})();

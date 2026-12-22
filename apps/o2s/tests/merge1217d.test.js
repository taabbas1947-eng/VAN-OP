/* BUILD 2026-12-17d. A4 of the O2S Pending List (code audit of 16 Dec 2026), with A20.
   The server's copy came into a tab by 4 paths, each with its own copy of the merge and its own rule for a reply
   that is no longer new: the save's 409 (saveNow), the background refresh (syncTick), the small-remainder check
   (tinyFresh) and Check the latest records (srvUpToDate). A1 came from that; A20: tinyFresh merged a reply while
   a save was on its way, and srvUpToDate merged one when j.rev was above a rev that had moved during the download.
   17d: 1 merge (mergeSrvCopy) and 1 rule (pullStart + pullReplyStale) for all 4.
   Fails on the build before 17d. Run: node apps/o2s/tests/merge1217d.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, eq, report, html } = H;
const g = n => { try { return H.grab(n); } catch (e) { return ''; } };
const C = o => JSON.parse(JSON.stringify(o));

/* 1. one merge, one rule */
const body = html.replace(/\nfunction merge3\([\s\S]*?\n\}\n/, '\n');
eq('the 3-way merge of the server copy is written once (outside merge3 itself)', (body.match(/merge3\(base, (dataOnly\(state\)|loc), j\.data\)/g) || []).length, 1);   /* 22i (D-447): this tab's copy is taken once, as loc */
ok('...and it is in mergeSrvCopy', /merge3\(base, (dataOnly\(state\)|loc), j\.data\)/.test(g('mergeSrvCopy')));
['saveNow', 'syncTick', 'tinyFresh', 'srvUpToDate'].forEach(f =>
  ok(f + ' merges through mergeSrvCopy and nothing else', /mergeSrvCopy\(j\);/.test(g(f)) && !/merge3\(/.test(g(f))));
['tinyFresh', 'srvUpToDate', 'syncTick'].forEach(f =>
  ok(f + ' takes pullStart() before it downloads', g(f).indexOf('pullStart()') > -1 && g(f).indexOf('pullStart()') < g(f).indexOf("fetch('/api/state'")));
ok('tinyFresh and srvUpToDate ask pullCheckVerdict (which asks pullReplyStale); the refresh through syncReplyStale', /pullCheckVerdict\(j,t0\)/.test(g('tinyFresh')) && /pullCheckVerdict\(j,t0\)/.test(g('srvUpToDate')) && /pullReplyStale\(j,t0\)/.test(g('pullCheckVerdict')) && /pullReplyStale\(j,t0\)/.test(g('syncReplyStale')));
ok('the old rules are gone (j.rev<_rev in tinyFresh, j.rev<=_rev in srvUpToDate)', !/j\.rev<_rev\) return true/.test(g('tinyFresh')) && !/j\.rev<=_rev/.test(g('srvUpToDate')));

/* 2. the rule on its own, and the A20 replays, on the real functions */
function world(srvRev, srvData, during) {
  const ctx = { console, JSON, Math, Array, Object, String, Date, Promise, setTimeout: (f, ms) => 1, clearTimeout() {}, AbortController,
    SESSION_KEYS: ['currentUser', 'role', 'screen', 'expanded'], ensureState: s => s, toast() {}, authHdr: () => ({}) };
  ctx.fetch = async (u) => { if (u === '/api/rev') return { ok: true, status: 200, json: async () => ({ rev: srvRev }) };
    if (during) during(ctx); return { ok: true, status: 200, json: async () => ({ rev: srvRev, data: C(srvData) }) }; };
  vm.createContext(ctx);
  vm.runInContext(['var state, _token="t", _rev=5, _savePending=false, _savesOut=0, _saveChg=0, _saveSess=0;', 'let _baseSnapshot=null;',
    ['dataOnly', '_srvCopy', '_arrId', '_eq', 'merge3', 'pullStart', 'pullReplyStale', 'pullCheckVerdict', 'mergeSrvCopy', 'tinyFresh', 'srvUpToDate'].map(g).join('\n')].join('\n'), ctx);
  ctx.state = { orders: [{ id: 'O1', po: '22868', note: 'mine' }], batches: [], shipments: [], masters: {}, currentUser: { name: 'Saad Jamal' }, role: 'Supply Chain' };
  vm.runInContext('_baseSnapshot=dataOnly(state)', ctx);
  return ctx;
}
const srv = { orders: [{ id: 'O1', po: '22868', note: 'mine' }, { id: 'O2', po: '22900' }], batches: [], shipments: [], masters: {} };
(async () => {
  try { const w = world(9, srv), st = (j, t0) => { w.jj = j; w.tt = t0; return vm.runInContext('pullReplyStale(jj,tt)', w); };
    const t0 = vm.runInContext('pullStart()', w), rec = r => ({ rev: r, data: C(srv) });
    eq('a newer copy with nothing changed here: merged', st(rec(9), t0), false);
    eq('the same rev: not merged', st(rec(5), t0), true);
    eq('a lower rev with nothing changed here (the server copy restored): merged, by every path alike', st(rec(3), t0), false);
    eq('not the records: not merged', st({ rev: 9 }, t0), true);
    eq('no start taken: not merged', st(rec(9), null), true);
    vm.runInContext('_savesOut=1', w); eq('a save on its way: not merged', st(rec(9), t0), true); vm.runInContext('_savesOut=0; _savePending=true', w);
    eq('a save waiting: not merged', st(rec(9), t0), true); vm.runInContext('_savePending=false; _saveChg=1', w);
    eq('a save made since the start: not merged', st(rec(9), t0), true); vm.runInContext('_saveChg=0; _rev=6', w);
    eq('a save landed since the start: not merged', st(rec(9), t0), true); vm.runInContext('_rev=5; _saveSess=1', w);
    eq('signed in again since the start: not merged', st(rec(9), t0), true); }
  catch (e) { ok('the shared rule pullStart/pullReplyStale exists and runs (' + e.message + ')', false); }

  /* A20: the small-remainder check while a save goes out during its download */
  { const w = world(9, srv, c => vm.runInContext('_saveChg++; _savesOut=1', c));
    eq('tinyFresh: a save went out during the download: "could not check", nothing is closed', await vm.runInContext('tinyFresh()', w), false);
    eq('...and the reply is not merged over it', w.state.orders.length, 1);
    eq('...and the rev is not moved', vm.runInContext('_rev', w), 5); }
  { const w = world(6, srv, c => vm.runInContext('_saveChg++; _rev=6', c));
    eq('tinyFresh: a save of ours landed during the download, the reply not newer: checked (this tab holds the newest)', await vm.runInContext('tinyFresh()', w), true);
    eq('...the reply is not merged, the rev stays the save\'s', vm.runInContext('_rev', w), 6); }
  { /* review of 17d, Major 1: my save landed (6), then someone else saved (7) before the download was served */
    const w = world(7, srv, c => vm.runInContext('_saveChg++; _rev=6', c));
    eq('tinyFresh: a newer copy came while my save landed: could not check, nothing is closed', await vm.runInContext('tinyFresh()', w), false);
    eq('...and nothing is merged (the next check brings it in)', w.state.orders.length, 1); }
  { const w = world(9, srv, c => vm.runInContext('_saveSess++', c));
    eq('tinyFresh: someone signed in again during the download: could not check', await vm.runInContext('tinyFresh()', w), false); }
  { const w = world(3, srv);
    eq('tinyFresh: the server copy restored (a lower rev, nothing changed here): taken, and checked', await vm.runInContext('tinyFresh()', w), true);
    ok('...the restored copy is in, so the close looks at its figures', w.state.orders.length === 2 && vm.runInContext('_rev', w) === 3); }
  { const w = world(9, srv);
    eq('tinyFresh: a newer copy, nothing changed here: merged', await vm.runInContext('tinyFresh()', w), true);
    ok('...the other order is in, mine kept, signed-in person kept', w.state.orders.length === 2 && w.state.orders[0].note === 'mine' && w.state.currentUser.name === 'Saad Jamal' && vm.runInContext('_rev', w) === 9); }

  /* Check the latest records: a save on its way during the download (the old rule only looked at j.rev<=_rev) */
  { const w = world(9, srv, c => vm.runInContext('_saveChg++; _savesOut=1', c));
    eq('srvUpToDate: a save went out during the download: look again (false)', await vm.runInContext('srvUpToDate()', w), false);
    ok('...and the reply is not merged over it', w.state.orders.length === 1 && vm.runInContext('_rev', w) === 5); }
  { /* review of 17d, Major 1 */ const w = world(7, srv, c => vm.runInContext('_saveChg++; _rev=6', c));
    eq('srvUpToDate: a newer copy came while my save landed: look again (false), not a silent pass', await vm.runInContext('srvUpToDate()', w), false); }
  { const w = world(6, srv, c => vm.runInContext('_saveChg++; _rev=6', c)); w.sig = 'A';
    eq('srvUpToDate: my save landed, the reply not newer, the record unchanged: up to date', await vm.runInContext('srvUpToDate(function(){ return sig; })', w), true);
    const w2 = world(6, srv, c => { vm.runInContext('_saveChg++; _rev=6', c); c.sig = 'B'; }); w2.sig = 'A';
    eq('...the record changed meanwhile (my save\'s clash merged it): look again, also when not strict', await vm.runInContext('srvUpToDate(function(){ return sig; })', w2), false); }
  { /* review of 17d, Major 2: a failed save stays pending; every decision passed unchecked */
    let asked = 0; const w = world(9, srv); w.fetch = async () => { asked++; throw new Error('should not be asked'); };
    vm.runInContext('_savePending=true', w); w.setTimeout = f => { f(); return 1; };
    eq('srvUpToDate: a save of mine still failing after the wait: look again (false), not "up to date"', await vm.runInContext('srvUpToDate()', w), false);
    eq('...without downloading the records', asked, 0); }
  { const w = world(3, srv);
    eq('srvUpToDate: the server copy restored (a lower rev, nothing changed here): taken, as the refresh does', await vm.runInContext('srvUpToDate()', w), false);
    ok('...the restored copy is in', w.state.orders.length === 2 && vm.runInContext('_rev', w) === 3); }
  { const w = world(9, srv);
    eq('srvUpToDate: a newer copy: merged, and "look again" (false)', await vm.runInContext('srvUpToDate()', w), false);
    eq('...merged', w.state.orders.length, 2); }
  process.exitCode = report('merge1217d') ? 1 : 0;
})();

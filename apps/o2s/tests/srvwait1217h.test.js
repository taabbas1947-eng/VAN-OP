/* 17 Dec 2026 (2026-12-17h), A9 of the O2S Pending List (code audit of 16 Dec 2026):
   "Check the latest records" (srvUpToDate) waited 4 s at most for this tab's own save, but a save could take 9 s;
   the sheet then said the records had changed, about a change of the person's own. It now waits while the save is on
   its way, up to 30 s, and if it has not landed the sheet says to wait for Saved. Run: node srvwait1217h.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, eq, report, html } = H;
const g = n => { try { return H.grab(n); } catch (e) { return ''; } };
const C = o => JSON.parse(JSON.stringify(o));
const srv = { orders: [{ id: 'O1', po: '22868', note: 'mine' }], batches: [], shipments: [], masters: {} };

/* a tab whose timers run (each 250 ms step counted), and whose save lands after `landAt` steps */
function world(o) {
  const ctx = { console, JSON, Math, Array, Object, String, Date, Promise, AbortController, clearTimeout() {},
    SESSION_KEYS: ['currentUser', 'role', 'screen', 'expanded'], ensureState: s => s, authHdr: () => ({}), toasts: [], fetches: 0, steps: 0 };
  ctx.toast = m => ctx.toasts.push(m);
  ctx.setTimeout = (f, ms) => { if (ms === 250) { ctx.steps++; if (o.landAt != null && ctx.steps >= o.landAt) vm.runInContext('_savePending=false; _savesOut=0;', ctx); } setImmediate(f); return 1; };
  ctx.fetch = async () => { ctx.fetches++; return { ok: true, status: 200, json: async () => ({ rev: 5, data: C(srv) }) }; };
  vm.createContext(ctx);
  vm.runInContext(['var state, _token="t", _rev=5, _savePending=' + !!o.pending + ', _savesOut=' + (o.out || 0) + ', _saveChg=0, _saveSess=0' + (o.noFailVar ? '' : ', _saveFailN=' + (o.fail || 0)) + ';', 'let _baseSnapshot=null;',
    ['dataOnly', '_srvCopy', '_arrId', '_eq', 'merge3', 'pullStart', 'pullReplyStale', 'pullCheckVerdict', 'mergeSrvCopy', 'srvStaleMsg', 'srvUpToDate'].map(g).join('\n')].join('\n'), ctx);
  ctx.state = { orders: [{ id: 'O1', po: '22868', note: 'mine' }], batches: [], shipments: [], masters: {}, currentUser: { name: 'Saad Jamal' }, role: 'Supply Chain' };
  vm.runInContext('_baseSnapshot=dataOnly(state)', ctx);
  return ctx;
}
const run = (w, e) => vm.runInContext(e || 'srvUpToDate()', w);
const why = w => vm.runInContext('srvUpToDate.why', w);

(async () => { try {
  ok('srvStaleMsg exists', !!g('srvStaleMsg'));
  /* 1. the save the audit named: 9 s (36 steps of 250 ms) */
  { const w = world({ pending: true, out: 1, landAt: 36 });
    eq('a save that takes 9 s: the check waits for it and then says up to date', await run(w), true);
    ok('...it waited about 9 s, not 4', w.steps >= 36 && w.steps < 40);
    eq('...it looked at the server once, after the save', w.fetches, 1);
    ok('...and told the person it was waiting (after 1 s)', w.toasts.some(t => /Waiting for your last change to save/.test(t)));
    eq('...nothing is marked as not saved', why(w), ''); }
  /* 2. a quick save: no waiting note */
  { const w = world({ pending: true, landAt: 2 });
    eq('a save that lands in half a second: up to date', await run(w), true);
    ok('...and no waiting note', !w.toasts.some(t => /Waiting for your last change/.test(t))); }
  /* 3. the cap */
  { const w = world({ pending: true, out: 1 });
    eq('a save still on its way after 30 s: not up to date', await run(w), false);
    eq('...it gave up after 30 s (120 steps)', w.steps, 120);
    eq('...without a download', w.fetches, 0);
    eq('...the reason is our own save', why(w), 'saving');
    ok('...and the sheet says so, not that someone changed it', /has not reached the server yet[\s\S]*Wait for Saved/.test(run(w, 'srvStaleMsg("The records changed a moment ago.")'))); }
  /* 4. a failed save is not waited for */
  { const w = world({ pending: true, fail: 1 });
    eq('a save that has failed (retry waiting): no waiting at all', await run(w), false);
    eq('...0 steps', w.steps, 0);
    eq('...the reason is a failed save', why(w), 'failed');
    ok('...and the sheet points to the red note', /did not save[\s\S]*red note/.test(run(w, 'srvStaleMsg("x")'))); }
  { const w = world({ pending: true }); vm.runInContext('var _buildStale=true;', w);
    eq('O2S updated while the page was open (the save cannot go): no waiting', await run(w), false);
    eq('...0 steps', w.steps, 0);
    eq('...the reason is a failed save', why(w), 'failed'); }
  { const w = world({ pending: true, noFailVar: true, landAt: 3 });
    eq('the check works where _saveFailN is not defined (as in older tests)', await run(w), true); }
  /* 5. nothing pending: no wait, the reason cleared from an earlier call */
  { const w = world({});
    vm.runInContext('srvUpToDate.why="saving"', w);
    eq('nothing of ours pending: checks at once', await run(w), true);
    eq('...0 steps', w.steps, 0);
    eq('...an earlier "saving" is cleared', why(w), '');
    eq('...and the sheet keeps its own words', run(w, 'srvStaleMsg("The records changed a moment ago.")'), 'The records changed a moment ago.'); }
  /* 6. the sheets use it */
  const n = (html.match(/toast\(srvStaleMsg\(/g) || []).length;
  eq('29 sheets say "wait for Saved" when it was our own save (stock move approve and refuse, fix production ask and approve, 2 case steps, DC fix approve; 17m: set a line to its trucks; 22k: check a new order, save a correction, closed-short count; 24d: a large write-off answered; 25a: a truck correction saved, a request cancelled; 25c: a packed lot inspection; 26b: an order that is a repeat; 27d: which price goes on the pack, with bags packed; 27f: the QCM on bad bags in a lot; 27h: ask the CFO about a price on the bag, and the answer; 28a: which date is right; 29b: which price is right); 31d: DC fix refused and cancelled, truck came back, and the shared no-check stop', n, 29);
  ok('...and the truck sheets too (nlTk)', /why=srvStaleMsg\(changedMsg\|\|'The stock for this truck changed a moment ago/.test(html));
  ok('the old 4-second wait is gone', !/_w<16&&_savePending/.test(g('srvUpToDate')));
  } catch (e) { ok('the checks ran to the end (stopped: ' + e.message + ')', false); }
  process.exitCode = report('Check the latest records waits for your own save (2026-12-17h, A9)') ? 1 : 0;
})();

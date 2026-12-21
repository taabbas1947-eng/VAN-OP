/* BUILD 2026-12-21a. The O2S findings of the code audit of 17 Dec 2026 (D-438), built on Tahir's ruling of
   21 Dec 2026: "All 5" and, for a refused save, "Load server copy".

   #5  public-routes.js: one failed lab report PDF threw inside an async route with nothing to catch it, so the
       Node process stopped and O2S, C2M and the launcher went down for everyone. Now the failure is caught and
       answered 500 (or the half-sent PDF is cut off), and the server goes on.
   #3  Edit shipment kept the truck's records themselves. A save clash merged while the box was open swaps in
       new copies, so Save changes wrote into the old ones and said "Shipment updated". Now Save looks the truck
       up again by its id and refuses if it is gone or someone changed it meanwhile.
   #4  merge3: a list this tab emptied "won" over the server, so rows another person had just added were lost.
       Now an emptied list is merged row by row, as a non-empty list is.
   #10 One tab sent several saves at once, and a clash reply older than what the tab already holds was merged
       (the screen went back for a moment). Now one save at a time (the next waits for the answer, at most 60 s),
       and an older clash reply is not merged; the save is sent again.
   #11 After the server refused a save the tab was stuck: refresh stopped and Try now sent the same data again.
       Now the red note offers Load the saved records: the refused change is dropped, the server copy is loaded,
       the refresh starts again and the action log says so.
   #12 Any filter or search left set counted as typing, so the 7-second refresh stopped. Filters and searches
       whose value the screen keeps (data-view) no longer count.

   Every check below fails on the build before 21a (2026-12-17n).
   Run: node apps/o2s/tests/audit1221a.test.js */
const H = require('./harness.js'); const vm = require('vm'); const path = require('path');
const { ok, eq, report, grab, html } = H;
const C = o => JSON.parse(JSON.stringify(o));

/* ---------------- #4 merge3: an emptied list ---------------- */
{
  const ctx = { JSON, Object, Array, String }; vm.createContext(ctx);
  vm.runInContext([grab('_arrId'), grab('_eq'), grab('merge3')].join('\n'), ctx);
  const m = (b, l, s) => ctx.merge3(b, l, s);
  const A = { id: 'a', kg: 10 }, B = { id: 'b', kg: 5 };
  eq('#4 we emptied the list, they added a row: their new row is kept', JSON.stringify(m([A], [], [A, B])), JSON.stringify([B]));
  eq('#4 we emptied the list, they left it: it stays empty', JSON.stringify(m([A], [], [A])), JSON.stringify([]));
  eq('#4 we emptied the list, they changed the row we removed: their changed row is kept (a conflict keeps the data)', JSON.stringify(m([A], [], [{ id: 'a', kg: 12 }])), JSON.stringify([{ id: 'a', kg: 12 }]));
  eq('#4 both emptied: empty', JSON.stringify(m([A], [], [])), JSON.stringify([]));
  const loc = []; eq('#4 no real baseline (base is this tab\'s own list): every server row is kept, as before', JSON.stringify(m(loc, loc, [A])), JSON.stringify([A]));
  eq('#4 a non-empty list is merged as before', JSON.stringify(m([A], [A, B], [A])), JSON.stringify([A, B]));
  eq('#4 a list of plain values keeps the old rule', JSON.stringify(m(['x'], [], ['x', 'y'])), JSON.stringify([]));
  /* the whole record: Production removes the only lot on a batch while another device adds one */
  const base = { batches: [{ id: 'B1', lots: [{ id: 'L1', kg: 100 }] }] };
  const mine = { batches: [{ id: 'B1', lots: [] }] };
  const theirs = { batches: [{ id: 'B1', lots: [{ id: 'L1', kg: 100 }, { id: 'L2', kg: 50 }] }] };
  eq('#4 the audit example: the lot added on another device survives the removal of the only lot', JSON.stringify(m(base, mine, theirs).batches[0].lots), JSON.stringify([{ id: 'L2', kg: 50 }]));
}

/* ---------------- #3 Edit shipment after a merge ---------------- */
{
  function box() {
    const toasts = [], logs = [];
    const ctx = { console, JSON, Math, Object, Array, String, Date, toasts, logs,
      may: () => true, denyRight: () => 'no', toast: m => toasts.push(m), truckDateGate: () => '', TODAY: new Date('2026-12-21T09:00:00Z'), DC_GO_LIVE: '2026-07-01',
      logAction: m => logs.push(m), recordCorrection() {}, save() { ctx.saved = (ctx.saved || 0) + 1; }, closeModal() {}, render() {}, renderShipEdit() {}, confirm: () => true,
      $: () => ({ classList: { add() {} } }) };
    ctx.state = { orders: [{ id: 'O1', po: 'PO-1', lines: [{ id: 'L1', brand: 'Vital Urea', ordered: 1000, dispatched: 400, delivered: 0 }] }],
      shipments: [{ id: 'S1', dispId: 'D1', po: 'PO-1', lid: 'L1', brand: 'Vital Urea', kg: 400, dispatch: '2026-12-20', destination: 'Multan', carrier: 'TCS', vehicle: 'LES-1', dc: '5400', bilty: '', delivered: null, stage: 'released', dispCounted: true, qa: { pass: true } }],
      audit: [], actionLog: [] };
    vm.createContext(ctx);
    vm.runInContext('let shipEditForm=null;\n' + ['_av', 'shipRowsByKey', 'openShipEdit', 'saveShipEdit'].concat(/\nfunction shipEditSig\(/.test(html) ? ['shipEditSig', 'shipEditFresh'] : []).map(grab).join('\n') + '\nglobalThis.form=()=>shipEditForm;', ctx);
    return ctx;
  }
  { const b = box(); b.openShipEdit('D1'); b.form().vehicle = 'LES-2';
    b.state = C(b.state);   /* a save clash merged while the box was open: every record is a new copy */
    b.saveShipEdit();
    eq('#3 after a merge, Save changes writes to the truck in the records', b.state.shipments[0].vehicle, 'LES-2');
    eq('#3 the line totals are those of the record in the records', b.state.orders[0].lines[0].dispatched, 400);
    ok('#3 it is saved and said', b.saved === 1 && b.toasts.indexOf('Shipment updated') > -1, JSON.stringify(b.toasts)); }
  { const b = box(); b.openShipEdit('D1'); b.form().vehicle = 'LES-2';
    b.state = C(b.state); b.state.shipments[0].vehicle = 'LES-9';   /* someone else changed the truck meanwhile */
    b.saveShipEdit();
    eq('#3 a truck someone else changed meanwhile is not overwritten', b.state.shipments[0].vehicle, 'LES-9');
    ok('#3 and it says so, and nothing is saved', !b.saved && b.toasts.some(t => /Someone changed this truck while this box was open/.test(t)), JSON.stringify(b.toasts)); }
  { const b = box(); b.openShipEdit('D1'); b.form().vehicle = 'LES-2';
    b.state = C(b.state); b.state.shipments = [];   /* the truck was cancelled meanwhile */
    b.saveShipEdit();
    ok('#3 a truck no longer in the records: refused, nothing saved', !b.saved && b.toasts.some(t => /no longer in the records/.test(t)), JSON.stringify(b.toasts)); }
  { const b = box(); b.openShipEdit('D1'); b.form().vehicle = 'LES-2';
    b.state = C(b.state); b.state.shipments.push({ id: 'S2', dispId: 'D1', po: 'PO-1', lid: 'L1', brand: 'Vital Urea', kg: 100, vehicle: 'LES-1', dc: '5400' });
    b.saveShipEdit();
    ok('#3 review: a PO added to the truck meanwhile: refused, nothing saved', !b.saved && b.toasts.some(t => /added a PO to this truck/.test(t)) && b.state.shipments[0].vehicle === 'LES-1', JSON.stringify(b.toasts)); }
  { const b = box(); b.openShipEdit('D1'); b.form().dc = '5401'; b.saveShipEdit();
    eq('#3 with no merge in between, the edit is saved as before', b.state.shipments[0].dc, '5401'); }
}

/* ---------------- #10 and #11 saving ---------------- */
function world(opt) {
  opt = opt || {};
  const server = { rev: 10, data: { orders: [{ id: 'O1', x: 1 }], shipments: [], actionLog: [] } };
  const posts = []; const held = []; let timers = [], tid = 0;
  const ctx = { console, JSON, Math, Array, Object, String, Promise, AbortController, posts, held, server,
    Date: { now: () => ctx.now, prototype: Date.prototype }, now: 1000000,
    setTimeout: (f, ms) => { const id = ++tid; timers.push({ f, ms, id }); return id; }, clearTimeout: id => { timers = timers.filter(t => t.id !== id); },   /* review: a cleared timer really is cleared */ setInterval: () => 0,
    document: { activeElement: null, hidden: false, getElementById: () => null, body: null },
    navigator: { onLine: true }, toast() {}, render() {}, authed: () => true, authHdr: () => ({}),
    setSession() {}, renderApp() {}, stopSession() {}, authStopFrom: async () => false, closeModal() {},
    ensureState: s => s, tdAfterSave() {}, tdLastTaken: null, pushAfterSave() {}, mergeDupNumbers: () => [],
    logAction: m => { (ctx.state.actionLog = ctx.state.actionLog || []).push({ what: m }); },
    SESSION_KEYS: ['currentUser', 'role', 'screen', 'expanded'], confirm: () => true };
  ctx.$ = () => null;
  ctx.runTimers = () => { const t = timers; timers = []; t.forEach(x => x.f()); };
  ctx.runDue = lim => { const t = timers.filter(x => (x.ms || 0) <= lim); timers = timers.filter(x => (x.ms || 0) > lim); t.forEach(x => x.f()); };
  ctx.fetch = async (url, o) => {
    if (o && o.method === 'POST') {
      const p = { body: JSON.parse(o.body), base: +o.headers['X-Base-Rev'] }; posts.push(p);
      const answer = () => {
        if (p.force) return p.force;
        if (p.base !== server.rev) return { status: 409, ok: false, json: async () => ({ rev: server.rev, data: C(server.data) }) };
        server.data = p.body; server.rev++; return { status: 200, ok: true, json: async () => ({ rev: server.rev }) };
      };
      if (opt.hold) return new Promise(res => held.push({ p, go: () => res(answer()) }));
      return answer();
    }
    return { status: 200, ok: true, json: async () => ({ rev: server.rev, data: C(server.data) }) };
  };
  vm.createContext(ctx);
  vm.runInContext(['var state={orders:[{id:"O1",x:1}],shipments:[],actionLog:[],currentUser:{name:"t"},role:"COO",screen:"today",expanded:{}}, _token="t", _buildStale=false, _rev=10, _savePending=false, _saveTimer=null, _syncOn=false, PVX=null;',
    'let _baseSnapshot=null, _saveRetries=0;',
    grab('dataOnly'), grab('_srvCopy'), grab('_snapBase'), grab('_arrId'), grab('_eq'), grab('merge3'),
    grab('save'), grab('saveNow'), grab('saveZip'), grab('saveSend'),
    (/\nvar _savesOut=[^\n]*;/.exec(html) || [''])[0], (/\nvar SAVE_RETRY_MS=[^\n]*;/.exec(html) || [''])[0],
    (/\nvar _saveQueued=[^\n]*;/.exec(html) || [''])[0],
    ['saveRetryMs', 'saveStateEl', 'saveStateShow', 'saveStateHide', 'saveStateBusy', 'saveStateDone', 'saveStateReset', 'saveFailed', 'saveTryNow', 'saveUnsaved',
     'pullStart', 'pullReplyStale', 'mergeSrvCopy'].map(grab).join('\n'),
    /\nasync function saveDropReload\(/.test(html) ? grab('saveDropReload') : '',
    '_snapBase();'].join('\n'), ctx);
  return ctx;
}
const tick = () => new Promise(r => setImmediate(r));
async function flush(n) { for (let i = 0; i < (n || 8); i++) await tick(); }

(async () => {
  /* #10: one save at a time */
  { const w = world({ hold: true });
    vm.runInContext('state.orders[0].x=2; _savePending=true; _saveChg++; saveNow();', w); await flush();
    vm.runInContext('state.orders[0].x=3; _savePending=true; _saveChg++; saveNow();', w); await flush();
    eq('#10 a second change while a save is on its way does not send a second save at once', w.posts.length, 1);
    w.held.shift().go(); await flush(); w.runTimers(); await flush();
    eq('#10 when the first is answered, the waiting change goes', w.posts.length, 2);
    eq('#10 it goes on the new revision, so it is not a clash', w.posts[1].base, 11);
    w.held.shift().go(); await flush();
    eq('#10 both changes reach the server', w.server.data.orders[0].x, 3);
    eq('#10 and the tab is not left waiting', w._savePending, false); }
  { const w = world({ hold: true });
    vm.runInContext('state.orders[0].x=2; _savePending=true; _saveChg++; saveNow();', w); await flush();
    w.now += 61000;   /* the first save has been out for more than 60 s */
    vm.runInContext('state.orders[0].x=3; _savePending=true; _saveChg++; saveNow();', w); await flush();
    eq('#10 a save out for more than 60 s does not hold the next one (as before)', w.posts.length, 2); }
  { const w = world({ hold: true });
    vm.runInContext('state.orders[0].x=2; _savePending=true; _saveChg++; saveNow();', w); await flush();
    w.now += 5000;   /* a change 5 s later, behind a save that never answers */
    vm.runInContext('state.orders[0].x=3; _savePending=true; _saveChg++; saveNow();', w); await flush();
    eq('#10 review: the change waits behind the save on its way', w.posts.length, 1);
    w.runDue(1000); await flush();
    eq('#10 review: nothing goes before the 60 s are up', w.posts.length, 1);
    w.now += 56000; w.runDue(60000); await flush();
    eq('#10 review: when the first save has not answered in 60 s, the waiting change goes by itself', w.posts.length, 2); }
  { const w = world({ hold: true });
    vm.runInContext('state.orders[0].x=2; _savePending=true; _saveChg++; saveNow();', w); await flush();
    vm.runInContext('state.orders[0].x=3; _savePending=true; _saveChg++; saveNow();', w); await flush();
    w.held.shift().go(); await flush(); w.runDue(0); await flush();
    eq('#10 review: when the first save lands, the waiting change goes at once (not at the 60 s wake)', w.posts.length, 2); }
  { const w = world({ hold: true });
    vm.runInContext('state.orders[0].x=2; _savePending=true; _saveChg++; saveNow();', w); await flush();
    /* meanwhile this tab moved to rev 12 (a newer copy was merged); the server answers this save with an older copy */
    vm.runInContext('_rev=12;', w);
    const h = w.held.shift(); h.p.force = { status: 409, ok: false, json: async () => ({ rev: 11, data: { orders: [{ id: 'O1', x: 1 }], shipments: [], actionLog: [] } }) };
    h.go(); await flush();
    eq('#10 a clash answer older than what this tab holds is not merged: the change stays on screen', w.state.orders[0].x, 2);
    eq('#10 and the tab keeps its newer revision', w._rev, 12);
    ok('#10 and the save is sent again', w._savePending === true && w._saveTimer != null); }
  { const w = world({ hold: true });
    vm.runInContext('state.orders[0].x=2; _savePending=true; _saveChg++; saveNow();', w); await flush();
    /* the server copy was reset (year-end reset or Import a snapshot): a lower revision, nothing moved here */
    const h = w.held.shift(); h.p.force = { status: 409, ok: false, json: async () => ({ rev: 3, data: { orders: [{ id: 'O9', x: 9 }], shipments: [], actionLog: [] } }) };
    h.go(); await flush();
    eq('#10 a reset server copy (lower revision, nothing moved here) is still merged, as before', w._rev, 3); }

  { const w = world();
    vm.runInContext('state.orders=[]; state.shipments=[]; state._wholeReplace={at:"2026-12-21T10:00:00Z",why:"Year-end reset"};', w);
    vm.runInContext('mergeSrvCopy({rev:11,data:{orders:[{id:"O1",x:5},{id:"O2",x:1}],shipments:[{id:"S1"}],actionLog:[]}});', w);
    eq('#4 review: a clash during the year-end reset does not bring old orders back', w.state.orders.length, 0);
    eq('#4 review: nor old trucks', w.state.shipments.length, 0);
    const w2 = world();
    vm.runInContext('state.orders=[];', w2);
    vm.runInContext('mergeSrvCopy({rev:11,data:{orders:[{id:"O1",x:1},{id:"O2",x:1}],shipments:[],actionLog:[]}});', w2);
    eq('#4 review: without the reset mark, their added order is kept', JSON.stringify(w2.state.orders), JSON.stringify([{ id: 'O2', x: 1 }]));
    const w3 = world();
    vm.runInContext('state.orders=[]; state._wholeReplace={at:"A",why:"Year-end reset"};', w3);
    vm.runInContext('mergeSrvCopy({rev:11,data:{orders:[{id:"O2",x:1}],shipments:[],actionLog:[],_wholeReplace:{at:"A",why:"Year-end reset"}}});', w3);
    eq('#4 review: once the server has the reset, later orders merge as usual', w3.state.orders.length, 1); }

  /* #11: a refused save, and Load the saved records */
  { const w = world();
    vm.runInContext('state.orders=[]; _savePending=true; _saveChg++;', w);
    const realFetch = w.fetch;
    w.fetch = (f => async (url, o) => (o && o.method === 'POST') ? { status: 422, ok: false, json: async () => ({ refused: true, error: 'This save would remove more than half of the orders.' }) } : f(url, o))(w.fetch);
    let shown = ''; w.saveStateShow = (k, h) => { shown = h; }; vm.runInContext('saveNow();', w); await flush();
    ok('#11 the refused-save note offers Load the saved records', /onclick="saveDropReload\(\)">Load the saved records</.test(shown), shown);
    ok('#11 and keeps Try now', /saveTryNow\(\)/.test(shown));
    eq('#11 before: the tab is held (nothing pulled over the refused change)', w._savePending, true);
    ok('#11 saveDropReload exists', typeof w.saveDropReload === 'function');
    if (typeof w.saveDropReload === 'function') {
      w.fetch = realFetch;   /* the server takes saves again */
      await w.saveDropReload(); await flush();
      eq('#11 Load the saved records: the server copy is on screen', w.state.orders.length, 1);
      eq('#11 the revision is the server\'s', w._rev, 10);
      ok('#11 the merge base is the server copy (not this tab\'s state)', (b => b && b.orders && b.orders.length === 1 && !(b.actionLog || []).some(r => /refused a save/.test(r.what)))(vm.runInContext('_baseSnapshot', w)));
      ok('#11 the action log says the change was dropped, with the reason', (w.state.actionLog || []).some(r => /refused a save; the steps this tab had not saved were dropped/.test(r.what) && /more than half/.test(r.what)), JSON.stringify(w.state.actionLog));
      eq('#11 who is signed in and the screen are kept', w.state.currentUser && w.state.currentUser.name, 't');
      w.runTimers(); await flush();
      eq('#11 the log row is saved, so the tab is no longer held', w._savePending, false);
      const w4 = world(); let gets = 0; const f4 = w4.fetch; w4.fetch = async (u, o) => { if (!(o && o.method === 'POST')) gets++; return f4(u, o); };
      const p1 = w4.saveDropReload(), p2 = w4.saveDropReload(); await p1; await p2; await flush();
      ok('#11 review: pressed twice while loading: 1 load and 1 log row', gets === 1 && (w4.state.actionLog || []).filter(r => /Loaded the saved records/.test(r.what)).length === 1, gets + ' ' + JSON.stringify(w4.state.actionLog));
      const w7 = world(); let posts7 = 0; let rel; const f7 = w7.fetch;
      w7.fetch = async (u, o) => { if (o && o.method === 'POST') { posts7++; return f7(u, o); } await new Promise(r => { rel = r; }); return f7(u, o); };
      vm.runInContext('state.orders[0].x=5; save();', w7); const p7 = w7.saveDropReload(); await flush(); w7.runDue(1000); await flush();
      eq('#11 review: a change waiting to save is not sent while the saved records load', posts7, 0);
      rel(); await p7; await flush();
      eq('#11 review: and the loaded records are the server\'s', w7.state.orders[0].x, 1);
      let q = ''; const w5 = world(); w5.confirm = m => { q = m; return false; }; await w5.saveDropReload();
      ok('#11 review: the question says everything unsaved on this tab is lost', /Everything this tab has not saved will be lost: the refused step, every step done after it, and anything typed in an open box/.test(q), q);
      const w2 = world(); w2.confirm = () => false; vm.runInContext('state.orders=[]; _savePending=true;', w2); await w2.saveDropReload();
      eq('#11 answered No: nothing is loaded', w2.state.orders.length, 0);
      const w6 = world(); let n6 = ''; w6.saveStateShow = (k, h) => { n6 = h; }; w6.fetch = async () => ({ status: 401, ok: false, json: async () => ({}) }); await w6.saveDropReload();
      ok('#11 review: signed out while loading: it says so and the button stays', /You were signed out/.test(n6) && /saveDropReload\(\)/.test(n6), n6);
    }
  }

  /* #12: filters and searches are not typing */
  { const ctx = { document: null }; vm.createContext(ctx); vm.runInContext(grab('hasUnsavedEntry'), ctx);
    const el = (tag, o) => Object.assign({ tagName: tag, disabled: false, readOnly: false, type: '', value: '', selectedIndex: 0, checked: false, attrs: {}, hasAttribute(n) { return n in this.attrs; } }, o);
    const run = els => { ctx.document = { getElementById: () => ({ querySelectorAll: () => els }) }; return ctx.hasUnsavedEntry(); };
    eq('#12 a filter dropdown set to a value (data-view) is not typing', run([el('SELECT', { selectedIndex: 2, attrs: { 'data-view': '1' } })]), false);
    eq('#12 a search box with text (data-view) is not typing', run([el('INPUT', { type: 'search', value: 'PO-1', attrs: { 'data-view': '1' } })]), false);
    eq('#12 a form dropdown (no data-view) still is', run([el('SELECT', { selectedIndex: 1 })]), true);
    eq('#12 a form field with text still is', run([el('INPUT', { type: 'text', value: '12' })]), true);
    const tagged = ['id="trkq"', 'id="custFind"', 'id="ordFind"', 'id="plFind"', 'id="gdFind"', 'id="qaInsQ"', 'class="regq"', 'onchange="smpFilter.st=', 'onchange="smpFilter.who=', 'onchange="smpFilter.kind=', 'onchange="smpFilter.q=', 'onchange="acRoleF=', 'onchange="acGroup=', 'onchange="qcGroup=', 'onchange="qaGroup=', 'onchange="shipHistGroup=', 'onchange="trkGroup=', 'onchange="sbPer=', 'onchange="rpCust=', 'onchange="rbSetDS(', 'onchange="rbFrom=', 'onchange="rbTo=', 'onchange="rbSetFilter(\\\'client', 'onchange="rbSetFilter(\\\'\'+fk', 'oninput="psiRegQ=', 'oninput="pmQ=', 'onchange="rpBt=', 'onchange="prodMakeSort=', 'onchange="regSetF(', 'onchange="regDate(\'${id}\',\'df\'', 'onchange="regDate(\'${id}\',\'dt\'', 'onchange="rpRmSel='];
    const untagged = tagged.filter(t => { const i = html.indexOf(t); if (i < 0) return true; const a = html.lastIndexOf('<', i), b = html.indexOf('>', i); return !/data-view="1"/.test(html.slice(a, b)); });
    eq('#12 every filter and search whose value the screen keeps carries data-view', untagged.join(', '), '');
    ok('#12 the report search boxes that do not keep their text are not marked (a refresh would clear them)', !/data-view="1"[^>]*rpDocSearch|rpDocSearch[^>]*data-view/.test(html));
  }

  /* #5 the public lab report */
  { const R = require(path.join(__dirname, '..', 'public-routes.js'));
    const coa = { status: 'approved', type: 'Batch', issueDate: '2026-09-20', issueStatus: '1', rev: 0, approvedDate: '2026-09-20', mfgDate: 'Sep-2026', expDate: 'Sep-2028', overall: 'FIT',
      analyst: { name: 'A', date: '2026-09-19' }, reviewer: { name: 'R', date: '2026-09-19' }, approver: { name: 'Q', date: '2026-09-20' }, tests: [{ g: 'Chemical', test: 'N *', spec: '>=32%', method: 'K', mu: '0.2', result: '32.4%', remark: 'FIT' }] };
    const data = { masters: { products: [{ brand: 'Vital Urea', owner: 'VAN' }] }, orders: [],
      batches: [{ id: 'B1', batchNo: 'HG26001', lots: [{ id: 'B1-L1', lotNo: 'HGB1-L1', qty: 1000, date: '2026-09-10', coa }] }],
      packingLog: [{ id: 'P1', brand: 'Vital Urea', brandBatchNo: 'vu 26101', baseBatchId: 'B1', baseBatchNo: 'HG26001', kg: 1000, po: 'PO-1', lid: 'L1', mfgDate: '2026-09-10', date: '2026-09-12' }] };
    const routes = {}; R({ get: (p, h) => { routes[p] = h; } }, { store: { getState: async () => ({ rev: 1, data }), getRev: async () => 1 } });
    const key = [...R._buildIndex(data).keys()][0];
    const errs = []; const oldErr = console.error; console.error = (...a) => errs.push(a.join(' '));
    let rejected = null, st = null, ended = false;
    ok('#5 the test batch is on the public index', !!key);
    const res = { headersSent: false, statusCode: 200, set(o) { if (o && o['Content-Type'] === 'application/pdf') throw new Error('a drawing failure'); return this; }, removeHeader() {}, type() { return this; },
      status(c) { st = c; this.statusCode = c; return this; }, end() { ended = true; }, destroy() { this.destroyed = true; } };
    const req = { params: { batch: key }, headers: {}, socket: { remoteAddress: '10.0.0.1' }, protocol: 'https', get: () => 'x' };
    try { await routes['/api/public/batch/:batch/report.pdf'](req, res); } catch (e) { rejected = e; }
    console.error = oldErr;
    ok('#5 a failed lab report does not throw out of the route (the server keeps running)', !rejected, rejected && rejected.message);
    ok('#5 it answers 500 and ends', st === 500 && ended, 'status ' + st);
    ok('#5 and the failure is in the server log', errs.some(e => /public lab report failed/.test(e)), JSON.stringify(errs));
    const rp = require('fs').readFileSync(path.join(__dirname, '..', 'public-routes.js'), 'utf8');
    ok('#5 a failure after the PDF has started cuts the download off instead of stopping the server', /doc\.on\('error'/.test(rp) && /res\.destroy\(\)/.test(rp));
  }

  ok('#12 review: Plant\'s Find an order is applied again after every redraw', /if\(state\.screen==='plant' && typeof plFilterFloor==='function'[^\n]*plFilterFloor\(\)/.test(grab('render')));

  /* Guide, changelog and build */
  ok('the changelog has the 2026-12-21a entry and the build matches', /ver:'2026-12-21a'/.test(html) && ((/var BUILD_ID='([^']+)'/.exec(html) || [])[1] || '') >= '2026-12-21a');
  ok('How the app works explains one save at a time and Load the saved records', /Load the saved records/.test(grab('guideHow')) && /one save at a time/.test(grab('guideHow')));
  ok('How the app works says a filter does not stop the refresh', /A filter or a search left set does not stop it/.test(grab('guideHow')));

  process.exitCode = report('The O2S audit of 17 Dec 2026, build 2026-12-21a (D-438)') ? 1 : 0;
})();

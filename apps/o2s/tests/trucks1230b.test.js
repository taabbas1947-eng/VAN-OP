/* BUILD 2026-12-30b (A21). 2 people change 1 truck at the same moment: the first save stands. Before, the save clash
   merged field by field: 1 person's Kg with the other's batches (truck 800 Kg, its batches 1,000 Kg).
   Run: node apps/o2s/tests/trucks1230b.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, eq, report } = H;
const g = n => { try { return H.grab(n); } catch (e) { return ''; } };
const el = { style: {}, className: '', innerHTML: '', setAttribute() {}, remove() {} };
let made = false;
const ctx = { JSON, Object, Array, Math, String, clearTimeout() {}, hidden: 0,
  document: { body: { appendChild() { made = true; } }, getElementById: id => id === 'clashNote' && made ? el : null, createElement: () => el } };
vm.createContext(ctx);
vm.runInContext('var state, _rev=1, _baseSnapshot=null, _savePending=true, _saveRetries=2, _saveQueued=true, _saveTimer=null, _saveShownTm=null, _saveFailN=0, labRan=0;'
  + 'function ensureState(s){ return s; } function saveStateHide(){ hidden++; } function dataOnly(s){ var o=Object.assign({},s); delete o.currentUser; delete o.role; delete o.screen; delete o.expanded; return o; }'
  + 'function labSettle(){ labRan++; }'
  + ['_srvCopy', '_arrId', '_eq', '_pe', 'merge3', 'truckClash', 'truckStands', 'truckNote', 'mergeSrvCopy'].map(g).join('\n'), ctx);
const C = o => JSON.parse(JSON.stringify(o));
const truck = (o) => Object.assign({ id: 'T1', po: 'P-1', lid: 'L1', brand: 'Brand', kg: 1000, batches: [{ lotId: 'A', kg: 600 }, { lotId: 'B', kg: 400 }] }, o || {});
const d = (o, log) => ({ shipments: [truck(o)], actionLog: log || [], orders: [] });
const clash = (b, l, s) => ctx.truckClash(C(b), C(l), C(s)).length;
const cut = { kg: 800, batches: [{ lotId: 'A', kg: 600 }, { lotId: 'B', kg: 200 }] };
const swap = { batches: [{ lotId: 'A', kg: 600 }, { lotId: 'C', kg: 400 }] };

eq('1 person changes Kg, another swaps a batch', clash(d(), d(swap), d(cut)), 1);
eq('both change the Kg, differently', clash(d(), d({ kg: 900, batches: [{ lotId: 'A', kg: 600 }, { lotId: 'B', kg: 300 }] }), d(cut)), 1);
eq('load changed here, the truck sent there', clash(d(), d(swap), d({ dispCounted: true, stage: 'in_transit' })), 1);
eq('load changed here, checked by QA there', clash(d(), d(cut), d({ qa: { pass: true } })), 1);
eq('cancelled there, load changed here', clash(d(), d(cut), d({ voided: true })), 1);
eq('removed there, load changed here', clash(d(), d(cut), { shipments: [] }), 1);
eq('only this tab changed the truck', clash(d(), d(swap), d()), 0);
eq('only the server changed the truck', clash(d(), d(), d(cut)), 0);
eq('both made the same change', clash(d(), d(cut), d(cut)), 0);
eq('load changed here, gate pass issued there', clash(d(), d(swap), d({ gatePass: 'GP1' })), 1);
eq('gate pass issued here, load changed there', clash(d(), d({ gatePass: 'GP1' }), d(cut)), 1);
eq('load changed there, reviewed here', clash(d(), d({ scReview: { by: 'x' } }), d(cut)), 1);
eq('sent back there, load changed here', clash(d(), d(swap), d({ sentBack: true })), 1);
eq('neither changed the load: gate pass here, delivered there', clash(d(), d({ gatePass: 'GP1', stage: 'loading' }), d({ delivered: '2026-12-30' })), 0);
eq('a note on the truck here, the load there', clash(d(), d({ remarks: 'x' }), d(cut)), 0);
eq('the same batches in another order are the same load', clash(d(), d({ batches: truck().batches.slice().reverse() }), d(cut)), 0);
eq('no baseline: nothing is dropped', (() => { const l = d(swap); return ctx.truckClash(l, l, d(cut)).length; })(), 0);

/* the whole merge */
const run = (b, l, s) => { ctx.state = Object.assign(C(l), { currentUser: { name: 'Saad' }, role: 'Supply Chain', screen: 'today', expanded: { x: 1 } }); ctx._b = C(b);
  vm.runInContext('_baseSnapshot=_b; _savePending=true; _saveRetries=2; _saveQueued=true; _rev=1; labRan=0;', ctx);
  const r = ctx.mergeSrvCopy({ data: C(s), rev: 7 }); return r; };
const oldLog = { id: 'AL0', what: 'planned' };
const r = run(d({}, [oldLog]), d(swap, [{ id: 'AL1', what: 'Batch changed on DC <5> to C' }, oldLog]), d(cut, [{ id: 'AL2', what: 'load cut' }, oldLog]));
eq('the merge says it stood', r, true);
const t = ctx.state.shipments[0];
eq('the truck is the first save, whole', [t.kg, t.batches.map(x => x.lotId + x.kg).join()].join(' '), '800 A600,B200');
eq('the dropped log row is gone with the change', ctx.state.actionLog.map(x => x.id).join(), 'AL2,AL0');
eq('nothing left to send, on the server revision', vm.runInContext('[_savePending,_saveQueued,_saveRetries,_rev].join()', ctx), 'false,false,0,7');
eq('who is signed in and what is open stay', [ctx.state.currentUser.name, ctx.state.role, ctx.state.screen, ctx.state.expanded.x].join(), 'Saad,Supply Chain,today,1');
eq('the baseline is the server copy', vm.runInContext('_baseSnapshot.shipments[0].kg', ctx), 800);
ok('the person is told what was not saved, and it is escaped', /Not saved\./.test(el.innerHTML) && el.innerHTML.includes('PO P-1, Brand') && el.innerHTML.includes('Batch changed on DC &lt;5&gt; to C') && !el.innerHTML.includes('load cut') && /printed/.test(el.innerHTML) && el.className === 'savestate show bad');
vm.runInContext('_saveFailN=2;', ctx); el._said=''; made=false;
const r3 = run(d(), d(swap, [{ id: 'AL1', what: 'kept' }]), d(cut));
ok('saves had been failing: nothing is dropped, and the person is told to check', r3 !== true && ctx.state.actionLog.length === 1 && ctx.state.shipments[0].batches[1].lotId === 'C' && /Check this truck\./.test(el.innerHTML) && vm.runInContext('_savePending', ctx) === true);
vm.runInContext('_saveFailN=0;', ctx);
const many = Array.from({ length: 15 }, (_, i) => ({ id: 'M' + i, what: 'step ' + i }));
run(d(), d(swap, many), d(cut));
ok('a long list says how many more, and an earlier box is not overwritten', /and 3 more/.test(el.innerHTML) && /Check this truck\./.test(el.innerHTML));
const r2 = run(d(), d({ remarks: 'x' }), d(cut));
ok('no clash: both changes stay, as before', r2 !== true && ctx.state.shipments[0].kg === 800 && ctx.state.shipments[0].remarks === 'x' && vm.runInContext('_savePending', ctx) === true);
const w = Object.assign(d(swap), { _wholeReplace: { at: 'now' } });
ok('the year-end reset and Import a snapshot are not stopped', run(d(), w, d(cut)) !== true);
ok('a save clash that stood does not send again', /const stood=mergeSrvCopy\(j\);\s*if\(stood===true\)\{[^\n]*return; \}/.test(g('saveNow')));
report();

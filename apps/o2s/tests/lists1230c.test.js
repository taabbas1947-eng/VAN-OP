/* BUILD 2026-12-30c (A21). 2 people add to a Back Office list at the same moment: both additions stay. Before, these
   lists have no ids, so 1 person's whole list replaced the other's.
   Run: node apps/o2s/tests/lists1230c.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, eq, report } = H;
const g = n => { try { return H.grab(n); } catch (e) { return ''; } };
const ctx = { JSON, Object, Array, Math, String, Map };
vm.createContext(ctx);
vm.runInContext('var state, _rev=1, _baseSnapshot=null, _saveFailN=0, msg="", said=[], saved=0;'
  + 'function ensureState(s){ return s; } function dataOnly(s){ var o=Object.assign({},s); delete o.currentUser; delete o.role; delete o.screen; delete o.expanded; return o; }'
  + 'function toast(m){ said.push(m); } function logAction(){} function save(){ saved++; } function render(){} function rmCanEdit(){ return true; } function typeNameToConfirm(){ return true; }'
  + ['_srvCopy', '_arrId', '_eq', '_pe', 'merge3', 'listsSettle', 'mergeSrvCopy', 'rmMaster', 'rmAt', 'rmMasterCost', 'rmMasterRename', 'rmMasterDel'].map(g).join('\n'), ctx);
const C = o => JSON.parse(JSON.stringify(o));
const d = m => ({ masters: C(m), shipments: [] });
const run = (b, l, s) => { ctx._b = d(b); ctx.state = Object.assign(d(l), { currentUser: { name: 'x' }, role: 'COO', screen: 'a', expanded: {} });
  vm.runInContext('_baseSnapshot=_b;', ctx); ctx.mergeSrvCopy({ data: d(s), rev: 2 }); return ctx.state.masters; };
const rm = (n, c) => ({ name: n, cost: c });
const base = { rawMaterials: [rm('Urea', 1), rm('MAP', 2), rm('MOP', 3)], delayReasons: ['Late', 'Power'],
  byproductRules: [{ from: 'A', to: 'B' }], labParams: [{ name: 'pH', mins: 60 }, { name: 'N', mins: 120 }] };
const w = o => Object.assign(C(base), o);

let m = run(base, w({ rawMaterials: base.rawMaterials.concat([rm('MEA', 5)]), delayReasons: ['Late', 'Power', 'Strike'],
    byproductRules: [{ from: 'A', to: 'B' }, { from: 'C', to: 'D' }] }),
  w({ rawMaterials: base.rawMaterials.concat([rm('MKP', 9)]), delayReasons: ['Late', 'Power', 'Rain'],
    byproductRules: [{ from: 'A', to: 'B' }, { from: 'E', to: 'F' }] }));
eq('2 materials added: both stay', m.rawMaterials.map(x => x.name).join(), 'Urea,MAP,MOP,MEA,MKP');
eq('2 reasons added: both stay', m.delayReasons.join(), 'Late,Power,Strike,Rain');
eq('2 by-product rules added: both stay', m.byproductRules.map(x => x.from + x.to).join(), 'AB,CD,EF');

m = run(base, w({ labParams: [{ name: 'pH', mins: 90 }, { name: 'N', mins: 120 }] }), w({ labParams: [{ name: 'pH', mins: 60 }, { name: 'N', mins: 240 }] }));
eq('2 test times changed: both stay', m.labParams.map(x => x.mins).join(), '90,240');

m = run(base, w({ rawMaterials: [rm('Urea', 7), rm('MAP', 2), rm('MOP', 3)] }), w({ rawMaterials: [rm('Urea', 1), rm('MAP', 2)] }));
eq('a price here, a removal there: both stand', m.rawMaterials.map(x => x.name + x.cost).join(), 'Urea7,MAP2');

m = run(base, w({ rawMaterials: [rm('Urea', 1), rm('MAP', 2), rm('MOP', 8)] }), w({ rawMaterials: [rm('Urea', 1), rm('MAP', 2)] }));
eq('a row 1 removed and the other changed is kept', m.rawMaterials.map(x => x.name + x.cost).join(), 'Urea1,MAP2,MOP8');

m = run(base, w({ delayReasons: ['Power', 'Strike'] }), w({ delayReasons: ['Late', 'Power', 'Rain'] }));
eq('removed here, stays removed', m.delayReasons.join(), 'Power,Strike,Rain');

m = run(base, w({ rawMaterials: base.rawMaterials.concat([rm('MEA', 5)]) }), w({ rawMaterials: base.rawMaterials.concat([rm('mea ', 6)]) }));
eq('both add the same material: 1 row, mine', m.rawMaterials.filter(x => x.name.trim().toLowerCase() === 'mea').map(x => x.cost).join(), '5');

m = run(base, base, w({ delayReasons: ['Rain'] }));
eq('only the server changed: the server list, as before', m.delayReasons.join(), 'Rain');
m = run(base, w({ delayReasons: ['Rain'] }), base);
eq('only this tab changed: this tab list, as before', m.delayReasons.join(), 'Rain');

const dup = { delayReasons: ['Late', 'Late'] };
m = run(dup, { delayReasons: ['Late', 'Late', 'X'] }, { delayReasons: ['Late', 'Late', 'Y'] });
eq('a list with 2 rows of 1 name keeps the old rule', m.delayReasons.join(), 'Late,Late,X');

ctx.state = d(base); vm.runInContext('_b=JSON.parse(JSON.stringify(state)); _baseSnapshot=_b;', ctx);
const wr = d(w({ delayReasons: ['Reset'] })); wr._wholeReplace = { at: '2' };
ctx.state = Object.assign(wr, { currentUser: null }); ctx.mergeSrvCopy({ data: d(w({ delayReasons: ['Late', 'Power', 'Rain'] })), rev: 3 });
eq('a reset or import done here stands whole', ctx.state.masters.delayReasons.join(), 'Reset');

/* the raw material boxes after a merge has shifted the rows */
ctx.state = d({ rawMaterials: [rm('Urea', 1), rm('MOP', 3)] });
ctx.rmMasterCost(2, 50, 'MOP'); eq('the price goes to the named material, not the row number', ctx.state.masters.rawMaterials[1].cost, 50);
ctx.rmMasterRename(0, 'MOP 2', 'MOP'); eq('a rename too', ctx.state.masters.rawMaterials.map(x => x.name).join(), 'Urea,MOP 2');
ctx.rmMasterDel(1, 'MAP'); eq('a material someone removed: nothing else is deleted', ctx.state.masters.rawMaterials.length, 2);
/* review: a rename, then the cost on the same row */
ctx.state = d({ rawMaterials: [rm('A', 1)] });
const rowEls = [{ dataset: { n: 'A' } }, { dataset: { n: 'A' } }];
ctx.rmMasterRename(0, 'A2', 'A', { closest: () => ({ querySelectorAll: () => rowEls }) });
eq('after a rename the row carries the new name', rowEls.map(e => e.dataset.n).join(), 'A2,A2');
ctx.rmMasterCost(0, 9, rowEls[0].dataset.n); eq('so its cost is saved', ctx.state.masters.rawMaterials[0].cost, 9);

/* the first change to a test time, by 2 people */
vm.runInContext("var LAB_TEST_TIMES=[{name:'pH',mins:60},{name:'N',mins:120}];", ctx);
m = run({}, { labParams: [{ name: 'pH', mins: 90 }, { name: 'N', mins: 120 }] }, { labParams: [{ name: 'pH', mins: 60 }, { name: 'N', mins: 240 }] });
eq('first change to test times by 2 people: both stay', m.labParams.map(x => x.mins).join(), '90,240');
m = run(base, w({ delayReasons: ['Late', 'Power', 'night'] }), w({ delayReasons: ['Late', 'Power', 'Night'] }));
eq('names are matched letter for letter', m.delayReasons.join(), 'Late,Power,night,Night');

/* the other row buttons after the rows have shifted */
vm.runInContext(['delMaster', 'editMaster', 'bprDel', 'byproductRules'].map(g).join('\n') + "function hardRole(){return true;} function canEdit(){return true;} function prompt(){return 'Z2';}", ctx);
ctx.state = d({ delayReasons: ['Y', 'Z'], byproductRules: [{ from: 'C', to: 'D' }, { from: 'E', to: 'F' }] });
ctx.editMaster('delayReasons', 2, 'Z'); eq('rename finds the name, not the row number', ctx.state.masters.delayReasons.join(), 'Y,Z2');
ctx.delMaster('delayReasons', 0, 'gone'); eq('delete of a name no longer there removes nothing', ctx.state.masters.delayReasons.length, 2);
ctx.bprDel(2, 'E|F'); eq('a by-product rule is removed by its pair', ctx.state.masters.byproductRules.map(x => x.from).join(), 'C');

const src = H.grab('rmMasterCard');
ok('the card passes the name', /rmMasterCost\(\$\{i\},this\.value,this\.dataset\.n\)/.test(src) && /rmMasterRename\(\$\{i\},this\.value,this\.dataset\.n,this\)/.test(src) && /rmMasterDel\(\$\{i\},this\.dataset\.n\)/.test(src));
ok('a row someone removed: the person is told', ctx.said.some(x => /changed by someone else/.test(x)));
report('lists1230c');

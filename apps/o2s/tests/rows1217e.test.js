/* BUILD 2026-12-17e. A5 of the O2S Pending List (code audit of 16 Dec 2026).
   In a save clash, a list whose rows have no id was merged as 1 value: 1 person's whole list won and the other's
   new row was lost (sample history, batch allocations, the batches on a shipment or inspection, correction changes,
   move lots). 17e: the LOGS (history, changes, feedback, batchChanges, qaHistory, audit, actionLog) are merged row by
   row (_mergeRows); after the review of 17 Dec, lists read by position or carrying a total keep the old rule (A21).
   Runs the app's real merge3.
   Fails on the build before 17e. Run: node apps/o2s/tests/rows1217e.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, eq, report } = H;
const g = n => { try { return H.grab(n); } catch (e) { return ''; } };
const ctx = { JSON, Object, Array, Math };
vm.createContext(ctx);
vm.runInContext(['_arrId', '_eq', 'merge3'].map(g).join('\n'), ctx);   /* _mergeRows is inside merge3 */
const C = o => JSON.parse(JSON.stringify(o));
const M = (b, l, s) => JSON.parse(JSON.stringify(ctx.merge3(C(b), C(l), C(s))));
const J = JSON.stringify;

ok('_mergeRows is inside merge3, asked before the old rule, only for the named logs', /function _rowLog\(k\)\{ return k==='history'\|\|k==='changes'\|\|k==='feedback'\|\|k==='batchChanges'\|\|k==='qaHistory'\|\|k==='audit'\|\|k==='actionLog'; \}/.test(g('merge3')) && /if\(_rowLog\(key\)&&/.test(g('merge3')) && /out\[k\]=merge3\(bv, lv, sv, k\)/.test(g('merge3')) && /\n  function _mergeRows\(base, local, srv\)\{/.test(g('merge3')) && /_mergeRows\(base, local, srv\)/.test(g('merge3')) && g('merge3').indexOf('_mergeRows(') < g('merge3').lastIndexOf('_eq(local, base) ? srv : local'));

/* the 5 lists of the audit, inside a record with an id, as the app holds them */
const h1 = { at: '2026-12-17T09:00', by: 'Lab', what: 'sampled' }, h2 = { at: '2026-12-17T09:05', by: 'Saad', what: 'sent' }, h3 = { at: '2026-12-17T09:06', by: 'Zain', what: 'received' };
{ const b = { samples: [{ id: 'S1', history: [h1] }] }, l = { samples: [{ id: 'S1', history: [h1, h2] }] }, s = { samples: [{ id: 'S1', history: [h1, h3] }] };
  eq('sample history: 2 people add a step at once: both are kept', J(M(b, l, s).samples[0].history), J([h1, h3, h2])); }
/* Review of 17 Dec: lists read by position or carrying a total keep the old rule (this tab's list); a content merge would move
   a changed row to the end. A21: they merge row by row once their rows carry ids. */
{ const t = (n, r) => ({ name: n, result: r });
  const base = { coas: [{ id: 'C1', tests: [t('N', ''), t('P', ''), t('K', ''), t('Zn', '')] }] };
  const mine = { coas: [{ id: 'C1', tests: [t('N', ''), t('P', ''), t('K', '12'), t('Zn', '')] }] };
  const theirs = { coas: [{ id: 'C1', tests: [t('N', '18'), t('P', ''), t('K', ''), t('Zn', '')] }] };
  eq('lab results (coa.tests, read by position on the bench sheet): the order is kept, K stays 3rd', M(base, mine, theirs).coas[0].tests.map(x => x.name).join(), 'N,P,K,Zn'); }
{ const a1 = { po: '22868', kg: 500, credited: 0 }, a2 = { po: '22900', kg: 300, credited: 0 };
  const r = M({ batches: [{ id: 'B1', allocations: [a1, a2] }] }, { batches: [{ id: 'B1', allocations: [Object.assign({}, a1, { credited: 100 }), a2] }] }, { batches: [{ id: 'B1', allocations: [a1, Object.assign({}, a2, { credited: 50 })] }] }).batches[0].allocations;
  eq('batch allocations (read by order for the production blocks): the order is kept', r.map(x => x.po).join(), '22868,22900'); }
{ const r1 = { brand: 'Max Potash', kg: 1000 }, r2 = { brand: 'Max Zinc', kg: 400 }, r3 = { brand: 'VL-Boron', kg: 50 };
  const out = M({ shipments: [{ id: 'SH1', kg: 1000, batches: [r1] }] }, { shipments: [{ id: 'SH1', kg: 1400, batches: [r1, r2] }] }, { shipments: [{ id: 'SH1', kg: 1050, batches: [r1, r3] }] }).shipments[0];
  eq('the batches on a shipment (beside its kg): the list and its kg stay together (mine)', out.batches.reduce((t, x) => t + x.kg, 0), out.kg);
  const l1 = { batch: 'PK5052', kg: 200 };
  eq('the lots of a move: the old rule (mine)', J(M({ poMoves: [{ id: 'MV1', lots: [l1] }] }, { poMoves: [{ id: 'MV1', lots: [l1, { batch: 'PK5053', kg: 100 }] }] }, { poMoves: [{ id: 'MV1', lots: [l1, { batch: 'PK5054', kg: 80 }] }] }).poMoves[0].lots.map(x => x.batch)), J(['PK5052', 'PK5053'])); }
{ const e1 = { at: '09:00', result: 'Positive' }, e2 = { at: '09:10', result: 'Negative' }, e3 = { at: '09:12', result: 'Positive' };
  eq('sample feedback (a log): both kept', J(M({ samples: [{ id: 'S1', feedback: [e1] }] }, { samples: [{ id: 'S1', feedback: [e1, e2] }] }, { samples: [{ id: 'S1', feedback: [e1, e3] }] }).samples[0].feedback), J([e1, e3, e2])); }
{ const c1 = { at: 't1', from: 'PK1' }, c2 = { at: 't2', from: 'PK2' }, c3 = { at: 't3', from: 'PK3' };
  eq('the batch changes at loading and the QA history (logs): both kept', J(M({ rows: [{ id: 'R1', batchChanges: [c1], qaHistory: [] }] }, { rows: [{ id: 'R1', batchChanges: [c1, c2], qaHistory: [c2] }] }, { rows: [{ id: 'R1', batchChanges: [c1, c3], qaHistory: [c3] }] }).rows[0]), J({ id: 'R1', batchChanges: [c1, c3, c2], qaHistory: [c3, c2] })); }
{ const c1 = { field: 'packed', before: '300', after: '100' }, c2 = { field: 'kg', before: '2,500', after: '2,400' }, c3 = { field: 'packs', before: '50', after: '48' };
  eq('the changes of a correction: both kept', J(M({ fixes: [{ id: 'F1', changes: [c1] }] }, { fixes: [{ id: 'F1', changes: [c1, c2] }] }, { fixes: [{ id: 'F1', changes: [c1, c3] }] }).fixes[0].changes), J([c1, c3, c2])); }

/* the plain cases are as before */
const x1 = { a: 1 }, x2 = { a: 2 };
eq('only the other person changed it: theirs', J(M({ history: [x1] }, { history: [x1] }, { history: [x1, x2] }).history), J([x1, x2]));
eq('only I changed it: mine', J(M({ history: [x1] }, { history: [x1, x2] }, { history: [x1] }).history), J([x1, x2]));
eq('a list that is not a log (x) keeps the old rule', J(M({ x: [x1] }, { x: [x1, x2] }, { x: [x1, { a: 3 }] }).x), J([x1, x2]));
eq('a list of plain values (bed ids) keeps the old rule (mine): it may be an ordered pair', J(M({ beds: ['B1'] }, { beds: ['B1', 'B2'] }, { beds: ['B1', 'B3'] }).beds), J(['B1', 'B2']));
eq('a pair of numbers keeps the old rule', J(M({ r: [10, 20] }, { r: [30, 20] }, { r: [10, 40] }).r), J([30, 20]));
eq('a log that is new on both sides (no base) keeps the old rule', J(M({}, { history: [x1] }, { history: [x2] }).history), J([x1]));
eq('lists with an id on every row still merge by id', J(M({ x: [{ id: 1, v: 1 }] }, { x: [{ id: 1, v: 2 }] }, { x: [{ id: 1, v: 1 }, { id: 2, v: 9 }] }).x), J([{ id: 1, v: 2 }, { id: 2, v: 9 }]));
{ const a = { id: 'A1', t: 'x' }, n1 = { t: 'no id 1' }, n2 = { t: 'no id 2' };
  eq('an audit list with some rows without an id (S-09): both new rows kept', J(M({ audit: [a] }, { audit: [a, n1] }, { audit: [a, n2] }).audit), J([a, n2, n1])); }
report('rows1217e') ? process.exitCode = 1 : 0;

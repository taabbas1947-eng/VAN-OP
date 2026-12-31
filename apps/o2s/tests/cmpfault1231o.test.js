/* 2026-12-31o (D-529, W11): 2 findings on 1 complaint hold. The server is asked before a finding is saved, and if 2 still
 * meet in a save clash the fault wins and the batch stays on hold. Run: node cmpfault1231o.test.js */
const vm = require('vm');
const H = require('./harness.js');
const { ok, eq, report, grab, html } = H;
const src = ['_eq', '_arrId', 'merge3', 'cmpById', 'cmpRows', 'cmpFaultOverOk', 'cmpResult', 'cmpResultWrite'].map(n => grab(n)).join('\n') + '\nvar _cmpBusy=false;\n' + grab('cmpResultAsk') + '\n' + grab('cmpAlsoHTML');
function box() {
  const s = { console, JSON, Object, Array, String, toasts: [], moves: [], saved: 0, cmpF: { id: 'C1', res: {} }, state: { complaints: [] } };
  Object.assign(s, { cmpAll: () => s.state.complaints, toast: m => s.toasts.push(m), save: () => { s.saved++; }, render: () => {}, cmpRenderContain: () => {}, cmpMayContain: () => true,
    cmpAsk: () => true, cmpMain: c => ({ st: c.st || 'contain' }), cmpMe: () => ({ by: 'Me', user: 'me', role: 'Warehouse' }), cmpNow: () => '2026-12-31T10:00:00Z', cmpAddMove: (c, k) => s.moves.push(k), cmpKg: k => k + ' Kg', cmpEsc: x => String(x) });
  vm.createContext(s); vm.runInContext(src, s); return s;
}
const row = { id: 'HL1', kind: 'hold', lotId: 'L1', batchNo: 'B1', kg: 500 };
const OK = { result: { k: 'ok', note: 'looks fine', by: 'P2' }, lift: { by: 'P2', note: 'No fault found: looks fine' } };
const BAD = { result: { k: 'fault', note: 'caked lumps', by: 'P1' } };
const m = box();
const clash = (first, second, base) => m.merge3(base || { rows: [row] }, { rows: [Object.assign({}, row, second)] }, { rows: [Object.assign({}, row, first)] }).rows[0];
for (const [name, a, b] of [['fault saved first', BAD, OK], ['no fault saved first', OK, BAD]]) {
  const r = clash(a, b);
  eq(name + ': the fault is the finding', r.result.note + ' ' + r.result.by, 'caked lumps P1');
  ok(name + ': the batch stays on hold', !r.lift);
  eq(name + ': the other finding is kept beside it', r.also && r.also.by, 'P2');
  ok(name + ': the screen says the fault counts', /P2 also wrote .*The fault counts: the batch stays on hold\./.test(m.cmpAlsoHTML(r)));
}
/* a screen still holding the old "no fault" must not release it again */
let r = clash(BAD, OK); const stale = Object.assign({}, row, OK);
let again = m.merge3({ rows: [stale] }, { rows: [stale] }, { rows: [r] }).rows[0];
ok('a stale "no fault" screen cannot release it again', again.result.k === 'fault' && !again.lift);
/* a real lift after rework stays */
const RW = { how: 'rework', by: 'P1', note: '3 bags repacked' };
again = m.merge3({ rows: [stale] }, { rows: [stale] }, { rows: [Object.assign({}, r, { lift: RW })] }).rows[0];
eq('a lift after rework is kept', again.lift && again.lift.how, 'rework');
/* 2 of the same kind: the first saved stands, whole */
r = clash(BAD, { result: { k: 'fault', note: 'torn', by: 'P3' } });
eq('2 faults: 1 finding, not half of each', r.result.note + ' ' + r.result.by, 'caked lumps P1');
ok('2 faults: the second is kept beside it and the hold stays', r.also && r.also.note === 'torn' && !r.lift);
r = clash(OK, { result: { k: 'ok', note: 'fine too', by: 'P3' }, lift: { by: 'P3', note: 'No fault found: fine too' } });
ok('2 "no fault": released, the first saved stands', r.result.by === 'P2' && r.lift.by === 'P2');
/* 1 finding only: merged as before */
ok('1 "no fault" alone still releases', !!m.merge3({ rows: [row] }, { rows: [Object.assign({}, row, OK)] }, { rows: [row] }).rows[0].lift);

/* 2 faults, one side lifted without having seen the other */
const F1 = { result: { k: 'fault', note: 'metal pieces', by: 'P1' } }, F2 = { result: { k: 'fault', note: 'torn', by: 'P3' }, lift: { how: 'rework', by: 'P3', note: 'repacked' } };
for (const [name, a, b] of [['lift arrives second', F1, F2], ['lift saved first', F2, F1]]) {
  const z = clash(a, b);
  ok(name + ': the batch goes back on hold', !z.lift);
  ok(name + ': both faults are on the row', [z.result.note, z.also.note].sort().join() === 'metal pieces,torn');
}
const both = clash(F1, F2); const lifted = Object.assign({}, both, { lift: { how: 'rework', by: 'P1', note: 'both put right' } });
ok('a lift by someone who saw both faults stands', !!m.merge3({ rows: [Object.assign({}, row, F2)] }, { rows: [Object.assign({}, row, F2)] }, { rows: [lifted] }).rows[0].lift);

/* a lift on a screen that shows only 1 of the 2 faults on the server */
const srvTwo = Object.assign({}, row, F1, { also: F2.result }), oneLift = Object.assign({}, row, F1, { lift: { how: 'rework', by: 'P1', note: '3 bags' } });
const z2 = m.merge3({ rows: [Object.assign({}, row, F1)] }, { rows: [oneLift] }, { rows: [srvTwo] }).rows[0];
ok('lifting with 1 of 2 faults on screen does not release', !z2.lift && z2.also.note === 'torn');
const z3 = m.merge3({ rows: [Object.assign({}, row, F1)] }, { rows: [srvTwo] }, { rows: [oneLift] }).rows[0];
ok('...in either direction', !z3.lift && !!z3.also);

/* asked before saving */
async function press(answer, onServer, k) {
  const s = box(); s.state.complaints = [{ id: 'C1', contain: { rows: [Object.assign({}, row)] } }];
  Object.assign(s, { nlTkCanFetch: () => true, $: () => ({ classList: { contains: () => true } }), srvSheet: () => () => false,
    srvNoCheck: f => { if (f === null || f === 'signin') { s.toasts.push('no answer'); return true; } return false; },
    srvUpToDate: async sig => { const was = sig(); if (onServer) Object.assign(s.state.complaints[0].contain.rows[0], onServer); return answer !== undefined ? answer : sig() === was; } });
  s.cmpF.res.HL1 = { k: k || 'ok', note: 'looked at 20 bags' }; await s.cmpResult('HL1');
  return { s, r: s.state.complaints[0].contain.rows[0] };
}
(async () => {
  let x = await press();
  ok('nobody else recorded: saved', x.r.result.k === 'ok' && !!x.r.lift && x.s.saved === 1);
  x = await press(undefined, BAD);
  ok('a fault already there: not saved, the hold stays', x.r.result.k === 'fault' && !x.r.lift && x.s.saved === 0);
  ok('...and says who and what', /P1 recorded .Fault found. on this batch first, so yours was not saved\./.test(x.s.toasts.pop()));
  x = await press(undefined, OK, 'fault');
  ok('"no fault" saved first, then my fault: the fault is saved', x.r.result.k === 'fault' && x.r.result.by === 'Me' && x.s.saved === 1);
  ok('...the batch is back on hold and the other finding stays', !x.r.lift && x.r.also.by === 'P2');
  ok('...and says so', /P2 had recorded .No fault found.\. Your fault counts/.test(x.s.toasts.pop()));
  /* a stale sheet: the other finding is already in this screen's copy when Save is pressed */
  for (const [had, k, saved] of [[OK, 'fault', true], [BAD, 'ok', false], [OK, 'ok', false]]) {
    const s = box(); s.state.complaints = [{ id: 'C1', contain: { rows: [Object.assign({}, row, had)] } }];
    s.cmpF.res.HL1 = { k, note: 'looked at 20 bags' }; s.cmpResult('HL1');
    const z = s.state.complaints[0].contain.rows[0];
    ok('stale sheet, ' + had.result.k + ' there and ' + k + ' pressed: ' + (saved ? 'the fault is saved and the hold is back' : 'nothing changes'), saved ? z.result.k === 'fault' && !z.lift && s.saved === 1 : s.saved === 0 && z.result === had.result);
    ok('...and a message says so', s.toasts.length === 1);
  }
  for (const a of [null, 'signin', false]) { x = await press(a); ok('no sure answer (' + a + '): nothing saved', !x.r.result && !x.r.lift && x.s.saved === 0); }
  ok('the Guide says it', /A fault found always keeps the batch on hold\./.test(html));
  process.exitCode = report('Complaint check: a fault always wins (31o)') ? 1 : 0;
})();

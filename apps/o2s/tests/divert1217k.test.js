/* 17 Dec 2026 (2026-12-17k), A12 of the O2S Pending List (code audit of 16 Dec 2026):
   Reconcile could put untested or failed stock into QC-cleared diverted, a pool that can be packed for a customer.
   Run: node divert1217k.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, eq, report, html } = H;
const g = n => { try { return H.grab(n); } catch (e) { return ''; } };

try {
  ok('saveReconcile caps the diverted quantity', /_pk=divertCapKg\(b\)/.test(g('saveReconcile')));
  let n = 0;
  const mk = () => {
    const sb = { console, toasts: [], saves: 0, Math, JSON, TODAY: new Date('2026-12-17T06:00:00Z') };
    Object.assign(sb, { toast: m => sb.toasts.push(m), may: () => true, denyRight: () => 'no', save: () => sb.saves++, closeModal() {}, render() {}, logAction() {},
      fmt: x => String(Math.round(x)), nid: p => p + 'new' + (++n), coaItemOf: b => b.base, multiTrueUpIfPlaced() {}, lotProvActive: l => !!(l && l.prov) });
    vm.createContext(sb);
    vm.runInContext(['batchRemainderKg', 'divertCapKg', 'recAllocated', 'saveReconcile', 'recApply'].map(g).join('\n'), sb);
    return sb;
  };
  const run = (batch, items, loss) => { const sb = mk(); sb.state = { batches: [batch], orders: [], audit: [], masters: {} };
    vm.runInContext('var recForm=' + JSON.stringify({ bid: batch.id, loss: loss || '', lossReason: loss ? 'Packing loss' : '', items }) + '; state=this.state;', sb);
    sb.saveReconcile(); return sb; };
  const pool = sb => sb.state.batches.find(b => b.disposition === 'divert' && b.pool);

  /* 1000 produced, 600 packed: 400 left. Lots: 700 approved, 300 not tested. Approved and unpacked: 700 - 600 = 100. */
  const B = () => ({ id: 'B1', batchNo: 'VT1', base: 'Vital Potash', kind: 'bulk', producedKg: 1000, packedKg: 600, disposedKg: 0,
    lots: [{ qty: 700, coa: { status: 'approved' } }, { qty: 300, coa: { status: 'pending' } }] });
  let sb = run(B(), [{ type: 'divert', base: 'Vital Potash', kg: '400' }]);
  ok('400 diverted when only 100 is approved: refused, and the message gives the 100', /Only 100 Kg\/L of this batch has a final lab approval and is not packed or diverted/.test(sb.toasts.join(' ')));
  ok('...and nothing is written', !pool(sb) && sb.saves === 0 && !sb.state.batches.find(b => b.id === 'B1').reconciled);
  sb = run(B(), [{ type: 'divert', base: 'Vital Potash', kg: '100' }, { type: 'rework', kg: '300' }]);
  eq('100 diverted and 300 to rework: taken, the pool holds 100', pool(sb) && pool(sb).plannedKg, 100);
  ok('...the batch is reconciled and saved', sb.saves === 1 && sb.state.batches.find(b => b.id === 'B1').reconciled === true);
  sb = run(B(), [{ type: 'divert', base: 'Vital Potash', kg: '100' }, { type: 'stock', kg: '300' }]);
  ok('100 diverted and 300 kept as bulk stock: taken', !!pool(sb) && sb.saves === 1);

  /* nothing approved: a failed or untested batch */
  const F = () => ({ id: 'B2', batchNo: 'VT2', base: 'Vital Potash', kind: 'bulk', producedKg: 500, packedKg: 0, disposedKg: 0, coa: { status: 'failed' } });
  sb = run(F(), [{ type: 'divert', base: 'Vital Potash', kg: '500' }]);
  ok('a failed batch: nothing can be diverted, and the message says so', /Nothing on this batch has a final lab approval and is not packed or diverted/.test(sb.toasts.join(' ')) && !pool(sb));
  sb = run(F(), [{ type: 'rework', kg: '500' }]);
  ok('a failed batch: all to rework is taken as before', sb.saves === 1 && !pool(sb));
  sb = run(F(), [{ type: 'divert', base: 'Vital Potash', kg: '200' }, { type: 'divert', base: 'Vital Potash', kg: '0.3' }, { type: 'rework', kg: '299.7' }]);
  ok('2 divert lines are added together before the check', /Nothing on this batch/.test(sb.toasts.join(' ')));

  /* fully approved */
  const A = () => ({ id: 'B3', batchNo: 'VT3', base: 'Vital Potash', kind: 'bulk', producedKg: 500, packedKg: 200, disposedKg: 0, coa: { status: 'approved' } });
  sb = run(A(), [{ type: 'divert', base: 'Vital Potash', kg: '300' }]);
  eq('an approved batch: all 300 left can be diverted, as before', pool(sb) && pool(sb).plannedKg, 300);
  sb = run(B(), [{ type: 'divert', base: 'Vital Potash', kg: '100.4' }, { type: 'rework', kg: '299.6' }]);
  ok('half a Kg over the limit is the rounding allowance, as elsewhere', !!pool(sb) && !/final lab approval/.test(sb.toasts.join(' ')));
  sb = run(B(), [{ type: 'divert', base: 'Vital Potash', kg: '101' }, { type: 'rework', kg: '299' }]);
  ok('...1 Kg over is refused', !pool(sb) && /Only 100 Kg\/L/.test(sb.toasts.join(' ')));

  /* review of 17 Dec: a provisional release does not count (the pool keeps no lot link) */
  const P = () => ({ id: 'B4', batchNo: 'PH1', base: 'Potassium Humate', kind: 'bulk', producedKg: 500, packedKg: 0, disposedKg: 0,
    lots: [{ qty: 300, coa: { status: 'approved' } }, { qty: 200, prov: { by: 'AQCM' }, coa: { status: 'pending' } }] });
  sb = run(P(), [{ type: 'divert', base: 'Potassium Humate', kg: '500' }]);
  ok('a provisionally released lot is not counted: 300 is the limit', /Only 300 Kg\/L/.test(sb.toasts.join(' ')) && !pool(sb));

  /* review of 17 Dec: a second reconcile does not count the approved part twice */
  const R = () => ({ id: 'B5', batchNo: 'VT5', base: 'Vital Potash', kind: 'bulk', producedKg: 1000, packedKg: 600, disposedKg: 100, reconciled: true, stockKept: { kg: 300 },
    lots: [{ qty: 700, coa: { status: 'approved' } }, { qty: 300, coa: { status: 'failed' } }],
    reconHistory: [{ id: 'RC1', items: [{ type: 'divert', base: 'Vital Potash', kg: 100 }], stock: 300 }] });
  sb = run(R(), [{ type: 'divert', base: 'Vital Potash', kg: '100' }, { type: 'rework', kg: '200' }]);
  ok('after 100 approved Kg were diverted, the 300 left of the failed lot cannot be diverted', /Nothing on this batch has a final lab approval/.test(sb.toasts.join(' ')) && !pool(sb));
  sb = run(R(), [{ type: 'rework', kg: '300' }]);
  ok('...and can go to rework', sb.saves === 1);

  ok('the sheet shows the limit on the diverted line', /up to '\+fmt\(_pk\)\+' Kg\/L, the lab-approved part'\):'none: nothing lab-approved is left unpacked'/.test(g('renderReconcile')));
} catch (e) { ok('the checks ran to the end (stopped: ' + e.message + ')', false); }
process.exitCode = report('QC-cleared diverted takes only the lab-approved part (2026-12-17k, A12)') ? 1 : 0;

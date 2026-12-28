/* 15 Oct 2026 - PACKS SHOWN AND CONFIRMED, A LARGE ENTRY FLAGGED (Abdul Majid's rules, ruled by Tahir 15 Oct).
   The person still types Kg/L. The screen shows the packs; he confirms them. A quantity over the batch
   or PO limit is still cut, but the cut is shown. An entry over 10,000 Kg/L is saved and flagged to the
   Production Manager, never stopped. Run: node packs.test.js */
const H = require('./harness.js');
const vm = require('vm');
const { ok, eq, report, grab } = H;
const FNS = ['packShiftIncBlock', 'packFmt', 'packSizeOf', 'acKey', 'packShiftIncGate', 'packEntryCalc', 'lfCap', 'lfDefaultKg', 'lfTypedKg', 'lfShortSay', 'packConfirmGate', 'packShiftTotal', 'packRowExtras', 'packConfirmInner', 'packFormOf', 'packConfirmTick', 'bigPackJobs', 'openBigPack', 'bigPackSeen'];
function mk(over) {
  const sb = Object.assign({ console, unitOf: () => 'Kg/L', PACK_FLAG_KG: 10000, seedPackForBrand: () => 0, bpEsc: x => String(x), fmt: n => Math.round(n).toLocaleString('en-US'), /* the real fmt rounds to a whole number */ toasts: [], logged: [], $: () => ({ innerHTML: '', classList: { add() {} } }),
    toast: m => sb.toasts.push(m), may: () => true, batchLabApproved: () => true, batchPackableKg: b => b.producedKg - b.packedKg, evDateGate: () => null, evToday: () => '2026-10-15', evStamp: () => ({}),
    shortCloseRefusal: () => null, latePackRefusal: () => '', lineShortClosed: () => false, packPriceGate: () => null, packPriceRecord: () => ({}), packDates: () => ({ mfgDate: '2026-10-15', expDate: '2028-10-15', shelfMonths: 24 }), SHELF_DEFAULT_MONTHS: 24,
    SHELF_OVERRIDE_ROLES: [], hardRole: () => false, fyKey: () => 'FY27', syncPackBatchDates: () => {}, logAction: m => sb.logged.push(m), nid: p => p + (sb.n = (sb.n || 0) + 1), multiTrueUpIfPlaced: () => {},
    save: () => {}, render: () => {}, closeModal: () => {}, denyRight: () => '', _uRole: () => ({ by: 'Abdul Majid' }),
    state: { role: 'Production Manager', currentUser: { name: 'Jawad Naseer' }, masters: {}, packingLog: [], batches: [{ id: 'B', batchNo: 'HG26038', base: 'Potassium Humate', producedKg: 30000, packedKg: 0 }],
      orders: [{ id: 'O', po: 'P1', lines: [{ id: 'L', brand: 'Enrich', base: 'Potassium Humate', pack: 25, ordered: 20000, packed: 0, produced: 0 }] }] } }, over);
  vm.createContext(sb); vm.runInContext(FNS.map(grab).join('\n') + '\n' + H.bagSrc(), sb); return sb; }
const R = (sb, code) => vm.runInContext(code, sb);
const F = (kg, ok) => ({ bid: 'B', kg, brand: 'Enrich', oid: 'O', lid: 'L', brandBatch: 'HG26038', packDate: '2026-10-15', shift: 'Morning', incharge: 'Faisal Nadeem', packsOkKg: ok || 0, packsOkSize: ok ? 25 : 0, printedMfg: '2026-10' });
function pack(kg, ok, over) { const sb = mk(over); sb.packForm = F(kg, ok); vm.runInContext(grab('doPack') + '\ndoPack();', sb); return sb; }

/* the calculation */
{ const sb = mk(); sb.packForm = F(500); const c = R(sb, 'packEntryCalc(packForm,"pack")');
  eq('500 Kg/L at 25 per pack is 20 packs', c.packs, 20); ok('a whole number of packs', c.whole); ok('not capped', !c.capped); ok('not large', !c.big); }
{ const sb = mk(); sb.packForm = F(510); const c = R(sb, 'packEntryCalc(packForm,"pack")'); eq('510 Kg/L is 20.4 packs', c.packs, 20.4); ok('...and says it is not whole', !c.whole); }
{ const sb = mk(); sb.packForm = F(30000); const c = R(sb, 'packEntryCalc(packForm,"pack")');
  eq('typing more than the PO needs is cut to what it needs (20,000)', c.kg, 20000); ok('...and the cut is flagged for the screen', c.capped); eq('...packs follow the real figure', c.packs, 800); eq('...and the typed figure is kept', c.typed, 30000); }
{ const sb = mk({ seedPackForBrand: () => 0 }); sb.state.orders[0].lines[0].pack = 0; sb.packForm = F(500); const c = R(sb, 'packEntryCalc(packForm,"pack")');
  eq('no pack size: no packs shown', c.packs, null); eq('...and nothing to confirm', R(sb, 'packConfirmGate(packForm,"pack")'), ''); }
{ const sb = mk({ seedPackForBrand: () => 50 }); sb.state.orders[0].lines[0].pack = 0; sb.packForm = F(500); eq('pack size falls back to the catalogue', R(sb, 'packEntryCalc(packForm,"pack")').packs, 10); }

/* the confirmation */
/* 2026-11-26b (3A, D-380): the tick is gone; whole packs save, a part pack or more than fits is refused */
{ const sb = pack(500, 0); eq('20 whole packs save with no tick', sb.state.packingLog.length, 1); }
{ const sb = pack(510, 0); eq('a part pack (20.4) is refused', sb.state.packingLog.length + sb.state.batches[0].packedKg, 0); ok('...and says packs are counted whole', /Packs are counted whole: 20\.4 packs/.test(sb.toasts.join(' ')), JSON.stringify(sb.toasts)); }
{ const sb = pack(500, 500); eq('a confirmed pack counts', sb.state.packingLog.length, 1);
  const r = sb.state.packingLog[0]; eq('...stores the packs', r.packs, 20); eq('...and the pack size', r.packSize, 25); eq('...kg as typed', r.kg, 500); ok('...no flag', !r.bigRun); }
{ const sb = pack(30000, 20000); eq('more than the PO needs is refused, not cut', sb.state.packingLog.length, 0); ok('...and says how many whole packs fit', /Only 800 whole packs can be packed here \(the PO line needs only 20,000 Kg\/L more\)/.test(sb.toasts.join(' ')), JSON.stringify(sb.toasts)); }
{ const sb = mk(); sb.packForm = F(500); eq('the gate needs no tick for whole packs', R(sb, 'packConfirmGate(packForm,"pack")'), ''); }

/* the screen text */
{ const sb = mk(); sb.packForm = F(500); const h = R(sb, 'packConfirmInner(packForm,"pack")');
  ok('shows the packs', /<b>20 packs<\/b> of 25 Kg\/L = <b>500 Kg\/L<\/b>/.test(h)); ok('has no tick box any more', !/type="checkbox"/.test(h)); ok('no large warning', !/flagged/.test(h)); }
{ const sb = mk(); sb.packForm = F(30000); const h = R(sb, 'packConfirmInner(packForm,"pack")');
  ok('more than fits is stated with the packs that fit', /Only 800 whole packs can be packed here/.test(h)); ok('a large entry says it will be flagged', /flagged to the Production Manager/.test(h)); }
{ const sb = mk(); sb.packForm = F(510); ok('a part pack is called out', /Packs are counted whole/.test(R(sb, 'packConfirmInner(packForm,"pack")'))); }
{ const sb = mk(); sb.packForm = { oid: '', lid: '', kg: 5 }; ok('with no PO it asks for one', /Pick the PO/.test(R(sb, 'packConfirmInner(packForm,"pack")'))); }

/* the 10,000 limit: one entry, saved and flagged, never stopped */
{ const sb = pack(10000, 10000); eq('exactly 10,000 is not flagged', !!sb.state.packingLog[0].bigRun, false); }
{ const sb = pack(10025, 10025); const r = sb.state.packingLog[0]; ok('10,025 is saved', !!r); eq('...kg kept', r.kg, 10025); eq('...flagged', r.bigRun && r.bigRun.limit, 10000); eq('...not yet seen', r.bigRun.ack, false); }
{ const sb = pack(12000, 12000); eq('a large entry is not stopped', sb.state.packingLog.length, 1); eq('...and the PO line counts it', sb.state.orders[0].lines[0].packed, 12000); }

/* the Production Manager's job */
{ const sb = pack(12000, 12000); const j = R(sb, 'bigPackJobs()');
  eq('one Big pack run job', j.length, 1); eq('...for the Production Manager', j[0].role, 'Production Manager'); eq('...labelled Big pack run', j[0].label, 'Big pack run');
  ok('...says kg, packs, shift and in-charge', /12,000 Kg\/L \(480 packs\)/.test(j[0].what) && /Morning/.test(j[0].what) && /Faisal Nadeem/.test(j[0].what) && /keyed by Jawad Naseer/.test(j[0].what));
  const id = sb.state.packingLog[0].id;
  sb.state.role = 'Production'; R(sb, 'bigPackSeen("' + id + '")'); eq('Production cannot mark it seen', R(sb, 'bigPackJobs()').length, 1); ok('...and is told', /Production Manager marks this seen/.test(sb.toasts.join(' ')));
  sb.state.role = 'Production Manager'; R(sb, 'bigPackSeen("' + id + '")'); eq('the Production Manager marks it seen', R(sb, 'bigPackJobs()').length, 0);
  eq('...who is recorded', sb.state.packingLog[0].bigRun.ackBy, 'Abdul Majid'); ok('...and it is logged', sb.logged.some(m => /Big pack run seen/.test(m))); }
{ const sb = pack(500, 500); eq('a normal entry makes no job', R(sb, 'bigPackJobs()').length, 0); }
{ const sb = pack(12000, 12000); sb.state.packingLog[0].reversed = true; eq('a reversed entry makes no job', R(sb, 'bigPackJobs()').length, 0); }


/* audit 15 Oct: whole-number rounding, a tick that outlives a change of line, divert rounding and pool, job identity */
{ const sb = mk(); sb.packForm = F(510); const h = R(sb, 'packConfirmInner(packForm,"pack")');
  ok('a part pack is shown as 20.4 packs, not 20 (real fmt rounds)', /<b>20\.4 packs<\/b> of 25 Kg\/L = <b>510 Kg\/L<\/b>/.test(h)); }
{ const sb = pack(510, 0); eq('a part pack unconfirmed is refused', sb.state.packingLog.length, 0); ok('...the refusal says 20.4', /20\.4/.test(sb.toasts.join(' '))); }
{ const sb = mk(); sb.state.orders[0].lines.push({ id: 'L2', brand: 'Enrich', base: 'Potassium Humate', pack: 50, ordered: 20000, packed: 0, produced: 0 });
  sb.packForm = F(1025); eq('1,025 is 41 whole packs on the 25 Kg line', R(sb, 'packConfirmGate(packForm,"pack")'), '');
  sb.packForm.lid = 'L2'; ok('the same Kg on the 50 Kg line is 20.5 packs and refused', /20\.5 packs of 50 Kg\/L/.test(R(sb, 'packConfirmGate(packForm,"pack")'))); }
function div(qty, tickQty, plan) { const sb = mk({ brandsForBase: () => ['Enrich'], SEED: { brandMap: {} }, TODAY: new Date('2026-10-15') });
  sb.state.batches.push({ id: 'P', base: 'Potassium Humate', plannedKg: plan, pool: true, sources: [{ batch: 'B', batchNo: 'HG26038', kg: plan }] });
  sb.divForm = { poolId: 'P', mode: 'pack', qty, bid: '', brand: 'Enrich', oid: 'O', lid: 'L', price: '', priceOk: false, shift: 'Morning', incharge: 'Faisal Nadeem', packsOkKg: tickQty || 0, packsOkSize: tickQty ? 25 : 0, date: '2026-10-15', printedMfg: '2026-10' /* 17l (A13) */ };
  vm.runInContext(grab('consumeDivertSources') + '\n' + grab('submitDivert') + '\nsubmitDivert();', sb); return sb; }
{ const sb = mk(); sb.divForm = { poolId: 'P', qty: 100.4, oid: 'O', lid: 'L' }; sb.state.batches.push({ id: 'P', plannedKg: 1000.7 });
  const c = R(sb, 'packEntryCalc(divForm,"div")'); eq('2026-11-26b: divert on a line with a pack size is not rounded (100.4 stays 100.4)', c.kg, 100.4); ok('...which is a part pack and refused', /Packs are counted whole/.test(R(sb, 'packConfirmGate(divForm,"div")'))); }
{ const sb = div(100.4, 100, 1000.7); eq('divert: a part pack is not saved', sb.state.packingLog.length, 0); }
{ const sb = div(100, 100, 1000.7); eq('divert: 4 whole packs are saved as 4 packs', sb.state.packingLog.length === 1 && sb.state.packingLog[0].kg === 100 && sb.state.packingLog[0].packs, 4); }
{ const sb = mk(); sb.state.batches.push({ id: 'P', plannedKg: 300 }); sb.divForm = { poolId: 'P', qty: 400, oid: 'O', lid: 'L' };
  const h = R(sb, 'packConfirmInner(divForm,"div")'); ok('divert: above the pool the screen says it will be refused, not "cut"', /more than the pool has \(300 Kg\/L\)\. It will be refused/.test(h) && !/You typed/.test(h)); }
{ const sb = div(400, 400, 300); eq('divert: above the pool is refused and moves nothing', sb.state.packingLog.length, 0); }
{ const sb = pack(12000, 12000); const a = sb.state.packingLog[0]; const sb2 = pack(12000, 12000); sb2.state.packingLog[0].id = 'PKX9';
  sb.state.packingLog.push(Object.assign({}, a, { id: 'PKX9' })); const j = R(sb, 'bigPackJobs()');
  eq('two Big pack run jobs', j.length, 2); ok('...have different keys, so deferring one does not defer the other', R(sb, 'acKey')(j[0]) !== R(sb, 'acKey')(j[1])); }
{ const sb = pack(12000, 12000); sb.state.packingLog[0].kg = 2000; ok('after a stock move reduces the row, the job still names the flagged entry', /12,000 Kg\/L/.test(R(sb, 'bigPackJobs()')[0].what)); }

/* wired into the app */
const html = H.html;
ok('Today collects the job', /bigPackJobs\(\)\.forEach/.test(html));
ok('the job has its card text', /'Big pack run':\s*\{title:/.test(html));
ok('the job has its next step', /'Big pack run':''/.test(html));
ok('the job has an owner in the Guide', /'Big pack run':'Production Manager'/.test(html));
ok('the job has its stage', /lb==='Yield short'\|\|lb==='Big pack run'/.test(html));
ok('the 5 screens show the confirm box (3 live, 2 correction)', (html.match(/packConfirmBlock\('/g) || []).length === 5);
ok('the 3 entries are gated', (html.match(/packConfirmGate\(/g) || []).length === 7); /* 1 definition + 3 entries + 2 correction paths + the red fields of 28b */
ok('the 3 entries store the extras', (html.match(/packRowExtras\(/g) || []).length === 6);

/* the Guide and the changelog move with the flow (CLAUDE.md, 24 Sep rule) */
ok('the Guide tells Production about the picks, the packs and the flag', /_n15=\{'Production':_pk15\+' A packing entry over 10,000 Kg\/L, or a shift that packs over 10,000 Kg\/L in total, is saved/.test(html));
ok('the Guide tells the Production Manager about Big pack run and Seen', /'Production Manager':_pk15\+' A packing entry over 10,000 Kg\/L comes to you as <b>Big pack run<\/b>/.test(html));
ok('the Guide has the rule', /Why packing asks for the shift, the in-charge and the packs/.test(html));
ok('How the app works mentions it', /Each packing entry says which shift and which in-charge packed it/.test(html));
ok('the changelog has the 15b and 15c entries (buildid.test.js pins BUILD_ID)', /ver:'2026-10-15b'/.test(html) && /ver:'2026-10-15c'/.test(html));

/* second audit (15 Oct): fractional pack size, other entries, who may mark Seen */
{ const sb = mk(); sb.state.orders[0].lines[0].pack = 0.5; sb.packForm = F(5); const h = R(sb, 'packConfirmInner(packForm,"pack")');
  ok('a 0.5 pack size is shown as 0.5, not 1', /10 packs<\/b> of 0\.5 Kg\/L/.test(h)); }
{ const sb = mk(); sb.state.orders[0].lines[0].pack = 0.5; sb.packForm = F(5); sb.packForm.kg = 5.5; ok('a fractional quantity is shown with its decimal', /<b>11 packs<\/b> of 0\.5 Kg\/L = <b>5\.5 Kg\/L<\/b>/.test(R(sb, 'packConfirmInner(packForm,"pack")'))); }
{ const sb = mk(); sb.packForm = F(500, 500); sb.packForm.incharge = ''; vm.runInContext(grab('doPack') + '\ndoPack();', sb);
  eq('an empty in-charge alone refuses the pack run', sb.state.packingLog.length, 0); ok('...and says in-charge', /in-charge/i.test(sb.toasts.join(' '))); }
{ const sb = mk(); sb.packForm = F(500, 500); sb.packForm.shift = ''; vm.runInContext(grab('doPack') + '\ndoPack();', sb);
  eq('an empty shift alone refuses the pack run', sb.state.packingLog.length, 0); }
{ const sb = mk({ pqMax: () => 300 }); sb.pqForm = { oid: 'O', lid: 'L', qty: 500, shift: 'Morning', incharge: 'Faisal Nadeem', packsOkKg: 0, packsOkSize: 0 };
  const c = R(sb, 'packEntryCalc(pqForm,"pq")'); eq('quantity entry is capped to what the line allows', c.kg, 300); ok('...and the cut is flagged', c.capped); eq('...packs follow the real figure', c.packs, 12);
  ok('more than the line allows is refused with the packs that fit', /Only 12 whole packs can be packed here/.test(R(sb, 'packConfirmGate(pqForm,"pq")')));
  sb.pqForm.qty = 200; eq('...8 whole packs pass with no tick', R(sb, 'packConfirmGate(pqForm,"pq")'), ''); }
{ const sb = mk(); sb.state.batches.push({ id: 'PL', plannedKg: 1000 }); sb.divForm = { oid: 'O', lid: 'L', qty: 500.4, poolId: 'PL', shift: 'Morning', incharge: 'Faisal Nadeem', packsOkKg: 0, packsOkSize: 0 };
  const c = R(sb, 'packEntryCalc(divForm,"div")'); eq('2026-11-26b: divert keeps 500.4 as typed on a line with a pack size', c.kg, 500.4);
  ok('...a part pack is refused', /Packs are counted whole/.test(R(sb, 'packConfirmGate(divForm,"div")'))); sb.divForm.qty = 500; eq('...20 whole packs pass with no tick', R(sb, 'packConfirmGate(divForm,"div")'), ''); }
{ const sb = pack(12000, 12000); const id = sb.state.packingLog[0].id; sb.state.role = 'COO'; R(sb, 'bigPackSeen("' + id + '")');
  eq('only the Production Manager marks it seen (the COO does not)', R(sb, 'bigPackJobs()').length, 1); }

/* 15 Oct afternoon: the shift total, the limit named, the two correction paths */
{ const sb = mk(); sb.state.packingLog = [{ date: '2026-10-15', shift: 'Morning', incharge: 'Faisal Nadeem', kg: 6000 }, { date: '2026-10-15', shift: 'Morning', incharge: 'Faisal Nadeem', kg: 1000, reversed: true }, { date: '2026-10-14', shift: 'Morning', incharge: 'Faisal Nadeem', kg: 9000 }, { date: '2026-10-15', shift: 'Evening', incharge: 'Faisal Nadeem', kg: 9000 }];
  const f = { shift: 'Morning', incharge: 'Faisal Nadeem' };
  eq('the shift total counts only the same date, shift and in-charge, and not reversed rows', R(sb, 'packShiftTotal(3000,' + JSON.stringify(f) + ',"2026-10-15")'), 9000);
  ok('6,000 then 3,000 is not flagged (9,000)', !R(sb, 'packRowExtras(3000,{pack:25},' + JSON.stringify(f) + ',"2026-10-15")').bigRun);
  const x = R(sb, 'packRowExtras(4500,{pack:25},' + JSON.stringify(f) + ',"2026-10-15")');
  ok('6,000 then 4,500 is flagged: splitting does not hide a run over 10,000', x.bigRun && x.bigRun.total === 10500 && x.bigRun.kg === 4500);
  sb.state.packingLog.push({ date: '2026-10-15', shift: 'Morning', incharge: 'Faisal Nadeem', kg: 4500 }); /* the run is now 10,500 */
  ok('a later entry after the run already crossed is not flagged again (one run, one job)', !R(sb, 'packRowExtras(500,{pack:25},' + JSON.stringify(f) + ',"2026-10-15")').bigRun);
  ok('...but an entry that is itself over 10,000 still is', !!R(sb, 'packRowExtras(10001,{pack:25},' + JSON.stringify(f) + ',"2026-10-15")').bigRun);
  ok('a different in-charge is a different run', !R(sb, 'packRowExtras(4500,{pack:25},{shift:"Morning",incharge:"Adnan Rasheed"},"2026-10-15")').bigRun);
  ok('with no date given only the entry is judged', !R(sb, 'packRowExtras(4500,{pack:25},' + JSON.stringify(f) + ')').bigRun); }
{ const sb = mk(); sb.state.packingLog = [{ date: '2026-10-15', shift: 'Morning', incharge: 'Faisal Nadeem', kg: 6000 }]; sb.packForm = Object.assign(F(5000, 5000), { packDate: '2026-10-15' });
  vm.runInContext(grab('doPack') + '\ndoPack();', sb); const r = sb.state.packingLog[0];
  ok('a split entry that takes the shift over 10,000 is saved, never stopped', sb.state.packingLog.length === 2 && r.kg === 5000); ok('...and flagged with the shift total', r.bigRun && r.bigRun.total === 11000);
  const j = R(sb, 'bigPackJobs()'); ok('...the job says the shift total', j.length === 1 && /11,000 Kg\/L for the shift/.test(j[0].what) && /^Big pack run/.test(j[0].what)); }
{ const sb = mk(); sb.packForm = F(30000); const h = R(sb, 'packConfirmInner(packForm,"pack")'); ok('the refusal says the PO set the limit', /the PO line needs only 20,000 Kg\/L more/.test(h)); ok('no tick box', !/Tick this box/.test(h)); }
{ const sb = mk(); sb.state.batches[0].producedKg = 400; sb.packForm = F(500); const h = R(sb, 'packConfirmInner(packForm,"pack")'); ok('the refusal says the batch set the limit', /the batch has only 400 Kg\/L left/.test(h)); }
{ const sb = mk(); sb.state.masters = { shifts: [], incharges: [] }; ok('an empty shift list says who to ask', /Ask the COO/.test(R(sb, 'packShiftIncGate({shift:"",incharge:""})')));
  sb.state.masters = { shifts: ['Morning'], incharges: [] }; ok('an empty in-charge list says who to ask', /No in-charge is on the list/.test(R(sb, 'packShiftIncGate({shift:"Morning",incharge:""})'))); }
{ const sb = mk(); sb.dfForm = { oid: 'O', lid: 'L', qty: 500, shift: '', incharge: '', packsOkKg: 0, packsOkSize: 0 };
  const c = R(sb, 'packEntryCalc(dfForm,"df")'); eq('Add missing packing: packs for the typed quantity', c.packs, 20); ok('...never cut', !c.capped);
  ok('...refused with no shift', /shift/.test(R(sb, 'packShiftIncGate(dfForm)'))); eq('...20 whole packs pass with no tick', R(sb, 'packConfirmGate(dfForm,"df")'), ''); sb.dfForm.qty = 510; ok('...a part pack is refused', /Packs are counted whole/.test(R(sb, 'packConfirmGate(dfForm,"df")'))); }
{ const sb = mk({ lineFacts: () => ({ gap: 400, ordered: 20000, logged: 0 }) }); sb.lfForm = { po: 'P1', lid: 'L', kg: '', shift: '', incharge: '', packsOkKg: 0, packsOkSize: 0 };
  const c = R(sb, 'packEntryCalc(lfForm,"lf")'); eq('Reconcile: an empty quantity means what the gap allows (400), as lineFixRecord does', c.kg, 400); eq('...packs follow', c.packs, 16);
  sb.lfForm.kg = '250'; eq('...a typed quantity is used as typed', R(sb, 'packEntryCalc(lfForm,"lf")').kg, 250);
  eq('...10 whole packs pass with no tick', R(sb, 'packConfirmGate(lfForm,"lf")'), ''); sb.lfForm.kg = '260'; ok('...a part pack is refused', /Packs are counted whole: 10\.4 packs/.test(R(sb, 'packConfirmGate(lfForm,"lf")'))); }
{ const html = H.html; const df = grab('dfSubmitPacking'), lf = grab('lineFixRecord');
  ok('Add missing packing gates before it writes', /packShiftIncGate\(dfForm\)\|\|packConfirmGate\(dfForm,'df'\)/.test(df) && df.indexOf('packShiftIncGate') < df.indexOf('l.packed=(l.packed||0)+q'));
  ok('...and stores the extras and the typist\'s name', /packRowExtras\(q,l,dfForm,d\)/.test(df) && /by:\(\(state\.currentUser&&state\.currentUser\.name\)\|\|state\.role\)/.test(df));
  ok('Write the packing record gates before it writes', /packShiftIncGate\(lfForm\)\|\|packConfirmGate\(lfForm,'lf'\)/.test(lf) && lf.indexOf('packShiftIncGate') < lf.indexOf('b.packedKg=bBefore+kg'));
  ok('...and stores the extras', /packRowExtras\(kg,l,lfForm,d\)/.test(lf));
  ok('Add missing packing starts with the picks empty', /shift:\(op==='packing'\?'':/.test(html)); ok('Write the packing record starts with the picks empty', /shift:'',incharge:'',packsOkKg:0,packsOkSize:0\};/.test(html));
  ok('Write the packing record clears the picks, tick and quantity for the next record', /lfForm\.shift='';\s*lfForm\.incharge='';\s*lfForm\.packsOkKg=0;\s*lfForm\.packsOkSize=0;/.test(lf));
  ok('the job has one name everywhere', !/Large packing run/.test(html)); ok('the sheet says what Seen means', /<b>Seen<\/b> means you have read this and checked the figure with the in-charge/.test(html)); }

/* 15c: the PO is asked for before the shift; the Guide is true for lines with no pack size; names are escaped */
{ const sb = mk(); sb.packForm = Object.assign(F(500), { oid: '', lid: '', shift: '', incharge: '' }); vm.runInContext(grab('doPack') + '\ndoPack();', sb);
  ok('with nothing picked the first message is to pick the PO', /Pick the PO/.test(sb.toasts[0]) && sb.state.packingLog.length === 0, JSON.stringify(sb.toasts)); }
{ const sb = mk(); sb.state.masters = { shifts: ['Morning'], incharges: ['Faisal Nadeem'] }; sb.packForm = Object.assign(F(500, 500), { shift: '', incharge: '' });  vm.runInContext(grab('doPack') + '\ndoPack();', sb);
  ok('with the PO picked the message is about the shift', /Pick the shift/.test(sb.toasts[0]), JSON.stringify(sb.toasts)); }
ok('the Guide says whole packs are typed where the PO line has a pack size (2026-11-26b)', /Where the PO line has a pack size you type the number of whole packs \(from 26 Nov 2026\)/.test(html) && /where the PO line has a pack size the packer types whole packs \(from 26 Nov 2026\)/.test(html) && /where the PO line has a pack size the packer types the number of whole packs and O2S works out the Kg\/L/.test(html));
{ const sb = mk({ bpEsc: x => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') }); sb.state.masters = { shifts: ['<b>Morning'], incharges: ['A & B'] };
  const h = R(sb, 'packShiftIncBlock({shift:"",incharge:""},"packForm","")'); ok('list names are written escaped', /&lt;b&gt;Morning/.test(h) && /A &amp; B/.test(h) && !/<b>Morning/.test(h)); }
ok('the Guide rule covers whole packs, the limit, no pack size, the correction paths and the typist name', /you type the <b>number of whole packs<\/b> packed/.test(html) && /says which limit applied and how many whole packs fit/.test(html) && /Where the PO line has no pack size/.test(html) && /Write the packing record\) ask for the same/.test(html) && /carries the name of the person who typed it/.test(html));
ok('the Guide does not promise one job per run', !/once per run/.test(html) && /only the entry that takes the total over 10,000 is flagged; an entry that is itself over 10,000 is always flagged/.test(html));
ok('the Guide tells the COO a wrong pick is reversed and entered again', /A wrong shift or in-charge cannot be edited after saving/.test(html));
process.exitCode = report('Packs confirmed and large entries flagged (15 Oct)') ? 1 : 0;

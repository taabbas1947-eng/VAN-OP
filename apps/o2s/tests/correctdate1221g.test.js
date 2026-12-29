/* 21 Dec 2026 - D-444, build 2026-12-21g (Tahir: "1. Future only").
   The Correct button on a packing run takes no future date or month: Mfg date and Date actually packed not after today
   (a Night-shift run may carry tomorrow), the bag months not after this month, expiry after the Mfg date.
   Runs the real applyCorrect on the real CORRECT_ENTITY.packingLot. Run: node correctdate1221g.test.js */
const H = require('./harness.js');
const vm = require('vm');
const { ok, eq, report, grab, grabTopVar, html } = H;
const g = n => { try { return grab(n); } catch (e) { return ''; } };
const SRC = grabTopVar('DF_AREAS', '{') + '\n' + g('hardRole') + '\n'
  + ['correctAllowed', 'correctFieldOK', 'correctAnyField', 'correctCanAmend', 'correctTarget', 'applyCorrect',
     'evToday', 'evTomorrow', 'dfDateRefusal21e', 'pkNight21g', 'pkLastDay21g', 'pkFutureMonth21g', 'pkPrintedMonth21g', 'bagAddMonths', 'bagShelfMonths', 'bagMonthLabel'].map(g).join('\n') + '\n'
  + 'var SHELF_DEFAULT_MONTHS=24, SHELF_MAX_MONTHS=36;\n' + 'var CORRECT_ENTITY=' + grabTopVar('CORRECT_ENTITY', '{').replace(/^\s*var\s+CORRECT_ENTITY\s*=\s*/, '') + ';\nvar correctForm=null;';

function lot(x) { return Object.assign({ id: 'PK1', po: 'P1', brand: 'Enrich', kg: 500, shift: 'Morning', date: '2026-12-10', actualDate: '2026-12-10',
  mfgDate: '2026-12-05', expDate: '2028-12-05', bagMfg: '2026-12', printedMfg: '2026-12', bagExp: '2028-12', shelfMonths: 24, insKg: 0, shipKg: 0 }, x); }
function mk(p) {
  const b = { console, JSON, Object, String, Array, Date, Math, RegExp, TODAY: new Date('2026-12-21T05:00:00Z'), toasts: [], reg: [],
    state: { role: 'Plant Manager', currentUser: { name: 'Fahim' }, orders: [], packingLog: [p], shipments: [], batches: [], inspections: [] },
    fmt: x => String(x), shortClient: x => x, lotMoveLock: () => null, batchClearedKg: () => 0, lotBrandNo: x => x.brandBatchNo || '',
    save: () => { b.saved = (b.saved || 0) + 1; }, closeModal: () => {}, render: () => {}, renderCorrect: () => {}, logAction: () => {} };
  b.toast = m => { b.toasts.push(m); };
  b.recordCorrection = function () { b.reg.push([].slice.call(arguments)); };
  vm.createContext(b); vm.runInContext('var BAG_MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];' + SRC + '\nfunction wdTurn(){ return 0; } function pmvWho(){ return {name:"T"}; }', b); return b; }   /* 28a: tested in whichdate1228a */
function amend(vals, x, only) { const p = lot(x); const b = mk(p);
  b.correctForm = { type: 'packingLot', id: 'PK1', op: 'AMEND', vals, only: only || null, reasonCode: 'typo', reason: 'Keyed the wrong date at packing' };
  vm.runInContext('correctForm=this.correctForm; applyCorrect(true)', b);
  return { b, p, t: b.toasts.join(' | ') }; }
const untouched = (r, k, v) => r.p[k] === v && r.b.reg.length === 0 && !r.b.saved;

/* Date actually packed */
{ const r = amend({ actualDate: '2026-12-22' });
  ok('Date actually packed: after today is refused, nothing saved', untouched(r, 'actualDate', '2026-12-10'));
  ok('...says the bags were actually packed', /That date is in the future\. Enter the date the bags were actually packed/.test(r.t)); }
{ const r = amend({ actualDate: '2026-12-22' }, { shift: 'Night' }); eq('Date actually packed: a Night-shift run may carry tomorrow', r.p.actualDate, '2026-12-22'); }
{ const r = amend({ actualDate: '2026-12-23' }, { shift: 'Night' }); ok('...but not the day after', untouched(r, 'actualDate', '2026-12-10')); }
{ const r = amend({ actualDate: '2026-12-21' }); ok('Date actually packed: today is taken and registered', r.p.actualDate === '2026-12-21' && r.b.reg.length === 1); }
/* Mfg date */
{ const r = amend({ mfgDate: '2026-12-22' });
  ok('Mfg date: after today is refused, nothing saved', untouched(r, 'mfgDate', '2026-12-05'));
  ok('...says to enter the day it was made', /That Mfg date is in the future\. Enter the day the material was made\./.test(r.t)); }
{ const r = amend({ mfgDate: '2026-11-20' }); eq('Mfg date: a past date is taken', r.p.mfgDate, '2026-11-20'); }
{ const r = amend({ mfgDate: '2026-12-01' }, { expDate: '2026-11-30' }); ok('Mfg date: not on or after the expiry date', untouched(r, 'mfgDate', '2026-12-05') && /must come before the expiry date/.test(r.t)); }
{ const r = amend({ mfgDate: '2026-12-01', expDate: '2028-12-01' }, { expDate: '2026-11-30' });
  ok('Mfg and expiry changed together: judged against the new expiry, both taken', r.p.mfgDate === '2026-12-01' && r.p.expDate === '2028-12-01'); }
/* Expiry */
{ const r = amend({ expDate: '2026-12-01' }); ok('Expiry before the Mfg date is refused', untouched(r, 'expDate', '2028-12-05') && /must come after the Mfg date \(2026-12-05\)/.test(r.t)); }
{ const r = amend({ expDate: '2029-06-05' }); eq('Expiry in the future after the Mfg date is taken', r.p.expDate, '2029-06-05'); }
/* the bag months */
{ const r = amend({ bagMfg: '2027-01' });
  ok('Mfg month on the bag: next month is refused, nothing saved', untouched(r, 'bagMfg', '2026-12'));
  ok('...says the month is in the future, this month at the latest', /That month is in the future\. Write the month on the bag \(2026-12 at the latest\)/.test(r.t)); }
{ const r = amend({ printedMfg: '2027-03' }); eq('Month printed on the bags: up to 3 months after the bag month is taken (pre-printed bags, as on the Pack sheet)', r.p.printedMfg, '2027-03'); }
{ const r = amend({ printedMfg: '2027-04' });
  ok('Month printed on the bags: 4 months after the bag month is refused, nothing saved', untouched(r, 'printedMfg', '2026-12'));
  ok('...says at most 3 months after the bag month, as on the Pack sheet', /at most 3 months after the bag month \(Dec-2026\), as on the Pack sheet/.test(r.t)); }
{ const r = amend({ bagMfg: '2026-10', printedMfg: '2027-02' }); ok('Bag month and printed month changed together: judged against the new bag month (Feb > Oct+3)', untouched(r, 'printedMfg', '2026-12') && r.p.bagMfg === '2026-12'); }
{ const r = amend({ bagMfg: '2027-01' }, {}, ['bagMfg', 'printedMfg']); ok('The "Correct the month" route (only the 2 month fields) refuses a future bag month too', untouched(r, 'bagMfg', '2026-12')); }
{ const r = amend({ bagMfg: '2026-11' }); ok('Mfg month on the bag: a past month is taken, expiry follows', r.p.bagMfg === '2026-11' && r.b.reg.length === 1); }
{ const r = amend({ bagMfg: '2026-13' }); ok('Bad month format still refused as before', /Write the month as YYYY-MM/.test(r.t)); }
{ const p = lot({ shift: 'Night', actualDate: '2026-12-31', date: '2026-12-31' }); const b = mk(p); b.TODAY = new Date('2026-12-31T05:00:00Z');
  b.correctForm = { type: 'packingLot', id: 'PK1', op: 'AMEND', vals: { bagMfg: '2027-01' }, reasonCode: 'typo', reason: 'Night shift ends on 1 January' };
  vm.runInContext('correctForm=this.correctForm; applyCorrect(true)', b);
  eq('A Night-shift run packed 31 Dec may carry January (tomorrow\'s month)', p.bagMfg, '2027-01'); }
{ const p = lot({ shift: 'Night' }); const b = mk(p); b.TODAY = new Date('2026-12-31T05:00:00Z');
  b.correctForm = { type: 'packingLot', id: 'PK1', op: 'AMEND', vals: { bagMfg: '2027-01' }, reasonCode: 'typo', reason: 'Trying an old Night run' };
  vm.runInContext('correctForm=this.correctForm; applyCorrect(true)', b);
  ok('...but an old Night-shift run (packed 10 Dec) may not take January on 31 Dec', p.bagMfg === '2026-12' && b.reg.length === 0); }
{ const r = amend({ mfgDate: '2026-12-22' }, { shift: 'Night', actualDate: '2026-12-21', date: '2026-12-21' }); eq('Mfg date: a Night-shift run packed today may carry tomorrow', r.p.mfgDate, '2026-12-22'); }
{ const r = amend({ expDate: '' }); ok('Expiry cannot be emptied', untouched(r, 'expDate', '2028-12-05') && /cannot be left empty/.test(r.t)); }
{ const r = amend({ printedPrice: 120 }, { mfgDate: '2027-03-01', expDate: '2026-01-01', bagMfg: '2027-05' });
  ok('An unrelated field (price) is still corrected on a run whose stored dates are odd', r.p.printedPrice === 120 && r.b.reg.length === 1); }
/* a refusal on one field puts back the others */
{ const r = amend({ actualDate: '2026-12-20', mfgDate: '2026-12-30' });
  ok('One refused field: the other is put back, nothing registered', r.p.actualDate === '2026-12-10' && untouched(r, 'mfgDate', '2026-12-05')); }
/* the locks still win */
{ const r = amend({ mfgDate: '2026-11-20' }, { insKg: 100 }); ok('Mfg date still locked once QA cleared the run', untouched(r, 'mfgDate', '2026-12-05') && /CLEARED by QA/.test(r.t)); }
/* the date boxes */
{ const b = mk(lot()); const F = k => { const f = b.CORRECT_ENTITY.packingLot.fields.find(x => x.k === k); return { maxOf: (f && f.maxOf) || (() => '') }; };
  eq('Mfg date box offers today at most', F('mfgDate').maxOf(lot()), '2026-12-21');
  eq('Date packed box: today for a day shift', F('actualDate').maxOf(lot()), '2026-12-21');
  eq('Date packed box: tomorrow for a Night-shift run', F('actualDate').maxOf(lot({ shift: 'Night' })), '2026-12-22'); }
ok('renderCorrect draws the max on the box', /\(x\.maxOf\?\('max="'\+_av\(x\.maxOf\(tgt\)\)\+'" '\):''\)/.test(g('renderCorrect')));

/* build, changelog, Guide, docs */
const bid = (html.match(/var BUILD_ID='([^']+)'/) || [])[1] || '';
ok('BUILD_ID is 2026-12-21g or later', bid >= '2026-12-21g');
ok('Changelog has 2026-12-21g', /ver:'2026-12-21g'/.test(html));
ok('Guide (My job): New on 21 Dec (2026-12-21g)', /New on 21 Dec \(2026-12-21g\)\.<\/b> The <b>Correct<\/b> button on a packing run takes no future date: Date actually packed not after today/.test(html));
ok('Guide (My job): names the right and the wrong choice', /Right: correct it to what is on the bag\. Wrong: moving the bag month to next month because the labels say next month; that is the printed month\./.test(html));
ok('Guide (rules): Correct a record is by area names the Correct button', /the <b>Correct<\/b> button on a packing run takes no date or bag month after today either .{0,80}the printed month at most 3 months after the bag month as on the Pack sheet/.test(html));
const D = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'docs', 'System Documentation', 'decisions.json'), 'utf8'));
ok('System documentation: D-444 is recorded', D.items.some(x => x.id === 'D-444'));

report('correctdate1221g');

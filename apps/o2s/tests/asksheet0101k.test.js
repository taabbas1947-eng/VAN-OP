/* 2027-01-01k (D-540): 4 steps asked in the browser's own box, which did not say which lot or why and lost the typed words.
   Run: node asksheet0101k.test.js */
const vm = require('vm');
const H = require('./harness.js');
const { ok, eq, report, grab, html } = H;
const fns = ['clearQaHold', 'lotQACorrect', 'releaseQaHold', 'askOpen', 'askGone', 'askBad', 'askType', 'askSave', 'askLotSub', 'askFailed', 'askView', 'askRender', '_pe'];
function world() {
  const lot = { id: 'P1', po: 'PO-7', brand: 'Product A', brandBatchNo: 'XX27001', kg: 500, qaHold: { reason: 'torn bags on 2 pallets' } };
  const bad = { id: 'P2', po: 'PO-8', brand: 'Product B', brandBatchNo: 'YY27001', kg: 20, qa: { fail: true, remarks: 'seal open', checklist: [{ item: 'Bags sealed', result: 'fail' }] } };
  const c = { state: { role: 'COO', packingLog: [lot, bad], audit: [] }, html: '', toasts: [], saved: 0, askForm: null, WD_ASK: 'Write it in words.',
    canEdit: () => false, bbHeld: () => '', holdPrice: () => null, holdOpen() {}, wdWords: t => /[a-z]{5}/i.test(t), fmt: String, render() {}, logAction() {} };
  c.save = () => c.saved++; c.toast = m => c.toasts.push(String(m)); c.closeModal = () => { c.askForm = null; };
  c.lotById = id => c.state.packingLog.find(p => p.id === id);
  c.prompt = () => { throw new Error('no browser box'); };
  const el = { set innerHTML(v) { c.html = v; }, classList: { add() {} }, style: {}, focus() {} };
  c.$ = () => el; c.document = { getElementById: () => null };
  vm.createContext(c); vm.runInContext(fns.map(grab).join('\n'), c);
  return { c, lot, bad };
}
{ const { c, lot } = world(); c.clearQaHold('P1');
  ok('hold: the sheet names the PO, product, batch and reason', /Lift the QA hold/.test(c.html) && /PO PO-7 · Product A · batch XX27001/.test(c.html) && /torn bags on 2 pallets/.test(c.html));
  c.askType('ok'); c.askSave();
  ok('a short answer is refused on the sheet, field red, words kept', !!lot.qaHold && c.saved === 0 && /border-color:var\(--red\)/.test(c.html) && />ok<\/textarea>/.test(c.html));
  c.askType('2 pallets re-bagged'); c.askSave();
  ok('a good answer lifts the hold and closes the sheet', !lot.qaHold && lot.correctNote === '2 pallets re-bagged' && c.saved === 1 && c.askForm === null); }
{ const { c, lot } = world(); c.clearQaHold('P1'); c.askType('re-bagged all'); lot.qaHold = { reason: 'wrong price' }; c.askSave();
  ok('a new hold while the sheet was open is not lifted', lot.qaHold.reason === 'wrong price' && c.saved === 0 && /changed since you opened it/.test(c.toasts[0]) && c.askForm === null); }
{ const { c, lot } = world(); c.clearQaHold('P1'); c.askType('re-bagged all'); lot.qaHold = null; c.askSave();
  ok('lifted by someone else meanwhile: says so, saves nothing', c.saved === 0 && /changed since you opened it/.test(c.toasts[0])); }
{ const { c, bad } = world(); c.lotQACorrect('P2');
  ok('failed lot: the sheet says what failed', /Correct a failed lot/.test(c.html) && /Bags sealed/.test(c.html) && /seal open/.test(c.html));
  c.askType('sealed every bag again'); c.askSave();
  ok('...and sends it back to QA', bad.qa === null && bad.correctNote === 'sealed every bag again' && bad.reinsp === 1); }
{ const { c } = world(); c.state.role = 'Finance'; c.clearQaHold('P1'); ok('a role that may not do it gets no sheet', c.askForm === null && c.html === ''); }
ok('the rework sheet keeps No result apart from Not fit', /Not fit:<\/b> '\+bad/.test(grab('askView')) && /No result: '\+none/.test(grab('askView')));
ok('none of the 4 steps uses the browser box', ['clearQaHold', 'lotQACorrect', 'coaRework', 'reworkDone'].every(f => !/prompt\(/.test(grab(f))));
ok('typed words keep a new version from reloading the page', /askForm&&askForm\.note/.test(grab('formsKept')));
process.exitCode = report('4 steps ask on an O2S sheet (0101k)');

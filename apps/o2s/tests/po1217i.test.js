/* 17 Dec 2026 (2026-12-17i), A10 of the O2S Pending List (code audit of 16 Dec 2026):
   New PO showed one random PO number and Submit saved another; duplicates were checked only on the device.
   Run: node po1217i.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, eq, report, html } = H;
const g = n => { try { return H.grab(n); } catch (e) { return ''; } };

try {
  ok('entryAutoPO exists', !!g('entryAutoPO'));
  const ctx = { console, Math: Object.create(Math), TODAY: new Date('2026-12-17T06:00:00Z'), state: { orders: [] } };
  vm.createContext(ctx);
  vm.runInContext("var entryChannel='', entryClient='', entryVsub='', entryPoNo=null;\n" + ['genPO', 'isManualPO', 'entryAutoPO', 'mergeDupNumbers'].map(g).join('\n'), ctx);
  const set = (k, v) => vm.runInContext(k + '=' + JSON.stringify(v), ctx);
  const auto = r => vm.runInContext('entryAutoPO(' + JSON.stringify(r) + ')', ctx);
  let rnd = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]; ctx.Math.random = () => rnd.length ? rnd.shift() : 0.95;

  /* 1. one number, kept */
  set('entryChannel', 'Cobo');
  const a = auto('2026-12-17');
  ok('Cobo: a number in the form COBO-2612-####', /^COBO-2612-\d{4}$/.test(a));
  eq('the same number on every redraw and on Submit', [auto('2026-12-17'), auto('2026-12-01'), auto('2026-12-31')].join(), [a, a, a].join());
  const b = auto('2026-11-30');
  ok('a received date in another month: a number of that month', /^COBO-2611-\d{4}$/.test(b) && b !== a);
  eq('back to December after November (a redraw passes through today): the December number again', auto('2026-12-17'), a);
  eq('...and November keeps its own', auto('2026-11-30'), b);
  ok('an automatic number taken meanwhile: Submit draws a new one and says so', /if\(!isManualPO\(\)\)\{ entryPoNo=null; try\{ validate\(\); \}catch\(e\)\{\} toast\('PO number '\+po\+' was just taken by another order/.test(html));
  set('entryChannel', 'Farmer'); ok('another channel: its own number', /^FRM-2612-\d{4}$/.test(auto('2026-12-17')));
  set('entryChannel', 'Vgreen'); set('entryVsub', 'VC'); const v1 = auto('2026-12-17'); set('entryVsub', 'VS'); const v2 = auto('2026-12-17');
  ok('VGreen: the outlet is in the number and a new outlet gets a new one', /^VG-VC-2612-\d{4}$/.test(v1) && /^VG-VS-2612-\d{4}$/.test(v2));
  set('entryChannel', 'Dealer'); set('entryClient', 'DLR-PB-SHE-013 | Shah Traders'); const d1 = auto('2026-12-17'); set('entryClient', 'DLR-KHI-002 | Karachi Agri'); const d2 = auto('2026-12-17');
  ok('Dealer: the dealer code leads, and another dealer gets another number', /^DLR-PB-SHE-013-2612-\d{4}$/.test(d1) && /^DLR-KHI-002-2612-\d{4}$/.test(d2));
  set('entryChannel', 'White Label'); eq('White Label and Distributor: typed by hand (no number)', auto('2026-12-17'), null);

  /* 2. never a number this device already has */
  set('entryChannel', 'Cobo'); set('entryClient', ''); set('entryPoNo', null);
  ctx.state.orders = [{ id: 'O1', po: 'COBO-2612-1900' }, { id: 'O2', po: 'COBO-2612-2800' }];
  rnd = [0.1, 0.2, 0.3];   /* 1900, 2800, then 3700 */
  eq('a number already on an order is skipped', auto('2026-12-17'), 'COBO-2612-3700');

  /* 3. the form and Submit use it; a new PO starts fresh */
  ok('the form shows entryAutoPO, not a second draw', /id="e_po" type="text" value="\$\{entryChannel\?\(entryAutoPO\(/.test(html) && !/value="\$\{entryChannel\?genPO\(/.test(html));
  ok('Submit saves entryAutoPO(recv)', /const po=isManualPO\(\)\?\$\('e_po'\)\.value\.trim\(\):entryAutoPO\(recv\);/.test(html));
  ok('after Submit the next PO gets its own number', /entryTerms='';entryErpSo='';entryPoNo=null;/.test(html));
  ok('a change of the received date updates the number on the form (validate)', /_poEl\.value=entryAutoPO\(_rv&&_rv\.value\)/.test(g('validate')));
  ok('the label no longer says "auto on submit"', !/<span class="tag">auto on submit<\/span>/.test(html) && /<span class="tag">auto<\/span>/.test(html));

  /* 4. 2 people, the same number at the same moment */
  ctx.state.orders = [{ id: 'Omine', po: 'COBO-2612-4100' }, { id: 'Otheirs', po: 'COBO-2612-4100' }, { id: 'O3', po: 'FRM-2612-1000' }]; ctx.state.shipments = [];
  const w = vm.runInContext('mergeDupNumbers(' + JSON.stringify({ orders: [{ id: 'Otheirs', po: 'COBO-2612-4100' }, { id: 'O3', po: 'FRM-2612-1000' }], shipments: [] }) + ')', ctx);
  ok('the merge warns: PO number given to 2 orders at the same moment', w.length === 1 && /PO number COBO-2612-4100 was given to 2 orders at the same moment[\s\S]*Tell the COO/.test(w[0]));
  const w2 = vm.runInContext('mergeDupNumbers(' + JSON.stringify({ orders: ctx.state.orders, shipments: [] }) + ')', ctx);
  eq('2 orders the server already had with one number: not raised again by every tab', w2.length, 0);
  ctx.state.orders = [{ id: 'O1', po: 'A' }, { id: 'O2', po: 'B' }];
  eq('no clash: nothing', vm.runInContext('mergeDupNumbers({orders:[{id:"O1",po:"A"}],shipments:[]})', ctx).length, 0);
  ctx.state.shipments = [{ dispId: 'D1', dc: '5400' }, { dispId: 'D2', dc: '5400' }];
  ok('the DC number check still works beside it', vm.runInContext('mergeDupNumbers({orders:[],shipments:[{dispId:"D1",dc:"5400"}]})', ctx).some(x => /^DC 5400 was given to 2 trucks/.test(x)));
} catch (e) { ok('the checks ran to the end (stopped: ' + e.message + ')', false); }
process.exitCode = report('New PO: the number on the form is the one saved (2026-12-17i, A10)') ? 1 : 0;
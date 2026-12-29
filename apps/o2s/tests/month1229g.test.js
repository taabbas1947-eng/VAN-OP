/* BUILD 2026-12-29g (D-506, R-106): X12 of the Pending List. Run: node apps/o2s/tests/month1229g.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, report, grab, html } = H, eq = (t, a, b) => H.eq(t, JSON.stringify(a), JSON.stringify(b));
const NAME = 'The month is picked, not typed, in Correct a record (2026-12-29g)';
if (!/function corrMonthBox\(/.test(html)) { ok('the month boxes are lists', false); report(NAME); process.exit(1); }
const c = { Math, String, correctForm: { vals: {} }, _av: s => String(s), _pe: s => String(s), pkLastDay21g: () => '2026-12-28', bagMonthLabel: m => /^\d{4}-\d{2}$/.test(m) ? 'M' + m : '' };
vm.createContext(c); ['bagAddMonths', 'corrMonths', 'corrPrintedMonths', 'corrMonthBox'].forEach(n => vm.runInContext(grab(n), c));
const bag = c.corrMonths('2026-12', 24);
eq('the bag month list: newest first, no month after the packing month', [bag[0], bag[1], bag.length, bag[23]], ['2026-12', '2026-11', 24, '2025-01']);
const pr = c.corrPrintedMonths({ bagMfg: '2026-10' });
eq('the printed month list: from 3 months after the bag month to 12 before, as on Pack', [pr[0], pr[pr.length - 1], pr.length], ['2027-01', '2025-10', 16]);
c.correctForm.vals.bagMfg = '2026-08'; eq('a bag month just picked moves the printed list', c.corrPrintedMonths({ bagMfg: '2026-10' })[0], '2026-11'); c.correctForm.vals = {};
const x = { k: 'bagMfg', months: () => c.corrMonths('2026-12', 3) };
const box = c.corrMonthBox(x, { bagMfg: '2023-05' }, '2023-05');
ok('it is a list, not a box to type in', /^<select/.test(box) && !/<input/.test(box));
ok('a recorded month outside the range stays and is the one selected', /value="2023-05" selected>M2023-05/.test(box));
ok('no month recorded: it says pick the month', /pick the month/.test(c.corrMonthBox(x, {}, '')));
ok('nothing recorded: a month picked by mistake can still be put back to blank', /value="">— pick the month/.test(c.corrMonthBox(x, {}, '2026-11')) && !/value="">/.test(box));
ok('the refusal says pick, and writes the month as the list does', /bagMonthLabel\(bm\)\+'\), as on the Pack sheet\. Pick the month/.test(html));
ok('both month fields are lists', (html.match(/\{k:'(bagMfg|printedMfg)',\s*l:'[^']*', t:'month'/g) || []).length === 2);
ok('no label asks for YYYY-MM', !/l:'Mfg month[^']*YYYY-MM/.test(html));
ok('the value is still checked before it is saved', /pkFutureMonth21g\(p,v,'on the bag'\)/.test(html) && /pkPrintedMonth21g\(p,v\):/.test(html));
ok('the Guide says it', /picked from a list, as on <b>Pack<\/b>/.test(html));
process.exitCode = report(NAME) ? 1 : 0;

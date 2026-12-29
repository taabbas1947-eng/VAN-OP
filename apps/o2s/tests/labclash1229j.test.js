/* BUILD 2026-12-29j (D-509, R-109): A21 of the Pending List, lab results. Run: node apps/o2s/tests/labclash1229j.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, report, grab, html } = H, eq = (t, a, b) => H.eq(t, JSON.stringify(a), JSON.stringify(b));
const NAME = 'Two analysts save at once and both results stay (2026-12-29j)';
if (!/function labSettle\(/.test(html)) { ok('results merge test by test', false); report(NAME); process.exit(1); }
const c = { JSON, Object, Array, String }; vm.createContext(c); ['_arrId', '_eq', 'merge3'].forEach(n => vm.runInContext(grab(n), c));
const t = (test, more) => Object.assign({ g: 'Chemical', test, spec: 's', method: 'm', result: '', remark: '' }, more || {});
const done = (test, v, who) => t(test, { result: v, remark: 'FIT', doneBy: { name: who }, doneAt: '2026-12-29T10:0' + v });
const base = [t('N'), t('P'), t('K')];
const m = (l, s, b) => c.merge3(b || base, l, s, 'tests');
let r = m([done('N', '1', 'A'), base[1], base[2]].map(x => ({ ...x })), [{ ...base[0] }, done('P', '2', 'B'), { ...base[2] }]);
eq('2 different tests: both results stay, in the same order', r.map(x => [x.test, x.result]), [['N', '1'], ['P', '2'], ['K', '']]);
r = m([done('N', '1', 'A'), t('P'), t('K')], [done('N', '2', 'B'), t('P'), t('K')]);
eq('the same test both entered: 1 whole row, never a mix of 2 people', [r[0].result, r[0].doneBy.name, r[0].doneAt], ['1', 'A', '2026-12-29T10:01']);
r = m([done('N', '1', 'A'), t('P'), t('K')], [t('N', { to: 'x' }), t('P'), t('K')]);
eq('a result and a change of analyst on the same test: both', [r[0].result, r[0].to], ['1', 'x']);
eq('tests added or removed by one side: the old rule, nothing invented', m([t('N'), t('P')], [done('N', '2', 'B'), t('P'), t('K')]).length, 2);
eq('only they changed: theirs', m([t('N'), t('P'), t('K')], [t('N'), done('P', '2', 'B'), t('K')])[1].result, '2');
/* the certificate sheet: a copy taken when it opened never erases what arrived since */
const s = { JSON, Object, Array, String }; vm.createContext(s); ['_arrId', '_eq', 'merge3', 'coaStrip', 'coaSeenFrom', 'coaSame', 'coaPull'].forEach(n => vm.runInContext(grab(n), s));
const h = { coa: null }; vm.runInContext('var coaSeen=null, coaForm=null;', s); s.coaCtx = () => ({ h });
s.coaForm = { bid: 'B', lid: 'L', status: 'draft', qcNo: '1', tests: [t('N'), t('K')] }; s.coaSeenFrom(h);
h.coa = { status: 'draft', qcNo: '7', tests: [done('N', '1', 'A'), t('K')] };
s.coaForm.tests[1] = done('K', '2', 'B');
eq('another person saved while the sheet was open: it comes into the sheet, and it says so', [s.coaPull() === 'rows', s.coaForm.tests.map(x => x.result), s.coaForm.qcNo, s.coaForm.bid], [true, ['1', '2'], '7', 'B']);
eq('nothing new: nothing said', s.coaPull(), false);
h.coa = { qcNo: '7', tests: [done('N', '1', 'A'), t('K')], status: 'draft' };
ok('the save and the submit both pull first', /coaPull\(\)/.test(grab('coaPersistDraft')) && /var _p=coaPull\(\); if\(_p\)\{ renderCOAModal/.test(html));
/* a certificate neither tab had yet */
const nc = (x, y, st) => ({ status: st || 'draft', qcNo: '', tests: [t('N', x ? { result: x } : {}), t('K', y ? { result: y } : {})] });
let nw = c.merge3(undefined, nc('', '2'), nc('1', ''), 'coa');
eq('2 first entries on a new certificate: both stay', nw.tests.map(x => x.result), ['1', '2']);
eq('it already left draft elsewhere: a late first entry does not turn it back', c.merge3(undefined, nc('', '2'), nc('1', '', 'analysed'), 'coa').status, 'analysed');
s.coaForm = { bid: 'B', lid: 'L', status: 'draft', tests: [t('N'), t('K')], _chk: { open: 1, sent: 'x' } }; h.coa = null; s.coaSeenFrom(h);
h.coa = { status: 'draft', tests: [t('N'), t('K'), done('P', '3', 'C')] };
eq('the list of tests was changed: said as such, and the check page closes', [s.coaPull(), s.coaForm._chk.open, s.coaForm._chk.sent], ['list', 0, '']);
ok('Yes, send it looks first', /function coaChkSend\(\)\{ var _p=coaPull\(\)/.test(html));
ok('the redraw waits while a box is being typed in', /setTimeout\(coaRedraw,600\)/.test(grab('coaRedraw')));
ok('a changed list of tests is redrawn at once, not after the typing', /_p==='list'\) setTimeout\(renderCOAModal,0\)/.test(grab('coaPersistDraft')));
/* the certificate moves on */
const log = []; const d = { _eq: (a, b) => JSON.stringify(a) === JSON.stringify(b), toast: () => { d.told = true; }, String, Object, JSON, labIsV2: x => x.flow === 'v2', labComplete: (b, cc, L, who) => { log.push([L, who.name]); cc.status = 'analysed'; } };
vm.createContext(d); vm.runInContext(grab('coaSame'), d); vm.runInContext(grab('labSettle'), d);
const doc = tests => ({ batches: [{ id: 'B1', batchNo: 'N1', lots: [{ id: 'L1', coa: { flow: 'v2', assign: {}, status: 'draft', batchNo: 'N1-L1', tests } }] }] });
const A = doc([done('N', '1', 'A'), t('P')]), B = doc([t('N'), done('P', '2', 'B')]), M = () => doc([done('N', '1', 'A'), done('P', '2', 'B')]);
let mm = M(); d.labSettle(doc([t('N'), t('P')]), A, B, mm);
eq('each tab had 1 waiting, merged has none: moved on once, as the last analyst', log, [['N1-L1', 'B']]);
mm = M(); d.labSettle(null, M(), B, mm); eq('one side already had every result: left alone', log.length, 1);
mm = M(); mm.batches[0].lots[0].coa.status = 'analysed'; d.labSettle(doc([]), A, B, mm); eq('not a draft: left alone', log.length, 1);
mm = doc([done('N', '2', 'B'), t('P')]); mm.batches[0].lots[0].coa.status = 'analysed'; const sv = doc([done('N', '1', 'A'), done('P', '2', 'B')]); sv.batches[0].lots[0].coa.status = 'analysed';
d.labSettle(doc([t('N'), t('P')]), mm, sv, mm); eq('it had moved on elsewhere: its results stay, and the person is told', [mm.batches[0].lots[0].coa.tests[0].result, d.told], ['1', true]);
const old = st => ({ batches: [{ id: 'B1', coa: { status: st, tests: [done('N', '1', 'A')] } }] });
let om = old('approved'); om.batches[0].coa.qcNo = 'mine'; d.labSettle(old('draft'), om, old('approved'), om); eq('the certificate sheet too: an approved certificate takes no late entry', om.batches[0].coa.qcNo, undefined);
ok('the bench sheet and the merge use the same completion', /labComplete\(b,c,ctx\.L,sigStamp\(\)\)/.test(grab('benchSave')) && /labSettle\(base, loc, j\.data, state\)/.test(grab('mergeSrvCopy')));
process.exitCode = report(NAME) ? 1 : 0;

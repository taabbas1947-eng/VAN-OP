/* BUILD 2026-12-29h (D-507, R-107): B1 of the Pending List. Run: node apps/o2s/tests/openwords1229h.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, report, grab, html } = H, eq = (t, a, b) => H.eq(t, JSON.stringify(a), JSON.stringify(b));
const NAME = 'Every Open button says what it opens (2026-12-29h)';
if (!/function plOpenWord\(/.test(html)) { ok('the Plant buttons are named', false); report(NAME); process.exit(1); }
const code = html.slice(0, html.indexOf('/*SYSDOC_DATA_START*/'));
const bare = (code.match(/>\s*Open(\s*(→|&rarr;))?\s*<\/button>/g) || []).filter(Boolean);
eq('no button reads only Open', bare, []);
eq('nor any link, row or fold-out', code.match(/>\s*Open\s*(→|›|▸|&rarr;)?\s*<\/(a|span|div)>/g) || [], []);
const labels = [...new Set((code.match(/label:'[A-Z][^'\\]*'/g) || []).map(x => x.slice(7, -1)))], tl = code.slice(code.indexOf('var TD_LABEL'));
ok('the job cards found', labels.length > 30);
ok('the batch fix card names what it opens', /'Approve batch fix':\{title:'Approve batch fix', verb:'Open the batch fix'\}/.test(code));
eq('no job card in the list of jobs says only Open', (code.match(/\{title:'[^']*',\s*verb:'(Open|Open it|Open and close)'/g) || []), []);
eq('no Back Office button reads only Open', (code.match(/l:'Open',/g) || []), []);
const c = { String }; vm.createContext(c); vm.runInContext(grab('plOpenWord'), c);
eq('a Plant row says what it opens', ["trkFilter='all';setScreen('tracker')", "openPRSheet('line','a','b')", "openRMReceive('a','b')", 'openMatCheck()', "openDispatchQA('d')", "openDispatch('o')", "openTruckSign('d','release')", "openCloseBatch('b')", "prodView='x';setScreen('prod')", 'somethingNew()', "openRun('o','l')", "scStockOpen('x')", "prodView='x';setScreen('prod');openShiftLog('b')"].map(c.plOpenWord),
  ['Open the PO', 'Open the PR', 'Open the receive form', 'Open the material check', 'Open the inspection', 'Open truck planning', 'Open the truck', 'Close the batch', 'Open production', 'Open the job', 'Open the run', 'Open the stock', 'Log output']);
ok('a folded job card says how many jobs', /Open '\+n\+' jobs ▾/.test(code));
ok('the Guide says it', /It is never only Open\./.test(code));
process.exitCode = report(NAME) ? 1 : 0;

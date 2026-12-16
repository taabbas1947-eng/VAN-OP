/* BUILD 2026-12-16i. Found on the live check of 16h (16 Dec 2026, 20:20): 22 test file rows sat in the 3-column Totals
   table of the test register (System Documentation, Tests and issues), so each one's last result showed in a narrow extra
   column. Tahir, 20:21: "yes" to moving them into the register table. Run: node sysdoc1216i.test.js */
const H = require('./harness.js'); const fs = require('fs'); const { ok, eq, report, html } = H;
const a = html.indexOf('/*SYSDOC_DATA_START*/var SYSDOC_DATA='), b = html.indexOf(';/*SYSDOC_DATA_END*/');
const SD = JSON.parse(html.slice(a + '/*SYSDOC_DATA_START*/var SYSDOC_DATA='.length, b));
const tables = (SD.tests.items[0].blocks || []).filter(x => x.table).map(x => x.table);
const tot = tables.find(t => t.head[0] === 'Totals') || { head: [], rows: [] };
const reg = tables.find(t => t.head[0] === 'Test file') || { head: [], rows: [] };
eq('the Totals table holds only its 3 total rows', tot.rows.map(r => r[0]).join('|'), 'Passed|Failed|All files');
ok('each Totals row has as many cells as the table has columns', tot.rows.every(r => r.length === tot.head.length));
ok('each register row has a cell for every column (test file, what it proves, rules, last result)', reg.rows.length > 0 && reg.rows.every(r => r.length === reg.head.length && reg.head.length === 4));
const files = fs.readdirSync(__dirname).filter(f => /\.test\.js$/.test(f));
const named = reg.rows.map(r => r[0]); const missing = files.filter(f => named.indexOf(f) < 0);
ok('every test file in the folder has a row in the register table' + (missing.length ? ' (missing: ' + missing.join(', ') + ')' : ''), missing.length === 0);
ok('no test file has 2 rows', new Set(named).size === named.length);
eq('All files says how many files the register lists', (tot.rows.find(r => r[0] === 'All files') || [])[1], String(named.length));
ok('the change log has the entry', /ver:'2026-12-16i', date:'2026-12-16', title:"Test register: every test in 1 table"/.test(html));
process.exitCode = report('Test register in 1 table (2026-12-16i)') ? 1 : 0;

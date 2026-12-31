/* 2026-12-31n (D-528, W13): 1 download button; every CSV cell goes through 1 safe writer. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'o2s.html'), 'utf8').split('/*SYSDOC_DATA_START*/')[0];
let pass = 0, fail = 0; const eq = (n, g, w) => { if (g === w) pass++; else { fail++; console.log('  FAIL  ' + n + '  [got ' + JSON.stringify(g) + ' want ' + JSON.stringify(w) + ']'); } };
const ok = (n, c) => eq(n, !!c, true);
const a = html.indexOf('function csvSafe('), b = html.indexOf('\n', html.indexOf('function _rbCsv(')); const c = {}; vm.createContext(c); vm.runInContext(html.slice(a, b), c);
const f = s => vm.runInContext('_rbCsv(' + JSON.stringify(s) + ')', c);
eq('a formula is kept as text', f('=1+1'), "'=1+1");
eq('so is @', f('@SUM(A1)'), "'@SUM(A1)");
eq('so is a minus before a name', f('-cmd'), "'-cmd");
eq('a negative figure stays a figure', f('-1250.5'), '-1250.5');
eq('a grouped one is only quoted', f('-1,250.5'), '"-1,250.5"');
eq('a lone dash stays', f('-'), '-');
eq('a name ending in a dash stays', f('Tornado-'), 'Tornado-');
eq('commas and quotes are still wrapped', f('a, "b"'), '"a, ""b"""');
ok('no Excel button and no .xls file is left', !/Export\(\\?'xls\\?'\)|vnd\.ms-excel|'\.xls'/.test(html));
eq('the buttons are named CSV for Excel', (html.match(/CSV for Excel<\/button>/g) || []).length, 8);
ok('the Custom report card names the same download', /rows or a summary; CSV for Excel or PDF\./.test(html));
ok('no button still says CSV alone', !/>(\u2913 )?CSV<\/button>/.test(html));
['rbExport', 'rpCustExport', 'rpCustTrucksExport', 'ppExport', 'prodLogExport', 'prodOutExport'].forEach(n => {
  const i = html.indexOf('function ' + n + '('), s = html.slice(i, html.indexOf('\nfunction ', i + 10));
  ok(n + ' writes a byte order mark and uses the safe writer', /\uFEFF|\\uFEFF/.test(s) && /_rbCsv/.test(s)); });
console.log('Downloads: CSV for Excel (31n): ' + pass + ' passed, ' + fail + ' failed'); process.exitCode = fail ? 1 : 0;

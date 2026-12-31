/* BUILD 2026-12-16h. The System Documentation brought up to date with the builds of 16 Dec 2026 (16a to 16g). Tahir, 16 Dec:
   "Chekc the system documentation, all nback off work is accurate and updated"; the 10 points found: "go ahead". Reads the
   documentation as built into o2s.html (SYSDOC_DATA). Run: node sysdoc1216h.test.js */
const H = require('./harness.js'); const { ok, eq, report, html } = H;
const a = html.indexOf('/*SYSDOC_DATA_START*/var SYSDOC_DATA='), b = html.indexOf(';/*SYSDOC_DATA_END*/');
const SD = JSON.parse(html.slice(a + '/*SYSDOC_DATA_START*/var SYSDOC_DATA='.length, b));
const get = (t, id) => (SD[t].items || []).find(x => x.id === id) || { rules: [], title: '', blocks: [] };
const txt = x => JSON.stringify(x || {});
ok('every part shows the build it was built into', Object.keys(SD).every(t => /^2026-12-16[h-z]|^2026-12-1[7-9]|^2026-12-[23]\d|^20(2[7-9]|[3-9]\d)/.test(SD[t].ver)));
// 1 and 9: rule numbers, replaced in part
eq('D-416 and D-421 (Morning view) cite R-019, D-423 (the brief) R-036', ['D-416', 'D-421', 'D-423'].map(i => get('decisions', i).rules.join()).join('|'), 'R-019|R-019|R-036');
ok('every decision of 16 Dec has a rule number', ['D-415', 'D-416', 'D-417', 'D-418', 'D-419', 'D-420', 'D-421', 'D-422', 'D-423'].every(i => get('decisions', i).rules.length > 0));
ok('D-416, D-417 and D-419 are marked replaced in part, and name what replaced them', /Replaced in part[^"]*D-421/.test(txt(get('decisions', 'D-416'))) && /Replaced in part[^"]*D-419[^"]*D-422/.test(txt(get('decisions', 'D-417'))) && /Replaced in part[^"]*D-422/.test(txt(get('decisions', 'D-419'))));
ok('D-420 says packs, not bags', /not whole packs/.test(get('decisions', 'D-420').title) && /packs \(bags or cans\)/.test(txt(get('decisions', 'D-420'))));
// 3 process flows
ok('PF-28 names the 5 fixes and the pack warning', ['wrong batch on the bags', 'repacked from other stock', 'left off the dc', 'less went than the dc shows', 'a whole po did not go', 'not whole packs'].every(w => txt(get('flows', 'PF-28')).toLowerCase().indexOf(w) > -1));
ok('PF-32: marking a DC invoiced, with its lanes, states and rule', !!get('flows', 'PF-32') && get('flows', 'PF-32').rules.join() === 'R-065' && /"lanes"/.test(txt(get('flows', 'PF-32'))) && /"states"/.test(txt(get('flows', 'PF-32'))));
// 4 data flows
ok('DF-12-DC carries the less went and whole PO kinds and the new fields', /Less went than the DC shows:/.test(txt(get('dataflows', 'DF-12-DC'))) && /A whole PO did not go:/.test(txt(get('dataflows', 'DF-12-DC'))) && /rowIds/.test(txt(get('dataflows', 'DF-12-DC'))));
ok('DF-19: marking a DC invoiced, into invoiceTicks', !!get('dataflows', 'DF-19') && /invoiceTicks/.test(txt(get('dataflows', 'DF-19'))));
// 5 logic
ok('LG-52 has the checks of the 2 new fixes and the warning', /"Less went than the DC shows"/.test(txt(get('logic', 'LG-52'))) && /"A whole PO did not go"/.test(txt(get('logic', 'LG-52'))) && /never refused/.test(txt(get('logic', 'LG-52'))));
ok('LG-34 and LG-45 say they describe the 15d pages and point to LG-56; LG-40 says where the list shows now', ['LG-34', 'LG-45'].every(i => /Since 2026-12-16b the pages are the Power BI pages in LG-56/.test(txt(get('logic', i)))) && /Since 2026-12-16e this list shows as the panel/.test(txt(get('logic', 'LG-40'))));
ok('LG-56 (the Power BI pages) and LG-57 (invoiced) exist with their rules', get('logic', 'LG-56').rules.join() === 'R-019' && get('logic', 'LG-57').rules.join() === 'R-065' && /INV_COUNT_FROM/.test(txt(get('logic', 'LG-57'))));
// 6 formulas
ok('FO-53: the Morning view figures with a worked example', /mvbPer/.test(txt(get('formulas', 'FO-53'))) && /Worked example/.test(txt(get('formulas', 'FO-53'))));
ok('FO-54: the pack warning and the invoiced date with a worked example', /2027-01-01/.test(txt(get('formulas', 'FO-54'))) && /149 packs against 2,970 Kg/.test(txt(get('formulas', 'FO-54'))));
// 7 dictionary
ok('DD-41 defines the new words', ['Less went than the DC shows', 'A whole PO did not go', 'Marked invoiced', 'Running PO', 'Why your jobs wait', 'Packs'].every(w => txt(get('dictionary', 'DD-41')).indexOf('"' + w + '"') > -1));
// 8 schema
ok('SC-07 lists lessNote, SC-12 lists fixNote', /"lessNote"/.test(txt(get('schema', 'SC-07'))) && /"fixNote"/.test(txt(get('schema', 'SC-12'))));
// 2 tests register
const rows = []; (SD.tests.items[0].blocks || []).forEach(x => { if (x.table) x.table.rows.forEach(r => rows.push(r)); });
const today = ['inv1216a', 'mvb1216b', 'dcless1216c', 'dcrun1216d', 'dcpo1216e', 'mv1216e', 'dctick1216f', 'brief1216f'].map(f => rows.find(r => r[0] === f + '.test.js'));
ok('every test file of 16 Dec is in the register with its rule and its last result', today.every(r => r && r.length >= 4 && /^R-0\d\d/.test(r[2]) && /\d+ passed, \d+ failed \(16 Dec 2026\)/.test(r[3])));
ok('the totals carry the date and the build they were counted on (16 Dec, or a later build: 2026-12-17a moved them on)', /\d{1,2} (Dec 2026|[A-Z][a-z]{2} 20\d\d), build 20\d\d-\d\d-\d\d[a-z]/.test((rows.find(r => r[0] === 'Passed') || [])[2] || '') && /nl1215a/.test((rows.find(r => r[0] === 'Failed') || [])[1] || ''));
ok('nl1215a and nl1215b say their failed checks depend on the date', ['nl1215a', 'nl1215b'].every(f => /depends? on the date/.test((rows.find(r => r[0] === f + '.test.js') || [])[3] || '')));
// after the independent review of 16h
const fs = require('fs');
const files = fs.readdirSync(__dirname).filter(f => /\.test\.js$/.test(f));
const named = new Set(rows.map(r => r[0]));
const missing = files.filter(f => !named.has(f));
ok('every test file in the folder has a row in the test register' + (missing.length ? ' (missing: ' + missing.join(', ') + ')' : ''), missing.length === 0);
const dup = []; Object.keys(SD).forEach(t => { const seen = {}; (SD[t].items || []).forEach(x => { if (seen[x.id]) dup.push(t + ' ' + x.id); seen[x.id] = 1; }); });
ok('no section has 2 items with the same id' + (dup.length ? ' (' + dup.join(', ') + ')' : ''), dup.length === 0);
ok('PF-32: a marked DC stays in the To invoice table with its number, and leaves the counts', !/leave To invoice/.test(txt(get('flows', 'PF-32'))) && /stay in the To invoice table with their sales tax invoice number/.test(txt(get('flows', 'PF-32'))));
ok('PF-32, LG-57 and FO-53 say the page reports yesterday, not the page\'s day', [['flows', 'PF-32'], ['logic', 'LG-57'], ['formulas', 'FO-53']].every(([t, i]) => /yesterday/.test(txt(get(t, i))) && !/the page's day/.test(txt(get(t, i)))));
ok('LG-56: tiles 2 across below 900 px and 1 column below 1040 px, as MVB_CSS does', /below 900 px the tiles go 2 across; below 1040 px the page goes to 1 column/.test(txt(get('logic', 'LG-56'))) && /max-width:900px\)\{\.mvb-kpis\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)\}\}[^\n]{0,60}max-width:1040px\)\{\.mvb-main\{grid-template-columns:minmax\(0,1fr\)\}/.test(html));
ok('FO-54: the Kg/L entered are rounded to whole Kg/L first, as the fix does', /rounded to whole Kg\/L first/.test(txt(get('formulas', 'FO-54'))));
ok('the change log has the entry', /ver:'2026-12-16h', date:'2026-12-16', title:"System Documentation brought up to date"/.test(html));
process.exitCode = report('System Documentation up to date with 16 Dec (2026-12-16h)') ? 1 : 0;

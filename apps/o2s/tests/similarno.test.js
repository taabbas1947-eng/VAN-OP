/* 10 Oct 2026 — look-alike brand batch numbers at packing. Run: node similarno.test.js */
const H = require('./harness.js'); const vm = require('vm'); const { ok, report, grab, html } = H;
const eq = (g, w, n) => ok(n, JSON.stringify(g) === JSON.stringify(w));
/* 23b (D-462): the look-alike check of 10 Oct is now bagOdd; the real mistake of October is still caught */
const sb = { console, evToday: () => '2026-10-10', state: {} }; vm.createContext(sb); vm.runInContext(H.bagNoSrc(), sb);
const O = (no, b) => vm.runInContext('bagOdd', sb)(no, b || 'Enrich');
sb.state = { packingLog: [['VAN6JE001', '2026-10-06'], ['VAN6JE001', '2026-10-07'], ['VAN6IE002', '2026-09-20'], ['VAN6IE002', '2026-09-21']].map((x, i) => ({ id: 'P' + i, brand: 'Enrich', brandBatchNo: x[0], date: x[1] })) };
ok('JW001 after JE001 (the real mistake)', /VAN6JW is new for Enrich/.test(O('VAN6JW001')));
eq(O('VAN6JE002'), '', 'serials 001 and 002 are normal'); eq(O('VAN6JE001'), '', 'the right number gives no warning'); eq(O('VAN6KE001'), '', 'a new month letter is normal once 2 are known');
ok('swapped letters are flagged', !!O('VAN6EJ001')); ok('a doubled letter is flagged', !!O('VAAN6JE001')); ok('1 digit too many is flagged', /has 4 digits at the end/.test(O('VAN6JE0011')));
eq(O('VAN6JW001', 'Other'), '', 'a brand with no numbers yet: nothing to compare');
ok('doPack asks once then lets it through', /packForm\.simAck!==brandBatchNo/.test(html) && /tap Pack again/.test(html));
report();

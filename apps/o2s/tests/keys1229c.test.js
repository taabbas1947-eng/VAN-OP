/* BUILD 2026-12-29c (D-503, R-102): X10, X13, X14 of the Pending List. Run: node apps/o2s/tests/keys1229c.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, report, grab, html } = H, eq = (t, a, b) => H.eq(t, JSON.stringify(a), JSON.stringify(b));
const NAME = 'Number boxes and the phone keyboard (2026-12-29c)';
if (!/function numMark\(/.test(html)) { ok('number boxes are marked', false); report(NAME); process.exit(1); }
const set = [], els = [{ setAttribute: (k, v) => set.push(k + '=' + v) }];
let asked = '';
const c = { Math, document: { activeElement: null } }; vm.createContext(c); ['numMark', 'numWheel', 'kbOpen'].forEach(n => vm.runInContext(grab(n), c));
c.numMark({ querySelectorAll: q => { asked = q; return els; } });
eq('a number box asks for the number keypad', set, ['inputmode=decimal']);
ok('a box that already says which keypad is left alone', /:not\(\[inputmode\]\)/.test(asked));
ok('boxes drawn later are marked too', /numMark\(document\.body\); \}\)\.observe/.test(html));
let left = 0, gone = 0; const box = { type: 'number', blur: () => gone++ }; c.document.activeElement = box; const ev = x => ({ target: x, preventDefault: () => left++ }); c.numWheel(ev(box));
eq('the wheel over the box being typed in changes nothing and leaves it open (nothing half typed is saved)', [left, gone], [1, 0]);
c.document.activeElement = null; c.numWheel(ev(box)); const t = { type: 'text' }; c.document.activeElement = t; c.numWheel(ev(t));
eq('another box, or a box not being typed in, is left alone', left, 1);
eq('keyboard open, closed, page zoomed', [c.kbOpen(360, 667, 1), c.kbOpen(640, 667, 1), c.kbOpen(300, 667, 2)], [true, false, false]);
ok('with the keyboard open a box fits above it', /\.kbd \.modal-bg\.open \.modal\{max-height:calc\(var\(--vvh\) - 6px\)!important\}/.test(html));
const cs = grab('cancelShip');
ok('the typed box is kept clear of the Save bar, and a red button keeps its own line', /scroll-padding:56px 0 70px/.test(html) && /\.mf:not\(:has\(\.dgr\)\)\{flex-wrap:nowrap\}/.test(html));
ok('3 buttons above the keyboard are lettered smaller', /\.mf:has\(button:nth-of-type\(3\)\) button\{font-size:13px/.test(html));
ok('a red button box keeps the typed field clear of its 2 rows', /\.modal:has\(\.mf \.dgr\)\{scroll-padding-bottom:130px\}/.test(html));
ok('X13: a delivered truck is refused before the reason is asked', cs.indexOf('already delivered') > -1 && cs.indexOf('already delivered') < cs.indexOf('renderCancelTruck()'));
ok('the Guide says it', html.indexOf('opens the number keypad') > -1);
process.exitCode = report(NAME) ? 1 : 0;

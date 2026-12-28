/* BUILD 2026-12-28g (D-501, R-103; X5, X6). Tahir, 28 Dec 2026, option 2: Refuse, Remove and Cancel the request are red-outlined and below a
   line; the button that shuts a box is Close on a box that is read or decided and Cancel on a box with something to type.
   Run: node apps/o2s/tests/btn1228g.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, report, grab, html } = H, eq = (t, a, b) => H.eq(t, JSON.stringify(a), JSON.stringify(b));
const NAME = 'Red buttons, Close and Cancel (2026-12-28g)';
if (!/function btnMark\(/.test(html)) { ok('buttons are marked', false); report(NAME); process.exit(1); }
const this_keeps = new Set(['Later keeps']);
function btn(text, onclick, foot) { const k = new Set(); return { textContent: text, k, foot: foot !== false, classList: { add: x => k.add(x), contains: x => k.has(x) },
  getAttribute: n => (n === 'onclick' ? onclick || '' : n === 'data-keeps' && this_keeps.has(text) ? '' : null), closest() { return this.foot ? {} : null; } }; }
function box(buttons, fields) { return { querySelectorAll: () => buttons, querySelector: () => (fields ? {} : null), contains: b => buttons.indexOf(b) >= 0 }; }
let modal;
const c = { String, document: { getElementById: () => modal } }; vm.createContext(c);
vm.runInContext(grab('btnKind') + grab('btnShutName') + grab('btnMark') + (html.match(/var BTN_SHUTS=[^\n]+;/) || [''])[0], c);
function run(buttons, fields) { modal = box(buttons, fields); c.btnMark(modal); return buttons.map(b => b.textContent + (b.k.size ? '[' + [...b.k].join() + ']' : '')); }
eq('which words are red', ['Refuse', 'Refuse…', 'Reject the DC', 'Remove', 'Void entry', 'Delete template', 'Cancel the request', 'Cancel this truck', 'Cancel the case', 'Cancel', 'Close', 'Approve the move', 'Removed stock'].map(t => c.btnKind(t)),
  ['dgr', 'dgr', 'dgr', 'dgr', 'dgr', 'dgr', 'dgr', 'dgr', 'dgr', 'shut', 'shut', 'okb', '']);
eq('a box to read says Close', run([btn('Later', 'closeModal()'), btn('Open', 'x()')], false), ['Close', 'Open']);
eq('a box to fill says Cancel', run([btn('Close', 'closeModal()'), btn('Pack', 'doPack()')], true), ['Cancel', 'Pack']);
eq('a box to approve says Close, red and blue marked', run([btn('Cancel', 'closeModal()'), btn('Cancel the request', 'cancelMove(1)'), btn('Refuse', 'r()'), btn('Approve the move', 'a()')], true),
  ['Close', 'Cancel the request[dgr]', 'Refuse[dgr]', 'Approve the move[okb]']);
eq('a shut that also drops the form is renamed', run([btn('Back', 'cbForm=null;closeModal()'), btn('Later', 'closeModal();render()')], false), ['Close', 'Close']);
eq('a Back to the step before is kept', run([btn('Back', 'mpGo(1)'), btn('Back', 'bpForm.back=false;renderPRSheet()'), btn('Back', 'closeModal();openOrder(1)')], true), ['Back', 'Back', 'Back']);
eq('a button outside the foot of a box keeps its name', run([btn('Later', 'closeModal()', false)], false), ['Later']);
eq('a step opened to type the reason keeps its Cancel', run([btn('Cancel', 'closeModal()'), btn('Refuse', 'r()')], true), ['Cancel', 'Refuse[dgr]']);
eq('29a: a decision box without Approve says Close, not Cancel', run([btn('Close', 'closeModal()'), btn('Refuse', 'r()')], true), ['Close', 'Refuse[dgr]']);
this_keeps.add('Back'); eq('a box that keeps what was typed says Close', run([btn('Back', 'closeModal()'), btn('Save', 's()')], true), ['Close', 'Save']); this_keeps.delete('Back');
eq('reversals are red too', ['Do not approve', 'Discard', 'Reverse…', 'Withdraw…', 'Undo invoiced', '✕ remove', '✕ Close', 'Reversed'].map(t => c.btnKind(t)), ['dgr', 'dgr', 'dgr', 'dgr', 'dgr', 'dgr', '', '']);
ok('the 4 boxes that keep a draft say so', (html.match(/ data-keeps>/g) || []).length >= 4);
const css = (html.match(/<style id="btn-28g">([\s\S]*?)<\/style>/) || [])[1] || '';
ok('red outline, and set below a line in a box', /button\.dgr/.test(css) && /border:1px solid var\(--over\)!important/.test(css) && /\.mf:has\(\.dgr\) \.dgr\{order:9\}/.test(css) && /border-top:1px solid var\(--line\)/.test(css));
ok('drawn screens and boxes are marked', /pcMark\(document\.body\); btnMark\(document\.body\);/.test(html));
ok('the Guide says it', html.indexOf('<h3>Red buttons, Close and Cancel</h3>') >= 0);
process.exitCode = report(NAME) ? 1 : 0;

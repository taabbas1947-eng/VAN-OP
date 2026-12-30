/* BUILD 2026-12-30f (X15, Option 1 of 3, 30 Dec). Sideways tables show a shadow at the cut edge, the card called Run
   is called To make, and the 2 pale greys are darker. Run: node apps/o2s/tests/sideways1230f.test.js */
const H = require('./harness.js'); const { ok, eq, report, html } = H;
const code = html.slice(0, html.indexOf('/*SYSDOC_DATA_START*/'));
const vm = require('vm');
const box = (sw, cw, left, ox) => { const c = new Set(); return { scrollWidth: sw, clientWidth: cw, scrollLeft: left, ox, classList: { contains: k => c.has(k), toggle: (k, on) => on ? c.add(k) : c.delete(k) }, cut: () => c.has('more-r') }; };
const ctx = { getComputedStyle: e => ({ overflowX: e.ox }) }; vm.createContext(ctx);
vm.runInContext([H.grab('sideOne')].join('\n'), ctx);
const run = e => { ctx.sideOne(e); return e.cut(); };
eq('a wide grid at its start is marked', run(box(900, 340, 0, 'auto')), true);
eq('half way it is still marked', run(box(900, 340, 300, 'auto')), true);
const end = box(900, 340, 0, 'auto'); run(end); end.scrollLeft = 560;
eq('at the end the mark goes', run(end), false);
eq('a table that fits has none', run(box(340, 340, 0, 'auto')), false);
eq('a box that cannot scroll has none', run(box(900, 340, 0, 'hidden')), false);
const sel = (/var SIDE_SEL='([^']*)'/.exec(code) || ['', ''])[1];
['.sd-scroll', '.tscroll', '.amxwrap', '.sheet-wrap', 'div[style*="overflow"]', '.modal .mb table', '.wrap .card table'].forEach(s => ok('looked for: ' + s, sel.split(',').includes(s)));
ok('the sheet the card opens has the new name', /<h2>To make · '\+qsEsc\(l\.brand\)/.test(code) && !/<h2>Run · /.test(code));
ok('the Production strip is looked for too', sel.split(',').includes('.pdpulse'));
ok('nothing of it on paper', /@media screen\{\.more-r\{/.test(code));
ok('the top menu keeps its own sign', !/qs-nav/.test(sel));
ok('the mark is drawn on the box itself', /\.more-r\{border-right:3px solid/.test(code));
ok('it is looked for again when a screen is redrawn or swiped', /new MutationObserver\(sideSoon\)/.test(code) && /addEventListener\('scroll',function\(ev\)/.test(code));
ok('no card is titled Run', !/title:'Run'/.test(code) && !/\?'Run':/.test(code));
eq('the filter chip and its filter use the same word', (code.match(/\?'To make':L\.title/g) || []).length, 2);
ok('the Morning view still says Open production', /return t==='To make'\?'Open production':t;/.test(code));
ok('the due date is not pale grey', !/color:#8a8279/i.test(code));
ok('the not-yet count is readable', /\.qs-tile\.st-na \.n,\.dept-num\.st-na \.big\{color:var\(--ink-3\)\}/.test(code));
report('A sideways table shows there is more (30f)');

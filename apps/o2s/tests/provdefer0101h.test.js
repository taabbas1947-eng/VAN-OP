/* 2027-01-01h (D-537, W12): the job for a failed provisional lot could be deferred up to 30 days, with bags on trucks or with
   the customer. Run: node provdefer0101h.test.js */
const vm = require('vm');
const H = require('./harness.js');
const { ok, eq, report, grab, html } = H;
const s = { TODAY: new Date('2027-01-01T06:00:00Z'), state: { acDefer: { A: { until: '2027-01-20' }, B: { until: '2027-01-20' } } }, acKey: it => it.k };
vm.createContext(s); vm.runInContext(['nlNoDefer', 'acDeferActive'].map(grab).join('\n'), s);
ok('a marked job cannot be deferred', s.nlNoDefer({ nd: true }));
eq('one deferred before comes back', s.acDeferActive({ nd: true, k: 'A' }), null);
ok('any other job keeps its deferral', !!s.acDeferActive({ k: 'B' }) && !s.nlNoDefer({ k: 'B' }));
ok('both jobs are marked', /label:'Provisional lot UNFIT', nd:true\}\);/.test(html) && /label:'Provisional lot referred', nd:true\}/.test(html));
ok('the release step is not marked', !/label:'Release provisionally', nd:true/.test(html));
ok('no Defer button on them, on the card and on the sheet', (html.match(/\(it\.nd\?'':acDeferActive\(it\)\?/g) || []).length === 2);
ok('asked anyway, it says why', /it\.nd\?'It cannot be deferred: a failed lot may be on trucks or with the customer\.'/.test(html));
{ const j = { TODAY: new Date('2027-01-01T06:00:00Z'), evToday: () => '2027-01-01', acKey: it => it.k, state: { jobReasons: { A: { reason: 'other', until: '2027-01-20' } } } };
  vm.createContext(j); vm.runInContext(['jrToday', 'jrOf', 'jrAsks'].map(grab).join('\n') + '\nvar JR_SKIP={},JR_DAYS=7; function jrIdle(){ return 30; }', j);
  eq('a reason given before no longer counts', j.jrOf({ nd: true, k: 'A' }), null);
  ok('and it is not asked why it waits', !j.jrAsks({ nd: true, k: 'Z', label: 'Provisional lot UNFIT', role: 'Plant Manager' }));
  ok('any other old job is still asked', !!j.jrAsks({ k: 'Z', label: 'Pack', role: 'Plant Manager' })); }
process.exitCode = report('A failed provisional lot cannot be put off (0101h)');

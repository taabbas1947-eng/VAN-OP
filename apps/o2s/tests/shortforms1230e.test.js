/* BUILD 2026-12-30e (X15, Option 1 of 3, 30 Dec). A job card title that says COA or DC also says it in words beside it.
   Run: node apps/o2s/tests/shortforms1230e.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, eq, report, html } = H;
const i = html.indexOf('var TD_LABEL={'), j = html.indexOf('\n};', i);
const T = vm.runInNewContext('(' + html.slice(i + 13, j + 2) + ')');
const titles = Object.keys(T).map(k => T[k].title);
const bare = (word, full) => titles.filter(t => new RegExp('\\b' + word + '\\b').test(t) && !t.includes(word + ' (' + full + ')'));
eq('every title with COA says lab report', bare('COA', 'lab report').join(' | '), '');
eq('every title with DC says delivery challan', bare('DC', 'delivery challan').join(' | '), '');
eq('no title uses RM, PR or Bilty without words', titles.filter(t => /\b(RM|PR)\b|bilty/i.test(t)).join(' | '), '');
eq('12 titles carry the words', titles.filter(t => /\((lab report|delivery challan)\)/.test(t)).length, 12);
eq('the 2 drawn ones read as drawn', [T.Approve.title, T['DC rejected'].title].join(' | '), 'COA (lab report) to approve | A DC (delivery challan) was rejected');
eq('buttons stay short', Object.keys(T).filter(k => /\((lab report|delivery challan)\)/.test(T[k].verb)).join(), '');
ok('the Guide names the card as it reads on screen', !/<b>(Send a corrected COA|A date on a COA is wrong)<\/b>(?![\s\S]{0,0}x)/.test(html.slice(html.indexOf('function guideMyJob'), html.indexOf('/*SYSDOC_DATA_START*/'))));
report('Job cards say what COA and DC mean (30e)');

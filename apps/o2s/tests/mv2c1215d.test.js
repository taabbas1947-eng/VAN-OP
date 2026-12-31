/* BUILD 2026-12-15d. Morning view in 2 columns on a laptop (D-414). Tahir, 15 Dec 2026, design page
   "O2S Morning view in 2 columns, design for ruling": option 2, How things stand on the left, Do today on the right,
   for all 8 pages at once. Phones and print keep 1 column in today's order. Run: node mv2c1215d.test.js */
const H = require('./harness.js'); const vm = require('vm');
const { ok, eq, report, grab, html } = H;
const sb = (src, extra) => { const c = Object.assign({ console, JSON, Math, String, Object, Array }, extra || {}); vm.createContext(c); vm.runInContext(src, c); return c; };

/* ===== mvCols: 2 columns, each part with its place in the 1-column order ===== */
{ const c = sb(grab('mvCols'));
  const h = c.mvCols([[1, 'A'], [3, ''], [6, 'F']], [[2, 'D'], [5, 'W']], true);
  eq('the left and right columns, in order, empty parts left out', h,
    '<div class="mv-2c"><div class="mv-c1"><div class="mv-cp" style="order:1">A</div><div class="mv-cp" style="order:6">F</div></div><div class="mv-c2"><div class="mv-cp" style="order:2">D</div><div class="mv-cp" style="order:5">W</div></div></div>');
  eq('narrower than 1,180 px: 1 column built in today\'s order, so keyboard and screen readers meet the parts in the order drawn', c.mvCols([[1, 'A'], [3, ''], [6, 'F']], [[2, 'D'], [5, 'W']], false),
    '<div class="mv-2c mv-1c"><div class="mv-cp" style="order:1">A</div><div class="mv-cp" style="order:2">D</div><div class="mv-cp" style="order:5">W</div><div class="mv-cp" style="order:6">F</div></div>');
  ok('no screen to ask (no window): 1 column', /mv-1c/.test(c.mvCols([[1, 'A']], [[2, 'D']])));
  ok('the class is new (mv-o was already used by the order panel)', !/class="mv-cp"/.test(require('fs').readFileSync(require('path').join(__dirname, '..', 'o2s.html'), 'utf8').replace(/function mvCols[\s\S]*?\n\}/, '').replace(/mv-cp\\"/g, ''))); }

/* ===== the 7 pages built by mvPage: How things stand, the extra part, the folds on the left; Do today and Watching on the right ===== */
{ const stubs = 'function mvHero(){ return "H"; } function mvSec(t,b){ return "<"+t+">"; } function mvActs(){ return "acts"; } function mvWatching(){ return "w"; } function mvMore(a){ return "["+a+"]"; } function mvRes(){ return "r"; } function mvPl(n,w){ return n+" "+w; }';
  const c = sb(stubs + grab('mvPage') + grab('mvCols'), { window: { matchMedia: () => ({ matches: true }) } });
  const h = c.mvPage({}, { know: ['k'], acts: [], after: { t: 'Left to ship, by customer', h: 'x' }, team: 'tm', resolve: ['r'], details: 'd', M: {} });
  const L = h.split('<div class="mv-c2">')[0], R = h.split('<div class="mv-c2">')[1] || '';
  ok('left: How things stand (1), the extra part (3), Your team (4), the folds (6)', /order:1">&lt;|order:1"><How things stand>/.test(L) && /order:3"><Left to ship, by customer>/.test(L) && /order:4"><Your team>/.test(L) && /order:6"><section class="mv-folds">/.test(L));
  ok('right: Do today (2), Watching (5)', /order:2"><Do today>/.test(R) && /order:5"><Watching>/.test(R) && !/How things stand/.test(R));
  ok('the headline stays above both columns', h.indexOf('H<div class="mv-2c">') === 0);
  const h2 = c.mvPage({}, { know: ['k'], acts: [], M: {} });
  ok('a page with no extra part, team or folds draws only its 4 parts', (h2.match(/class="mv-cp"/g) || []).length === 3 && !/order:3|order:4|order:6/.test(h2)); }

/* ===== the COO page ===== */
{ const t = grab('mvPageTahir');
  ok('COO page: the month bar (1), Sales rhythm and Late money (2) and the folds (5) on the left', /\+mvCols\(\[\[1,mvMonthBar\(M\)\],\[2,'<section class="mv-sec">'\+mvRhythm\(M\)\+mvLateByClient\(M\)\+'<\/section>'\],\[5,'<section class="mv-folds">'/.test(t));
  ok('...Calls to make today (3) and Watching (4) on the right', /\]\],\[\[3,mvSec\('Calls to make today',/.test(t) && /\],\[4,mvSec\('Watching',mvWatching\(M\)\+mvCooCloseRows\(M\)\)\]\]\); \}$/.test(t));
  ok('...nothing on it is lost: December by client, Resolve, Client POs, Details, What this page cannot show', /by client'/.test(t) && /mvMore\('Resolve'/.test(t) && /mvMore\('Client POs'/.test(t) && /mvMore\('Details'/.test(t) && /mvKnownGaps\(M,'tahir'\)/.test(t)); }

/* ===== the layout rules ===== */
ok('below 1,180 px: 1 column, the parts in their 1-column order', html.includes('.mv-2c{display:flex;flex-direction:column}.mv-2c>.mv-c1,.mv-2c>.mv-c2{display:contents}.mv-2c.mv-1c{display:flex;flex-direction:column}'));
ok('from 1,180 px: 2 columns, 58 and 42, the page as wide as O2S, the headline full width', /@media \(min-width:1180px\)\{\.mv-wrap\{max-width:none\}\.mv-hero p\{max-width:none\}\.mv-2c\{display:grid;grid-template-columns:minmax\(0,58fr\) minmax\(0,42fr\)/.test(html));
ok('print: 1 column, 760 px, full-width parts, in the 1-column order, whatever the paper width', html.includes('@media print{.mv-wrap{max-width:760px}.mv-hero p{max-width:62ch}.mv-2c{display:flex;flex-direction:column;align-items:stretch}.mv-2c>.mv-c1,.mv-2c>.mv-c2{display:contents}.mv-2c>.mv-c2.mv-stick{position:static}}'));
ok('2026-12-16b (D-416) replaces the 2 columns: the page is drawn in its own layout and the right column is no longer followed', /el\.innerHTML='<div class="mv"><div class="mv-wrap mvb-wrap">'\+html\+'<\/div><\/div>';/.test(grab('screenMorning')) && !/mvStickWatch\(\)/.test(grab('screenMorning')));

/* ===== the right column follows the page ===== */
const col = (vh, colH, hdH, top) => { const cls = {}; const c = { offsetHeight: colH, style: { top: top || '' }, classList: { add(k) { cls[k] = 1; }, remove(k) { delete cls[k]; }, contains: k => !!cls[k] } }; return { c, cls, hd: { offsetHeight: hdH } }; };
const env = (vh, X, y) => sb(grab('mvStickTop') + 'var _mvLastY=' + (y || 0) + ';' + grab('mvStickFit') + grab('mvStickScroll'), { Math, isNaN, parseFloat, window: { innerHeight: vh, scrollY: y || 0 }, getComputedStyle: () => ({ position: 'sticky' }),
  document: { querySelector: q => (q === '.mv-2c>.mv-c2' || (q === '.mv-2c>.mv-c2.mv-stick' && X.cls['mv-stick'])) ? X.c : (q === '.qs-top' ? X.hd : null) } });
{ const X = col(768, 500, 54); const e = env(768, X); e.mvStickFit();
  ok('the column fits: it stays below the header (54 + 12)', X.cls['mv-stick'] && X.c.style.top === '66px');
  e.window.scrollY = 900; e.mvStickScroll(); eq('...and scrolling does not move it', X.c.style.top, '66px'); }
{ const X = col(768, 1100, 54); const e = env(768, X); e.mvStickFit();
  eq('a taller column starts with its top below the header', X.c.style.top, '66px');
  e.window.scrollY = 200; e.mvStickScroll(); eq('...scrolling down 200 px moves it up 200 px with the page', X.c.style.top, '-134px');
  e.window.scrollY = 900; e.mvStickScroll(); eq('...until its end shows (768 - 1,100 - 12 = -344), then it stays', X.c.style.top, '-344px');
  e.window.scrollY = 800; e.mvStickScroll(); eq('...scrolling back up 100 px brings it down 100 px', X.c.style.top, '-244px');
  X.c.offsetHeight = 1400; e.mvStickFit(); eq('opening a fold in it changes nothing on the screen but the fold (the column keeps its place)', X.c.style.top, '-244px');
  X.c.offsetHeight = 600; e.mvStickFit(); eq('closing folds so it fits again: back below the header', X.c.style.top, '66px'); }
ok('near the end of the page, where the browser itself pushes a grown column up, the page scrolls back by the same amount so the opened fold heading stays where it was clicked',
  /document\.addEventListener\('click',function\(e\)\{ var m=e&&e\.target&&e\.target\.closest&&e\.target\.closest\('\.mv-2c>\.mv-c2 summary'\);/.test(grab('mvStickWatch')) && /if\(_mvKeep&&d\.contains\(_mvKeep\.el\)\)\{ var dd=_mvKeep\.el\.getBoundingClientRect\(\)\.top-_mvKeep\.top; _mvKeep=null; if\(Math\.abs\(dd\)>2&&window\.scrollBy\) window\.scrollBy\(0,dd\); \}/.test(grab('mvStickWatch')));
ok('narrower screens have no right column, so nothing sticks', /mv-1c/.test(grab('mvCols')) && /if\(!c\) return;/.test(grab('mvStickFit')));
ok('it follows scrolling; a window that crosses 1,180 px draws the page again in the other layout; a fold or the fonts check it again',
  /window\.addEventListener\('scroll',mvStickScroll,\{passive:true\}\)/.test(grab('mvStickWatch')) && /w!==_mvWideNow&&document\.querySelector\('#view \.mv-2c'\)\)\{ _mvWideNow=w; screenMorning\(\); return; \}/.test(grab('mvStickWatch')) && /document\.addEventListener\('toggle'/.test(grab('mvStickWatch')) && /document\.fonts\.ready\.then/.test(grab('mvStickWatch')));

/* ===== the build, the change log and the Guide ===== */
ok('the build is 2026-12-15d or later, with its change log entry', /var BUILD_ID='(?:2026-12-(15[d-z]|1[6-9][a-z]|[23]\d[a-z])|20(?:2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])';/.test(html) && /ver:'2026-12-15d', date:'2026-12-15', title:"Morning view in 2 columns on a laptop"/.test(html));
ok('the Guide says it (2026-12-16b: the Power BI pages replace the 2 columns)', /Each page opens with 4 figure tiles, red when something needs attention, then 1 main table and 1 or 2 side panels, in about 1 screen \(16 Dec 2026\)\. On a phone the tiles go 2 across and each table row becomes a card\./.test(html));

process.exitCode = report('Morning view in 2 columns (2026-12-15d, D-414)') ? 1 : 0;

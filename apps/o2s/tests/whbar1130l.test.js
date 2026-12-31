/* BUILD 2026-11-30l. Warehouse top bar shortcuts (phase E, D-392) and no review after the 2 hours (D-393).
   Tahir ruled 30 Nov 2026 (design page "O2S warehouse top bar, phase E4"): the warehouse gets Trucks (Shipments) and Reports
   right after Today; nothing else moves; no other role changes. A review after the 2 hours is refused. Run: node whbar1130l.test.js */
const H = require('./harness.js'); const vm = require('vm'); const { ok, eq, report, grab, grabTopVar, html } = H;
const box = (role, screen, views) => { const c = { console }; vm.createContext(c);
  vm.runInContext("var QS_ROLE_SHORTCUTS={'Warehouse':[['ship','Trucks'],['reports','Reports']]};\n" + ['qsEsc', 'qsRoleShortcuts'].map(grab).join('\n'), c);
  c.state = { role, screen }; c.canView = (r, id) => (views || ['ship', 'reports']).includes(id); return c; };
let c = box('Warehouse', 'today');
eq('warehouse: Trucks then Reports', c.qsRoleShortcuts().replace(/<[^>]+>/g, '|').replace(/\|+/g, '|'), '|Trucks|Reports|');
ok('Trucks opens the Shipments screen, Reports the Reports screen', /setScreen\('ship'\)">Trucks/.test(c.qsRoleShortcuts()) && /setScreen\('reports'\)">Reports/.test(c.qsRoleShortcuts()));
c = box('Warehouse', 'ship'); ok('on the Shipments screen, Trucks is the word marked on', /class="on" onclick="setScreen\('ship'\)"/.test(c.qsRoleShortcuts()));
c = box('Warehouse', 'today', ['ship']); eq('a screen the role cannot open is left out', c.qsRoleShortcuts().replace(/<[^>]+>/g, '|').replace(/\|+/g, '|'), '|Trucks|');
['Supply Chain', 'Production Manager', 'QCM', 'COO', 'Plant Manager', 'Lab Rep'].forEach(r => { eq(r + ': no shortcuts', box(r, 'today').qsRoleShortcuts(), ''); });
ok('the shortcuts sit right after Today, nothing else moves', /if\(id==='today'\) html\+=qsRoleShortcuts\(\);/.test(grab('renderTopNav')));
ok('only the warehouse is listed', /var QS_ROLE_SHORTCUTS=\{'Warehouse':\[\['ship','Trucks'\],\['reports','Reports'\]\]\};/.test(html));
/* late review refused */
const rt = grab('reviewTruck');
ok('a review after the 2 hours is refused, before anything is written', /truckReviewLapsed\(rows\[0\]\)\)\{ toast\([^;]*'Time is up: the truck is now with the Plant Manager\.'\);/.test(rt) && rt.indexOf('truckReviewLapsed') < rt.indexOf('s.scReview={'));
{ const run = (lapsed) => { const c = { console, toasts: [], logs: [] }; vm.createContext(c); vm.runInContext(grab('reviewTruck'), c);
    const row = { dc: '9', stage: 'loading', gatePass: 'GP-1', qa: { pass: true } }; c.__rows = [row];
    Object.assign(c, { maySign: () => true, shipRowsOf: () => c.__rows, truckReadyForReview: () => true, truckSentBack: () => false, truckMadeByMe: () => false, truckReviewLapsed: () => lapsed,
      _uRole: () => ({ by: 'Saad Jamal', user: 'saad', role: 'Supply Chain' }), state: { role: 'Supply Chain' }, toast: m => c.toasts.push(m), logAction: m => c.logs.push(m), save() { c.saved = 1; }, render() {}, closeModal() {} });
    c.reviewTruck('D1'); return { row, c }; };
  let r = run(true); ok('time up: refused with the message, nothing written or saved', !r.row.scReview && !r.c.saved && r.c.toasts[0] === 'Time is up: the truck is now with the Plant Manager.');
  r = run(false); ok('in time: the review is recorded as before', !!r.row.scReview && r.c.saved === 1); }
ok('a sent-back truck gets the sent-back message, not time up (the time check comes after it)', rt.indexOf('truckSentBack(rows[0])') < rt.indexOf('truckReviewLapsed(rows[0])'));
/* Guide, build, docs */
ok('the Guide explains the shortcuts and the refused late review', /<h2>Warehouse shortcuts<\/h2>/.test(grab('guideHow')) && /A review after the time is up is refused/.test(grab('guideHow')));
ok('BUILD_ID 2026-11-30l or later', /var BUILD_ID='(?:2026-(11-30[l-z]|12-\d\d[a-z])|20(?:2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])';/.test(html));
ok('changelog has 2026-11-30l', /ver:'2026-11-30l'/.test(html));
ok('system documentation carries D-392 and D-393', /"id":"D-392"/.test(html) && /"id":"D-393"/.test(html));
report('whbar1130l');

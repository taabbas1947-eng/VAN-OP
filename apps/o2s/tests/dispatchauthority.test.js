/* WHO SIGNS A TRUCK OUT — 24 September 2026 (25e). Replaces the 23i file
   ("Saad is the dispatch authority"), whose ruling Tahir changed:
   loading and the gate pass are the warehouse (Shoaib, Zain assisting); Saad
   reviews; Fahim (Plant Manager) gives the final DC approval and releases the
   truck. If Saad has not reviewed within 2 hours, Fahim may approve without it
   and the DC says so. Delivery: whoever dispatched the truck confirms; after 1
   day Saad; after 1 more the Plant Manager.
   The bug it closes: 23i moved approveDC/approveRelease to Supply Chain, but
   Today kept sending 'Approve DC' and 'Release' to the Plant Manager, who was
   refused when he tapped. DC 120 and 121 sat from 23 Sep.
   Run: node dispatchauthority.test.js */
const H = require('./harness.js'); const vm = require('vm'); const { ok, eq, report, grab, html } = H;
/* 29a (D-358, D-359): the gates ask maySign; the default lists live in SIGNOFF_RULES (the COO listed where it signs). Same roles pinned as before; the Today jobs take their roles from the lists (soRole, soAlso). */
const RULE = a => (new RegExp("'" + a.replace('.', '\\.') + "':\\s*\\{[^}]*\\}").exec(html) || [''])[0];
ok('approveRelease: Plant Manager (and COO)', /^\s*function approveRelease\([^)]*\)\s*\{\s*if\(!maySign\('truck\.release'\)\)/.test(grab('approveRelease')) && /how:'list', roles:\['Plant Manager','COO'\]/.test(RULE('truck.release')));
ok('approveDC: Plant Manager (and COO)', /if\(!maySign\('dc\.approve'\)\)/.test(grab('approveDC')) && /how:'list', roles:\['Plant Manager','COO'\]/.test(RULE('dc.approve')));
ok('rejectDC: Saad or the Plant Manager', /if\(!maySign\('dc\.reject'\)\)/.test(grab('rejectDC')) && /how:'list', roles:\['Supply Chain','Plant Manager','COO'\]/.test(RULE('dc.reject')));
ok('reviewTruck: Supply Chain (Saad) or Warehouse (Shoaib), 13 Oct', /if\(!maySign\('truck\.review'\)\)/.test(grab('reviewTruck')) && /how:'list', roles:function\(\)\{ return TRUCK_REVIEW_ROLES\.concat\(\['COO'\]\); \}/.test(RULE('truck.review')) && /var TRUCK_REVIEW_ROLES=\['Supply Chain','Warehouse'\]/.test(html));
ok('release waits for the review, unless 2 hours have passed', /!_r0\[0\]\.scReview&&!truckReviewLapsed\(_r0\[0\]\)/.test(grab('approveRelease')));
ok('an approval without the review is recorded on the DC', /s\.noScReview=true/.test(grab('approveRelease')) && /approved without Supply Chain review/.test(grab('printDC')) && /reviewed by /.test(grab('printDC')));
ok('the loader or gate-pass issuer cannot review his own truck', /You planned, loaded, passed out or fixed this truck/.test(grab('reviewTruck')) && /truckMadeByMe\(rows\)/.test(grab('reviewTruck')));
ok('loading and gate pass record who did them', /s\.loadedByUser=/.test(grab('startLoading')) && /s\.gatePassAt=_at; s\.gatePassBy=/.test(grab('issueGatePass')));
const ai = grab('actionItems');
ok("Today: Load and Gate Pass go to the Warehouse", /role:'Warehouse',disp:g,what:'Start loading/.test(ai) && /role:'Warehouse',disp:g,what:'Issue Gate Pass/.test(ai));
ok("Today: Saad gets 'Review truck' (07g: not for a truck he loaded or passed out)", /role:soRole\('truck\.review'\),alsoRoles:soAlso\('truck\.review'\),disp:g,notWho:[\s\S]{0,220}?what:'Review truck/.test(ai) && /var TRUCK_REVIEW_ROLES=\['Supply Chain','Warehouse'\]/.test(html));
ok("Today: the Plant Manager gets the release, which is the one he can do", /role:soRole\('truck\.release'\),alsoRoles:soAlso\('truck\.release'\),disp:g,what:'Approve DC and release truck/.test(ai));
ok("Today: no separate Approve DC job for a truck in the loading flow", /g\.dcStatus==='pending' && st!=='loading' && st!=='truck_planned'/.test(ai));
ok('SIGNOFF_ROLES names the new holders', /'shipment\.release':\['Plant Manager'\],'dc\.approve':\['Plant Manager'\],'shipment\.review':\['Supply Chain','Warehouse'\]/.test(html));
/* the 2-hour clock and the delivery ladder, run */
const sb = { console, TRUCK_REVIEW_HOURS: 2, usersList: [{ username: 'shoaib', name: 'Muhammad Shoaib', role: 'Warehouse' }], evToday: () => '2026-09-26', state: {} };
vm.createContext(sb); vm.runInContext(['truckReviewSince', 'truckReviewLapsed', 'truckDispatcher', '_calDays', 'deliveryJobs'].map(grab).join('\n'), sb);
const now = Date.now();
ok('1 hour after the gate pass: not lapsed', !sb.truckReviewLapsed({ gatePassAt: new Date(now - 3600e3).toISOString() }));
ok('3 hours after: lapsed', sb.truckReviewLapsed({ gatePassAt: new Date(now - 3 * 3600e3).toISOString() }));
ok('the clock starts at the later of gate pass and inspection', !sb.truckReviewLapsed({ gatePassAt: new Date(now - 5 * 3600e3).toISOString(), qa: { recordedAt: new Date(now - 1800e3).toISOString() } }));
const g = d => ({ dispId: 'D1', dc: '118', po: 'P', approvedDate: d, rows: [{ gatePassByUser: 'zain', gatePassBy: 'Zain Ghaffar', gatePassByRole: 'Supply Chain Officer' }] });
eq('day of release: only the dispatcher', sb.deliveryJobs(g('2026-09-26')).map(x => x.role + ':' + (x.who || '')).join(','), 'Supply Chain Officer:zain');
eq('day 1: Saad too (25m, as ruled)', sb.deliveryJobs(g('2026-09-25')).map(x => x.role).join(','), 'Supply Chain Officer,Supply Chain');
eq('day 2: the Plant Manager too', sb.deliveryJobs(g('2026-09-24')).map(x => x.role).join(','), 'Supply Chain Officer,Supply Chain,Plant Manager');
eq('an old truck with no gate-pass record falls back to who planned it', sb.truckDispatcher({ by: 'Muhammad Shoaib' }).user, 'shoaib');
/* 25f: the Plant Manager is the approver only */
{ const m = { console, state: {} }; vm.createContext(m); vm.runInContext(grab('seedPmApproverOnlyV1'), m);
  const st = { masters: { roleRights: { 'plant-manager': { 'shipment.plan': true, 'shipment.load': true, 'gatepass.issue': true, 'delivery.confirm': true } } }, actionLog: [] };
  m.seedPmApproverOnlyV1(st); const pm = st.masters.roleRights['plant-manager'];
  eq('25f: plan, load and gate pass taken off the Plant Manager', [pm['shipment.plan'], pm['shipment.load'], pm['gatepass.issue']].join(','), 'false,false,false');
  eq('...delivery confirmation kept (a delivery waiting 2 days reaches him)', pm['delivery.confirm'], true);
  ok('...recorded as set, and logged', st.masters.roleRightsSet['plant-manager']['shipment.load'] === true && /taken off/.test(st.actionLog[0].what));
  pm['shipment.load'] = true; m.seedPmApproverOnlyV1(st); ok('...runs once: a later tick by the COO stands', pm['shipment.load'] === true);
  ok('...and it runs on load', /seedLoadRightV1\(s\); seedPmApproverOnlyV1\(s\);/.test(html));
  ok('the catalogue no longer gives the Plant Manager these by default', !/shipment\.(plan|load)'[^\n]*\n[^\n]*roles:\['Plant Manager'\]/.test(html)); }
process.exitCode = report('Who signs a truck out (25e)') ? 1 : 0;

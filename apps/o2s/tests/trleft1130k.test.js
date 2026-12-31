/* BUILD 2026-11-30k. Time left on the Review truck card (phase E item 3, D-391). Tahir ruled 30 Nov 2026 (design page
   "O2S time left on the Review truck card, phase E3"): time left and the clock time, amber at 30 minutes or less, the truck
   card only; it counts down with the header clock and the card leaves when the time is up. Run: node trleft1130k.test.js */
const H = require('./harness.js'); const vm = require('vm'); const { ok, eq, report, grab, html } = H;
const c = { console, Date, Math, String }; vm.createContext(c);
vm.runInContext('var TRUCK_REVIEW_HOURS=2; var TRUCK_REVIEW_SOON_MIN=30;\n' + ['pktClock', 'truckReviewSince', 'truckReviewDue', 'trLeftTxt', 'trSoon', 'trLeftHTML'].map(grab).join('\n'), c);
const gp = '2026-11-30T09:15:00.000Z', due = c.truckReviewDue({ gatePassAt: gp });
eq('due is 2 hours after the gate pass', due, '2026-11-30T11:15:00.000Z');
eq('...or after a later QA pass', c.truckReviewDue({ gatePassAt: gp, qa: { recordedAt: '2026-11-30T09:45:00.000Z' } }), '2026-11-30T11:45:00.000Z');
eq('...or after a later fix of a send-back', c.truckReviewDue({ gatePassAt: gp, sentBack: { fixedAt: '2026-11-30T10:00:00.000Z' } }), '2026-11-30T12:00:00.000Z');
eq('no gate pass time: nothing', c.truckReviewDue({}), '');
const at = m => Date.parse(due) - m * 60000;
const clock = (() => { const d = new Date(due), h = d.getHours(); return ((h % 12) || 12) + ':' + ('0' + d.getMinutes()).slice(-2) + ' ' + (h < 12 ? 'AM' : 'PM'); })();
eq('85 min left', c.trLeftTxt(due, at(85)), '1 h 25 min left · to the Plant Manager at ' + clock);
eq('exactly 2 h left', c.trLeftTxt(due, at(120)), '2 h left · to the Plant Manager at ' + clock);
eq('12 min left', c.trLeftTxt(due, at(12)), '12 min left · to the Plant Manager at ' + clock);
eq('a part minute rounds up, never shows 0 min', c.trLeftTxt(due, at(0.2)), '1 min left · to the Plant Manager at ' + clock);
eq('time up: no line', c.trLeftTxt(due, at(0)), '');
ok('amber at 30 min, not at 31', c.trSoon(due, at(30)) && !c.trSoon(due, at(31)));
ok('not amber once the time is up', !c.trSoon(due, at(-1)));
ok('the line carries its deadline for the tick', /class="trleft[^"]*" data-due="2026-11-30T11:15:00.000Z"/.test(c.trLeftHTML(due)) || c.trLeftHTML(due) === '');
/* wiring */
const card = grab('tdCardHTML');
ok('only the Review truck card with 1 truck gets the line', /g\.label==='Review truck'&&n===1&&one\.disp/.test(card));
ok('the sheet shows it on the review step only', /f\.step==='review'\?/.test(grab('renderTruckSign')));
ok('it ticks with the header clock', /trTick\(\)/.test(grab('qsTickClock')));
const tick = grab('trTick');
ok('time up: Today is redrawn once, not while a sheet is open, a box is being typed in or an entry is unsaved', /render\(\)/.test(tick) && /modalBg/.test(tick) && /INPUT\|SELECT\|TEXTAREA/.test(tick) && /hasUnsavedEntry/.test(tick));
ok('a held-back redraw is tried again at the next tick', /_hold\(\)/.test(tick));
ok('time up while held back: the line says so, never an old figure', /Time is up \\u00b7 now with the Plant Manager/.test(tick));
ok('nothing is saved', !/save\(\)/.test(tick + grab('trLeftTxt') + grab('truckReviewDue')));
ok('the FOC sample review card is not changed', !/Review sample/.test(card.match(/2026-11-30k[\s\S]{0,400}/)[0]));
ok('the 2-hour rule is unchanged', /var TRUCK_REVIEW_HOURS=2;/.test(html) && /function truckReviewLapsed\(r\)\{ var t=truckReviewSince\(r\); if\(!t\) return false; if\(typeof truckNobodyLeft==='function'&&truckNobodyLeft\(r\)\) return true; return \(Date\.now\(\)-new Date\(t\)\.getTime\(\)\)>=TRUCK_REVIEW_HOURS\*3600000; \}/.test(html));
/* Guide, build, docs */
ok('the Guide explains it', /<h2>Time left on the Review truck card<\/h2>/.test(grab('guideHow')));
ok('BUILD_ID 2026-11-30k or later', /var BUILD_ID='(?:2026-(11-30[k-z]|12-\d\d[a-z])|20(?:2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])';/.test(html));
ok('changelog has 2026-11-30k', /ver:'2026-11-30k'/.test(html));
ok('system documentation carries D-391', /"id":"D-391"/.test(html));
report('trleft1130k');

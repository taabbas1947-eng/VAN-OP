/* BUILD 2026-12-15a. Fix this, and the case customer will not lift (D-402 to D-405). Tahir ruled 14 Dec 2026 (pictures
   "O2S corrections" and "Customer will not lift") and 15 Dec 2026 (panel: a run partly moved to another PO is released by part
   release; 2 working days; the keep date moves the case to release that morning; Fix this on all 5 records now).
   The whole app runs here on the live records of PO 22867 Max Zinc as they stood on 11 Dec (fix1211-fixture.json, the same records
   D-401 fixed by hand), with the roles and ticks of the 29 Nov live copy, and the case is walked through end to end, role by role.
   The part release must land on exactly the figures D-401 reached by hand. Run: node nl1215a.test.js */
const H = require('./harness.js'); const fs = require('fs'); const vm = require('vm'); const path = require('path');
const { ok, eq, report, grab, grabTopVar, html } = H;
const BLOCKS = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const SNAP = (() => { const j = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'data', 'snap-2026-11-29.json'), 'utf8')); return j.data || j; })();
const FX = JSON.parse(fs.readFileSync(__dirname + '/fix1211-fixture.json', 'utf8'));
const USERS = [{ username: 'saad', name: 'Saad Jamal', role: 'Supply Chain' }, { username: 'shoaib', name: 'Muhammad Shoaib', role: 'Warehouse' },
  { username: 'zain', name: 'Zain', role: 'Supply Chain Officer' }, { username: 'ali', name: 'Muhammad Ali', role: 'KAM' },
  { username: 'asif', name: 'Muhammad Asif', role: 'QA Inspector' }, { username: 'majid', name: 'Abdul Majid', role: 'Production Manager' },
  { username: 'fahim', name: 'Fahim Asghar', role: 'Plant Manager' }, { username: 'aliraza', name: 'Ali Raza', role: 'Production' },
  { username: 'tahir', name: 'Tahir Abbas', role: 'COO' }, { username: 'yawar', name: 'Yawar', role: 'CFO' }, { username: 'awais', name: 'Awais Ali', role: 'Lab Rep' }];
function app(today) {
  const els = {};
  const el = (id) => { if (id && els[id]) return els[id];
    const o = { id: id || '', innerHTML: '', textContent: '', value: '', style: {}, _cls: {},
      classList: { add(k) { o._cls[k] = 1; }, remove(k) { delete o._cls[k]; }, contains(k) { return !!o._cls[k]; }, toggle() {} },
      addEventListener() {}, appendChild() {}, querySelector() { return el(); }, querySelectorAll() { return []; }, focus() {}, click() {},
      getAttribute() { return null; }, setAttribute() {}, remove() {}, dataset: {}, children: [], parentNode: null, scrollIntoView() {}, insertAdjacentHTML(p, h) { o.innerHTML += h; } };
    if (id) els[id] = o; return o; };
  const doc = { getElementById(id) { return el(id); }, querySelector() { return el(); }, querySelectorAll() { return []; }, createElement() { return el(); },
    body: el('body'), documentElement: el('html'), head: el('head'), addEventListener() {} };
  const c = { console, JSON, Math, Date, String, Number, Array, Object, Boolean, RegExp, Error, isNaN, parseInt, parseFloat, Promise, Intl, URL,
    encodeURIComponent, decodeURIComponent, document: doc, localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
    setTimeout() {}, clearTimeout() {}, setInterval() {}, clearInterval() {}, fetch() { return Promise.resolve({ ok: false, json: () => ({}) }); },
    alert() {}, confirm() { return true; }, prompt() { return ''; }, location: { href: '', search: '', reload() {} }, navigator: { userAgent: 'node' },
    history: { pushState() {} }, requestAnimationFrame() {}, performance: { now() { return 0; } }, Blob: function () {}, btoa: s => s, atob: s => s,
    open() { return { document: { write() {}, close() {} }, focus() {} }; } };
  c.window = c; c.globalThis = c; c.self = c; vm.createContext(c);
  BLOCKS.forEach(b => vm.runInContext(b, c));
  const st = { masters: JSON.parse(JSON.stringify(SNAP.masters)), customers: JSON.parse(JSON.stringify(SNAP.customers || [])), seq: 5000,
    orders: JSON.parse(JSON.stringify(FX.orders)), batches: JSON.parse(JSON.stringify(FX.batches)), packingLog: JSON.parse(JSON.stringify(FX.packingLog)),
    shipments: JSON.parse(JSON.stringify(FX.shipments)), inspections: JSON.parse(JSON.stringify(FX.inspections)), corrections: [], audit: [], actionLog: [], dataFixEnabled: true };
  st.orders[0].kam = 'Muhammad Ali';
  (st.customers || []).forEach(x => { if (x && String(x.name || '').trim() === String(st.orders[0].client).trim()) x.kam = 'Muhammad Ali'; });   /* the customer's Assigned KAM, which the case reads first */
  /* the 24 Nov inspection that cleared the 2,632 Kg run (the fixture holds only DC 5243's inspection) */
  st.inspections.push({ id: 'INS24NOV', po: '22867', lid: 'O58_2931-gxvsL6', brand: 'Max Zinc', kg: 2632, pass: true, date: '2026-11-24', actualDate: '2026-11-24', by: 'Muhammad Asif', batches: [{ lotId: 'PK7074-zv90', batch: 'MAX-Z10507', kg: 2632 }] });
  c.__st = st; c.__users = USERS;
  vm.runInContext('state = __st; toasts = []; toast = function(m){ toasts.push(String(m)); }; save = function(){}; render = function(){}; usersList = __users;'
    + ' TODAY = new Date(' + JSON.stringify(today || '2026-12-15T07:00:00Z') + ');'
    + ' seedNotLiftRightsV1(state); if(!Array.isArray(state.nlCases)) state.nlCases=[]; if(!Array.isArray(state.fixAsks)) state.fixAsks=[];', c);
  as(c, 'saad');
  return c;
}
function as(c, user) { const u = USERS.find(x => x.username === user); vm.runInContext('state.role=' + JSON.stringify(u.role) + '; state.currentUser=' + JSON.stringify(u) + '; toasts=[];', c); }
const run = (c, src) => vm.runInContext(src, c);
const pk = (c, id) => run(c, 'lotById(' + JSON.stringify(id) + ')');
const line = c => run(c, 'state.orders[0].lines[0]');
const bt = c => run(c, 'state.batches[0]');
const items = (c, label) => run(c, 'nlActionItems()').filter(i => !label || i.label === label);
const main = c => run(c, 'nlMain(state.nlCases[0])');
const OID = 'O58_2931-gxvs', LID = 'O58_2931-gxvsL6', A = 'PK5052-rjfr', B = 'PK7074-zv90';
const raise = (c, words, mode, until) => { run(c, 'nlRaiseOpen(' + JSON.stringify(OID) + ',' + JSON.stringify(LID) + ')');
  run(c, 'nlForm.pick={"' + A + '":true,"' + B + '":true}');
  run(c, 'nlForm.words=' + JSON.stringify(words == null ? 'Mr Khalid (Maxim purchase) said on a call on 11 Dec that they will not lift the rest of PO 22867.' : words)
    + (mode ? ';nlForm.mode=' + JSON.stringify(mode) : '') + (until ? ';nlForm.until=' + JSON.stringify(until) : '') + ';nlRaise()'); };

(async () => {
/* ===== 1. the live case, end to end ===== */
{ const c = app();
  eq('before: 660 of the 3,060 Kg run and the whole 2,632 Kg run are cleared and could go on a truck', [run(c, 'lotShipKg(lotById("' + A + '"))'), run(c, 'lotShipKg(lotById("' + B + '"))'), run(c, 'lineCleared(state.orders[0],state.orders[0].lines[0])')].join(), '660,2632,3292');
  /* who may raise (D-403) */
  ['saad', 'shoaib', 'ali', 'tahir'].forEach(u => { as(c, u); ok(u + ' may raise the case', run(c, 'may(NL_CODES.raise)') === true); });
  ['zain', 'awais', 'majid', 'fahim', 'yawar', 'asif'].forEach(u => { as(c, u); ok(u + ' may NOT raise the case', run(c, 'may(NL_CODES.raise)') === false); });
  as(c, 'zain'); run(c, 'nlRaiseOpen("' + OID + '","' + LID + '")'); ok('the Supply Chain Officer is refused at the door', run(c, 'toasts').length === 1 && run(c, 'state.nlCases.length') === 0);
  /* the form */
  as(c, 'saad'); run(c, 'nlRaiseOpen("' + OID + '","' + LID + '")');
  eq('the form offers both lots still at VAN, and ticks nothing for you', [Object.keys(run(c, 'nlForm.pick')).length, (run(c, '$("modal").innerHTML').match(/type="checkbox"/g) || []).length].join(), '0,2');
  run(c, 'nlForm.words="Mr Khalid said on a call they will not lift the rest"; nlRaise()'); ok('nothing ticked is refused', run(c, 'state.nlCases.length') === 0 && /Tick at least 1/.test(run(c, 'toasts').join()));
  run(c, 'nlForm.pick={"' + A + '":true,"' + B + '":true}');
  ok('...and says what each is: brand batch, Kg at VAN, packs, shipped, cleared', /MAXZ10507[\s\S]*660 Kg[\s\S]*165 packs[\s\S]*2,400 Kg shipped[\s\S]*cleared by QA/.test(run(c, '$("modal").innerHTML')) && /MAX-Z10507[\s\S]*2,632/.test(run(c, '$("modal").innerHTML')));
  ok('...and teaches what to write (the customer’s words, who, how)', /What the customer said, who said it, and how/.test(run(c, '$("modal").innerHTML')));
  run(c, 'nlForm.words="no"; nlRaise()'); ok('a note too short is refused', run(c, 'state.nlCases.length') === 0 && /customer’s words/.test(run(c, 'toasts').join()));
  run(c, 'nlForm.words="Mr Khalid said on a call they will not lift"; nlForm.mode="keep"; nlForm.until="2027-01-30"; nlRaise()'); ok('a keep date past 30 days is refused', run(c, 'state.nlCases.length') === 0 && /up to 30 days/.test(run(c, 'toasts').join()));
  run(c, 'nlForm.until="2026-12-15"; nlRaise()'); ok('a keep date of today is refused', run(c, 'state.nlCases.length') === 0);
  raise(c);
  eq('raised: 1 case, release, 2 lots, 3,292 Kg not lifted', [run(c, 'state.nlCases.length'), run(c, 'state.nlCases[0].mode'), run(c, 'state.nlCases[0].lots.length'), run(c, 'nlCaseKg(state.nlCases[0])')].join(), '1,release,2,3292');
  eq('...raised by Saad, with his words', [run(c, 'state.nlCases[0].by.user'), /Mr Khalid/.test(run(c, 'state.nlCases[0].words'))].join(), 'saad,true');
  /* the Not lifted hold */
  eq('the hold: no truck can take either lot, the line has nothing cleared to ship', [run(c, 'lotShipKg(lotById("' + A + '"))'), run(c, 'lotShipKg(lotById("' + B + '"))'), run(c, 'lineCleared(state.orders[0],state.orders[0].lines[0])')].join(), '0,0,0');
  ok('...not offered to a stock move or a DC fix either', run(c, 'pmvLotFree(lotById("' + B + '"))') === 0 && run(c, 'dcfHeld(lotById("' + B + '"))') === true);
  ok('...and it says why, and who lifts it', run(c, 'lotHeldWhy(lotById("' + B + '")).some(function(w){ return w.kind==="nl"; })') && /not lifted by the customer/.test(run(c, 'lineHeldText(lineHeld(state.orders[0],state.orders[0].lines[0]))')) && /the case releases it/.test(run(c, 'heldLiftText(lotHeldWhy(lotById("' + B + '")))')));
  ok('the same lot cannot go into a 2nd case', /Already in the case/.test(run(c, 'nlLotBlock(lotById("' + B + '"))')));
  /* the steps on Today */
  eq('told on raise: the Plant Manager, the Production Manager and the customer’s KAM', items(c, 'Not lifted case raised').map(i => i.role + (i.who ? ':' + i.who : '')).sort().join(), 'KAM:ali,Plant Manager,Production Manager');
  eq('QA first, for the 2,632 Kg run QA cleared that has not shipped', items(c, 'Withdraw inspection for a case').map(i => i.role).join(), 'QA Inspector');
  eq('the Production Manager at once, for the 660 Kg of the part-shipped run (part release, no QA step)', items(c, 'Release packed stock').map(i => i.role + '|' + /MAXZ10507 660 Kg(\/L)? \(ask part release\)/.test(i.what)).join(), 'Production Manager|true');
  eq('Supply Chain: decide the short close', items(c, 'Decide the short close').map(i => i.role).join(), 'Supply Chain');
  eq('the 2 lots take their paths: the moved, part-shipped run is a part release; the other is reversed', main(c).lots.map(x => x.path).join(), 'part,reverse');
  /* the alerts: every label can alert, and goes only to its roles */
  const R = require(path.join(__dirname, '..', 'notify-routes.js'));
  run(c, 'nlActionItems()').forEach(i => ok('alert allowed: ' + i.label + ' to ' + i.role, R.JOB_ROLES[i.label] === null || (R.JOB_ROLES[i.label] || []).indexOf(i.role) > -1));
  /* QA withdraws (Muhammad Asif), from the case page */
  as(c, 'asif'); run(c, 'nlOpenCase(state.nlCases[0].id,"qa")');
  ok('Asif’s case page has the Withdraw button for the 24 Nov inspection', /nlWithdraw\(/.test(run(c, '$("modal").innerHTML')) && /2,632/.test(run(c, '$("modal").innerHTML')));
  run(c, 'nlWithdraw(state.nlCases[0].id,"INS24NOV")');
  ok('the withdraw sheet opens on that inspection, the reason filled in from the case', run(c, 'correctForm.type') === 'inspection' && run(c, 'correctForm.op') === 'SUPERSEDE' && /Customer will not lift \(case Maxim 22867 Max Zinc, raised by Saad Jamal on 2026-12-15\): Mr Khalid/.test(run(c, 'correctForm.reason')));
  run(c, 'applyCorrect()');
  ok('withdrawn: the 2,632 Kg run is no longer cleared, the inspection stays on file', run(c, 'state.inspections.find(function(x){ return x.id==="INS24NOV"; }).superseded.by') === 'Muhammad Asif' && pk(c, B).insKg === 0);
  ok('the QA step is done; the hold still keeps it out of the QA queue', items(c, 'Withdraw inspection for a case').length === 0 && run(c, 'lotAvail(lotById("' + B + '"))') === 0);
  /* the Production Manager (Abdul Majid): reverse, then ask part release */
  as(c, 'majid');
  eq('now the Production Manager has both lots: reverse one, ask again for the other', items(c, 'Release packed stock')[0].what.split(';').length, 2);
  run(c, 'nlAskPart(state.nlCases[0].id,"' + A + '")');
  ok('a part release asked before the other lot is reversed: no Approve card yet, and the Plant Manager is refused (review 15 Dec)', items(c, 'Approve part release').length === 0 && run(c, 'nlMain(state.nlCases[0]).plReady') === false);
  as(c, 'fahim'); await run(c, 'nlDecidePart(state.nlCases[0].id,state.nlCases[0].parts[0].id,true)'); ok('...refused with the reason', /waits for its reverse/.test(run(c, 'toasts').join()) && pk(c, A).kg === 3060);
  as(c, 'saad'); run(c, 'nlCancelWhy="Customer will lift after all"; nlCancel(state.nlCases[0].id)'); ok('the raiser cannot cancel while a part release waits', !run(c, 'state.nlCases[0].cancelled'));
  as(c, 'fahim'); await run(c, 'nlRefuseWhy="Reverse the 2,632 first, then ask"; nlDecidePart(state.nlCases[0].id,state.nlCases[0].parts[0].id,false)');
  as(c, 'majid');
  run(c, 'nlReverse(state.nlCases[0].id,"' + B + '")');
  ok('the reverse sheet opens on the run, set to reverse, the reason filled in', run(c, 'correctForm.type') === 'packingLot' && run(c, 'correctForm.op') === 'REVERSE' && /Customer will not lift/.test(run(c, 'correctForm.reason')));
  run(c, 'applyCorrect()');
  eq('reversed: batch 9,695 to 7,063, line 5,692 to 3,060', [pk(c, B).reversed, bt(c).packedKg, line(c).packed].join(), 'true,7063,3060');
  run(c, 'nlAskPart(state.nlCases[0].id,"' + A + '")');
  eq('the part release asked: 660 Kg, 165 packs, by Majid', (a => [a.kg, a.packs, a.by.user, a.status].join())(run(c, 'state.nlCases[0].parts[1]')), '660,165,majid,asked');
  ok('nothing changes yet', pk(c, A).kg === 3060 && bt(c).packedKg === 7063);
  await run(c, 'nlDecidePart(state.nlCases[0].id,state.nlCases[0].parts[1].id,true)'); ok('the Production Manager cannot approve it', run(c, 'state.nlCases[0].parts[1].status') === 'asked');
  eq('it is on the Plant Manager’s Today, kept from the asker', items(c, 'Approve part release').map(i => i.role + '|' + (i.notWho || []).join()).join(), 'Plant Manager|majid');
  /* the Plant Manager (Fahim): refuse once, then approve */
  as(c, 'fahim'); await run(c, 'nlRefuseWhy=""; nlDecidePart(state.nlCases[0].id,state.nlCases[0].parts[1].id,false)'); ok('a refusal needs a reason', run(c, 'state.nlCases[0].parts[1].status') === 'asked');
  await run(c, 'nlRefuseWhy="Check the bag count first"; nlDecidePart(state.nlCases[0].id,state.nlCases[0].parts[1].id,false)');
  ok('refused: back to the Production Manager, with the reason', run(c, 'state.nlCases[0].parts[1].status') === 'refused' && /refused once/.test(items(c, 'Release packed stock')[0].what) && pk(c, A).kg === 3060);
  as(c, 'majid'); run(c, 'nlAskPart(state.nlCases[0].id,"' + A + '")');
  as(c, 'fahim'); await run(c, 'nlDecidePart(state.nlCases[0].id,state.nlCases[0].parts[2].id,true)');
  /* D-401 parity: the very figures the one-off fix reached when the 2,632 Kg run was reversed first */
  eq('approved: run 2,400 Kg, cleared 2,400, shipped 2,400, 600 packs', [pk(c, A).kg, pk(c, A).insKg, pk(c, A).shipKg, pk(c, A).packs].join(), '2400,2400,2400,600');
  eq('...batch VT10507 packed 6,403 and PO 22867 Max Zinc packed 2,400: the same as D-401', [bt(c).packedKg, line(c).packed].join(), '6403,2400');
  eq('...each equal to its live runs', [bt(c).packedKg === run(c, 'state.packingLog.filter(function(p){ return !p.reversed&&!p.void&&p.baseBatchId==="B5021-z2r6"; }).reduce(function(a,p){ return a+p.kg; },0)'), line(c).packed === run(c, 'state.packingLog.filter(function(p){ return !p.reversed&&!p.void&&p.po==="22867"; }).reduce(function(a,p){ return a+p.kg; },0)')].join(), 'true,true');
  eq('...the line made stays 5,692 and dispatched 2,400; DC 5243 and the 16 Oct inspection untouched', [line(c).produced, line(c).dispatched, run(c, 'state.shipments[0].batches[0].kg'), !!run(c, 'state.inspections[0].superseded')].join(), '5692,2400,2400,false');
  eq('...the 540 Kg move to 22868 untouched', JSON.stringify(pk(c, A).movedOut), JSON.stringify(FX.packingLog[0].movedOut));
  eq('...the batch has 5,497 free to pack again (11,900 cleared less 6,403 packed)', run(c, 'bt=state.batches[0]; bt.lots[0].certifiedKg-bt.packedKg-(bt.disposedKg||0)'), 5497);
  const cr = run(c, 'state.corrections[0]');
  eq('the register: a reverse of the packing run by the Plant Manager, with the figures (cleared too)', [cr.op, cr.entityType, cr.entityId, cr.byRole, cr.changes.map(x => x.before + '>' + x.after).join(' ')].join('|'), 'REVERSE|packingLot|PK5052-rjfr|Plant Manager|3,060>2,400 765>600 3,060>2,400 3,060>2,400 7,063>6,403');
  ok('...its id comes from the ask, so 2 screens approving it make 1 entry', cr.id === 'CRnl-' + run(c, 'state.nlCases[0].parts[2].id'));
  ok('...and the run records what it gave back, for the case', (r => r.length === 1 && r[0].kg === 660 && r[0].packs === 165 && !!r[0].nl)(pk(c, A).partReversed));
  ok('a 2nd approval of the same ask changes nothing', /no longer waiting/.test((await run(c, 'nlDecidePart(state.nlCases[0].id,state.nlCases[0].parts[2].id,true)'), run(c, 'toasts').join())) && pk(c, A).kg === 2400 && bt(c).packedKg === 6403);
  ok('...and applying it again on a stale screen is refused, nothing changes', /Nothing of this run is at VAN/.test(run(c, 'nlApplyPart(state.nlCases[0],state.nlCases[0].parts[2])')) && bt(c).packedKg === 6403);
  /* the floor (Ali Raza) */
  eq('the case is at the floor: bags to record, on Production’s Today', [main(c).st, items(c, 'Bags emptied or relabelled').map(i => i.role).join()].join(), 'floor,Production');
  ok('...165 bags and 658 bags expected', /MAXZ10507 165 bags, MAX-Z10507 658 bags/.test(items(c, 'Bags emptied or relabelled')[0].what) || /MAX-Z10507 658 bags[\s\S]*MAXZ10507 165 bags|MAXZ10507 165 bags[\s\S]*MAX-Z10507 658 bags/.test(items(c, 'Bags emptied or relabelled')[0].what));
  ok('cancel is closed once a lot is released', run(c, 'nlCanCancel(state.nlCases[0],nlMain(state.nlCases[0]))') === false);
  as(c, 'majid'); run(c, 'nlBags(state.nlCases[0].id)'); ok('the Production Manager does not record the bags', !run(c, 'state.nlCases[0].bags'));
  as(c, 'aliraza'); run(c, 'nlBags(state.nlCases[0].id)'); ok('a missing count is refused', !run(c, 'state.nlCases[0].bags'));
  run(c, 'nlBagForm={"' + A + '":{n:"160",how:"emptied"},"' + B + '":{n:"658",how:"relabelled"}}; nlBags(state.nlCases[0].id)'); ok('160 of 165 with no note is refused', !run(c, 'state.nlCases[0].bags') && /not 165/.test(run(c, 'toasts').join()));
  run(c, 'nlBagForm={"' + A + '":{n:"165"},"' + B + '":{n:"658",how:"relabelled"}}; nlBags(state.nlCases[0].id)'); ok('emptied or relabelled must be picked for each lot', !run(c, 'state.nlCases[0].bags') && /pick emptied or relabelled/.test(run(c, 'toasts').join()));
  run(c, 'nlBagForm={"' + A + '":{n:"165",how:"emptied"},"' + B + '":{n:"658",how:"relabelled"}}; nlBagSI={shift:(state.masters.shifts||[])[0],incharge:(state.masters.incharges||[])[0]}; nlBags(state.nlCases[0].id)');   /* 2026-12-15b (D-407): the shift and the in-charge too */
  eq('recorded: the case closes', [main(c).st, run(c, 'state.nlCases[0].bags.rows.map(function(r){ return r.bags+" "+r.how; }).join("+")')].join(), 'closed,165 emptied+658 relabelled');
  ok('...no step is left on Today but the short close decision and the notices to read', run(c, 'nlActionItems()').every(i => ['Decide the short close', 'Not lifted case raised'].indexOf(i.label) > -1));
  /* Supply Chain keeps the line open, with a reason */
  as(c, 'saad'); run(c, 'nlScWhy="COBO may take the rest; deciding on 20 Dec"; nlScKeep(state.nlCases[0].id)'); ok('Supply Chain keeps the line open, the reminder goes', items(c, 'Decide the short close').length === 0 && /COBO/.test(run(c, 'state.nlCases[0].sc.why')));
  /* the notices: read once per role, or by the KAM himself */
  as(c, 'fahim'); run(c, 'nlSeen(state.nlCases[0].id)'); as(c, 'ali'); run(c, 'nlSeen(state.nlCases[0].id)');
  eq('read by the Plant Manager and the KAM: only the Production Manager’s notice is left', items(c, 'Not lifted case raised').map(i => i.role).join(), 'Production Manager');
}
/* ===== 2. every step escalates after 2 working days; Sundays and holidays do not count ===== */
{ const c = app('2026-12-15T07:00:00Z'); raise(c);   /* Tuesday 15 Dec */
  const qa = () => items(c, 'Withdraw inspection for a case')[0];
  run(c, 'TODAY=new Date("2026-12-16T07:00:00Z")'); eq('1 working day: no escalation', run(c, 'acEscalation(nlActionItems().filter(function(i){ return i.label==="Withdraw inspection for a case"; })[0])'), null);
  run(c, 'TODAY=new Date("2026-12-17T07:00:00Z")'); eq('2 working days: the QA step goes to the Plant Manager', JSON.stringify(run(c, 'acEscalation(nlActionItems().filter(function(i){ return i.label==="Withdraw inspection for a case"; })[0])')), JSON.stringify({ days: 2, to: 'Plant Manager', stall: false }));
  eq('the working days skip Sunday 20 Dec: from Sat 19 Dec to Mon 21 Dec is 1', run(c, 'TODAY=new Date("2026-12-21T07:00:00Z"); nlWorkDaysSince("2026-12-19")'), 1);
  run(c, 'state.masters.holidays=[{date:"2026-12-25",name:"Quaid Day"}]'); eq('...and a holiday on the list (25 Dec): Thu 24 to Sat 26 is 1', run(c, 'TODAY=new Date("2026-12-26T07:00:00Z"); nlWorkDaysSince("2026-12-24")'), 1);
  eq('the escalation targets', JSON.stringify(run(c, 'NL_ESC')), JSON.stringify({ 'Withdraw inspection for a case': 'Plant Manager', 'Release packed stock': 'Plant Manager', 'Approve part release': 'COO', 'Bags emptied or relabelled': 'Production Manager', 'Decide the short close': 'COO', 'Fix asked': 'COO' }));   /* 2026-12-15b (D-408) */
  ok('a notice to read never escalates', run(c, 'acEscalation(nlActionItems().filter(function(i){ return i.label==="Not lifted case raised"; })[0])') === null);
}
/* ===== 3. keep for the customer ===== */
{ const c = app('2026-12-15T07:00:00Z'); raise(c, null, 'keep', '2026-12-24');
  eq('kept: no hold, both lots can still ship on this PO', [main(c).st, run(c, 'lotShipKg(lotById("' + A + '"))'), run(c, 'lotShipKg(lotById("' + B + '"))')].join(), 'kept,660,2632');
  ok('...no step on any Today; the 3 are told', run(c, 'nlActionItems()').every(i => i.label === 'Not lifted case raised') && items(c, 'Not lifted case raised').length === 3);
  run(c, 'TODAY=new Date("2026-12-24T00:30:00Z")'); eq('half past midnight on the date (TODAY is plant time): it moves to release that morning', main(c).st, 'release');
  run(c, 'TODAY=new Date("2026-12-23T07:00:00Z")'); eq('the day before: still kept', main(c).st, 'kept');
  run(c, 'TODAY=new Date("2026-12-24T07:00:00Z")'); eq('on the date: release, the hold starts, QA has its step', [main(c).st, run(c, 'lotShipKg(lotById("' + B + '"))'), items(c, 'Withdraw inspection for a case').length].join(), 'release,0,1');
  eq('...the step’s clock starts on the date, not on the raise', items(c, 'Withdraw inspection for a case')[0].labAt, '2026-12-24');
}
{ const c = app('2026-12-15T07:00:00Z'); raise(c, null, 'keep', '2026-12-24');
  /* the customer lifts after all: both lots leave on trucks */
  run(c, 'lotById("' + A + '").shipKg=3060; lotById("' + B + '").shipKg=2632; state.shipments.push({id:"SHx",dispId:"DX",dc:"5301",po:"22867",kg:3292,stage:"delivered",dispCounted:true,batches:[{lotId:"' + A + '",kg:660},{lotId:"' + B + '",kg:2632}]})');
  eq('every kept lot shipped: the case closes by itself as Lifted, nothing on Today but the notices', [main(c).st, run(c, 'nlActionItems()').every(i => i.label === 'Not lifted case raised')].join(), 'lifted,true');
}
/* ===== 4. cancel ===== */
{ const c = app(); raise(c);
  as(c, 'shoaib'); run(c, 'nlCancelWhy="Customer called back"; nlCancel(state.nlCases[0].id)'); ok('someone else may not cancel it', !run(c, 'state.nlCases[0].cancelled'));
  as(c, 'saad'); run(c, 'nlCancelWhy=""; nlCancel(state.nlCases[0].id)'); ok('the raiser must say why', !run(c, 'state.nlCases[0].cancelled'));
  run(c, 'nlCancelWhy="Maxim called back on 16 Dec: they will lift after all"; nlCancel(state.nlCases[0].id)');
  eq('cancelled by the raiser: no hold, nothing on Today', [main(c).st, run(c, 'lotShipKg(lotById("' + B + '"))'), run(c, 'nlActionItems()').length].join(), 'cancelled,2632,0');
  const d = app(); raise(d); as(d, 'tahir'); run(d, 'nlCancelWhy="Ruled: they lift"; nlCancel(state.nlCases[0].id)'); ok('the COO may cancel it too', !!run(d, 'state.nlCases[0].cancelled'));
}
/* ===== 5. raising is refused for a lot on a truck that has not left ===== */
{ const c = app(); run(c, 'lotById("' + B + '").shipKg=400; state.shipments.push({id:"SHp",dispId:"DP",dc:"5310",po:"22867",kg:400,stage:"loading",batches:[{lotId:"' + B + '",kg:400}]})');
  ok('a lot on a loading truck is shown, not ticked, with who takes it off', /DC 5310, which has not left\. Supply Chain takes it off the truck first/.test(run(c, 'nlLotBlock(lotById("' + B + '"))')));
  run(c, 'nlRaiseOpen("' + OID + '","' + LID + '")'); eq('...the other lot can still be ticked, this one cannot', [run(c, 'nlLotBlock(lotById("' + A + '"))'), /disabled/.test(run(c, '$("modal").innerHTML'))].join(), ',true'); }
/* ===== 6. Fix this, on the 5 records ===== */
{ const c = app(); as(c, 'saad');
  const D = run(c, 'nlDoors("line","' + LID + '","' + OID + '")');
  eq('the PO line: 5 fixes, the case first', D.doors.map(d => d.k).join(), 'notlift,packed,move,short,value');
  ok('...each says what happened in plain words and who does it', D.doors.every(d => d.what && d.door && d.who && d.toRole));
  eq('...Saad holds the case, the stock move ask and the short close ask; not the packed fix or the line price', D.doors.filter(d => d.right).map(d => d.k).join(), 'notlift,move,short');
  eq('...and the runs of the line are listed', D.more.length, 3 - 1);
  ['run|' + A, 'batch|B5021-z2r6', 'dc|' + FX.shipments[0].dispId, 'inspection|INS24NOV'].forEach(x => { const [t, id] = x.split('|'); ok('Fix this opens on a ' + t, !!run(c, 'nlDoors(' + JSON.stringify(t) + ',' + JSON.stringify(id) + ')')); });
  eq('the run: correct, reverse, the case, move, withdraw', run(c, 'nlDoors("run","' + B + '")').doors.map(d => d.k).join(), 'value,number,reverse,notlift,move,insp');
  eq('the inspection: withdraw, the case', run(c, 'nlDoors("inspection","INS24NOV")').doors.map(d => d.k).join(), 'withdraw,notlift');
  ok('the DC: fix a delivered DC, correct the truck (25a: the whole truck, not 1 row), came back', run(c, 'nlDoors("dc","' + FX.shipments[0].dispId + '")').doors.map(d => d.k).join() === 'dcfix,details,back');
  /* not yours: send it with your words */
  run(c, 'nlFixOpen("line","' + LID + '","' + OID + '"); _nlFix.ask="value"; nlFixWords="short"; nlFixAsk("value")'); ok('a fix asked needs real words', run(c, 'state.fixAsks.length') === 0);
  run(c, 'nlFixWords="The price on the line should be 1,250, not 1,520 (PO copy of 2 Dec)"; nlFixAsk("value")');
  eq('asked: on the CFO’s Today, kept from Saad', (q => [q.toRole, q.doorKey, q.by.user].join())(run(c, 'state.fixAsks[0]')), 'CFO,value,saad');
  eq('...as Fix asked, alert allowed', run(c, 'nlActionItems()').filter(i => i.label === 'Fix asked').map(i => i.role + '|' + (i.notWho || []).join()).join(), 'CFO|saad');
  run(c, 'nlFixOpen("line","' + LID + '","' + OID + '"); _nlFix.ask="value"; nlFixWords="Again the same price fix"; nlFixAsk("value")'); ok('the same fix cannot be asked twice', run(c, 'state.fixAsks.length') === 1);
  as(c, 'yawar'); run(c, 'nlFixAskOpen(state.fixAsks[0].id)'); ok('the CFO’s sheet opens the fix itself', /openCorrect\('orderLine'/.test(run(c, '$("modal").innerHTML')));
  run(c, 'nlFaNote=""; nlFixAnswer(state.fixAsks[0].id,"skip")'); ok('not needed needs a reason', !run(c, 'state.fixAsks[0].done'));
  run(c, 'nlFaNote="Corrected to 1,250"; nlFixAnswer(state.fixAsks[0].id,"done")');
  eq('answered: back to Saad to read', run(c, 'nlActionItems()').filter(i => i.label === 'Fix answered').map(i => i.role + '|' + i.who).join(), 'Supply Chain|saad');
  as(c, 'saad'); run(c, 'nlFixAskSeen(state.fixAsks[0].id)'); ok('read: gone from Today', run(c, 'nlActionItems()').filter(i => i.fa).length === 0);
}
/* ===== 8. the reviews of 15 Dec: the dead ends and the 2-people cases are closed ===== */
{ /* an inspection that also cleared stock that has shipped cannot be withdrawn: the lot goes the part release way */
  const c = app(); run(c, 'state.inspections=state.inspections.filter(function(x){ return x.id!=="INS24NOV"; }); state.inspections.push({id:"INSBOTH",po:"22867",lid:"' + LID + '",brand:"Max Zinc",kg:6092,pass:true,date:"2026-11-24",by:"Muhammad Asif",batches:[{lotId:"' + B + '",kg:2632},{lotId:"PK5374-6bdz",kg:3460}]})');
  raise(c);
  eq('its withdrawal is blocked, so the lot is a part release with no QA step', [main(c).lots[1].path, items(c, 'Withdraw inspection for a case').length, /MAX-Z10507 2,632 Kg(\/L)? \(ask part release\)/.test(items(c, 'Release packed stock')[0].what)].join(), 'part,0,true');
  as(c, 'majid'); run(c, 'nlAskPart(state.nlCases[0].id,"' + B + '"); nlAskPart(state.nlCases[0].id,"' + A + '")');
  as(c, 'fahim'); await run(c, 'nlDecidePart(state.nlCases[0].id,state.nlCases[0].parts[0].id,true)'); await run(c, 'nlDecidePart(state.nlCases[0].id,state.nlCases[0].parts[1].id,true)');
  eq('...both approved: the 2,632 Kg run to 0 (cleared 0), the 660 Kg off the other; batch 6,403, line 2,400', [pk(c, B).kg, pk(c, B).insKg, pk(c, A).kg, bt(c).packedKg, line(c).packed, main(c).st].join(), '0,0,2400,6403,2400,floor');
  const d = app(); run(d, 'state.inspections=state.inspections.filter(function(x){ return x.id!=="INS24NOV"; })'); raise(d);
  eq('a cleared run with no inspection that names it (an older record) is a part release too', main(d).lots[1].path, 'part'); }
{ /* a truck put together after the hold cannot load; a truck planned while kept goes */
  const c = app(); raise(c);
  run(c, 'lotById("' + B + '").shipKg=400; state.shipments.push({id:"SHq",dispId:"DQ",dc:"5320",po:"22867",kg:400,stage:"loading",recordedAt:"2026-12-15T09:00:00.000Z",batches:[{lotId:"' + B + '",kg:400}]}); nlHoldMapClear()');
  ok('a truck put together after the hold (a stale screen) is stopped at loading, gate pass and release', /customer will not lift: MAX-Z10507 \(case Maxim 22867 Max Zinc\)/.test(run(c, 'cmpTruckHeld(state.shipments.filter(function(x){ return x.dispId==="DQ"; }))')));
  const k = app('2026-12-15T07:00:00Z'); raise(k, null, 'keep', '2026-12-24');
  run(k, 'lotById("' + B + '").shipKg=2632; state.shipments.push({id:"SHk",dispId:"DK",dc:"5321",po:"22867",kg:2632,stage:"planned",recordedAt:"2026-12-20T09:00:00.000Z",batches:[{lotId:"' + B + '",kg:2632}]}); nlHoldMapClear()');
  eq('kept: a truck planned for the customer is not lifted until it leaves', [main(k).st, main(k).lots[1].waitTruck, main(k).lots[1].lifted].join(), 'kept,true,false');
  run(k, 'TODAY=new Date("2026-12-24T07:00:00Z"); nlHoldMapClear()');
  eq('...on the date it is held, but the truck planned while kept is the customer lifting: it may load', [main(k).st, run(k, 'cmpTruckHeld(state.shipments.filter(function(x){ return x.dispId==="DK"; }))')].join(), 'release,');
  ok('...and that lot has no step on Today while it sits on the truck', !/MAX-Z10507/.test((items(k, 'Release packed stock')[0] || {}).what || '') && !items(k, 'Withdraw inspection for a case').some(i => /MAX-Z10507/.test(i.what))); }
{ /* raised twice at the same moment on 2 screens: the later case closes as a duplicate */
  const c = app(); raise(c); run(c, 'var _d=JSON.parse(JSON.stringify(state.nlCases[0])); _d.id="NLdup"; _d.at=new Date(Date.parse(_d.at)+1000).toISOString(); state.nlCases.push(_d); nlHoldMapClear()');
  eq('the later one is a duplicate with no steps; the earlier carries them', [run(c, 'nlMain(nlById("NLdup")).st'), run(c, 'nlActionItems().filter(function(i){ return i.nl==="NLdup"; }).length'), run(c, 'nlMain(state.nlCases[0]).st')].join(), 'duplicate,0,release'); }
{ /* cancelled on one screen while a part release was approved on another: the bags still come */
  const c = app(); raise(c); as(c, 'majid'); run(c, 'nlReverse(state.nlCases[0].id,"' + B + '")');
  as(c, 'tahir'); run(c, 'correctForm&&(correctForm.reasonCode="other"); applyCorrect()');
  run(c, 'var c0=state.nlCases[0]; c0.parts.push({id:"NLPx",lotId:"' + A + '",kg:660,packs:165,at:"2026-12-15T08:00:00Z",by:{name:"Abdul Majid",user:"majid",role:"Production Manager"},status:"approved",decidedAt:"2026-12-15T09:00:00Z"}); lotById("' + A + '").kg=2400; c0.cancelled={at:"2026-12-15T09:00:00Z",by:{name:"Saad Jamal",user:"saad"},why:"merged"}; nlHoldMapClear()');
  eq('...the case is at the floor, saying why', [main(c).st, main(c).late, items(c, 'Bags emptied or relabelled').length].join(), 'floor,true,1'); }
{ const c = app(); raise(c); as(c, 'majid'); run(c, 'nlAskPart(state.nlCases[0].id,"' + A + '")'); run(c, 'state.nlCases[0].cancelled={at:"x",by:{name:"Saad Jamal"},why:"x"}');
  as(c, 'fahim'); await run(c, 'nlDecidePart(state.nlCases[0].id,state.nlCases[0].parts[0].id,true)');
  ok('a part release is refused once the case is cancelled', /not releasing stock now/.test(run(c, 'toasts').join()) && pk(c, A).kg === 3060); }
{ const c = app(); raise(c); as(c, 'asif');
  run(c, 'var _it=acBase().filter(function(i){ return i.label==="Withdraw inspection for a case"; })[0]; acDefer(_it._id)');
  ok('a case job cannot be deferred: it escalates after 2 working days', /cannot be deferred/.test(run(c, 'toasts').join()) && run(c, 'acDeferActive(nlActionItems().filter(function(i){ return i.label==="Withdraw inspection for a case"; })[0])') === null);
  ok('an escalated case job opens the case (it shows only what that person may do)', run(c, 'tdCanAct({nl:"x",_escalated:true,role:"QA Inspector",label:"Withdraw inspection for a case"})') === true);
  run(c, 'state.customers.forEach(function(x){ if(String(x.name||"").trim()===String(state.orders[0].client).trim()) x.kam="Irfan"; }); usersList.push({username:"irfan",name:"Irfan",role:"KAM"})');
  eq('the KAM told is the customer’s Assigned KAM now, not the name on the old PO', items(c, 'Not lifted case raised').filter(i => i.role === 'KAM').map(i => i.who).join(), run(c, 'state.customers.some(function(x){ return String(x.name||"").trim()===String(state.orders[0].client).trim(); })') ? 'irfan' : 'ali');
  ok('a Not lifted row in Held, not for shipping, opens its case', /nlOpenCase\(/.test(run(c, 'heldRunsTable(heldRuns(),true,true)'))); }
{ const c = app(); eq('ids in onclick: & is escaped first, so &#39; cannot close the string', run(c, 'nlJ("22867&#39;);alert(1);//")'), "22867&amp;#39;);alert(1);//");
  ok('D-401\u2019s load fix leaves a run a case has released alone', grab('fixVT10507PartV1').indexOf("(q.partReversed||[]).some(function(x){ return x&&x.nl; }); })) return;") > -1);
  ok('the approval reads the latest records first, as every other approval', /await srvUpToDate\(function\(\)\{ return nlPartSig\(cid,aid\); \}\)/.test(grab('nlDecidePart'))); }

/* ===== 9. the reviews of 15 Dec, round 2 ===== */
const wd = c => { as(c, 'asif'); run(c, 'nlWithdraw(state.nlCases[0].id,"INS24NOV")'); run(c, 'applyCorrect()'); };
{ /* approved on one screen, refused on another (the refusal saved later): the run says it was released, so the bags come */
  const c = app(); raise(c); wd(c); as(c, 'majid'); run(c, 'nlReverse(state.nlCases[0].id,"' + B + '")'); run(c, 'applyCorrect()'); run(c, 'nlAskPart(state.nlCases[0].id,"' + A + '")');
  as(c, 'fahim'); await run(c, 'nlDecidePart(state.nlCases[0].id,state.nlCases[0].parts[0].id,true)'); run(c, 'state.nlCases[0].parts[0].status="refused"; nlHoldMapClear()');
  eq('...the lot counts as released from the run itself; the case is at the bags', [main(c).lots[0].released, main(c).st, items(c, 'Bags emptied or relabelled').length].join(), 'true,floor,1'); }
{ /* cancelled on one screen while the other lot was reversed on another: the bags come */
  const c = app(); raise(c); wd(c); as(c, 'majid'); run(c, 'nlReverse(state.nlCases[0].id,"' + B + '")'); run(c, 'applyCorrect()'); run(c, 'state.nlCases[0].cancelled={at:"2026-12-15T09:00:00Z",by:{name:"Saad Jamal",user:"saad"},why:"merged"}; nlHoldMapClear()');
  eq('...cancelled and reversed at the same moment: at the floor, saying why', [main(c).st, main(c).late, items(c, 'Bags emptied or relabelled').length].join(), 'floor,true,1'); }
{ /* a duplicate stays a duplicate when the earlier case is cancelled; a case raised after a cancel is a new case */
  const c = app(); raise(c); run(c, 'var _d=JSON.parse(JSON.stringify(state.nlCases[0])); _d.id="NLdup"; _d.at=state.nlCases[0].at; state.nlCases.push(_d)');
  as(c, 'saad'); run(c, 'nlCancelWhy="Maxim will lift after all"; nlCancel(state.nlCases[0].id)');
  eq('...the twin stays closed, no hold comes back', [run(c, 'nlMain(nlById("NLdup")).st'), run(c, 'lotShipKg(lotById("' + B + '"))')].join(), 'duplicate,2632');
  run(c, 'var _nn0=nlNow; nlNow=function(){ return new Date(Date.parse(_nn0())+5).toISOString(); }');   /* 2026-12-15b: raised 5 ms after the cancel, never in the same millisecond (the check flaked 1 run in 3) */
  raise(c); eq('...a case raised after the cancel is a new case', run(c, 'nlMain(state.nlCases[0]).st'), 'release'); }
{ /* a reverse refused for another reason (the line would go below what has left) goes the part release way: no dead end */
  const c = app(); run(c, 'state.orders[0].lines[0].packed=4500'); raise(c);
  eq('...the run nothing took is a part release, with no QA step', [main(c).lots[1].path, items(c, 'Withdraw inspection for a case').length].join(), 'part,0'); }
{ /* while the approval waits for the reverse, the Plant Manager may still refuse; the raiser is told the real reason he cannot cancel */
  const c = app(); raise(c); as(c, 'majid'); run(c, 'nlAskPart(state.nlCases[0].id,"' + A + '")');
  ok('...the asker is told it waits for the reverse', /once the other lot of this case is reversed/.test(run(c, 'toasts').join()));
  as(c, 'fahim'); run(c, 'nlOpenCase(state.nlCases[0].id)'); const h = run(c, '$("modal").innerHTML');
  ok('...the Plant Manager sees Refuse, not Approve, and why', /Refuse<\/button>/.test(h) && !/,true\)">Approve<\/button>/.test(h) && /waits until every other lot of this case is reversed/.test(h));
  as(c, 'saad'); run(c, 'nlCancelWhy="Customer will lift"; nlCancel(state.nlCases[0].id)'); ok('...the raiser is told a part release waits', /A part release waits for the Plant Manager: he refuses it first/.test(run(c, 'toasts').join())); }
{ /* kept: a truck planned for the customer before the date does not stop the approval of the rest, and no short close nags while it waits */
  const k = app('2026-12-15T07:00:00Z'); raise(k, null, 'keep', '2026-12-24');
  run(k, 'lotById("' + B + '").shipKg=1000; state.shipments.push({id:"SHk",dispId:"DK",dc:"5401",po:"22867",kg:1000,stage:"planned",recordedAt:"2026-12-20T09:00:00.000Z",batches:[{lotId:"' + B + '",kg:1000}]}); TODAY=new Date("2026-12-24T07:00:00Z"); nlHoldMapClear()');
  as(k, 'majid'); run(k, 'nlAskPart(state.nlCases[0].id,"' + B + '"); nlAskPart(state.nlCases[0].id,"' + A + '")');
  as(k, 'fahim'); await run(k, 'nlDecidePart(state.nlCases[0].id,state.nlCases[0].parts[0].id,true)');
  eq('...the 1,632 Kg at VAN released; the 1,000 Kg on the customer’s truck stay', [pk(k, B).kg, pk(k, B).shipKg].join(), '1000,1000');
  ok('...and the lot\u2019s 1,632 Kg count as released', main(k).lots[1].released === true); }
{ const k = app('2026-12-15T07:00:00Z'); raise(k, null, 'keep', '2026-12-24');
  run(k, 'lotById("' + B + '").shipKg=2632; state.shipments.push({id:"SHk",dispId:"DK",dc:"5401",po:"22867",kg:2632,stage:"planned",recordedAt:"2026-12-20T09:00:00.000Z",batches:[{lotId:"' + B + '",kg:2632}]}); TODAY=new Date("2026-12-24T07:00:00Z"); nlHoldMapClear()');
  run(k, 'nlOpenCase(state.nlCases[0].id)'); ok('...a lot all on a truck planned while kept: the case page says the customer is lifting it', /planned for the customer: the case closes for this lot when it leaves/.test(run(k, '$("modal").innerHTML')));
  as(k, 'majid'); run(k, 'nlAskPart(state.nlCases[0].id,"' + A + '")'); as(k, 'fahim'); await run(k, 'nlDecidePart(state.nlCases[0].id,state.nlCases[0].parts[0].id,true)');
  ok('...once the rest is released, no short close nags while that lot waits on the customer\u2019s truck', items(k, 'Decide the short close').length === 0); }
{ /* after the release, a truck sheet saved late still cannot take the case's lots until the bags are recorded */
  const c = app(); raise(c); wd(c); as(c, 'majid'); run(c, 'nlReverse(state.nlCases[0].id,"' + B + '")'); run(c, 'applyCorrect()'); run(c, 'nlAskPart(state.nlCases[0].id,"' + A + '")');
  as(c, 'fahim'); await run(c, 'nlDecidePart(state.nlCases[0].id,state.nlCases[0].parts[0].id,true)');
  run(c, 'lotById("' + A + '").shipKg=2700; state.shipments.push({id:"SHs",dispId:"DS",dc:"5244",po:"22867",kg:300,stage:"planned",recordedAt:"2026-12-15T10:00:00.000Z",batches:[{lotId:"' + A + '",kg:300}]}); nlHoldMapClear()');
  ok('...a truck sheet saved after the release is stopped at loading while the bags are not recorded', main(c).st === 'floor' && /customer will not lift/.test(run(c, 'cmpTruckHeld(state.shipments.filter(function(x){ return x.dispId==="DS"; }))')));
  const it = [{ label: 'Load', disp: { rows: run(c, 'state.shipments.filter(function(x){ return x.dispId==="DS"; })') }, what: 'Load DC 5244' }]; run(c, 'nlMarkHeldTrucks')(it);
  ok('...its Load job says NOT LIFTED and does not escalate', it[0].cmpHeld === true && /NOT LIFTED/.test(it[0].what)); }
ok('the Create shipment wizard stamps when the truck was put together', /by:state\.role,recordedAt:new Date\(\)\.toISOString\(\)\}\);/.test(grab('mpCreate')));

/* ===== 7. wiring, Void, Guide, documentation ===== */
ok('the build is 2026-12-15a or later, with its change log entry', /var BUILD_ID='(?:2026-12-(1[5-9]|[23]\d)[a-z]|20(?:2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])';/.test(html) && /ver:'2026-12-15a', date:'2026-12-15', title:"Fix this, and the case customer will not lift"/.test(html));
['lotShipKg', 'lotAvail', 'pmvLotFree', 'dcfHeld', 'lotHeldWhy'].forEach(f => ok(f + ' reads the Not lifted hold', /nlLotHold/.test(grab(f))));
ok('the truck allocation skips held lots too', /if\(dfLotStop\(p\)\.length\) return; var cap=/.test(html) && /nlLotHold\(p\):null/.test(html));
ok('render() clears the hold map', /nlHoldMapClear\(\); \}catch\(e\)\{\}   \/\* 2026-12-15a: the Not lifted holds \*\//.test(html));
ok('Today takes the case jobs', /nlActionItems\(\)\.forEach\(function\(it\)\{ items\.push\(it\); \}\);/.test(grab('actionItems')));
ok('acEscalation hands them to nlEscalation first', /if\(it\.nl\|\|it\.fa\) return/.test(grab('acEscalation')));
ok('load: the rights seed and the 2 lists', /seedNotLiftRightsV1\(s\); if\(!Array\.isArray\(s\.nlCases\)\) s\.nlCases=\[\]; if\(!Array\.isArray\(s\.fixAsks\)\) s\.fixAsks=\[\];/.test(html));
ok('Fix this on the order sheet line', /nlFixBtn\('line',l\.id,o\.id\)/.test(grab('openOrderSheet')));
ok('Fix this on the batch (Production)', /nlFixOpen\(\\'batch\\'/.test(grab('_pcCorrectBtn')));
ok('Fix this on each DC (Reports, Documents)', /nlFixOpen\(\\'dc\\'/.test(html));
ok('Fix this on each inspection on file', /nlFixOpen\(\\'inspection\\'/.test(html));
ok('Fix this in Batch trace (1 picker under the table, the 10 Oct ruling)', /nlRunPicker\(g\)/.test(grab('btOpenPack')));
{ const c = app(); as(c, 'majid'); run(c, 'dfForm={pid:"' + B + '",reason:"stray record keyed twice",restoreBatch:true}; dfSubmitVoid()');
  ok('Void is removed for packing runs: refused, nothing changes (D-405)', /no longer offered for packing runs/.test(run(c, 'toasts').join()) && !pk(c, B).void && pk(c, B).kg === 2632); }
const R = require(path.join(__dirname, '..', 'notify-routes.js'));
['Withdraw inspection for a case', 'Release packed stock', 'Approve part release', 'Bags emptied or relabelled', 'Decide the short close', 'Not lifted case raised', 'Fix asked', 'Fix answered'].forEach(l => {
  ok(l + ': a Today card with its title', new RegExp("'" + l + "':\\{title:").test(grabTopVar('TD_LABEL', '{')));
  ok(l + ': the server may alert it', Object.prototype.hasOwnProperty.call(R.JOB_ROLES, l)); });
ok('the Guide: Fix this (R-063) and When a customer will not lift packed stock (R-064)', /<h3>Fix this<\/h3>/.test(html) && /<h3>When a customer will not lift packed stock<\/h3>/.test(html) && /'Fix this':'R-063','When a customer will not lift packed stock':'R-064'/.test(html));
ok('the Guide says each step escalates after 2 working days, and Void is gone', /escalates after <b>2 working days<\/b>/.test(html) && /<b>Void<\/b> is no longer offered for packing runs/.test(html));
ok('Correct a record no longer says the Plant Manager voids a packing record', !/add missing production and packing, void a stray packing record and correct <b>Produced<\/b>/.test(html) && /a stray packing run is reversed with <b>Fix this<\/b>/.test(html));
ok('the New on 15 Dec note for each role', /New on 15 Dec \(2026-12-15a\)/.test(html));
})().then(() => { process.exitCode = report('Fix this, and customer will not lift (2026-12-15a, D-402 to D-405)') ? 1 : 0; }, e => { console.error(e); process.exitCode = 1; });

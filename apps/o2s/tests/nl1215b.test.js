/* BUILD 2026-12-15b. The 7 things left known in 2026-12-15a (D-406 to D-410), ruled by Tahir on 15 Dec 2026 (panel):
   1 the order screens show the Not lifted hold; 2 packing onto a line with a case warns, the second tap packs; 3 Fix this in the
   Morning view order panel; 4 the bags step records the shift and the in-charge; 5 Fix asked escalates to the COO after 2 working
   days, and 1 list of every case and Fix ask; 6 Inspections on file says what was part released after the inspection; 7 a truck
   sheet is saved on the server's latest records, and stock a case released since it opened is refused.
   The whole app runs on the live records of PO 22867 Max Zinc (fix1211-fixture.json), as nl1215a. Run: node nl1215b.test.js */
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


const wd = c => { as(c, 'asif'); run(c, 'nlWithdraw(state.nlCases[0].id,"INS24NOV")'); run(c, 'applyCorrect()'); };
const flush = async () => { for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r)); };
const one = c => run(c, 'state.orders[0].lines=state.orders[0].lines.filter(function(l){ return l.id===' + JSON.stringify(LID) + '; }); nlHoldMapClear();');
(async () => {
/* ===== 1. the order screens show the Not lifted hold (D-406) ===== */
{ const c = app(); one(c);
  const o = 'state.orders[0]', l = 'state.orders[0].lines[0]';
  eq('before: nothing held on the line', String(run(c, 'lineCmpHeld(' + o + ',' + l + ')')), 'null');
  raise(c);
  const h = run(c, 'lineCmpHeld(' + o + ',' + l + ')');
  ok('the line whose stock is all on the Not lifted hold is held', !!h && h.nls.length === 1 && h.nlKg > 3000 && h.cs.length === 0);
  ok('...the order too (its only line)', !!run(c, 'orderCmpHeld(' + o + ')'));
  ok('the tag says: On hold: customer will not lift', /On hold: customer will not lift/.test(run(c, 'heldTagHTML(orderCmpHeld(' + o + '))')) && !/complaint/.test(run(c, 'heldTagHTML(orderCmpHeld(' + o + '))')));
  ok('the next step names the case and where it stands', /^Customer will not lift: .*22867 Max Zinc \(Releasing the stock\)$/.test(run(c, 'bucketNextOf(' + o + ',orderBucket(' + o + '))')));
  eq('the owners now: the QA Officer (the cleared run) and the Production Manager (the run a truck took part of)', run(c, 'bucketOwnerOf(' + o + ',orderBucket(' + o + '))'), 'the QA Officer, the Production Manager');
  ok('the order is not stalled (held on purpose) and not in QA’s own list', run(c, 'isStalled(' + o + ')') === false);
  run(c, 'openOrderSheet(' + o + '.id)'); const sh = run(c, 'document.getElementById("modal").innerHTML');
  ok('the order sheet: the tag, the next step, and Open the case (no complaint button)', /On hold: customer will not lift/.test(sh) && /Open the case →/.test(sh) && /nlOpenCase\(/.test(sh) && !/cmpOpenCase/.test(sh));
  ok('the order card on Orders: the tag and the next step', /On hold: customer will not lift/.test(run(c, 'ordCardHTML(' + o + ')')) && /Customer will not lift/.test(run(c, 'ordCardHTML(' + o + ')')));
  ok('the board stage cell says so', /On hold: customer will not lift/.test(run(c, 't2spill(orderBucket(' + o + '),' + o + ')')));
  wd(c); eq('after the QA withdrawal the owner is the Production Manager', run(c, 'nlHoldMapClear(); bucketOwnerOf(' + o + ',orderBucket(' + o + '))'), 'the Production Manager');
  /* a complaint hold reads exactly as before */
  eq('a complaint-only tag is unchanged', run(c, 'heldTagHTML({nos:["CMP-7"],cs:[{}],nls:[],qa:false})'), '<span class="tdtag held">On complaint hold · CMP-7</span>');
  eq('a complaint-only next step is unchanged', run(c, 'heldNextText({nos:["CMP-7"],cs:[null],qa:true})'), 'Complaint CMP-7; and a QA hold to fix');
  eq('...and a hold object from before (no nls) still works', run(c, 'heldTagHTML({nos:["CMP-7"],cs:[{}],qa:false})'), '<span class="tdtag held">On complaint hold · CMP-7</span>'); }
{ const c = app(); one(c); raise(c, null, 'keep', '2026-12-20');
  eq('a case kept for the customer puts no hold on the order screens', String(run(c, 'lineCmpHeld(state.orders[0],state.orders[0].lines[0])')), 'null'); }

/* ===== 2. packing onto a line with a case warns, the second tap packs (D-407) ===== */
{ const c = app(); raise(c);
  run(c, 'packForm={bid:"",brand:"Max Zinc",kg:"",oid:' + JSON.stringify(OID) + ',lid:' + JSON.stringify(LID) + '}');
  ok('the packing sheet shows the warning above the packs', /The customer said they will not lift this line: case .*22867 Max Zinc \(Releasing the stock\)/.test(run(c, 'packConfirmBlock("pack")')));
  const g1 = run(c, 'nlPackGate(packForm,"pack")');
  ok('the first Pack is stopped with the warning and asks to tap again', /will not lift this line/.test(g1) && /Pack anyway\? Ask the KAM or Supply Chain\. If the customer has changed their mind, tap Pack again\./.test(g1));
  eq('the second Pack goes ahead', run(c, 'nlPackGate(packForm,"pack")'), '');
  ok('...and the sheet says it has been seen', /You have seen this: tap Pack again/.test(run(c, 'packConfirmBlock("pack")')));
  run(c, 'state.nlCases[0].id="NLother"; nlHoldMapClear()');
  ok('a different case on the line asks again', /will not lift/.test(run(c, 'nlPackGate(packForm,"pack")')));
  ok('the same warning on Produce and pack and on a divert (the 3 live packing sheets)', ['packShiftIncGate(packForm)||packConfirmGate(packForm,\'pack\')||((typeof nlPackGate', 'packShiftIncGate(pqForm)||packConfirmGate(pqForm,\'pq\')||((typeof nlPackGate', 'packShiftIncGate(divForm)||packConfirmGate(divForm,\'div\')||((typeof nlPackGate'].every(t => html.indexOf(t) > -1));
  run(c, 'state.nlCases[0].cancelled={at:"2026-12-15T08:00:00Z",by:{name:"Saad Jamal",user:"saad"},why:"they will lift"}; nlHoldMapClear(); packForm.nlAck=""');
  eq('a cancelled case does not warn', run(c, 'nlPackGate(packForm,"pack")'), '');
  run(c, 'state.nlCases[0].cancelled=null; state.nlCases[0].lid="another-line"; nlHoldMapClear(); packForm.nlAck=""');
  eq('a case on another line of the PO does not warn', run(c, 'nlPackGate(packForm,"pack")'), ''); }
{ const c = app(); raise(c, null, 'keep', '2026-12-20');
  run(c, 'packForm={bid:"",brand:"Max Zinc",kg:"",oid:' + JSON.stringify(OID) + ',lid:' + JSON.stringify(LID) + '}');
  ok('a case kept for the customer warns too (Kept for the customer)', /Kept for the customer/.test(run(c, 'nlPackGate(packForm,"pack")'))); }

/* ===== 3. Fix this in the Morning view order panel ===== */
{ const c = app(); run(c, 'openOrder(' + JSON.stringify(OID) + ')'); const d = run(c, 'document.getElementById("drawer").innerHTML'); const n = run(c, 'state.orders[0].lines.length');
  eq('each product of the order panel has Fix this', (d.match(/>Fix this<\/button>/g) || []).length, n);
  ok('...it opens the Fix this sheet of that line', d.indexOf("nlFixOpen('line','" + LID + "','" + OID + "')") > -1);
  ok('...and the panel no longer says view only', !/View only/.test(d.replace(/Daily comments[\s\S]*$/, '')) && /Fix this<\/b> on a product/.test(d)); }

/* ===== 4. the bags step records the shift and the in-charge (D-407) ===== */
{ const c = app(); raise(c); wd(c); as(c, 'majid'); run(c, 'nlReverse(state.nlCases[0].id,"' + B + '")'); run(c, 'applyCorrect()'); run(c, 'nlAskPart(state.nlCases[0].id,"' + A + '")');
  as(c, 'fahim'); await run(c, 'nlDecidePart(state.nlCases[0].id,state.nlCases[0].parts[0].id,true)');
  eq('the case is at the floor', main(c).st, 'floor');
  as(c, 'aliraza'); run(c, 'nlOpenCase(state.nlCases[0].id)'); const pg = run(c, 'document.getElementById("modal").innerHTML');
  ok('the bags step asks for the shift and the in-charge (the Shift log lists)', /<label>Shift <span/.test(pg) && /In-charge on the floor/.test(pg) && run(c, '(state.masters.shifts||[]).length') > 0 && pg.indexOf('>' + run(c, 'state.masters.incharges[0]') + '<') > -1);
  const bf = 'nlBagForm={"' + A + '":{n:"165",how:"emptied"},"' + B + '":{n:"658",how:"relabelled"}}; ';
  run(c, bf + 'nlBagSI={shift:"",incharge:""}; nlBags(state.nlCases[0].id)'); ok('no shift: refused', !run(c, 'state.nlCases[0].bags') && /Pick the shift/.test(run(c, 'toasts').join()));
  run(c, bf + 'nlBagSI={shift:state.masters.shifts[0],incharge:""}; nlBags(state.nlCases[0].id)'); ok('no in-charge: refused', !run(c, 'state.nlCases[0].bags') && /Pick the in-charge/.test(run(c, 'toasts').join()));
  run(c, bf + 'nlBagSI={shift:state.masters.shifts[0],incharge:state.masters.incharges[0]}; nlBags(state.nlCases[0].id)');
  eq('both: recorded, with the shift and the in-charge', [main(c).st, run(c, 'state.nlCases[0].bags.shift===state.masters.shifts[0]&&state.nlCases[0].bags.incharge===state.masters.incharges[0]')].join(), 'closed,true');
  ok('...the case page and the log say so', run(c, 'nlOpenCase(state.nlCases[0].id); document.getElementById("modal").innerHTML').indexOf(' shift, in-charge ' + run(c, 'state.masters.incharges[0]')) > -1 && run(c, 'state.actionLog[0].what').indexOf(' shift, in-charge ') > -1);
  run(c, 'nlOpenCase(state.nlCases[0].id)'); eq('opening a case starts the shift and in-charge empty', run(c, 'nlBagSI.shift+nlBagSI.incharge'), ''); }

/* ===== 5. Fix asked escalates to the COO; the list of cases and Fix asks (D-408, D-409) ===== */
{ const c = app();
  as(c, 'saad'); run(c, 'nlFixOpen("line",' + JSON.stringify(LID) + ',' + JSON.stringify(OID) + '); _nlFix.ask="packed"; nlFixWords="Packed shows 5,692 but the runs add to 5,032"; nlFixAsk("packed")');
  ok('a Fix asked goes to the Production Manager', run(c, 'state.fixAsks.length') === 1 && run(c, 'state.fixAsks[0].toRole') === 'Production Manager');
  const it = () => run(c, 'nlActionItems().filter(function(i){ return i.label==="Fix asked"; })[0]');
  eq('on the day: no escalation', String(run(c, 'nlEscalation(' + JSON.stringify(it()) + ')')), 'null');
  run(c, 'state.fixAsks[0].at="2026-12-12T07:00:00Z"');   /* Sat 12 Dec; Sun 13 skipped; Mon 14, Tue 15: 2 working days */
  const e = run(c, 'nlEscalation(nlActionItems().filter(function(i){ return i.label==="Fix asked"; })[0])');
  ok('after 2 working days it escalates to the COO (Sunday skipped)', !!e && e.to === 'COO' && e.days === 2);
  run(c, 'state.fixAsks[0].at="2026-12-14T07:00:00Z"'); eq('asked on Monday: 1 working day on Tuesday, not yet', String(run(c, 'nlEscalation(nlActionItems().filter(function(i){ return i.label==="Fix asked"; })[0])')), 'null');
  ok('Fix answered never escalates', run(c, 'NL_ESC["Fix answered"]') === undefined);
  ok('the alert server escalates it to the COO too', require('../notify-routes.js') && /'Fix asked': 'COO'/.test(fs.readFileSync(path.join(__dirname, '..', 'notify-routes.js'), 'utf8')));
  run(c, 'state.fixAsks[0].at="2026-12-12T07:00:00Z"'); raise(c);
  /* the list */
  ['saad', 'shoaib', 'ali', 'tahir'].forEach(u => { as(c, u); ok(u + ' sees the list (may raise a case)', run(c, 'nlListMay()') === true && /Open the list/.test(run(c, 'nlTodayListCard()'))); });
  ['majid', 'fahim', 'asif', 'zain'].forEach(u => { as(c, u); ok(u + ' does not', run(c, 'nlListMay()') === false && run(c, 'nlTodayListCard()') === ''); });
  as(c, 'majid'); run(c, 'nlListOpen()'); ok('...and is refused at the door', /The list of cases and Fix asks/.test(run(c, 'toasts').join()) || run(c, 'toasts').length === 1);
  as(c, 'saad'); const rows = run(c, 'nlListRows()')
  ok('the list holds the case and the Fix ask, both open', rows.length === 2 && rows.every(r => r.open) && rows.some(r => r.kind === 'case' && /Releasing the stock/.test(r.step) && r.who === 'the QA Officer, the Production Manager; Supply Chain (decide the short close)' && r.kg === '3,292 Kg') && rows.some(r => r.kind === 'fix' && /escalated to the COO/.test(r.step) && r.who === run(c, 'roleTitle("Production Manager")') + '; the COO'));
  run(c, 'nlListOpen()'); let lh = run(c, 'document.getElementById("modal").innerHTML');
  ok('the list page: oldest open first, with Kg, step, who, raised, working days and Open', /Cases and Fix asks/.test(lh) && /2 open · 2 in all/.test(lh) && lh.indexOf('Fix asked: Bring packed back') < lh.indexOf('Customer will not lift</td>') && /nlOpenCase\(/.test(lh) && /nlFixAskOpen\(/.test(lh) && /Working days open/.test(lh));
  as(c, 'majid'); run(c, 'nlFaNote="Brought back to the runs"; nlFixAnswer(state.fixAsks[0].id,"done")');
  as(c, 'saad'); run(c, 'nlCancelWhy="Maxim will lift after all"; nlCancel(state.nlCases[0].id)');
  run(c, 'nlListTab="closed"; nlListRender()'); lh = run(c, 'document.getElementById("modal").innerHTML');
  ok('closed: the answered Fix ask (Done) and the cancelled case', /0 open · 2 in all/.test(lh) && />Done</.test(lh) && />Cancelled</.test(lh) && /closed /.test(lh));
  run(c, 'nlListTab="open"; nlListRender()'); ok('open: nothing here', /Nothing here/.test(run(c, 'document.getElementById("modal").innerHTML')));
  run(c, 'nlFixOpen("line",' + JSON.stringify(LID) + ',' + JSON.stringify(OID) + ')'); ok('the Fix this sheet links the list', /All cases and Fix asks/.test(run(c, 'document.getElementById("modal").innerHTML')));
  ok('Today carries the card under the complaints', /try\{ h\+=nlTodayListCard\(\); \}catch\(e\)\{\}/.test(html)); }

/* ===== 6. Inspections on file says what was part released after it ===== */
{ const c = app(); raise(c); wd(c); as(c, 'majid'); run(c, 'nlReverse(state.nlCases[0].id,"' + B + '")'); run(c, 'applyCorrect()'); run(c, 'nlAskPart(state.nlCases[0].id,"' + A + '")');
  as(c, 'fahim'); await run(c, 'nlDecidePart(state.nlCases[0].id,state.nlCases[0].parts[0].id,true)');
  const ins = run(c, 'JSON.stringify((state.inspections||[]).filter(function(i){ return i.pass&&!i.superseded&&(i.batches||[]).some(function(b){ return b.lotId==="' + A + '"; }); }).map(function(i){ return i.id; }))');
  ok('the run part released keeps its passing inspection', JSON.parse(ins).length >= 1);
  const note = run(c, 'nlInspPartNote(state.inspections.find(function(i){ return i.id===' + JSON.stringify(JSON.parse(ins)[0]) + '; }))');
  ok('...which says: Part released 660 Kg of MAXZ10507 on 15 Dec, case Maxim 22867 Max Zinc', /Part released 660 Kg of MAXZ10507 on 2026-12-15, case .*22867 Max Zinc/.test(note) && /stays valid for the stock that shipped/.test(note));
  ok('Inspections on file carries it', /nlInspPartNote\(x\)/.test(html));
  eq('a withdrawn inspection carries no note', run(c, 'nlInspPartNote({pass:true,superseded:{at:"x"},batches:[{lotId:"' + A + '"}]})'), '');
  run(c, 'lotById("' + A + '").partReversed=[{id:"FIX1211",kg:660,packs:165,at:"2026-12-11T12:00:00Z",by:"Tahir Abbas",why:"x"}]');
  ok('the D-401 one-off correction reads as such', /Part released 660 Kg of MAXZ10507 on 2026-12-11, one-off COO correction/.test(run(c, 'nlInspPartNote({pass:true,batches:[{lotId:"' + A + '"}]})'))); }

/* ===== 7. a truck sheet is saved on the latest records (D-410) ===== */
const online = (c, srv) => { run(c, '_token="test"; authHdr=function(){ return {}; }; _rev=1; _baseSnapshot=JSON.parse(JSON.stringify(dataOnly(state)));');
  c.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ rev: 2, data: srv() }) }); };
const plan = c => { run(c, 'state=ensureState(state); mpStart(state.orders[0].client); mpForm.orders.forEach(function(o){ o.lines.forEach(function(r){ r.on=(r.lid===' + JSON.stringify(LID) + '); }); }); mpForm.dest="Multan"; mpForm.transportType="VAN-delivered"; mpForm.truckSize="Mazda"; mpForm.vehicle="LES-1234"; mpForm.driver="Akram"; mpForm.driverContact="03001234567"; mpForm.orders.forEach(function(o){ o.so=o.so||"SO-1"; })'); };
const ships = c => run(c, '(state.shipments||[]).filter(function(s){ return !s.voided; }).length');
{ /* nothing changed on the server: the truck is made */
  const c = app(); as(c, 'saad'); plan(c); const n0 = ships(c); online(c, () => JSON.parse(run(c, 'JSON.stringify(dataOnly(state))')));
  run(c, 'mpCreate()'); await flush();
  ok('nothing changed: the truck is planned as before', ships(c) === n0 + 1 && /Truck Planned/.test(run(c, 'toasts').join()) && run(c, 'lotById("' + B + '").shipKg') > 0);
  ok('...after checking the latest records', /Checking the latest records/.test(run(c, 'toasts').join())); }
{ /* a case released the stock on another screen after the sheet opened */
  const c = app(), c2 = app(); as(c, 'saad'); plan(c); const n0 = ships(c), sk = run(c, 'lotById("' + B + '").shipKg');
  run(c2, 'state=ensureState(state)'); raise(c2); wd(c2); as(c2, 'majid'); run(c2, 'nlReverse(state.nlCases[0].id,"' + B + '")'); run(c2, 'applyCorrect()');
  online(c, () => JSON.parse(run(c2, 'JSON.stringify(dataOnly(state))')));
  run(c, 'mpCreate()'); await flush();
  ok('the truck is refused, naming the case', ships(c) === n0 && /released by the case .*22867 Max Zinc/.test(run(c, 'toasts').join()) && /plan again/.test(run(c, 'toasts').join()));
  ok('...the stock is not counted twice (the reversed run carries no new truck Kg)', run(c, 'lotById("' + B + '").reversed') === true && run(c, 'lotById("' + B + '").shipKg') === sk);
  ok('...and the sheet is drawn again on the latest records', run(c, '!!mpForm')); }
{ /* the stock changed for another reason (another truck took some): check again */
  const c = app(), c2 = app(); as(c, 'saad'); plan(c); const n0 = ships(c);
  as(c2, 'saad'); plan(c2); run(c2, 'mpForm.orders.forEach(function(o){ o.lines.forEach(function(r){ if(r.on) r.qty=500; }); }); mpCreate()');
  online(c, () => JSON.parse(run(c2, 'JSON.stringify(dataOnly(state))')));
  run(c, 'mpCreate()'); await flush();
  ok('another change to the same stock: refused, check the sheet again (the other truck arrives with the latest records)', ships(c) === n0 + 1 && /changed a moment ago/.test(run(c, 'toasts').join()));
  run(c, 'toasts=[]; mpCreate()'); await flush();
  ok('...the second save, on the latest records, goes ahead', ships(c) === n0 + 2 && /Truck Planned/.test(run(c, 'toasts').join()));
  ok('...and no run carries more on trucks than it has', run(c, 'state.packingLog.every(function(p){ return (+p.shipKg||0)<=(+p.kg||0)+0.5; })') === true); }
{ /* offline (no sign-in token): the sheet saves at once, as before */
  const c = app(); as(c, 'saad'); plan(c); const n0 = ships(c); run(c, 'mpCreate()');
  ok('no server to ask: saved at once, as before', ships(c) === n0 + 1 && !/Checking the latest records/.test(run(c, 'toasts').join())); }

/* ===== reviews of 15 Dec ===== */
{ /* the sheet closed while O2S checked: nothing is saved */
  const c = app(); as(c, 'saad'); plan(c); const n0 = ships(c); online(c, () => JSON.parse(run(c, 'JSON.stringify(dataOnly(state))')));
  run(c, 'mpCreate(); closeModal()'); await flush();
  ok('closed while checking: no truck, and it says so', ships(c) === n0 && /closed or changed while O2S checked the stock\. Nothing was saved\./.test(run(c, 'toasts').join())); }
{ /* another sheet opened over it: nothing is saved */
  const c = app(); as(c, 'saad'); plan(c); const n0 = ships(c); online(c, () => JSON.parse(run(c, 'JSON.stringify(dataOnly(state))')));
  run(c, 'mpCreate(); mpStart(state.orders[0].client)'); await flush();
  ok('a new sheet opened while checking: no truck', ships(c) === n0 && /Nothing was saved/.test(run(c, 'toasts').join())); }
{ /* the server cannot be reached, or answers 401: nothing is saved */
  const c = app(); as(c, 'saad'); plan(c); const n0 = ships(c); online(c, () => ({}));
  c.fetch = () => Promise.reject(new Error('offline')); run(c, 'mpCreate()'); await flush();
  ok('no server: nothing saved, and it says why', ships(c) === n0 && /could not reach the server to check the stock, so nothing was saved/.test(run(c, 'toasts').join()));
  run(c, 'toasts=[]'); c.fetch = () => Promise.resolve({ ok: false, status: 401, json: () => Promise.resolve({}) }); run(c, 'mpCreate()'); await flush();
  ok('a 401 reply (sign-in ended): nothing saved, and it says to sign in again', ships(c) === n0 && /Your sign-in has ended, so nothing was saved/.test(run(c, 'toasts').join()));
  ok('a complaint hold put on a run is a change to that stock', run(c, 'var _s0=nlTkSig(["' + B + '"]); cmpLotHold=function(){ return {c:{no:"C-1"}}; }; var _s1=nlTkSig(["' + B + '"]); cmpLotHold=function(){ return null; }; _s0!==_s1'));
  ok('a merge made meanwhile (our own save) still counts as a change in the truck check (since 2026-12-17d in every mode, D-427)', /if\(_v==='current'\)\{ if\(sigFn\)\{ try\{ return sigFn\(\)===sig0; \}/.test(html));
  ok('the line-fix packing sheet asks again for the next record', /lfForm\.nlAck='';/.test(html));
  run(c, 'toasts=[]; mpForm.truckSize=""; mpCreate()'); await flush();
  ok('a missing field is said at once, before any server check', /truck size/i.test(run(c, 'toasts').join()) && !/Checking the latest records/.test(run(c, 'toasts').join())); }
{ /* at loading: Keep the DC batch pressed while the batch change is checked */
  const c = app(); as(c, 'shoaib'); online(c, () => JSON.parse(run(c, 'JSON.stringify(dataOnly(state))')));
  run(c, 'slForm={dispId:"D1",pick:{rowId:"R1",j:0},lotId:"' + B + '",why:"bags say MAX-Z10507"}; document.getElementById("modalBg").classList.add("open"); truckSwapBatch=function(){ toasts.push("SWAPPED"); };');
  ok('the batch change starts the check', run(c, 'nlTkStart("swap",["D1","R1",0,"' + B + '","bags say MAX-Z10507"])') === true);
  run(c, 'slForm.pick=null'); await flush();
  ok('...Keep the DC batch pressed meanwhile: nothing is changed', !/SWAPPED/.test(run(c, 'toasts').join()) && /Nothing was saved/.test(run(c, 'toasts').join())); }
{ /* a double tap while checking */
  const c = app(); as(c, 'saad'); plan(c); const n0 = ships(c); online(c, () => JSON.parse(run(c, 'JSON.stringify(dataOnly(state))')));
  run(c, 'mpCreate(); mpCreate()'); await flush();
  ok('a second tap while checking is told to wait; 1 truck', ships(c) === n0 + 1 && /Still checking the latest records/.test(run(c, 'toasts').join())); }
{ /* after a refusal the sheet shows the latest figures */
  const c = app(), c2 = app(); as(c, 'saad'); plan(c); run(c2, 'state=ensureState(state)'); raise(c2); wd(c2); as(c2, 'majid'); run(c2, 'nlReverse(state.nlCases[0].id,"' + B + '")'); run(c2, 'applyCorrect()');
  online(c, () => JSON.parse(run(c2, 'JSON.stringify(dataOnly(state))'))); run(c, 'mpCreate()'); await flush();
  const r0 = run(c, 'JSON.stringify(mpForm.orders[0].lines.filter(function(r){ return r.lid===' + JSON.stringify(LID) + '; })[0])');
  ok('refused, and the sheet now offers only what is ready (no hand-picked runs)', /released by the case/.test(run(c, 'toasts').join()) && JSON.parse(r0).rem === Math.round(run(c, 'lineCleared(state.orders[0],state.orders[0].lines[0])')) && JSON.parse(r0).qty <= JSON.parse(r0).rem && !JSON.parse(r0).manual); }
{ /* an old part release of a closed case does not block stock that came back */
  const c = app(); as(c, 'saad'); plan(c); const n0 = ships(c);
  run(c, 'state.nlCases=[{id:"NLold",kind:"notlift",at:"2026-12-01T05:00:00Z",by:{name:"Saad Jamal",user:"saad"},oid:' + JSON.stringify(OID) + ',lid:' + JSON.stringify(LID) + ',po:"22867",client:state.orders[0].client,brand:"Max Zinc",mode:"release",until:"",words:"old case",lots:[{lotId:"' + B + '"}],parts:[],seen:[],sc:null,bags:{at:"2026-12-02T05:00:00Z",by:{name:"Ali Raza"},rows:[]},cancelled:null}]; lotById("' + B + '").partReversed=[{id:"NLPx",kg:10,at:"2026-12-01T06:00:00Z",nl:"NLold"}]; nlHoldMapClear();');
  online(c, () => JSON.parse(run(c, 'JSON.stringify(dataOnly(state))'))); run(c, 'mpCreate()'); await flush();
  ok('a run with an old part release of a closed case still goes on a truck', ships(c) === n0 + 1 && !/released by the case/.test(run(c, 'toasts').join())); }
{ /* a KAM sees his own clients' cases and his own Fix asks */
  const c = app(); raise(c);
  run(c, 'var _o=JSON.parse(JSON.stringify(state.nlCases[0])); _o.id="NLother"; _o.client="Some Other Client"; _o.oid="nope"; _o.lots=[]; state.nlCases.push(_o); state.fixAsks.push({id:"FAother",at:"2026-12-15T05:00:00Z",by:{name:"Saad Jamal",user:"saad",role:"Supply Chain"},type:"line",recId:"x",x:"y",recLabel:"9999 Other",door:"Correct the PO line",doorKey:"value",what:"x",toRole:"CFO",words:"wrong price here",done:null,seenAt:null});');
  as(c, 'tahir'); const all = run(c, 'nlListRows().length');
  as(c, 'ali'); run(c, 'kamOn=function(){ return true; }; kamName=function(){ return "Muhammad Ali"; }; kamKnown=function(){ return true; };');
  const mine = run(c, 'JSON.stringify(nlListRows().map(function(r){ return r.id; }))');
  ok('the COO sees every case and ask; the KAM only his client’s case and none of the others’ asks', all === 3 && mine === JSON.stringify([run(c, 'state.nlCases[0].id')]));
  const card = run(c, 'kamRun(function(){ return nlTodayListCard(); })');
  ok('...and his Today card counts the same, drawn on the full records, and says they are his', /1 open/.test(card) && /Your clients’ customer will not lift cases and the Fix asks you sent/.test(card)); }
{ /* the packing warning ends once Supply Chain keeps the line open; the run records the warning */
  const c = app(); raise(c); run(c, 'packForm={bid:"",brand:"Max Zinc",kg:"",oid:' + JSON.stringify(OID) + ',lid:' + JSON.stringify(LID) + ',shift:"A",incharge:"B"}');
  run(c, 'nlPackGate(packForm,"pack")'); const x = run(c, 'packRowExtras(100,state.orders[0].lines[0],packForm,"2026-12-15")');
  ok('a packing run made after the warning carries the case', x.nlWarned === run(c, 'state.nlCases[0].id'));
  run(c, 'state.nlCases[0].bags={at:"2026-12-15T09:00:00Z",by:{name:"Ali Raza"},rows:[]}; nlHoldMapClear(); packForm.nlAck=""');
  ok('a closed case still warns while the short close is to decide', /will not lift/.test(run(c, 'nlPackGate(packForm,"pack")')));
  run(c, 'state.nlCases[0].sc={how:"keep",why:"COBO may take it",at:"2026-12-15T10:00:00Z",by:{name:"Saad Jamal"}}; packForm.nlAck=""');
  eq('...and stops once Supply Chain keeps the line open', run(c, 'nlPackGate(packForm,"pack")'), ''); }
{ /* the Morning view order panel shows the hold */
  const c = app(); one(c); raise(c); run(c, 'openOrder(' + JSON.stringify(OID) + ')');
  ok('the Morning view order panel says On hold: customer will not lift', /On hold: customer will not lift/.test(run(c, 'document.getElementById("drawer").innerHTML'))); }
ok('the build is 2026-12-15b, with its change log entry', /var BUILD_ID='(?:2026-12-(15[b-z]|1[6-9][a-z]|[23]\d[a-z])|20(?:2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])';/.test(html) && /ver:'2026-12-15b', date:'2026-12-15', title:"Customer will not lift: the order screens, packing, the bags, the list and the truck sheet"/.test(html) && /New on 15 Dec \(2026-12-15b\)/.test(html));
ok('the 1-PO truck sheet and the batch change at loading are checked the same way, after their own checks', /nlTkStart\('disp'\)\) return;[^\n]*\n  const dispId=_uid\('DSP'\)/.test(html) && /if\(!c\)\{ toast\('That batch is no longer free[^\n]*\n  if\(_nlOk!==true&&typeof nlTkStart==='function'&&nlTkStart\('swap'/.test(html));
ok('the packing correction sheets (Add missing packing, Write the packing record) warn the same way', html.indexOf("packConfirmGate(dfForm,'df')||((typeof nlPackGate==='function')?nlPackGate(dfForm,'df'):'')") > -1 && html.indexOf("packConfirmGate(lfForm,'lf')||((typeof nlPackGate==='function')?nlPackGate(lfForm,'lf'):'')") > -1);

})().then(() => { process.exitCode = report('The 7 things left known (2026-12-15b, D-406 to D-410)') ? 1 : 0; }, e => { console.error(e); process.exitCode = 1; });

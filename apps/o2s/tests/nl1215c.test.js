/* BUILD 2026-12-15c. The read and sign brief (D-411), the 3 gaps of 2026-12-15b (D-412) and Vibrant renamed Humi Grow Plus (Vibrant)
   (D-413). Tahir, 15 Dec 2026 (panel; brief text approved "GO AHEAD"); the rename ruled 7 Dec 2026. Runs on PO 22867 Max Zinc's live
   records (fix1211-fixture.json) and the 29 Nov masters, as nl1215a and nl1215b. Run: node nl1215c.test.js */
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

const online = (c, srv) => { run(c, '_token="test"; authHdr=function(){ return {}; }; _rev=1; _baseSnapshot=JSON.parse(JSON.stringify(dataOnly(state)));');
  c.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ rev: 2, data: srv() }) }); };
const copyWith = (c, fn) => () => { const d = JSON.parse(run(c, 'JSON.stringify(dataOnly(state))')); fn(d); return d; };
(async () => {
/* ===== the read and sign brief (D-411) ===== */
{ const c = app(); const b = run(c, 'RS_BRIEFS.filter(function(x){ return x.id==="2026-12-15c"; })[0]');   /* 16f added a later brief */
  eq('the new brief is the last one, 2026-12-15c', b.id + ' | ' + b.title, '2026-12-15c | Fix this, aur customer will not lift');
  eq('who signs it: the roles in the case, the Supply Chain Officer, the CFO and the COO', b.roles.slice().sort().join(), ['KAM','Supply Chain','Warehouse','Supply Chain Officer','QA Inspector','Production Manager','Production','Plant Manager','CFO','COO'].sort().join());
  const parts = r => b.parts.filter(p => p.roles.indexOf(r) > -1).map(p => p.id).join();
  eq('KAM, Supply Chain, Warehouse: parts 1, 2, 4, 6', [parts('KAM'), parts('Supply Chain'), parts('Warehouse')].join(' / '), 'n1,n2,n4,n6 / n1,n2,n4,n6 / n1,n2,n4,n6');
  eq('Supply Chain Officer 1, 4; QA 1, 3; CFO 1', [parts('Supply Chain Officer'), parts('QA Inspector'), parts('CFO')].join(' / '), 'n1,n4 / n1,n3 / n1');
  eq('Production Manager, Production, Plant Manager: 1, 3, 5; COO all', [parts('Production Manager'), parts('Production'), parts('Plant Manager'), parts('COO')].join(' / '), 'n1,n3,n5 / n1,n3,n5 / n1,n3,n5 / n1,n2,n3,n4,n5,n6');
  ok('every part has 1 question with 3 options, the first right, and a why', b.parts.every(p => p.q && p.q.o.length === 3 && p.q.a === 0 && p.q.why && (p.id === 'n6' ? !p.pic : p.pic && p.pic.length)));   /* part 6 has no picture, as approved */
  ok('in the Roman Urdu-English mix, screen names in English', /Fix this<\/b> dabayein/.test(b.parts[0].what[1]) && /Withdraw inspection for a case/.test(JSON.stringify(b.parts[2])));
  as(c, 'aliraza'); const pw = run(c, 'rsWhat(RS_BRIEFS.filter(function(x){ return x.id==="2026-12-15c"; })[0].parts[2]).join(" ")');
  ok('a role sees only its own lines of a shared part (Production: the bags, not the QA withdrawal)', /Bags emptied or relabelled/.test(pw) && !/Withdraw inspection for a case/.test(pw));
  as(c, 'yawar'); run(c, 'state.readSigns=[]');
  ok('the CFO is asked to read and sign it', run(c, 'rsPending()&&RS_BRIEF') === '2026-12-15c' || run(c, 'rsPending()') === true); }

/* ===== moving packed stock onto a case line warns (D-412) ===== */
{ const c = app(); raise(c);
  const w = run(c, 'nlMoveWarn(state.orders[0],state.orders[0].lines[0],"ask")');
  ok('the ask sheet says the customer will not lift the target line, and the move can still be asked', /PO 22867 Max Zinc: the customer said they will not lift this line/.test(w) && /Releasing the stock/.test(w) && /You can still ask for the move/.test(w));
  as(c, 'fahim'); ok('...the approval sheet says it too, and the approver can still approve it', /You can still approve it/.test(run(c, 'nlMoveWarn(state.orders[0],state.orders[0].lines[0],"approve")')));
  as(c, 'saad'); ok('...on the approval sheet, the person who asked is told who approves, not "you can approve"', /The Plant Manager approves the move only if the customer has changed their mind/.test(run(c, 'nlMoveWarn(state.orders[0],state.orders[0].lines[0],"approve")')) && !/You can still approve it/.test(run(c, 'nlMoveWarn(state.orders[0],state.orders[0].lines[0],"approve")')));
  ok('both sheets carry it', /if\(t&&typeof nlMoveWarn==='function'\) h\+=nlMoveWarn\(t\.o,t\.l,'ask'\);/.test(html) && /h\+=nlMoveWarn\(_mt\.o,_mt\.l,'approve'\);/.test(html));
  run(c, 'state.nlCases[0].cancelled={at:"2026-12-15T08:00:00Z",by:{name:"Saad Jamal"},why:"they will lift"}; nlHoldMapClear()');
  eq('no case, no warning', run(c, 'nlMoveWarn(state.orders[0],state.orders[0].lines[0],"ask")'), ''); }

/* ===== a reverse is saved on the latest records (D-412) ===== */
const revSheet = c => { run(c, 'state=ensureState(state)'); raise(c); wd(c); as(c, 'majid'); run(c, 'nlReverse(state.nlCases[0].id,"' + B + '"); document.getElementById("modalBg").classList.add("open")'); };
{ const c = app(); revSheet(c); online(c, copyWith(c, () => {}));
  run(c, 'applyCorrect()'); await flush();
  ok('nothing changed meanwhile: the run is reversed after the check', run(c, 'lotById("' + B + '").reversed') === true && /Checking the latest records/.test(run(c, 'toasts').join())); }
{ const c = app(); revSheet(c); online(c, copyWith(c, d => { d.packingLog.find(p => p.id === B).qaHold = { reason: 'bag seal' }; }));
  run(c, 'applyCorrect()'); await flush();
  ok('the run changed meanwhile: nothing is reversed, and it says to check again', run(c, '!!lotById("' + B + '").reversed') === false && /This packing run changed a moment ago[\s\S]*Nothing was reversed/.test(run(c, 'toasts').join())); }
{ const c = app(); revSheet(c); online(c, copyWith(c, () => {})); c.fetch = () => Promise.reject(new Error('offline'));
  run(c, 'applyCorrect()'); await flush();
  ok('no server: nothing is reversed', run(c, '!!lotById("' + B + '").reversed') === false && /could not reach the server/.test(run(c, 'toasts').join())); }
{ const c = app(); revSheet(c); run(c, 'applyCorrect()');
  ok('signed out (no server to ask): reversed at once, as before', run(c, 'lotById("' + B + '").reversed') === true); }

/* ===== Add shipment record is saved on the latest records (D-412) ===== */
{ const c = app(); run(c, 'state=ensureState(state)'); as(c, 'tahir'); run(c, 'state.screen="datafix"; dfForm={oid:' + JSON.stringify(OID) + ',lid:' + JSON.stringify(LID) + ',qty:"100"}; dfSubmitShipment=function(t){ toasts.push("SAVED "+t); };');
  online(c, copyWith(c, () => {}));
  ok('the check starts for the line’s free runs', run(c, 'nlTkStart("dfship")') === true); await flush();
  ok('...nothing changed: it saves', /SAVED true/.test(run(c, 'toasts').join()));
  run(c, 'toasts=[]'); online(c, copyWith(c, d => { d.packingLog.find(x => x.id === B).qaHold = { reason: 'torn bags' }; }));
  run(c, 'nlTkStart("dfship")'); await flush();
  ok('...the stock changed meanwhile (a QA hold): nothing saved, and it says to check again', !/SAVED/.test(run(c, 'toasts').join()) && /The stock of this line changed a moment ago/.test(run(c, 'toasts').join()));
  run(c, 'toasts=[]; delete lotById("' + B + '").qaHold'); online(c, copyWith(c, () => {})); run(c, 'nlTkStart("dfship"); state.screen="today"'); await flush();
  ok('...the page left while checking: nothing saved', !/SAVED/.test(run(c, 'toasts').join()) && /Nothing was saved/.test(run(c, 'toasts').join()));
  ok('Add shipment record checks after its own checks', /if\(_nlOk!==true&&typeof nlTkStart==='function'&&nlTkStart\('dfship'\)\) return;[^\n]*\n  \/\* 07e \(A4\)/.test(html)); }

/* ===== Vibrant is Humi Grow Plus (Vibrant) (D-413) ===== */
{ const c = app(); const NW = 'Humi Grow Plus (Vibrant)';
  ok('Vibrant is on the 29 Nov product list before', !!run(c, 'state.masters.products.find(function(p){ return p.brand==="Vibrant"; })'));
  run(c, 'productNamesV2(state); productNamesV2(state)');
  const n = run(c, 'JSON.stringify(state.masters.products.filter(function(p){ return p.brand==="Vibrant"||p.brand===' + JSON.stringify(NW) + '; }).map(function(p){ return [p.brand,p.active!==false,p.aka||"",p.base||"",p.form||""]; }))');
  eq('the product list: the new name active with Vibrant’s specification; Vibrant inactive as its old spelling; once only', n, JSON.stringify([['Vibrant', false, NW, run(c, 'state.masters.products.find(function(p){ return p.brand==="Vibrant"; }).base||""'), 'Liquid'], [NW, true, '', run(c, 'state.masters.products.find(function(p){ return p.brand==="Vibrant"; }).base||""'), 'Liquid']]));
  ok('the run is recorded once (masters._namesV2)', run(c, 'state.masters._namesV2.n') >= 2);
  eq('old records find the product: brandCanon', run(c, 'brandCanon("Vibrant")'), NW);
  eq('units: L under both names', run(c, 'unitOf("Vibrant")+" "+unitOf(' + JSON.stringify(NW) + ')'), 'L L');
  ok('pack size from the catalogue under both names', run(c, 'seedPackForBrand("Vibrant")') > 0 && run(c, 'seedPackForBrand(' + JSON.stringify(NW) + ')') === run(c, 'seedPackForBrand("Vibrant")'));
  ok('the CoA generic is found under the new name', !!run(c, 'coaGenericOf(' + JSON.stringify(NW) + ')'));
  const bp = run(c, 'brandsForPack("Potassium Humate Liquid")');
  ok('Pack offers the new name, not Vibrant twice', bp.indexOf(NW) > -1 && bp.indexOf('Vibrant') < 0);
  ok('the new name is packed from Potassium Humate Liquid (the base map and the product list)', run(c, '(SEED.brandMap[' + JSON.stringify(NW) + ']||{}).base') === 'Potassium Humate Liquid' && run(c, 'state.masters.products.find(function(p){ return p.brand===' + JSON.stringify(NW) + '; }).base') === run(c, 'state.masters.products.find(function(p){ return p.brand==="Vibrant"; }).base'));
  run(c, 'state.orders.push({id:"OV",po:"VIB1",client:"VAN",lines:[{id:"OVL1",brand:"Vibrant",base:"Potassium Humate Liquid",ordered:100,packed:0,dispatched:0,pack:20}]})');
  ok('an open Vibrant line is offered when packing the new name', run(c, 'poLinesForBrand(' + JSON.stringify(NW) + ',"2026-12-15")').some(x => x.l.id === 'OVL1'));
  ok('the old name stays on the old line (records are never rewritten)', run(c, 'state.orders.find(function(o){ return o.po==="VIB1"; }).lines[0].brand') === 'Vibrant');
  ok('it runs on every load, after the recipes', /loadBaseRecipesV2\(s\); if\(typeof productNamesV2==='function'\) productNamesV2\(s\);/.test(html)); }

/* ===== after the 2 reviews of 15 Dec: Tahir's panel (1 line 1 name; reports 1 row; 2 brief lines; fairer questions) and the fixes ===== */
{ const c = app(); const NW = 'Humi Grow Plus (Vibrant)'; const b = run(c, 'RS_BRIEFS.filter(function(x){ return x.id==="2026-12-15c"; })[0]');   /* 16f added a later brief */ const P = id => b.parts.find(p => p.id === id);
  ok('brief part 1 tells every role about the rename', P('n1').roles.length === 10 && P('n1').what.some(w => w === 'Vibrant ka naya naam Humi Grow Plus (Vibrant) hai. Purane orders, packing aur trucks par Vibrant hi rehta hai; naye orders naye naam se.'));
  ok('brief part 3 tells every role a part-shipped run is not reversed, and the Production Manager, Plant Manager and COO that a reverse is saved on the latest records',
    P('n3').what.some(w => w === 'Jis run ka kuch hissa truck le gaya ho, woh reverse nahi hota.') && P('n3').what.some(w => w && w.r && w.r.join() === 'Production Manager,Plant Manager,COO' && /Reverse bhi ab latest records par save hota hai/.test(w.t)));
  eq('brief part 5: the 3rd answer is no longer close to the brief’s own advice', P('n5').q.o[2], 'Pack dobara dabayein, KAM ko baad mein bata dein');
  ok('the pictures name their answers as approved: Haan/Nahi, Release/Keep', P('n1').pic[2].yl === 'Haan:' && P('n2').pic[2].yl === 'Release:' && P('n2').pic[2].nl === 'Keep:' && P('n4').pic[2].nl === 'Nahi:' && P('n5').pic[1].yl === 'Haan:');
  const rp = run(c, 'rsPic([{s:"S"},{q:"Q",yl:"Haan:",y:"a",nl:"Nahi:",n:"b"}])');
  ok('rsPic shows the brief’s own answer names, and no empty picture', /Haan: a/.test(rp) && /Nahi: b/.test(rp) && !/Yes/.test(rp) && run(c, 'rsPic([])') === '' && /<b>Yes<\/b> →/.test(run(c, 'rsPic([{q:"Q",y:"a",n:"b"}])')));
  run(c, 'state=ensureState(state); productNamesV2(state)');
  run(c, 'state.orders.push({id:"OV",po:"VIB1",client:"VAN",lines:[{id:"OVL1",brand:"Vibrant",base:"Potassium Humate Liquid",ordered:100,packed:40,dispatched:0,pack:20}]});'
    + 'state.packingLog.push({id:"PKV1",po:"VIB1",lid:"OVL1",brand:"Vibrant",base:"Potassium Humate Liquid",kg:40,date:"2026-12-10",brandBatchNo:"VAN6VB001"});');
  run(c, 'state.batches.push({id:"BVB",batchNo:"KH26901",base:"Potassium Humate Liquid"}); packForm={bid:"BVB",brand:' + JSON.stringify(NW) + ',oid:"OV",lid:"OVL1",brandBatch:"VAN6VB001",packDate:"2026-12-15"}');
  eq('a brand batch number already on Vibrant is the same brand for the new name, not "a different brand"', run(c, 'packBbState().k'), 'info');
  run(c, 'packLineName()'); eq('packing onto an old Vibrant line records the line’s own name (Tahir, 15 Dec)', run(c, 'packForm.brand'), 'Vibrant');
  ok('...and the Pack sheet shows that name in its brand list', run(c, 'packBrandOpts("Potassium Humate Liquid")').indexOf('Vibrant') > -1 && run(c, 'packBrandOpts("Potassium Humate Liquid")').indexOf(NW) > -1);
  run(c, 'packForm={bid:"",brand:"",oid:"",lid:""}'); ok('...with no old line chosen, Pack offers the new name only', run(c, 'packBrandOpts("Potassium Humate Liquid")').indexOf('Vibrant') < 0);
  const BC = e => "(typeof brandCanon==='function'?brandCanon(" + e + "):" + e + ")";
  ok('Pack and the bag number checks compare names through brandCanon (23b: bagBrand)', /brandCanon\(x\)/.test(H.grab('bagBrand')) && /bagBrand\(p\.brand\)!==c/.test(H.grab('bagTakenBy')) && /bagBrand\(p\.brand\)!==c/.test(H.grab('bagKnown')));
  ok('doPack and choosing a PO line both set the line’s own name', html.includes("function doPack(_rb){ if(typeof packLineName==='function') packLineName();") && html.includes("packForm.priceOk=false; if(typeof packLineName==='function') packLineName(); renderPackModal(); }"));
  run(c, 'state.orders.push({id:"OV2",po:"VIB2",client:"VAN",received:"2026-12-01",lines:[{id:"OV2L1",brand:"Vibrant",base:"Potassium Humate Liquid",ordered:100,invoicePrice:500,packed:0,dispatched:0}]})');
  const lp = run(c, 'entryLastPrice("VAN",' + JSON.stringify(NW) + ')');
  ok('the price check of a new-name order finds the last Vibrant price', !!lp && lp.po === 'VIB2');
  run(c, 'state.orders.push({id:"OV3",po:"VIB3",client:"VAN",received:"2026-12-14",lines:[{id:"OV3L1",brand:' + JSON.stringify(NW) + ',base:"Potassium Humate Liquid",ordered:100,packed:0,dispatched:0}]})');
  ok('a moved run keeps its name, so Vibrant stock is not offered for a new-name PO (1 line, 1 name)', !run(c, 'pmvTargets(state.orders.find(function(o){return o.po==="VIB1";}),state.orders.find(function(o){return o.po==="VIB1";}).lines[0])').some(x => x.l.id === 'OV3L1'));
  ok('reports show both names as 1 row (Orders by product, Shipped by product, Morning view)', html.includes('keys[' + BC('l.brand') + ']=l;') && html.includes("by==='product'&&" + BC('l.brand') + '!==k') && html.includes('var bd=' + BC('s.brand') + "||'—';") && html.includes('brand:' + BC('p.brand') + "||'',base:(bById[p.baseBatchId]||{}).base||p.base"));
  const fr = { masters: { products: [{ brand: 'Vibrant', base: 'Potassium Humate Liquid', form: 'Liquid', packs: [20], clients: ['VAN'], active: true }, { brand: NW, base: 'Potassium Humate Liquid', form: 'Powder', clients: [], mapOnly: true, active: true }] } };
  c.__fr = fr; run(c, 'productNamesV2(__fr)');
  ok('a fresh state (the new name first as a map-only entry) gets Vibrant’s specification', fr.masters.products.filter(p => p.brand === NW).length === 1 && fr.masters.products.find(p => p.brand === NW).form === 'Liquid' && !fr.masters.products.find(p => p.brand === NW).mapOnly && fr.masters.products.find(p => p.brand === 'Vibrant').active === false); }
{ const c = app(); run(c, 'state=ensureState(state)'); as(c, 'tahir'); run(c, 'state.screen="datafix"');
  const room = () => { run(c, 'toasts=[]; dfForm={oid:' + JSON.stringify(OID) + ',lid:' + JSON.stringify(LID) + ',qty:"999999",reason:"test",date:"2026-12-15"}; dfReasonOk=function(){ return true; }; dfSubmitShipment()'); const m = /At most ([\d,]+)/.exec(run(c, 'toasts').join()); return m ? +m[1].replace(/,/g, '') : null; };
  const r0 = room(); const d0 = run(c, 'state.orders[0].lines.find(function(l){ return l.id===' + JSON.stringify(LID) + '; }).dispatched');
  as(c, 'saad'); raise(c); as(c, 'tahir'); run(c, 'state.screen="datafix"; nlHoldMapClear()');
  const held = run(c, 'lotsFor(state.orders[0],state.orders[0].lines.find(function(l){ return l.id===' + JSON.stringify(LID) + '; })).reduce(function(a,p){ return a+(nlLotHold(p)?Math.max(0,(+p.kg||0)-(+p.shipKg||0)):0); },0)');
  const r1 = room();
  ok('Add shipment record: "At most" takes off the Kg on a Not lifted hold, and says so', r0 != null && held > 0 && r1 === run(c, '(function(){ var o=state.orders[0], l=o.lines.find(function(x){ return x.id===' + JSON.stringify(LID) + '; }); return Math.max(0,Math.min((+l.packed||0)-' + held + ',(+l.ordered||0))-(+l.dispatched||0)-lineOnTruckKg(o,l)); })()') && r1 < r0 && /Kg is on hold: not lifted by the customer/.test(run(c, 'toasts').join()));
  eq('...and nothing was recorded', run(c, 'state.orders[0].lines.find(function(l){ return l.id===' + JSON.stringify(LID) + '; }).dispatched'), d0);
  ok('its check on the latest records reads the held runs too', /kind==='dfship'\)\{[^\n]*\n    lotsFor\(o2,l2\)\.forEach\(function\(p\)\{ if\(\(\+p\.kg\|\|0\)/.test(html));
  ok('a refusal on a reverse or Add shipment record says what to do on that sheet, not "plan again"', /refTail='The sheet now shows the run as it is: check it before you reverse\.';/.test(html) && /refTail='The page now shows the stock as it is: check it before you save\.';/.test(html) && /nlTkRefusal\(ids,before,refTail\)/.test(html));
  ok('Morning view: a run with no line id is found under the product name', html.includes("old[r.po+'|'+((typeof brandCanon==='function'?brandCanon(r.product):r.product))]"));
  ok('approving a move: a case on the target line is part of what is checked', /nlPackCases\(b\.l\)\.map\(function\(c\)\{ return c\.id\+':'/.test(html)); }

/* 31 Dec 2026 (W3, Option 1): the reverse sheet is opened while the run is free; a truck takes part of it before the save.
   Runs the real applyCorrect, both on the press and after the check on the latest records. */
for (const how of ['applyCorrect()', 'applyCorrect(true)']) {
  const c = app(); run(c, 'state=ensureState(state)'); as(c, 'tahir');
  run(c, 'var a=lotById(' + JSON.stringify(A) + '); state.packingLog.push({id:"RV1",po:a.po,lid:a.lid,brand:a.brand,base:a.base,kg:10,shipKg:0,insKg:0,brandBatchNo:"RV26001",date:"2026-12-15"})');
  const open = () => run(c, 'toasts=[]; var P=lotById("RV1"); P.reversed=false; P.shipKg=0; state.orders.forEach(function(o){ (o.lines||[]).forEach(function(l){ if(l.id===P.lid) l.dispatched=0; }); }); correctForm={type:"packingLot",id:"RV1",op:"REVERSE",reasonCode:"other",reason:"packed by mistake, entered twice",vals:{}}');
  open(); eq(how + ': nothing stops the sheet when it opens', run(c, 'CORRECT_ENTITY.packingLot.blocks(lotById("RV1")).join(" | ")'), '');
  run(c, 'lotById("RV1").shipKg=1; ' + how);
  await new Promise(r => setTimeout(r, 30));
  ok(how + ': a truck took part of the run, so it is not reversed', !run(c, 'lotById("RV1").reversed') && /has been put on a truck/.test(run(c, 'toasts').join()));
  open(); run(c, how); await new Promise(r => setTimeout(r, 30));
  if (how === 'applyCorrect(true)') ok('...and with no truck the same sheet does reverse it', !!run(c, 'lotById("RV1").reversed'));
}

ok('the build is 2026-12-15c or later, with its change log entry', /var BUILD_ID='(?:2026-12-(15[c-z]|1[6-9][a-z]|[23]\d[a-z])|20(?:2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])';/.test(html) && /ver:'2026-12-15c', date:'2026-12-15'/.test(html));
})().then(() => { process.exitCode = report('The brief, the 3 gaps and the rename (2026-12-15c, D-411 to D-413)') ? 1 : 0; }, e => { console.error(e); process.exitCode = 1; });

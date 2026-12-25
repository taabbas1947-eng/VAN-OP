/* BUILD 2026-12-22o (D-459, A19 of the Pending List): 4 small faults.
   1 batches of a truck add up (5.5 + 4.5 showed 11 for 10 asked); 2 Pakistan time on a device set to another country;
   3 a quantity under 0.5 shows; 4 a box whose order was removed on another device closes and says so.
   The whole app is loaded and the real sheets and saves run, in Pakistan, New York and Tokyo time.
   Fails on the build before 22o. Run: node apps/o2s/tests/small1222o.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, report, html } = H; const eq = (g, w, n) => ok(n + (JSON.stringify(g) === JSON.stringify(w) ? '' : '  [got ' + JSON.stringify(g) + ', want ' + JSON.stringify(w) + ']'), JSON.stringify(g) === JSON.stringify(w));
const els = {};
function stub() { const f = function () { return stub(); };
  return new Proxy(f, { get(t, k) { if (k === Symbol.toPrimitive || k === 'toString' || k === 'valueOf') return () => ''; if (k === 'length') return 0; if (k === 'then') return undefined;
    if (k === 'children' || k === 'childNodes') return []; if (k === 'value' || k === 'innerHTML' || k === 'textContent' || k === 'id') return ''; return stub(); }, set() { return true; }, apply() { return stub(); } }); }
function app() {
  const el = id => els[id] || (els[id] = { id, value: '', innerHTML: '', textContent: '', style: {}, dataset: {}, classList: { add() {}, remove() {}, contains: () => false, toggle() {} }, setAttribute() {}, removeAttribute() {}, addEventListener() {}, querySelectorAll: () => [], querySelector: () => null, focus() {}, closest: () => null });
  const doc = new Proxy({}, { get(t, k) { if (k === 'getElementById') return el; if (k === 'querySelectorAll') return () => []; if (k === 'querySelector') return () => null; return stub(); }, set() { return true; } });
  const c = { console: { log() {}, warn() {}, error() {}, info() {} }, Math, JSON, Date, Object, Array, String, Number, Boolean, RegExp, Error, Set, Map, Promise, parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent, Intl, Symbol, WeakMap,
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0, queueMicrotask() {}, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    fetch: () => new Promise(() => {}), navigator: { userAgent: 't', onLine: true }, location: { href: 'http://x/o2s', pathname: '/o2s', search: '', hash: '', reload() {} }, history: { replaceState() {}, pushState() {} }, alert() {}, confirm: () => true, prompt: () => null,
    Blob: function () {}, URL: { createObjectURL: () => '', revokeObjectURL() {} }, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }), getComputedStyle: () => stub(), Chart: function () { return stub(); }, crypto: { randomUUID: () => 'u' + Math.random(), getRandomValues: a => a } };
  c.document = doc; c.window = c; c.self = c; c.globalThis = c; vm.createContext(c);
  const re = /<script(?![^>]*\bsrc=)(?![^>]*id="sysdocData")[^>]*>([\s\S]*?)<\/script>/g; let m; while ((m = re.exec(html))) { try { vm.runInContext(m[1], c); } catch (e) {} }
  vm.runInContext('var __t=[]; save=function(){}; __oldRender=render; render=function(){ _plMemo=null; }; toast=function(x){ __t.push(String(x)); }; TODAY=new Date(); unitOf=function(b){ return /^VL-/.test(String(b))?"L":"Kg"; }; mayRole=function(r,code){ var m={"Finance Desk Officer":["order.create"],"Plant Manager":["po.shortclose_approve"],"Supply Chain":["order.acknowledge","po.shortclose_request","case.notlift_raise","shipment.plan"],"Warehouse":["case.notlift_raise","shipment.plan"],"CFO":["order.create"]}; return r==="COO"||(m[r]||[]).indexOf(code)>-1; };', c);   /* the rights as ticked in the live data of 22 Dec */
  return c; }
const w = app(), run = x => vm.runInContext(x, w), sheet = () => els.modal.innerHTML;
run('mayRole=function(){ return true; }; may=function(){ return true; }; maySign=function(){ return true; }; canEditField=function(){ return true; }');
if (process.argv[2] === 'tz') { const at = Date.parse('2026-12-31T19:30:00Z');   /* 00:30 on 1 Jan 2027 in Pakistan */
  w.Date = class extends Date { constructor(...a) { if (a.length) super(...a); else super(at); } static now() { return at; } };
  run('state={orders:[],batches:[],actionLog:[],masters:{}}; TODAY=new Date(Date.now()+5*3600000)');
  console.log('@@' + JSON.stringify({ off: new Date(at).getTimezoneOffset(), coa: run('coaTS()'), noon: run('labNow().getHours()'), fmt: run("labFmt('2026-12-22T07:05:00Z')"), left: run("trLeftTxt('2026-12-22T09:15:00Z',Date.parse('2026-12-22T08:15:00Z'))"),
    clock: run('qsClockHTML()').replace(/<[^>]+>/g, ' '), po: (run("entryChannel='Cobo'; genPO('')").match(/\d{4}/) || [])[0], qc: run("qcCodeOf({id:'B',base:'Potassium Humate'})").match(/\d{4}/)[0], mfg: run("qcCodeOf({id:'B',base:'Potassium Humate',openedDate:'2026-12-01'})").match(/\d{4}/)[0], fy: run("fyKey('2026-07-01')"), fy2: run("fyKey('2026-06-30T18:30:00Z')"), blank: run("labFmt('')") }) + '@@'); process.exit(0); }
/* 1. batches add up */
const L = (id, kg, x) => Object.assign({ id, po: 'P1', lid: 'L1', brand: 'Enrich', baseBatchNo: 'HG' + id, brandBatchNo: 'VN' + id, kg, insKg: kg, shipKg: 0, date: '2026-12-0' + id.slice(-1), mfgDate: '2026-12-01' }, x || {});
const load = lots => { w.__l = JSON.parse(JSON.stringify(lots)); run("__t.length=0; var __m=(state&&state.masters)||{}; state=Object.assign({},state,{role:'COO',currentUser:{name:'Tahir Abbas',username:'tahir'},orders:[{id:'O1',po:'P1',client:'MAXIM',acknowledged:true,lines:[{id:'L1',brand:'Enrich',base:'Potassium Humate',pack:5,ordered:1000,packed:20,dispatched:0}]}],packingLog:__l,shipments:[],inspections:[],batches:[],productionLog:[],actionLog:[],audit:[]})"); };
const vals = h => [...h.matchAll(/<input type="number"[^>]*value="([\d.]+)"/g)].map(m => +m[1]);
const grabDc = () => { load([L('1', 5.5), L('2', 4.5)]); const x = truck(); let h = ''; w.open = () => ({ document: { write(a) { h += a; }, close() {}, open() {} }, focus() {}, print() {} }); try { run('printDC(state.shipments[0].dispId)'); } catch (e) { h += e.message; } return h || Object.keys(els).map(k => els[k].innerHTML).join(''); };
const O = 'state.orders[0],state.orders[0].lines[0]', sum = a => a.reduce((x, y) => x + y, 0);
load([L('1', 5.5), L('2', 4.5)]);
eq(vals(run('dcPickerBox(state.orders[0],{lid:"L1",brand:"Enrich",qty:10},function(){return "x"},"y")')), [5.5, 4.5], 'the picker shows 5.5 + 4.5 for 10 asked, not 6 + 5');
ok('the take behind it is the stock itself: 5.5 and 4.5', JSON.stringify(run('fifoAlloc(' + O + ',10,"ship")')) === '{"0":5.5,"1":4.5}');
const truck = () => { run("dispForm={oid:'O1',date:evToday(),dest:'Lahore',transportType:'Ex-factory',bilty:'B1',vehicle:'TLA 90',driver:'Akram',driverContact:'03001234567',so:'0',inTransit:true,lines:[{lid:'L1',brand:'Enrich',pack:5,rem:10,qty:10,on:true}]}; saveDispatch(true)"); return run('state.shipments[0]'); };
let t = truck(); ok('the truck is saved: ' + run('__t.join()'), !!t);
eq([t.kg, sum(t.batches.map(b => b.kg))], [10, 10], 'the truck and its batches say the same Kg');
eq(run('state.packingLog.map(function(p){return p.shipKg})'), [5.5, 4.5], 'nothing is left behind on either batch');
load([L('1', 6), L('2', 4)]); t = truck(); eq(t.batches.map(b => b.kg), [6, 4], 'whole Kg: exactly as before');
let bad = 0, back = 0; for (let i = 0; i < 300; i++) { const a = Array.from({ length: 2 + i % 4 }, (_, k) => (5 + (i * 37 + k * 91) % 397) / 10), tot = Math.floor(sum(a) * (i % 2 ? 1 : 0.7));
  load(a.map((x, k) => L('' + (k + 1), x))); run('state.orders[0].lines[0].pack=1');   /* 25b (D-477): a truck takes whole bags, so the size here is 1 Kg */ run("dispForm={oid:'O1',date:evToday(),dest:'Lahore',transportType:'Ex-factory',bilty:'B1',vehicle:'TLA 90',driver:'Akram',driverContact:'03001234567',so:'0',inTransit:true,lines:[{lid:'L1',brand:'Enrich',pack:5,rem:" + tot + ",qty:" + tot + ",on:true}]}; saveDispatch(true)");
  t = run('state.shipments[0]'); if (!t || Math.abs(sum(t.batches.map(b => b.kg)) - t.kg) > 0.002 || t.kg !== tot) bad++;
  run('_releaseShip(' + O + ',state.shipments[0].batches)'); if (run('state.packingLog.some(function(p){return Math.abs(p.shipKg)>0.0011})')) back++; }
eq([bad, back], [0, 0], '300 trucks of batches with part Kg: the batches add up to the truck, and a cancelled truck puts back exactly what was taken');
load([L('1', 5.5, { insKg: 0 }), L('2', 4.5, { insKg: 0 })]); run('openPackInspect("O1","L1")'); ok('Inspect packed lot shows 5.5 + 4.5 as well', /5\.5 Kg/.test(sheet()) && /4\.5 Kg/.test(sheet()));   /* 25c (D-478): text, no boxes */
/* 2. Pakistan time on any device */
const cp = require('child_process'); const zone = z => { const o = cp.spawnSync(process.execPath, [__filename, 'tz'], { env: Object.assign({}, process.env, { TZ: z }), encoding: 'utf8' }); const m = /@@(.*)@@/.exec(o.stdout || ''); return m ? JSON.parse(m[1]) : { err: (o.stderr || '').slice(0, 300) }; };
const want = { fy: '2026-27', fy2: '2025-26', coa: '2027-01-01 00:30', noon: 0, fmt: 'Tue 22 Dec 12:05', po: '2701', qc: '0127', mfg: '1226', blank: '' };
['Asia/Karachi', 'America/New_York', 'Asia/Tokyo'].forEach(z => { const g = zone(z); if (z !== 'Asia/Karachi') ok(z + ': the device really is on another time', g.off !== undefined && g.off !== -300);
  Object.keys(want).forEach(k => eq(g[k], want[k], z + ': ' + k)); ok(z + ': time left on the truck and the top clock', /2:15 PM$/.test(g.left || '') && /Fri 1 Jan\s*00:30/.test(g.clock || '')); });
{ const H2 = grabDc(); ok('the printed DC shows 5.5 and 4.5, not 6 and 5', /5\.5/.test(H2) && /4\.5/.test(H2) && !/>6<\/td><td[^>]*>VN1/.test(H2)); }
load([L('1', 0.4), L('2', 9.6)]); t = truck(); eq(t.batches.map(b => b.kg), [9.6], 'a crumb the picker does not show (0.4 Kg) is not put on the DC');
load([L('1', 5.5), L('2', 4.5)]); truck(); run('cancelShip(state.shipments[0].dispId,{k:"plan",t:"The customer changed the plan"})'); eq([run('state.packingLog.map(function(p){return p.shipKg})'), run('lineCleared(' + O + ')')], [[0, 0], 10], 'cancelling the truck gives all 10 Kg back at once');
{ load([L('1', 5.5), L('2', 4.5), L('3', 20)]); const x = truck(); run("shipRowsOf(state.shipments[0].dispId).forEach(function(r){ r.scReview=null; r.gatePass=''; r.stage='loading'; r.dcStatus='approved'; }); slCanChange=function(){ return true; }; __t.length=0; truckSwapBatch(state.shipments[0].dispId,state.shipments[0].id,0,'3','bags differ',true)");
  eq(run('state.shipments[0].batches.map(function(b){return b.kg})'), [5.5, 4.5], 'a batch changed at loading keeps its exact Kg on the DC'); eq(run('state.packingLog.map(function(p){return p.shipKg})'), [0, 4.5, 5.5], '...and the runs say the same');
  run('cancelShip(state.shipments[0].dispId,{k:"plan",t:"The customer changed the plan"})'); eq(run('state.packingLog.map(function(p){return p.shipKg})'), [0, 0, 0], '...and a cancel gives all of it back'); }
{ load([L('1', 5.5), L('2', 4.5)]); eq([run("lotTyped('1','5.5')"), run("lotTyped('1','3.4')"), run("lotTyped('1','-2')")], [5.5, 3, 0], 'all that is ready on a run can be typed as shown (5.5); any other typed quantity is whole Kg'); }
/* 3. under 0.5 */
eq([0.3, 0.25, -0.3, 0.497, 0.004, 1e-9, -1e-9, 0, 0.5, 1.4, 1234.6].map(x => run('fmt(' + x + ')')), ['0.3', '0.25', '-0.3', '0.5', '0', '0', '0', '0', '1', '1', '1,235'], 'fmt: under 0.5 as it is; a rounding remainder stays 0; the rest as before');
/* 4. the order went while the box was open */
const GONE = /Nothing was saved: this order, product or batch is no longer in O2S/;
const gone = (n, open, act) => { load([]); run(open); run('state.orders=[]; __t.length=0; closeModal=function(){ __closed=1; }; var __closed=0'); let e = ''; try { run(act); } catch (x) { e = x.message; } ok(n + (e ? ' [' + e + ']' : ''), !e && GONE.test(run('__t.join()')) && run('__closed') === 1); };
gone('raw material check, redraw', "rmForm={oid:'O1',lid:'L1'}", 'renderRMModal()');
gone('raw material check, save', "rmForm={oid:'O1',lid:'L1',outcome:'full'}", 'rmSubmit()');
gone('raw material received, save', "rmRcvForm={oid:'O1',lid:'L1'}", 'rmReceiveSubmit()'); gone('raw material received, redraw', "rmRcvForm={oid:'O1',lid:'L1'}", 'renderRMReceive()');
gone('Pack, redraw', "pqForm={oid:'O1',lid:'L1'}", 'renderProdQty()'); gone('Pack, save', "pqForm={oid:'O1',lid:'L1',qty:5}", 'submitProdQty()');
gone('Inspect packed lot, save', "packInspForm={oid:'O1',lid:'L1',alloc:{},marks:[]}", 'savePackInspect()'); gone('Plan the truck, save', "dispForm={oid:'O1',lines:[]}", 'saveDispatch(true)');
gone('a field edited in place', '1', "editField('O1','L1','committed','2026-12-30')"); gone('Pack from a batch that went', '1', "openPack('NONE')");
load([]); run("state.orders[0].lines=[]; __t.length=0; pqForm={oid:'O1',lid:'L1',qty:5}; submitProdQty()"); ok('the product alone went (a corrected order)', GONE.test(run('__t.join()')));
/* 5. Guide, change log, documentation */
ok('Guide, change log and D-459', /<h2>Times and small quantities<\/h2>/.test(H.grab('guideHow')) && /ver:'2026-12-22o'/.test(html) && html.indexOf('"id":"D-459"') > -1);
process.exitCode = report('4 small faults (2026-12-22o)') ? 1 : 0;

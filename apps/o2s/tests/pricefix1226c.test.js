/* BUILD 2026-12-26c (D-486, R-092). Tahir, 26 Dec 2026, option 2: a corrected invoice price shows what it changes, and Finance answers for each DC
   that had already left. The whole app is loaded and the real sheets run; names and numbers are invented.
   Fails on the 26b build. Run: node apps/o2s/tests/pricefix1226c.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, eq, report, html } = H;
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
  vm.runInContext('var __t=[]; save=function(){}; __oldRender=render; render=function(){ _plMemo=null; }; toast=function(x){ __t.push(String(x)); }; TODAY=new Date(); unitOf=function(b){ return /^VL-/.test(String(b))?"L":"Kg"; }; mayRole=function(r,code){ var m={"Finance Desk Officer":["order.create"],"Supply Chain":["order.acknowledge","po.shortclose_request","case.notlift_raise","shipment.plan"],"Warehouse":["case.notlift_raise","shipment.plan"],"CFO":["order.create"]}; return r==="COO"||(m[r]||[]).indexOf(code)>-1; };', c);   /* the rights as ticked in the live data of 22 Dec */
  return c; }
(async () => { try {
const w = app(), run = x => vm.runInContext(x, w), $ = id => w.document.getElementById(id);
const today = run('evToday()'), ago = n => { const d = new Date(today + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };
const line = (id, brand, ord, packed, x) => Object.assign({ id, brand, base: brand, pack: 1, ordered: ord, produced: packed, packed, dispatched: 0, delivered: 0, invoicePrice: 1321.9, rmCheck: ago(40), rmStatus: 'full', rmReady: ago(40), committed: '2099-01-01' }, x || {});
const order = (id, po, client, lines, x) => Object.assign({ id, po, client, channel: 'Distributor', received: ago(30), acknowledged: true, ackDate: ago(30), promised: '2099-01-01', erpSo: 'SAL-ORD-2026-00001', lines }, x || {});
const U = { ismail: ['Finance Desk Officer', 'Muhammad Ismail'], yawar: ['CFO', 'Yawar Hussain'], saad: ['Supply Chain', 'Saad Jamal'], shoaib: ['Warehouse', 'Muhammad Shoaib'], fahim: ['Plant Manager', 'Fahim Asghar'], tahir: ['COO', 'Tahir Abbas'] };
const as = u => { w.__r = U[u][0]; w.__u = U[u][1]; w.__n = u; run('state.role=__r; state.currentUser={name:__u,username:__n,role:__r}; __t.length=0; _plMemo=null;'); };
const load = (st, u) => { w.__st = JSON.parse(JSON.stringify(st)); run("var __k=state; state=Object.assign({},__k,{orders:[],batches:[],packingLog:[],shipments:[],inspections:[],productionLog:[],shiftEntries:[],prs:[],poMoves:[],nlCases:[],audit:[],corrections:[],actionLog:[]},__st); entryFixReset();"); as(u); };
const jobs = l => JSON.parse(run('JSON.stringify(actionItems().filter(function(x){return x.label===' + JSON.stringify(l) + '}).map(function(x){return {role:x.role,also:x.alsoRoles||[],not:x.notWho||[],what:x.what,esc:acEscalation(x),d:(actTiming(x)||{}).days}}))'));
const said = () => run("__t.join(' | ')"), sheet = () => els.modal.innerHTML, O = i => JSON.parse(run('JSON.stringify(state.orders[' + i + '])'));

const NAME = 'A corrected price and the invoices (2026-12-26c)';
if (run('typeof prJobs') === 'undefined') { ok('O2S has the job', false); report(NAME); process.exit(1); }
const plain = h => String(h).replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(), txt = () => plain(sheet());
U.fin = ['Finance', 'Fin Desk']; const eqj = (n, g, x) => eq(n, JSON.stringify(g), JSON.stringify(x));
const T = (id, dc, kg, x) => Object.assign({ id, dispId: 'D' + dc, dc: String(dc), po: '711', lid: 'L1', brand: 'Basic', kg, dispatch: ago(9), approvedDate: ago(9), dispCounted: true, stage: 'delivered' }, x || {});
const L = (x) => line('L1', 'Basic', 100000, 18580, Object.assign({ invoicePrice: 475, pack: 10, invoicePack: 4750, printPrice: 0 }, x || {}));
const S1 = (x, sh) => ({ priceFixes: [], priceAnswers: [], invoiceTicks: [], orders: [order('O1', '711', 'RUDOLF', [L()], Object.assign({ fedMode: 'Exclusive', subtotal: 47500000, fedAmount: 2375000, grandTotal: 49875000 }, x || {})), order('O2', 'RUD33', 'RUDOLF', [line('L9', 'Basic', 5000, 0, { invoicePrice: 430 })], { fedMode: 'Exclusive', received: ago(90) })],
  shipments: sh || [T('S1', 5339, 10000), T('S2', 5346, 6000), T('S3', 5349, 2000), T('S4', 5349, 580), T('S5', 5400, 900, { dispCounted: false, stage: 'loading' }), T('S6', 5401, 900, { voided: true })] });
const st = () => JSON.parse(run('JSON.stringify({f:state.priceFixes||[],a:state.priceAnswers||[],o:state.orders[0],c:(state.corrections||[]).length})'));
let asked = []; w.confirm = m => { asked.push(m); return w.__yes !== false; };
const fix = (v, u, only) => { as(u || 'tahir'); run("openCorrect('orderLine','L1'" + (only ? ",['invoicePrice']" : '') + ")"); run("correctForm.vals.invoicePrice=" + JSON.stringify(String(v)) + "; correctForm.reasonCode='customer'; correctForm.reason='Rudolf sent an amended PO'; renderCorrect()"); const t = txt(); run('applyCorrect()'); return t; };
const job = () => jobs('Corrected price'), open = u => { as(u || 'ismail'); run("prOpen('O1')"); return txt(); };

/* limits */
for (const v of ['0', '-5', '', 'abc']) { load(S1(), 'tahir'); const t = fix(v); ok('"' + v + '" is refused, and the sheet says so', /The price must be more than 0/.test(t) && /must be more than 0\. Nothing was saved/.test(said()) && st().o.lines[0].invoicePrice === 475 && !st().f.length && !st().c); }
{ load(S1(), 'tahir'); run("openCorrect('orderLine','L1'); correctForm.vals.printPrice='-1'; correctForm.reasonCode='price'; correctForm.reason='a wrong print price'; applyCorrect()"); ok('a print price below 0 is refused', /cannot be less than 0/.test(said()) && st().o.lines[0].printPrice === 0); }
{ load(S1({ foc: true }), 'tahir'); run("openCorrect('orderLine','L1')"); ok('free of charge: the price is locked', /free of charge order\. It has no invoice price/.test(txt())); }
{ load(S1(), 'tahir'); run("state.orders[0].lines[0].invoicePrice=0; setLineInvoice('O1','L1','-5')"); ok('no minus price on Sales & Budget', st().o.lines[0].invoicePrice === 0); run("bulkPrice={L1:'-5'}; saveBulkPricing()"); ok('...nor on Set invoice prices', st().o.lines[0].invoicePrice === 0 && /less than 0/.test(said())); }
{ load(S1(), 'tahir'); asked = []; w.__yes = false; fix('4.65'); ok('far below the last one: asked once more, No saves nothing', asked.length === 1 && /Is PKR 4\.65 per Kg right for Basic\? The last price was PKR 430 before FED\. The new price is less than half of that\./.test(asked[0]) && st().o.lines[0].invoicePrice === 475); w.__yes = true; run('applyCorrect()'); ok('...Yes saves it', st().o.lines[0].invoicePrice === 4.65);
  load(S1(), 'tahir'); asked = []; fix('861'); ok('more than double: asked', asked.length === 1 && /more than double/.test(asked[0])); load(S1(), 'tahir'); asked = []; fix('860'); ok('exactly double: not asked', !asked.length); }

/* what the sheet shows */
{ load(S1(), 'tahir'); const t = fix('465'); ok('the last price, and how far', /Last price to this customer: PKR 430 per Kg before FED, PO RUD33, /.test(t) && /The new price is 8\.1% above it\. Look at the customer’s PO again/.test(t)); ok('the total', /Order total, with FED: PKR 49,875,000 → PKR 48,825,000/.test(t));
  ok('the trucks that left, not the one loading and not the voided one', /3 DCs have already left with this product\. They carry 18,580 Kg\. At the new price: PKR 195,090 less, with FED\. Finance will be asked about them/.test(t)); ok('saved, and it says who is asked', /Saved\. Finance is asked about 3 DCs that left before\./.test(said()));
  const s = st(); eqj('the correction is kept', [s.f.length, s.f[0].from, s.f[0].to, s.f[0].by.name, s.f[0].reason, s.f[0].dcs.map(d => d.dc), s.o.grandTotal, s.c], [1, 475, 465, 'Tahir Abbas', 'Rudolf sent an amended PO', ['5339', '5346', '5349'], 48825000, 1]); }
{ load(S1({ fedMode: 'Inclusive', grandTotal: 47500000 }), 'tahir'); const t = fix('465'); ok('FED in the price: compared before FED, and the difference is not taxed twice', /The new price is PKR 442\.86 before FED, 3% above it/.test(t) && /PKR 185,800 less, with FED/.test(t) && !/PO again/.test(t)); }
{ load(S1({ fedMode: 'None' }), 'tahir'); ok('no FED: it does not speak of FED', /PKR 185,800 less\. Finance/.test(fix('465'))); }
{ load(S1({}, []), 'tahir'); ok('no truck left: a note', /No truck has left with this product\. Finance gets a note to read/.test(fix('465', 'yawar', 1)) && /Save the new price/.test(sheet())); }

/* the job */
{ load(S1(), 'tahir'); fix('465'); const j = job(); ok('1 job, for the Finance Desk Officer, with no price in it', j.length === 1 && j[0].role === 'Finance Desk Officer' && j[0].what === 'PO 711, Basic: the price was corrected. 3 DCs left before that' && !/PKR|465/.test(j[0].what)); eqj('nobody else yet', j[0].esc, null);
  run("state.priceFixes[0].at=" + JSON.stringify(ago(5) + 'T05:00:00Z')); ok('after 3 days the CFO too', /CFO/.test(JSON.stringify(job()[0].esc)));
  const t = open(); ok('the sheet', /PO 711: the price was corrected/.test(t) && /the price is now PKR 465 per Kg, it was PKR 475/.test(t) && /Changed by Tahir Abbas/.test(t) && /DC 5339 ?, 10,000 Kg/.test(t) && /PKR 105,000 less/.test(t) && /DC 5349 ?, 2,580 Kg/.test(t) && /PKR 27,090 less/.test(t));
  run('prSave()'); ok('nothing pressed: nothing saved', /Press 1 answer/.test(said()) && !st().a.length); run("prPick(0,'fixed'); prPick(1,'stay')"); ok('the button counts', /Save 2 of 3/.test(txt())); run('prSave()'); ok('stays: it needs why', /DC 5346: write why/.test(said()) && !st().a.length);
  run("prForm.why[prForm.K[1].k]='Rudolf agreed <b>'; prSave()"); ok('2 saved, 1 waits', st().a.length === 2 && job()[0].what.includes('1 DC left') && /1 DC still to answer/.test(said())); open(); run("prPick(0,'none'); prSave()"); ok('all answered: no job', !job().length && st().a.length === 3);
  for (const [u, back] of [['tahir', false], ['yawar', true], ['fin', true], ['ismail', true]]) { as(u); const h = run('prCardHTML()'); ok(u + ' sees the answers', /3 answered/.test(plain(h)) && /Invoice stays as it is: “Rudolf agreed <b>”/.test(plain(h).replace(/&lt;/g, '<').replace(/&gt;/g, '>')) && !/agreed <b>/.test(h) && /Answer again/.test(h) === back); }
  as('saad'); ok('Supply Chain does not', run('prCardHTML()') === '' && (run("prOpen('O1')"), /This job is for/.test(said())));
  as('ismail'); run("prBack(state.priceFixes[0].id,'D5339','5339')"); ok('answer again: the job is back, the old answer stays on file', job().length === 1 && st().a.length === 4 && st().a[0].a === 'fixed'); }
{ load(S1(), 'tahir'); fix('465'); open('tahir'); ok('the COO can look, not answer', / disabled/.test(sheet()) && !/prSave\(/.test(sheet())); run("prForm.a[prForm.K[0].k]='fixed'; prSave()"); ok('...', !st().a.length); }
{ load(S1({}, []), 'tahir'); fix('465'); ok('no truck: a job to read', /No truck had left\. Read it$/.test(job()[0].what)); ok('...', /I have read it/.test(open())); run('prSave()'); ok('read: done', !job().length && st().a[0].a === 'read'); }
{ const s = S1(); load(s, 'tahir'); run("state.invoiceTicks=[{id:'I1',key:'D5339|711',kind:'tick',taxInv:'STI-77',at:'2026-12-20T05:00:00Z',by:'x'}]"); fix('465'); const t = open(); ok('marked invoiced: the number is shown, Not invoiced yet is not offered', /sales tax invoice STI-77/.test(t) && (t.match(/Not invoiced yet/g) || []).length === 2);
  run("prPick(1,'none'); state.invoiceTicks.push({id:'I2',key:'D5346|711',kind:'tick',taxInv:'STI-78',at:'2026-12-21T05:00:00Z',by:'x'}); prSave()"); ok('marked meanwhile: asked again', /has just been marked invoiced/.test(said()) && !st().a.length); }

/* corrected again */
{ load(S1(), 'tahir'); fix('4.65'); fix('465'); ok('corrected twice before the answer: against the price of the invoice', job().length === 1 && /now PKR 465 per Kg, it was PKR 475/.test(open()) && /PKR 105,000 less/.test(txt())); fix('475'); ok('back to the first price: nothing to ask', !job().length); }
{ load(S1(), 'tahir'); fix('465'); open(); run("prPick(0,'fixed'); prPick(1,'stay'); prForm.why[prForm.K[1].k]='agreed so'; prPick(2,'none'); prSave()"); run("state.shipments.push(" + JSON.stringify(T('S9', 5500, 1000)) + ")"); fix('470'); const t = open(); ok('corrected after the answers: each DC against its own invoice', /DC 5339 ?, 10,000 Kg.{0,30}PKR 52,500 more/.test(t) && /DC 5346 ?, 6,000 Kg.{0,30}It was PKR 475\. PKR 31,500 less/.test(t) && /DC 5500 ?, 1,000 Kg.{0,30}PKR 5,250 more/.test(t)); }
{ load(S1({}, []), 'tahir'); fix('465'); fix('475'); ok('no truck, and back again: nothing to read', !job().length); }
{ load(S1(), 'tahir'); fix('465'); run("state.shipments.forEach(function(s){ if(s.dc==='5349') s.voided=true; })"); ok('a DC that is no longer on the PO is not asked', job()[0].what.includes('2 DCs')); run("state.shipments.forEach(function(s){ s.voided=true; })"); ok('...none left: it is read', /Read it/.test(job()[0].what)); }
{ load(S1(), 'tahir'); fix('465'); open(); run("prPick(0,'fixed'); state.orders[0].lines[0].invoicePrice=460; prSave()"); ok('the price changed under the sheet: nothing saved', /has just changed/.test(said()) && !st().a.length); }

/* the review of 26 Dec */
{ load(S1(), 'tahir'); run("dfForm={oid:'O1'}; state.dataFixEnabled=true"); const src = String(run('dfSubmitCorrect')); ok('the page Correct a record does not write the invoice price itself', !/'invoicePrice'/.test(src) && !/cl_invoicePrice/.test(html.replace(/SYSDOC_DATA=.*/, '')) && /openCorrect\('orderLine','\$\{nlJ\(l\.id\)\}',\['invoicePrice'\]\)/.test(html)); }
{ load(S1(), 'tahir'); fix('465'); open(); run("prPick(0,'fixed'); prPick(1,'fixed'); prPick(2,'none'); prSave()"); run("state.shipments.forEach(function(s){ s.voided=true; })"); ok('answered, and the trucks came back later: the job does not return', !job().length); }
{ load(S1(), 'tahir'); fix('465'); run("state.shipments.forEach(function(s){ s.voided=true; })"); ok('not answered, and the DCs are no longer on the PO: it does not say that no truck had left', /The DCs that had left are no longer on this PO\. Read it/.test(job()[0].what)); const t = open(); ok('...the sheet names them, and shows no help about buttons that are not there', /DC 5339, 5346, 5349 had left with this product, but are no longer on this PO\. If one of them was invoiced on this PO, check that invoice/.test(t) && !/No truck had left/.test(t) && !/New for you/.test(t)); run('prSave()'); ok('...read: done', !job().length); }
{ load(S1(), 'tahir'); fix('465'); as('tahir'); const t = fix('475'); ok('back to the old price: it does not promise a job', /already at this price\. Finance is not asked/.test(t) && /There is nothing for Finance to do/i.test(said()) && !job().length); }
{ load(S1(), 'tahir'); fix('4.65'); const t = fix('465'); ok('a slip put right: the amount is against the invoices', /PKR 195,090 less, with FED/.test(t) && !/8,980,968/.test(t)); }
{ load(S1(), 'tahir'); fix('465'); eqj('it cannot be deferred', run("nlNoDefer(actionItems().filter(function(x){return x.label==='Corrected price'})[0])"), true); }
{ load(S1(), 'tahir'); fix('465'); run("state.priceFixes[0].at='2027-01-05T05:00:00.000Z'"); open(); run("prPick(0,'fixed'); prSave()"); run("state.priceAnswers[0].at='2027-01-06T05:00:00.000Z'"); as('ismail'); run("prBack(state.priceFixes[0].id,'D5339','5339')"); ok('a clock that is behind: Answer again still counts', st().a[1].a === 'back' && st().a[1].at > '2027-01-06T05:00:00.000Z' && job()[0].what.includes('3 DCs')); fix('470'); ok('...and a new correction still comes last', st().f[1].at > '2027-01-05T05:00:00.000Z'); }
{ load(S1(), 'tahir'); fix('465'); run("state.priceFixes[0].at=" + JSON.stringify(ago(20) + 'T05:00:00Z')); open(); run("prPick(0,'fixed'); prPick(1,'fixed'); prPick(2,'fixed'); prSave()"); as('ismail'); run("prBack(state.priceFixes[0].id,'D5339','5339')"); eqj('taken back today: the 3 days start today', job()[0].esc, null); }
{ load(S1(), 'tahir'); fix('465'); run("state.priceFixes.push({id:'PFY',oid:'O1',lid:'L1',po:'711',brand:'Basic',from:475,to:470,at:'2099-01-01T00:00:00Z',by:{name:'Yawar Hussain'},code:'price',reason:'typed by the CFO',dcs:state.priceFixes[0].dcs})"); const t = open(); ok('2 people at once: the name and reason of the price that stands', /now PKR 465/.test(t) && /Changed by Tahir Abbas/.test(t) && !/Yawar/.test(t)); run("prPick(0,'fixed'); prSave()"); ok('...and the answer keeps that price', st().a[0].price === 465); }
{ load(S1(), 'tahir'); fix('465'); open(); run("prPick(0,'stay'); prForm.why[prForm.K[0].k]='agreed at 475'; prSave()"); ok('the reason is not in the activity log', !/agreed at 475/.test(run("JSON.stringify(state.actionLog||[])"))); fix('470'); ok('the earlier answer is shown at the next correction', /Answer to the price before: Invoice stays as it is: “agreed at 475”/.test(open())); }
{ load(S1(), 'tahir'); fix('465'); open(); run("prPick(0,'fixed'); state.priceAnswers.push({id:'PX',fid:state.priceFixes[0].id,disp:'D5339',a:'stay',why:'the CFO said so',at:'2026-12-26T05:00:00Z',by:{name:'Y'}}); prSave()"); ok('another person answered under the sheet: nothing of mine is saved over it', /has just changed/.test(said()) && st().a.length === 1); }
{ load(S1({}, []), 'tahir'); fix('465'); open(); ok('nothing to look up: no help about invoices', !/New for you/.test(txt())); run('prSave()'); ok('a note that was read is not the first real answer', /Corrected price read for PO/.test(run("JSON.stringify(state.actionLog||[])"))); }

/* the latest records are looked at first */
{ const slow = async (ans, mid) => { load(S1(), 'tahir'); w.__ans = ans; run("nlTkCanFetch=function(){return true;}; tinyFresh=async function(){ " + (mid || '') + " return __ans; }; $('modalBg').classList.contains=function(){return true;};"); fix('465'); await new Promise(r => setImmediate(r)); await new Promise(r => setImmediate(r)); return said(); };
  await slow(true); ok('the server answers: saved', st().o.lines[0].invoicePrice === 465); ok('no server: not saved, and it says so', /could not reach the server\. The price was not changed\./.test(await slow(false)) && st().o.lines[0].invoicePrice === 475);
  ok('a truck left meanwhile: read it again', /have just changed\. Read the sheet again/.test(await slow(true, "state.shipments.push(Object.assign({},state.shipments[0],{id:'S8',dispId:'D9',dc:'9'}));")) && st().o.lines[0].invoicePrice === 475); 
  await slow(true, "correctForm.vals.invoicePrice='4.65';"); ok('the price typed over while it checks: not saved', /You changed the price while O2S checked/.test(said()) && st().o.lines[0].invoicePrice === 475);
  ok('signed out: it says so', /You are signed out\. Sign in again\. The price was not changed/.test(await slow(false, "tinyFresh.why='signedout';")));
  await slow(true); open(); run("prPick(0,'fixed'); tinyFresh=async function(){ state.priceAnswers.push({id:'PZ',fid:state.priceFixes[0].id,disp:'D5339',a:'stay',why:'the CFO said so',at:new Date().toISOString(),by:{name:'Y'}}); return true; }; prSave()"); await new Promise(r => setTimeout(r, 5)); ok('an answer of another person comes in with the latest records: not saved over', /has just changed/.test(said()) && st().a.length === 1); }

/* names */
ok('build, Guide, rule, documentation', /<h3>When a price is corrected<\/h3>/.test(html) && /'When a price is corrected':'R-092'/.test(html) && /"D-486"/.test(html) && !/priceFixes[^\n]{0,40}splice/.test(html));
ok('the people who are told', run("['Finance Desk Officer','CFO','Finance'].every(function(r){ return CHANGE_NOTES.filter(function(n){return n.id==='2026-12-26c'})[0].to[r]; })"));
{ const nr = require('fs').readFileSync(require('path').join(__dirname, '../notify-routes.js'), 'utf8'); ok('the phone alert knows the job', /'Corrected price': \['Finance Desk Officer'\]/.test(nr) && /'Corrected price': 'CFO'/.test(nr)); }
/* 31l (W9): a line that holds no price per pack is not shown as 0 */
eq('no saved pack price: price per Kg/L times pack', run('linePackPrice({invoicePrice:520,pack:20})'), 10400);
eq('a saved pack price is kept as typed', run('linePackPrice({invoicePrice:333.3333,pack:3,invoicePack:1000})'), 1000);
eq('an out-of-date saved pack price is not shown', run('linePackPrice({invoicePrice:520,pack:20,invoicePack:10000})'), 10400);
eq('free of charge: 0', run('linePackPrice({invoicePrice:520,pack:20},{foc:true})'), 0);
eq('no price, or no pack size: 0', run('[linePackPrice({pack:20}),linePackPrice({invoicePrice:520}),linePackPrice(null)].join()'), '0,0,0');
ok('the PO Confirmation and the report use it', /fmt\(linePackPrice\(l,o\)\)/.test(html) && /pricepack:linePackPrice\(l,o\),/.test(html));
/* 31m (W9b): the printed totals follow the lines, not a saved total left behind */
{ let doc = ''; w.__pd = h => { doc = h; }; as('tahir'); run("__rp=printDoc; printDoc=function(t,h){ window.__pd(h); };");
  const put = x => run("state.orders=[Object.assign({id:'OT',po:'T-1',client:'RUDOLF',fedMode:'Exclusive',subtotal:100,fedAmount:5,grandTotal:105,lines:[{id:'a',brand:'Basic',ordered:10,pack:10,invoicePrice:20},{id:'b',brand:'Basic',ordered:10,pack:10,invoicePrice:30}]}," + JSON.stringify(x || {}) + ")]; printPO('T-1');");
  put(); ok('grand total is the lines plus FED', />525</.test(doc) && !/>105</.test(doc));
  eq('the saved order is not changed', run('state.orders[0].grandTotal'), 105);
  put({ fedMode: 'Inclusive' }); ok('FED inclusive: the lines are the grand total', />500</.test(doc) && />476</.test(doc));
  put({ foc: true }); ok('free of charge prints no totals, as before', !/Grand total/.test(doc));
  put({ lines: [{ id: 'a', brand: 'Basic', ordered: 10, pack: 10 }] }); ok('no priced line: the saved total stays', />105</.test(doc));
  run('printDoc=__rp'); }
report(NAME); } catch (e) { console.log(e.stack); process.exit(1); } })();

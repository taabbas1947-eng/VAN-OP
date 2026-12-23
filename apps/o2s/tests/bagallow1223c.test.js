/* BUILD 2026-12-23c (D-463, R-073). Tahir, 23 Dec: the Production Manager, option 1. Bags that really carry the number of another base batch
   (VB26003 on VL-Boron from VLB26003): the packer asks from the Pack sheet, the Production Manager allows it once with a reason, the number
   is then a button for that brand from that base batch. The whole app is loaded and the real sheets run.
   Stops on the build before 23c. Run: node apps/o2s/tests/bagallow1223c.test.js */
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
  vm.runInContext('var __t=[]; save=function(){}; render=function(){ _plMemo=null; }; toast=function(x){ __t.push(String(x)); }; mayRole=function(){ return true; }; nlTkStart=function(){ __tk=(typeof __tk==="undefined"?0:__tk)+1; return false; }; state=Object.assign(state||{},{masters:{shifts:["Morning"],incharges:["Faisal Nadeem"]},role:"Production",currentUser:{name:"J N",username:"jawad",role:"Production"}});', c);
  return c; }
const w = app(), run = x => vm.runInContext(x, w), sheet = () => els.modal.innerHTML;
const text = () => sheet().replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/ +/g, ' ');
const said = () => run('__t.splice(0).join(" // ")');
const day = run('evToday()');
const line = (id, x) => Object.assign({ id, brand: 'Naya S Urea', base: 'Sulfur Coated Urea', pack: 25, ordered: 200000, produced: 0, packed: 0, dispatched: 0, delivered: 0, printPrice: 8800, invoicePrice: 100 }, x);
const ord = (id, po, ls, x) => Object.assign({ id, po, client: 'Syngenta', acknowledged: true, received: '2026-11-20', printDecision: 'yes', printOnPack: true, lines: ls }, x || {});
const lot = (id, po, lid, kg, x) => Object.assign({ id, po, lid, brand: 'Naya S Urea', baseBatchNo: 'VU-' + id, brandBatchNo: 'BB-' + id, kg, packSize: 25, insKg: kg, shipKg: 0, date: day }, x || {});
const closed = x => ({ requestedAt: '2026-11-06T00:00:00Z', approvedAt: '2026-11-07T09:00:00Z', approvedBy: 'F', reasonCode: 'customer_cancelled', stock: x });
const base = () => ({
  orders: [ord('O2', '6595010662', [line('B2')]), ord('O3', '6595010663', [line('B3')]), ord('O4', '6595010664', [line('B4', { packed: 100000, produced: 100000 })]),
    ord('O5', '6595010522', [line('B5', { ordered: 5000, packed: 1000, produced: 1000, shortClose: closed() })], { received: '2026-08-05' })],
  batches: [{ id: 'V1', batchNo: 'VU26206', base: 'Sulfur Coated Urea', kind: 'base', plannedKg: 5000, actualKg: 5000, packedKg: 0, date: '2026-12-01', status: 'closed', coa: { overall: 'FIT' } }],
  packingLog: [lot('P4', '6595010664', 'B4', 10000), lot('P5', '6595010522', 'B5', 1000, { date: '2026-11-01' })], shipments: [], inspections: [] });
const load = s => { w.__st = JSON.parse(JSON.stringify(s)); run("var __k=__k||state; state=Object.assign({},__k,{orders:[],batches:[],packingLog:[],shipments:[],inspections:[],productionLog:[],shiftEntries:[],prs:[],poMoves:[],nlCases:[],audit:[],corrections:[],actionLog:[],dcFixes:[],fixNotices:[],invoiceTicks:[],shipSerial:0},__st); batchLabApproved=function(){ return true; }; unitOf=function(){ return 'Kg'; }; batchPackableKg=function(b){ return Math.max(0,(+b.actualKg||0)-(+b.packedKg||0)); }; __t.length=0; _plMemo=null;"); };
const mod = f => { const s = base(); f(s); return s; };
/* the brand's history: [number, day, base batch] */
const hist = (rows, brand) => rows.map((r, i) => lot('H' + i, 'OLD', 'X', 100, { brand: brand || 'Naya S Urea', brandBatchNo: r[0], date: r[1], recordedAt: r[1] + 'T0' + (i % 10) + ':00:00Z', baseBatchNo: r[2] || 'HG26001' }));
const E = [['VAN6JE001', '2026-10-05'], ['VAN6JE001', '2026-10-06'], ['VAN6KE003', '2026-12-01'], ['VAN6KE003', '2026-11-28'], ['VAN6KE004', '2026-12-09'], ['VAN6KE004', '2026-12-11'], ['VAN6KEOO4', '2026-12-15']];
const go = (rows, f) => { load(mod(s => { s.packingLog = hist(rows); if (f) f(s); })); run("openPack('V1'); packForm.brand='Naya S Urea'; renderPackModal()"); };
const btns = () => (sheet().match(/data-no="[^"]*" onclick="packBagPick\(this\.getAttribute\('data-no'\)\)"><span class="bgn"/g) || []).map(x => x.match(/data-no="([^"]*)"/)[1]).join();
const other = no => { run('packBagPick(null)'); w.__n = no; run('packForm.brandBatch=__n; renderPackModal()'); };
const st = () => run('packBbState()'); const F = no => { w.__n = no; return run("bagFault(__n,'Naya S Urea','VU26206')"); };
const fill = x => { run("packPickPO('O3|B3')"); w.__x = Object.assign({ kg: 250, shift: 'Morning', incharge: 'Faisal Nadeem', printedMfg: day.slice(0, 7), priceOk: true, packDate: day }, x || {}); run('Object.assign(packForm,__x); __t.length=0;'); };


const OWN = s => { s.batches.push({ id: 'VX', batchNo: 'VB26003', kind: 'bulk', base: 'Potassium Humate Liquid', openedDate: '2026-11-20', producedKg: 1, packedKg: 0 }); };
const as = (r, n) => { w.__r = [r, n]; run("state.role=__r[0]; state.currentUser={name:__r[1],username:__r[1].split(' ')[0].toLowerCase(),role:__r[0]}"); };
const A = () => run('JSON.parse(JSON.stringify(state.bagAllows||[]))'), n0 = E.length, saved = () => run('state.packingLog.length') - n0;
const jobs = () => run("bagAllowJobs().map(function(j){return [j.role,j.who||'',j.label].join('/')}).join()");
const start = f => { run('state.bagAllows=[]'); as('Production', 'Jawad Naseer'); go(E, s => { OWN(s); if (f) f(s); }); run('state.bagAllows=[]'); fill(); };
const click = x => { const m = (sheet().match(/<button[^>]*>[^<]*/g) || []).find(b => b.split('>')[1].startsWith(x)); if (!m) throw new Error('no button ' + x); w.__th = { getAttribute: () => (m.match(/data-no="([^"]*)"/) || [])[1] }; run('(function(){' + m.match(/onclick="([^"]*)"/)[1].replace(/&#39;/g, "'").replace(/this\./g, '__th.') + '})()'); };

/* 1. the packer */
start(); run('state.bagAllows=undefined'); other('VB26003.'); ok('typed with a dot: refused, says whose number it is, and offers to ask', st().k === 'bad' && /number of another base batch this year \(Potassium Humate Liquid\)/.test(text()) && /The bags really show it: ask the Production Manager/.test(text()));
click('The bags really show it'); eq('asked once: the clean number, the brand, the base batch, the PO, who', A().map(r => [r.no, r.brand, r.baseBatchNo, r.ownerBase, r.po, r.by, r.status].join('|')).join(), 'VB26003|Naya S Urea|VU26206|Potassium Humate Liquid|6595010663|Jawad Naseer|pending');
ok('the sheet stays, with what was typed, and says it waits', /Asked by Jawad Naseer/.test(text()) && /Nothing is saved yet/.test(text()) && run('packForm.kg') === 250 && !/The bags really show it/.test(text()), text().slice(-500));
run('doPack()'); eq('nothing is packed while it waits', saved(), 0); run("packBagAsk('VB26003')"); eq('...and a second press asks nothing new', A().length, 1);
eq('the job goes to the Production Manager', jobs(), 'Production Manager//Allow bag number');

/* 2. the Production Manager */
const id = A()[0].id; w.__id = id; run('bagAllowOpen(__id)'); ok('the packer cannot answer', !/>Allow</.test(sheet()) && /waits for the Production Manager/.test(text())); run('bagAllowDecide(true)'); eq('...not even past the sheet', A()[0].status, 'pending');
as('Production Manager', 'Abdul Majid'); run('bagAllowOpen(__id)'); ok('the sheet names both products and says to look at a bag', /VB26003/.test(text()) && /Naya S Urea, from VU26206/.test(text()) && /Potassium Humate Liquid/.test(text()) && /Look at a bag, or a photo of one, yourself first/.test(text()));
said(); run('bagAllowDecide(true)'); ok('no answer without a reason', A()[0].status === 'pending' && /Write the reason/.test(said()));
run("bagAllowForm.why='Printed by mistake, 40 bags'; bagAllowDecide(true)"); eq('allowed, with who and why', [A()[0].status, A()[0].decidedBy, A()[0].reason].join('|'), 'allowed|Abdul Majid|Printed by mistake, 40 bags');
eq('the answer goes to the person who asked', jobs(), 'Production/jawad/Bag number answered');
run('bagAllowOpen(__id); bagAllowDecide(true); bagAllowDecide(false)'); eq('a second answer without a new reason does not change the first', A()[0].status, 'allowed');

/* 3. packing */
as('Production', 'Jawad Naseer'); run('bagAnswerOpen(__id)'); ok('the answer', /allowed/.test(text()) && /Printed by mistake/.test(text())); click('Pack now'); eq('Pack now opens the batch with the brand and the number', run('[packForm.bid,packForm.brand,packForm.brandBatch].join()'), 'V1,Naya S Urea,VB26003'); eq('...and the job is gone', jobs(), '');
eq('the number is the first button', btns().split(',')[0], 'VB26003'); ok('...it says who allowed it', /allowed by Abdul Majid for VU26206/.test(sheet()) && st().k === 'ok');
fill(); said(); run('doPack()'); ok('it is read back at once, no second question', /Check it before/.test(sheet()), said()); run("doPack('read')"); eq('...and saved as on the bag, tied to the answer', saved() + run('state.packingLog[0].brandBatchNo+" "+(state.packingLog[0].bagAllowId===__id)'), '1VB26003 true');
ok('Batch trace names it on the run', /allowed by Abdul Majid: Printed by mistake/.test(run('bfxCell(state.packingLog[0].id)')));
run("openPack('V1'); packForm.brand='Naya S Urea'; renderPackModal()"); eq('the next run: 1 button, no new ask', btns().split(',').filter(x => x === 'VB26003').length, 1); run("packBagPick('VB26003')"); ok('...still allowed', st().k === 'ok');

/* 4. only what was allowed */
const taken = (no, brand, bid) => { w.__q = [no, brand, bid, day]; return run('bagTaken.apply(null,__q)'); };
ok('another base batch or another brand is not covered', !taken('VB26003', 'Naya S Urea', 'V1') && !!taken('VB26003', 'Naya S Urea', 'V2') && !!taken('VB26003', 'Enrich', 'V1'));
start(s => { s.packingLog.push(lot('Z', 'OLD', 'X', 5, { brand: 'Enrich', brandBatchNo: 'VB26003', baseBatchNo: 'HG1', date: day })); }); other('VB26003'); ok('a number another brand carries: refused, no ask', st().k === 'bad' && /different brand \(Enrich\)/.test(st().t) && !st().ask && !/The bags really show it/.test(sheet()));
run("packBagAsk('VB26003')"); eq('...nor by a call', A().length, 0);
start(s => { s.packingLog.push(lot('Z', 'OLD', 'X', 5, { brand: 'Humic Liquid', brandBatchNo: 'VB26003', baseBatchNo: 'VB26003', baseBatchId: 'VX', date: day })); }); other('VB26003'); ok('the other batch\u2019s own bags are not \u201canother brand\u201d: it can be asked', st().ask === 'VB26003');
click('The bags really show it'); w.__id = A()[0].id; as('Production Manager', 'Abdul Majid'); run("bagAllowOpen(__id); bagAllowForm.why='Bags can be relabelled'; bagAllowDecide(false)"); eq('refused: told to the asker', jobs(), 'Production/jawad/Bag number answered');
as('Production', 'Jawad Naseer'); run('bagAnswerOpen(__id)'); ok('...no Pack now', !/Pack now/.test(sheet()) && /Do not record these bags/.test(text())); run("openPack('V1'); packForm.brand='Naya S Urea'"); fill(); other('VB26003'); ok('...the sheet shows the refusal and can ask again', st().k === 'bad' && /Refused by Abdul Majid: Bags can be relabelled/.test(text()) && /The bags really show it/.test(text()));

/* 5. the Production Manager packs */
start(); as('Production Manager', 'Abdul Majid'); other('VB26003'); click('The bags really show it: allow it'); ok('answers at once', /Allow bag number VB26003/.test(text())); run("bagAllowForm.why='I looked at the bags'; bagAllowDecide(true)"); eq('...back on the Pack sheet with the number and the packs', run('[packForm.brandBatch,packForm.kg].join()') + /Number printed on the bag/.test(sheet()), 'VB26003,250true'); eq('...and no job to himself', jobs(), '');

/* 6. 2 products, 1 number: their dates stay apart; the correction is open */
run("state.batches.forEach(function(b){ if(b.id==='VX') b.lots=[{id:'q',date:'2026-11-20',qty:1}]; }); batchProdDate0=batchProdDate; batchProdDate=function(b){ return b?(b.id==='VX'?'2026-11-20':'2026-12-15'):''; }; state.packingLog.push({id:'OX',brand:'Humic Liquid',brandBatchNo:'VB26003',baseBatchNo:'VB26003',baseBatchId:'VX',kg:1,date:'2026-11-21'}); state.packingLog.push({id:'NX',brand:'Naya S Urea',brandBatchNo:'VB26003',baseBatchNo:'VU26206',baseBatchId:'V1',kg:1,date:'2026-12-16'})");
eq('the manufacturing date does not cross over', run("packMfgFor('VB26003','V1','2026-12-20')+' '+packMfgFor('VB26003','VX','2026-12-20')"), '2026-12-15 2026-11-20'); run('batchProdDate=batchProdDate0');
eq('an old run saved with a dot can now be corrected', run("bfxChecks({id:'H0',brand:'Naya S Urea',baseBatchId:'V1',date:'" + day + "'},'VB26003').block.length+' '+bfxChecks({id:'H0',brand:'Naya S Urea',baseBatchId:'V9',date:'" + day + "'},'VB26003').block.length"), '0 2');
start(); run("state.batches[0].batchNo='VU26206'; state.bagAllows=[{id:'a',no:'VB26003',brand:'<img src=x>',baseBatchNo:'<img>',by:'<img>',status:'pending',at:'2026-12-23T00:00:00Z'}]"); as('Production Manager', 'M'); run("bagAllowOpen('a')"); ok('text is escaped', !/<img/.test(sheet()) && !/<img/.test(run('bagAllowJobs()[0].what')));

/* 7. an old run whose base batch is closed: asked from the correction sheet */
start(s => { s.batches.find(b => b.id === 'V1').status = 'closed'; s.packingLog.push(lot('O1', 'V1', 'VU26206', 5, { brand: 'V Germinator Pro', brandBatchNo: 'VB 26003', baseBatchId: 'V1', baseBatchNo: 'VU26206', date: day })); s.packingLog.push(lot('O2', 'V1', 'VU26206', 5, { brand: 'V-Germinator Pro', brandBatchNo: 'VB 26003', baseBatchId: 'V1', baseBatchNo: 'VU26206', date: day })); });
run("bfxOpen('O1'); bfxForm.newNo='VB26003'; bfxRender()"); ok('the correction sheet refuses and offers the ask', /number of another base batch/.test(text()) && !/cannot be the same/.test(text()) && /ask the Production Manager/.test(text()));
click('The bags really show it'); eq('asked for that run', A().map(r => r.no + r.lotId + r.status).join(), 'VB26003O1pending'); ok('...it can be taken back by the asker', /Asked by mistake/.test(text())); click('Asked by mistake'); eq('...taken back: no job', run('bagSt(state.bagAllows[0])') + jobs(), 'withdrawn'); ok('...and may be asked again', /The bags really show it/.test(text())); click('The bags really show it');
w.__id = A()[0].id; as('Production Manager', 'Abdul Majid'); run("bfxForm=null; bagAllowOpen(__id)"); ok('the sheet says it is a correction', /correcting packing run O1/.test(text())); run("bagAllowForm.why='Photo of the bag seen'; bagAllowDecide(true)");
as('Production', 'Jawad Naseer'); run('bagAnswerOpen(__id)'); click('Ask for the correction'); eq('the answer opens the correction with the number', run('bfxForm.lotId+bfxForm.newNo'), 'O1VB26003'); ok('...and nothing blocks it', !/cannot be the same|different brand/.test(text()));
run("bfxForm.bags='new'; bfxForm.reason='Seen on the bags today'; bfxSubmit()"); eq('...it goes to the COO', run("(state.batchFixReqs||[]).filter(function(r){return r.lotId==='O1'&&r.newNo==='VB26003'}).length"), 1);
run("lotById('O1').brandBatchNo='VB26003'"); eq('the other spelling of the brand is the same brand', run("bfxChecks(lotById('O2'),'VB26003').block.length"), 0);
run("openPack('V1')"); ok('a correction left open does not leak into Pack', run('bfxForm===null'));

/* 8. 2 packers, a change of mind, taking it back */
start(); run("state.bagAllows=[{id:'a1',no:'VB26003',brand:'Naya S Urea',baseBatchId:'V1',baseBatchNo:'VU26206',base:'X',ownerBase:'X',by:'Jawad Naseer',byUser:'jawad',byRole:'Production',at:'2026-12-23T05:00:00Z',status:'pending'},{id:'a2',no:'VB26003',brand:'Naya S Urea',baseBatchId:'V1',baseBatchNo:'VU26206',base:'X',ownerBase:'X',by:'Ali Raza',byUser:'ali',byRole:'Production',at:'2026-12-23T05:01:00Z',status:'pending'}]");
as('Production Manager', 'Abdul Majid'); run("bagAllowOpen('a1')"); ok('the same product: says more than 1 base batch, nothing about 2 products', /more than 1 base batch of X carries/.test(text()) && !/different products/.test(text()) && !/van.com.pk/.test(text()));
run("bagAllowForm.why='Both asked, seen once & <ok>'; bagAllowDecide(true)"); eq('1 answer closes both asks', A().map(r => r.status).join(), 'allowed,allowed'); eq('...each asker is told', jobs(), 'Production/jawad/Bag number answered,Production/ali/Bag number answered');
ok('...a reason with & and < reads right on Today', run("_tdWhat(bagAllowJobs()[0])").includes('once &amp; &lt;ok&gt;'));
run("bagAnswerSeen('a1')"); eq('read', jobs(), 'Production/ali/Bag number answered'); fill(); run("packBagPick('VB26003')"); ok('the Production Manager may take it back', /Take the permission back/.test(sheet())); click('Take the permission back'); ok('...with a reason', /Take back bag number VB26003/.test(text()) && /Runs already saved keep the number/.test(text())); run("bagAllowForm.why='Wrong bag was looked at'; bagAllowDecide(false)");
eq('...both are refused now, the first answer is kept', A().map(r => r.status + r.was.reason.length).join(), 'refused28,refused28'); eq('...and both are told again', jobs().split(',').length, 2); ok('...Pack refuses it again', st().k === 'bad'); as('Production', 'Jawad Naseer'); run("packBagPick('VB26003')"); ok('the packer sees no such button', !/Take the permission back/.test(sheet()));
start(); as('Production Manager', 'Abdul Majid'); other('VB26003'); click('The bags really show it: allow it'); run('bagAllowBack()'); eq('the Production Manager backs out: nothing is kept', A().length + jobs(), '0');
as('Production Manager', 'Abdul Majid'); run("state.currentUser.username=''"); click('The bags really show it: allow it'); run("bagAllowForm.why='I looked at the bags'; bagAllowDecide(true)"); eq('no username: still no job to himself', jobs(), '');

/* 8b. answers that cross */
const two = (a, b) => { start(); w.__two = [a, b].map((x, i) => Object.assign({ id: 'c' + i, no: 'VB26003', brand: 'Naya S Urea', baseBatchId: 'V1', baseBatchNo: 'VU26206', base: 'X', ownerBase: 'Y', by: ['Jawad Naseer', 'Ali Raza'][i], byUser: ['jawad', 'ali'][i], byRole: 'Production', at: '2026-12-23T05:0' + i + ':00Z', status: 'pending' }, x)); run('state.bagAllows=JSON.parse(JSON.stringify(__two))'); as('Production Manager', 'Abdul Majid'); };
const YES = { status: 'allowed', decidedBy: 'Tahir', decidedAt: '2026-12-23T06:00:00Z', reason: 'Seen by the COO' }, NO = { status: 'refused', decidedBy: 'Abdul Majid', decidedAt: '2026-12-23T05:30:00Z', reason: 'Relabel these bags', seenAt: '2026-12-23T05:30:00Z' };
two({}, {}); run("bagAllowOpen('c0')"); w.__y = YES; run("Object.assign(state.bagAllows[0],__y); bagAllowForm.why='Refuse this one please'; bagAllowDecide(false)"); ok('the COO allowed it while the sheet was open: Refuse changes nothing and says so', A()[0].status === 'allowed' && /Already allowed by Tahir. Nothing was changed/.test(said()) && /Take back bag number/.test(text()));
two(YES, {}); eq('an ask that crossed a permission: no job for the Production Manager, both askers read allowed', jobs(), 'Production/jawad/Bag number answered,Production/ali/Bag number answered'); run("bagAnswerOpen('c1')"); ok('...the second asker reads allowed', /: allowed/.test(text()) && /Seen by the COO/.test(text())); run("bagAllowOpen('c1')"); ok('...the sheet opens on the permission', /Take back bag number/.test(text()));
two(NO, YES); ok('refused, read, then allowed for another packer: the first is told', /jawad/.test(jobs())); run("bagAnswerOpen('c0')"); ok('...allowed', /: allowed/.test(text())); run("bagAnswerSeen('c0')"); ok('...once', !/jawad/.test(jobs()));
two({}, {}); eq('2 packers, 1 question: 1 job', jobs(), 'Production Manager//Allow bag number'); run("bagAllowOpen('c0'); state.bagAllows[0].gone='x'; state.bagAllows[1].gone='x'; bagAllowForm.why='Allow it now please'; bagAllowDecide(true)"); ok('taken back while the sheet was open', A()[0].status === 'pending' && /was taken back/.test(said()));
two(Object.assign({ gone: 'x' }, YES), { gone: 'x' }); ok('an answer beats a take back that crossed it', run("!!bagAllowed('VB26003','Naya S Urea','V1')"));
run("state.packingLog.push({id:'R1',brand:'Naya S Urea',brandBatchNo:'VB 26003',baseBatchNo:'VU26206',baseBatchId:'V1',kg:40,date:'" + day + "'}); bfxApply(lotById('R1'),'VB26003'); bfxOpen('R1')"); eq('a corrected run is tied to the permission', run("lotById('R1').bagAllowId"), 'c0'); click('Take the permission back'); ok('the correction sheet can take it back, also for a closed batch', /Take back bag number/.test(text()) && /Back to the correction/.test(text())); run("bagAllowForm.why='Wrong bag was looked at'; bagAllowDecide(false)"); ok('...and Batch trace keeps who allowed it', /allowed by Tahir: Seen by the COO/.test(run("bfxCell('R1')")));
two(NO, Object.assign({}, NO, { decidedAt: '2026-12-23T07:00:00Z', seenAt: '' })); ok('a refusal already read does not come back when another packer is refused', !/jawad/.test(jobs()) && /ali/.test(jobs()), jobs());
two(Object.assign({ lotId: 'R9' }, YES), {}); run("state.packingLog.push({id:'R9',brand:'Naya S Urea',brandBatchNo:'VB26003',baseBatchNo:'VU26206',baseBatchId:'V1',kg:40,bagAllowId:'c0',date:'" + day + "'}); bagAnswerOpen('c0')"); ok('a run corrected already: nothing to ask for', /needs no correction any more/.test(text()) && !/Ask for the correction/.test(sheet()));
ok('Batch trace names the permission only while the run carries that number', /allowed by Tahir/.test(run("bfxCell('R9')")) && !/allowed by/.test(run("lotById('R9').brandBatchNo='BB26009'; bfxCell('R9')")));
two(YES, {}); run("batchPackableKg0=batchPackableKg; batchPackableKg=function(){return 0}; packForm=null; bagAnswerSeen('c0',true)"); ok('Pack now on an empty batch says so', /Nothing is left to pack in VU26206/.test(said()) && run('!packForm')); run('batchPackableKg=batchPackableKg0');

/* 9. the number on the bag finds both products; the same product keeps the oldest date; the website */
run("state.packingLog.push({id:'T1',brand:'Naya S Urea',brandBatchNo:'VB26003',baseBatchNo:'VU26206',baseBatchId:'V1',kg:40,date:'2026-12-16'})");
ok('Batch trace of VB26003 names the other bags', /VB26003 is also on bags of another base batch:<\/b> Naya S Urea from VU26206 \(40/.test(run("batchTraceHTML(batchTrace(state.batches.find(function(b){return b.id==='VX'})))")));
run("batchProdDate=function(b){ return b?(b.id==='VX'?'2026-11-20':'2026-12-15'):''; }; state.batches.find(function(b){return b.id==='V1'}).base='Potassium Humate Liquid'; state.packingLog.push({id:'T2',brand:'Humic Liquid',brandBatchNo:'VB26003',baseBatchNo:'VB26003',baseBatchId:'VX',kg:1,date:'2026-11-21'})");
eq('the same product: the oldest material sets the date', run("packMfgFor('VB26003','V1','2026-12-20')"), '2026-11-20'); run('batchProdDate=batchProdDate0');
const PR = require('../public-routes.js'), pub = base2 => PR._buildIndex({ batches: [{ id: 'a', base: 'Humate', lots: [{ id: 'l1', date: '2026-07-01', coa: { status: 'approved', approvedDate: '2026-07-02', tests: [] } }] }, { id: 'b', base: base2, lots: [{ id: 'l2', date: '2026-07-03', coa: { status: 'approved', approvedDate: '2026-07-04', tests: [] } }] }], packingLog: [{ brandBatchNo: 'VB26003', baseBatchId: 'a', date: '2026-07-05' }, { brandBatchNo: 'VB26003', baseBatchId: 'b', date: '2026-08-05' }] }).size;
eq('van.com.pk: 2 products under 1 number show no report, 1 product still does', pub('Boron') + ' ' + pub('Humate'), '0 1');

/* 10. wiring */
const NR = require('../notify-routes.js'); eq('alerts and the COO after 1 day', [NR.JOB_ROLES['Allow bag number'], NR.JOB_ROLES['Bag number answered'], NR.ESC_TO['Allow bag number']].map(String).join(), 'Production Manager,null,COO');
ok('Today draws it', (() => { start(); other('VB26003'); click('The bags really show it'); as('Production Manager', 'Abdul Majid'); return run("actionItems().some(function(x){return x.label==='Allow bag number'})") && run("acKey({label:'a',bga:'1'})!==acKey({label:'a',bga:'2'})"); })());
ok('Guide, change log, D-463', /ver:'2026-12-23c'/.test(html) && html.includes('"id":"D-463"') && html.includes('allowed it, with a reason, for that brand from that base batch') && html.includes('New on 23 Dec: Allow bag number.'));
report('Bags that carry another base batch number (2026-12-23c)');

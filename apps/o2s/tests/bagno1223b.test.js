/* BUILD 2026-12-23b (D-462, R-073). Tahir, 23 Dec: option 1 for the bag number (E4). The number on the bag is picked from the brand's last 3, the
   next new one and the base batch's own; a new one is typed and checked. The real cases: VAN6KEOO4 for VAN6KE004, "FK 26018", "VLNPK26004.",
   VAAN6JE006, "12", an empty box. The whole app is loaded and the real sheet and doPack run.
   Stops on the build before 23b. Run: node apps/o2s/tests/bagno1223b.test.js */
/* 2027-01-01: this file's records are dated 2026, so its clock stays on 24 Dec 2026 */
{ const R=Date, off=R.parse('2026-12-24T12:00:00+05:00')-R.now(); globalThis.Date=class extends R{ constructor(...a){ if(a.length) super(...a); else super(R.now()+off); } static now(){ return R.now()+off; } }; }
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

/* 1. the buttons */
go(E); eq('the last 3 numbers, newest first, each once however it was spelled, and the next new one', btns(), 'VAN6KE004,VAN6KE003,VAN6JE001,VAN6KE005');
ok('each says when it was last packed; the wrong spelling counts on the right number', /VAN6KE004<\/span><span class="pkm">last packed 15 Dec 2026 \u00b7 3 runs/.test(sheet()), sheet().slice(sheet().indexOf('bgs'), sheet().indexOf('bgs') + 400));
ok('nothing is picked by itself, and it asks to pick', !/bgb pkc on/.test(sheet()) && /Pick the number printed on the bag/.test(sheet()));
ok('no text box until Another number is pressed', !/id="pkBag"/.test(sheet())); run('packBagPick(null)'); ok('...then there is one', /id="pkBag"/.test(sheet()) && /bgb pkc on/.test(sheet()));
go([['VU26190', '2026-12-01', 'VU26190'], ['VU26191', '2026-12-02', 'VU26191']]); eq('a brand that carries the base number: last ones and the base batch\u2019s own; no invented next one', btns(), 'VU26191,VU26190,VU26206');
go([['VU26190', '2026-12-01', 'VU26190']], s => { s.batches.push({ id: 'VX', batchNo: 'VU26190', kind: 'bulk', base: s.batches[0].base, openedDate: '2026-11-20', producedKg: 1, packedKg: 0 }); }); eq('a number of another base batch is not a button', btns(), 'VU26206');
go([]); eq('a first packing: only the base batch\u2019s own', btns(), 'VU26206');
go([['MAXS10449', '2026-10-01', 'GS10449'], ['MAXS10460', '2026-11-24', 'GS10460'], ['MAXS10460', '2026-11-25', 'GS10460']]); eq('letters + the base batch\u2019s digits: the next one is made from this batch', btns(), 'MAXS10460,MAXS10449,MAXS26206');
go(E.slice(0, 6).concat([['VAAN6KE006', '2026-12-16']])); eq('a mistyped number is not continued', btns(), 'VAAN6KE006,VAN6KE004,VAN6KE003');
go(E, s => { s.packingLog.push(lot('Z', 'OLD', 'X', 5, { brand: 'Enrich', brandBatchNo: 'VAN6KE005', date: '2026-12-20' })); }); eq('a number another brand has is not a button', btns(), 'VAN6KE004,VAN6KE003,VAN6JE001');
go(E, s => { s.packingLog[4].reversed = true; s.packingLog[5].void = true; s.packingLog[6].reversed = true; }); eq('reversed and voided runs do not count', btns().split(',')[0], 'VAN6KE003');

/* 2. how it is written */
go(E);
eq('letter O for zero', F('VAN6KEOO4').fix, 'VAN6KE004'); eq('letter O in a new number', F('VAN6LEOO1').fix, 'VAN6LE001'); eq('capital I and small L for 1', F('VAN6LE00I').fix + F('VAN6LE00l').fix, 'VAN6LE001VAN6LE001');
eq('spaces', F('VAN6KE 004').fix, 'VAN6KE004'); eq('a dot at the end', F('VAN6LE001.').fix, 'VAN6LE001'); eq('small letters', F('van6le001').fix, 'VAN6LE001'); eq('a hyphen in a number that has none', F('VAN-6KE004').fix, 'VAN6KE004');
ok('"12" and words are refused, with an example of the brand', /12 is not a bag number\. Naya S Urea numbers look like VAN6KE004/.test(F('12').t) && !F('12').fix && !!F('SAME') && !!F('NA'));
eq('letters with an O in them stay: VBO26001', F('VBO26001'), null); eq('the right one, a new one, the base batch\u2019s own', JSON.stringify([F('VAN6KE004'), F('VAN6LE001'), F('VU26206')]), '[null,null,null]');
w.__n = 'VLM 26001'; eq('a base batch whose own number has a space is taken as it is', run("bagFault('VLM 26001','Naya S Urea','VLM 26001')"), null);

/* 3. asked once, or not at all */
go(E); const odd = n => { w.__n = n; return run("bagOdd(__n,'Naya S Urea')"); };
eq('numbers in use, the next one and a new month letter are not questioned', [odd('VAN6KE004'), odd('VAN6KE005'), odd('VAN6LE001')].join(), ',,');
ok('a wrong letter, a doubled letter, 1 digit too many are', !!odd('VAN6KW004') && !!odd('VAAN6KE005') && /has 4 digits at the end/.test(odd('VAN6KE0055')));

/* 4. saving */
const saved = () => run('state.packingLog.length') - 7;
go(E); fill(); run('doPack()'); ok('nothing picked: not saved, not read back', saved() === 0 && /Pick the number printed on the bag/.test(said()) && !/Check it before/.test(sheet()));
fill(); run("packBagPick('VAN6KE004')"); ok('the picked button is marked', /aria-checked="true" class="bgb pkc on" data-no="VAN6KE004"/.test(sheet()) && st().k === 'info'); run('__t.length=0; doPack()'); ok('...and read back', /Check it before/.test(sheet()) && /VAN6KE004/.test(text()) && !/is the base batch number/.test(text()), said());
run("doPack('read')"); eq('...and saved on that number', saved() + run('state.packingLog[0].brandBatchNo'), '1VAN6KE004');
go(E); fill(); other('VAN6LEOO1'); ok('typed wrong: the sheet offers the right spelling', /Did you mean VAN6LE001\?/.test(text()) && /data-no="VAN6LE001" onclick="packBagPick\(this.getAttribute\('data-no'\)\)">Use VAN6LE001/.test(sheet()), text().slice(-600)); run('doPack()'); eq('...and it is not saved', saved(), 0);
run("packBagPick('VAN6LE001')"); eq('Use puts it in', run('packForm.brandBatch'), 'VAN6LE001'); ok('...and it still shows', /value="VAN6LE001"/.test(sheet())); run('doPack()'); ok('a new number that fits is not asked twice', /Check it before/.test(sheet()));
go(E); fill(); other('VAN6KW004'); run('doPack()'); ok('a new number that does not fit: asked once', !/Check it before/.test(sheet()) && /VAN6KW is new for Naya S Urea/.test(said())); run('doPack()'); ok('...then read back', /Check it before/.test(sheet()));
const VG = s => { s.batches.push({ id: 'VX', batchNo: 'VU26199', kind: 'bulk', base: s.batches[0].base, openedDate: '2026-11-20', producedKg: 1, packedKg: 0 }); };
go(E, VG); fill(); other('VU  26199'); ok('spaces do not get past the number of another base batch, and it is not offered as the right spelling', st().k === 'bad' && /number of another base batch/.test(st().t) && !st().fix); run('doPack()'); eq('...nor saved', saved(), 0);
go(E); fill(); run("packBagPick('VU26206')"); run('doPack()'); ok('the base batch number on a brand with its own: the read back asks', /VU26206<\/b> is the base batch number/.test(sheet()));

go([['VAN6KU001', '2026-11-30'], ['VAN6LU001', day], ['VAN6LU002', day], ['VU26190', '2026-07-10', 'VU26190']]); fill(); run("packBagPick('VU26206')"); ok('1 old run with the base number does not switch that question off (Naya S Urea)', st().k === 'warn' && /usually carry a number of their own/.test(st().t)); run('doPack()'); ok('...nor in the read back', /VU26206<\/b> is the base batch number/.test(sheet()));
go([['VU26190', day, 'VU26190'], ['VU26191', day, 'VU26191'], ['VAN6KU001', '2026-11-30']]); run("packBagPick('VU26206')"); eq('a brand that carries the base number is not asked', st().k, 'ok');

/* 4b. Pack from base opens with no batch picked */
go(E); run("packForm.bid=''; packForm.pickBase=true; packForm.brandBatch=''; renderPackModal()"); ok('no batch yet: step 4 says pick the batch, no box and no false stop', /Pick the base batch first/.test(text()) && btns() === '' && !/packBagPick/.test(sheet()) && st() === null && !/another base batch this year/.test(text()));

/* 4c. the next number */
eq('not offered when the newest number is a base number (V-Mg Essential)', (go([['M10419', '2026-08-21', 'MG10419'], ['M10419', '2026-08-22', 'MG10419'], ['MG10470', '2026-11-20', 'MG10470']]), btns()), 'MG10470,M10419,VU26206');
go([['VAN6KE003', '2026-11-20'], ['VAN6KE003', '2026-11-21'], ['VAN6LE001', '2026-12-20'], ['VAN6LE001', '2026-12-21']]); eq('a brand whose letters change: not offered in a new month', run("bagNext('Naya S Urea',state.batches[0],'2027-01-05')+'|'+bagNext('Naya S Urea',state.batches[0],'2026-12-23')"), '|VAN6LE002');
run("state.batches[0].batchNo='VLM 26001'; state.batches.push({id:'VY',batchNo:'VLM26001',openedDate:'2026-08-01'})"); eq('this batch\u2019s own number typed another way: its own spelling is offered, no stop', run("JSON.stringify(bagStop('VLM26001','Naya S Urea',state.batches[0],'2026-12-23'))"), '{"t":"This is the base batch number. In O2S it is VLM 26001.","fix":"VLM 26001"}');
eq('no number is invented out of letters', F('VAN6LI01').fix, '');

/* 5. another brand or batch */
go(E, s => { s.batches.push(Object.assign({}, s.batches[0], { id: 'V2', batchNo: 'VU26207' })); }); run("packForm.pickBase=true; packBagPick('VAN6KE004'); packPickBase('V2')"); eq('another base batch keeps a number of the brand', run('packForm.brandBatch'), 'VAN6KE004');
run("packBagPick('VU26207'); packPickBase('V1')"); eq('...but not the old batch\u2019s own number', run('packForm.brandBatch'), ''); ok('another brand clears it', /packBagReset\(true\)/.test(H.grab('renderPackModal'))); run("packForm.brandBatch='X'; packBagReset(true)"); eq('...really', run('packForm.brandBatch'), '');

go([['MAXZ10507', '2026-12-01', 'VU10507'], ['MAXZ10507', '2026-12-02', 'VU10507']], s => { s.batches[0].batchNo = 'VU10507'; s.batches.push(Object.assign({}, s.batches[0], { id: 'V2', batchNo: 'VU10450' })); }); run("packForm.pickBase=true; packBagPick('MAXZ10507'); packPickBase('V2')"); eq('a number made from the old batch goes with it', run('packForm.brandBatch'), '');

/* 6. the 3 other places where it is typed */
const ask = (rows, id, nn) => { go(rows); as('Production Manager'); w.__a = [id, nn]; run("bfxOpen(__a[0]); bfxForm.newNo=__a[1]; bfxForm.bags='new'; bfxForm.reason='Read again on the bags by Majid'; __t.length=0; bfxSubmit()"); return (run('(state.batchFixReqs||[]).length')) + said(); };
const as = r => { w.__r = r; run("state.role=__r; state.currentUser={name:'Abdul Majid',username:'majid',role:__r}"); };
run('state.batchFixReqs=[]'); ok('Ask for a correction, for real: a wrong dash on the only record can be corrected', /^1/.test(ask([['RU-KH26007', '2026-12-15']], 'H0', 'RUKH26007')), said());
run('state.batchFixReqs=[]'); ok('...but a dash cannot be put into a number that has none: that would split the batch', /^0This is VAN6KE004/.test(ask(E, 'H4', 'VAN-6KE-004')));
run('state.batchFixReqs=[]'); ok('...a letter O is refused', /^0A letter stands where a digit belongs/.test(ask([['RUKH26007', '2026-12-15']], 'H0', 'RUKH26OO9')));
run('state.batchFixReqs=[]'); go([['VAN6JE001', '2026-12-15']]); as('Plant Manager'); run("correctForm={type:'packingLot',id:'H0',op:'AMEND',vals:{brandBatchNo:'VAN6LE001  '},reasonCode:'keying',reason:'Read again on the bags'}; state.packingLog[0].insKg=0; applyCorrect()"); eq('Correct a record stores no spaces at the end', run('JSON.stringify(state.packingLog[0].brandBatchNo)'), '"VAN6LE001"');
ok('Ask for a correction, Wrong batch on the bags, Correct a record', /bagFault\(nn,p\.brand/.test(H.grab('bfxSubmit')) && /bagFault\(q\.bagNo,q\.brand/.test(html) && /checkIf:function\(p,v\)\{ var f=bagFault\(v,p\.brand/.test(html));
go([['VAN6KEOO4', '2026-12-15']]); eq('a record saved wrong can be corrected to the right spelling', F('VAN6KE004'), null);
eq('text is escaped', /<img/.test((go([['<img src=x>', '2026-12-15']]), sheet())) , false);
ok('Guide, change log, D-462, R-073', /ver:'2026-12-23b'/.test(html) && html.includes('"id":"D-462"') && /'The number on the bag is written one way':'R-073'/.test(html) && html.includes('<h3>The number on the bag is written one way</h3>') && html.includes('The number on the bag is picked</h2>'));
report('The number on the bag is picked (2026-12-23b)');

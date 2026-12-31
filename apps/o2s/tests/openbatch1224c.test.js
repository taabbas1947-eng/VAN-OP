/* BUILD 2026-12-24c (D-472, R-078). Tahir, 24 Dec, option 2 (E9): Open batch offers the next number, leaves closed-short lines out and reads the batch back.
   Real slips: HG26092 opened as Sulfur Coated Urea (HG is Potassium Humate); HG26059 opened for 3,000 instead of 30,000; VU26094 after VU26191.
   The whole app is loaded and the real form runs. Fails on the 24b build. Run: node apps/o2s/tests/openbatch1224c.test.js */
/* 2027-01-01: this file's records are dated 2026, so its clock stays on 24 Dec 2026 */
{ const R=Date, off=R.parse('2026-12-24T12:00:00+05:00')-R.now(); globalThis.Date=class extends R{ constructor(...a){ if(a.length) super(...a); else super(R.now()+off); } static now(){ return R.now()+off; } }; }
const vm = require('vm');
const H = require('./harness.js'); const { ok, report, html } = H; const eq = (n, g, want) => typeof want === 'object' ? H.eq(n, JSON.stringify(g), JSON.stringify(want)) : H.eq(n, g, want);
const els = {};
function stub() { const f = function () { return stub(); };
  return new Proxy(f, { get(t, k) { if (k === Symbol.toPrimitive || k === 'toString' || k === 'valueOf') return () => ''; if (k === 'length') return 0; if (k === 'then') return undefined;
    if (k === 'children' || k === 'childNodes') return []; if (k === 'value' || k === 'innerHTML' || k === 'textContent' || k === 'id') return ''; return stub(); }, set() { return true; }, apply() { return stub(); } }); }
function app() {
  const el = id => els[id] || (els[id] = { id, value: '', innerHTML: '', textContent: '', style: {}, dataset: {}, classList: { add() {}, remove() {}, contains: () => false, toggle() {} }, setAttribute() {}, removeAttribute() {}, addEventListener() {}, querySelectorAll: () => [], querySelector: () => null, focus() {}, closest: () => null });
  const doc = new Proxy({}, { get(t, k) { if (k === 'getElementById') return id => /^(pp_|nb_|pb_|mb_|ob)/.test(id) ? field(id) : el(id); if (k === 'querySelectorAll') return () => []; if (k === 'querySelector') return () => null; return stub(); }, set() { return true; } });
  const c = { console: { log() {}, warn() {}, error() {}, info() {} }, Math, JSON, Date, Object, Array, String, Number, Boolean, RegExp, Error, Set, Map, Promise, parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent, Intl, Symbol, WeakMap,
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0, queueMicrotask() {}, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    fetch: () => new Promise(() => {}), navigator: { userAgent: 't', onLine: true }, location: { href: 'http://x/o2s', pathname: '/o2s', search: '', hash: '', reload() {} }, history: { replaceState() {}, pushState() {} }, alert() {}, confirm: () => true, prompt: () => null,
    Blob: function () {}, URL: { createObjectURL: () => '', revokeObjectURL() {} }, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }), getComputedStyle: () => stub(), Chart: function () { return stub(); }, crypto: { randomUUID: () => 'u' + Math.random(), getRandomValues: a => a } };
  c.document = doc; c.window = c; c.self = c; c.globalThis = c; vm.createContext(c);
  const re = /<script(?![^>]*\bsrc=)(?![^>]*id="sysdocData")[^>]*>([\s\S]*?)<\/script>/g; let m; while ((m = re.exec(html))) { try { vm.runInContext(m[1], c); } catch (e) {} }
  vm.runInContext('var __t=[]; save=function(){}; render=function(){ _plMemo=null; }; toast=function(x){ __t.push(String(x)); }; mayRole=function(){ return true; }; nlTkStart=function(){ __tk=(typeof __tk==="undefined"?0:__tk)+1; return false; }; state=Object.assign(state||{},{masters:{shifts:["Morning"],incharges:["Faisal Nadeem"]},role:"Production",currentUser:{name:"J N",username:"jawad",role:"Production"}});', c);
  return c; }
/* a box is there only when the sheet draws it, with the value it is drawn with, as in a browser */
function field(id) { const h = (els.modal || {}).innerHTML || '', m = new RegExp('<(input|select|div|span)[^>]*\\bid="' + id + '"[^>]*>').exec(h); if (!m) return null; const f = els['#' + id + '|' + h.length] || (els['#' + id + '|' + h.length] = { id, style: {}, innerHTML: '', textContent: '', focus() {} });
  if (f.value === undefined) { if (m[1] === 'select') { const o = /<option(?: value="([^"]*)")?[^>]*\bselected[^>]*>([^<]*)/.exec(h.slice(m.index).split('</select>')[0]); f.value = o ? (o[1] === undefined ? o[2] : o[1]) : ''; } else f.value = (/\bvalue="([^"]*)"/.exec(m[0]) || [])[1] || ''; } return f; }
const w = app(), run = x => vm.runInContext(x, w), sheet = () => els.modal.innerHTML, text = h => String(h === undefined ? sheet() : h).replace(/<option[^>]*>/g, ' | ').replace(/<[^>]+>/g, ' ').replace(/ +/g, ' ');
const said = () => run('__t.splice(0).join(" // ")'), J = x => JSON.parse(run('JSON.stringify(' + x + ')'));
const day = run('evToday()'), y = (n => String(n).slice(2))(run('fyKey(evToday())').slice(0, 4)), ago = n => { const d = new Date(day + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - n); const x = d.toISOString().slice(0, 10); return run("fyKey('" + x + "')") === run('fyKey(evToday())') ? x : day; };
const L = (id, brand, base, ordered, produced, x) => Object.assign({ id, brand, base, pack: 25, ordered, produced, packed: 0, dispatched: 0, delivered: 0, rmStatus: 'full' }, x || {});
const SC = { requestedAt: '2026-12-17T08:00:00Z', approvedAt: '2026-12-17T08:00:00Z', approvedBy: 'Fahim', orderedAtClose: 500 };
const B = (no, base, plan, n, x) => Object.assign({ id: 'B' + no, batchNo: no, kind: 'bulk', base, brand: null, plannedKg: plan, producedKg: plan, packedKg: 0, status: 'open', openedDate: ago(n), lots: [] }, x || {});
const world = () => ({ orders: [
    { id: 'O1', po: 'PO-0138', client: 'Lion Agro', acknowledged: true, received: day, lines: [L('S1', 'Vital Potash', 'Vital Potash', 500, 0, { shortClose: SC })] },
    { id: 'O2', po: 'COBO-1658', client: 'Vital Agri', acknowledged: true, received: day, lines: [L('V1', 'Vital Potash', 'Vital Potash', 12000, 0), L('H1', 'Humi Grow', 'Potassium Humate', 900, 0), L('S2', 'Authority', 'Authority', 100, 0, { shortClose: SC }), L('N1', 'Numeric Ultra', 'Numeric Ultra', 100, 0, { rmStatus: '' })] },
    { id: 'O3', po: '709', client: 'Rudolf', acknowledged: true, received: day, lines: [L('V2', 'Vital Potash', 'Vital Potash', 2000, 500)] },
    { id: 'O4', po: '710', client: 'Rudolf', acknowledged: true, received: day, lines: [L('H2', 'Humi Grow', 'Potassium Humate', 900, 0)] },
    { id: 'O5', po: '711', client: 'Rudolf', acknowledged: true, received: day, lines: [L('V3', 'Vital Potash', 'Vital Potash', 100, 100)] }],
  batches: [B('HG' + y + '058', 'Potassium Humate', 40000, 6), B('HG' + y + '057', 'Potassium Humate', 40000, 9), B('HG' + y + '056', 'Potassium Humate', 10000, 12), B('HG' + y + '055', 'Potassium Humate', 20000, 14), B('HG' + y + '054', 'Potassium Humate', 20000, 15), B('HG' + y + '092', 'Sulfur Coated Urea', 1000, 1),
    B('VU' + y + '213', 'Sulfur Coated Urea', 7000, 2), B('VU' + y + '212', 'Sulfur Coated Urea', 7000, 2), B('VU' + y + '211', 'Sulfur Coated Urea', 8000, 3), B('VP' + y + '022', 'Vital Potash', 2000, 7), B('VP' + y + '021', 'Vital Potash', 3000, 9), B('GS10579', 'Sulfur 70%', 10000, 5), B('GS10460', 'Sulfur 70%', 2000, 8),
    B('RUHAL' + y + '007', 'Potassium Humate Liquid', 10000, 3), B('VB' + y + '005', 'Potassium Humate Liquid', 5000, 5), B('VB' + y + '004', 'Potassium Humate Liquid', 5000, 9), B('RUHLS' + y + '005', 'Potassium Humate Liquid', 10000, 11)],
  packingLog: [], shiftEntries: [] });
const more = s => { for (let i = 30; i < 41; i++) s.batches.push(B('HG' + y + '0' + i, 'Potassium Humate', 20000, 30 + 50 - i)); };
const load = f => { const s = world(); if (f) f(s); w.__st = s; run("var __k=__k||state; state=Object.assign({},__k,{shipments:[],inspections:[],productionLog:[],prs:[],poMoves:[],nlCases:[],prodFixes:[],corrections:[],actionLog:[],audit:[],fixAsks:[]},JSON.parse(JSON.stringify(__st)),{role:'Production',currentUser:{name:'Jawad Naseer',username:'jawad',role:'Production'}}); _plMemo=null; may=function(){ return true; }; __t.length=0; prodMode='po'; prodPOsel=''; prodLineSel='';"); };
const n = () => run('state.batches.length'), at = () => J('state.batches[0]'), P = x => x.replace('26', y);

/* 1. which lines are offered */
load(); run('openBatchModal()'); let h = text();
ok('a PO with only closed-short lines is not offered', !/PO-0138/.test(h) && !/711/.test(h)); ok('...the others are', /COBO-1658/.test(h) && /709/.test(h) && /710/.test(h));
run("prodPOsel='O2';prodLineSel='';renderOpenBatch()"); h = text(); ok('a closed-short product of an open PO is not offered', !/Authority/.test(h)); ok('nothing is picked when there are 2 or more products', !/class="bgb/.test(sheet()));
ok('a product packed from another base is named, with its button', /Humi Grow, from Potassium Humate Make Potassium Humate in bulk/.test(h) && !/<option value="H1"/.test(sheet()));
run("obBulk('Potassium Humate')"); ok('the button goes to bulk with that base', run('prodMode') === 'stock' && /<option selected>Potassium Humate</.test(sheet()) && sheet().includes(P('HG26059')));
load(); run("prodPOsel='O4';openBatchModal()"); ok('a PO made only in bulk has no empty product list', !/<select id="pp_line"/.test(sheet()) && /Make Potassium Humate in bulk/.test(text()));
load(); run("prodPOsel='O3';openBatchModal()"); ok('the only product of a PO is picked', sheet().includes(P('VP26023')) && /1,500, all that is left/.test(sheet()));
load(); run("prodPOsel='O2';prodLineSel='N1';openBatchModal()"); ok('no raw material: said at once, no number asked', /No raw material confirmed for Numeric Ultra/.test(text()) && !/class="bgb/.test(sheet()));
load(); run("prodPOsel='O1';prodLineSel='S1';openBatchModal()"); ok('coming from a closed PO: nothing is picked', !/class="bgb/.test(sheet()) && !/<option value="O1"/.test(sheet()));

/* 2. the next number */
load(); const nx = b => J('obNext(' + JSON.stringify(b) + ',fyKey(evToday())).map(function(x){return x.no;})');
eq('Potassium Humate', nx('Potassium Humate'), [P('HG26059')]); eq('Sulfur Coated Urea: VU, never HG', nx('Sulfur Coated Urea'), [P('VU26214')]);
eq('2 series: the last one and the one with 2 batches', nx('Potassium Humate Liquid'), [P('RUHAL26008'), P('VB26006')]); eq('a number without the year: no guess', nx('Sulfur 70%'), []); eq('no batch yet', nx('Compost'), []);
load(s => { more(s); s.batches.unshift(B('HG' + y + '060', 'Sulfur Coated Urea', 1000, 0)); }); eq('2 slips with the letters of another product do not make a series', nx('Sulfur Coated Urea'), [P('VU26214')]);
load(s => { s.batches.find(b => b.batchNo === P('VP26022')).voided = true; s.packingLog.push({ id: 'K', brandBatchNo: P('VP26023'), date: day, brand: 'X' }); }); eq('a number used on a voided batch or on bags is not offered', nx('Vital Potash'), [P('VP26024')]);
run("prodMode='stock';obWant='Sulfur 70%';openBatchModal()"); ok('no button: the box is open, with the last numbers', /class="obno" id="nb_batch_b"/.test(sheet()) && /Last: GS10579/.test(text()));

/* 3. what is asked */
load(); const ask = (p, no, plan) => J('obAsks(' + JSON.stringify({ product: p, no: P(no), plan }) + ')').map(x => text(x)).join(' ');
eq('the usual batch: nothing', [ask('Sulfur Coated Urea', 'VU26214', 7000), ask('Potassium Humate', 'HG26059', 30000), ask('Vital Potash', 'VP26025', 3000)], ['', '', '']);
ok('HG on Sulfur Coated Urea', / HG is used for Potassium Humate\. Sulfur Coated Urea uses VU\./.test(ask('Sulfur Coated Urea', 'HG26060', 7000)));
ok('letters new for the product', /ZP is new for Vital Potash\. It uses VP\./.test(ask('Vital Potash', 'ZP26001', 2000))); eq('the first batch of a product, letters nobody uses: nothing', ask('Compost', 'CP26001', 500), '');
ok('VU26094 after VU26213', new RegExp(P('VU26094') + ' does not follow ' + P('VU26213')).test(ask('Sulfur Coated Urea', 'VU26094', 7000)));
ok('6 digits', /does not look like a batch number: letters, then 5 digits, for example VP/.test(ask('Vital Potash', 'VP260016', 2000)));
ok('the year of another year', /This year.s VP numbers start with VP\d\d/.test(J('obAsks({product:"Vital Potash",no:"VP11023",plan:2000})').join(' '))); eq('GS10611 is not held against GS10579', ask('Sulfur 70%', 'GS10611', 5000), '');
ok('3,000 for 30,000', /3,000 Kg\/L is far below the usual Potassium Humate batch, about 20,000/.test(ask('Potassium Humate', 'HG26059', 3000))); ok('400,000 for 40,000', /400,000 Kg\/L is far above the usual Potassium Humate batch, about 20,000/.test(ask('Potassium Humate', 'HG26059', 400000)));
eq('at the limits: nothing', [ask('Potassium Humate', 'HG26059', 60000), ask('Potassium Humate', 'HG26059', 7000)], ['', '']);
load(s => s.batches.unshift(B('HG' + y + '059', 'Potassium Humate', 3000, 0))); ok('1 odd batch does not switch the question off', /far below the usual/.test(ask('Potassium Humate', 'HG26060', 3000)));
load(s => { s.batches = s.batches.filter(b => !/^VU/.test(b.batchNo)); s.batches.push(B('VU' + y + '094', 'Sulfur Coated Urea', 7000, 1), B('VU' + y + '191', 'Sulfur Coated Urea', 7000, 4), B('VU' + y + '190', 'Sulfur Coated Urea', 7000, 5)); }); eq('after a slip both places are offered, the right one is not questioned', [nx('Sulfur Coated Urea'), ask('Sulfur Coated Urea', 'VU26192', 7000)], [[P('VU26095'), P('VU26192')], '']);
/* a new year */
load(); run("var __ev=evToday; evToday=function(){ return '20" + (+y + 1) + "-01-04'; }"); eq('January: only the first of the new year (Tahir, 24 Dec; D-473)', nx('Sulfur Coated Urea'), ['VU' + (+y + 1) + '001']); eq('...and the new year is not questioned', J('obAsks({product:"Sulfur Coated Urea",no:"VU' + (+y + 1) + '001",plan:7000})'), []); run('evToday=__ev');

/* 4. bulk: picked, read back, opened */
load(); let k = n(); run("prodMode='stock';openBatchModal();obBulk('Sulfur Coated Urea')"); run("openBatch('bulk')"); ok('no number: not opened', /Pick or type a batch number/.test(said()) && n() === k);
run("obPick('" + P('VU26214') + "')"); run("openBatch('bulk')"); ok('no plan: not opened', /Enter a planned quantity/.test(said()));
run("obForm.plan='7000';renderOpenBatch();openBatch('bulk')"); ok('it is read back, nothing saved yet', /Check it before the batch is opened/.test(text()) && text().includes(P('VU26214')) && /Plan 7,000 Kg\/L/.test(text()) && n() === k && !/obWhy/.test(sheet()));
run("obForm.sig='';renderOpenBatch()"); ok('Go back keeps what was typed', /value="7000"/.test(sheet()) && /aria-checked="true"/.test(sheet()));
run("openBatch('bulk');openBatch('bulk','read')"); ok('Yes opens it', n() === k + 1 && at().batchNo === P('VU26214') && at().plannedKg === 7000 && at().base === 'Sulfur Coated Urea' && at().kind === 'bulk' && at().type === 'stock' && at().openAsks === undefined);
said(); run("openBatch('bulk','read')"); ok('a second press opens nothing and says nothing', n() === k + 1 && said() === '');
/* asked about */
load(); k = n(); run("prodMode='stock';openBatchModal();obBulk('Sulfur Coated Urea');obPick(null);obType('hg " + y + "060')"); run('renderOpenBatch()'); ok('a space and small letters: the right spelling', sheet().includes('Use HG' + y + '060'));
run("obForm.plan='7000';renderOpenBatch();openBatch('bulk')"); ok('...and refused at the save', /no spaces/.test(said()) && n() === k); run("obForm.no='HG" + y + "060';renderOpenBatch();openBatch('bulk')"); ok('the question is on the page', /HG is used for Potassium Humate/.test(text()) && /If it is right, why/.test(text()));
run("obForm.why='Trial of QA';obForm.sig='';renderOpenBatch();openBatch('bulk')"); ok('Go back and again: the reason is still there', /value="Trial of QA"/.test(sheet())); run("obForm.why=''");
run("openBatch('bulk','read')"); ok('no reason: not opened', n() === k && /Write why it is right, in words/.test(text())); run("obForm.why='...';openBatch('bulk','read')"); ok('dots are no reason', n() === k);
run("obForm.why='Trial <b>mix</b> for QA';openBatch('bulk','read')"); ok('with a reason it opens; question, answer and name are kept', n() === k + 1 && at().openAsks.length === 1 && /^HG is used/.test(at().openAsks[0]) && at().openWhy === 'Trial <b>mix</b> for QA' && at().openWhyBy === 'Jawad Naseer' && /asked: HG is used .* Answer: Trial/.test(run('state.actionLog[0].what')));
/* the records changed under the page */
load(); k = n(); run("prodMode='stock';openBatchModal();obBulk('Sulfur Coated Urea');obPick('" + P('VU26214') + "');obForm.plan='7000';renderOpenBatch();openBatch('bulk')"); w.__b = B(P('VU26214'), 'Sulfur Coated Urea', 7000, 0); run("state.batches.unshift(__b);openBatch('bulk','read')"); ok('somebody else took the number meanwhile: not opened twice', n() === k + 1 && /already used/.test(said()));

/* 5. against a PO */
load(); k = n(); run("prodPOsel='O2';prodLineSel='V1';openBatchModal();obPick('" + P('VP26023') + "');openBatch('po')"); ok('an empty plan is all that is left, and the page says so', /Plan 12,000 Kg\/L all that is left to make on this PO/.test(text()) && /PO COBO-1658/.test(text()) && !/obWhy/.test(sheet()));
run("openBatch('po','read')"); ok('opened for the PO line', n() === k + 1 && at().kind === 'po' && at().po === 'COBO-1658' && at().lineId === 'V1' && at().plannedKg === 12000 && at().openAsks === undefined);
load(); k = n(); run("prodPOsel='O3';openBatchModal();obPick('" + P('VP26023') + "');obForm.plan='1501';renderOpenBatch();openBatch('po')"); ok('more than is left: refused', /Plan must be/.test(said()) && n() === k);
load(); k = n(); run("prodPOsel='O2';prodLineSel='V1';openBatchModal();obPick('" + P('VP26023') + "');obForm.plan='2000';renderOpenBatch();openBatch('po');__sc=" + JSON.stringify(SC) + ";state.orders[1].lines[0].shortClose=__sc;openBatch('po','read')"); ok('closed short while the page was open: not opened', n() === k && /closed short\. Nothing more is made/.test(said()));

load(); k = n(); run("prodPOsel='O3';openBatchModal();obPick('" + P('VP26023') + "');obForm.plan='-5';renderOpenBatch();openBatch('po')"); ok('a plan below 0 is refused', /must be above 0/.test(said()) && n() === k);
load(); run("prodPOsel='O2';prodLineSel='N1';openBatchModal();openBatch('po')"); ok('no raw material: the button says it too', /No raw material confirmed for Numeric Ultra/.test(said()));
/* 2 people at the same moment */
load(); w.__c = B(P('VU26214'), 'Sulfur Coated Urea', 7000, 0, { id: 'mine' }); w.__d = B(P('VU26214'), 'Sulfur Coated Urea', 7000, 0, { id: 'theirs' }); run('var __srv={batches:state.batches.concat([__d]),shipments:[],orders:state.orders}; state.batches=[__c,__d].concat(state.batches)'); ok('the same number from 2 people is said when the saves meet', new RegExp('Batch number ' + P('VU26214') + ' was given to 2 batches').test(J('mergeDupNumbers(__srv)').join(' '))); run('__srv.batches.push(__c)'); eq('...once it is on the server, not again', J('mergeDupNumbers(__srv)'), []);
load(); k = n(); w.__e = B(P('VU26214'), 'Sulfur Coated Urea', 7000, 0); ok('Yes takes the latest records first', /onclick="obYes\(/.test(html.replace(/\\'/g, "'")) && /await tinyFresh\(\)/.test(H.grab('obYes')));

/* 6. several POs */
load(); k = n(); run("prodMode='multi';openBatchModal();mbBasePick('Vital Potash')"); ok('several POs: the closed one is left out', /709/.test(text()) && !/PO-0138/.test(text()));
run("mbTick('O2|V1',true,2000);mbQty('O2|V1','2000');mbTick('O3|V2',true,1000);obPick('" + P('VP26023') + "');openBatch('multi')"); ok('each PO is read back with its Kg', /PO COBO-1658 Vital . 2,000 Kg\/L/.test(text()) && /PO 709 Rudolf . 1,000 Kg\/L/.test(text()) && /Plan 3,000/.test(text()) && n() === k);
run("openBatch('multi','read')"); ok('opened for both', n() === k + 1 && at().kind === 'multi' && at().allocations.length === 2 && at().plannedKg === 3000 && at().batchNo === P('VP26023'));
load(); k = n(); run("mbForm={base:'Vital Potash',batchNo:'" + P('VP26023') + "',alloc:{'O1|S1':{on:true,kg:100}}};submitMultiBatch()"); ok('a closed-short line is refused at the save too', n() === k && /closed short/.test(said()));

load(s => { s.batches[0].openAsks = ['HG is <b>used</b>']; s.batches[0].openWhy = 'Trial'; s.batches[0].openWhyBy = 'Jawad'; }); h = run('batchTraceHTML(batchTrace(state.batches[0]))'); ok('Batch trace shows the question and the answer', /Asked when it was opened:<\/b> HG is &lt;b&gt;used/.test(h) && /Trial, Jawad/.test(h));

/* 7. doors, Guide, papers */
load(); run("openRun('O1','S1')"); ok('the run sheet of a closed line has no Open a batch', !/Open a batch for this line/.test(sheet())); run("openRun('O2','V1')"); ok('...an open one has', /Open a batch for this line/.test(sheet()));
ok('Make base and Make in bulk carry the base', (html.match(/obWant=\\''\+qsEsc\(x\.base\)/g) || []).length === 2);
ok('Guide, change log, D-472, R-078', /ver:'2026-12-24c'/.test(html) && html.includes('"id":"D-472"') && /'Opening a batch: the number and the plan':'R-078'/.test(html) && html.includes('New on 24 Dec: opening a batch.') && html.includes('<h3>Opening a batch: the number and the plan</h3>') && html.includes('the next batch number is offered'));
report('Open a batch: the number and the plan (2026-12-24c)');

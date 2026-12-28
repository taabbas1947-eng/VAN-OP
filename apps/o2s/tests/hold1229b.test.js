/* BUILD 2026-12-29b (D-502, R-099). Tahir, 28 Dec 2026, option 2: a lot held only for a price that does not match is asked as 1 question,
   and each answer does the whole step. Names and numbers invented. Run: node apps/o2s/tests/hold1229b.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, report, grab, html } = H, eq = (t, a, b) => H.eq(t, JSON.stringify(a), JSON.stringify(b));
const NAME = 'Which price is right? (2026-12-29b)';
if (!/function holdPrice\(/.test(html)) { ok('a price hold is recognised', false); report(NAME); process.exit(1); }
const LABEL = 'Price on the pack is correct', HOLD = 'Price on the bag: PKR 5,000, it should be PKR 3,750';
let run = { v: 3750, list: true }, locked = null, may = true, waits = null, asks = [];
const c = { String, Object, JSON, Date, Math, state: {}, QC_VERIFY: [{ k: 'price', label: LABEL }],
  bbHeld: p => (p.qaHold.qcm ? p.qaHold.qcm : ''), brRun: () => run, brRec: p => (p.printedPrice > 0 ? p.printedPrice : null),
  brSame: (k, a, b) => Math.abs(a - b) <= 0.5, CORRECT_ENTITY: { packingLot: { fields: [{ k: 'printedPrice', lockedIf: () => locked }] } },
  correctMayField: () => may, correctCanAmend: () => may, paAns: () => waits };
vm.createContext(c); vm.runInContext(grab('holdPrice'), c);
function lot(o) { return Object.assign({ id: 'P1', po: 'PO-1', lid: 'L1', brand: 'Test', printedPrice: 3750, qaHold: { bag: 1, fails: [LABEL, HOLD] } }, o || {}); }
c.state = { orders: [{ id: 'O1', po: 'PO-1', lines: [{ id: 'L1', brand: 'Test' }] }] };
let h = c.holdPrice(lot());
eq('the price seen, the price in O2S, and O2S can be put right here', [h.seen, h.want, h.canFix, h.same], [5000, 3750, true, false]);
ok('another fault on the lot: the old way', c.holdPrice(lot({ qaHold: { bag: 1, fails: [HOLD, 'Packaging intact'] } })) === null);
ok('a QCM hold: the old way', c.holdPrice(lot({ qaHold: { bag: 1, qcm: 'X', fails: [HOLD] } })) === null && c.holdPrice(lot({ qaHold: { bag: 1, qcmFail: true, fails: [HOLD] } })) === null);
ok('a pack size only: the old way', c.holdPrice(lot({ qaHold: { bag: 1, fails: ['Pack size on the bag: 20 Kg, it should be 25 Kg'] } })) === null);
eq('a bag with no price', c.holdPrice(lot({ qaHold: { bag: 1, fails: ['Price on the bag: no price, it should be PKR 3,750'] } })).seen, 0);
may = false; ok('a person who may not correct is told who can', c.holdPrice(lot()).noRight === true); may = true;
const old = { pass: false, po: 'PO-1', lid: 'L1', brand: 'Test', date: '2026-12-28', by: 'Q', verify: [{ key: 'batch', result: 'fail' }] };
c.state.inspections = [old];
ok('an older hold whose inspection also failed the batch number: the old way', c.holdPrice(lot({ qaHold: { bag: 1, fails: [HOLD], date: '2026-12-28', by: 'Q' } })) === null);
c.state.inspections = [];
ok('the batch number and dates are recorded on a new hold', /\.concat\(\[1,2\]\.filter\(function\(i\)\{ return f\.verify\[i\]==='fail'; \}\)/.test(html));
ok('CFO says wrong: the lot is on hold again', /back\.forEach\(function\(p\)\{ if\(!p\.qaHold\) p\.qaHold=Object\.assign\(\{\},a\.hold\); \}\)/.test(grab('paSave')));
ok('QA takes the question back: the hold comes back', /held\.forEach\(function\(p\)\{ if\(!p\.qaHold\) p\.qaHold=Object\.assign\(\{\},a\.hold\); \}\)/.test(grab('paBack')));
ok('QA words are on the card', /QA wrote: /.test(grab('holdAsk')));
ok('the CFO is not told QA asked', /a\.src==='hold'/.test(grab('paJobs')));
run = { v: 3750, list: false }; ok('the price is the PO price: not corrected here', c.holdPrice(lot()).canFix === false);
run = { v: 3750, list: true }; locked = 'on a truck'; ok('the run is locked: not corrected here', c.holdPrice(lot()).canFix === false);
locked = null; may = false; ok('no right to correct: not corrected here', c.holdPrice(lot()).canFix === false);
may = true; ok('the record says another price than the one compared: not corrected here', c.holdPrice(lot({ printedPrice: 4000 })).canFix === false);
run = { v: 5000, list: true }; ok('already put right: the card offers to send it back', c.holdPrice(lot()).same === true);
const save = grab('holdSave');
ok('the correction is the same one as Correct a record, so it is in the register', /op:'AMEND',vals:\{printedPrice:H\.seen\},reasonCode:'keying'/.test(save) && /applyCorrect\(\)/.test(save));
ok('nothing is released when the correction was refused', /if\(!brSame\('price',\+p\.printedPrice\|\|0,H\.seen\)\)\{ correctForm=null; return; \}/.test(save));
ok('a changed lot saves nothing', /srvUpToDate/.test(save) && /Nothing was saved/.test(save));
ok('asking the CFO turns the hold into the question, so the job reaches the CFO', /unshift\(a\);[^\n]*releaseQaHold\(p,'The CFO was asked/.test(save));
ok('the old button asks the question on a price hold', /if\(holdPrice\(p\)\)\{ holdOpen\(p\.id\); return; \}/.test(grab('clearQaHold')));
ok('the Today card asks the question', /var _hp=holdPrice\(g\.items\[0\]\.lot\); if\(_hp\) return holdCardHTML\(g,_hp\);/.test(html));
ok('the batch box only reads: Close', /data-keeps>Close<\/button>/.test(grab('btSheet')));
ok('the Production Manager is told', /\{id:'2026-12-29b', name:'A price that does not match'/.test(html));
ok('the Guide says it', html.indexOf('Which price is right?</b> with the 2 prices') >= 0);
process.exitCode = report(NAME) ? 1 : 0;

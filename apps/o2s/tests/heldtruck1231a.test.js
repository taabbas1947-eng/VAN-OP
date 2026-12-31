/* BUILD 2026-12-31a (W2, Option 1 of 3, 31 Dec). Correct a record, Add shipment record: held bags are not free to add,
   the screen says so under Quantity, and the save refuses. Run: node apps/o2s/tests/heldtruck1231a.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, eq, report, html } = H;
const ctx = { JSON, Object, Array, Math, String };
vm.createContext(ctx);
vm.runInContext(`var state={orders:[]}, dfForm={}, HOLD={};
function lotHeldWhy(p){ return HOLD[p.id]?[HOLD[p.id]]:[]; } function heldWhyText(w){ return w; }
function lotBrandNo(p){ return p.no||''; }
function paStop(p){ return p.price?{}:null; } function lineOnTruckKg(o,l){ return o.onT||0; }
function lotsFor(o,l){ return o.lots; } function fmt(n){ return String(Math.round(n)); } function unitOf(){ return 'L'; } function qsEsc(s){ return String(s); }
` + ['dfLotStop', 'dfShipRoom', 'dfShipHeld', 'dfShipRoomHTML'].map(H.grab).join('\n'), ctx);
const line = { id: 'L', brand: 'X', ordered: 1000, packed: 1000, dispatched: 0 };
const set = (lots, hold, extra) => { ctx.state.orders = [Object.assign({ id: 'O', lines: [line], lots }, extra || {})]; ctx.HOLD = hold || {}; ctx.dfForm = { oid: 'O', lid: 'L', qty: '800' }; return ctx.dfShipRoom(ctx.state.orders[0], line); };
const lots = () => [{ id: 'a', kg: 600 }, { id: 'b', kg: 400 }];
eq('nothing held: all free', set(lots()).room, 1000);
const c = set(lots(), { b: 'complaint C-12' });
eq('a complaint hold comes off', [c.held, c.room, c.why.join()].join('|'), '400|600|complaint C-12');
ok('the line under Quantity says what is free and why', /Free to add: <b>600 L<\/b>\. 400 L is on hold: complaint C-12\./.test(ctx.dfShipRoomHTML()));
ok('800 typed shows At most 600 L', /At most 600 L\./.test(ctx.dfShipRoomHTML()));
eq('the batch is named', set([{ id: 'a', kg: 600 }, { id: 'b', kg: 400, no: 'VP26001' }], { b: 'complaint C-12' }).why.join(), 'complaint C-12 (batch VP26001)'); set(lots(), { b: 'complaint C-12' });
ctx.dfForm.qty = '600'; ok('600 typed shows no red line', !/At most/.test(ctx.dfShipRoomHTML()));
eq('a QA fail is held', set([{ id: 'a', kg: 600, qa: { fail: true } }, { id: 'b', kg: 400 }]).room, 400);
eq('a price not settled is held', set([{ id: 'a', kg: 600, price: 1 }, { id: 'b', kg: 400 }]).room, 400);
eq('only what has not shipped is held', set([{ id: 'a', kg: 600, shipKg: 500 }, { id: 'b', kg: 400 }], { a: 'QA hold: x' }).held, 100);
eq('a truck not yet out comes off too', set(lots(), { b: 'complaint C-12' }, { onT: 100 }).room, 500);
ctx.dfForm = { oid: '', lid: '' }; eq('no line picked: nothing shown', ctx.dfShipRoomHTML(), '');
const f = H.grab('dfSubmitShipment');
ok('the save refuses from the same count', /const R=dfShipRoom\(o,l\)/.test(f) && /if\(q>R\.room\+0\.5\) return toast\('At most '/.test(f));
ok('the truck takes no held run', /if\(dfLotStop\(p\)\.length\) return;/.test(f));
ok('the screen keeps the line up to date, under the 3 boxes', html.includes('oninput="dfForm.qty=this.value;dfShipNote()">') && /<\/div>\s*<\/div><div id="dfShipRoom">\$\{dfShipRoomHTML\(\)\}<\/div>/.test(html));
report('A missing truck cannot take held stock (31a)');

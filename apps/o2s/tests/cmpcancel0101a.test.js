/* 2027-01-01a (D-530, W11): Cancel asks the server first, and a batch with a fault stays held on a cancelled complaint.
 * Run: node cmpcancel0101a.test.js */
const vm = require('vm');
const H = require('./harness.js');
const { ok, eq, report, grab, html } = H;
const MOD = html.slice(html.indexOf('/* ===================== COMPLAINTS (16e) - START'), html.indexOf('/* ===================== COMPLAINTS (16e) - END ===================== */'));
const HELP = ['_eq', '_arrId', 'merge3', 'acKey', 'acDeferActive', 'pushRefOf', 'lotAvail', 'lotShipKg', 'lotClearedKg', 'lotHasBatch', 'lotBaseNo', 'lotBrandNo', 'pmvLotFree',
  'localDateOf', 'calDays', '_plDay', 'qsEsc', '_pe', 'lotById'].map(n => grab(n)).join('\n');
const fault = { result: { k: 'fault', note: 'caked', by: 'P1' } };
function box() {
  const s = { console, JSON, Object, Array, String, Math, Number, RegExp, Date, isNaN, parseInt, toasts: [], saved: 0,
    TODAY: new Date('2027-01-01T07:00:00Z'), evToday: () => '2027-01-01',
    state: { role: 'COO', currentUser: { name: 'T', username: 'tahir' }, orders: [], shipments: [], packingLog: [{ id: 'L1' }, { id: 'L2' }], complaints: [], masters: { holidays: [] }, seq: 1 },
    usersList: [], render: () => {}, closeModal: () => {}, setScreen: () => {}, loadUsers: () => Promise.resolve(), fmt: String, unitOf: () => 'Kg', fyKey: () => '2026-27',
    $: () => ({ innerHTML: '', classList: { add() {}, remove() {}, contains: () => true } }), document: { querySelector: () => null, getElementById: () => null }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    shipClientFor: () => '', kamOn: () => false, kamOwns: () => false };
  s.toast = m => s.toasts.push(m); s.save = () => { s.saved++; }; s.nid = p => p + (s.state.seq++);
  vm.createContext(s); vm.runInContext(H.badBagSrc(), s); vm.runInContext(HELP + '\n' + MOD, s);
  vm.runInContext('cmpMain=function(c){ var x=(c.moves||[]).some(function(m){return m.k==="cancel";}); return {st:x?"cancelled":"raised"}; };', s);
  return s;
}
const rows = () => [Object.assign({ id: 'H1', kind: 'hold', lotId: 'L1', batchNo: 'B1', kg: 500 }, fault), { id: 'H2', kind: 'hold', lotId: 'L2', batchNo: 'B2', kg: 100 }];
const comp = cancelled => ({ id: 'C1', no: 'CMP-1', customer: 'X', createdAt: '2026-12-31T08:00:00Z', items: [], moves: cancelled ? [{ k: 'cancel', at: '2027-01-01T01:00:00Z', why: 'duplicate' }] : [], contain: { rows: rows() } });
let s = box(); s.state.complaints = [comp(true)]; s.cmpHoldMapClear();
ok('cancelled: the batch with a fault is still held', !!s.cmpLotHold({ id: 'L1' }));
ok('cancelled: a batch with no finding is released', !s.cmpLotHold({ id: 'L2' }));
eq('...and only the faulty one counts as held', s.cmpContainState(s.state.complaints[0]).active.map(r => r.batchNo).join(), 'B1');
const L = []; s.state.complaints[0].contain.rows[0].lift = { how: 'rework' }; s.cmpHoldMapClear();
ok('once lifted it is free', !s.cmpLotHold({ id: 'L1' }) && !s.cmpContainState(s.state.complaints[0]).active.length);
ok('the job is raised for a cancelled complaint that still holds', /m\.st==='cancelled'\)\{ var _ch=cmpContainState\(c\)\.active;[\s\S]{0,200}label:'Lift complaint hold'/.test(html));

async function cancel(onServer, answer) {
  const s = box(); const c = comp(false); delete c.contain.rows[0].result; s.state.complaints = [c];
  Object.assign(s, { nlTkCanFetch: () => true, srvSheet: () => () => false,
    srvNoCheck: f => { if (f === null || f === 'signin') { s.toasts.push('no answer'); return true; } return false; },
    srvUpToDate: async sig => { const was = sig(); if (onServer) Object.assign(s.state.complaints[0].contain.rows[0], onServer); return answer !== undefined ? answer : sig() === was; } });
  vm.runInContext("cmpBoss=function(){return true;}; CMP_NEXT={raised:['cancel']}; cmpF={id:'C1',kind:'cancel',text:'a duplicate of the last one'};", s);
  await s.cmpTextGo();
  return { s, done: s.state.complaints[0].moves.some(m => m.k === 'cancel') };
}
s = box(); s.state.complaints = [comp(true)]; s.cmpHoldMapClear();
eq('order screens name who must lift it', s.cmpHolder(s.state.complaints[0]), 'hold to be lifted by the Senior Warehouse Officer');
s = box(); s.state.complaints = [comp(false)]; s.h = ''; vm.runInContext("cmpBoss=function(){return true;}; cmpModal=function(x){h=x;};", s); s.cmpOpenText('C1', 'cancel');
const rel = /released with your reason: ([^<]*)/.exec(s.h);
ok('the Cancel sheet releases only the batch with no fault', !!rel && /B2/.test(rel[1]) && !/B1/.test(rel[1]));
ok('...and names the faulty one as needing a lift first', /A fault was found on B1[^<]*<\/b> Lift that hold first/.test(s.h));

(async () => {
  let x = await cancel();
  ok('nothing new on the server: cancelled', x.done && x.s.saved === 1);
  x = await cancel(fault);
  ok('a fault recorded meanwhile: not cancelled', !x.done && x.s.saved === 0);
  ok('...and says why', /A fault was found on B1/.test(x.s.toasts.pop()));
  for (const a of [null, 'signin', false]) { x = await cancel(undefined, a); ok('no sure answer (' + a + '): not cancelled', !x.done && x.s.saved === 0); }
  ok('the Guide says it', /Cancelling the complaint does not free it/.test(html));
  process.exitCode = report('Cancel does not free a faulty batch (0101a)') ? 1 : 0;
})();

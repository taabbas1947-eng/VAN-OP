/* BUILD 2026-12-31d (W4b, Option 2 of 2, 31 Dec). 5 decisions change nothing when the server cannot be asked.
   Runs the real functions. Run: node apps/o2s/tests/strictdec1231d.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, eq, report } = H;
const FN = ['srvNoCheck', 'approveMove', 'approvePfx', 'refuseDcFix', 'cancelDcFix', 'cbApprove'];
const CASES = [
  ['approve a stock move', "approveMove('X')"], ['approve a production fix', "approvePfx('X')"],
  ['refuse a DC fix', "refuseDcFix('X')"], ['cancel a DC fix', "cancelDcFix('X')"], ['approve a truck that came back', 'cbApprove()']];
function mk(answer, why, who) {
  const c = { JSON, Object, String, Date, Promise, toasts: [], done: 0, strict: null };
  vm.createContext(c);
  vm.runInContext(`var rec={id:'X',status:'asked',dc:'1',by:{name:'A',user:'a'},route:'plant'}, state={role:'Plant Manager'}, _pmvBusy={}, _pfxBusy={}, _dcfBusy={}, _cbBusy={}, _pmvSeen={}, dcfRefuseWhy='because', cbForm={dispId:'D'};
function toast(m){ toasts.push(m); } function srvStaleMsg(){ return 'Wait for Saved'; }
function pmvById(){ return rec; } function pfxById(){ return rec; } function dcfById(){ return rec; }
function may(){ return true; } function dcfMayApprove(){ return true; } function pfxMayDecide(){ return true; } function cbMayDecide(){ return true; }
function pmvWho(){ return {}; } function pmvSame(){ return ${who === 'asker'}; }
function cbRows(){ return []; } function render(){} function renderDcfReview(){} function pmvProblems(){ return []; } function pfxNowProblems(){ return []; } function pmvSig(){ return ''; } function pfxSig(){ return ''; }
function denyRight(){ return 'no'; } function pfxDecider(){ return ''; } function _pmvSheetOpen(){ done++; return false; } function cbApproveNow(){ done++; }
async function srvUpToDate(f,s){ strict=s; srvUpToDate.why=${JSON.stringify(why || '')}; return ${JSON.stringify(answer)}; }
` + FN.map(n => (/^async /.test(H.grab(n)) ? '' : (n === 'srvNoCheck' ? '' : 'async ')) + H.grab(n)).join('\n'), c);
  return c; }
(async () => {
  for (const [name, call] of CASES) {
    const who = /^cancel/.test(name) ? 'asker' : 'other';
    for (const [answer, why, re] of [[null, '', /could not reach the server to check the records, so nothing was changed/], ['signin', '', /sign-in has ended, so nothing was changed/], [false, 'failed', /Wait for Saved/]]) {
      const c = mk(answer, why, who); await vm.runInContext(call, c);
      ok(name + ': ' + (why ? 'our save failed' : answer || 'no server') + ': nothing changed, and said so', vm.runInContext('rec.status', c) === 'asked' && c.done === 0 && c.toasts.some(t => re.test(t)));
      eq(name + ': asked strictly', c.strict, true);
    }
    { const c = mk(false, '', who); await vm.runInContext(call, c);
      ok(name + ': the check could not tell: nothing changed', vm.runInContext('rec.status', c) === 'asked' && !c.toasts.some(t => /REFUSED|cancelled|Approved/.test(t)) && c.toasts.length > 0); }
    const c = mk(true, '', who); try { await vm.runInContext(call, c); } catch (e) {}
    ok(name + ': with an answer it goes on', c.done > 0);
  }
  process.exitCode = report('5 decisions wait for the server (31d)') ? 1 : 0;
})();

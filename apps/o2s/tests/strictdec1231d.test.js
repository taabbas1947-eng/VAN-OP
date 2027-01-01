/* BUILD 2026-12-31d and 31e (W4b Option 2, W4c Option 2, 31 Dec). Every approve, refuse and cancel of a stock move, a
   production fix, a DC fix and a truck that came back changes nothing when the server cannot be asked, or the sheet is
   closed meanwhile. Runs the real functions. Run: node apps/o2s/tests/strictdec1231d.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, eq, report } = H;
const FN = ['srvNoCheck', 'srvSheet', 'saveSole', 'approveMove', 'refuseMove', 'cancelMove', 'approvePfx', 'refusePfx', 'cancelPfx', 'approveDcFix', 'refuseDcFix', 'cancelDcFix', 'cbApprove', 'cbRefuse'];
const CASES = FN.slice(3).map(f => [f, /^cb/.test(f) ? f + '()' : f + "('X')"]);
function mk(answer, why, asker, close) {
  const c = { JSON, Object, String, Date, Promise, toasts: [], done: 0, strict: null };
  vm.createContext(c);
  vm.runInContext(`var rec={id:'X',status:'asked',dc:'1',by:{name:'A',user:'a'},route:'plant'}, back={id:'C'}, rows=[{dc:'1',cameBack:back}], state={role:'Plant Manager'},
  _pmvBusy={}, _pfxBusy={}, _dcfBusy={}, _cbBusy={}, _pmvSeen={}, dcfRefuseWhy='because', pfxRefuseWhy='because', pmvRefuseWhy='because', cbForm={dispId:'D',no:'because it did not'}, _nlModalGen=0, sheet=true;
function toast(m){ toasts.push(m); } function srvStaleMsg(m){ return srvUpToDate.why?'Wait for Saved':m; }
function pmvById(){ return rec; } function pfxById(){ return rec; } function dcfById(){ return rec; }
function may(){ return true; } function dcfMayApprove(){ return true; } function pfxMayDecide(){ return true; } function cbMayDecide(){ return true; }
function pmvWho(){ return {}; } function pmvSame(){ return ${!!asker}; } function pfxFromPack(){ return false; }
function pmvProblems(){ return []; } function pfxNowProblems(){ return []; } function dcfNowProblems(){ return []; } function pmvSig(){ return ''; } function pfxSig(){ return ''; } function dcfSig(){ return ''; }
function pmvLine(){ done++; return null; } function pfxLot(){ done++; return null; } function pfxBatch(){ done++; return null; } function dcfWhat(){ done++; return 1; } function denyRight(){ return "no"; } function pfxDecider(){ return ''; } function pmvPriceKey(){ return ''; }
function _pmvSheetOpen(){ return sheet; } function $(){ return { classList:{ contains:function(){ return sheet; } } }; }
function cbRows(){ return rows; } function cbOpen(r){ var x=r[0].cameBack; return x&&!x.refused?x:null; } function cbApproveNow(){ done++; }
function _uRole(){ return {by:'A',user:'a',role:'R'}; } function logAction(){ done++; } function save(){ done++; } function closeModal(){ sheet=false; _nlModalGen++; } function render(){}
function cbRenderDecide(){} var asking=false, document={getElementById:function(){ return asking?{parentNode:{}}:null; }}; function renderDcfReview(){} function renderPfxReview(){} function renderMoveApprove(){} function dcfApply(){ done++; return {ok:false,changes:[]}; } function pmvApply(){ done++; return {ok:false}; } function pfxApply(){ done++; return {ok:false}; }
async function srvUpToDate(f,s){ strict=s; srvUpToDate.why=${JSON.stringify(why || '')}; ${close ? 'closeModal();' : ''} return ${JSON.stringify(answer)}; }
` + FN.map(n => H.grab(n)).map((s, i) => /^(refuse|approve)/.test(FN[i]) && !/^async/.test(s) ? 'async ' + s : /^(cancel|cbApprove|cbRefuse)/.test(FN[i]) && !/^async/.test(s) ? 'async ' + s : s).join('\n') + '\n' + ['cbPos', 'cbAudit', 'cbLine'].map(H.grab).join('\n'), c);
  return c; }
const same = c => vm.runInContext("rec.status==='asked'&&!back.refused", c) && c.done === 0;
(async () => {
  for (const [name, call] of CASES) {
    const asker = /^cancel/.test(name);
    const tries = [[null, '', false, /could not reach the server/], ['signin', '', false, /sign-in has ended/], [false, 'failed', false, /Wait for Saved/], [false, '', false, /records changed/], [true, '', true, /sheet was closed/]];
    for (const [answer, why, close, re] of tries) {
      const c = mk(answer, why, asker, close); await vm.runInContext(call, c);
      ok(name + ': ' + (close ? 'sheet closed' : why ? 'our save failed' : answer === false ? 'could not tell' : answer || 'no server') + ': nothing changed, and said so', same(c) && c.toasts.some(t => re.test(t)));
      eq(name + ': asked strictly', c.strict, true);
    }
    const c = mk(true, '', asker, false); try { await vm.runInContext(call, c); } catch (e) { c.err = e.message; }
    ok(name + ": with an answer and the sheet open it goes on" + (c.done > 0 ? "" : " [" + c.err + " | " + c.toasts.join() + "]"), c.done > 0);
  }
  for (const [name, call] of CASES) {
    const asker = /^cancel/.test(name);
    const c = mk(true, '', asker, false); vm.runInContext('asking=true', c); await vm.runInContext(call, c);
    ok(name + ': "Discard?" is up (Esc or a tap outside with something typed): nothing changed', same(c) && c.toasts.some(t => /sheet was closed/.test(t)));
    const b = mk(true, '', asker, false); vm.runInContext("_pmvBusy.X=_pfxBusy.X=_dcfBusy.X=1; _cbBusy.D=1", b); await vm.runInContext(call, b);
    ok(name + ': a second press while it checks says wait', same(b) && b.toasts.some(t => /Still checking/.test(t)));
  }
  process.exitCode = report('Every decision waits for the server and the open sheet (31d, 31e)') ? 1 : 0;
})();

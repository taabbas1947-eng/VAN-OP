/* SPEC-06 check harness — pulls the real function sources out of o2s.html and
   runs them in a sandbox with minimal stubs. No copies of the logic. */
const fs = require('fs');
const vm = require('vm');
const path = require('path');

/* Resolved from this file, so the suite runs from anywhere. Layout: apps/o2s/tests/ */
const APP   = path.join(__dirname, '..', 'o2s.html');
const STATE_RAW = path.join(__dirname, '..', '..', '..', 'data', 'state.json');
let STATE = STATE_RAW;   /* 3 Nov 2026: replaced below by a copy that has the COO's ticks, as live has them (D-357) */

const html = fs.readFileSync(APP, 'utf8');

/* Brace-match from the first `{` at or after `from`, returning the source of the
   whole block.
   It skips COMMENTS as well as strings. The first version did not, so an
   ordinary apostrophe inside a block comment ("Tahir's rule") opened a string
   that never closed, the depth count went out of step, and the slice came back
   truncated. It failed as a SyntaxError inside the sandbox, hundreds of lines
   from the comment that caused it. Prose in this file is not code. */
function matchBlock(from, what, open) {
  open = open || '{';
  const close = open === '[' ? ']' : '}';
  let j = html.indexOf(open, from);
  if (j < 0) throw new Error('no block: ' + what);
  let depth = 0, inS = null, inC = null, prev = '';
  for (let k = j; k < html.length; k++) {
    const c = html[k], n = html[k + 1];
    if (inC) {                                  // inside a comment
      if (inC === '//' && c === '\n') inC = null;
      else if (inC === '/*' && prev === '*' && c === '/') inC = null;
    } else if (inS) {                           // inside a string
      if (c === inS && prev !== '\\') inS = null;
    } else if (c === '/' && n === '/') { inC = '//'; }
    else if (c === '/' && n === '*') { inC = '/*'; prev = ''; continue; }
    else if (c === '"' || c === "'" || c === '`') inS = c;
    else if (c === open) depth++;
    else if (c === close) { depth--; if (depth === 0) return html.slice(from, k + 1); }
    prev = c;
  }
  throw new Error('unbalanced: ' + what);
}



function grab(name) {
  const re = new RegExp('(^|\\n)((?:async\\s+)?function\\s+' + name + '\\s*\\()');
  const m = re.exec(html);
  if (!m) throw new Error('not found: ' + name);
  /* 25o: an async function is grabbed whole, with its async */
  const start = html.indexOf(m[2], m.index);
  let body;
  try { body = matchBlock(start, name); } catch (e) { body = null; }
  /* SANITY. matchBlock counts braces with a scanner that does not understand
     regex literals or NESTED template literals, and on such a body its brace
     count desynchronises and it runs on for half the file. Nothing noticed:
     grab() returned 728 KB of app instead of a 126-line function, and every
     check written against that body — "does it contain X?", "does it declare
     the flag it reads?" — passed against the whole file and could never fail.
     Found by a reviewer on 25 Aug 2026 on renderOpenBatch, which contains
     .replace(/"/g, ...).
     A body that ran past its own end is detected by the next top-level
     `function` at column 0, and the fallback slices to exactly there. Loud and
     approximate beats silent and wrong. */
  const overrun = !body || /\n(?:function\s+\w+\s*\()/.test(body.slice(1));
  if (overrun) {
    const rest = html.slice(start + 1);
    const nxt = rest.search(/\n(?:function\s+\w+\s*\(|const\s+\w+\s*=|let\s+\w+\s*=|var\s+\w+\s*=)/);
    if (nxt < 0) { if (body) return body; throw new Error('unbalanced: ' + name); }
    return html.slice(start, start + 1 + nxt);
  }
  return body;
}

/* A top-level `var NAME = { ... };` or `var NAME = [ ... ];`, source and all.
   Works out which from the first character after the `=`, because asking for an
   array and brace-matching it returns one element of it and fails far away. */
function grabObj(name) {
  const i = html.indexOf('var ' + name + '=');
  if (i < 0) throw new Error('object not found: ' + name);
  const opener = html.slice(i).match(/=\s*([\[{])/);
  if (!opener) throw new Error('not an object or array: ' + name);
  return matchBlock(i, name, opener[1]) + ';';
}

function grabVar(name) {
  const re = new RegExp('\\nvar\\s+' + name + '\\s*=\\s*\\[[\\s\\S]*?\\];');
  const m = re.exec(html);
  if (!m) throw new Error('var not found: ' + name);
  return m[0];
}

const NAMES = [
  'printPolicyOL', 'mrpTag', 'qcExpect', 'qcOnList', 'qcNeedsSeenPrice', 'qcVerifyGate',
  'qcVerifyRecord', 'qcVerifyRows', 'qcVerifyTable', 'qcVerifyFailed',
  'packPriceGate', 'packPriceRecord', 'setPrintOn', 'entryPrintMode',
];

const src = NAMES.map(grab).join('\n\n') + '\n' + grabVar('QC_VERIFY');

const sandbox = {
  console,
  entryPrintOn: null,
  state: { role: 'COO', currentUser: { name: 'tahir' }, packingLog: [], orders: [] },
  fmt: n => String(n),
  _av: v => (v == null ? '' : String(v)),
  recallPrintPrice: () => 0,
  screenEntry: () => {},
  entrySnap: () => ({}),
  entryRestore: () => {},
  Date,
};
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(src, sandbox);
vm.runInContext(trueSrc(), sandbox); vm.runInContext(badBagSrc(), sandbox); vm.runInContext(whichDateSrc(), sandbox);   /* 2026-12-27b */

/* ---- test runner ---- */
let pass = 0, fail = 0;
const fails = [];
function ok(name, cond, extra) {
  if (cond) pass++;
  else { fail++; fails.push(name + (extra ? '  [' + extra + ']' : '')); }
}
function eq(name, got, want) { ok(name, got === want, 'got ' + JSON.stringify(got) + ' want ' + JSON.stringify(want)); }

/* A top-level `var NAME = [ ... ];` or `var NAME = { ... };`, source and all —
   the opening bracket is given rather than guessed. */
function grabTopVar(name, open) {
  const re = new RegExp('\\nvar ' + name + '\\s*=\\s*\\' + open);
  const m = re.exec(html);
  if (!m) throw new Error('var not found: ' + name);
  return matchBlock(m.index + 1, name, open) + ';';
}

/* The departments -> roles -> rights model, pulled whole out of the app.
   EVERY suite that runs a converted gate needs this, because a converted gate
   asks may('some.right') instead of naming a role. Kept in one place so the
   suites cannot drift apart on what the model is. Callers still supply their
   own `state` and `scr`. */
const AUTH_MODEL_FNS = ['rightByCode', 'rightsOfDept', 'deptById', 'rolesOfState',
  'roleByName', 'roleIdOf', 'roleDeptId', 'deptLeadRole', 'isDeptLead', 'rolesInDept',
  'roleRightsOf', 'mayLegacyRole', 'mayRole', 'may', 'whoMayRight', 'whoCanGrant', 'denyRight',
  'rightsFreezeCheck', '_canEditOn', 'rolesUnfiled', 'rightAnswerToday', 'mayHere', 'screenLoopholes', 'seedAnswer', 'seedDeptRightsV1', 'resyncScreenRights', 'rightDecided', 'markRightDecided', 'accessLevelOn', 'grantRefusal', 'separationRefusal', 'rolesUnfiled',
  /* the night of 23 Sep: the ruled matrix, the customer grants, the Warehouse role */
  'seedAccessV2', 'seedCustomerRightsV1', 'seedWarehouseRoleV1',
  /* 24c: the sign-offs the 2-person rules name, and the helpers that read them */
  'holdsSignoff', 'holdsCode', 'codeKnown', 'codeName', 'sodConflicts', 'rolesList'];
function authModelSrc() {
  return ['DEPTS', 'ROLE_DEPT', 'RIGHTS', 'SEPARATION'].map(n => grabTopVar(n, n === 'ROLE_DEPT' ? '{' : '[')).join('\n')
       + grabTopVar('RIGHTS_LIVE', '{')
       /* The two Supply Chain grant maps. seedDeptRightsV1 reads them, so every
          sandbox that pulls that function needs them or it throws at load. Added
          here rather than making the app defensive about its own constants. */
       + grabTopVar('DISPATCH_LIVE', '[') + grabTopVar('DISPATCH_GRANT', '{')
       + grabTopVar('PROCUREMENT_LIVE', '[') + grabTopVar('PROCUREMENT_GRANT', '{')
       /* Customers to Finance, 23 Sep night: seedDeptRightsV1 reads these too. */
       + grabTopVar('CUSTOMER_LIVE', '[') + grabTopVar('CUSTOMER_GRANT', '{')
       + grabTopVar('ACCESS_RULED_V2', '{') + '\n'
       + grabTopVar('SIGNOFF_ROLES', '{') + grabTopVar('SIGNOFF_NAMES', '{') + '\n'
       + AUTH_MODEL_FNS.map(grab).join('\n\n')
       /* 30 Oct 2026 (roles trial, D-359): holdsSignoff reads the sign-off lists, so the table and signoffRoles come too */
       + '\n' + signoffSrc();
}

/* 16b: the bag-month helpers, for any suite that runs a packing or QA path. The shelf-life
   constants are given only when the suite has not stubbed its own. */
const BAG_FNS = ['bagMonthOf', 'bagAddMonths', 'bagMonthLabel', 'bagShelfMonths', 'bagShelfFor', 'packBagFields', 'lotBagDates', 'lotMadeOn',
  'bagDatesPrint', 'bagFlagged', 'bagRunLines', 'bagRemarkGate', 'inspectorName', 'inspectorGate', 'inspectorRow', 'twoMonthMonth', 'twoMonthGroups', 'twoMonthNoteOf', 'twoMonthJobs'];
function bagSrc() {
  return "if(typeof SHELF_DEFAULT_MONTHS==='undefined'){ var SHELF_DEFAULT_MONTHS=24, SHELF_MAX_MONTHS=36; }\n"
    + grabTopVar('BAG_MON', '[') + '\n' + BAG_FNS.map(grab).join('\n') + '\n' + bagNoSrc(); }
/* 2026-12-27b (D-491): what cannot be true (dates, printed prices, the price on packed bags), for any suite that runs printPolicyOL,
   dfSubmitCorrect or the Correct sheet of a PO or a product. The helpers it calls are given only when the suite has none of its own. */
function trueSrc() { const a = html.indexOf('/* ===== WHAT CANNOT BE TRUE - 2026-12-27b'), b = html.indexOf('/* ===== WHAT CANNOT BE TRUE - END');
  if (a < 0) return '';
  return "if(typeof TODAY==='undefined'&&typeof evToday==='undefined'){ var TODAY=new Date(); }\nif(typeof nlTkCanFetch==='undefined'){ var nlTkCanFetch=function(){ return false; }; }\n" + ['prOrder', 'num2', '_r2', 'packFmt', 'localDateOf', 'evToday', 'tinyDay', 'unitOf', 'qsEsc', '_pe', 'bpBtn'].map(n => { try { return "if(typeof " + n + "==='undefined'){ var " + n + "=" + grab(n) + "; }"; } catch (e) { return ''; } }).join('\n') + '\n' + html.slice(a, b); }
/* 23b (D-462): the number on the bag, for any suite that runs doPack */
const BAGNO_FNS = ['lotBaseNo', 'lotBrandNo', 'bagClean', 'bagKey', 'bagShapeOk', 'bagBrand', 'bagKnown', 'bagTakenBy', 'bagTaken', 'bagRows', 'bagSt', 'bagAnswerOf', 'bagAskOf', 'bagAllowed', 'bagFault', 'bagStop', 'bagOdd', 'bagOwnUsual'];
function bagNoSrc() { return BAGNO_FNS.map(grab).join('\n') + "\nif(typeof renderPackModal==='undefined'){ var renderPackModal=function(){}; }"; }
/* 29a (D-358): the sign-off table and maySign, for any suite that runs a gate that saves a signature (coaReview,
   approveRelease, reviewTruck, lotQASubmit, ...). Those gates now ask maySign. TRUCK_REVIEW_ROLES is given only when
   the suite has not set its own; the gates' other helpers (hardRole, canEdit, labCovers) stay the suite's to load. */
/* 2026-11-03a: Correct a record by area (DF_AREAS and its helpers), for any suite that runs a Correct a record writer */
/* 11-03b: CORRECT_ENTITY's role lists are the DF_AREAS arrays, so a sandbox that runs the registry needs DF_AREAS first. */
function correctEntitySrc() { return grabTopVar('DF_AREAS', '{') + '\n' + grabObj('CORRECT_ENTITY'); }
function dfSrc() { return grabTopVar('DF_AREAS', '{') + '\n' + ['dfMay', 'dfMayOp', 'dfAnyArea', 'dfWho', 'dfLineFixMay', 'dfLineFixCan', 'dfOn'].map(grab).join('\n') + "\nvar DF_OFF_MSG='Corrections are switched off. The COO turns them on under Correct a record, Corrections switch.';\n" + (html.match(/^var DF_LINEFIX_WHO='[^']*';$/m) || (() => { throw new Error('harness: DF_LINEFIX_WHO not found in the app'); })())[0] + "\n"; }   /* 17m (A22): read from the app, not a copy */
function signoffSrc() {
  const pickBlock = (start, end) => { const a = html.indexOf(start); if (a < 0) throw new Error('not found: ' + start); return html.slice(a, html.indexOf(end, a) + end.length); };
  return "if(typeof TRUCK_REVIEW_ROLES==='undefined'){ " + pickBlock('var TRUCK_REVIEW_ROLES=', ';') + " }\n"
    + pickBlock('var SIGNOFF_RULES={', '\n};') + '\n' + grab('signoffRoles') + '\n' + grab('maySign'); }
/* 3 Nov 2026 (D-357): the test data, data/state.json, is a copy of live from 16 Jul. Since 29 Oct the COO holds
   his rights and screens as ticks like every other role, and live O2S wrote those ticks once, on its first start
   (cooUnlockV1 in o2s.html, and the same step in o2s-rolesvc.js). The old copy never had that start, so every suite
   that acts as the COO on it was refused (7 files failed after 11-02a). Here the app's own cooUnlockV1 is run on a
   copy of the test data, written to a temporary file for this run only; data/state.json itself is not changed. */
STATE = (function liveLikeState() {
  if (!fs.existsSync(STATE_RAW)) return STATE_RAW;   /* review 3 Nov: a fresh clone has no data/state.json; leave it to the suites that need it */
  const raw = JSON.parse(fs.readFileSync(STATE_RAW, 'utf8'));
  if (!raw || !raw.data || !raw.data.masters || raw.data.masters._cooUnlockV1) return STATE_RAW;
  const a = html.search(/const SCREENS\s*=\s*\[/);
  if (a < 0) throw new Error('harness: SCREENS not found in o2s.html');
  const ctx = vm.createContext({ Date, JSON });
  vm.runInContext(grabTopVar('RIGHTS', '[') + '\nvar SCREENS=' + matchBlock(html.indexOf('[', a), 'SCREENS', '[') + ';\n' + grab('cooUnlockV1'), ctx);
  ctx.__s = raw.data; vm.runInContext('cooUnlockV1(__s);', ctx);
  if (!raw.data.masters._cooUnlockV1) throw new Error('harness: cooUnlockV1 did not run on the test data');
  const out = path.join(require('os').tmpdir(), 'o2s-test-state-' + process.pid + '-' + Math.random().toString(36).slice(2, 8) + '.json');
  fs.writeFileSync(out + '.part', JSON.stringify(raw)); fs.renameSync(out + '.part', out);   /* written whole, then named */
  process.on('exit', () => { try { fs.unlinkSync(out); } catch (e) {} });
  return out;
})();
/* 2026-12-17n (A14): the close-short figure and the packed-stock question read these. Appended to a sandbox's own source, each one
   is defined only where the sandbox has none, so a test's own stub (lotsFor, nlLotHold...) is kept. */
const SC_FNS = ['partBag', 'partBagCompletes', 'partBagAt', 'partBagNote', 'scOrderOf', 'scHeldKg', 'scStillToShip', 'scAtVanFree', 'scLotAnswered', 'scShipsOk', 'scGotKg', 'scGapOf', 'scStockGate', 'scStockRec', 'scStockBlock', 'lotsFor', 'nlLotHold', 'nlAtVan', 'localDateOf', 'cmpAddDays'];
function scSrc() { return '\n' + SC_FNS.map(n => 'if(typeof ' + n + '==="undefined") globalThis.' + n + '=(' + grab(n) + ');').join('\n') +
  "\nif(typeof state==='undefined') globalThis.state={orders:[],packingLog:[],nlCases:[]}; if(typeof SC_SHIPS_DAYS==='undefined') globalThis.SC_SHIPS_DAYS=30; if(typeof PART_BAG_MAX==='undefined') globalThis.PART_BAG_MAX=100; if(typeof NL_CODES==='undefined') globalThis.NL_CODES={raise:'case.notlift_raise'};\n"; }
/* 2026-12-27f: bad bags in a lot, for tests that load only pieces of the page */
function badBagSrc() { const a = html.indexOf('/* ===== BAD BAGS IN THE LOT, AND POUCHES WASTED'), b = html.indexOf('var _piBusy=0;', a); if (a < 0 || b < 0) throw new Error('bad bags block not found'); return html.slice(a, b); }
/* 27h: QA read the right price and pack size off the bag (run inside the page, the packed lot sheet open) */
function whichDateSrc() { const a = html.indexOf('/* ===== WHICH DATE IS WRONG? - 2026-12-28a'), b = html.indexOf('/* ===== WHICH DATE IS WRONG? - END'); if (a < 0 || b < 0) throw new Error('which date block not found'); return html.slice(a, b); }   /* 2026-12-28a */
const FILL_BAG = "(function(){ var c=brCtx(); if(!c||!c.L.length) return; var w=brWant(c.o,c.l,c.L), b=packInspForm.bag=brNew(); b.none=w.price===0; b.price=w.price>0?String(w.price):w.price===null?'1':''; if(w.price===0) b.price=''; if(w.price===null) b.hand='pass'; b.size=String(w.size||1); })();";
module.exports = { whichDateSrc, FILL_BAG, badBagSrc, trueSrc, scSrc, SC_FNS, bagSrc, bagNoSrc, BAGNO_FNS, BAG_FNS, sandbox, ok, eq, report, grab, grabObj, grabTopVar, matchBlock,
                   authModelSrc, AUTH_MODEL_FNS, APP, STATE, STATE_RAW, html, signoffSrc, dfSrc, correctEntitySrc };
function report(label) {
  console.log('\n' + label + ': ' + pass + ' passed, ' + fail + ' failed');
  fails.forEach(f => console.log('  FAIL  ' + f));
  return fail;
}

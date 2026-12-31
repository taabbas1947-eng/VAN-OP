/* THE QUEUE SHELL, LIVE — 2026-09-23s.
   Tahir, 23 Sep night: "it should look like a totally new universe when people
   land next time", "always choose the Queue Shell for queues", "Queue Shell
   everywhere", "a totally new kind of back office which is easy to move, assign
   a role, and clearly grant rights for each role at the time of assignment".
   Four words in the header: Today · Plant · Back Office · Guide. Plant is the
   Firefighter with 3 lights, not a list of dashboard tiles. Back Office is
   jobs. People is a list of people, not a matrix. Run: node shell.test.js */
const H = require('./harness.js');
const { ok, eq, report, grab, html } = H;

/* ================= 1. THE SHELL ================= */
ok('the Queue Shell stylesheet is in the file', /<style id="qs-shell">/.test(html));
ok('IBM Plex is loaded', /fonts\.googleapis\.com\/css2\?family=IBM\+Plex\+Mono/.test(html));
ok('the sidebar and the menu button never show; the search box shows only when opened (Tahir, 27 Nov: search icon in header, 2026-11-27a)', /\.side,\.navbackdrop,\.navtoggle,#densityBtn,\.livepill,\.helpbar,#sidefoot,\.tbspace\{display:none!important\}/.test(html) && /\.cmdk\{display:none\}\.cmdk\.open\{display:flex/.test(html));
ok('the header carries the 4 words and the person', /<header class="qs-top" id="qsTop">/.test(html) && /<nav class="qs-nav" id="qsNav"/.test(html) && /<div id="qsMe">/.test(html) && /id="qsClock"/.test(html));
const nav = (() => { const m = /\nconst NAV_GROUPS=\[/.exec(html); return m ? H.matchBlock(m.index + 1, 'NAV_GROUPS', '[') : ''; })();
eq('25h/25o: 6 groups - How are we doing and Samples join the header, each for its own people', (nav.match(/label:'/g) || []).length, 6);
['Today', 'Plant', 'Back Office', 'Guide'].forEach(w => ok("the word '" + w + "' is in the header", new RegExp("label:'" + w + "'").test(nav)));
ok('25h: How are we doing is in the header, and renderTopNav shows it only to COO / CFO / Plant Manager', /label:'How are we doing', ids:\['dash'\]/.test(nav) && /if\(id==='dash'&&!howMay\(\)\) return;/.test(html));
ok('Report Center is gone from the header (its screens are links under Plant)', !/Report Center/.test(nav));
const rtn = grab('renderTopNav');
ok('renderTopNav fills the header from NAV_GROUPS', /NAV_GROUPS\.forEach/.test(rtn) && /canView\(state\.role,id\)/.test(rtn));
ok('the person pill shows name and TITLE, and explains role vs title', /personTitle\(/.test(rtn) && /decides your buttons/.test(rtn) && /what you are called/.test(rtn));
ok('the person pill has Sign out', /onclick="logout(Ask)?\(\)"/.test(rtn));   /* 21a: logoutAsk asks first while a change is unsaved */
const rnd = grab('render');
ok('render() stamps the screen on <body> and fills the header', /setAttribute\('data-screen',state\.screen\)/.test(rnd) && /renderTopNav\(\)/.test(rnd));
ok('the old sidebar render no longer assumes #nav exists', /if\(\$\('nav'\)\) \$\('nav'\)\.innerHTML=html;/.test(grab('renderNav')));
ok('the top bar hides on the 4 main screens, People, Orders and Reports (24k)', /body\[data-screen="today"\] \.topbar,body\[data-screen="dash"\] \.topbar,body\[data-screen="budget"\] \.topbar,body\[data-screen="plant"\] \.topbar,body\[data-screen="backoffice"\] \.topbar,body\[data-screen="instructions"\] \.topbar,body\[data-screen="users"\] \.topbar,body\[data-screen="tracker"\] \.topbar,body\[data-screen="reports"\] \.topbar/.test(html));

/* ================= 2. TODAY IN THE QUEUE SHELL'S SHAPE ================= */
const st = grab('screenToday'), card = grab('tdCardHTML');
ok('3 tiles: waiting, past due, done today', /tdTallyHTML\(own\.length,lateOwn\)/.test(st) && /waiting<\/span>/.test(grab('tdTallyHTML')) && /past due/.test(grab('tdTallyHTML')) && /done today/.test(grab('tdTallyHTML')));
ok('"Waiting on you" with the count, like the artifact; "Open in the plant" for the COO\'s whole-plant view (23u)', /'Open in the plant':'Waiting on you'\)\+'<span class="cnt">'\+own\.length\+'<\/span>/.test(st));
ok('a card is STAGE / title / line / chips', /<div class="tdstage">'\+stage\+'<\/div><div class="tdtitle">'\+ttl\+'<\/div>/.test(card));
ok('a production run says so on the card', /'Production run'/.test(card));
ok('the card colour is the JOB clock: amber 1 to 6 days, red from 7 (07h, as on Plant)', /g\.days>=7\?' late':\(g\.days>0\?' warn':''\)/.test(card));
/* 23u: what the outside UX review changed */
const tags = grab('tdTags');
ok('the main chip is the job\'s own age, not the customer\'s promise', /waiting '\+g\.days\+' d/.test(tags) && /new today/.test(tags) && /d past promise/.test(tags) && !/days past promise/.test(tags));
ok('the list is oldest JOB first', /\(b\.days-a\.days\)\|\|\(b\.late-a\.late\)/.test(grab('tdGroups')));
ok('escalations are one card per role, with their list inside', /tdEscByRoleHTML\(esc\)/.test(st) && /See their list/.test(grab('tdEscByRoleHTML')) && /roleTitle\(r\)/.test(grab('tdEscByRoleHTML')));
ok('the COO starts orders only', /state\.role==='COO'\) b=b\.filter\(function\(x\)\{ return x\[0\]==='@tdNewEntry\(\)'; \}\)/.test(grab('tdStarts')));
ok('a late-reason card is titled by the order, not by its own label', /var ttl=\(g\.key\.indexOf\('prod:'\)===0\)\?title:sub/.test(card));
ok('the empty state does not lecture', !/honest answer/.test(st));
ok('the phone does not repeat the name under the header', /@media \(max-width:820px\)\{\.tdwho\{display:none\}\}/.test(html));
ok('done today is counted from the action log, per person', /e\.by===me/.test(grab('tdDoneCount')));

/* ================= 3. PLANT: 3 lights ================= */
const SCREENS = H.grabTopVar ? null : null;
ok("SCREENS has a screen with id 'plant', owned by every role", /\{id:'plant', name:'Plant'[^\n]*owners:\['KAM','Supply Chain','Production','Production Manager','Lab Rep','AQCM','QCM','QA Inspector','Plant Manager','CFO','COO','Supply Chain Officer','Finance Desk Officer','Finance','Warehouse'\]/.test(html));
ok('render() knows it', /plant:screenPlant/.test(rnd));
const pl = grab('screenPlant');
ok('exactly 4 lights: 3 from the Firefighter lists, the 4th stuck batches (24b)', /k:'delayed',t:'Late orders'/.test(pl) && /k:'holds',t:'Not yet delivered'/.test(pl) && /k:'material',t:'Waiting on material'/.test(pl) && /k:'stuck',t:'Stuck batches'/.test(pl) && (pl.match(/\{k:'/g) || []).length === 4);
{
  const sb = grab('plStuckBatches') + grab('plBatchClass') + grab('_plRow');
  ok('a stuck batch (15f): no output 3 days, waiting for the lab 2 days, all packed 2 days, or an order line with nothing packed for 7 days', /PL_STUCK_NO_OUTPUT_DAYS=3, PL_STUCK_MADE_OPEN_DAYS=2, PL_LINE_STUCK_DAYS=7/.test(html) && /No output logged for /.test(sb) && /nothing packed yet/.test(sb) && /Close it/.test(sb) && / waiting for /.test(sb));
  ok('last move = the latest shift entry OR pack record on the batch, else the day it opened', /state\.shiftEntries/.test(grab('plBatchMove')) && /state\.packingLog/.test(grab('plBatchMove')) && /b\.openedDate\|\|b\.date/.test(grab('plBatchMove')));
  ok('a row opens the run sheet for a PO batch, else the shift log, the close, or the batch page', /openRun\('/.test(sb) && /openCloseBatch\('/.test(sb) && /openShiftLog\('/.test(sb) && /prodBatchSel='/.test(sb));
  ok('pools and by-products are never stuck; a closed batch only while it holds kept stock to pack (15f)', /b\.voided\|\|b\.pool\|\|b\.disposition==='byproduct'/.test(sb) && /if\(b\.status!=='open'&&!ready\) return null;/.test(sb));
  ok('nothing is written', !/save\(\)/.test(sb));
}
ok('the lights come from fireLists(), the same numbers the Firefighter had', /var F=fireLists\(\)/.test(pl));
ok('a light counts ORDERS, not lines', /m\[r\.po\]=1/.test(pl) && /Object\.keys\(m\)\.length/.test(pl));
ok('tap a light, get only that list', /plSel=plSel===/.test(pl) && /if\(sel && sel\.k==='delayed'\)/.test(pl));
ok('late orders are one row per ORDER, lines inside (R14)', /one row per ORDER/.test(pl) && /byPo\[r\.po\]/.test(pl));
ok('a row has the action, for people who may act', /plCanAct\(\)&&g\.act/.test(pl) && /plCanAct\(\)&&r\.act/.test(pl));
ok('the KAM reads, never acts (C9)', /state\.role!=='KAM'/.test(grab('plCanAct')));
ok('every department on one line: lead, jobs waiting, oldest, on late orders', /plDeptLines\(\)/.test(pl) && /jobs waiting/.test(pl) && /oldest job/.test(pl) && /on late orders/.test(pl));
ok('a department with no lead says so, in red', /no lead named/.test(pl));
ok('the floor is stage words per open order', /plFloor\(\)/.test(pl) && /lineBucket\(o,l\)/.test(grab('plFloor')));
ok('Find an order sits at the top of Plant, with All orders and Reports beside it (23u)', /id="plFind"/.test(pl) && /plFilterFloor\(\)/.test(pl) && /setScreen\(\\'tracker\\'\)/.test(pl) && /setScreen\(\\'reports\\'\)/.test(pl) && pl.indexOf('pl-find') < pl.indexOf('qs-tally'));
ok('Trucks waiting includes orders ready with no truck yet (23u)', /F\.holds\.concat\(plReadyNoTruck\(\)\)/.test(pl) && /it\.label!=='Ship'/.test(grab('plReadyNoTruck')));
ok('department counts are the jobs Today counts (23u)', /tdGroups\(byDept\[d\]\)/.test(grab('plDeptLines')));
ok('Plant no longer calls itself read-only while every row has a button', !/read-only/.test(pl));
ok('no money on Plant', !/price|PKR|fmtRs|\bRs\b|invoice|budget/i.test(pl + grab('plDeptLines') + grab('plFloor')));
ok('the customer name on Plant is the short one, never the code', /plClient\(/.test(pl) && /_tdClient/.test(grab('plClient')));
eq('plDays: today', (() => { const f = new Function(grab('plDays') + ';return plDays;')(); return f(0); })(), 'today');
eq('plDays: 3 d', (() => { const f = new Function(grab('plDays') + ';return plDays;')(); return f(3); })(), '3 d');
eq('plTone: empty is ok', (() => { const f = new Function(grab('plTone') + ';return plTone;')(); return f([], 0); })(), 'st-ok');
eq('plTone: a week is over', (() => { const f = new Function(grab('plTone') + ';return plTone;')(); return f([1], 7); })(), 'st-over');
eq('plTone: less than a week is late', (() => { const f = new Function(grab('plTone') + ';return plTone;')(); return f([1], 2); })(), 'st-late');

/* ================= 4. BACK OFFICE: jobs ================= */
const bo = grab('screenBackOffice'), bj = grab('boJobs');
ok('Back Office renders from boJobs, not tiles (the list itself became desks in 24g)', /boJobs\(\)/.test(bo) && !/bo-tile/.test(bo));
['Approve a customer', 'Add a customer', 'attach a base to a brand', 'Set the budget for FY', 'Allocate to clients', 'Give someone access', 'Change what a role may do', 'Reference lists', 'Reconcile packing', 'Correct a record', 'Recipes and lab templates']
  .forEach(j => ok("job: " + j, bj.indexOf(j) > -1));
ok('a job carries its count', /pend\+' waiting'/.test(bj) && /chSet\+' of '\+BUDGET_CHANNELS\.length/.test(bj) && /unsettled\+' base to settle'/.test(bj));
ok('Reconcile reads reconCompute() (reconRows never existed)', /reconCompute\(\)/.test(bj) && !/reconRows/.test(bj));
ok('Approve a customer and the budget are CFO/COO jobs (R7, R8, R9)', /isFin=\(state\.role==='COO'\|\|state\.role==='CFO'\)/.test(bj));
ok('Correct a record shows for whoever holds a part of it (11-03a, D-362)', /ok:dfAnyArea\(\)&&canView\(state\.role,'datafix'\)/.test(bj));
ok('Add a customer opens the form itself', /custStartAdd\(\)/.test(bj));
ok("boOpen sets the admin tab and opens the card", /admTab=tab/.test(grab('boOpen')) && /acOpen\[card\]=true/.test(grab('boOpen')));
ok('a Back Office job opens its one card ALONE: tabs and other cards are not shown (23x)', /boFocus=card\|\|''/.test(grab('boOpen')) && /\.ac2gbar/.test(grab('boFocusApply')) && /details\.acard/.test(grab('boFocusApply')) && /else d\.style\.display='none'/.test(grab('boFocusApply')) && /boFocusApply\(\);\n\}/.test(html));
ok('the page title becomes the job, under Back Office', /ss\.textContent='Back Office'/.test(grab('boFocusApply')));
ok('leaving Setup by any other route clears the focus', /if\(id!=='admin'\) boFocus='';/.test(grab('setScreen')));
ok('Back Office leaves the header when the person has no job there (23u)', /if\(id==='backoffice'\)\{ try\{ if\(!boJobs\(\)\.length\) return; \}catch\(e\)\{\} \}/.test(rtn));
ok('Give someone access shows only to whoever can edit People (23u)', /ok:canView\(state\.role,'users'\)&&screenEditOK\('users'\)/.test(bj));

/* ================= 5. PEOPLE, NOT A MATRIX ================= */
const pp = grab('screenPeople'), pr = grab('ppRender'), ps = (() => { const i = html.indexOf('\nasync function ppSave('); return i < 0 ? '' : H.matchBlock(i + 1, 'ppSave'); })();
ok('the People screen replaces the Users & Access table', /function screenUsers\(\)\{ screenPeople\(\); loadUsers\(\); \}/.test(html) && /if\(state\.screen==='users'\) screenPeople\(\); \}/.test(html));
ok('people are listed by department, with role, login and title', /roleDeptId\(u\.role\)/.test(pp) && /personTitle\(u\.username,u\.role\)/.test(pp) && /login <span class="mono">/.test(pp));
ok('what a role can do is written as sentences from the LIVE rights', /RIGHTS_LIVE\[r\.code\]!==true\) return/.test(grab('roleSentences')) && /mayRole\(role,r\.code\)/.test(grab('roleSentences')));
ok('the screens a role can edit or read come from the same accessLevel the app uses', /accessLevel\(role,s\.id\)/.test(grab('roleScreens')));
ok('a move shows before -> after: gains and loses', /Before \\u2192 after|Before → after/.test(pr) && /roleDiffHTML\(ppEdit\.from,ppEdit\.role\)/.test(pr) && /Gains/.test(grab('roleDiffHTML')) && /Loses/.test(grab('roleDiffHTML')));
ok('the move needs confirming', /Confirm the move/.test(pr));
ok('the sheet also resets a password and renames', /Reset password/.test(pr) && /Rename/.test(pr) && /type="password"/.test(pr));
ok('every save is the same PUT Users & Access makes', /fetch\('\/api\/users\/'\+encodeURIComponent\(old\),\{method:'PUT'/.test(ps));
ok('nothing here deletes', !/DELETE/.test(ps + pp + pr));
ok('the password is sent only when the COO typed one, and only by that sheet', /if\(ppEdit\.mode==='password'\)\{ if\(!ppEdit\.password\)/.test(ps) && /body\.password=ppEdit\.password/.test(ps));
ok('only a person with Edit on People can change people', /screenEditOK\('users'\)/.test(grab('ppCan')) && /if\(!ppCan\(\)\)/.test(ps));
ok('a password reset is logged without the password', /logAction\('Password reset for '\+un\)/.test(ps) && !/logAction\([^)]*password\)/i.test(ps.replace("logAction('Password reset for '+un)", '')));
ok('the Roles view says: roles only, an exception becomes a new role', /an exception for one person becomes a new role/.test(pp));
ok('a move reads Role: A -> B, signs as: X -> Y (23u)', /Role: <b>'\+qsEsc\(ppEdit\.from\)/.test(pr) && /signs as: <b>'\+qsEsc\(personTitle\(ppEdit\.username,ppEdit\.from\)\)/.test(pr));
ok('no code slugs in the sentences (23u)', !/qsEsc\(s\.code\)/.test(grab('roleSentencesHTML')));
ok('the only COO cannot be moved out of COO (23u)', /ppEdit\.from==='COO'&&ppEdit\.role!=='COO'/.test(ps) && /coos<=1/.test(ps));
ok('Add a person shows what the chosen role can do before the person exists', /roleSentencesHTML\(uForm\.role\)/.test(pp));
ok('Production Manager and Finance Desk Officer file into a department by id', /'production-manager':'production', 'finance-desk-officer':'finance'/.test(html));

/* ================= 6. GUIDE: roles and titles ================= */
const rt = grab('rolesTitlesCard');
ok('the Guide opens on My job (24j); Roles and titles is the Everyone tab', /guideTab==='everyone'\) h\+=rolesTitlesCard\(\)/.test(grab('guidePage')) && /var guideTab='job'/.test(html));
ok('Your day lists what reaches the role, the button, and who gets it next', /tdRoleJobs\(role\)/.test(grab('yourDayCard')) && /your button: /.test(grab('yourDayCard')) && /TD_NEXT\[l\]/.test(grab('yourDayCard')));
ok('the Reference is built from the app tables (07h), the manual is for COO/CFO/PM', /function guideReference\(\)/.test(html) && /\(state\.role==='COO'\|\|state\.role==='CFO'\|\|state\.role==='Plant Manager'\)\?backOfficeManualCard\(\):''/.test(html));
ok('it says a role is not a job title, in the words Tahir asked for', /A role is not a job title\./.test(rt) && /roles are added and never renamed/.test(rt) && /Two people can hold one role and sign differently/.test(rt));
ok('it lists every role under its department with the people who hold it', /roleDeptId\(r\.name\)===d\.id/.test(rt) && /u\.role===r\.name/.test(rt) && /signs as/.test(rt));

/* ================= 7. BUILD ================= */
ok("BUILD_ID is 2026-09-23t or later", /var BUILD_ID='(?:2026-(09-(2(3[t-z]|4[a-z])|2[5-9][a-z]|3[0-1][a-z])|1[0-2]-[0-3][0-9][a-z])|20(?:2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])'/.test(html));
/* 24f: one verb from the card to the save; the certificate on a phone */
{
  ok('the truck sheet is called Plan the truck and is read back before it is saved (2026-12-22p)', /<h2>Plan the truck — \$\{o\.po\}<\/h2>/.test(html) && /onclick="saveDispatch\(\)">Check and save</.test(html) && /Yes, save the plan</.test(html) && !/Load a truck — /.test(html) && !/onclick="saveDispatch\(\)">Record shipment</.test(html));
  ok('its products are a list on a phone', /<table class="dl-tbl">/.test(html) && /\.dl-tbl thead\{display:none\}/.test(html));
  ok('a job on one product line is named by the product', /if\(it\.o && it\.l && it\.l\.brand\) return _tdEsc\(it\.l\.brand\)/.test(grab('_tdWhat')));
  ok('the certificate pans on a phone instead of breaking', /#coaFS \.sheet-wrap\{overflow-x:auto/.test(html) && /#coaFS \.sheet\{min-width:760px\}/.test(html));
  ok('the certificate bar wears the shell', /#coaFS \.cofbar\{background:var\(--surface\);color:var\(--ink\);border-bottom:2px solid var\(--kraft\)/.test(html));
}
/* 24e: the person who loads does not release */
{
  const f = new Function(grab('seedLoadRightV1') + ';return seedLoadRightV1;')();
  const st = { masters: { roles: [{id:'supply-chain',name:'Supply Chain'},{id:'warehouse',name:'Warehouse'},{id:'supply-chain-officer',name:'Supply Chain Officer'},{id:'production',name:'Production'}],
    roleRights: { 'supply-chain': {'shipment.load': true, 'shipment.plan': true}, 'warehouse': {'shipment.load': true}, 'supply-chain-officer': {}, 'production': {'batch.open': true} } } };
  f(st);
  ok('Lead Supply Chain loses loading, keeps the rest', st.masters.roleRights['supply-chain']['shipment.load'] === false && st.masters.roleRights['supply-chain']['shipment.plan'] === true);
  ok('the Warehouse keeps it; the Warehouse Assistant gets it', st.masters.roleRights['warehouse']['shipment.load'] === true && st.masters.roleRights['supply-chain-officer']['shipment.load'] === true);
  ok('nobody else is touched', st.masters.roleRights['production']['shipment.load'] === undefined);
  ok('it is logged with the ruling, marked decided, and runs once', /the person who loads does not release/.test((st.actionLog||[]).map(e=>e.what).join(' ')) && st.masters.roleRightsSet['supply-chain']['shipment.load'] === true && (st.masters.roleRights['supply-chain']['shipment.load'] = true, f(st), st.masters.roleRights['supply-chain']['shipment.load'] === true));
  ok('it runs in ensureState after the acknowledge seed', /seedAckRightV1\(s\); seedLoadRightV1\(s\);/.test(html));
}
/* 24d: "Done. Now waiting on Masab." */
{
  ok('opening a job snapshots the queue; save() looks for what appeared', /tdNoteTaken\(key\)/.test(grab('tdTake')) && /if\(typeof tdAfterSave==='function'&&tdLastTaken\) tdAfterSave\(\)/.test(grab('save')));
  const src = grab('tdSnapKeys') + grab('tdNoteTaken') + grab('tdHolderNames') + grab('tdAfterSave') + 'var tdLastTaken=null;';
  ok('the helper does not shadow the Guide\'s tdWhoHolds', (html.match(/function tdWhoHolds\(/g) || []).length === 1 && /function tdHolderNames\(/.test(html));
  let items = [{label:'Lab QC', role:'Lab Rep', o:{id:'O1'}}], toasts = [];
  const env = { actionItems: () => items, acKey: it => it.label + '|o:' + it.o.id, usersList: [{name:'Masab Rasheed', role:'AQCM'}], TD_LABEL: {'Review':{title:'Needs your signature'}}, roleTitle: r => r, toast: m => toasts.push(m), setTimeout: (f) => f(), Date: Date };
  const f = new Function(...Object.keys(env), 'items', src + ';tdNoteTaken("Lab QC|o:O1"); items.length=0; items.push({label:"Review", role:"AQCM", o:{id:"O1"}}); tdAfterSave(); return 1;');
  f(...Object.values(env), items);
  ok('after the job is gone and a new one appeared on the same order, the toast names the next person', toasts.length === 1 && /Now waiting on Masab Rasheed — needs your signature\./.test(toasts[0]), toasts.join(' | '));
  toasts.length = 0; items = [{label:'Lab QC', role:'Lab Rep', o:{id:'O1'}}];
  env.actionItems = () => items;
  const g = new Function(...Object.keys(env), 'items', src + ';tdNoteTaken("Lab QC|o:O1"); tdAfterSave(); return 1;');
  g(...Object.values(env), items);
  ok('while the job is still there (a save that did not finish it), nothing is said', toasts.length === 0);
  ok('nothing is written', !/save\(\)/.test(grab('tdAfterSave') + grab('tdNoteTaken')));
}
/* 24c: the 2-person rules can refuse */
{
  ok('the sign-offs stay OUT of the catalogue', ['inspection.perform','coa.draft','coa.review','coa.approve','shipment.release','dc.approve'].every(c => !new RegExp("code:'" + c.replace('.', '\\.') + "'").test(html.replace(/var SIGNOFF_RULES=\{[\s\S]*?\n\};/, ''))));   /* the sign-off table names each one's code (D-359); the catalogue is everything else */
  ok('but each one names the role that holds it today', /var SIGNOFF_ROLES=\{'inspection\.perform':\['QA Inspector'\],'coa\.draft':\['Lab Rep','AQCM','QCM'\],'coa\.review':\['AQCM'\],'coa\.approve':\['QCM'\],'shipment\.release':\['Plant Manager'\],'dc\.approve':\['Plant Manager'\],'shipment\.review':\['Supply Chain','Warehouse'\]\}/.test(html));
  ok('separationRefusal reads a sign-off half from that map and never grants it', /holdsCode\(targetRole,other\)/.test(grab('separationRefusal')) && /rightByCode\(code\)\?mayHere\(role,code\):holdsSignoff\(role,code\)/.test(grab('holdsCode')));
  ok('the Roles editor shows a rule already broken', /sodConflicts\(role\)/.test(grab('roleEditorHTML')) && /A 2-person rule is broken/.test(grab('roleEditorHTML')));
  ok('on the certificate the rule is per person: drafter cannot review or approve, reviewer cannot approve', /h\.coa\.draftedBy=sigStamp\(\)/.test(html) && /coaSamePerson\(h\.coa\.draftedBy/.test(grab('coaReview')) && /coaSamePerson\(h\.coa\.reviewer/.test(grab('coaApprove')) && /coaSamePerson\(h\.coa\.draftedBy/.test(grab('coaApprove')));
  const f = new Function('state', grab('coaSamePerson') + ';return coaSamePerson;');
  const me = { currentUser: { name: 'Masab Rasheed', username: 'masab' } };
  ok('same login = same person', f(me)({ user: 'masab', name: 'X' }, '') === true);
  ok('same typed name = same person', f(me)(null, ' masab rasheed ') === true);
  ok('another person is not', f(me)({ user: 'himayat', name: 'Himayat Hussain' }, 'Mubeen Ahmad') === false);
}
/* 24a: your people */
{
  const yp = grab('tdYourPeople'), ev = grab('evAllStamps');
  ok('a lead\'s Today ends with Your people, before done-today', /tdYourPeople\(\);\n  h\+=tdDoneToday\(\);/.test(grab('screenToday')));
  ok('only the lead\'s own departments (TD_LEADS); the COO sees all', /TD_LEADS\[state\.role\]/.test(yp) && /state\.role==='COO'\?null/.test(yp));
  ok('each person: waiting on their role, oldest, done today, current % (2026-11-27f: the card shows waiting and oldest; done today and % current are in the list a tap opens)', / waiting<\/span>/.test(yp) && /'on hold':'today'/.test(yp) && /done today/.test(grab('openPersonList')) && /% current/.test(grab('openPersonList')));
  ok('current comes from the app\'s own entry stamps: recordedBy, actualDate, recordedAt, enteredLate', /x\.recordedAt&&x\.recordedBy&&x\.actualDate/.test(ev) && /enteredLate/.test(ev));
  ok('the walk never reads the action log, audit, corrections or masters as stamps', /k==='actionLog'\|\|k==='audit'\|\|k==='corrections'\|\|k==='masters'/.test(ev));
  ok('one honest number for the department, over 7 days', /deptCur=ppCurrent\(/.test(yp) && /7\)/.test(yp) && /one number/.test(yp));
  ok('tap a person for their list', /openPersonList\(/.test(yp) && /tdGroups\(all\)/.test(grab('openPersonList')));
  ok('nothing is written', !/save\(\)/.test(yp + ev + grab('openPersonList')));
  const f = new Function(grab('ppCurrent') + ';return ppCurrent;')();
  const TODAY = new Date();
  const g = new Function('TODAY', grab('ppCurrent') + ';return ppCurrent;')(TODAY);
  const r = g([{at:new Date(Date.now()-86400000).toISOString(),late:false},{at:new Date(Date.now()-2*86400000).toISOString(),late:true},{at:'2020-01-01T00:00:00Z',late:true}], 7);
  ok('current = on-time stamps over stamps in the window; old ones ignored', r.n === 2 && r.ok === 1 && r.pct === 50);
}
/* 23z: Orders you can read */
{
  const so = grab('screenOrders'), oc = grab('ordCardHTML');
  ok("the 'tracker' screen renders screenOrders now", /tracker:screenOrders,/.test(html));
  ok('3 tiles: open, past promise, delivered or closed', /open<\/span>/.test(so) && /past promise/.test(so) && /delivered or closed/.test(so));
  ok('one search box, no matrix, no group-by, no saved views, no 8 stage chips', /id="ordFind"/.test(so) && !/trkViewSw|trkGroup|trkSavedViews|FILTER STAGE/.test(so));
  ok('a card says where it stands, who acts next, how late, how much delivered', /NEXT_ACT\[b\]/.test(oc) && /ordNextWho\(b\)/.test(oc) && /d past promise/.test(oc) && /Kg\/L delivered/.test(oc));
  ok('who acts next is written as the TITLE, not the role code', /roleTitle\(owner\)/.test(grab('ordNextWho')));
  ok('tap a card for the journey (the sheet since 24i)', /openOrderSheet\(/.test(oc));
  ok('late orders first, then by days late', /var la=isOverdue\(a\)\?1:0, lb=isOverdue\(b\)\?1:0/.test(so) && /daysOver\(a\)/.test(so));
  ok('a search that arrives from elsewhere (trkSearch) is honoured', /if\(trkSearch&&!ordQ\)\{ ordQ=trkSearch;/.test(so));
  ok('the COO\'s Close this PO sits on the card; never on a delivered or closed one', /closePOButtonHTML\(o\)/.test(oc) && /!done&&!shut/.test(oc));
  ok('no price on Orders', !/price|PKR|\bRs\b/i.test(so + oc));
}
/* 23y: close a PO, the product sheet, a new base reaches the floor */
{
  const sub = (() => { const i = html.indexOf('\nfunction submitClosePO('); return i < 0 ? '' : H.matchBlock(i + 1, 'submitClosePO'); })();
  ok('po.close exists in the catalogue, COO only, not delegable', /\{code:'po\.close',\s+dept:'leadership', name:'Close a whole PO', delegable:false,/.test(html) && /code:'po\.close'[\s\S]{0,400}legacy:\{kind:'hard', roles:\[\]\}/.test(html));
  ok('the COO closes every open line in one act, approved in the same act', /approvedBy:who,approvedAt:now,poClose:true/.test(sub) && /o\.closed=\{at:now,by:who/.test(sub));
  ok('the 2 managers who may ask get the same sheet, and it files a REQUEST per line', /if\(f\.mode==='ask'\)/.test(sub) && /may\('po\.shortclose_request'\)/.test(sub) && /requestedBy:scWho\(\),requestedAt/.test(sub) && !/approvedAt/.test(sub.split("if(f.mode==='ask')")[1].split('return;')[0]));
  ok('a close needs a reason, and "other" needs words', /if\(!scReason\(f\.reasonCode\)\)/.test(sub) && /f\.reasonCode==='other' && !String\(f\.reason\|\|''\)\.trim\(\)/.test(sub));
  ok('the ordered quantity is never rewritten; the close is logged and audited', /scFreeze\(l\)/.test(sub) && /PO CLOSED by the COO/.test(sub) && /'PO closed'/.test(sub) && !/l\.ordered=/.test(sub));
  ok('who may close: COO or po.close; who may ask: po.shortclose_request; nobody else sees the button', /if\(state\.role==='COO'\|\|may\('po\.close'\)\) return 'close'; if\(may\('po\.shortclose_request'\)\) return 'ask'; return '';/.test(grab('cpMode')) && /if\(!m\|\|!o\|\|!cpOpenLines\(o\)\.length\) return ''/.test(grab('closePOButtonHTML')));
  ok('the button is on Plant\'s late orders and the floor, and on the run sheet', /closePOButtonHTML\(oo\)/.test(grab('screenPlant')) && /closePOButtonHTML\(o\)/.test(grab('screenPlant')) && /openClosePO\(/.test(grab('renderRun')));
  ok('the run sheet also lets a manager ask to close ONE line short', /openShortClose\(/.test(grab('renderRun')));
  const ps = grab('pmRenderSheet');
  ok('the product form is a sheet in 4 steps', /step\(1,'The product'/.test(ps) && /step\(2,'What the plant makes'/.test(ps) && /step\(3,'How it is packed'/.test(ps) && /step\(4,'Who can order it'/.test(ps));
  ok('add and edit open the sheet; cancel and save close it', /pmSheetOpen\(\); \}/.test(grab('pmStartAdd')) && /pmSheetOpen\(\); \}/.test(grab('pmEdit')) && /closeModal\(\); render\(\); \}/.test(grab('pmCancel')) && /closeModal\(\); render\(\);\n\}/.test(grab('pmSave')));
  ok('the old inline form is never drawn', /if\(f&&ed&&false\)\{/.test(grab('productMasterCard')));
  ok('a product saved as its own base is marked bulk', /if\(f\.ownBase\) rec\.bulk=true;/.test(grab('pmSave')));
  const ap = grab('applyProductsV1');
  ok('a bulk base reaches BULK_BASES (Liquid Bio Stimulant)', /BULK_BASES\.push\(b\)/.test(ap) && /p\.bulk===true\)\|\|\(p\.seeded===false&&\(p\.base\|\|p\.brand\)===p\.brand\)/.test(ap));
  {
    const f = new Function('SEED','BULK_BASES', ap + ';return applyProductsV1;')({catalog:{}}, ['Sulfur 70%']);
    const BB = ['Sulfur 70%']; const g = new Function('SEED','BULK_BASES', ap + ';return applyProductsV1;');
    const fn = g({catalog:{}}, BB);
    fn({masters:{products:[{brand:'Liquid Bio Stimulant',base:'Liquid Bio Stimulant',seeded:false,active:true,clients:['Dealers'],packs:[1]},{brand:'Cal-Mag V',base:'Cal-Mag V',seeded:true,active:true,clients:['BKK'],packs:[1]},{brand:'Max Sulfur',base:'Sulfur 70%',seeded:true,active:true,clients:['MAXIM'],packs:[1]}]}});
    ok('a hand-added own base is pushed; a migrated (own) row and a normal brand are not', BB.indexOf('Liquid Bio Stimulant') > -1 && BB.indexOf('Cal-Mag V') < 0 && BB.length === 2);
  }
}
/* 23x: who is on it, and acknowledge is Supply Chain's */
ok('opening a job marks it taken by me, in the shared state', /state\.taken\[key\]=\{by:me,at:new Date\(\)\.toISOString\(\)\}/.test(grab('tdTake')) && /save\(\)/.test(grab('tdTake')));
ok('the mark shows to OTHERS only, and expires after 8 hours', /if\(t\.by===me\) return null/.test(grab('tdTakenBy')) && /age<8\*3600000/.test(grab('tdTakenBy')));
ok('the card says who is on it', /is on it/.test(grab('tdTakenTag')) && /tdTakenTag\(g\)/.test(grab('tdTags')));
ok('it never locks: the button still runs the action', /tdTake\(.*?\);'\+one\.act\+'"/.test(grab('tdCardHTML')));
{
  const src = grab('seedAckRightV1');
  const f = new Function(src + ';return seedAckRightV1;')();
  const st = { masters: { roles: [{id:'supply-chain',name:'Supply Chain'},{id:'lab-rep',name:'Lab Rep'},{id:'aqcm',name:'AQCM'},{id:'plant-manager',name:'Plant Manager'},{id:'production',name:'Production'}],
    roleRights: { 'lab-rep': {'order.acknowledge': true}, 'aqcm': {'order.acknowledge': true}, 'supply-chain': {'order.acknowledge': true}, 'production': {'order.acknowledge': true, 'batch.open': true} } } };
  f(st);
  ok('acknowledge removed from Lab Rep and AQCM', st.masters.roleRights['lab-rep']['order.acknowledge'] === false && st.masters.roleRights['aqcm']['order.acknowledge'] === false);
  ok('acknowledge removed from Production, its other rights untouched', st.masters.roleRights['production']['order.acknowledge'] === false && st.masters.roleRights['production']['batch.open'] === true);
  ok('Supply Chain keeps it; the Plant Manager gets it (escalation)', st.masters.roleRights['supply-chain']['order.acknowledge'] === true && st.masters.roleRights['plant-manager']['order.acknowledge'] === true);
  ok('it is logged, with the roles it left', /Acknowledge a PO removed from Lab Rep, AQCM, Production/.test((st.actionLog||[]).map(e=>e.what).join(' ')));
  ok('it runs once', !!st.masters._ackRightV1 && (st.masters.roleRights['lab-rep']['order.acknowledge'] = true, f(st), st.masters.roleRights['lab-rep']['order.acknowledge'] === true));
  ok('each answer is marked decided, so nothing derived overwrites it', st.masters.roleRightsSet['lab-rep']['order.acknowledge'] === true);
}
ok('the seed runs in ensureState after the customer rights', /seedCustomerRightsV1\(s\); seedPrintDecisionV1\(s\); seedAckRightV1\(s\);/.test(html));
/* 23w: the first job-shaped sheet - the run */
const run = grab('renderRun');
ok('"Open production" on Today opens the run sheet, not the Production Center', /act:`openRun\('\$\{o\.id\}','\$\{l\.id\}'\)`,label:'Open Production'/.test(html));
ok('the run sheet is for ONE order line: to make, made, to pack', /Kg\/L still to make/.test(run) && /made so far/.test(run) && /still to pack/.test(run));
ok('the batches on the line carry Log output / Close the batch / Pack, each the app\'s own modal', /openShiftLog\(/.test(run) && /openCloseBatch\(/.test(run) && /openProdQty\(/.test(run));
ok('a batch that made its plan offers Close first', /var done=\(\+b\.producedKg\|\|0\)>=\(\+b\.plannedKg\|\|0\)-0\.5/.test(run));
ok('bulk of the same base that is cleared can be packed from the sheet', /runBulkFor\(l\)/.test(run) && /openPackOnLine\(/.test(run) && /batchPackableKg\(b\)>0\.5/.test(grab('runBulkFor')));
ok('every button asks the same right the modal asks', /may\('shift\.log'\)/.test(run) && /may\('batch\.close'\)/.test(run) && /may\('production\.enter'\)/.test(run) && /may\('batch\.open'\)/.test(run));
ok('opening a batch from the sheet arrives with PO and product picked', /prodPOsel=\\''\+qsEsc\(o\.id\)/.test(run) && /prodLineSel=\\''\+qsEsc\(l\.id\)/.test(run) && /l\.id===prodLineSel\)\?'selected'/.test(html));
ok('the Production Center is a link at the bottom, not the landing', /gotoProduce\(/.test(run) && run.indexOf('gotoProduce(') > run.indexOf('openShiftLog('));
ok('no price on the run sheet', !/price/i.test(run));
/* 23v: roles you can edit, one at a time */
const re = grab('roleEditorHTML');
ok('People -> Roles carries an editor for the picked role (23v)', /roleEditorHTML\(ppRole\)/.test(pp) && /deptLeadsHTML\(\)/.test(pp) && /newRoleHTML\(\)/.test(pp));
ok('every LIVE right is a sentence with a tick', /RIGHTS_LIVE\[r\.code\]===true/.test(re) && /type="checkbox"/.test(re) && /reRightTick\(/.test(re));
ok('a tick goes through rightTick, so grantRefusal and separationRefusal still apply', /rightTick\(role,code,on\)/.test(grab('reRightTick')) && /grantRefusal\(state\.role,role,r\.code\)/.test(re));
ok('every screen is None / Read / Edit through the matrix cell (its own tab since 24g)', /amxSet\(/.test(grab('reScreensHTML')) && /\['none','view','edit'\]/.test(grab('reScreensHTML')) && /reScreensHTML\(role,ed\)/.test(re));
ok('amxSet writes the same cell the matrix wrote, logs it and resyncs the screen rights', /m\[role\]\[id\]=\{v:\(level!=='none'\),e:\(level==='edit'\)\}/.test(grab('amxSet')) && /logAction\('Access set: '/.test(grab('amxSet')) && /resyncScreenRights\(role,id\)/.test(grab('amxSet')));
ok('the COO is never editable and only the COO edits', /if\(role==='COO'\)\{ toast\('The COO always has full access'\); return; \}/.test(grab('amxSet')) && /state\.role!=='COO'/.test(grab('amxSet')));
ok('Today, Plant, Back Office, All actions and the Dashboard are not in the screen list', /RE_SCREENS_SKIP=\{today:1,plant:1,backoffice:1,approvals:1,dash:1\}/.test(html));
ok('department leads are set through setDeptLead', /setDeptLead\(/.test(grab('deptLeadsHTML')));
ok('a new role goes through addRole with the same 2 inputs', /id="adm_newrole"/.test(grab('newRoleHTML')) && /id="adm_newroledept"/.test(grab('newRoleHTML')) && /onclick="addRole\(\)"/.test(grab('newRoleHTML')));
ok('the Ismaeel migration also runs when the COO is already signed in', /checkWhatsNew\(\); \} try\{ if\(state\.role==='COO' && typeof migrateAccountsV1==='function'\) migrateAccountsV1\(\); \}catch\(e\)\{\}/.test(grab('renderApp')));
ok('green save buttons are blue like everything else', /button\.green\{background:var\(--accent\)\}/.test(html));
ok('the 23s changelog entry comes after 23r', /ver:'2026-09-23r'[\s\S]*ver:'2026-09-23s'/.test(html));
/* 23t: the door matches the house; everyone lands on Today */
const lg = grab('renderLogin');
ok('the sign-in page is paper, kraft rule, one blue button - no green', /#E6E8E2/.test(lg) && /#8C6532/.test(lg) && /#2E5F86/.test(lg) && !/#1f6b3a|#17552e|#0b4f63|linear-gradient/.test(lg));
ok('the sign-in page still calls doLogin and keeps the two inputs', /id="lg_user"/.test(lg) && /id="lg_pass"/.test(lg) && /onclick="doLogin\(\)"/.test(lg));
ok('sign-in says where accounts and passwords are handled', /VAN Systems front page/.test(lg) && /Forgot password\?/.test(lg) && /System Administrator/.test(lg));   /* 2026-12-05a: the front page and the System Administrator, no longer Back Office, People */
ok('a browser that remembered All actions or the Dashboard lands on Today', /if\(state\.screen==='approvals'\|\|state\.screen==='dash'\) state\.screen='today'; render\(\);/.test(grab('renderApp')));

/* 24g: the Back Office as an office - the exceptions first, then the desks */
{
  const bo2 = grab('screenBackOffice'), bj2 = grab('boJobs');
  ok('the hub opens with Needs you and then the desks, not a long list', /boNeeds\(\)/.test(bo2) && /boDesks\(\)/.test(bo2) && /class="bo-need /.test(bo2) && /class="bo-desk"/.test(bo2) && !/class="bo-job /.test(bo2) && !/bo-tile/.test(bo2));
  ok('when nothing is wrong it says so in one green line', /Nothing needs you\./.test(bo2) && /class="bo-clear"/.test(bo2));
  ok('the hub keeps who-sees-what: every desk and every row comes from boJobs()', /var J=boJobs\(\)/.test(grab('boNeeds')) && /var J=boJobs\(\)/.test(grab('boDesks')) && /if\(!J\.length\)/.test(bo2));
  ok('Needs you lists the anomalies by name: bases, budgets, customers, shared logins, unfiled roles, leads, packing', (() => { const n = grab('boNeeds'); return /boUnsettled\(\)/.test(n) && /channels have no budget/.test(n) && /waiting for the CFO/.test(n) && /boSharedLogins\(\)/.test(n) && /boUnfiled\(\)/.test(n) && /no lead named/.test(n) && /packing record/.test(n); })());
  ok('the desks are the 6 the review asked for', (() => { const d = grab('boDesks'); return ['customers', 'products', 'budget', 'people', 'lists', 'checks'].every(k => new RegExp("k:'" + k + "'").test(d)); })());
  ok('the hidden cards are reachable from the Products and Budget desks (lab templates, raw materials, lead times, monthly split)', (() => { const d = grab('boDesks'); return /'labtpl'/.test(d) && /'rm'/.test(d) && /'leadtime'/.test(d) && /'stargetM'/.test(d); })());
  ok('Change what a role may do opens People → Roles, not the old Authorisation panel', /go:"boOpenRoles\(\)"/.test(bj2) && !/authpanel/.test(bj2) && /ppView='roles'/.test(grab('boOpenRoles')));
  ok('the Access control tab is gone from Setup (the old panel is retired from the Back Office path)', !/t\('access','Access control'\)/.test(grab('screenAdmin')) && /if\(admTab==='access'\) admTab='ref';/.test(grab('screenAdmin')));
  ok('Reconcile on the hub reads the rows reconCompute returns, not a filter on the object', /reconCompute\(\)\|\|\{rows:\[\]\}\)\.rows\.length/.test(bj2));
  ok('every Back Office page has a way back', (() => { const b = grab('boBackHTML'); return /setScreen\(\\'backoffice\\'\)/.test(b) && /boBackHTML\(\)/.test(grab('screenDealers')) && /boBackHTML\(\)/.test(grab('screenPeople')) && /boBackHTML\(\)/.test(grab('screenRecon')) && /boBackHTML\(\)/.test(grab('screenDataFix')); })());

  /* the 5 bases: an anomaly list with a decision on each row, not 10 px text in a table */
  ok('the Products card opens with the settle list', /pmSettleHTML\(\)/.test(grab('productMasterCard')) && /Keep · from /.test(grab('pmSettleHTML')) && /Its own base/.test(grab('pmSettleHTML')));
  {
    const log = []; const S = { role: 'COO', currentUser: { name: 'Tahir Abbas' }, masters: { products: [
      { brand: 'V-Zinc', base: 'Zinc 10%', catBase: 'V-Zinc' }, { brand: 'Ferti Huma', base: 'Potassium Humate', catBase: 'Ferti Huma' }, { brand: 'Other', base: 'X', catBase: 'Y' }, { brand: 'Clean', base: 'Z' } ] } };
    const f = new Function('state', 'log', 'var saved=0; function pmCanEdit(){ return state.role==="COO"; } function toast(m){ log.push("toast:"+m); } function logAction(m){ log.push(m); } function save(){ saved++; } function render(){} function applyCustomProducts(){}\n' + grab('pmSettle') + '\n' + grab('boUnsettled') + '\nreturn {pmSettle:pmSettle, boUnsettled:boUnsettled, saved:function(){return saved;}};')(S, log);
    eq('3 products wait to be settled', f.boUnsettled().length, 3);
    f.pmSettle('V-Zinc', 'keep');
    ok('Keep: the brand map wins, the catalogue word is dropped, stamped and logged', S.masters.products[0].base === 'Zinc 10%' && !('catBase' in S.masters.products[0]) && S.masters.products[0].settled.by === 'Tahir Abbas' && /Settled the base of V-Zinc/.test(log.join(' ')) && f.saved() === 1);
    f.pmSettle('Ferti Huma', 'cat');
    ok('Its own base: the product becomes a bulk base with an empty lab template', S.masters.products[1].base === 'Ferti Huma' && S.masters.products[1].bulk === true && Array.isArray(S.masters.labTemplates['Ferti Huma']) && !('catBase' in S.masters.products[1]));
    f.pmSettle('Other', 'cat');
    ok('From the catalogue base: base moves to what the catalogue said', S.masters.products[2].base === 'Y' && S.masters.products[2].bulk !== true);
    eq('nothing left to settle', f.boUnsettled().length, 0);
    S.role = 'Production'; S.masters.products[3].catBase = 'Q'; f.pmSettle('Clean', 'keep');
    ok('Production cannot settle a base', S.masters.products[3].catBase === 'Q' && /Back Office only/.test(log[log.length - 1]));
  }

  /* the channel budget saves with a button that says so */
  {
    const cb = grab('channelBudgetCard');
    ok('the budget is typed, then saved with one button', /oninput="cbTyped\(/.test(cb) && !/onchange="channelBudgetSet\(/.test(cb) && /id="cb_save"/.test(cb) && /onclick="channelBudgetSaveAll\(\)"/.test(cb) && /cbSavedLine\(\)/.test(cb));
    ok('each amount is echoed in words beside the box as it is typed', /id="cb_fmt_/.test(cb) && /pkr\(\+v\)/.test(grab('cbTyped')));
    const log = []; const S = { role: 'CFO', currentUser: { name: 'Yawar Hussain' }, masters: { channelTargets: { Cobo: { '2026-27': 100 }, Vgreen: { '2026-27': 5 } } } };
    const f = new Function('state', 'log', 'var saved=0, rendered=0; var BUDGET_CHANNELS=["White Label","Cobo","Vgreen","Dealer","Distributor","Farmer"]; var TODAY=new Date("2026-09-24T09:00:00Z"); function fyKey(){ return "2026-27"; } function pkr(a){ return "PKR "+a; } function toast(m){ log.push("toast:"+m); } function logAction(m){ log.push(m); } function save(){ saved++; } function render(){ rendered++; }\n' + grab('channelBudgetSaveAll') + '\nvar cbDraft={};\nreturn {run:function(d){ cbDraft=d; channelBudgetSaveAll(); return cbDraft; }, saved:function(){return saved;}, rendered:function(){return rendered;}};')(S, log);
    const left = f.run({ 'White Label': '250', Cobo: '100', Vgreen: '0', Nonsense: '9' });
    ok('one save for every changed channel; unchanged and unknown channels are skipped; 0 clears', S.masters.channelTargets['White Label']['2026-27'] === 250 && S.masters.channelTargets.Cobo['2026-27'] === 100 && !('2026-27' in S.masters.channelTargets.Vgreen) && !S.masters.channelTargets.Nonsense && f.saved() === 1 && f.rendered() === 1);
    ok('it says who saved it and when, and the draft is emptied', S.masters._channelBudgetSaved.by === 'Yawar Hussain' && S.masters._channelBudgetSaved.fy === '2026-27' && Object.keys(left).length === 0 && /toast:Saved — 2 channels/.test(log[log.length - 1]) && /Channel budget saved for FY 2026-27: White Label PKR 250 · Vgreen cleared/.test(log.join(' ')));
    f.run({ Cobo: '100' });
    ok('nothing changed says so and does not save again', /toast:Nothing changed\./.test(log[log.length - 1]) && f.saved() === 1);
    S.role = 'Production'; f.run({ Cobo: '1' });
    ok('Production cannot save a budget', S.masters.channelTargets.Cobo['2026-27'] === 100 && /the COO or the CFO/.test(log[log.length - 1]));
  }

  /* customers waiting for the CFO are on the Customers page itself */
  ok('the Customers page opens with the waiting list and an Approve button', /custPendingHTML\(\)/.test(grab('screenDealers')) && /approveCustomer\(/.test(grab('custPendingHTML')) && /Waiting for approval/.test(grab('custPendingHTML')));
  ok('the Customers page wears the shell name and no HTML entity', /<div class="rb-title">Customers<\/div>/.test(grab('screenDealers')) && !/Add &amp;amp; manage/.test(html) && /sub:'Add and manage customers'/.test(html));

  /* the role editor: 3 short tabs, no developer notes, and a department for the role */
  {
    const re = grab('roleEditorHTML'), pp2 = grab('screenPeople');
    ok('the role editor is 3 tabs: may do · screens · departments', /reTabsHTML\(role\)/.test(re) && /t\('do',/.test(grab('reTabsHTML')) && /t\('screens',/.test(grab('reTabsHTML')) && /t\('leads',/.test(grab('reTabsHTML')) && /reTab==='screens'/.test(re) && /reTab==='leads'/.test(pp2) && /deptLeadsHTML\(\)/.test(pp2) && /newRoleHTML\(\)/.test(pp2));
    ok('the developer notes are gone from the COO’s screen', !/old screen rule/.test(re) && !/switch over one at a time/.test(re));
    ok('a role can be filed under a department from its own panel', /roleDeptHTML\(role\)/.test(re) && /setRoleDept\(/.test(grab('roleDeptHTML')) && /no department yet/.test(grab('roleDeptHTML')));
  }

  /* titles a manager understands */
  ok('Setup is Lists, Data Fix is Correct a record, Reconciliation is Reconcile packing', /id:'admin', name:'Lists'/.test(html) && /id:'datafix', name:'Correct a record'/.test(html) && /id:'recon', name:'Reconcile packing'/.test(html));
  ok('Reconcile speaks plainly, without code', !/<code>lotsFor\(\)<\/code>/.test(grab('screenRecon')) && /compared with its packing record/.test(grab('screenRecon')));
  ok('Correct a record is not called a temporary implementation tool', !/Implementation tool — temporary/.test(grab('screenDataFix')) && /corrections register/.test(grab('screenDataFix')));
  ok('BUILD_ID is 2026-09-24g or later', /var BUILD_ID='(?:2026-(09-(24[g-z]|2[5-9][a-z]|3[0-1][a-z])|1[0-2]-[0-3][0-9][a-z])|20(?:2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])'/.test(html));
}

/* 24h: the client targets as a table under their channel; backups and resets off Correct a record */
{
  const st = grab('salesTargetCard');
  ok('client targets are one table under their channel, typed then saved with a button', /budgetByChannel\(fy\)/.test(st) && /budgetChannelOf\(/.test(st) && /oninput="stTyped\(/.test(st) && /id="st_save"/.test(st) && /onclick="salesTargetSaveAll\(\)"/.test(st) && !/— pick client —/.test(st) && !/onclick="salesTargetSet\(\)"/.test(st));
  ok('each channel row shows its total, what is allocated and what is left', /unallocated/.test(st) && /no total set/.test(st) && /stSavedLine\(\)/.test(st));
  ok('Dealer and Farmer say they are segment totals', /segment total/.test(st));
  {
    const log = []; const S = { role: 'CFO', currentUser: { name: 'Yawar Hussain' }, masters: { salesTargets: { 'LCI PAKISTAN LIMITED': { '2026-27': 5 } } } };
    const f = new Function('state', 'log', 'var saved=0, rendered=0; var TODAY=new Date("2026-09-24T09:00:00Z"); function fyKey(){ return "2026-27"; } function pkr(a){ return "PKR "+a; } function toast(m){ log.push("toast:"+m); } function logAction(m){ log.push(m); } function save(){ saved++; } function render(){ rendered++; }\n' + grab('salesTargetSaveAll') + '\nvar stDraft={};\nreturn {run:function(d){ stDraft=d; salesTargetSaveAll(); return stDraft; }, saved:function(){return saved;}};')(S, log);
    const left = f.run({ 'BKK': '250', 'LCI PAKISTAN LIMITED': '5', 'Vgreen': '0' });
    ok('one save for every changed client; unchanged is skipped; 0 clears', S.masters.salesTargets.BKK['2026-27'] === 250 && S.masters.salesTargets['LCI PAKISTAN LIMITED']['2026-27'] === 5 && !(S.masters.salesTargets.Vgreen && S.masters.salesTargets.Vgreen['2026-27']) && f.saved() === 1 && Object.keys(left).length === 0);
    ok('it says who saved it and when', S.masters._salesTargetsSaved.by === 'Yawar Hussain' && /toast:Saved — 1 client/.test(log[log.length - 1]) && /Client targets saved for FY 2026-27: BKK PKR 250/.test(log.join(' ')));
    S.role = 'KAM'; f.run({ BKK: '1' });
    ok('the KAM cannot save a target', S.masters.salesTargets.BKK['2026-27'] === 250 && /the COO or the CFO/.test(log[log.length - 1]));
  }
  const df = grab('screenDataFix');
  ok('Correct a record keeps only the on/off switch; the snapshot, import and new-year buttons left it', !/exportStateJSON\(\)/.test(df) && !/importGoLivePOs\(\)/.test(df) && !/startNewYearClean\(\)/.test(df) && !/importSnapshotStart\(\)/.test(df) && /toggleDataFix\(\)/.test(df));
  const dg = grab('boDangerHTML');
  ok('they live on the Back Office hub, COO only, under Backups and resets', /if\(state\.role!=='COO'\) return ''/.test(dg) && /Backups and resets/.test(dg) && /exportStateJSON\(\)/.test(dg) && /importGoLivePOs\(\)/.test(dg) && /importSnapshotStart\(\)/.test(dg) && !/onclick="startNewYearClean/.test(html) && /boDangerHTML\(\)/.test(grab('screenBackOffice')));
  ok('the new-year reset is gone; the hub says a new year needs no button', !/zero every number/.test(dg) && /needs no button/.test(dg));
  ok('BUILD_ID is 2026-09-24h or later', /var BUILD_ID='(?:2026-(09-(24[h-z]|2[5-9][a-z]|3[0-1][a-z])|1[0-2]-[0-3][0-9][a-z])|20(?:2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])'/.test(html));
}

/* 24i: the Orders card and the order sheet; delivered means delivered */
{
  const oc = grab('ordCardHTML');
  ok('the card is one compact block: 3 lines and a side column, no bar under a gap', /class="ord2 /.test(oc) && /class="ord2-l1"/.test(oc) && /class="ord2-l2"/.test(oc) && /class="ord2-l3"/.test(oc) && /class="ord2-side"/.test(oc) && !/class="tdgrid"/.test(oc) && !/<div class="bar"/.test(oc));
  ok('the delivered digits and the bar sit on the same line', /<b>'\+fmt\(bal\.del\)\+'<\/b> of '\+fmt\(bal\.ord\)\+' Kg\/L delivered<span class="ord2-bar">/.test(oc) && /class="ord2-pct"/.test(oc));
  ok('the COO’s Close is a small link under Journey, on the side', /openOrderSheet\(/.test(oc) && /closePOButtonHTML\(o\)/.test(oc) && /qs-btn sm ghost/.test(oc));
  const os = grab('openOrderSheet');
  ok('the journey is a sheet: facts, next, then one row per product with its steps in words', /class="ord2-facts"/.test(os) && /<b>Next:<\/b>/.test(os) && /ordLineStepsHTML\(o,l\)/.test(os) && /\$\('modal'\)\.innerHTML=h; \$\('modalBg'\)\.classList\.add\('open'\);/.test(os));
  ok('the sheet offers Open in <screen> only to someone who may open it, and Close this PO to the COO', /bucketOpen\(b\)&&sid&&canView\(state\.role,sid\)/.test(os) && /closePOButtonHTML\(o\)/.test(os));
  ok('both old journey views route to the sheet', /^function openTkDrawer\(id\)\{ openOrderSheet\(id\); \}/m.test(html) && /function openTkDrawerOld\(/.test(html));
  ok('the 7 steps are named for a manager, not the code', (() => { const m = /var ORD_STEP_LABEL=\{[^\n]*\}/.exec(html); const s = m ? m[0] : ''; return /'Received'/.test(s) && /'Materials'/.test(s) && /'Produced'/.test(s) && /'Packed · QA'/.test(s) && /'Delivered'/.test(s); })());
  ok('a delivery with no date says so on its step', /no date/.test(grab('ordStepValue')));
  /* delivered means delivered */
  {
    const src = [grab('lineShortClosed'), grab('lineBucket')].join('\n');
    const f = new Function('lineCleared', 'lineToInspect', src + '\nreturn lineBucket;')(() => 0, () => 0);
    eq('full quantity, no date: Delivered (the quantity is the fact)', f({}, { ordered: 30, delivered: 30, dispatched: 30, packed: 30, produced: 30 }), 'Delivered');
    eq('full quantity with a date: still Delivered', f({}, { ordered: 30, delivered: 30, deliveredDate: '2026-07-07' }), 'Delivered');
    eq('29.4 of 30: not delivered', f({}, { ordered: 30, delivered: 29.4, dispatched: 30 }), 'Shipment');
    ok('nothing ordered is never Delivered', f({}, { ordered: 0, delivered: 0 }) !== 'Delivered');
    /* one product of a PO, on its own */
    const cp = grab('cpOpenLines');
    ok('the close sheet takes one line: cpOpenLines(o,lid), openClosePO(oid,lid), Close this line on the order sheet', /function cpOpenLines\(o,lid\)/.test(cp) && /if\(lid&&\(!l\|\|l\.id!==lid\)\) return false;/.test(cp) && /function openClosePO\(oid,lid\)/.test(html) && /closeLineButtonHTML\(o,l\)/.test(grab('openOrderSheet')) && /Close this line/.test(grab('closeLineButtonHTML')) && /Ask to close this line/.test(grab('closeLineButtonHTML')));
    const sub2 = (() => { const i = html.indexOf('\nfunction submitClosePO('); return H.matchBlock(i + 1, 'submitClosePO'); })();
    ok('the PO closes itself only when its last open line closes', /if\(!cpOpenLines\(o\)\.length\) o\.closed=\{at:now,by:who/.test(sub2) && /Line closed by the COO/.test(sub2) && /field:o\.closed&&!one\?'PO closed':'Line closed'/.test(sub2));
    ok('Orders groups by customer or by product, with totals per group', /ordGroupsHTML\(list,ordGroup\)/.test(grab('screenOrders')) && /By customer/.test(grab('screenOrders')) && /By product/.test(grab('screenOrders')) && /class="ord2-grp/.test(grab('ordGroupsHTML')) && /if\(by==='product'&&(l\.brand|\(typeof brandCanon==='function'\?brandCanon\(l\.brand\):l\.brand\))!==k\) return;/.test(grab('ordGroupsHTML')));
    const g = new Function('lineShortClosed', grab('lineStage') + '\nreturn lineStage;')(() => false);
    eq('lineStage agrees', g({}, { ordered: 30, delivered: 30 }), 'Delivered');
  }
  {
    const f = new Function('state', 'lineShortClosed', grab('boUndated') + '\nreturn boUndated;')({ orders: [{ po: 'A', lines: [{ ordered: 30, delivered: 30 }, { ordered: 10, delivered: 10, deliveredDate: '2026-07-07' }, { ordered: 5, delivered: 2 }] }] }, () => false);
    eq('Needs you counts the delivered lines with no date', f().length, 1);
    ok('and the hub lists them', /boUndated\(\)/.test(grab('boNeeds')) && /no delivery date/.test(grab('boNeeds')));
  }
  ok('BUILD_ID is 2026-09-24i or later', /var BUILD_ID='(?:2026-(09-(24[i-z]|2[5-9][a-z]|3[0-1][a-z])|1[0-2]-[0-3][0-9][a-z])|20(?:2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])'/.test(html));
}

/* 24j: the Guide as training - role-aware, in 5 tabs, no yellow headings */
{
  const gp = grab('guidePage'), mj = grab('guideMyJob'), jc = grab('guideJobCard'), gr = grab('guideRules'), gh = grab('guideHow');
  ok('the Guide renders guidePage with the Reference tab (07h: built by guideReference)', /\$\('view'\)\.innerHTML=guidePage\(ref\)/.test(html) && /guideTab==='ref'|else h\+=refHTML/.test(gp) && /ref=guideReference\(\)/.test(html));
  ok('5 tabs: My job · How the app works · The rules · Everyone · Reference (+ Back Office for COO/CFO/PM)', (() => { const t = grab('guideTabsHTML'); return /'My job'/.test(t) && /'How the app works'/.test(t) && /'The rules'/.test(t) && /Everyone’s roles/.test(t) && /'Reference'/.test(t) && /if\(isBO\) tabs\.push\(\['backoffice','Back Office'\]\)/.test(t); })());
  ok('My job says who you are, your role, your department and its lead', /personTitle\(me\.username\|\|'',role\)/.test(mj) && /roleDeptId\(role\)/.test(mj) && /deptLeadRole\(did\)/.test(mj) && /The role decides which buttons you get; the title is what you are called/.test(mj));
  ok('every kind of job the role gets is a card: how, then, if you don’t', /tdRoleJobs\(role\)/.test(mj) && /guideJobCard\(l,role\)/.test(mj) && /<span class="k">How<\/span>/.test(jc) && /<span class="k">Then<\/span>/.test(jc) && /<span class="k">If you don’t<\/span>/.test(jc));
  ok('“if you don’t” reads the escalation threshold from acEscalation’s own table, not a copy', /String\(acEscalation\)/.test(grab('guideEsc')) && /guideEsc\(label\)/.test(jc) && /escalated to the <b>/.test(jc));
  {
    const f = new Function('acEscalation', grab('guideEsc') + '\nreturn guideEsc;')(function () { var TH = { 'Acknowledge': [1, 'Plant Manager'], 'Open Production': [4, 'Plant Manager'], 'Ship': [2, 'Supply Chain'] }; return TH; });
    eq('guideEsc reads days and who', JSON.stringify(f('Ship')), JSON.stringify({ days: 2, to: 'Supply Chain' }));
    eq('an unknown label has no rule', f('Nothing'), null);
  }
  ok('the sign-offs and the 2-person rules that touch the role are on My job', /SIGNOFF_ROLES/.test(mj) && /holdsSignoff\(role,c\)/.test(mj) && /You cannot review or approve a COA you drafted yourself/.test(mj) && /You cannot release a truck you loaded/.test(mj));
  ok('the screens the role may open, read or enter', /accessLevel\(role,s\.id\)/.test(mj) && /enter/.test(mj) && /read/.test(mj));
  ok('How the app works: the 7 steps in words and what the marks mean', /Received/.test(gh) && /Delivered/.test(gh) && /gd-step/.test(gh) && /is on it/.test(gh) && /Escalated to you/.test(gh) && /Done\. Now waiting on/.test(gh));
  ok('The rules: why no back-dating, with the live allowances; why no bulk entry; the 2-person rules; nothing deleted; roles not people; no price', /Why you cannot back-date/.test(gr) && /evThreshold\(k\)/.test(gr) && /entered late/.test(gr) && /Why there is no bulk entry/.test(gr) && /The 2-person rules/.test(gr) && /Nothing is deleted/.test(gr) && /Roles, not people/.test(gr) && /No price on any document the customer sees/.test(gr));
  ok('no yellow headings: the rule box is plain surface with an accent edge', /\.qs \.rule\{font-size:13px;background:var\(--surface\);border:1px solid var\(--qline\);border-left:4px solid var\(--accent\)/.test(html) && !/\.qs \.rule\{[^}]*kraft-bg/.test(html));
  ok('numbers as digits on the Guide', !/\b(one|two|three|four|five|six|seven|eight|nine|ten) (days?|steps|tabs|names|dates|people)\b/i.test((gr + gh + mj).replace(/one role|one person|one line|one order|one pair|one minute|one day|one seat/gi, '')));
  ok('BUILD_ID is 2026-09-24j or later', /var BUILD_ID='(?:2026-(09-(24[j-z]|2[5-9][a-z]|3[0-1][a-z])|1[0-2]-[0-3][0-9][a-z])|20(?:2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])'/.test(html));
}

/* 24k: Reports as a catalogue; money only where R6 allows */
{
  const cat = (() => { const m = /\nvar RP_CATALOGUE=\[/.exec(html); return m ? H.matchBlock(m.index + 1, 'RP_CATALOGUE', '[') : ''; })();
  ok('Reports opens on a catalogue of named reports, each with the question it answers', /rpView==='list'/.test(grab('screenReports')) && /rpListHTML\(\)/.test(grab('screenReports')) && (cat.match(/\{id:'/g) || []).length >= 12 && /q:'How much of what did we make, per shift\?'/.test(cat));
  ['prodshift', 'batches', 'late', 'trucks', 'coa', 'rm', 'shortclose', 'lateentries', 'corrections', 'sales', 'invoicing', 'docs', 'custom'].forEach(id => ok('report: ' + id, new RegExp("\\{id:'" + id + "'").test(cat)));
  ok('every report names the roles that may open it; money reports need mayMoney() (R6)', /roles:\[/.test(cat) && /money:true/.test(cat) && /if\(c\.money&&!\(mayMoney\(\)\|\|\(INVOICE_ROLES\.indexOf\(state\.role\)>-1&&c\.id==='invoicing'\)\)\) return false/.test(grab('rpMay')) && /c\.roles==='all'\|\|\(c\.roles\|\|\[\]\)\.indexOf\(state\.role\)>-1/.test(grab('rpMay')));
  {
    const f = new Function('state', 'mayMoney', "var INVOICE_ROLES=['Finance'], BUDGET_VIEW_ROLES=['Finance','Supply Chain','Production Manager'];\n" + cat + ';\n' + grab('rpTeamMay') + '\n' + grab('rpMay') + '\n' + grab('rpVisible') + '\nreturn rpVisible;');
    const S = { role: 'Production' }; const v = f(S, () => false)().map(c => c.id);
    ok('a Production Officer sees production, batches, documents, custom — no money, no corrections', v.indexOf('prodshift') > -1 && v.indexOf('batches') > -1 && v.indexOf('docs') > -1 && v.indexOf('custom') > -1 && v.indexOf('invoicing') < 0 && v.indexOf('sales') < 0 && v.indexOf('corrections') < 0);
    const w = f({ role: 'Warehouse' }, () => false)().map(c => c.id);
    ok('the Warehouse sees trucks and production, not the lab', w.indexOf('trucks') > -1 && w.indexOf('prodshift') > -1 && w.indexOf('coa') < 0);
    const c = f({ role: 'COO' }, () => true)().map(x => x.id);
    eq('the COO sees all 23 (25d: + Pre-shipment inspections; 07b: + open orders, one customer, packing QA, waiting to ship, lab turnaround; 07c: + stock moves; 10 Oct: + batch trace; 2026-11-18a: + production and packing record; 2026-11-27b: + plant pulse)', c.length, 23);
    const k = f({ role: 'KAM' }, () => true)().map(x => x.id);
    ok('a KAM with money sees sales and invoicing, not the corrections register', k.indexOf('sales') > -1 && k.indexOf('invoicing') > -1 && k.indexOf('corrections') < 0);
    const fi = f({ role: 'Finance' }, () => false)().map(x => x.id);
    ok('Finance sees the Invoicing sheet, and since 11-03a Sales against budget to look at (D-363)', fi.indexOf('invoicing') > -1 && fi.indexOf('sales') > -1);
  }
  ok('opening a report sets the builder: dataset, columns, mode, group, period, and a where-filter', /rbDS=c\.ds; rbCols=c\.cols\.slice\(\); rbMode=c\.mode\|\|'raw'; rbGroup=\(c\.group\|\|\[\]\)\.slice\(\); rbFilters=\{\}; rbWhere=c\.where\|\|null; rpApplyPeriod\(c\.now\?'All':\(c\.period\|\|'All'\)\)/.test(grab('rpOpen')));
  ok('rows come newest first, filtered by the report’s where', /if\(rbWhere\) rows=rows\.filter\(rbWhere\);/.test(grab('rbRows')) && /rows\.sort\(function\(a,b\)\{ return String\(b\[dk\]\|\|''\)\.localeCompare\(String\(a\[dk\]\|\|''\)\); \}\);/.test(grab('rbRows')));
  ok('the table carries a totals line and a one-line summary', /class="rp-tot"/.test(grab('rpTableHTML')) && /rpSentence\(c,res\)/.test(grab('rpReportHTML')) && /Print \/ PDF/.test(grab('rpReportHTML')) && /rbExport\(\\'csv\\'\)/.test(grab('rpReportHTML')));
  ok('the period is 4 chips on the report, from periodWindow', /'This month','Last month','FY to date','All'/.test(grab('rpPeriodChips')) && /periodWindow\(rpPeriod\)/.test(grab('rpApplyPeriod')));
  ok('Raw material position lands on ALL materials: on hand, needed, short — then Trace', /rmChainList\(\)/.test(grab('rpRmPosition')) && /short:Math\.max\(0,need-d\.stock\)/.test(grab('rpRmPosition')) && /Trace ›/.test(grab('rpRmPosition')));
  {
    const f = new Function('rmChainList', 'rmChainData', 'fmt', 'qsEsc', grab('rpRmPosition') + '\nreturn rpRmPosition;')(() => ['Urea', 'Boron'], rm => rm === 'Urea' ? { stock: 100, bases: [{ totalNeed: 250, lines: [1, 2] }] } : { stock: 50, bases: [{ totalNeed: 10, lines: [1] }] }, n => String(n), s => s);
    const h = f();
    ok('a short material is marked and sorted first', /<b>1<\/b> short/.test(h) && h.indexOf('Urea') < h.indexOf('Boron') && /class="rp-short"/.test(h));
  }
  /* money leaks, closed */
  ok('the PO register shows the value and the print button only to money roles (R6)', /mayMoney\(\)\?\(val>0\?pkr\(val\)/.test(grab('rpPos')) && /mayMoney\(\)\?'<button class="sm ghost" onclick="printPO/.test(grab('rpPos')));
  ok('the overview’s value-of-loss tiles and Financial button are money-gated', /\$\{mayMoney\(\)\?m\('Value of loss · cost'/.test(html) && /\$\{mayMoney\(\)\?`<button class="sm" onclick="gotoScreen\('budget'\)">Financial →<\/button>`:''\}/.test(html));
  ok('a product is not named twice when brand equals base', /var prod=\(\(p\.brand&&p\.brand!==p\.base\?p\.brand\+' ':''\)\+\(p\.base\|\|''\)\)\.trim\(\)/.test(html));
  ok('changing the dataset in Custom drops the report’s where-filter', /rbWhere=null; rbDS=v;/.test(grab('rbSetDS')));
  ok('BUILD_ID is 2026-09-24k or later', /var BUILD_ID='(?:2026-(09-(24[k-z]|2[5-9][a-z]|3[0-1][a-z])|1[0-2]-[0-3][0-9][a-z])|20(?:2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])'/.test(html));
}

/* 24l: Finance sees money on the Invoicing sheet alone (Tahir, 24 Sep) */
{
  const mm = grab('mayMoney');
  ok('the money roles stay the 4 of R6; Finance is a money role only on the Invoicing sheet', /MONEY_ROLES\.indexOf\(state\.role\)>-1/.test(mm) && /INVOICE_ROLES\.indexOf\(state\.role\)>-1 && state\.screen==='reports' && rpCur==='invoicing'/.test(mm) && /var INVOICE_ROLES=\['Finance','Finance Desk Officer'\]/.test(html)); // D-367: the Finance Desk Officer keeps the Invoicing sheet too
  const f = new Function('state', 'rpCur', "var MONEY_ROLES=['COO','CFO','Plant Manager','KAM']; var INVOICE_ROLES=['Finance','Finance Desk Officer'];\n" + mm + '\nreturn mayMoney;');
  ok('Finance on the Invoicing sheet: money', f({ role: 'Finance', screen: 'reports' }, 'invoicing')() === true);
  ok('Finance anywhere else: no money', f({ role: 'Finance', screen: 'reports' }, 'docs')() === false && f({ role: 'Finance', screen: 'dash' }, 'invoicing')() === false);
  ok('a Production Officer never', f({ role: 'Production', screen: 'reports' }, 'invoicing')() === false);
  ok('the CFO always', f({ role: 'CFO', screen: 'today' }, '')() === true);
  ok('BUILD_ID is 2026-09-24l or later', /var BUILD_ID='(?:2026-(09-(24[l-z]|2[5-9][a-z]|3[0-1][a-z])|1[0-2]-[0-3][0-9][a-z])|20(?:2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])'/.test(html));
}

/* 24m: the last of the 2 reviews - Dashboard off the nav, one customer search, Reconcile as a list with the fix one tap away (R20), one name per person, Lab templates beside Recipes */
{
  ok('the Dashboard is off Plant (no Figures link); Sales against budget survives through Reports', !/Figures →/.test(grab('screenPlant')) && /kind:'budget'/.test(html));
  const sd = grab('screenDealers');
  ok('Customers has one search across every segment', /id="custFind"/.test(sd) && /custQ/.test(sd) && /custMatch\(c,q\)/.test(sd) && /function custMatch\(c,q\)/.test(html));
  {
    const f = new Function(grab('custMatch') + '\nreturn custMatch;')();
    ok('the search matches code, name, city, KAM, in any segment', f({ code: 'WL-KIS-26-101', name: 'KISAN FERTILISER', city: 'Lahore', kam: 'Tahir', segment: 'White-label' }, 'kisan') && f({ code: 'DLR-1', name: 'X', city: 'Multan', segment: 'Dealer' }, 'mult') && !f({ code: 'A', name: 'B', segment: 'Dealer' }, 'kisan'));
  }
  const rc = grab('screenRecon');
  ok('Reconcile is a sentence and a list, without the 4 tiles', !/Orders scanned/.test(rc) && !/const tiles=/.test(rc) && /compared with its packing record/.test(rc));
  ok('each flagged line carries its fix, one tap away (R20): the line\'s own sheet (25b; the old packing-form route removed in 11-03a)', /reconFixBtn\(r\)/.test(rc) && /lineFixOpen\(po,lid\)/.test(grab('reconFix')) && /lid:l\.id/.test(grab('reconCompute')));
  ok('the fix is offered only to whoever may correct a record', /if\(!dfLineFixMay\('rec'\)\) return ''/.test(grab('reconFixBtn')) && /dfMay\('packing'\)/.test(grab('dfLineFixMay')) && /screenEditOK\('datafix'\)/.test(grab('dfMay')));   /* 11-03a: through dfLineFixMay */
  const pp3 = grab('screenPeople');
  ok('a person carries one name for their role: the title; the role code only when it differs', /\(u\.role!==t\?'role <b>'\+qsEsc\(u\.role\)\+'<\/b> · ':''\)/.test(pp3));
  ok('Recipes and Lab templates are 2 tabs of one page', /boFocus==='recipe'\|\|boFocus==='labtpl'/.test(grab('boFocusApply')) && /Lab templates/.test(grab('boFocusApply')));
  ok('BUILD_ID is 2026-09-24m or later', /var BUILD_ID='(?:2026-(09-(24[m-z]|2[5-9][a-z]|3[0-1][a-z])|1[0-2]-[0-3][0-9][a-z])|20(?:2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])'/.test(html));
}

/* 24n: Lab and Truck inspection wear the shell - tiles are the tabs, no inner tab bar, no Group select; the bay sheet is named for the job */
{
  const qc = grab('screenQC'), qa = grab('screenQA');
  ok('Lab: one page, 4 tiles that are the tabs, no second tab bar and no Group select on screen', /<div class="qs wide"><h1>Lab<\/h1>/.test(qc) && /class="qs-tally four"/.test(qc) && /qcTab=\\''\+k\+'\\';render\(\)/.test(qc) && !/\$\{qcTabBar\}/.test(qc) && !/\$\{qcGroupSel\}/.test(qc) && !/\$\{qcKpiStrip\}/.test(qc));
  ok('Truck inspection: the same, 3 tiles', /<div class="qs wide"><h1>QA inspection<\/h1>/.test(qa) && /class="qs-tally"/.test(qa) && /qaTab=\\''\+k\+'\\';render\(\)/.test(qa) && !/\$\{qaTabBar\}/.test(qa) && !/\$\{qaGroupSel\}/.test(qa) && !/\$\{qaKpiStrip\}/.test(qa));
  ok('the rows and their buttons are untouched (the certificate tests still pass against them)', /_qcCard\(/.test(qc) && /_qaCard\(/.test(qa) && /openBatchCOA\(/.test(qc) && /openLotQA\(/.test(qc));
  ok('the top bar hides on Lab and Truck inspection too', /body\[data-screen="qc"\] \.topbar,body\[data-screen="qa"\] \.topbar[,{]/.test(html) /* 24y: Shipments joined the list after qa */);
  ok('the bay sheet is named for the job', /<h2>Raw material at the bay<\/h2>/.test(grab('openReceiveMaterials')) && /confirm what arrived/.test(grab('openReceiveMaterials')));
  ok('BUILD_ID is 2026-09-24n or later', /var BUILD_ID='(?:2026-(09-(24[n-z]|2[5-9][a-z]|3[0-1][a-z])|1[0-2]-[0-3][0-9][a-z])|20(?:2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])'/.test(html));
}

/* 24o: the sign-offs are jobs on the Guide */
{
  const f = new Function('actionItems', 'TD_RIGHT', 'mayRole', H.grabTopVar('TD_SIGN_JOBS', '{') + '\n' + grab('tdRoleJobs') + '\nreturn tdRoleJobs;')(() => [], {}, () => false);   /* 07h: the sign-offs table is top level */
  ok('a QCM with nothing waiting still has Approve; an AQCM Review; a QA officer Pack QC and Inspect', JSON.stringify(f('QCM')) === '["Approve","Send lab sample","Bad bags in a lot"]' /* 2026-11-27h: the QCM sends lab grade samples */ && JSON.stringify(f('AQCM')) === '["Review"]' && JSON.stringify(f('QA Inspector')) === '["Pack QC","Inspect","Check sample"]' && JSON.stringify(f('Warehouse')) === '["Review truck","Issue sample","Sample gate pass"]');
  ok('BUILD_ID is 2026-09-24o or later', /var BUILD_ID='(?:2026-(09-(24[o-z]|2[5-9][a-z]|3[0-1][a-z])|1[0-2]-[0-3][0-9][a-z])|20(?:2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])'/.test(html));
}
/* 24p: a person changes their own password from the name menu (PLATFORM: POST /api/me/password) */
{
  ok('the name menu offers Change my password beside Sign out', /onclick="openMyPassword\(\)">Change my password<\/button><button class="qs-btn sm" onclick="logout(Ask)?\(\)">Sign out/.test(html));   /* 21a: the button asks first while a change is unsaved (logoutAsk) */
  const f = grab('openMyPassword'), sv = (() => { const i = html.indexOf('\nasync function saveMyPassword('); return i < 0 ? '' : H.matchBlock(i + 1, 'saveMyPassword'); })();
  ok('the sheet asks current, new, new again', /id="mp_cur"/.test(f) && /id="mp_new"/.test(f) && /id="mp_again"/.test(f) && /type="password"/.test(f) && /onclick="saveMyPassword\(\)"/.test(f));
  ok('it refuses a short or mismatched new password before calling the server', /pwRuleLocal\(nw\)/.test(sv) && !/nw\.length<6/.test(sv) && /nw!==ag/.test(sv));   /* 2026-12-05a: the platform's password rule replaced the 6-character check */
  ok('it posts current + new to /api/me/password with the session token, and never writes state', /fetch\('\/api\/me\/password'/.test(sv) && /authHdr\(\)/.test(sv) && /JSON\.stringify\(\{current:cur,password:nw\}\)/.test(sv) && !/save\(\)/.test(sv));
  ok('the server’s reason is shown, the success is said plainly', /toast\(\(j&&j\.error\)\|\|'Could not change the password\.'\)/.test(sv) && /Password changed\./.test(sv));
  ok('the Guide says so', /Change my password/.test(grab('guideMyJob')));
  ok('BUILD_ID is 2026-09-24p or later', /var BUILD_ID='(?:2026-(09-(24[p-z]|2[5-9][a-z]|3[0-1][a-z])|1[0-2]-[0-3][0-9][a-z])|20(?:2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])'/.test(html));
}

report('The Queue Shell, live (23s)');

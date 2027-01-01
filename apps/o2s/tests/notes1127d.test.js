/* BUILD 2026-11-27d. Older sheet notes show their colour (D-384).
   Tahir, 27 Nov 2026: "fix the older sheet notes" (the finding left open in build 2026-11-27c).
   Cause: a plain .note is styled only inside .qs pages. On the sheets (#modal) it has no border,
   so a note that set only border-color:var(--amber) or var(--red) showed as plain text, and
   one that set border-left showed a line with no box. The 35 notes that set a colour by hand,
   plus the Pack confirm note, now use the classes from 2026-11-27c (.note.sg warn / bad).
   Plain notes with no colour are not touched. Wording, margins and red text are unchanged.
   Run: node notes1127d.test.js */
const H = require('./harness.js');
const { ok, eq, report, html } = H;

/* 1. No note sets its own border colour any more */
const handSet = html.match(/class="note[^"']*" style="[^"]*border[^"]*"/g) || [];
eq('no note sets its own border colour', handSet.length, 0);
ok('no note colours its border in code', !/class="note" style="[^"]*'\+\([^)]*border-color/.test(html));

/* 2. The colour classes exist and come after the .qs note rule, so they win on the pages too */
const iQs = html.indexOf('.qs .note{'), iSg = html.indexOf('.note.sg{');
ok('.note.sg is declared after .qs .note', iQs > 0 && iSg > iQs, iQs + ' / ' + iSg);
ok('.note.sg.warn is amber', /\.note\.sg\.warn\{background:var\(--amber-50\);border-left-color:var\(--amber\)\}/.test(html));
ok('.note.sg.bad is red', /\.note\.sg\.bad\{background:var\(--red-50\);border-left-color:var\(--red\)\}/.test(html));

/* 3. The named notes from the 27c finding carry their colour */
ok('the bag number note takes its colour from the check (2026-12-23b; the look-alike note is gone)', /id="pkBb" class="note sg'\+\(st\.k==='info'\?'':' '\+st\.k\)/.test(html));
ok('short close notes are amber', (html.match(/class="note sg warn" style="margin-(bottom|top):10px">(Refused before by|This line was closed short before|You asked for this close)/g) || []).length === 4);
ok('KAM name note is amber and keeps its id', /id="kamNote" class="note sg warn" style="margin:10px 0">Your name, <b>/.test(html));

/* 4. Red notes stay red, and keep their red text where they had it */
ok('tiny close note is red with red text', /class="note sg bad" style="margin-bottom:10px;color:var\(--red\)">'\+_pe\(tcForm\.note\)/.test(html));
ok('complaint hold on Start loading is red', /class="note sg bad"><b>'\+\(\/complaint hold\/\.test\(_ch\)\?'On complaint hold\.'/.test(html));
ok('complaint hold on the truck sheet is red', /class="note sg bad" style="margin-top:8px"><b>On complaint hold\.<\/b>/.test(html));
ok('held stock on Move stock is red', /class="note sg bad" style="margin-bottom:10px">'\+qsEsc\(lineHeldText/.test(html));
ok('role with no department is red (was --over)', /class="note sg bad" style="margin-top:10px">This role is not in the roles list/.test(html));
ok('PR late move is amber (was --late)', /class="note sg warn">'\+bpEsc\(_mv\.replace/.test(html));

/* 5. Pack confirm: red when refused, amber for a big entry, plain otherwise (as before) */
ok('Pack confirm note colour follows bad / big', html.indexOf(`<div class="note'+(bad?' sg bad':(c.big?' sg warn':''))+'" style="margin-top:8px"><b>'+packFmt(pk)+' packs</b>`) > 0);

/* 5b. Independent review, 27 Nov: the 2 notes that set only a text colour carry their colour class too */
ok('ERP SO # warnings are amber', /'<div class="note sg warn" style="margin-top:4px">'\+x\+'<\/div>'/.test(html));
ok('packing run no longer in the records is red', /class="note sg bad" style="margin-top:8px;color:var\(--red\)">The packing run is no longer in the records\./.test(html));
eq('no plain note sets its own text colour', (html.match(/class="note" style="[^"]*color:/g) || []).length, 0);

/* 6. Counts: 26 amber and 13 red, each including the 1 phase C note of that colour; the Pack confirm note is counted in 5 */
eq('amber notes', (html.match(/class="note sg warn"/g) || []).length, 84);   /* 2027-01-01g: + a lot still pending on the truck review sheet */   /* 2026-12-28e: + not 1 whole pack fits on Record the packing; 2026-12-28a (D-498): + which date is wrong, + the Production Manager's no, + the batch date is wrong too;  2026-12-27f (D-495): + a lot that waits for the QCM was corrected meanwhile, or passed twice; 2026-12-27c (D-492): + the saved total of an order is not what its products make; 2026-12-27b (D-491): + which price is on the packed bags; 2026-12-27a (D-490): + this PO is being entered late; 26c: + DCs already left; 2026-12-26b (D-485): + is this the same order, + do not acknowledge (a repeat), + not saved (the banner on the form); 2026-12-26a (D-484): + is the quantity right (read-back of a new order); 2026-12-25e (D-480): + QA has not passed this truck yet (count the bags); 2026-12-25a (D-476): + a fix waits, + print later, + check (the sheet of a truck that left); 2026-12-24f (D-475): + not read yet (who knows what changed); 2026-12-24e (D-474): + count again (raw material), + these are the recipes of an earlier day (raw material); 2026-12-24d (D-473): + a large loss (Reconcile), + look at the floor first (the ask), + a write-off waits (Batch trace); 2026-12-24c (D-472): + what looks wrong before a batch is opened, + no raw material confirmed (Open batch); 2026-12-24b (D-471): + a count waits, + a count was refused (packed stock card); 2026-12-23i (D-469): + which date is wrong, + a truck dated before its bags; 2026-12-23h (D-468): + the invoice price differs on a stock move, + these bags are for another PO (truck sheets); 2026-12-23g (D-467): + which PO is this truck for, + nobody was left to review, + sent back for its PO, + the order has another SO # now; 2026-12-23e (D-465): + O2S already has this packing; 2026-12-23c (D-463): + look at a bag first, + taking a permission back, + the number is also on other bags (Batch trace); 2026-12-23b (D-462): - the look-alike note, now part of the bag number check; 2026-12-22p (D-460): + the 2 read-backs, Pack and the truck, and the closed-short reason on the sheets that sign a truck; 2026-12-22m (D-456, D-457): + the SO # warning on the truck, no other PO for the product, and a waiting DC fix on the close sheet; 2026-12-22k (D-452): + the read-back, the check, the correction banner and the PO sent back sheets; 2026-12-17n (A14): + the packed stock at VAN on the close sheets and the approval warning; 2026-12-15b (D-407): + the customer will not lift warning on the packing sheets; 2026-12-15c (D-412): + on the stock move sheets; 2026-12-16e (D-420): + the bag warning on the DC fix sheet and on its Plant Manager review */
eq('red notes', (html.match(/class="note sg bad"/g) || []).length, 17);   /* 2026-12-31a: + a missing truck is over what is free */   /* 2026-12-24e: + production says it is not here (raw material); 2026-12-24d: + the ask cannot be done as written any more */

/* 7. Build and changelog */
ok('BUILD_ID 2026-11-27d or later', /var BUILD_ID='(?:2026-(11-(27[d-z]|2[89][a-z]|30[a-z])|12-\d\d[a-z])|20(?:2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])';/.test(html));
ok('changelog has 2026-11-27d', /ver:'2026-11-27d'/.test(html));
ok('system documentation carries D-384', /"id":"D-384"/.test(html));

process.exitCode = report('notes1127d') ? 1 : 0;   /* 17n: a failure fails the run */

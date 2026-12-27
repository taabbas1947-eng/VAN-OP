#!/usr/bin/env node
/* preflight — the gate that must pass before any edit to o2s.html is committed.
 *
 * Every defect introduced on 23 September 2026 had one cause: work built on a
 * copy of the file staged earlier in the session, while the file on disk had
 * moved on. It cost the handoff entry twice, wiped another session's work once,
 * and nearly wiped the Gate Pass fix. Each time it was caught by luck or by a
 * test, and each time the response was to promise more care. Promises do not
 * survive a long session. This does.
 *
 *   node preflight.js base   <fresh> <working>   before editing
 *   node preflight.js verify <fresh> <candidate> before committing
 *
 * base   — refuses unless the working copy is byte-identical to the file just
 *          re-staged from disk. Run it AFTER staging and BEFORE the first edit.
 * verify — refuses unless every marker the base file carried is still present in
 *          the candidate. Catches a rebuild that silently dropped earlier work.
 *
 * Exit 0 = go. Exit 1 = stop, do not commit.
 */
const fs = require('fs');
const crypto = require('crypto');

const sha = p => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const die = m => { console.error('PREFLIGHT FAILED\n  ' + m); process.exit(1); };
const ok  = m => { console.log('preflight ok — ' + m); process.exit(0); };

/* Markers: the load-bearing facts a rebuild must not lose. Each is a string that
   must appear in the file, with the count it must appear at. Add one line here
   for every change that ships; that is what makes the check grow teeth. */
const MARKERS = [
  ["var BUILD_ID='2026-09-",              1, 'the build id'],
  ['function entryPrintEffective(',        1, 'FOC price-on-pack (23a)'],
  ['no Gate Pass. Correct it and re-inspect', 1, 'Gate Pass needs inspection (23b)'],
  ['function shortCloseRefusal(',          1, 'the short-close guard'],
  ["'Closed short'",                       2, 'the short-close stage'],
  ['function qaRequiredOn(',               1, 'the QA cut-over'],
  ["var QA_GO_LIVE='2026-09-23'",          1, 'the QA go-live date'],
  ['function evStamp(',                    1, 'the entry stamp'],
  ['function requestShortClose(',          1, 'short close: request'],
  ['function approveShortClose(',          1, 'short close: approve'],
  ['function reopenShortClose(',           1, 'short close: reopen'],
  ["code:'po.shortclose_request'",         1, 'short close: the rights'],
  ['function openShortCloseReview(',       1, 'short close: the approver modal'],
  /* The role model. A role is joined by its NAME as a string; a name that goes
     missing from these tables does not raise anything, it just stops matching.
     rolemodel.test.js pins the whole set; these three are the load-bearing
     lines that must survive any edit. */
  ["if(r.builtin){toast('Built-in roles can",  2, 'the built-in role lock (rename + archive)'],
  ['function seedRolesV1(',                1, 'the ten built-in roles'],
  ["'Production Manager'",                14, 'Production Manager, pre-wired and inert'],
  /* The eighth stage. BUCKETS drives every dashboard count; losing any of these
     four lines puts closed lines back into the open-order figures silently. */
  ["'Closed short'];",                     2, 'Closed short: the 8th bucket and the last stage'],
  ['const PIPELINE_BUCKETS=',              1, 'the seven-stage pipeline for bars'],
  ['function bucketOpen(',                 1, 'the open predicate'],
  ['function orderOpen(',                  1, 'the order-level open predicate'],
  ['function aggOpen(',                    1, 'fulfilment without closed lines'],
  ['DELIBERATELY not short-close aware',   1, 'cleared stock still ships'],
  ['  shortclose:{label:',                 1, 'the short-close report dataset'],
  /* The title layer. Losing any of these puts internal role names back on a
     customer's COA, and takes two people's own titles off their signatures. */
  ['var ROLE_TITLE=',                      1, 'the default job titles'],
  ['var USER_TITLE=',                      1, 'the two per-person titles'],
  ['function personTitle(',                1, 'person title beats role title'],
  ['function sigTitle(',                   1, 'the signature title'],
  ['function seedTitlesV1(',               1, 'titles seeded idempotently'],
  /* The warehouse split, step one of two. Losing these puts dispatch back in one
     pair of hands with procurement. */
  ["'warehouse':'supply-chain'",           1, 'Warehouse filed inside Supply Chain'],
  ["'Warehouse':'Senior Warehouse Officer'", 1, 'the warehouse title'],
  ['var DISPATCH_LIVE=',                   1, 'the four dispatch rights'],
  ['var DISPATCH_GRANT=',                  1, 'who dispatches'],
  ['var PROCUREMENT_GRANT=',               1, 'procurement is the lead\u2019s'],
  ['if(RIGHTS_LIVE[r.code]===true) return;', 1, 'the drift card ignores live rights'],
  ["roles:['Production Manager','Supply Chain']", 1, 'short close: the two managers'],
  ["if(!hardRole(['Plant Manager'])){ toast('The Plant Manager gives the final approval", 2, 'the DC approval and truck release are the Plant Manager\'s (25e; was Supply Chain in 23i)'],
  ['THERE IS NO COVER',                     1, 'no cover named for Saad yet'],
  ["canEdit(['Supply Chain','Warehouse'])", 4, 'packed-stock custody'],
  /* 2026-09-23j - Today, three places, the night's rulings */
  ['function screenToday(',                1, 'Today - the front door (23j)'],
  ['var TD_LABEL=',                        1, 'Today - plain words for every label'],
  /* 23s: "Report Center" became the word "Plant" (Tahir, 23 Sep night, asked and
     answered). The marker follows the ruling; the group itself is still there. */
  ["label:'Plant', ids:['plant']",         1, 'the four-word header (was the three-place sidebar)'],
  ['function seedAccessV2(',               1, 'the ruled access matrix (R1, R5, R7, R20)'],
  ['function seedCustomerRightsV1(',       1, 'customers to Finance (R5, R9)'],
  ['function seedWarehouseRoleV1(',        1, 'the Warehouse role (R12)'],
  ['async function migrateAccountsV1(',    1, 'Ismaeel to Finance (R22)'],
  /* 2026-09-23k */
  ['function openDelayReasonOrder(',       1, 'one reason per late order (R14)'],
  ['function seedPrintDecisionV1(',        1, 'the old print-on-pack backlog answered (R2)'],
  /* 2026-09-23l */
  ['body.td-on #periodSel',                1, 'Today hides the reporting period (design pass 23l)'],
  ['function _tdClient(',                  1, 'Today - the client name on a card'],
  /* 2026-09-23m */
  ['function migrateProductsV1(',          1, 'one product master (R17): the migration'],
  ['function applyProductsV1(',            1, 'one product master (R17): the rebuild'],
  /* 2026-09-23n */
  ['var MONEY_ROLES=',                     1, 'who sees money (R6)'],
  ['function budgetByChannel(',            1, 'the budget tree (R8)'],
  /* 2026-09-23o */
  ['function approveCustomer(',            1, 'a new customer is approved first (R9)'],
  /* 2026-09-23p */
  ['function fireLists(',                  1, 'the Firefighter dashboard (P6)'],
  /* 2026-09-23q */
  ['function backOfficeManualCard(',       1, 'the Back Office manual (R15)'],
  /* 2026-09-23r */
  ['<style id="van-theme">',               1, 'the design, app-wide (23r)'],
  /* 2026-09-23s */
  ['<style id="qs-shell">',                1, 'the Queue Shell, live (23s)'],
  ['function screenPlant(',                1, 'Plant: the 3 lights (23s)'],
  ['function boJobs(',                     1, 'Back Office as jobs (23s)'],
  ['function screenPeople(',               1, 'People, not a matrix (23s)'],
  ['function rolesTitlesCard(',            1, 'the Guide opens on roles and titles (23s)'],
  /* 2026-09-24g */
  ['function boNeeds(',                    1, 'Back Office: Needs you (24g)'],
  ['function boDesks(',                    1, 'Back Office: the 6 desks (24g)'],
  ['function pmSettle(',                   1, 'settle a base from the anomaly list (24g)'],
  ['function channelBudgetSaveAll(',       1, 'the channel budget saves with a button (24g)'],
  ['function custPendingHTML(',            1, 'customers waiting for the CFO, on Customers (24g)'],
  ['function reTabsHTML(',                 1, 'the role editor in 3 tabs (24g)'],
  /* 2026-09-24h */
  ['function salesTargetSaveAll(',         1, 'client targets as a table, saved with a button (24h)'],
  ['function boDangerHTML(',               1, 'backups and resets on the hub, COO only (24h)'],
  /* 2026-09-24i */
  ['function openOrderSheet(',             1, 'the order sheet (24i)'],
  ['function boUndated(',                  1, 'delivered lines with no date, under Needs you (24i)'],
  /* 2026-09-24j */
  ['function guidePage(',                  1, 'the Guide as training (24j)'],
  ['function guideRules(',                 1, 'the rules, with why (24j)'],
  /* 2026-09-24k */
  ['var RP_CATALOGUE=[',                   1, 'Reports as a catalogue (24k)'],
  ['function rpRmPosition(',               1, 'raw material position, all materials (24k)'],
  /* 2026-09-24l */
  ["var INVOICE_ROLES=['Finance','Finance Desk Officer']", 1, 'Finance (and the Finance Desk Officer, 11-04a) sees money on the Invoicing sheet alone (24l)'],
  /* 2026-09-24m */
  ['function reconFix(',                   1, 'Reconcile: the fix one tap away, R20 (24m)'],
  ['function custMatch(',                  1, 'Customers: one search across segments (24m)'],
  /* 2026-09-24n */
  ['<div class="qs wide"><h1>Lab</h1>',    1, 'Lab in the shell (24n)'],
  ['<div class="qs wide"><h1>QA inspection</h1>', 1, 'QA inspection in the shell (24n; renamed 07h)'],
  /* 2026-09-24p */
  ['function openMyPassword(',             1, 'change my own password (24p)'],
  /* 2026-09-24q */
  ['function unitOf(',                     1, 'L for liquid, Kg for the rest (24q)'],
  ["items.push({role:'Finance',  /* 24q",  1, 'print-on-pack routed to Finance (24q)'],
  ['not counted here.',                    1, 'jobs on hold left out of the pulse (24q)'],
  ['earlier update',                       1, "What's changed: newest first, 5 shown (24q)"],
  /* 2026-09-24r */
  ['var LAB_TEST_TIMES=[',                 1, "the QCM's 31 test times (24r)"],
  ['function labAssignConfirm(',           1, 'the sample assignment, QCL-FRM-19.01 (24r)'],
  ['function benchSave(',                  1, 'the bench sheet, one test for every sample (24r)'],
  ['function labRanATest(',                1, 'no analyst reviews or approves their own sample (24r)'],
  ["key='test:'+(it.param||'')",           1, 'Today groups lab tests by parameter (24r)'],
  ['>Open the Lab ›</button>',             1, 'Plant → Quality opens the Lab (24s)'],
  ["const VANSVG='<img src=\"'+VAN_LOGO_REAL+'\"", 1, 'the certificate sheet shows the logo (24t)'],
  ['function labSetCover(',                1, 'leave cover for the lab sign-offs (24u)'],
  ['function labCoverNeeds(',              1, 'the Plant Manager hears about a lab leave (24v)'],
  ['onclick="openMyLeave()"',              1, "I'm going on leave, in the name menu (24v)"],
  ['function prodMakeCardsHTML(',          1, 'Production: one card per product (24w)'],
  ['function prodShellTiles(',             1, 'Production: tiles as the tabs (24w)'],
  ["if(f==='pack') return PCARD_CSS+",      1, 'Ready to pack as cards (24x)'],
  ["return PCARD_CSS+qcard+qbody",         1, 'Waiting for lab as cards (24x)'],
  ['<div class="qs wide"><h1>Shipments</h1>', 1, 'Shipments in the shell (24y)'],
  ['<h3>When the AQCM or the QCM is on leave</h3>', 1, 'the Guide covers the leave cover (24z)'],
  ['function saleRows(',                   1, 'one rule for a sale: truck out, net (25a)'],
  ['function lineNetPrice(',               1, 'every money figure net of FED (25b)'],
  ['function lineFixOpen(',                1, 'fix it where it happened: the line sheet (25b)'],
  ['function allocateStock(oid,lid){ toast(', 1, 'the stock-allocation hole is shut (25b)'],
  ['function labSetRep(',                  1, 'one lot tested for the batch (25b)'],
  ['function psiRegisterHTML(',            1, 'pre-shipment inspections register (25d)'],
  ['function reviewTruck(',                1, 'Saad reviews, the Plant Manager approves and releases (25e)'],
  ['function deliveryJobs(',               1, 'delivery confirmation: dispatcher, then Saad, then Plant Manager (25e)'],
  ['seedLoadRightV1(s); seedPmApproverOnlyV1(s);', 1, 'the Plant Manager is the approver, not a loader (25f)'],
  ['<b>Terms and dates</b>',               1, 'New order in 4 sections, products as cards (25g)'],
  ['function screenHow(',                  1, 'How are we doing: the Dashboard for COO, CFO, Plant Manager (25h)'],
  ['function calDays(',                    1, 'dates as calendar days, Pakistan time (25m)'],
  ['var onTruck=0;',                        1, 'the same stock cannot be planned onto 2 trucks (25m)'],
  ['function budgetSplitKey(',              1, 'a budget per channel for a customer in 2 channels (25l)'],
  ['function cssScope(',                   1, 'DC prints with the pre-shipment report attached (25d)'],
  ['function entryPriceCheck(',            1, 'New order: last price and the 5% band (25d)'],
  ["var PAY_TERMS=['Advance','COD'",       1, 'New order: payment terms (25d)'],
  ['<h3>A number moves only with its record</h3>', 1, 'the Guide states the invariant (25b)'],
  ['id="cl_ordered_${l.id}" type="number" value="${l.ordered||0}" readonly disabled', 1, 'ordered is locked in Correct a record (25c)'],
  ["function coaApprove(){ if(!(state.role==='QCM'||labCovers('QCM')))", 1, 'the COO does not sign certificates (24u)'],
  ['function ppRows(',                     1, 'production and packing record (2026-11-18a, D-371)'],
  ["{id:'prodpack', kind:'prodpack'",      1, 'production and packing record in the catalogue (2026-11-18a)'],
  ["2026-11-19a, F19 (Tahir, 19 Nov)",     1, 'escalation after 3 days, loaded trucks 1 day (2026-11-19a, D-372)'],
  ['function erpSoWarnHTML(',              1, 'ERP SO # warnings on New order (2026-11-19a, D-373)'],
  ['function nearExpiryJobs(',             1, 'Near expiry job for the Warehouse (2026-11-19a, D-374)'],
  ["if(it.nearExp)p.push('ne:'",          1, 'Near expiry: 1 job key per packing run (2026-11-19a review)'],
  ['String(p.bagExp||p.expDate',           1, 'Near expiry reads the month printed on the bag (2026-11-19a, D-374)'],
  ['never from planning */',              1, 'Inspect counts from loading start or the dispatch date (2026-11-19a, D-372)'],
  ['function voidRowKeep(',               1, 'rows taken out are kept as voided (2026-11-19b, D-375)'],
  ['function archiveRetiredV1(',           1, 'unused lists moved to the archive (2026-11-19b, D-376)'],
  ['function batchVoidedHTML(',            1, 'Batch trace shows voided rows (2026-11-19b, D-375)'],
  ['function awayMark(',                   1, 'the Away switch (2026-11-19c, D-377)'],
  ['function jrSave(',                     1, 'Why is this waiting? after 7 days (2026-11-19d, D-378)'],
  ['if(typeof jrOf===\'function\'&&jrOf(it)) return null;', 1, 'a reason stops the escalation (2026-11-19d, D-378)'],
  ['function tdEscLineHTML(',               1, 'an escalated card says why (2026-11-19d, D-378)'],
  ['function jrPlanAll(',                  1, 'Production asked only when behind its plan (2026-11-19d, D-378)'],
  ['function jrMarkLine(',                  1, 'a client reason follows the marks it wrote (2026-11-19d, D-378)'],
  ['function jrLastMove(',                  1, 'a production run that is being made is moving (2026-11-19d, D-378)'],
  ['function jrCardItems(',                 1, '1 answer covers the base (2026-11-19d, D-378)'],
  ['x._escalated || x.role===\'COO\' || x._cover', 1, 'the COO sees an away role\'s jobs (2026-11-19c, D-377)'],  ['function qaInsList(',                 1, 'Inspections on file newest first, with a find box (2026-11-26a, D-379)'],  ['function packQtyHTML(',               1, 'whole packs on every packing entry (2026-11-26b, D-380)'],
  ['function packPoOptions(',              1, 'pack size and note on every PO line (2026-11-26b, D-380)'],
  ['function cmdkProducts(',               1, 'search shows where a product stands (2026-11-27a, D-381)'],
  ['function plsHTML(',                    1, 'plant pulse (2026-11-27b, D-382)'],
  ['function slRoom(',                     1, 'shift output room shown before Save (2026-11-27c, D-383)'],
  ['function packBbState(',                1, 'brand batch # checked as typed (2026-11-27c)'],
  ['.note.sg{',                            1, 'safeguard notes carry their own colour (2026-11-27c)'],
  ['function plsStrip(',                   1, 'plant pulse strip on the Morning view (2026-11-27b)'],
  ['<a class="qs-find" href="#" onclick="openCmdK();return false"', 1, 'search opens from the magnifier in the header (2026-11-27a, Tahir 27 Nov)'],
  ['kamRun(function(){ return cmdkItems(q); })', 1, 'search runs inside the KAM filter, R-051 (2026-11-27a)'],
  ['id="kamNote" class="note sg warn"',    1, 'older sheet notes show their colour (2026-11-27d, D-384)'],
  ['<a class="qs-launch" href="/"',        1, 'Launcher button in the header (2026-11-27e, D-385)'],
  ['function ypInfo(',                     1, 'Your people as a compact grid (2026-11-27f, D-386)'],
  ['function tdNameLine(',                 1, 'Names on the lab and QA cards (2026-11-27g, D-387)'],
  ['function smpLabSend(',                 1, 'Lab grade FOC samples (2026-11-27h, D-388)'],
  ['function fixDC5305V1(',                1, 'DC 5305 correction (2026-11-29j, D-390)'],
  ['function trTick(',                     1, 'Time left on the Review truck card (2026-11-30k, D-391)'],
  ['function qsRoleShortcuts(',            1, 'Warehouse top bar shortcuts (2026-11-30l, D-392)'],
  ['function fixDC5310V1(',                1, 'DC 5310 correction (2026-12-04a, D-394)'],
  ['function fixVT10507PartV1(',           1, 'VT10507 660 Kg back to Ready to pack (2026-12-11a, D-401)'],
  ['fixDC5310V1(s); fixVT10507PartV1(s);',  1, 'VT10507 correction runs on load (2026-12-11a, D-401)'],
  ['function nlActionItems(',              1, 'Customer will not lift: the case jobs on Today (2026-12-15a, D-403)'],
  ['function nlApplyPart(',                 1, 'Part release of a packing run (2026-12-15a, D-404)'],
  ['function nlDoors(',                     1, 'Fix this on the 5 records (2026-12-15a, D-402)'],
  ['seedNotLiftRightsV1(s);',               1, 'Customer will not lift rights seeded on load (2026-12-15a)'],
  ['function heldPOHas(',                    1, 'The order screens show the Not lifted hold (2026-12-15b, D-406)'],
  ['function nlPackGate(',                    1, 'Packing onto a line with a case warns first (2026-12-15b, D-407)'],
  ['function nlBagSIGate(',                   1, 'The bags step records the shift and the in-charge (2026-12-15b, D-407)'],
  ["'Fix asked':'COO'",                       1, 'Fix asked escalates to the COO after 2 working days (2026-12-15b, D-408)'],
  ['function nlListRender(',                  1, 'The list of cases and Fix asks (2026-12-15b, D-409)'],
  ['function nlTkStart(',                     1, 'A truck sheet is saved on the latest records (2026-12-15b, D-410)'],
  ['function nlInspPartNote(',                1, 'Inspections on file says what was part released (2026-12-15b)'],
  ['function nlTkRefusal(ids,before',        1, 'Truck sheet refusal only for what a case did after the sheet (2026-12-15b review)'],
  ['async function srvUpToDate(sigFn,strict)', 1, 'The truck check does not save without the server (2026-12-15b review)'],
  ['function nlMoveWarn(',                   1, 'Moving packed stock onto a case line warns (2026-12-15c, D-412)'],
  ["nlTkStart('rev',[f.id])",                 1, 'A reverse is saved on the latest records (2026-12-15c, D-412)'],
  ["nlTkStart('dfship')",                     1, 'Add shipment record is saved on the latest records (2026-12-15c, D-412)'],
  ['function productNamesV2(',                1, 'Vibrant is Humi Grow Plus (Vibrant) (2026-12-15c, D-413)'],
  ["{id:'2026-12-15c', title:'Fix this, aur customer will not lift'", 1, 'The read and sign brief (2026-12-15c, D-411)'],
  ['function packLineName(',                  1, 'Packing onto an old Vibrant line keeps the line name (2026-12-15c, D-413, Tahir 15 Dec)'],
  ['function packBrandOpts(',                 1, 'The Pack sheet shows an old line name (2026-12-15c, D-413)'],
  ["_room=Math.max(0,Math.min((+l.packed||0)-_nlH,(+l.ordered||0))-(+l.dispatched||0)-_onT)", 1, 'Add shipment record never counts held Kg (2026-12-15c, D-412; marker corrected 15 Dec, the old text never matched)'],
  ["refTail='The sheet now shows the run as it is: check it before you reverse.';", 1, 'A reverse refusal speaks of the reverse (2026-12-15c, D-412)'],
  ["if(!l||(typeof brandCanon==='function'?brandCanon(l.brand):l.brand)!==(typeof brandCanon==='function'?brandCanon(brand):brand)||!(+l.invoicePrice>0)) return;", 1, 'The price check finds the old spelling (2026-12-15c, D-413; marker corrected 15 Dec, the old text never matched)'],
  ['function mvCols(',                        1, 'Morning view in 2 columns on a laptop (2026-12-15d, D-414)'],
  ['function mvStickFit(',                    1, 'The right column stays in view only when it fits (2026-12-15d, D-414)'],
  ['function dcfApply(',                   1, 'Fix a delivered DC (2026-12-04b, D-395)'],
  ['function dcfNoticeCard(',              1, 'Must read and sign a DC fix (2026-12-04b, D-395)'],
  ['if(it.dcf) return w;',                 1, 'DC fix Today card shows its own text (2026-12-04c)'],
  ['function pfxApply(',                   1, 'Fix production (2026-12-04d, D-396)'],
  ['function pfxLotButton(',               1, 'Fix button on each lot (2026-12-04d, D-396)'],
  ['function baseLBS04eV1(',               1, 'Base change Max Amino, Tornado-, Tornado 500 ML (2026-12-04e, D-397)'],
  ['alsoBasesV1(s); baseLBS04eV1(s);',     1, 'Base change runs on load (2026-12-04e, D-397)'],
  ['function _plAlloc(',                   1, 'Production counts both bases, Rule 2 (2026-12-04f, D-398)'],
  ['function lineBases(',                  1, 'The bases a line may be packed from (2026-12-04f, D-398)'],
  ['if(it.pfx) return w;',                 1, 'Production fix Today card shows its own text (2026-12-04d)'],
  ['async function authStopFrom(',         1, 'The platform stops a login: O2S says why (2026-12-05a, D-399)'],
  ['function pwRuleLocal(',                1, 'The password rule on Change my password (2026-12-05a, D-399)'],
  ['async function pvxApply(',             1, 'Preview as: the person\'s or the role\'s screens, read only (2026-12-07, D-400)'],
  ['function pvxNoSave(',                  1, 'Preview as: every save stopped, the order book drawn again (2026-12-07, D-400)'],
  ['function invTick(',                       1, 'Mark a DC invoiced, with the sales tax invoice number (2026-12-16a, D-415)'],
  ['function invUndo(',                       1, 'Only the person who marked it undoes it, with a reason (2026-12-16a, D-415)'],
  ["typeof invDocBtn==='function'?invDocBtn(g):''", 1, 'The invoiced button on the Documents row (2026-12-16a, D-415)'],
  ['var MVB_PAGES={tahir:mvbTahir,',            1, 'The Morning view in the Power BI look (2026-12-16b, D-416)'],
  ['html=MVB_PAGES[who](M);',                  1, 'screenMorning draws the Power BI pages (2026-12-16b, D-416)'],
  ["less:'Less went than the DC shows'",      1, 'The 4th DC fix (2026-12-16c, D-417)'],
  ["} else if(q.kind==='less'){",             1, 'dcfApply takes the Kg/L off the DC and back to the packing run (2026-12-16c, D-417)'],
  ["((Pd&&Pd.date)?(' · packed '+Pd.date):'')", 1, 'Which part of this DC shows each run\'s packing date (2026-12-16d, D-418)'],
  ["po:'A whole PO did not go'",                1, 'The 5th DC fix (2026-12-16e, D-419)'],
  ["} else if(q.kind==='po'){",                 1, 'dcfApply takes a whole PO off the DC (2026-12-16e, D-419)'],
  ["function dcfWarnings(",                     1, 'The bag warning, warn but allow (2026-12-16e, D-420)'],
  ["function mvbReasons(",                      1, 'Why your jobs wait on every Morning view page (2026-12-16e, D-421)'],
  ["function mvbComments(",                     1, 'Truck and PO comments on the Production Manager and Warehouse pages (2026-12-16e, D-421)'],
  ["function dcfPoParts(",                      1, 'A whole PO: the ticked products (2026-12-16f, D-422)'],
  ["wrongpo:'Supplied on the wrong PO'",       1, 'The 6th DC fix (2026-12-22m, D-456)'],
  ["} else if(q.kind==='wrongpo'){",            1, 'dcfApply puts a DC part on the PO it belongs to (2026-12-22m, D-456)'],
  ['function soOfOtherPO(',                     1, 'A truck cannot carry another PO\'s SO # (2026-12-22m, D-457)'],
  ['<div class="dcf-ticks">',                  1, 'The whole-PO tick list outside the field box (2026-12-16g, D-422)'],
  ["title:\"System Documentation brought up to date\"", 1, 'The change log of the documentation catch-up (2026-12-16h)'],
  ["title:\"Test register: every test in 1 table\"", 1, 'The change log of the test register fix (2026-12-16i)'],
  ["{id:'2026-12-16f', title:'Aap ka naya Morning view (Warehouse)'", 1, 'Brief for the Warehouse Morning view (2026-12-16f, D-423)'],
  ['async function syncTick(',              1, 'A1: the refresh tick never runs twice at once (2026-12-17a, D-424)'],
  ['function syncReplyStale(',              1, 'A1: a late or older refresh reply is not merged (2026-12-17a, D-424)'],
  ["title:\"A save that has just landed stays on screen\"", 1, 'The change log of A1 (2026-12-17a)'],
  ["title:\"The server gives each save its own number\"", 1, 'The change log of A2 (2026-12-17b, D-425; the fix is in server.js setStateGuarded)'],
  ["title:\"The server refuses a broken save and keeps hourly copies\"", 1, 'The change log of A3 (2026-12-17c, D-426)'],
  ["'A new financial year':'R-098'", 1, 'The year-end reset is gone; every past year is kept (2026-12-27g, D-496)'],
  ["why:'Import a snapshot'}", 1, 'A3: Import a snapshot marks its save as a whole-data replace (2026-12-17c)'],
  ["if(r.status===422){", 1, 'A3: a refused save says why (2026-12-17c)'],
  ['function pullReplyStale(j,t0){', 1, 'A4: the one rule for every pull of the server copy (2026-12-17d, D-427)'],
  ['function mergeSrvCopy(j){', 1, 'A4: the one merge of the server copy (2026-12-17d, D-427)'],
  ['title:"One way to bring in other people\'s changes"', 1, 'The change log of A4 (2026-12-17d)'],
  ['  function _mergeRows(base, local, srv){', 1, 'A5: lists of rows without ids are merged row by row (2026-12-17e, D-428)'],
  ['title:"2 people adding to the same list at once: both rows are kept"', 1, 'The change log of A5 (2026-12-17e)'],
  ["if(!_twin&&Math.abs(F.dispatched-F.outKg)>0.5) I.push({k:'trucksum'", 1, 'A6: Dispatched checked against the trucks (2026-12-17f, D-429)'],
  ['title:"A line\'s shipped and delivered totals are checked against its trucks"', 1, 'The change log of A6 (2026-12-17f)'],
  ["async function saveSend(str, rev){", 1, 'A8: each save is sent zipped (2026-12-17g, D-430)'],
  ['title:"Saving is quicker: each save is sent zipped"', 1, 'The change log of A8 (2026-12-17g)'],
  ["if(_savePending||_savesOut>0){ srvUpToDate.why=_sFail()?'failed':'saving'; return false; }", 1, 'A9: the check says when our own save has not landed (2026-12-17h, D-431)'],
  ['title:"A sheet that checks the latest records waits for your own last save"', 1, 'The change log of A9 (2026-12-17h)'],
  ["const recv=$('e_recv').value; const po=isManualPO()?$('e_po').value.trim():entryAutoPO(recv);", 1, 'A10: New PO saves the number on the form (2026-12-17i, D-432)'],
  ['title:"New order: the PO number on the form is the one saved"', 1, 'The change log of A10 (2026-12-17i)'],
  ["{ const _tg=truckDateGate(dispForm.date||evToday()); if(_tg){ toast(_tg); return; } }", 1, 'A11: a truck date before go-live or in the future is refused (2026-12-17j, D-433)'],
  ['title:"A truck date before 1 Jul 2026 or in the future is refused"', 1, 'The change log of A11 (2026-12-17j)'],
  ["{ const _dv=items.filter(it=>it.type==='divert').reduce((a,it)=>a+(+it.kg||0),0), _pk=divertCapKg(b);", 1, 'A12: QC-cleared diverted is capped at the lab-approved part (2026-12-17k, D-434)'],
  ['title:"Packing finished: QC-cleared diverted takes only lab-approved stock"', 1, 'The change log of A12 (2026-12-17k)'],
  ["if(!divForm.printedMfg){toast('Pick the Mfg month printed on the bags. Read it off a bag.');return;}", 1, 'A13: packing from the diverted pool asks the printed month (2026-12-17l, D-435)'],
  ['title:"Packing from the diverted pool asks the date and the month on the bags"', 1, 'The change log of A13 (2026-12-17l)'],
  ["async function lineFixTrucks(){ var c=_lfGuard('trucks'); if(!c||_lfTkBusy) return;", 1, 'A22: a line set to its trucks (2026-12-17m, D-436)'],
  ['title:"A line\'s Dispatched and Delivered can be set to its trucks"', 1, 'The change log of A22 (2026-12-17m)'],
  ["function scGapOf(o,l,sc){ if(!l||!sc) return 0;", 1, 'A14: closed short less packed stock still to ship (2026-12-17n, D-437)'],
  ['title:"Closing short with packed stock still at VAN"', 1, 'The change log of A14 (2026-12-17n)'],
  ["if((_arrId(local) || (Array.isArray(local) && local.length===0 && _arrId(srv))) && Array.isArray(srv)){", 1, 'Audit 17 Dec #4: an emptied list merges by id (2026-12-21a, D-438)'],
  ['function shipEditFresh(f){', 1, 'Audit 17 Dec #3: Edit shipment refuses a truck changed meanwhile (2026-12-21a, D-438)'],
  ['async function saveDropReload(){', 1, 'Audit 17 Dec #11: Load the saved records (2026-12-21a, D-438)'],
  ['title:"Saving and refreshing made safer (code audit of 17 Dec)"', 1, 'The change log of 2026-12-21a'],
  ['function latePackRecord(o,l,d,kg,pk){', 1, 'A15: one late-pack record for Pack, Pack on a PO batch and Divert (2026-12-21b, D-439)'],
  ['var _sc=latePackRefusal(_po,_pl,d);', 1, 'A15: Pack on a PO batch asks the pack date on a closed line (2026-12-21b)'],
];

const [, , mode, freshPath, otherPath] = process.argv;
if (!mode || !freshPath || !otherPath) die('usage: preflight.js base|verify <fresh> <other>');
for (const p of [freshPath, otherPath]) if (!fs.existsSync(p)) die('missing file: ' + p);

if (mode === 'base') {
  const a = sha(freshPath), b = sha(otherPath);
  if (a !== b) die(
    'the working copy is NOT the file on disk.\n' +
    '  disk    ' + a.slice(0, 16) + '  ' + fs.statSync(freshPath).size + ' bytes\n' +
    '  working ' + b.slice(0, 16) + '  ' + fs.statSync(otherPath).size + ' bytes\n' +
    '  Someone changed it, or you are holding a stale stage. Re-stage and start again.');
  ok('working copy matches disk (' + a.slice(0, 16) + ')');
}

if (mode === 'verify') {
  const base = fs.readFileSync(freshPath, 'utf8');
  const cand = fs.readFileSync(otherPath, 'utf8');
  const lost = [];
  for (const [needle, want, what] of MARKERS) {
    const inBase = base.split(needle).length - 1;
    const inCand = cand.split(needle).length - 1;
    if (inBase === 0) continue;                       // not in this baseline yet
    if (inCand < Math.min(inBase, want)) lost.push(`${what}: base ${inBase}, candidate ${inCand}`);
  }
  if (lost.length) die('the candidate has LOST work that is on disk:\n  - ' + lost.join('\n  - '));
  if (cand.length < base.length * 0.98) die(
    'the candidate is ' + (base.length - cand.length) + ' bytes smaller than the file on disk. ' +
    'An edit adds; a rebuild from a stale copy shrinks. Check before committing.');
  ok('candidate keeps every marker the disk file carries');
}

die('unknown mode: ' + mode);

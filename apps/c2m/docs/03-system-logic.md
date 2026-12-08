# 3. System logic

Version 1.0.3 · 20 Oct 2026 · Owner: Yawar; Tahir approves changes · Rule: R-5h item 3 (D-20)
Changed in the next version (21 Oct 2026; piece 1 of 4 after Tahir's rulings D-89 to D-95; the version number is set at the push; 1.0.3 is live): 3.22 added: how a person's rights are worked out (actions on a role, the administrator, the proposer rule, the fallback before migration 002).
Changed in 1.0.3 (20 Oct 2026; 1.0.2 went live on 20 Oct at 11:24): 3.21 added: the carry-over into the master and the lists printed from it (D-87).
Changed in 1.0.2 (19 to 20 Oct 2026; 1.0.1 went live on its own on 19 Oct at 23:19): 3.20 added: product names (D-85). 20 Oct 2026, after review: 2 people saving at once, the check of trucks before a name change, names before a rename kept, a trade name shared across pack sizes, revisions shown under today's names.
Changed in 1.0.1 (19 Oct 2026): 3.19 added: the "not a C2M pack" mark, the report against each product's target, the Margin left-out line and the History tab (D-80 to D-83).
Changed in 1.0.0 (19 Oct 2026): 3.18 added: buyer lines, targets, the client price state, the VAN brand price grid, Margin and its red rule (D-74 to D-79); 3.17 says a revision can add a row.
Changed in 0.9.3 (19 Oct 2026): 3.17 added: the VAN brand list margin (D-70, D-72, D-73).
Changed in 0.9.1 (3 independent reviews, 18 Oct 2026 night): 3.16 added (D-60 to D-65).
Changed in 0.9.1 (documentation review, 18 Oct 2026): 3.3 when "replaced" is written; 3.4 Tahir sees re-approvals under Waiting on others; 3.10 where "Not costed" shows; 3.12 a wrong mount answers 503; 3.13 stuck marks on every waiting line (D-54); 3.15 the full priority list and what Waiting on others holds; owners on 3.2 and 3.13.
Changed in 0.9.0: new 3.15 how Today orders the work and counts age (D-54).
Changed in 0.7.0: new 3.14 matching an O2S line to a pack, and VAN brand sales (D-44).
Changed in 0.6.0: 3.4 re-approval figures and the check on approval (D-41); 3.10 when a pack is costed (D-40) and the base of a rate save.
Changed in 0.4.0 and 0.5.0: price and list revision states with waiting, cancelled and withdrawn; rate choice has 4 levels (base bands last) and the tie-break is more conditions first; flag wording; mount needs the pool, dates as text, prepared statements; stuck flag built.
Changed in 0.3.0 and 0.3.1: the 409 message replaces "Already decided". New state diagrams: re-approval, list revision, import item, setting request, target request. New decision tables: labour and FOH rate choice, nutrient_role. Price proposal states drawn.

Rule references as in 01.

## 3.1 Recipe version states (owner: Majid to Yawar; D-08, D-09, R-5i 1)

```mermaid
stateDiagram-v2
  [*] --> draft: Majid writes, or import does not rebuild
  draft --> review: Majid sends
  draft --> endorse: resend after Fahim sent it back
  draft --> cost: resend after Yawar sent it back
  review --> endorse: Himayat reviews
  endorse --> cost: Fahim endorses
  cost --> approved: Yawar approves cost (every rate present)
  review --> draft: send back (reason + advice)
  endorse --> draft: send back
  cost --> draft: send back
  approved --> old: a newer version is approved
```

## 3.2 Decision table: who acts at each recipe step (owner: Majid to Yawar; D-08)

| State | Who acts | Can send back | Next | Refused when |
|---|---|---|---|---|
| draft | production (Majid) | no | review, or the step that sent it back | no lines |
| review | qc (Himayat) | yes | endorse | not his step |
| endorse | plant (Fahim) | yes | cost | not his step |
| cost | cfo (Yawar) | yes | approved | a material has no rate; a pack has no labour or no FOH rate (0.3.1) |

## 3.3 Price proposal states (owner: Yawar and Tahir; D-22, R-5i 3)

```mermaid
stateDiagram-v2
  [*] --> proposed: Yawar proposes (1 open per pack), with Takes effect from
  proposed --> in_force: Tahir approves, dated today or earlier; prev price taken now
  proposed --> waiting: Tahir approves, dated ahead (status approved, valid_from after today)
  proposed --> sent_back: Tahir sends back with reason
  sent_back --> replaced: Yawar revises and resends (new proposal)
  waiting --> in_force: its date comes (picked by date, nothing is written)
  in_force --> replaced: a newer price takes over, valid_to = the day before it starts
  waiting --> withdrawn: Tahir withdraws it; the shortened price gets its old end back
  waiting --> cancelled: a newer approval for the pack; the shortened price gets its old end back
```
"in_force" and "waiting" are both status approved; the date decides. Status "replaced" is written only when the new price starts on the day it is approved; a price ended by a price dated ahead keeps status approved, with valid_to set to the day before the new one starts. Only 1 price may wait for its date per pack. When a waiting price is cancelled or withdrawn, the price in force loses the end date it was given, so it stays in force.

## 3.4 Re-approval item states (owner: Yawar; R-2 Cost, R-5i 6)

```mermaid
stateDiagram-v2
  [*] --> open: a trigger moves packs over reapprove_pct
  open --> approved: Yawar approves all, or the ticked packs
  open --> dismissed: Yawar closes with a reason
  dismissed --> [*]: packs still moved for another cause make a new open item
  approved --> [*]
```
Tahir sees open items under "Waiting on others" on his Today (with Yawar, re-approve, with their age; not counted as jobs); Open shows the packs read only (0.9.0, D-54). Since D-96 he may approve or close them himself, because the administrator holds every action.
Each pack in an item shows from = its last approved cost, to = its cost after the change, and % against the approved cost (D-41, 0.6.0). On approval C2M recosts each pack today and checks it again: a pack now within reapprove_pct of its approved cost, or no longer fully costed, keeps its approved cost; the reply lists it under "left" and the change record says "left: within threshold" or "left: not costed". A costed pack with no approved cost yet joins an item made by any other trigger (e.g. a packing bill assigned) as "first cost" (from blank); approving it sets its first approved cost without the % check.

## 3.5 VAN list revision states (owner: Yawar and Tahir; D-28)

```mermaid
stateDiagram-v2
  [*] --> proposed: Yawar proposes (1 open per list; refused while an approved revision of the list waits)
  proposed --> applied: Tahir approves, dated today or earlier (status approved, applied 1); list rows and dates change
  proposed --> waiting: Tahir approves, dated ahead (status approved, applied 0)
  proposed --> sent_back: Tahir sends back with reason
  sent_back --> replaced: Yawar revises and resends (new revision)
  waiting --> applied: first load of C2M on or after its date (applyDueRevisions; audit "applied", once)
  waiting --> withdrawn: Tahir withdraws with why (audit "withdrawn"); Yawar gets a notice
  applied --> [*]
```

## 3.6 Import item states (owner: Yawar; D-07)

```mermaid
stateDiagram-v2
  [*] --> open: loader finds a conflict or question
  open --> accepted: Yawar accepts the pre-fill
  open --> corrected: Yawar types the correct value and why (a rate goes through the rate controls)
```

## 3.7 Setting request and target request states (owner: Yawar proposes, Tahir decides; D-18, D-06)

```mermaid
stateDiagram-v2
  [*] --> open: Yawar changes a threshold, or asks a client target
  open --> approved: Tahir approves (2 steps), value applied
  open --> refused: Tahir refuses, nothing changes
```
Budget and ambition lines (needs_approval = 0) apply at once with a notice to Tahir; no request is made.

## 3.8 Decision table: labour and FOH rate choice (owner: Yawar; D-25, R-5i 7; code c2m-lib.js pickConversionRule)

Run once for labour and once for FOH. Only active rates with valid_from today or earlier count. Every level also checks the rate's form, reprocessed and pack range against the product (formOk and inPack; list rates too, from 0.3.1). First level with a match wins (D-37).

| Level | Rate qualifies when | Example |
|---|---|---|
| 1 | The product is on the rate's list (c2m_conversion_rule_product, or the old scope_client_product_id) | "Liquid filling labour" ticked for 2 products |
| 2 | Not a list rate, and scope_base_product_id = the product's type | FOH for a product type such as "Product type T" |
| 3 | Not a list rate, no product type, is_base = 0: a rate Yawar added for all products | "Labour, all liquids" |
| 4 | Not a list rate, no product type, is_base = 1: the base bands | The base bands (Rs per kg, set by Yawar; loaded at first load) |

So any rate Yawar adds beats the base bands for the products it covers.

| Tie-break inside a level, in order | Wins |
|---|---|
| 1. Number of conditions (form, reprocessed, pack min, pack max) | more conditions |
| 2. valid_from | the latest date |
| 3. Pack range width (max less min) | the narrower range |
| 4. id | the newest |

Pack range: from scope_pack_min (included) to below scope_pack_max. No rate found for a kind: that kind is 0, and cost approval and rate retire are refused for that pack (0.3.1).

## 3.9 Decision table: nutrient_role (owner: Himayat; D-23, R-5i 4a; code c2m-engine.js nutrients)

| nutrient_role | Fields asked | In recipe weight and cost | Adds to analysis | Shown to Himayat as | Analysis complete? |
|---|---|---|---|---|---|
| nutrient | the class's fields, e.g. K% | yes | qty x % per field | "to enter: field" until every field has a value, then "complete" | only when every field has a value |
| none | none | yes | 0; listed as a non-nutrient input with its kg | "adds no nutrients" (never "to enter") | yes |
| unclassified | none | yes | nothing; listed as "to classify" | "to classify" | no |

Saving a class with role none or unclassified clears the grade's nutrient values; the old values stay in c2m_audit.

## 3.10 Rate save (owner: Yawar; D-10)
Warning when abs(new - last) / last > rate_warn_pct (rise or drop). Refused without a source. Refused above the warning without "Yes, I meant this rate". Digits only. After save: 1 re-approval item for the packs that moved more than reapprove_pct from their approved cost (D-41); a material's first rate batches packs the same way. A pack with no approved cost yet is not batched by a rate save; a pack of an inactive product is skipped (0.6.0).
Costed (D-40): a pack shows a cost only when every material has a rate; a VAN-packed pack has a packing bill with at least 1 item, every item priced above Rs 0, and a pack size above 0 (bulk, and client-packed with no bill: packing 0); and a labour and a FOH rate apply. A rate of Rs 0 (material, labour or FOH) counts as missing. Otherwise the product page (Cost and price by pack) and Recipes show "Not costed" with what is missing, Yawar's Today lists the pack when its recipe is approved, no price can be proposed for it (also when its recipe is not in C2M yet, D-40), and cost approval is refused naming the pack (checked before and again inside the transaction).

## 3.11 Flags (owner: Tahir; D-17, R-5f)
Below cost: red. Below target by more than red_gap_pts AND Rs gap above red_share_pct % of all white label sales in the period: red (D-31). More than red_gap_pts below target but a small Rs gap: amber "N pts below target, small Rs". Within red_gap_pts of target: amber "slightly below target". Below budget: amber. Else green. No target and no budget: grey "no target", never green. A missing target stays blank, never 0. Replaced on 10 Nov 2026 (push 7g, D-169): red = below cost or more than red_gap_pts short; the Rs gap no longer counts.

## 3.12 Two people saving at once (owner: Tahir; 0.2.0, 0.3.1 and 0.5.0)
C2M needs the platform's mysql2 promise pool, because transactions and the guards below depend on it. Without it (or without pdq and auth), every /c2m and /api/c2m request gets 503 "C2M is not set up: ... Ask IT." and the platform keeps running (0.5.0 second review round). A startup check reads a date from the database; if the pool does not return dates as text (mysql2 option dateStrings: true), every /api/c2m request gets 503 "C2M needs the database pool to return dates as text ... Ask IT." Every query runs as a prepared statement (pool.execute); a list in a query gets 1 placeholder per value (IN (?,?,?)).
Each action is 1 request inside 1 transaction. It locks the row it changes (SELECT ... FOR UPDATE) and updates only if the row is still in the expected state (e.g. a recipe still at the caller's step; a price still "proposed"; a re-approval still "open"). If someone else changed it first, nothing changes and the person gets 409:
"Someone else changed this a moment ago. Check before retrying."
Routes that can return it are listed in 05, section 5.3. The O2S pull has its own 409: "A pull is already running. Wait a minute, then look again." The pull lock frees itself after 10 minutes.
One exception: sending back a price that is no longer proposed gives 400 "Nothing to send back."

## 3.13 Lateness, escalation, hand over, stand in, away (owner: Tahir; D-33, D-54)
Built (0.4.0, D-33): a recipe more than 2 working days at 1 step (Sundays off) shows on Tahir's Today as "Recipe stuck N working days". No message leaves C2M.
Built (0.9.0, D-54): every waiting line on every person's Today shows its age in days and is marked "stuck" after more than 2 working days, Monday to Saturday (see 3.15).
Not built (not ruled): escalation, due dates, hand over, stand in and away. Nobody stands in for another role. Recorded as open issue I-01 in 12.

## 3.14 Matching an O2S line to a pack (owner: Yawar; D-44; code c2m-engine.js matcher)

| O2S line | C2M pack | Sale shows |
|---|---|---|
| White Label channel | The client's own product (customer name in o2s_names, brand, pack) | The client |
| Any other channel, a customer's own product exists | That product (kept for old data) | That customer |
| Any other channel | The VAN brand pack with that brand (or another O2S spelling in o2s_brand) and pack size | The O2S buyer, its channel (COBO, VGreen, Dealer, Distributor, Farmer) and region |
| No pack found | None: the sale counts in sales with no cost and is listed under "Sales C2M could not place" | The O2S buyer |

A VAN brand pack shows no single price (each channel has its own list); a per-pack price proposal for it is refused. Freight is not added to VAN brand costs (none is loaded); freight by the sale's channel and region is not built (I-25).

## 3.15 How Today orders the work and counts age (owner: Tahir; D-54, B-12; code c2m.html jobs(), nextMove(), waitingOn())
Each job knows its group (approve, do, or red), its priority and the date it started waiting: the last recipe step, the proposal date, the re-approval date, the date the sheets were loaded, or the 1st of the month for monthly entries. The next move is the first approval by priority (recipe and cost steps 1, prices 2, re-approvals and list revisions 3, thresholds and targets 5), oldest first; else the first red item by priority, oldest first; else the first job by priority, oldest first. Jobs with no start date sort after dated ones.

| Priority | Yawar (cfo) | Tahir (coo) | Majid, Himayat, Fahim |
|---|---|---|---|
| 1 | recipe at the cost step (approve) | | recipe at their step (approve; Majid's draft is a do) |
| 2 | price sent back, list revision sent back (do) | approve price | |
| 3 | re-approval (approve); client prices to change (do) | approve list revision | |
| 4 | packs costed with no price (red) | recipe stuck (red) | |
| 5 | packs not costed (do) | approve threshold change, approve target | Himayat: materials to complete (do) |
| 6 | items from Yawar's sheets (do) | customers flagged red (red) | |
| 7 | monthly actuals, tie to the books (do) | monthly rate check (do) | |

Age is in calendar days; stuck is more than 2 working days, Monday to Saturday less public holidays (B-77). Waiting on others lists items with someone else: for every recipe role, recipes at another person's step; for Yawar, his prices, list revisions, threshold and target requests waiting for Tahir; for Tahir, the re-approvals waiting for Yawar (a stuck recipe shows as his job instead). The rail's number is the count of jobs.

## 3.16 Logic added in 0.9.1 (owner: Yawar for cost and prices, Tahir for controls; version 0.9.1, 18 Oct 2026)

| When | C2M does | Rule |
|---|---|---|
| A pull reads a shipment with no approvedDate (still loading) | Leaves it out; it becomes a truck on the first pull after its gate pass | D-60, ruling 14 |
| Yawar approves only the ticked packs of a re-approval item | Approves those; puts the others still beyond reapprove_pct (or with no approved cost) in a new open item "Left open from item N" | D-61 |
| An FOC line (price 0) has trucks or open kg | Keeps them out of sales, GP, open POs and Rs at stake; lists the trucks on their own with their cost | D-62, ruling 14b |
| An approved price passes its last day and no other is in force | The pack has no price; it shows as costed with no price ("price ended") until a new price is approved | D-62, ruling 3 |
| A price is approved for a later date | Rs at stake counts the current gap until that date and the gap at the new price after it | D-62 |
| Someone approves a price, list revision, setting or target they proposed | Refused (403); refusing your own request is allowed | D-63, ruling 19 |
| Yawar adds or retires a labour or FOH rate, changes a packing bill or gives one to a pack, or changes a product type or the reprocessed tick | Saves it, raises any re-approval, and puts a notice on Tahir's Today with the packs moved | D-63, ruling 12 |
| Tahir saves the rate check, or Yawar the tie to the books | Refused until every register rate, or both ERP figures, are entered | D-64 |
| On a screen, a product type, reprocessed or packing bill change is picked | Nothing is saved until Save; Cancel drops it | D-65 |
| C2M holds no product yet (before the first load) | Today, Margin, Products, Prices and Inputs say what is missing and where it comes from; monthly jobs wait | D-65 |

## 3.17 VAN brand list margin (owner: Yawar for the links and figures, Tahir rules; D-70, D-72, D-73; version 0.9.3, 19 Oct 2026; code c2m.html vanMargin(), c2m-routes.js /lists/links)
- Each VAN brand list row (distributor, dealer, farmer) carries the C2M pack it is, as packId inside the row's data. Yawar links it once in Reports, VAN brand list margin; C2M suggests a pack only where the row's name, with its size taken out, is the same as the VAN product's name and the size and unit (kg or L) are the same, and marks it "suggested: check"; every other row starts "Not linked". Save sends every row whose pick differs from what is stored, shown or not, suggestions included, and the button counts them. A row linked to a pack that is no longer an active VAN brand pack says so ("Pack no longer active") and stays out of the table until Yawar picks again or unlinks it. A row is never linked by name in the report itself, and never through O2S (D-71).
- A revision of a list changes prices, so the link stays. From 1.0.0 a revision can also add a row for a VAN pack not on that list, carrying its pack from the start (D-77, 3.18).
- 1 line per linked VAN pack: its cost today per pack (cost per kg or L x pack size), and on each list the price without FED and its GP (F-22). Cost per pack is before freight (cost total less freight). If 2 or more rows of 1 list are linked to the same pack, the first with a price is used and the line says how many rows.
- State, from the worst GP on the lists shown (distributor, dealer, the farmer list picked): not costed; no list price; below cost (red); below ambition (amber, more than 0.05 points under the ambition GP); at or above ambition (green). With no ambition GP set, only below cost is judged. Lines are listed worst first: by state, then by the lowest GP on the lists shown.
- The answer line: the VAN brand portfolio GP on trucks this FY (approved cost on each truck's date, as Margin) against the ambition GP, then how many packs are below ambition on at least 1 list, and names the worst: the pack below cost and its list, or the pack furthest below ambition. With no ambition GP set, it counts the packs below cost. With no VAN brand truck read from O2S, it says so and the table still works.
- Rows not linked are counted and listed under the table; Yawar can show all rows to change a link. Tahir reads the links and cannot change them.

## 3.18 Logic added in 1.0.0 (owner: Yawar for prices and figures, Tahir rules; D-74 to D-79; version 1.0.0, 19 Oct 2026; code c2m-lib buyerLine, targetOr; c2m-routes /lists/revise, applyRevision; c2m.html vMargin2, vPrices2, ncpVan, vSetup2)

Buyer line (D-74), decision table, read on every PO line, truck, FOC truck and open PO:

| O2S on the PO | Category | Line shown in C2M |
|---|---|---|
| group White label (any channel) | White label | the client's name |
| channel Distributor | Distributors | the distributor's name |
| channel Dealer | Dealers | the dealer's name |
| channel COBO | COBO | "COBO" (1 line) |
| channel VGreen | VGreen | "VGreen" (1 line) |
| farmer | Farmer list, Punjab / Sindh cash / Sindh credit (D-159; was "Farmers and other") | the farmer list the sale was picked on, never named; no region read: Farmer list, Punjab, marked (R59) |
| any other channel, or none | Other sales | "Other sales" (D-159) |

Target (D-75): a product's own GP target if set, else the company GP target (setting budget_gp). Used by Margin, Client prices, the VAN brand grid and the price proposal check. A target of 0 is a target.

Client price state (D-78): not costed (no cost today); below (no price, or GP more than 0.05 points under target); "above: check" (GP more than 5 points over target); on target (the rest). The 5 points is a constant in the page (ABOVE_PTS), to confirm (I-39).

VAN brand price grid (D-77): each cell is the row of that list linked to the pack (saved packId), else a row suggested by the B-18 rule (marked "suggested"), else empty. A typed value equal to the cell's value is not a change. On Send, cells of an existing row become changes to that row; cells with no row become 1 added item per pack and list. The server refuses an added item for a pack that is not a VAN brand pack, a pack already linked on that list, a price not above 0, or while any row of that list has no pack linked (400, nothing saved): a row the list holds under another name could otherwise be entered twice. The grid closes the empty cells of such a list and says how many rows to link. A pack waiting to be added cannot be linked to a row of that list (POST /lists/links, 400); at apply time, if a row of the list is linked to the pack after all, that row takes the prices. An added distributor row is written as never sent (no previous price, D-42). A link that would put a 2nd row of a list on 1 pack is refused (D-77); a pair made before is marked "n rows on this list", listed, and blocks adds to that list until corrected. A list whose revision is with Tahir, or approved and waiting for its date, is closed in the grid with the reason, and an approved price waiting for its date shows in its cell with the date. Suggestions that would put 2 rows on 1 pack are not offered. A send from Client prices replaces every sent-back proposal of that pack (keeping a sent-back valid-till date), and a sent-back price shows on its row; and a send from the grid replaces the latest sent-back revision of that list (replaceId). A sent-back revision opens in its panel from the grid; its added rows show as "new row on this list" and can be revised and resent. On approval the row is written: for the farmer list the size goes into the product name ("Brand 25 kg") as the farmer list prints it; the other lists keep a pack column; FED and dealer net are worked out as for any row.

Margin (D-79): rows = trucks with an approved cost on their date (or, restated, a cost today). Group by buyer line, base product line (product type for white label, brand for VAN), or buyer line x pack. Each group's sums by F-23. State: red = below cost, or more than red_gap_pts short of target and Rs short above red_share_pct % of all white label sales in the period; amber = any other short; green = on or above. Sorted by Rs against target, then sales. The Approvals red item counts white label buyer lines red by the same rule, FY to date, at the cost approved on each truck's date.

Places (D-76): ROLES gives cfo and coo nav [approvals, products, prices, margin, setup] and more [reports, inputs, guide]. On a phone the first 4 sit in the bottom bar; the 5th and the More places are in the More sheet. On a wide screen the More sheet shows only the More places.

## 3.19 1.0.1 logic (owner: Yawar; Tahir ruled 19 Oct 2026, D-80 to D-83; version 1.0.1)

| Case | What C2M does | Rule |
|---|---|---|
| A list row has no pack and is not marked | It is "not placed": the grid lists it with a pick and "Not a C2M pack"; while any such row is on a list, a price for a pack not on that list is refused (the cell says "link first") | I-43, D-80 |
| Yawar marks a row "not a C2M pack" | Refused when the row is linked, names a C2M VAN pack by name, size and unit (a row with no size: its name alone equal to a C2M VAN product, so a pack size C2M does not cost under that name cannot be marked: a known limit, 12.3), or is a pack a waiting revision adds. Otherwise: it moves to "Marked not a C2M pack" with who and when and Undo; it no longer counts as not linked; no suggestion is made for it; it is left out of the VAN brand list margin; the list still prints it | D-80, B-24 |
| Yawar links a marked row, or presses Undo | The mark is taken out (the link record says so); the row needs its pack again (Undo) or is placed on the pack (link). Undo is refused while a revision that adds a pack to that list waits | D-80 |
| A revision adds a pack to a list with marked rows | Refused if a marked row names that pack; otherwise Tahir's panel lists the marked rows, so he can send it back if one of them is that pack under another name | D-80 |
| A marked row's price changes | Yawar uses "Change prices of marked rows": the revise form with only the marked rows of that list; it goes to Tahir as a list revision | D-80 |
| Tahir approves a revision while Yawar links or marks a row of it | applyRevision locks each row it rewrites, so the link or mark made at the same moment is kept | D-80 |
| A revision changes the prices of a marked row | The prices change as for any row; the mark stays (applyRevision merges the new prices into the row) | D-80 |
| VAN brand list margin, each pack | GP on each list against its product's GP target (its own, else the company GP target; 0 counts as no target): below 0 red; more than 0.05 points under the target amber; else green | D-81, F-22 |
| VAN brand list margin, portfolio | VAN brand trucks this FY at the approved cost on each date, against the targets of their products weighted by sales | D-81, F-23 |
| Margin, a client or buyer line with trucks in the period but none costed | 1 line under the headline names it, saying whether its trucks have no cost or match no C2M pack; lines partly left out are named with their truck counts; no figures; with the restated switch, "no cost today" | D-83 |
| Product page | 3 tabs: Recipe, Cost by pack, History (the steps of every recipe version) | D-82 |

## 3.20 Product names logic (owner: Tahir and Yawar; D-85; version 1.0.2)

| Case | What C2M does | Rule |
|---|---|---|
| A list row is linked to a pack (any screen) | It takes the pack's official name and the pack as C2M writes it (1 L, 25 kg; the farmer list writes both in the name); the name it had first is kept (listName) and the change record says "renamed from" | D-85 |
| A linked row is unlinked | It takes back the name it had first, so a wrong link leaves no wrong name | D-85 |
| Rename linked rows (Product names) | Every linked row still under another name takes the official name; logged per row; pressed again it changes nothing | D-85 |
| An official name is changed | The product's name changes everywhere in C2M at once; every list row of its packs is renamed; logged | D-85 |
| An O2S name cannot be placed | Product names lists it with C2M's guess (shares words, same size); kept as a spelling, its trucks are placed at the next reading of the state; O2S is not changed | D-85 |
| A name or spelling already belongs to another VAN brand product with the same pack size | Refused: an O2S line could not tell them apart | D-85, B-26 |
| O2S corrects a name to the official name | It matches on its own: the official name is always a match | D-85 |
| An official name is changed (from 20 Oct 2026) | The name before stays as an O2S spelling, so trucks O2S still sends under it keep their cost | D-85 |
| A change of names would move O2S trucks | Before saving, C2M shows the trucks that would lose their cost under the product and those that would join it, with Rs and the first date, and the open O2S order lines (kg or L still to ship) that would move; Save anyway sends the counts seen; if the trucks changed meanwhile, 409 and nothing is saved. Margin and every report read cost through these names, so a removed spelling changes past months too: the change record keeps the counts and Rs | D-85, review 1.0.2 |
| 2 people edit the same product's names | The page sends the names it showed; if someone saved since, 409 and nothing is saved; the person sees the names now. Names are read and changed with the VAN brand products locked, so 2 saves cannot both pass the checks | D-85, review 1.0.2 |
| A link made on an out-of-date screen | The page sends the link it showed for the row (wasPack); if the row was linked or unlinked since, 409 and nothing is saved | D-85, review 1.0.2 |
| 2 products with the same trade name (Tahir, 20 Oct 2026) | Allowed when their pack sizes differ (e.g. 1 product with 1, 20 and 200 L packs and another with a 3 L pack); refused when they share a pack size, as an O2S line could not tell them apart | D-85, B-26 |
| A row marked "not a C2M pack", or a pack a revision adds, after a rename | Checked against every name of the product: official name, spellings, names before a rename | D-80, D-85 |
| A revision still open after a rename | Shows each row under its name today; a pack it adds takes its row under the official name of the day it takes effect | D-77, D-85 |
| An O2S name kept as a spelling of a product with no pack of its size | Refused: its trucks could not be costed under that product. O2S gives the size only, not kg or L: the pick shows each product's pack and unit, and the person checks it | D-85 |
| Picking a pack for a list row whose size and unit can be read | Every pick (Product names, Not placed, the VAN brand list margin report) offers only packs of that size and unit, and the links route refuses another size or unit, as the link renames the printed row; a row with no size in it takes any pack | D-85, review 1.0.2 re-checks |
| The name before a rename (from the re-check) | Kept as a spelling only when O2S trucks are placed by it, or a list row not linked (or marked not a C2M pack) is still written with it; otherwise not kept | D-85 |
| A pick or link made on a screen someone has since changed | The page sends the link the row had when the pick was made; a newer link by someone else gives 409, and the picks are cleared | D-85 |
| A double click on a save | 1 save is sent | D-85 |
| 2 products sharing a trade name keep the same spellings | Stored with a leading \| on the second (an empty spelling, ignored everywhere), as the unique key uq_cp is on the stored text | D-85, B-26 |
| A pack under 1 L or 1 kg (Tahir, 20 Oct 2026) | Written in ml or g: 500 ml, 250 g; 1 L and above stay 1 L, 25 kg | D-85 |
| A VAN brand product is taken out of use (Tahir, 20 Oct 2026: "A button in Setup") | Tahir or Yawar, Setup, Product names; refused while a list row is linked to its packs, a revision adds one of its packs, a price for it waits, or a recipe version of it is in the workflow; its recipes leave the screens with it; its O2S names are not offered in Names to settle and cannot be kept as a spelling of another product; a revision cannot add its pack, and Tahir cannot approve one that does; the O2S trucks that lose their cost are shown first and the save carries the counts seen; nothing is deleted; Put back in use is refused if its names now clash with a product in use; logged | D-86 |
| A list row linked before 1.0.2 to a pack of another size than it is written with | Rename to official names (and a product rename) never renames it; Product names lists it to Unlink, then link the right pack | D-85, review 1.0.2 re-check 3 |
| A name of a product out of use typed in Edit, or kept from Names to settle | Refused when that product has a pack of the same size: its trucks have no cost on purpose; put it back in use instead | D-86 |
| A new official name with a pack size in it (e.g. "... 5 kg") | Refused: the official name is the trade name only and the lists add the pack; a size in the name would be read as the row's size | D-85, review 1.0.2 re-check 4 |
| A recipe version for a product out of use | Refused; names locked so it cannot cross a take-out at the same moment | D-86 |
| Printing a VAN list with rows not yet settled | The price list builder warns: the rows print under their old names, so 1 product can show under 2 names | D-85, review 1.0.2 re-check |
| 2 recipes or products under 1 trade name | Their packs are shown beside the name on Recipes, the recipe page and Approvals | D-85 |

## 3.21 1 master list logic (owner: Tahir rules; Tahir or Yawar; D-87; version 1.0.3)

| Case | What C2M does | Rule |
|---|---|---|
| A row is linked to a pack in use of the size it is written with (or written with no size) | It stays as it is ("already linked") | D-87 |
| A row is linked to a pack of another size, or of a product out of use | It is carried again, like a row with no pack | D-87 |
| Rows with no pack | Grouped by name with the pack size taken out ("Brand 05 KG" and "Brand 5 Kg" are 1 name); 1 pick per name applies to every list | D-87, B-27 |
| C2M's guess for a name | 1. the same name as a product's official name or spelling; 2. the same name without percentages and words in brackets; 2 products under 1 name: the one with the most of the rows' packs, none when tied; 3. the only product with the row's pack size whose spec the list's description holds; 4. the product the rows were linked to before. Shown to check | D-87, B-27 |
| A row's pack | The pack of the picked product with the row's size and unit; none: another product of the same name with that pack (when the product picked is of that name); a row with no size: the product's only pack, else the 1 pack the name's other rows go to; else the row waits for a pack pick or leaves | D-87 |
| 2 rows on 1 pack of 1 list (rows already linked included, even 2 of them) | Waits for the person to choose the row whose prices stay; the other leaves, kept read only | D-77, D-87 |
| A row with no pack of its size (after the product's pick) | Waits: its pack, or "Leaves the lists", is chosen row by row; Carry over waits; never leaves by default | D-88 |
| A pick that no longer fits (a product taken out of use while the screen was open; a pack of another size) | Dropped and named on the screen; the person picks again; a carry with one is refused (409) | D-87 |
| A revision Tahir sent back | Closed at the carry-over (replaced), shown on the screen first; its prices stay listed under "Closed at the carry-over" on VAN brand prices; Yawar is told | D-87 |
| Take a pack off a list | Tahir or Yawar, with a reason; refused while a revision with Tahir, or approved and waiting, holds the row; the row moves to the _old list with its prices; the other person is told; then the product may go out of use | D-88 |
| The description | All 3 lists print C2M's spec of the product (the list's own only where C2M has none); edited by Tahir or Yawar in Product names; a changed one since is refused | D-88 |
| 2 rows swap packs | Allowed in 1 save of the links: the check is on the batch's final state | D-87 |
| A price is moved to another pack (after the carry-over) | Tahir or Yawar, no approval; the other is told, both products and the prices named; refused while a revision with Tahir, or approved and waiting, holds the row; on the distributor list the previous price is cleared, so the next list says "new" | D-88 |
| A price typed for a row moved meanwhile, or moved at the same moment | Refused (409): every revision form records each row's pack when it opens; each row of a revision carries the pack it was typed for (packAt), checked again with the rows locked; a resend of a sent-back revision after a move is refused too | D-87 |
| A distributor price moved to another pack | Its previous price stays, tied to the pack it was for: the list prints "new" while it sits on another pack, and the previous price again when moved back; issuing a distributor list sets it afresh | D-42, D-88 |
| A pack comes back to a list | Typed in the grid as a new row (a revision to Tahir); the prices it left with (discount, FRP, MRP; distributor terms) come back with it, only from a row that was on that pack and of its size, the one that left last (never a row that left at the carry-over because another row was kept for its pack); Tahir's panel marks each one "came back, not typed"; typed ones win; on "Revise and resend" they are not filled in as typed, so they come back again and stay marked | D-88 |
| Revise and resend after a row was moved | The moved row's old price is not filled in; the row says it was moved and what was typed for which pack (the pack the price was typed for); a price typed now is for the pack the row is on. A pack the revision added that got a row by a move meanwhile: not a new row any more; nothing filled in; the note says the row keeps its own prices and what was typed. Every such change is listed in 1 box above the form | D-87, D-88 |
| A distributor pack brought back | The price distributors last saw for it comes back with it (shown to Tahir), so the list prints it and the change, not "new"; taken from the row that last carried it for that pack, also one moved off it; a distributor list issued while the pack waits for its date sets it to the price printed | D-42, D-88 |
| A price typed to add a pack, and a row moved onto that pack at the same moment | Checked again with the list rows locked: the revision is refused (409) and the price goes on the moved row | D-87 |
| Moves told to the other person | As many notices as needed (each holds 400 characters), each move whole with both products and its prices | D-88 |
| Take off several lists of 1 pack | 1 reason, 1 save, 1 notice | D-88 |
| A product with no description | Prints none on all 3 lists (C2M's description only); the carry screen and Product names name such products | D-88 |
| A row's own pack pick on the carry-over | Only packs of the product picked for its name, or of a product of the same name; any other is dropped and named | D-87 |
| The carry-over saves | Only the plan seen: carried rows, rows already linked, rows leaving and revisions closed; any change since is refused (409) | D-87 |
| A revision on a row that left the list | Refused when sent (409) and when approved (send it back); never written onto a row off the list | D-87 |
| Carry over | Only when every name has a pick and every 2-row pack a choice, no list revision is with Tahir or waiting for its date, and the plan is the one the screen showed (signature); all in 1 transaction, with the VAN brand products locked first, then the list rows | D-87 |
| 2 people press Carry over at once | 1 is saved; the other is refused (409) and nothing of it is saved | D-87 |
| A row leaves | Moved to list dist_old, dealer_old or farmer_old with its prices as they were and why; never printed, priced, revised or counted; in the change record | D-87 |
| After the carry-over | The carry-over cannot run again; a row cannot be unlinked or marked "not a C2M pack"; it can be moved to another pack of the same size (the VAN brand list margin report); a pack is added to a list by a list revision as before | D-87 |
| Printing | Every list prints each row under its master pack's official name and pack (500 ml under 1 L or 1 kg), products A to Z, packs small to large; a rename prints at once; the description stays the list's own | D-86, D-87 |
| The distributor list is issued | Each row's previous price is set from the printed price, matched by master pack after the carry-over and by name before it | D-42, D-87 |

## 3.22 Access: rights come from ticked actions (next version; D-89, D-90)

| Moment | What C2M does | Decision |
|---|---|---|
| Each request | Reads the person's role key from user_module_roles, then that role from c2m_role; the actions ticked give what they may do and see. The administrator role gets every action | D-90 |
| The table is missing (migration 002 not run) | Uses the 6 roles built into c2m-access.js, so nobody is locked out; the Roles screen says so and saves nothing | D-90 |
| The person's role no longer exists | 403 "You do not have access to C2M." | D-90 |
| Approve a price, list revision, settings request or target request | Administrator: allowed, even his own. Anyone else: refused if he proposed it, and refused unless the proposer holds an administrator role | D-63, D-89 |
| Recipe steps | Advance and send back check recipe.step.<state>; the administrator may do any step, but is not shown as the person waited on | D-89 |
| Screens | nav and more follow from the actions (navFor in c2m-access.js) | D-90 |
| Create, edit, delete a role | Removed from C2M on 28 Oct and 4 Nov 2026 (D-145): the System Administrator designs roles on the launcher (People and access, Roles by app) through /api/c2m/rolesvc; removal refused while a person holds the role; every change in the change record and the platform access log | D-90, D-145 |


## KAM lists (D-97)
- A KAM is a person whose role holds see.granted_lists and not see.products (isViewerRole in c2m-routes.js; the state builder uses the same test). The administrator and Yawar are never listed.
- Copy from another manager: delete every grant of the target, insert the source's, 1 change record line with both sets; the target must be a KAM too. An empty source clears the target.
- Tick all clients grants every white label client (never VAN brand ones); a client added later is not ticked by itself.
- See what this person sees: GET /state?as=: only grants.give, only for a KAM; the reply is built for that KAM, so it holds nothing he could not see himself. The page sets a preview flag; api() refuses every POST while it is set; Back to KAM lists restores the earlier place.

## 3.23 Piece 3 logic (owner: Tahir; D-94, D-95, D-98; code c2m-routes block "Piece 3", c2m-engine recipeOwner, c2m-lib pickConversionRule, c2m.html p3 block)

- Add client: name and O2S spellings must not be a name or spelling of another client (checked under a lock). The group is the kind chosen, then follows the products (recomputeGroup).
- Add product: a white label product only; refused for the owner of the VAN brand products. Names are checked against the client's other products for the same pack size. Pack sizes have at most 3 decimals. Form and sold per must agree.
- Follows: engine recipeOwner(cpId) gives the followed product when set; approvedVersion and latestVersion read its recipes. A follower cannot start a recipe. A followed product cannot go out of use.
- Cost versions for followers: written when the followed recipe is approved (fully costed packs only, never blocks the VAN approval) and by Approve cost (blocks unless every pack is fully costed; locks the product).
- Variants: Add a variant copies the main product's approved recipe into a draft version 1 of the new VAN product; the main product must have a variant tag first. Tagging runs the cost check.
- Rates: see doc 09.
- Screens: p3Variants, p3ClientForm, p3ProdForm, p3VarForm, p3FollowNote; each form keeps what was typed in the p3 object; saves go through act().

## 3.24 Speed of the state call (22 Oct 2026, after piece 3)
GET /api/c2m/state asks the database about 54 times. On live each question costs 100 to 200 ms (the database is far from the server), so asking one after another took about 4 to 6 seconds. 2 changes, with the output unchanged (compared byte for byte for the cfo, coo and production roles):
1. engine.loadAll sends its 17 reads together (Promise.all) and waits once. The 5 piece 3 link tables are still read softly: a missing table reads as empty.
2. routes build() sends 22 plain reads together after applyDueRevisions, through a small map (pre, pq). A list-only role (it returns early) prefetches nothing. No write happens in build after the prefetch starts.
On live the state call is now about 3 seconds. About 15 waits remain in a row (helper loaders such as wlListData, listMaster, loadRoles, the sales read, and reads with a user or role). Tahir ruled 22 Oct 2026 to leave it at that for now. A further step would be to send those together too, or to keep each role's state for 10 seconds (risk: another person's change shows up to 10 seconds late).

## 3.25 Home verdict, job states and Products To do (22 Oct 2026, piece 4; D-99, D-100)

- Verdict (only with see.margin and data loaded): white label rows, FY to date, each truck at the cost approved on its date (nmSum). State: red = Act, amber = Watch, green = On target, by the same red and amber rule as Margin. The trend is the last 6 months with costed trucks, GP % against the sales weighted target. homeVerdict() sets then restores the Margin filters, so Margin's own choices are not changed.
- Job row: red if its kind is red or it is stuck (more than 2 working days); amber if it has a start date; grey if not. Order: red and stuck first, then oldest first.
- Products To do, first match: not costed (red); below cost or floor (red); costed with no price or other red state (red, Set price or Fix price); your recipe step (red); below target (amber); recipe with someone else (amber, With name); else OK (green).
- Client colour: the clients a person can see, sorted by name, take the 12 colours in turn (never red, amber or green).

## 3.x Pages after D-111 to D-117 (23 Oct 2026)
- Margin opens on the whole company and the current month; a target of 0 or none means "no target" everywhere (client load maps it to none; Margin shows "None set"). A new target applies to every month shown.
- Products: 1 row per client; + New holds the 4 jobs. Setup holds 4 groups of tabs (Back office removed). Corrections of a white label product: edit names, out of use and put back (with a name clash check), remove a pack with no cost, price or open re-approval.
- A person takes back his own waiting price or target request. A same-day price replaces the earlier one (its end date is never before its start).
- A follower product with a cost not yet approved raises an Approvals job "Approve cost".

### 26 Oct 2026 (D-119, D-120)
- Cost on a truck's date: engine.versionOnDate and costOnDate pick the last approved version dated before the truck's date (a cost approved today applies from tomorrow); with none, the first version.
- A pack added to a product (not a follower) runs reapprovalFor for that pack: a costed pack with no approved cost becomes a "first cost" item on Approvals.
- jobs(): production gets "Write the first recipe" for every active product that is not a follower and has no recipe version; a follower's Approve cost job opens only for a first cost or a move above the re-approval %.

### 26 Oct 2026, round 4 (D-124 to D-132)
- Margin drill-down: for a client product, priceOn(packId, rcv) in c2m.html (the function the PO price report uses) picks the approved price in force on the day the truck's PO came in (sale.rcv; the gate pass date when O2S has none), the same rule as inForce in c2m-routes.js. VAN brand packs have no price per pack: the column is left out. nmParts(r) gives the cost parts: the sale's `parts` (version on the truck date) or, in the restated view, today's cost parts.
- First-cost sweep (sweepOnce in c2m-routes.js): run on GET /state for a user who may decide re-approvals or is the administrator; skipped when the change record holds a first_cost_sweep line; otherwise reapprovalFor('Packs with no approved cost, found once on <date>') over packs with no approved version and no followed product, then 1 change record line.
- Tables (enhanceTables in c2m.html, after each render): a column is sortable when it is the first, or 60% of its cells read as numbers or as dates; dates are read by dateKey (26 Oct 2026 or with a time) and never as numbers; a cell's data-v overrides its text for sorting. The sort is kept per screen and table. Wrapped tables of more than 15 rows get sticky headers; tables marked cards get a short phone view.
- need(list) in c2m.html checks required fields before a save: it outlines each empty field, writes the reason under it, focuses the first and stops the save.

## 3.26 Edit, Delete, Take out of use, the Default recipe and list search (owner: Tahir; D-137 to D-140, 30 Oct 2026; code c2m-routes block "Yawar's feedback", c2m-engine approvedVersion and defaultName, c2m.html block "Edit and Delete on every list")
- usesOf(kind, id) in c2m-routes lists what uses an entry, in plain lines; it runs again inside the delete transaction, so an entry that started being used a moment ago is not deleted (409, with the uses).
- Rights: material grade material.save; packing item and bill packing.manage; labour and FOH labour.manage; freight freight.edit; client and white label product client.add; VAN brand product lists.link; draft recipe recipe.start. The administrator holds every action.
- Delete a material grade removes its rates; the material goes too when it has no grade left. Delete a product removes its packs, its draft versions, its link rows and waiting targets. A labour or FOH rate is in use when a pack's cost today picks it; freight when a dealer or farmer product's freight today is that row (approved costs keep their numbers, so neither delete changes a past margin).
- Edit of a client product (POST /products/:id/full) checks every pack first (a pack with an approved cost or a price cannot be removed; a size cannot change; at least 1 pack stays; no name and size clash with another product of the client), then writes in 1 transaction; a product type, variant, who packs or bill change re-costs its packs through the re-approval item (not for a follower).
- engine.approvedVersion: the approved version whose name is the product's Default name; if none, the latest approved (products before migration 007 behave as before). recipes/advance: a version whose name is not the Default name, of a product that already has an approved version, goes draft to cost. On approval only the earlier approved version of the same name goes old; cost versions and followers are written only when the approved version is the Default. The first approved recipe of a product writes its name as the Default.
- Search (c2m.html findBox, lfApply): a table or list marked data-lft; rows hidden by class lfh; the count reads "N in the list" or "n of N"; LFQ keeps what was typed for the sitting.
- revBox draws the revision form only when rev.list is set; a Send back box (rev = {back}) draws its own reason box (D-137).
- sizeName (page) and notSize (server) stop a variant name with a number and kg, g, L or ml.
- After the independent review (30 Oct): delete locks its row before reading uses; a product delete retires rates listed for it alone; /products/:id/full refuses to drop a pack on an open re-approval; recipes/advance refuses the cost step of a short-path version whose recipe is now the Default, and its resend goes to review; recipe lines, readPacks, packing/assign and packing/bill refuse an out-of-use item that is not already there; Add a product refuses an out-of-use client.
- D-141 update notice (c2m.html CHANGELOG, checkWhatsNew, wnLines, gjVisible, wnGuideBox): after each load, if the newest CHANGELOG ver is not the one stored for this user in localStorage, the entries after the stored one that have a line for this person's actions are shown (none: stored quietly); not in a KAM preview (?as). Got it, the dark area, Escape or a Guide link store the newest ver. A Guide link marks its row (tr.gjhl).

## 3.27 Daily pull, PO time, freight date and fixes (owner: Tahir rules; D-145, 4 Nov 2026)
- Daily pull: c2m-routes.js pullOnce (shared by Pull now and the daily pull), autoPullDue (pure, tested), autoPull. Timers are unref'd, so they never keep the process alive; the mount option noAutoPull switches them off for tests.
- One read of the roles per request: c2mAuth keeps the map on req.c2m.roles; build, adminUsers, notSelf and the KAM preview reuse it (the state call read c2m_role 3 times, now once).
- Re-approval dismiss runs in 1 transaction with its re-batch: if the re-batch fails, the item stays open.
- The page: 1 busy guard (once) covers every save, the list send, the client price send and Create PDF. A save that went through but whose refresh failed says "Saved. The screen could not refresh". The first load shows a line after 20 s, and on failure the reason with Retry and Back to launcher.

## 3.28 VAN brand PO price check (owner: Tahir rules; D-146, 4 Nov 2026)
- c2m-pricecheck.js (pure, tested alone): listFor (channel, region, terms to list and column, or the reason it is not compared), rowsOnDate (a list as it stood on a date), rowFor (row by pack id, else by name and size), poPackPrice, check (the state of 1 line).
- c2m-routes.js build: under see.margin, only when the role also has see.price, out.listCheck = {first, tol, before, regionRead, lines[]}; lists on a date are worked once per list and date.
- c2m.html: listCheck() and vListCheck() (report "VAN brand PO against its price list", chips, Excel), listCheckMark() (the line on Approvals under For your information, only when a line is off its list). Margin, the PO price report and every save are unchanged.

## 3.29 Costs place and effect before saving (owner: Tahir rules; D-148, 5 Nov 2026)
- c2m-routes.js: dryable(fn) wraps the 5 cost saves. With ?dry=1 it runs fn inside tx() with a fake response, under dryStore (AsyncLocalStorage); q() sees dryStore and lists every INSERT INTO c2m_reapproval instead of running it (reapprovalFor and packing price alike); fn's end throws a marker so tx rolls back. The answer: {dry, reapprovePct, answer, items (first 200), count}. A refusal (400) comes back as itself. With no transaction pool, or already inside a transaction, ?dry=1 is refused (503) so it can never save by accident.
- c2m-access.js navFor: roles with see.margin get nav Approvals, Products, Client prices, Margin, Costs; More holds Setup, Reports, Guide. On the phone the bar keeps the first 4; Costs is under More.
- c2m.html: vCosts() (landing: costBoxes(); a part: the Setup screens through nsuB(), or boRules(null, kind) for Labour or FOH alone), effectFirst(path, body, slot) (first Save asks ?dry=1 and shows effectHtml; the same figures again save only while that effect is still on screen and at least 1 second after it appeared, so a redraw, Cancel or double click never saves unseen), savedBox() (set by act0 on Costs instead of a toast), histRow() (last 6 material costs). Old Setup costs links go to Costs.

## 3.30 Monday is cost day (owner: Tahir rules; D-149, 5 Nov 2026)
- c2m-routes.js: weekly(kind, fn) wraps the 4 saves inside dryable. It passes straight to fn in a dry run, when a pending change is being put in, or before migration 010 (pendReady: SHOW TABLES, cached 1 minute). DESCRIBE[kind] reads the item: target, label, today's and new figure, and whether it is a first cost (in at once) or dated for next Monday or later (freight: in, with its own date). A correction (body.correct) goes in when correctable() finds the saver's own c2m_audit save of that item in the last hour; the correction writes a cost_correct audit row holding the time the change first went in, so later corrections stay inside that same hour; freight corrections are dated today. A Monday save and the replacing of a waiting row run in 1 transaction. The import queue's rate correction goes through the same weekly cycle. On a Monday fn runs and a waiting row for the item is marked replaced. Otherwise runDry() checks the save and gives the effect, and the row is inserted or replaced (an urgent one also gives Tahir a notice).
- applyPending(row, by) runs the save as its saver with c2mApplying set; freight takes today's date unless its own is later. applyDue() runs every 15 minutes after the O2S pull and before the freight check, and also when the CFO or COO loads C2M, so changes due on Monday go in before the list is read. A change approved a moment before the Monday run is not counted as failed. Approve now is refused to the person who saved the change; Drop needs the right of that kind of cost. nextMonday() and isMonday() use the Pakistan date.
- Routes: POST /api/c2m/costs/pending/:id/drop (rate.save, packing.manage or freight.edit), /approve and /later (price.approve, urgent only).
- c2m.html: weekNote() (the line on each form: Monday, first cost, or "Takes effect Monday" with Urgent and its reason), saveWord() ("Save price for Monday 9 Nov"), wkBody(), wkStrip() above the boxes, vNext() (Costs › Next week's costs), wkNext() (the waiting figure under today's in the material, packing and freight lists), corrBox() (Correct with minutes left, effect first), the Approvals line "Urgent cost change" for price.approve, and box lines "N changes wait for Monday".

## 3.31 Labour and FOH, Low and High (owner: Tahir rules; D-150, 5 Nov 2026)
- c2m-engine.js: lfIndex, lfLatest, lfPickOf (default Low), lfRateOf, conversionOf (the old lib.conversionFor before 011). packCost uses conversionOf; a rate not filled or Rs 0 is a gap (I-20).
- c2m-routes.js: POST /api/c2m/lf/rate (labour.manage; dryable): kind, name (letters, digits, spaces; matched to an existing name with capitals ignored), rsPerKg; in force from today; first = no figure yet and the go-live window open (no re-approval; push 10e, C-14); lfBaseline() then writes each pack's cost as its approved cost once all rates are filled (marker c2m_audit lf_baseline); a later change runs reapprovalFor on packs whose product is on that rate. POST /api/c2m/lf/pick (labour.manage; dryable): white label and VAN brand products only; refuses a rate not filled or the rate already picked; first = no pick row yet for that product and kind, with the go-live window open (push 10e, C-14). lfOn() (both tables) guards the old add, replace, retire, edit and delete of rules (409); the uses check of an old rule says no pack uses it. The certificate is refused for a month not ended and for a month already certified. /api/c2m/checks takes kind lf_cert. The old rules/conversion add and replace answer 409 once c2m_lf_rate exists. packsWithoutRates uses conversionOf.
- c2m.html: vLF(kind) (certificate box, rates table with Fill or Change, History, Add a named rate, products with Low and High buttons and filters), lfCertBox, box lines for Labour and FOH, Approvals lines "Fill ..." (first) and "Certify labour and FOH for <month>", effectHtml says "First ...: no re-approval" when the save is first. Setup, Products and variants shows each product's Labour and FOH.

## 3.32 Bill packs and freight region (owner: Tahir rules; D-151, 5 Nov 2026)
- c2m-routes.js: DESCRIBE.packing_bill: first (in at once) when no listed pack is on another bill and the bill is new, unused or its items are unchanged (linesKey); else it waits. DESCRIBE.packing_assign: first when the pack has no bill (or the same one). save_packing_bill: packIds checked (found, not bulk or client packed), the new ones put on the bill in the same transaction, 1 re-approval item for the bill's packs, leaving out a pack's first bill when it already has an approved cost. save_packing_assign: the same rule for 1 pack. weekly() for packing_bill and packing_assign refuses a hold when a pack already waits to move in another waiting change, stores packFrom, and gives packs with no bill the bill at once (answer gaveNow). A new bill whose name waits for Monday is refused. Freight: the region must match a client's or a freight row's region (lib.sameRegion); the kept spelling is a freight row's, else a client's with a capital.
- c2m.html: frRegions() (the region list), billPacks(), billPackList() (Packs on this bill, Find a pack, now on ..., no bill yet), billFirst() (moved packs or changed items in use: "for Monday"), blRender() (re-draws the bill editor keeping the name, Urgent and its reason). The product page Assign says a move waits for Monday.

## 3.33 Clients place and price cycle (owner: Tahir rules; D-152, 5 Nov 2026)
- c2m-routes.js: mondayFrom(d) (the first Monday on or after d), urgentWhy(entity, id), cycleFrom(validFrom, urgent, why, what) (refuses a date that is not a Monday unless urgent; urgent needs a reason). Used by prices/propose, prices/:id/approve, lists/revise and lists/revisions/:id/approve.
- c2m-access.js navFor: see.margin gets nav approvals, clients, margin, costs; more products, setup, reports, guide.
- c2m.html: cl {kind, brand}; vClients() (White Label or VAN Brands through vPrices2, under clSwitch(), the switch with what waits on each side; no landing page), vVanProducts(), vBrand(p); render() sends scr prices to clients (White Label, or VAN Brands for the list tabs), so every old link lands there. cycFields/cycCheck/cycBody/cycGate draw and check From, Urgent and Why urgent on the 4 send forms (client prices bar, price panel, VAN grid bar, list revision form). Approvals lists urgent prices and revisions first, with the reason.
- Redesign after Tahir's comment (5 Nov 2026, "very poor"): Clients, White Label is drawn by wlClient() (client list, 5 figures, a pack table in the page's own font, the send bar only once something is typed; the same inputs and sends as Client prices), and vBrand() puts cost and price for all packs in 1 table. Styles are under .wl2; tone classes t-bad, t-good, t-info, t-warn, t-mute.

## 3.34 VAN price lists (owner: Tahir rules; D-153, 5 Nov 2026)
- c2m-routes.js: LIST_SET, LIST_ROWS and isListSet(k): the 10 list settings, always needing approval; settings POST adds missing ones as not set rows and checks a target is above 0 and below 100; approval inserts a missing row.
- c2m.html: LCARD (the 5 lists: list, column, setting key, name, basis), LSET(k) (null when empty or missing, never 0), lcRows() (per pack: cost before freight × size, freight Rs per kg × size, price ex FED, GP after freight, price for target rounded up with FED back on farmer lists, state), vVanLists() (cards), vVanList() (1 list, change target or freight with its effect, New price inputs that feed the existing list revision send). vanTabs(): Products and Price lists.

## 3.35 Month end (owner: Tahir rules; D-154, 6 Nov 2026)
- c2m-routes.js: prodReady(), absorbedFor(D, month, prodRows, poLines, match) (each production entry: PO and brand → PO line → pack → client product → engine.conversionOf on that day; no brand: the base product's client products, the same rate if all agree, else Low via engine.lfRateOf), monthChanges(month), lockOf, refuseLocked (actuals and checks), monthEndState (this month and 6 before); routes coo-check (rate_check needed, every change seen, COO only), lock (month ended, actuals, tie and COO check needed; snapshot from monthFigures and absorbedFor), reopen (COO, why).
- c2m-o2s.js: the production copy.
- c2m.html: vMonthEnd() (the 5 steps; monthChecks(m, forms, 'tie' or 'rate') draws the tie and the rate check), nmCost adds a VAN brand sale's list freight, nmMonthEnd() (list freight note and sales with no list, the company line, the locked month and its change since the lock, compared without list freight), goME jobs.
- c2m-engine.js conversionOf: a day before the first Low and High rate takes the old rates (lib.conversionFor with D.rules), so a month before migration 011 is charged and costed as its trucks were (review 4, blocker). A rate that exists but is not filled stays not filled.

## 3.36 Stock kg to its products (owner: Tahir rule R43; D-155, 6 Nov 2026)
- absorbedFor finds a stock entry's products by its O2S base: c2m-o2s.o2sBaseBrands(q) gives base → brands from O2S's product master, masters.products only, as O2S reads it (base, else the brand; catBase; alsoBases), names compared in lower case with double spaces as 1. A C2M product is on that base when a name in its o2s_brand list is 1 of those brands, or, for a VAN brand product, its own brand (as engine.matcher).
- A base with no C2M product is "base not known" (unknownKg) and not charged, as before. If O2S's data row cannot be read, or has no product list, the last map read is used and the fault is logged; with none, Month end says the product list could not be read (noMap), stock is not charged in that view, and the lock is refused.

## 3.37 Days before the first rate (owner: Tahir rule R47; D-156, 6 Nov 2026)
- absorbedFor takes the first day of any labour or FOH rate above 0 among the old rules, active or not, so the day stays fixed. A production entry made in that same month before that day is charged as if made on that day; earlyKg and firstRateDay say how much and from when, and Month end names it. Entries in earlier months are not moved (they stay not charged).
- Stock of a base whose products differ, with no Low and High rate in force: the product with the most of its 2 rates filled, then the lowest labour plus FOH (fix 4c).

## 3.38 Reports tools and the 3 new reports (owner: Tahir rules R28, R30, R48 to R51; D-157, 6 Nov 2026)
- Tool bar (rtView, rtS, rtIn): each report keeps its From, Till, quick choice, ticked rows and hidden columns while C2M is open; a tick stays only on a row still shown, so changing dates or filters drops ticks of rows that leave the table. Columns: at least 1 stays; each report's choice is kept in localStorage, wrapped so a blocked browser store never breaks the page. A column marked "off" starts hidden until picked.
- Download (rtOut): ticked rows that are shown, else every row shown; the columns shown; a report's total row only when nothing is ticked. Excel header row bold (xlsxBlob's sheet.bold, row 5); CSV with a byte order mark and quotes where a cell needs them; a text cell starting with = + - @, a tab or a return gets ' in front (numbers stay numbers) so a spreadsheet does not read it as a formula.
- PDF (rtPrint): a print-only element #rtprint with the name, dates, filters, row count, the table as shown and the footer "C2M · Vital Agri Nutrients · printed by <first name>, <date time> · prices without FED". @media print hides the rest of the app while body has class rtp; the element leaves on afterprint.
- PO price against approved price: dates on the PO's received date (the state keeps PO lines from 1 July). VAN brand PO against its price list: dates on the PO date; the mark on Approvals keeps counting every line since the first list. GP bridge: its month chips are its dates; Excel keeps the By pack sheet. VAN brand list margin: Excel keeps the Links sheet.
- VAN brand list margin: GP after each list's freight and judged on that list's own target with lcJudge, the same function as Clients › VAN Brands › Price lists (lcRows). Freight not set: "freight not set", not judged, unless GP before freight is already more than 0.05 points under the target: then "below target before freight", amber (state bfr, D-229); target not set: GP shown, not judged. Row state: below cost after freight, else below target, else at or above; it says how many lists were not judged. Portfolio GP after each sale's list freight.
- Cost history: in the dates, every approval; "Last per pack" = each pack's newest cost in the dates, its change from the earliest such cost's previous cost (the cost before the dates).
- Price history: client prices filtered on their From (In force today ignores the dates); GP at its start uses the pack's approved cost in force on the price's first day: the newest cost approved before that day, else the pack's first cost (as Margin). VAN lists: 1 row per price per list row, from the first data load; a list never revised starts on its rows' issued date, a list revised since starts on the first list date (11 Oct 2026, as the price check), because each applied revision moves issued. A row added by a revision starts on that revision's date; a row taken off ends on the day it left; duplicates dropped at the carry are not shown; a price replaced on its own first day is not shown.
- Margin by client and brand: the sales rows in the dates and kind, costed as Margin's approved view (nm.hist set to approved while summing, then put back), so sales, cost, GP and GP % equal Margin for the same dates. Target (R55): saleTgt per truck, also used by nmSum on the Margin page: white label tgtOf(product target); VAN brand LSET('lt_' + the sale's list key), null when the sale has no list or the list has no target: not judged (target and against target on judged sales only; a group with none judged reads "not judged: no target set"). Labour and FOH under or over charged is not spread.
- List freight in Margin's drill (nmParts): a VAN brand sale's list freight is a 5th part, so the parts add to nmCost.
- Review 5a fixes (6 Nov 2026): a list price below cost before freight is "below cost" (red) even when the list's freight is not set, on the VAN brand list margin report and on Price lists alike (lcJudge); the VAN list history keeps a price until the next one, as the price check does (a revision's Till is not used to end it); GP at its start says when it is worked on a first cost approved after the price began.

## 3.39 Your own report (owner: Tahir rules R52 to R54; D-158, 6 Nov 2026)
- OWSET holds the 7 data sets: label, the date the period reads (Sales: gate pass; Open POs: PO received; Pack cost, Client prices, VAN list prices: From; Rates: in force from; Kg made: made on), columns, default columns, filters, group by choices and, for Sales, Open POs and Kg made, the sum of a group (agg). Adding a set later is 1 block.
- OW is the report being made (set, quick period or From and Till, columns in order, filters, show, group by, the saved report's id and name). owOpen(spec) builds it from a recipe: an unknown set opens Sales; unknown columns, filters and groupings are dropped; no columns left: the set's defaults. A change of data set keeps the period and starts the set's own columns and filters.
- owBase gives the rows of the set in its dates; owData applies the filters (exact match), then Each row (newest first by the set's date; a total row for sets that add up) or Totals by group (1 row per group, the group's name and its count, then only the picked columns that add up; months in date order, other groups by sales, else kg, else count). The filter lists show the values in the dates.
- Sales: Margin's rows with nm.hist set to approved while built and summed (as Margin by client and brand), so sales, cost, GP and GP % equal Margin for the same dates. A truck with no approved cost on its date is left out and counted under the table. Cost per kg = nmCost (VAN brand after its list's freight); parts per kg from the approved cost on the truck's date, list freight its own column.
- Open POs: each open line at today's cost; a VAN brand line after its list's freight (lfr, push 5a); a line with no cost today is left out and counted. Target per line as saleTgt.
- Kg made: the route's rows carry the rate names, Rs per kg and Rs charged per entry as absorbedFor charged them (C.rows); the page adds labour and FOH. "Charged as": for a PO at its product's rate; stock at its base product's rate; stock at Low; base not known (not charged); no rate that day (not charged). The note under the table gives Month end's own sums per month for the same kg.
- Rates (route): per item, oldest first; was = the same item's rate before; change % = (now − was) ÷ was, 2 decimals; a Low or High rate not filled (NULL) is skipped and does not break the chain; rows newest first.
- Saved reports (routes): owner = the signed-in person (req.c2m.user), never sent by the page. Save: name trimmed, inner spaces closed, 1 to 120 letters; spec under 20 KB, must read as an object with a known set and at least 1 column (text) or it is refused; the same name for the same person is refused (409) unless overwrite is exactly true, which replaces the recipe and keeps the id; 2 saves at once: the unique key turns the second into the same 409. Rename: refused if the person already has that name. Rename and delete find the row by id and owner, so another person's report is "not yours, or no longer there" (404). Before migration 013 (SHOW TABLES, rechecked each time until found, then kept) every saved report route answers 409 "needs migration 013" (the list: 200, ready false) and the page shows Save off with the reason; never a 500.
- Adjust: rtView shows Adjust when OWADJ has the report (it maps the report's dates, filters and shown columns into a recipe and opens it), off with the reason when OWNOADJ has it. The tool bar's own hidden columns for Your own report are cleared on every change of set, columns or show, so a column picked in the builder is never hidden by the bar.

## 3.40 Words, messages, farmer list lines (owner: Tahir rules R26, R56, R59; D-159, 7 Nov 2026)
- lib.buyerLine(grp, ch, name, lkey): white label: wl and the client's name; Distributor, Dealer: dist or dealer and the name; COBO, VGreen: 1 line each; channel Farmer: cat farm and FARMER_LINE[lkey] (Farmer list, Punjab when lkey is not a farmer list); any other channel: cat oth, Other sales. CATS: farm is "Farmer lists", oth is "Other sales".
- PC.listFor: a Farmer PO with no region returns { list: farmer, col: pb, dflt: true } (R59), where it returned "The farmer's region is not known" before; check() passes dflt on. A Dealer PO with no region still returns none (not checked).
- listFr in the state route adds lkeyDefault: true when the pick was the default. Margin (nmDefaultNote) counts sales in the view with lkeyDefault; saleTgt reads lt_farmer_pb for them, so they are judged on the Punjab list's target.
- Server messages: "not found" is "This X is no longer in C2M. Press Refresh; if it is still missing, it was deleted." (status 400 or 404 as before); "Nothing changed." is "Nothing to save: nothing was changed. Change a field first, then save."; the 500 answer is "Something went wrong and nothing was saved. Press Refresh and try again; if it happens again, tell IT the time." A missing migration says "… is not switched on yet: IT has 1 step to run." Audit and notice texts no longer carry decision numbers.
- Money: rs2 on the page and lib.fmtRs2 on the server write Rs with thousands commas and 2 decimals; templates that printed a raw number after Rs use n2 or n0. Number inputs, Excel and CSV values are not changed.

## 3.41 Guide jobs and Find anything (owner: Tahir rules R24, R25, R57; D-160, 7 Nov 2026)
Built 7 Nov 2026, not pushed.
- gRole(): see.margin gives coo (the administrator, or role coo) or cfo; production, qc, plant and viewer by role; a role made on the launcher by its actions (granted lists only: viewer; recipe.step.draft: production; recipe.step.review: qc; recipe.step.endorse: plant); none: the 2 general lines.
- A Guide row is shown when its who holds the person's Guide role, the person has its need (the action right the job needs, from c2m-access.js; a list means any 1 of them; a row that only reads has none), and canGo(its Start) is true (gjMine; independent review 6b, M3). who "B" is the CFO and the COO.
- canGo by kind: scr navHas(place); appr Approvals or Today; cost, pack Costs (pack also see.cost); mat Inputs, or Costs with rate.save; prod Products; rec Products or Recipes; brand, client, vprod, vlist, vtab Clients; cust Margin; rep Reports and a built report (ready, with its need); setup, sclient Setup; newjob variant: variant.add and Products, client and newclient: client.add and Products, target: targets.propose and Clients; newrec recipe.start and Recipes or Products; klist Price lists; guide Guide; find always.
- Find: a white label client with a product opens Clients, White Label on it; a distributor or dealer client opens its VAN price list; any other client (no product yet) opens Setup, Clients filtered to it. Its Margin is the next result when it has sales. A VAN brand product opens Clients, VAN Brands, Products filtered to it. A packing item opens Packing cost filtered to it (its Find box). Reports with ready unset are never offered. Results starting with the typed words come first, then the order above; at most 40; the same place and name once.
- A list filter set by Start or Find (LFSET) is cleared when the person picks a place from the top bar, or by the next Start or Find; one the person types stays, as before (D-138). Approvals shows its Find box while such a filter is set, also with 2 jobs or fewer.
- Independent review 6b (7 Nov 2026): (M1) Start or Find sets the Approvals or Today filter only when at least 1 line of the list (the next move is above the list, not in it) has all its words (apprHas); and on every redraw a Start or Find filter that matches no row of its list is dropped (lfApply), so nothing is hidden by a filter that matches nothing. While such a filter is on, lfOnly writes 1 line under the list's heading or Find box: "Showing only items with "…": N other items hidden." (or "nothing else is hidden.") and a Show all button (data-lfall) that clears it. A filter the person types gets no line. (m2) Margin's search (nm.q) and the materials search (matQ) set by Find are cleared by the top bar too (lfClear; LFSET holds '#nm' and '#mat' for them); typing in them makes them the person's, kept as before. (M2) Find reads the white label client names (clients with a white label product) and the clients with sales from 1 index (finderIx), built once per state and rebuilt when the state, its products or its sales change; before it compared every client with every client's sales on each key (9.6 s a key at 150 clients and 40,000 sales lines; now under 10 ms). (m1) Today's line on VAN brand PO lines off their price list shows its Open the report button only when canGo('rep:listcheck'); a role without Reports reads the line with no button.

## 3.42 Phone tap targets, Back and tabs (owner: Tahir rules R21, R58; D-161, 7 Nov 2026)
Built 7 Nov 2026, not pushed.
- Tap targets: 1 CSS block under @media (max-width:760px): in main and aside.panel, button, select, summary, a[href], textarea and every input but tick boxes get min-height 40 px; buttons min-width 40 px; a label holding a tick box or radio is a 40 px flex line (the box 20 px); .wledit (the target pencil) 40 x 40; .wlb rows 44 px. Measured with Playwright at 390 x 844 (a tick counts by its label's box).
- Back: render() is renderPage() then navSync(). navSnap() takes what the person moved to (scr, sub, cpart, rep, openProd, ptab, openRec, nsu and its part, inp, cl, ncp.tab, ncp.cl, lst.open, nm.drill, phTab, listSel, boDoc, pan, finder, moreOpen). navBase() is the place key by place (only what was moved to, never a filter); navOv() adds the overlay (a panel by kind and id, Find, More). navSync after each drawing: same key, nothing; a different key, history.pushState with {c2m: step, t: page load token} and the #address; an overlay closed by its own button whose key equals the step under it, history.back() (no new step); a move from an overlay to another place replaces the overlay's step. popstate: a step of this page load is put back as it was (navRestore, then render, then the scroll it had); a step from before a reload is opened from its address (navFromHash). history.scrollRestoration is manual; the scroll of each step is kept on every click and change.
- Typed text: an input listener (capture) records the id (or data attributes) of a text, number, tel, email or url box or a textarea the person types in, except Find boxes and filters (type search, data-lf, fq, mq, crq, blpk-q, audq, chq, rq, pq, nmq, inside .find or .finder). navDirty() is true when such a box is on screen in the page or panel and not empty. Back then returns to the step (history.go) and shows #navask (role alertdialog, fixed at the foot): Stay closes it; Leave clears the record and goes back. A real save clears the record on success (act0, the batch sends per field, saved reports, product description, price list PDF); a try, a dry run or a preview call does not (independent review 6c, m1).
- Address: navHash() writes brand:id, client:name, vtab:tab, vlist:list, cost:part, rep:report, prod:id, setup:group.part, appr: or scr:place. navFromHash() opens it through finderGo only when its kind is in NAVOK and canGo() is true; else Approvals (appr:) or the person's first place. Find (find:), new jobs and the Guide are never opened from an address.
- Tabs: nTabs() and every place switch write <div class="subnav" role="tablist" aria-label> with <button role="tab" aria-selected>. The old otabs, clientchips, tabs3 and clsw seg looks are gone; nav.subnav is a div now. Arrow Left and Right, Home and End move along a tab row and open the tab. Chips (.chips, nChips) keep aria-pressed and are filters only. The Labour and FOH Low or High picker on a product row (.seg) is a value to save, not a tab or a filter, and is unchanged.
- vSetup2 keeps the Setup part shown in nsuPart, so tapping the part already open adds no step.
- Independent review 6c (7 Nov 2026): (B1) while popstate is handled (navPop above 0), navSync never pushes: a step whose item was deleted meanwhile (a product, brand or client) is fixed in place with replaceState, and a step that is now the same place as the one just left is passed over in the same direction (history.go), so Back always reaches the first view and history does not grow. (M1) Back and Forward put a step back through navLand: navRestore, then navOk (navHas of its place and canGo of its address with the current ST.me); a place the person cannot open goes where navFromHash sends it. Each step carries pv (the previewed KAM, or none), and pv is part of its place key; Back or Forward from a KAM preview to a step outside it ends the preview (PV and PVBACK cleared, the person's own state loaded, then the step put back with their own rights; navPvEnd and navAfter in load). Forward into a step from the preview does not start it again: the step is shown and fixed with the person's own rights. (m1) api() no longer clears the typed record; a real save does, on success: act0; the White Label price and target sends and the VAN price list revisions per field sent (ncp-pack, nct-pack, nmx-pack-field), all of it only when nothing failed; the product description, a saved report, rename or delete of a saved report, and a price list PDF. A try (rates/try), a dry run (?dry=1) or a preview (lists/master/preview, names preview) keeps it. (m2) history.state is {c2m: step number, t: page load, o: 1 for a panel, Find or More}; after a reload the entry keeps its step number, so the entries before and after it line up; a step from before the reload (or an address typed in the bar, a new step after this one) is opened from its address and fixed with this page load's token; a panel, Find or More from before the reload rebuilds as its place and is passed over. (m3) vtab: only vprod, vlists, van or lists (VTABS); anything else opens Price lists. (m4) navFromHash: brand:id opens a brand page only for a white label product; a VAN brand product goes to vprod:its brand (VAN Brands, Products, filtered to it); no such product falls back to Approvals. (m5) CHANGELOG 2026-11-07c split by who it is for: Back and tabs for everyone in C2M and KAMs; the Approvals, Clients, re-approve and target pencil lines, Back on Clients and Reports, and the list of tab rows only for see.margin.

## 3.43 Nutrients from a list, material cards, declared grade check (owner: Tahir R60, R61, R62, R66; D-162, 9 Nov 2026)
Built 9 Nov 2026, not pushed.
- Mode: m014 is true when the 4 tables of migration 014 can be read (engine loadAll, soft reads). False: the class fields apply exactly as before (nutrients_json), and the page shows the old materials table.
- Per grade after 014 (engine.nutrientMode): nutrients = {shown as: %} from c2m_grade_nutrient; checked = a c2m_grade_check row; suggest = the class's nutrient_fields, each read as a nutrient (lib.fieldLabel drops a trailing %, and the list's spelling wins in any letters' case); fields = the grade's own nutrients, plus, until checked, the suggested ones not typed (so they show missing); notEntered = carries nutrients and not checked. A grade of a class that adds no nutrients has no fields and adds 0.
- Analysis (engine.nutrients): as before (sum of qty x % per nutrient, missing makes that nutrient incomplete); a line notEntered also makes the recipe not complete (notEntered list), while its typed values still add up. A checked grade's unlisted nutrients count as 0.
- Saving a card (POST grades/:id/nutrients with rows): the material's class must carry nutrients; at least 1 and at most 30 rows; each a nutrient in the list (a hidden one only if already on the grade), not twice, % digits from 0 to 100 (blank stops with "type it, or press Remove"), certificate up to 120 letters, date up to today. Replaces the grade's rows and marks it checked, logged (old rows to new rows).
- Nutrient list: "shown as" 1 to 24 letters or digits starting with a letter, a trailing % dropped, unique in any letters' case; name and basis up to 60; measure w/w or w/v. A nutrient is hidden, never deleted. Renaming its "shown as" rewrites it in every class that suggests it.
- Declared grade check (lib.gradeCheck, copied in the page as gradeCheckP): for each nutrient on the label, got = the Default recipe's worked-out % (0 when no material carries it and the analysis is complete; unknown when not complete); meets when got >= label - tolerance; below by label - got (2 decimals). The product's check: below if any is below, else unknown if any unknown, else meets; no label: none. A follower product is checked on the recipe it follows. Shown on the Declared grades tab only; it stops nothing (7b will show it on the recipe).
- Material with no rate: no c2m_material_rate row, so rate is null; every existing rule for a missing rate applies (pack not costed; a recipe cannot pass the cost step). The CFO's Approvals shows "N materials wait for your rate" (ST.rates with rate null), opening Costs, Material cost on the filter Waiting for a rate.
- Measure w/v: recorded and shown beside the nutrient; the analysis does not convert it (Not confirmed: whether a liquid's w/v % should be converted by density before adding up; question for Tahir and the QC Head).
- Independent review 7a (9 Nov 2026): 1 Blocking, 4 Major and 6 Minor, all fixed. B1: deleting a grade again clears its out-of-use mark (the new delete had been placed before it on 1 line with a comment). M1: the one-time copy carries only the values of the grade's present class fields, as the old screen counted them; a value left from an earlier class, or not a % from 0 to 100, or JSON that is not an object, is not made live and is listed in the copy's change-record row (notCopied). M2: each copied field becomes a valid "shown as" (lib.safeLabel: only allowed signs, starting with a letter, at most 24; 2 fields cut to the same name are numbered); the copy is done when the change record holds its copy row, not when the list has rows; a nutrient already in the list is reused; adding a nutrient runs the copy first; if the copy fails it is retried on each read and the QC Head, CFO and COO see a red line naming the error. M3: while a recipe's analysis is not complete, a nutrient below its label shows "analysis not complete", not below (a figure already at the label stays meets, as no material takes a nutrient away). M4: the rate and source columns on Materials show only to whoever saves rates or sees margin; the Production Manager reads materials and nutrients only. Minor: before migration 014 the CFO's old add form, the old Guide rows and no new "what changed" entry (it waits, and is not marked seen); hidden nutrients are not suggested on a card; hide or show changes nothing else; every box of the new forms keeps what was typed when the page draws again; a deleted grade's nutrient rows go into its delete record; the migration ends with a check query for roles that did not get their new actions; old documentation lines corrected (docs 05, 06, 11).

## 3.44 The recipe path after push 7b (owner: Tahir R63, R64, R65, R67, R68, R69; D-163, 9 Nov 2026)
Built 9 Nov 2026, not pushed.
- Next step (advance): the Default recipe draft, review, endorse, cost, approved (lib.RECIPE_FLOW); another recipe of a product (a name other than the Default, with an approved version already) draft, review, cost, approved (lib.RECIPE_FLOW_OTHER). Before 7b another recipe went from draft straight to cost (D-140). A short-path version that reached the cost step with no QC check (sent on before 7b) cannot be approved: the CFO sends it back, and its resend goes to the QC Head (review 7b, M1).
- Resend (R63, lib.resendTo): sent back by the QC Head: to the QC Head. Sent back by the Plant Manager or the CFO: straight back to them when the lines are exactly as when sent back; otherwise, or when that is not known, to the QC Head. On the short path a resend never goes to the Plant Manager. The page shows where it goes on the button.
- Comment (R68): passing at review or endorse needs a comment when red (recipeFlags: analysis not complete; after 014 each declared nutrient below the label, by lib.gradeCheck). A blank or spaces-only comment is not a comment. Up to 400 letters. Approve cost needs none.
- Close (R69): at review, endorse or cost by the person holding that step; a draft sent back, by the person who sent it back (or the administrator) holding that step's right. A reason of at least 5 letters. State closed; engine.latestVersion skips closed versions. The Production Manager deletes his own draft as before; he cannot close.
- Notices (R65): Review recipe or Endorse recipe or Approve cost: "<product> for <client>, version N (recipe name). Sent / Resent / Reviewed / Endorsed by <name> (<role>). Comment: …"; Approved; Sent back (reason, advice); Closed (reason). Up to 400 letters each.
- Editor (R67, page only): each material in the picker with its grade and what it carries; Find by name, grade or nutrient; % of mix = kg per kg of the line / total kg per kg x 100; the live analysis follows the engine's rule (kg per kg x % in the material, per 1 kg of product) and is checked against the declared grade by the page copy of lib.gradeCheck; below the label is a warning, never a block. Lines are still saved as kg per kg; cost, Margin and Month end are unchanged.
- Words fixed (audit 9 Nov): the writer's step "The Production Manager writes", his job "Write recipe" or "Revise recipe"; the QC Head's job "Check recipe"; sent back by a first name, not a login; no double full stops; the Production Manager's materials place is Inputs.
- Independent review 7b (9 Nov 2026): 0 Blocking, 2 Major, 8 Minor; all fixed except minor 5 (notices follow the built-in role keys, not the ticks; left for Tahir, docs 12). M1: no short-path version reaches approval without a QC check (cost step refuses; a resend to cost without one goes to the QC Head). M2: How C2M works, Who does what and doc 07 now say the QC Head checks every recipe. Minor: the lines are compared again inside the step's transaction (another tab's save is caught); a draft sent back before 7b says C2M does not know whether the lines changed, on the page and in the notice; lines compared to 8 decimals; deleting a closed version says write a new version; the notice says Check recipe; a comment is kept per version; Resend is off while edited lines are not saved; the add-line pick and kg are kept over a redraw; "0,2" is read as 0.2; closed versions do not count as using a material; duplicate grade lines are added up in What changed; a material not in the list makes the live analysis not complete.

## 3.45 Liquids: % w/w and % w/v, push 7c (owner: Tahir R70 to R73; D-164, 10 Nov 2026)
Built 10 Nov 2026, not pushed. Rules and examples checked by an independent unit audit before the build (10 Nov 2026), and again on the built code.
- % w/w = kg of nutrient per 100 kg; % w/v = kg per 100 L (g per 100 mL); density in kg per L at 20 °C.
- Each line, before adding (lib.perUnitPct): a material dosed in kg, a w/w value as typed, a w/v value divided by its density; dosed in L, w/v as typed, w/w times its density. A needed density that is missing holds that value back: the nutrient's figure is not shown, its noDensity names the material, and the analysis is not complete (R71). C2M never takes 1.0.
- The sum, kg per 1 kg or 1 L of product x 100: % w/w for a product sold per kg, % w/v for one sold per L (engine.nutrients, opt.perL).
- Label check (lib.gradeCheck, page copy gradeCheckP): each label nutrient in its own basis (none stated: the analysis basis). On the other basis the recipe figure is converted with the product density (lib.toBasis: w/w to w/v x density, w/v to w/w / density); missing, that line is unknown with the reason "the product density is missing (the label is w/w)". While the analysis is not complete, a low figure is unknown, not below (as since 7a).
- Red at a check (recipeFlags) adds "the product density is missing, so the label cannot be checked" when the analysis is complete but a label line waits for the product density.
- Shown (R72): the analysis in its basis with the other in brackets when the product density is known ("7.48% w/v (5.99% w/w)"); the label check in the label's basis. R73: for a product sold per L, the Default recipe's lines added up (kg per L) show beside the product density as a hint only, never used in its place; the editor shows the same total with the density, without the 0.98 to 1.20 warning that applies per kg.
- Limits: a w/w value 0 to 100; a w/v value 0 to 300 (a dense liquid can carry more than 100 g per 100 mL); a density 0.5 to 3.0 kg per L with its source; a date up to today. Full precision is kept; only the shown figure is rounded. P and P2O5, K and K2O stay separate nutrients. Values are as received, not on a dry basis. A figure in v/v, or in ppm with no unit, is not accepted (the card says to ask the supplier for w/w or w/v).
- The nutrient list's own "measured as" (7a) is no longer shown or asked after 015; the column stays in the table, unused.
- A material shows "density needed" on Materials and Today, and "its density is missing" in a recipe's Material data missing box (with Open material), while a value on its card needs a density that is not entered. Saving the card also saves a density typed in its box and not yet saved.
- A product that follows another's recipe uses that product's density (its own cannot be entered; C2M names the product to enter it on). Deleting a product deletes its density and its declared grade; deleting a material grade deletes its density.
- Recipe screens say "kg per L" for a product sold per L (the line was always kg per 1 L of such a product; only the words were "kg per kg"). Before 015 every value counts as typed, also for a material bought in L.
- Independent unit audit of the built code (10 Nov 2026): 0 Blocking, 2 Major, 5 Minor. Independent code review (10 Nov 2026): 0 Blocking, 2 Major, 7 Minor (after the audit fixes). All fixed except: the live editor does not name a material whose % is blank (as before 7c; the analysis below it does).

## 3.46 Push 7d: fixes from the walk of each screen (owner: Tahir; D-165, 10 Nov 2026)
Built 10 Nov 2026, not pushed. No migration. Tahir had Majid, Himayat, Fahim and Yawar sign in one by one; Claude read every screen (read only).
- A person without see.cost (the QC Head) gets every recipe note, step note, send back reason and advice, and notice with its rupee figures taken out (lib.noRs): a bracket holding only a figure goes; any other figure (Rs 112, Rs. 112, Rs.480, PKR 500, Rs 9.69M, -Rs 276,854) reads "Rs …". The CFO, COO, Production Manager and Plant Manager (see.cost) keep them. Not caught: a figure written before Rs ("112 Rs per kg") or with no Rs.
- "Not costed: N packs" shows on Today only to a person who can fix it (rate.save, packing.manage, labour.manage or recipe.step.cost); the Production Manager and Plant Manager no longer get it (its button opened nothing for the Plant Manager).
- "Fill Labour rate High, Low, FOH rate High, Low" is marked Act now and is the CFO's next move, ahead of approvals: until each is filled, the packs on it have no cost.
- A re-approval line says "Cost moved." and its own cause (the cause holds the % in force when it was made), not today's re-approval %.
- Dates written as 2026-10-14 inside notes show as 14 Oct 2026 on every Today line, the recipe note and History.
- Wording: "With others: N." ; "Names to settle": capital The, and "No O2S sale waits on it yet" when its sales are Rs 0 (replaced 25 Nov 2026, D-193: a name with nothing waiting is no longer a job; see 3.71); the no declared grade sentence; the recipes list says "Materials, Rs per kg or L" and "no lines yet" for a draft with none; a material card lists each product once; a recipe's Material data missing says the QC Head enters class and nutrients (and the CFO the rate) to a person who cannot fix it.
- Guide: "Read materials and nutrients" for the Plant Manager when his role holds Inputs (see.materials; Fahim's launcher role does, the built-in one does not).
- Dates in words also on Recipe steps, every version, a closed version's reason and notices. A material card says "Used in N products". Missing material data names the QC Head for class, nutrients and density and the CFO for a rate.
- Independent review 7d (10 Nov 2026): 0 Blocking, 3 Major (send back reason and notices still carried Rs to the QC Head; Rs. and PKR were not caught), 8 Minor; all fixed.

## 3.47 The role page, read and signed once (owner: Tahir; D-166, 10 Nov 2026)
Built 10 Nov 2026, not pushed. Tahir ruled on the picture "C2M Role Sign-off": the page fills the screen until signed; a new version is signed again; everyone except the COO signs; English.
- Which page: the built-in role keys production, qc, plant, cfo, viewer take their own page; a role made on the launcher with Price lists and none of Products, Recipes, Costs or Margin takes the viewer page; any other takes the launcher-role page, built from the person's own places and Guide rows. The COO (administrator) and a preview of a manager's screen never see it.
- A person's places on their page are the places their live role opens (Fahim's launcher role shows Inputs).
- Shown when the state carries signed and it lacks "page:version". Sign is off until the tick. Escape does not close the page to sign; it closes the page opened to read. Ctrl K does not open behind it.
- Reading time is worked out at 200 words a minute, with the fixed parts counted.
- Each sign keeps the role it was signed in: a person moved to another role signs that role's page; the COO's list counts a sign only for the person's own page, current version and current role, and leaves out switched off logins. The server refuses a page that is not the caller's role's page.
- Lines about w/w, w/v and density show on the Production Manager's and QC Head's pages once database update 015 has run.
- Independent review 7e (10 Nov 2026): 1 Blocking (Sign was sent without the sign-in token, so nobody could sign), 3 Major (signs not tied to the role; the CFO page said he does not enter nutrients, though his role can; jobs missing from the Production Manager's and CFO's pages), 9 Minor and 7 wording points; all fixed. Open for Tahir: whether the CFO keeps the right to enter nutrients (the page now says "Nutrients are the QC Head's to enter").

## 3.48 Push 7f: notices read, notices for launcher roles, the CFO and nutrients (owner: Tahir; D-167, 10 Nov 2026)
Built 10 Nov 2026, not pushed. Migration 016 (Ahmer runs it; it only takes 1 action off the CFO role).
- A notice is written for the role key of the next step (production, qc, plant, cfo), as before. It now reaches every role holding that step's right: recipe.edit or recipe.step.draft (production), recipe.step.review (qc), recipe.step.endorse (plant), recipe.step.cost (cfo), so a role made on the launcher gets them too. The COO keeps his own notices only.
- Each person marks the notices they have read (Mark as read, on For your information): C2M keeps the newest id read per person (change record, entity notices_read). Read notices fold into "Read notices, last 30 days".
- The CFO no longer holds nutrient.edit: only the QC Head and the COO enter a material's nutrients, its w/w or w/v and its density (built-in role in c2m-access.js; the live role by migration 016).
- lib.noRs also catches a figure written before Rs or PKR ("112 Rs per kg", "480Rs", "1,250 PKR").
- The live line editor names a material whose % is blank ("Molasses: N % not entered"), as the analysis below it does.
- Independent review 7f (10 Nov 2026): 0 Blocking, 1 Major (a launcher role with the cost step would have read the CFO's price and list notices: cfo notices now need see.margin too), 8 Minor; all fixed. The CFO also loses Save class on a material.

## 3.49 Push 7g: the screens check (owner: Tahir; D-168, 10 Nov 2026)
Built 10 Nov 2026, not pushed. No migration. 25 findings from the screens check of 10 Nov 2026 (picture C2M Screens Check), all in 1 push.
- 1 colour rule for a GP against its target, on every screen (gpTone): red when GP is below 0 or more than red_gap_pts (2 when the setting is missing) short of the target; amber when short within that; green on or above. Clients (rows, sort, tiles, the new price GP, the price list cells), Products, the brand page tile, the product page, the approval panel tile and Prices to change use it (gpTone, gpCls). Margin (nmSum), the Clients overview flag and the COO's "flagged red on margin" line use the same 2-point rule (Tahir, 10 Nov 2026, D-169): the Rs test with red_share_pct is gone and the setting is hidden in Company settings. Margin's words now say "act now" or "watch", not the colour.
- 1 missing mark: rs, rs2, pc, p1, n2 and the other cell fallbacks show "–" for a missing figure. A sentence part with no value is left out ("packing: ." and "Floor –" no longer print). State pills keep their words (not costed, no price).
- Money on tiles and in lists in millions with 2 decimals (rsM, rsM1, client chips); tables keep full figures. Kg with 4 decimals in the Recipes list and the density hint. GP with % in Margin's table.
- Recipe page: the title is the product, client and version; the answer is the step, with the problem only when the amber box does not already show it; the amber box sits above the recipe; the analysis leaves its own gap rows out when the box shows them. Open to write on a draft opens the line editor on the page. Delete this draft comes after the step's action.
- Delete and Remove buttons carry the danger class (red outline). Product page: Edit this product and Delete join the action bar under the title (their forms open under the tabs); the product type and Target GP lines are plain information boxes, not the blue-bar box kept for the next action; Propose a price shows once (the pack table has it on the Cost tab). Materials: Change cost in the row, the rest under a More menu; the rate cell has no Rs (the header says Rs).
- Guide: jobs grouped under the place their Start opens (for "More, Setup" the place is Setup); jobs that start in Find anything come last under "Other jobs"; a heading with no job left after a search hides. Start is an outline button.
- What changed: 1 title; at most 5 updates (any held back until a database update ran come first, then the newest), then "The newest 5 of N updates for your job. See all in the Guide, What changed."
- Clients: "Clients: <client>" with "<n> of <m> packs below target". Month end: "Month end: <month>" with "Actuals not entered; <n> steps left, next is step <k>".
- The price list issuer (name and role) is kept in 1 place, c2m-pricelist.js ISSUER; the PDF prints it and the state sends it to the page for the preview.
- Margin rows: the name is the button that opens the row; the bars, figures and Rs short are plain text that can be selected. A long waterfall label goes on 2 lines. A missing % shows as – alone (pc).
- Layout: page titles 20 px, normal case; 1 corner size (6 px) and a firmer card edge; single-pack brand tables and Company settings at most 640 px wide; the preview table scrolls inside its box; pills in tables wrap; Margin and report figures selectable; phone tap targets at least 40 px; the phone line editor in 2 rows; phone chart text 18 units.

## 3.50 The go-live window (owner: Tahir; D-170, 17 Nov 2026)
- Setting rows golive_until (the last day, Pakistan date) and golive_reset (the last day whose close has run), in c2m_setting, written with INSERT ... ON DUPLICATE KEY UPDATE: no migration. Neither row shows on Company settings.
- The window is open while today (Pakistan) is on or before golive_until. The server reads the row at most every 30 seconds (wrap, before each request) and at once when Tahir changes it.
- Open: weekly() treats every day as a Monday (a change goes in at once and replaces any waiting change for the same item); a move of a pack to another bill on the product page is not held. No re-approval item is written (q drops the INSERT outside a dry run); a first-cost item (a pack with no approved cost yet) is still written, with its first-cost lines only; the counts people are told match what was written (reN, reapprovalFor). A dry run (?dry=1) still lists the packs a change moves. The page saves with 1 press (effectFirst) and shows no Urgent box.
- Recipes: /advance sends a draft of the Default recipe of a product from Yawar's sheet (openingCps: a version note starting "Imported from") straight to 'cost'; its step note ends "(D-170)". A version with that note passes the cost step without the QC Head and Plant Manager steps, also after the window. Another recipe of a product (R64) keeps its short path. State: path 'golive' for such a draft and for versions that went this way.
- Close (glClose): runs on a state load by the CFO or COO, every 15 minutes and on Close the window now, once per golive_until (golive_reset), in 1 transaction holding the 2 setting rows. Each pack of a product in use whose cost is complete and differs from its approved cost by Rs 0.005 or more gets a cost version (valid from now, approved_by 'golive', cause names D-170). The cost version and the notice are in the name of the person who set the window (updated_by of golive_until). Others are left; packs not fully costed are named in 1 notice to the COO and the CFO.
- Opening the window again after it closed clears golive_reset, so the next close runs again. Company settings refuses any golive_ key. The background jobs (start, every 15 minutes) read the window fresh before they run.
- Opening product: only an approved or old version counts (a draft's note never does).

## 3.51 Every recipe straight to the CFO in the go-live window (owner: Tahir; D-171, 18 Nov 2026)
- /advance: direct = window open and the version is a draft (any product, any recipe: the Default or another recipe). A draft, a resend included, goes to 'cost'; its step note ends "straight to the CFO (D-170)" (the typed part is cut to 350 characters so the marker always fits the 400 column). openingCps no longer decides the path (still sent in state golive.opening).
- The marker (lastSendDirect): a version went straight to the CFO only when its LAST sent or resent step's note ends with "straight to the CFO (D-170)". A note typed on a send never carries "(D-170)": /advance turns it into "D-170". So a version sent back in the window and resent after it takes the normal path and shows it.
- The R64 guard (another recipe needs the QC Head's check before its cost) does not apply to a version whose steps carry "(D-170)" (wentDirect), so the CFO approves such a version in the window and after it.
- State: path 'golive' for every draft while the window is open and for every version whose last send carries the marker; else 'other' or 'default' as before. The page's button reads Send to the CFO, or Resend to the CFO after a send back.
- After the window: a new draft takes the normal path; a version sent back from cost whose lines were never checked by the QC Head and the Plant Manager goes to the QC Head (unchanged rule).
- Costs, Labour or FOH, "Which products are on which rate": a Find box per tab (keys lfplabour and lfpfoh, so what is typed on one tab does not filter the other). Each row's search words are its product, form, sold per, client and the rate it is on for that tab (data-lfs); lfApply reads data-lfs when a row has it, else the row's text. The Low and High buttons on every row are not searched.

## 3.52 Push 10a: true counts in the go-live window, the review list, notices and list downloads (owner: Tahir; D-172, 20 Nov 2026)
- Cost notice in the go-live window (C-01): reapprovalFor(cause, filter, info) counts moved packs (past reapprove_pct, not first costs), first costs and the % into info, and into the request's mvStore (AsyncLocalStorage set in wrap for every /api/c2m route). costNotice(by, what, re, info) uses info, else the request's last count. In the window it writes "Go-live window: N pack(s) moved more than the re-approval % (X%). No re-approval now: on <day after the last day> the cost that day becomes the approved cost." or "No pack moved more than the re-approval % (X%)." only when counted; with no count it says packs moved are not counted on that notice and points to the list. Outside the window the words are as before. The 2 freight sweeps pass their own info and now notify when packs moved even if no first cost was written.
- Costs that become approved (Tahir's ruling): glRevRows reads every active pack: not fully costed with an approved cost (keeps it, named, with the Rs), not fully costed with none (stays without one), costed with no approved cost (takes its first), cost today differing from the approved cost by 0.005 or more, split at reapprove_pct; largest moves first. It mirrors glClose (every fully costed pack whose cost differs). Shown in the panel glrev from the go-live line (anyone with see.cost) and as a To do job for the COO (administrator) from 7 days before the last day.
- Notices (C-02): for margin roles the state reads every unread notice of the last 30 days (id above the person's read mark) and the newest 30 read ones, as soon as the read mark is in; so none is cut and Mark as read (upto = highest id shown) marks only what was shown. Other roles get up to 200 (was 30). A cost count is used by 1 notice only (cleared after use); a freight rate dated ahead says no pack moved today.
- Price list viewer download (C-07, ruling of 11 Nov 2026): Download gives the latest issued document of the list (GET /api/c2m/pricedocs/latest-mine), whoever issued it, so no new VAN/PL number is made each time; a list never issued is made once from the page. A viewer may download the latest issued document of a list granted to him, whoever issued it (before: only his own); an older one, or one whose till date has passed, is refused (Tahir, 20 Nov 2026: an ended list is not given out until a new one is issued); a viewer may issue only the first document of a list. The MRP printing list stays out (viewerMay).
- A KAM list tick that was not saved (another save running, or refused) goes back (C-05).
- VAN Brands answer line counts packs only; a product with no pack is said apart (C-08). The PO price check mark on Approvals opens its report on All dates, the period the mark counts (C-06).
- In the go-live window the Guide rows and the role page's job lines say Send to the CFO (glGuide); the role page version is not changed, so nobody signs again (A-24).

## 3.53 Push 10b: 1 page head and Approvals in 3 groups (owner: Tahir; D-173, 20 Nov 2026)
- head(topic, answer, how, meta): title and answer line at the left; meta (date, O2S data as of) and "? Help" at the right; Help opens "How this works" under the head and stays open across redraws (helpOpen, by topic). Screens that build their own heading (product, VAN list, client, Costs parts, Labour, Month end) are not changed yet (review 10b, m6; next push).
- Badge: for the administrator, the number of jobs of kind approve (his decisions); for every other role, all its jobs, as before.
- Approvals (administrator only): answer line "N decisions need you. Also on your list: …"; topic chips (jobTopic: by panel first, then the start of the title; counts add up to the list); groups To approve, Stuck with others (recipes stuck with 1 role fold into 1 line that opens; Find opens a group when a word matches inside), To do; ages in working days; a red job not yet stuck reads "Act now".
- Verdict card: period named (FY start to today); the chip says points below or above from the same GP the status uses (o.jPct), rounded as shown; legend explains the 2 lines; a month not finished is marked *.
- Notices: 3 or more by 1 person on 1 day fold into 1 line that opens; Mark as read still marks up to the highest id shown.
- Go-live line on Approvals is 1 line with "Open on Costs"; the date box and Close are on Costs only. On the last day it reads "last day today".
- Print: the top bar and Help are not printed.

## 3.54 Push 10c: VAN Brands boxes and rows, Costs boxes with state (owner: Tahir; D-174, 20 Nov 2026)
- VAN Brands, Products: rows are packs (a product with no pack is named under the table); state per pack: Follows (green; Cost missing when its pack has no cost), No recipe (red), Recipe not approved (amber), Cost missing (amber), Cost moved since approval (amber), Costed (green). Boxes: All packs = Cannot be costed (no recipe, recipe not approved, cost missing, including a pack that follows another recipe but has no cost) + the rest; Recipe waiting is inside Cannot be costed. What is missing shows only what the state does not say (the recipe's holder, a missing packing bill or rate). Packs sorted by size inside each product; the Product column sorts by product and size; the repeat name is muted only in that order. The whole row opens the product page (tr.go, Enter works); column sort as every C2M table. No Standard margin % (VAN brand targets live on each price list, D-153).
- Costs: each box is Problem (b.p), To do (b.w: month end not locked, labour or FOH certificate due; in the go-live window also a change saved before the window that waits for Monday, as it must be saved again or dropped), Not set up (freight with no rate in force today, even if one is dated later), Waiting (b.wt: a freight rate dated later or, outside the go-live window, changes waiting for Monday; nobody has to act, so it is not counted as needing attention) or Up to date / Locked; order Problem, To do, Not set up, Waiting, Up to date; the answer line names the boxes that need attention. Month end shows the same 5 steps as the Month end page (Actuals, Charged on kg made, Tie to the books, COO check, Lock) and the next one. Freight's last change counts only rates in force by today. A box's screen reader label carries its reason. Packing's last change is the latest packing item rate or packing bill save (engine billById now carries at = approved_at).
- The go-live line on Costs is 1 line with its buttons; "What the window does" opens the full text.

## 3.55 Push 10d: Price lists in 2 tabs (owner: Tahir; D-175, 20 Nov 2026)
- Price lists (top bar, pricedoc.all) has 2 tabs: Lists and Who can see them (plTab, kept across redraws). The head's answer line counts the lists (7 VAN brand lists + each white label client in use) and the issued ones: "N lists. None has been issued yet." / "Only 1 has ever been issued, and it ended on D" (or starts on D, or is in force) / "X issued (E ended and not replaced), Y never issued.". Make a list sits beside ? Help and opens the builder.
- Lists: each list with an issued document (GET /pricedocs/latest, the latest per list) is a box with its number and dates, a state (Ended D, not replaced: amber edge; Starts D: blue; In force or In force till D: green), Download PDF (the latest document, no new number) and Issue a new PDF (the builder). Lists never issued are 1 table with Make the first one. The public price page is 1 line.
- 2 Dec 2026 (D-209), replaces the line above: Lists shows 3 tiles (Needs you, Current, Never issued), then a table Needs you (the latest PDF is older than today's prices, or ended) and a table Current. Each row: List (number, kind), Dates (In force / Starts D / Ended D, not replaced, and the dates), Prices in the PDF (Same as today; Older than today's prices; Not given out when ended; Not checked for the MRP list, which docsState does not compare), Sees it (people with a grant for the list or client; Website also through Farmer, Punjab; MRP: CFO, COO), and the buttons: Issue a new PDF first and filled when the row needs you, Download PDF first otherwise. Never issued is 1 details line, open only when nothing has been issued. The answer line: "N lists. X need you (A older than today's prices, E ended and not replaced), C current, Y never issued." A Price list viewer cannot issue any list (POST /pricedocs: 403 for a list never issued).
- Who can see them: 1 table, people (Price list viewer role) against the 6 grantable lists, a tick per cell (data-grant, saves at once; a tick not saved goes back), the white label clients named in the row with Change, which opens the client chips, Tick all, Clear and Copy from another manager under the row; See what they see. A person with the role and no list shows "sees nothing" in his row. Website shows "with Farmer, Punjab" when only Farmer, Punjab is ticked (the server lets Farmer, Punjab see Website). A note under the table names each list the 11 Nov 2026 ruling gives a person who lacks it (that cell is marked missing), anyone named in that ruling who holds another C2M role, and anyone named who is not in C2M yet. Tick boxes have ids, so focus stays on a box after it saves. Find anything and the How-to "Give a KAM his lists" open this tab (placc:). The preview bar's button says Back to Who can see them when the preview started here.
- The 11 Nov 2026 ruling is written in the page (PL_RULED), matched by the person's name in People and access, case and spaces ignored. Limits: a different spelling, a rename or 2 people with the same name is not matched; once the ruling is met the check stays, so a list Tahir later takes away on purpose shows missing until the code changes; a change to the ruling needs a code push. Not confirmed: whether the names in People and access are spelt as in the ruling (question for Tahir). The same table is Setup, Settings, KAM lists. Everyone with C2M access folds under the table.

## 3.56 Push 10e: the audit Minors (owner: Tahir; D-176, 20 Nov 2026)
Tahir ruled (panel, 20 Nov 2026): the 19 targeted Minors now; the 6 rebuilds (C-23 whole-page redraw, C-24 splitting the file, C-25 screen widths, C-28 CSS, C-29 names and dates in screens, C-34 sending many prices as 1 save) go with the Major pushes they belong to.
- C-11: the margin card's chip says Not judged when no sale is judged (no target); never "undefined".
- C-12: money rounds half away from 0 (-2.5 is -3, as 2.5 is 3) and never shows -0; a % under 0.05 either way is 0.0%; rsM2 shows – for a missing value.
- C-13: a blank or non-numeric setting reads as not set (null), not 0. FED: a real 0% is 0 (page and lib.fedPct); only a blank or invalid value falls back to 5%. Company settings still takes FED above 0 only (unchanged).
- C-14: the first figure of a labour or FOH rate and a product's first move are free while the go-live window is open (server glOn, page GLON), so they follow its last day; no fixed date is left. The texts say the window's last day.
- C-15 and C-26: an error toast is role alert, aria-live assertive, above every box (z-index 70); a normal one stays status. esc writes ' as &#39;. The Approvals badge has a label ("N waiting"). A row that opens (tr.go) gets a screen reader name from its first cell. From 761 px the page keeps 60 px under the top bar when it scrolls to a place.
- C-16: Today's dead groupings are removed; the next move is worked out once and passed to the list; the local name is nmi, so it no longer hides the Margin screen's state.
- C-17: the job "N client prices to change" (since D-234, 7 Dec 2026: "N pack prices to change, on N clients") opens only those packs; the job "N packs costed with no price" opens only those (toChangeBody(only)).
- C-18: every job carries a key (its words, kind, date, price or panel); a click opens the job with that key. If the list changed meanwhile, the click says so and redraws instead of opening another job.
- C-19: only the newest load lands; an older, slower reply is dropped.
- C-20: a price list dated ahead is checked on the rows the PDF will print: POST /api/c2m/pricedocs/preview builds them exactly as the PDF (docData on the From date) and saves nothing. The page says when the rows could not be read, with Try again.
- C-21: once the window's last day has passed, any save first runs the close (glPre in wrap), so a cost saved on the first day after the window is not baselined later with a stale re-approval item. The check stops once the close is recorded (GL.doneFor).
- C-31: a target the page fills from the company target is marked (targetDefault) and the server's own value kept (targetOwn) on products, sales and open POs.
- C-32: the kept state answers are dropped when the Monday costs go in, freight reaches its date, the daily O2S pull runs or the go-live close runs.
- C-33: the next VAN/PL number comes from a counter per year (setting pl_seq_<year>, locked in the document's own transaction, never below the highest number issued), so a deleted document never gives its number again and 2 documents can never share one (a document that fails before it is saved rolls the counter back with it, so no gap is left). Migration 017 adds UNIQUE(ref). The counter is not shown in Company settings. The number shown before the PDF is the counter's next.
- C-35: public holidays (table c2m_holiday, migration 017), kept by the COO on Setup, Settings, Company settings; every role's working days (wdays: how long a job is stuck) skip them; "Waiting N days" stays in calendar days.
- C-36 and C-37: a re-approval line with no % shows –; a price of 0 gives no GP (no divide by 0).
- C-38: Price lists reads the issued lists after the draw, once per load; a failure is said on the page with Try again, not as a toast on every redraw. Partly done: the read still starts from the draw, and the KAM's own list (VPLX) is unchanged.
- After the review (20 Nov 2026): 1 close at a time (glClose waits for a running one; the timers run the close first); a list revision applied on its date drops kept answers; the preview is not counted as a save and does not run the close; the reasons list of a document dated ahead uses the preview's rows (rows carry _ch); the preview uses the same From and Till as Create PDF and is dropped on every load; holidays are read beside the other state reads; money with 2 decimals never shows -0.00; Company settings refuses pl_seq_ keys; removing a holiday keeps its name in the change record; the Approvals badge's label is on its button.

## 3.57 Push 10f: C2M keeps the place, and works lists out once per draw (owner: Tahir; D-177, 20 Nov 2026)
- C-22: RSEQ moves on at the start of every draw; memo() also compares ST itself (a new ST is worked out again) and keeps 1 answer per key per draw for jobs, waitingOn, exposure and toChange (keyed by the expected kg basis and forward months), noPrice and nmRows (keyed by the history basis). A click uses the answer of the draw it was made on. exposure indexes the last 3 months' sales and the open POs by pack once (was a pass over all sales per pack). Measured in Chrome with 60 products, 240 packs, 20,000 sales and 500 open POs: Clients 679 ms to 31 ms a draw; Approvals and Margin about 20 ms before and after.
- C-09 (with C-23): before a draw, the focused button's tag and data-* attributes (not data-jk) are noted; after it, the same button on the same screen gets the focus back (a nav button keeps it when it changes the screen). A text box keeps the cursor as before; the side panel keeps its own rule. A tick (checkbox or radio) keeps focus too; among buttons that look the same (the same data, label and words), the one in the same position gets it back. A fold (details) the person opens or closes is noted by its key (data-fold, or the place (navBase, plus the Price lists tab) or the panel (its kind and item) and its summary words with counts dropped and dates kept) and drawn the same way after every redraw of that place. Menus (rowmenu, + New) and folds inside a table row are never kept. When the code changes how it draws a fold (it opens one on purpose), the code wins. Main's scrolled boxes keep their scroll on the same place (a sub-tab is its own place); the side panel keeps its scroll for the same panel only.
- Not done here (C-23, longer term): the page still redraws whole; drawing only main goes with the file split (C-24) and speed (C-03).

## 3.58 Push 10g: faster state build and the page keeps itself up to date (owner: Tahir; D-178, 20 Nov 2026)
- C-03, reads over more connections (corrected 21 Nov 2026, see 3.60: in server.js C2M's pdq and pool are the same 3 connections, so this never gave 7, and no connection was kept for saves either): a read outside a transaction (SELECT or SHOW, never FOR UPDATE or LOCK IN SHARE MODE) goes to C2M's own pool when its reads and its open transactions together hold fewer than 2 of its 3 connections and it is no busier than the shared pool, so 1 connection always stays for a save; otherwise it goes to the shared pool. Writes outside a transaction stay on the shared pool. The 2 new prefetched reads are sent for the margin roles only.
- C-03, order: applyDueRevisions starts first (it writes only price lists and list revisions, which loadAll does not read), loadAll and the admins read run beside it, and the prefetched reads (now 2 more: urgent marks, products out of use) wait only for applyDueRevisions. The margin roles' read-only steps (listMaster, wlListData, monthEndState, masterOn, savedOf, pendReady) start as soon as their inputs are ready, and applyDue (it writes the Monday cost changes) starts after pendReady; each is awaited where it was read before. The cost changes list is still read after applyDue.
- C-03, loadAll shared (doc 13, item 1): 1 copy for 30 seconds, also shared while it is still being read, dropped by any save (writeVer); each build gets its own copy (structuredClone; on a Node without it nothing is shared). The carry-over preview uses it and, like the price list preview, no longer counts as a save. The nutrient copy after migration 014 now also counts as a save.
- Checked: on the test database the state answer for 4 people (COO, CFO, 2 KAMs; the Production login there has no C2M role) is the same, byte for byte, before and after. The test database holds little data, so a second check seeded a Monday cost change due today and an approved distributor list revision due today and ran old and new from the same copy: the rows written (list prices, revisions, cost changes, rates, notices, audit) are the same, and the answers differ only in the time of the write. With a simulated 150 ms round trip per read (shared pool 5, C2M pool 3): the first open after a save 4,266 ms to about 2,740 ms; the next person in the same half minute 4,266 ms to about 1,980 ms.
- C-04: the page reads the state again when the tab is shown and the data is more than 60 seconds old, every 2 minutes while shown, and when the date in Pakistan (UTC+5, device clock) is not ST.today (tried once per device date, so a wrong clock does not read every 30 seconds), only when nothing is in progress: no save running; no panel, editor, effect, preview, Find, More, What is new, role page or Leave without saving box open; no box being typed in; no text typed and not saved in a box still on the screen and no date changed; no armed 2-step button; the Saved box on Costs for its first 10 minutes (then it is cleared). If the person starts something while the answer is on its way, the answer is dropped and the next tick tries again; a refresh never cancels a load the person asked for (leaving the KAM preview, a save). A failed refresh says nothing. Approvals shows "Updated hh:mm": when the server built the answer (builtAt, new in the state), in Pakistan time.
- Server-Timing: apply_due now covers nutBackfill, glClose and applyDueRevisions together, and load_all only the wait for loadAll after them, so step figures before and after push 10g do not compare; compare build and the total.
- Not done: after a save the page still reads the whole state (C-03 item 2, a reply with only what changed); the shared pool stays at 5 (a platform setting; corrected 21 Nov 2026: C2M never used it, see 3.60); a refresh redraws the page even when nothing changed.

## 3.59 Push 10h: the page in 3 files, and which reads make loadAll slow (owner: Tahir; D-179, 20 Nov 2026)
- C-24: c2m.html is now a small shell (head, the sign-in check that sends a visitor without a token to /c2m/prices, the app box). The styles are c2m.css and the script is c2m.js, both in apps/c2m. Code that earlier docs place in "c2m.html" (functions, CHANGELOG, GOTO, GUIDE_JOBS) is now in c2m.js, unchanged; put back inside the shell they give the push 10g page, apart from the new change list entry and the could-not-load line below.
- At start the server reads both files and takes the first 12 characters of the SHA-1 of each. The shell it sends names /c2m/c2m.<hash>.css and /c2m/c2m.<hash>.js. With the current hash a file is sent with Cache-Control public, max-age 1 year, immutable: the browser keeps it, compiles the script once and does not ask again until a new version gives a new name. Without a hash, or with another hash (an old shell during a deploy), the current file is sent with no-cache. The bytes read at start are the bytes sent (with the hash as ETag), so a file never differs from its name. The shell itself is no-cache with an ETag, as the whole page was before. Compression applies as before. If the script does not arrive (a failed download, or the few seconds of a deploy when the old version answers the new name), the shell shows "C2M could not load" with Reload and Back to launcher, not an endless Loading.
- C-03 (diagnosis): each read of a loadAll that a build runs itself is counted and timed. The 5 with the most rows are added to Server-Timing after load_all as la_<table> (desc: rows; dur: from sending the read to its answer, the wait for a free connection included). A build that uses the shared loadAll adds none, and only the administrator and the roles that see cost get them. A read is named by the first table after FROM; a joined read counts its joined rows (the rates read shows as la_material_grade with 1 row per grade and rate; the packing items read as la_packing_item). load_all's dur is the wait after apply_due, while an la_ dur runs from the read's own start, so an la_ figure can be larger than load_all. The answers do not change.
- Tried and left out: running the 3 packing reads and the 3 recipe reads together. With the pool already full it made the simulated build about 150 ms slower; the live figures will show whether a read is slow by its size.

## 3.60 Push 10i: C2M reads over 8 connections, 1 kept for saves (owner: Tahir; D-180, 21 Nov 2026)
- Found in the push 10h live check: the largest tables loadAll reads are small (411 rows at most) and a single read answers in about 150 ms, yet loadAll took about 3.3 s, because reads waited for a connection. server.js gives C2M 1 pool for everything (deps.pdq is dbPool.execute, deps.pool is dbPool) with 3 connections. Push 10g took deps.pdq for O2S's separate 5 connections; that was wrong, so its "up to 7 reads at once" never happened live (3.58 corrected).
- Platform (Tahir's choice, 21 Nov 2026, OP-HANDOFF-PLATFORM.md): C2M's pool from 3 to 8 connections, with maxIdle 2 and idleTimeout 5 minutes (without them mysql2 keeps every opened connection open, so 8 would stay open all day); O2S keeps its 5. HostGator shared hosting allows 25 MySQL connections per cPanel account, all database users together. Normal use is O2S's 5 + C2M's 2 kept = 7 (was 5 + 3 = 8); 13 only while C2M opens are running; while a deploy overlaps 2 servers both count.
- C2M: a plain read (SELECT or SHOW outside a transaction, never FOR UPDATE or LOCK IN SHARE MODE) waits its turn in C2M, so plain reads never take more than the pool's size less 1 less what transactions (open or waiting) and other statements already hold (8: up to 7 reads, 6 while 1 save runs). So plain reads always leave at least 1 connection free for a save. Writes outside a transaction, and the 2 go-live setting reads, go straight on but are counted; everything inside a transaction uses its own connection. The pool size is read from the pool (3 when it cannot be read) and written to the server log at start ("[c2m] database pool: 8 connections").
- Server-Timing la_ figures now also include the wait in C2M's own read queue.
- Simulated, 1 pool as live, 150 ms per read, first open after a save / the next person: push 10h on 3 connections (live today) 4,563 / 2,886 ms; push 10i on 8 connections 2,595 / 1,681 ms. Push 10i on 3 connections would be 6,219 / 3,792 ms (only 2 reads at once), so the C2M part must not go live without the platform line.

## 3.61 Push 10j: C2M keeps what it read for up to 5 minutes (owner: Tahir; D-181, 21 Nov 2026)
- Tahir's choice (panel, 21 Nov 2026): "keep answers 5 min". A C2M open sent about 89 reads in about 16 rounds of 150 ms; most tables change rarely.
- A plain read (outside a transaction) whose tables are all C2M's own (c2m_*) keeps its answer in the server, by the read's text and values, for at most 5 minutes. While it is kept and none of its tables has been written by C2M, the same read gets a copy of the kept answer and does not go to the database. At most 800 answers are kept; the oldest goes first.
- Every write statement C2M sends ends the kept answers of each c2m_ table named in it, when it is sent; a write outside a transaction does it again once it has landed, and a transaction does it again when it commits or rolls back, so an answer read while the transaction was open is not kept past it. An answer is kept only if no table it reads was written while it was being read.
- Never kept: reads inside a transaction; reads that name any table not c2m_* (sign-in, user_module_roles, auth_users, O2S's app_state); reads that name the clock (NOW, CURDATE and the like); answers holding binary values; SHOW TABLES.
- A change made outside C2M (by hand in phpMyAdmin, a migration, another server during a deploy) is seen within 5 minutes. A server restart forgets everything kept.
- The 2 go-live setting reads (golive_until, golive_reset) may be kept but do not wait in the read queue (a save never waits behind a build for them; they are counted, and for about 150 ms may use the connection the queue leaves free). A schema read (SHOW COLUMNS FROM a c2m_ table) is kept too, so a column added by a hand-run migration is seen within 5 minutes.
- Server-Timing adds rc (desc "h of n kept": the reads this build could keep, and how many were kept) for the administrator and the cost roles.
- app.locals.c2mForgetKept() forgets every kept answer; it is for tests that write to the database directly, as a hand change would.
- Simulated (1 pool of 8, 150 ms per read; the save writes c2m_holiday and c2m_audit): first open after a save 2,590 to 630 to 783 ms; the next person 1,680 to about 465 ms; 59 of 72 reads kept.

## 3.62 Push 10l: a redraw writes only what changed, and the same data is not sent twice (owner: Tahir; D-183, 21 Nov 2026)
- C-23 (the audit's medium term: redraw only what changed; its longer term, screens as modules with keyed updates, is not done): renderPage builds the HTML of the 3 parts as before (the side bar aside.hdr, main, and the panels and sheets after .shell) and paint() writes into the page only a part whose HTML differs from the last redraw. A part is written again anyway when, since the last redraw, anything changed it (a sort, a filter, an edit made by code; seen by a MutationObserver on #app), or when a box in it holds typed text, a changed tick or choice, or an armed 2-step button (it stays as a full redraw would leave it). main's inert and aria-hidden follow a panel, More or Find without writing main. The first redraw, and any after #app was written by other code, writes everything. The steps after a redraw (date words, sort, filters, required marks, folds, scroll, focus) run as before, made safe for a kept part: a fold remembers how the code drew it (so a fold the person opened stays open), a sort breaks ties by the page order and moves rows only when the order changes, a choice box with no option marked selected counts as untouched, and More is placed again from scratch. What they change is not counted as "changed by something else" (paintSettled); a redraw that stops before writing keeps its changes as touched.
- So: a refresh with nothing new, a press that changes only a panel, a sheet or the side bar, and a redraw with the same screen leave main as it was: text selection and scroll stay. What shows is what a full redraw shows. Exception: Approvals (and Today) show "Updated hh:mm", the time of the last build, so a refresh there writes main again.
- C-03 (a refresh downloads nothing when nothing is new): GET /api/c2m/state no longer carries builtAt; the time the answer was built goes in the header X-C2M-Built (the kept 30 second answer keeps its time), and the page reads it into ST.builtAt for "Updated hh:mm". The answer is sent with Cache-Control private, no-cache, Vary Authorization and an ETag (Express), so the browser asks again with If-None-Match and gets 304 with no body when the answer is the same. The server still builds the answer to know.
- Measured in Chrome (fixture state, Costs): a redraw with nothing changed 4.8 ms, a full redraw 4.4 ms (building the HTML is most of it); a text selection in main stays through the first and is lost in the second.

## 3.63 Remove a recipe (owner: Tahir; D-184, 23 Nov 2026)
- Code: c2m-routes recipeRemove (called by usesOf for kind recipe, with the person), rightFor (a recipe is opened by anyone with recipe.start or a recipe step right, or the administrator), POST /api/c2m/delete kind recipe; c2m.js canRemSee, remBtn, remLine, remBox and the Remove click handler.
- recipeRemove answers action delete, close or none, the 4 checks for an approved recipe, the blocks (why it stays) and fix default when the recipe is the Default. The delete route reads it again inside the transaction, with the version row locked, and refuses unless the action is delete for this person and the state has not moved.
- Checks of an approved recipe: not the Default (engine approvedVersion); no approved cost ever written on it (c2m_cost_version.recipe_version_id); never made the Default (c2m_audit entity recipe, action default); no product follows it (only blocks the Default). Old versions never; closed by the CFO or the administrator.
- The page: Remove under the recipe name (not inside the panel at your own step, where it sits with the step buttons in place of Close this version) and in each row of the product's list of approved recipes. The box opens where its button was pressed; an open box holds the 2 minute refresh. Delete recipe and Close it are 1 press after a reason is picked.
- Replaces: Delete this draft (push 7g) and Close this version on the step buttons and on a sent-back draft (R69). The close route itself is unchanged.

## 3.64 Audit fixes of 24 Nov 2026 (owner: Tahir; D-186)
- Settings: a blank or non-numeric value in c2m_setting is read as not set (null), never 0. Each reader has its default: re-approval % 3, FED 5, company GP target none.
- Rounding: lib.round tidies the value to 15 significant digits before it rounds, so 2103 x 0.975 (held as 2050.42499...) gives 2050.43. Values of 1e11 and above (times the decimals) round as before.
- Price for target: the page has 1 helper, tpFor(cost, target); it gives no price for a target of 100% or more, as lib.targetPrice does on the server.
- Below target: the page has 1 helper, belowT(gp, target): true when GP is more than 0.05 points under the target. The New client prices grid, the price panel, the COO's card and the server's reason check all use the same test.
- A recipe with no lines has no materials cost; the pack's gap reads "the recipe has no lines".
- The re-approval item of Add a pack and of Edit this product is written inside the same transaction as the change. A price or list revision send back writes its change-record line in the same transaction.
- A withdrawn price says who withdrew it: taken back by its proposer, dropped after it was sent back, or withdrawn by the COO before its date.

## 3.65 Rulings of 24 Nov 2026 built with the fixes push (owner: Tahir; D-187)
- glClose0 dismisses the open c2m_reapproval rows inside the close transaction, except a row whose items name a pack left not costed. The second run of a close is stopped by golive_reset before this step, so items made after the close are never touched.
- The state answer gives a lf_cert check the flag redo when a reopen of its month is later than the certificate and the month is not locked now. The page shows the 2 Correct buttons only then.
- packing_mode client no longer blocks a packing bill in save_packing_bill, save_packing_assign or the page's list of packs to tick. The count of packs with no bill still leaves client-packed packs out, since a bill is optional for them.

## 3.66 Redesign push 1: the design system (owner: Tahir; D-188, 24 Nov 2026)
- c2m.html loads Inter (400, 500, 600, 700) from Google Fonts, without holding up the first paint, as before.
- c2m.css: 1 :root set of colours (D-188); the 3 other looks' sets and every rule naming a look are removed. The last block of the file, "Design system, D-185", sets the card shape, the tags, the buttons, the fields and the headings; rules above it keep their layout. Cards that carry a state keep their coloured left edge.
- c2m.js: SKINS, the look dots, Your look in the Guide and their press handler are removed; on open, data-skin is taken off the page and the key c2m.skin is removed from the browser.
- Still to come (D-187): 1 filled button per card and the ••• menus (they need changes to each screen), the 56 px top bar with 7 places, the new Approvals, Products, Guide and Costs layouts.

## 3.67 Redesign push 2: the top bar (owner: Tahir; D-189, 24 Nov 2026)
- c2m-access.js navFor: a role with see.margin gets nav approvals, clients, margin, costs, pricelists (with pricedoc.all), products, reports, and more setup, guide.
- c2m.js: the nav buttons products and reports carry the class fold and pricelists fold2; the foot draws the person pill (.pp) and 2 icon buttons (.ib) for Setup and the Guide when they are in more. phone4 gives the first 4 places whenever the role has a More list. pth() no longer writes "More".
- c2m.css, block "Top bar, D-187 part 1": the widths above (D-189). The More button on a desktop shows only while something is folded, and its sheet then lists only the folded places.

## 3.68 Redesign push 3: the 1 Products place (owner: Tahir; D-190, 24 Nov 2026)
- c2m.js: prodKind ('all', 'van', 'wl') is the side of the switch; prodSwitch() draws it and returns nothing when 1 side is empty. vProducts() filters its list by the side; on 'van' with see.cost it returns vVanProducts(true), the pack table of push 10c under the heading Products.
- vClients(): with the Products place, ncp.tab is never 'vprod'; vanTabs() then draws a line with a link (data-pkind="van") in place of the 2 tabs.
- GOTO.vprod and GOTO.vtab('vprod') open Products on VAN Brands when the person has the place. navSnap, navBase and the restore keep prodKind, so Back and Forward return to the same side. A press on data-pkind clears the chip and the client filter of the list.
## 3.69 Redesign push 4: Approvals for the administrator (owner: Tahir; D-191, 24 Nov 2026)
- vToday() builds the next move and For your information once; for the administrator it hands both to homeGrid(J, nm0, W, { next, fyi }), which places them. For every other role vToday places them as before and homeGrid returns the old 2 columns.
- homeGrid: jtab ('appr', 'stuck', 'todo') is the tab; all 3 groups are in the page as panels, 2 of them hidden, so the Find box (a filter in the page) reaches every row. While the Find box holds text the list carries the class finding: the panels all show, with their headings, and the tabs are hidden. An input listener at the end of c2m.js sets the class as the person types.
- The 4 figures use the same numbers as the margin card did (homeVerdict: White label, FY to date, at the approved cost). Stuck with others counts the jobs "Recipe stuck" that name who holds them.
- c2m.css, block "Approvals, D-191": 65 to 35 from 1001 px; 1 column and 2 figures a row to 1000 px; to 760 px the next move first and only the GP figure, as 1 line.

## 3.70 Redesign push 5: Costs cards and the Guide grid (owner: Tahir; D-192, 25 Nov 2026)
- c2m.js, vCosts(): each card is a div (data-cbox) with an h2, the state pill, the figures, a list of blocker links (.cgo, data-cpart, and data-cfocus where the part has a filter) and an Open button (data-cpart). The blockers come from costBoxes(): p (problem), w (to do), the freight "not set up" line, wt (waiting) and mon (the Monday line, said once; it is taken out of w and wt). Month end gets done, nx and lm from costBoxes and draws .cprog with the done and left steps in its aria-label.
- cFocus ('norate', 'nobill', 'mnext') is set by a link. 'norate' sets matFilter 'norate' and the materials tab; Open on Material cost resets matFilter to 'all'. 'nobill' draws noBillBox() above Packing cost from noBillPacks() (the same packs the card counts). 'mnext' focuses the step with id me-now on Month end. navSnap, navBase and navRestore keep cFocus (and matFilter); goPlace clears it.
- The list Waiting for a rate on Material cost leaves out a material out of use, as the card does (review of D-192, m4).
- Guide: gjRow() draws a card (.gj, .open when its steps show); gjGroups() returns the cards in place order with no headings. The Find box filters the cards as before (lfApply, .gj).
- c2m.css, block "Costs cards and the Guide grid, D-192"; links and buttons are 44 px on a phone (with !important, above the 40 px rule for every button in the page).

## 3.71 Redesign push 6: the new price row and B8 (owner: Tahir; D-193, 25 Nov 2026)
- c2m.js: inCh(r) is a typed price the send bar sends (np set, not the price in force, costed, nothing waiting). ngpAfter(r) draws After the change only for those rows: pc(ngp), the points r1(ngp) − r1(gp) (U+2212 for a fall; "1.0 point" singular; under 0.05 "no change"; no price in force "first price"), and "below target: reason needed" when belowT(ngp, t). The colour of the GP follows gpCls with a target, red below 0 without one. chBelow in the send bar uses the same rows.
- The phone fold (table.cards.short) keeps a cell holding .ngpa. srSay() writes the effect into 1 polite live area outside the page, 500 ms after the last key.
- jobs0(): Names to settle counts only the O2S names with rs > 0 or openKg > 0. vSetup2(): the tab Products and variants carries the count of every O2S name to settle (class tc, with an aria-label).

## 3.72 Redesign push 7: the ••• menu (owner: Tahir; D-194, 25 Nov 2026)
- c2m.js: acts(list, label) takes a row's buttons as HTML; fewer than 3 (and no Delete beside another button) are drawn as they are with only the first filled one kept filled; otherwise the main button and dotsMenu(rest, label): details.dots with data-nofold (so applyFolds never reopens it), a summary "•••" with aria-label "More actions for (label)", and the items as they were (their data- attributes and handlers unchanged). The class is read as words (btnCls, isFilled, isDel, toGhost). rowBtnL() gives rowBtns() as a list.
- 3 listeners at the end of c2m.js: a click outside closes an open menu (capture); opening 1 closes the others and puts the cursor on its first item; Escape closes it and returns the cursor to •••.
- c2m.css, block "The ••• menu and 1 filled button per card, D-194": floating card; in place inside td and .wrapx; 44 px on a phone; Delete red.

## 3.73 B7, B10, B11, B12, B14 (owner: Tahir; D-195, 26 Nov 2026)
- c2m.js: Find on the jobs list when J.length > 12 or LFQ.jobs holds text (homeGrid, both layouts).
- B10: jobs0 lists the red clients (redL, the Margin rule, FY to date, approved cost); ST.redSeen (from state, administrator only) is the list already seen; the job lists redL minus redSeen; its go calls redSeenMark(redL) (POST /api/c2m/redseen; c2m_audit entity red_seen, the last row wins; left out of the change record). When redSeen holds a client not red now, jobs0 saves the list without it, once (redPrune). The topic regex places the job under Margin.
- B11: rcDue() is the 5th of this month; the job carries due; after it kind red and since = the 5th. age() in homeGrid, st() on Today and the next move read due first: "Due d Mon" or "Overdue n working days".
- B14: remindBtn(j) on a stuck row and in a folded group (administrator, pan rec); data-remind is handled by the early click listener (no 2-step confirm: a reminder removes nothing). POST /api/c2m/recipes/:id/remind: administrator only; the role from lib.RECIPE_WHO[state] (draft, review, endorse, cost; any other state is refused); 1 a day per recipe (c2m_audit entity recipe_remind since 00:00 Pakistan time); notice() to that role; state.remindedToday lists today's.
- B12: the tab label, the line on Clients, VAN Brands, the crumbs, GOTO titles, Guide steps and 5 server messages say List prices.

## 3.74 Phase 4 layout fix (26 Nov 2026)
- c2m.css, last block: `.acts:has(> details.dots),.acts:has(> details.rowmenu){min-width:0}` (the 200 px kept by .acts was for rows of 3 or more buttons, which now fold); `#pntab td[data-l="O2S spellings"] .pill` wraps.

## 3.75 An empty After the change (26 Nov 2026)
- Clients, client price table: aftCell(r) shows ngpAfter(r), or a muted dash (.wldash) when it is empty (no price typed, the price in force typed again, a row waiting for the COO, no cost). On a phone the dash cell folds away like other cells without a new GP.

## 3.76 The VAN look (D-196, 26 Nov 2026)
- c2m.css, last blocks ("The VAN look, D-196"): the tokens (--bg, --surface, --ink, --muted, --line, --amber, --ok, --late, --over, --serif, --sans, --h 36 px, --hrow 32 px) and the rules that snap every older size to the 5 type sizes and 2 heights. Older blocks stay; this one comes last and wins. --blue now holds ink (the main button and the focus of a box), so older rules that said blue draw ink.
- c2m.html loads Fraunces and Public Sans (Google Fonts), no longer Inter.
- c2m.js: underHead(x, f) puts a place's tabs right after the first page head f draws (Clients); head() takes the facts line meta() set (MT) into its right side; c2m.css hides the old line above the title when a page head follows; renderPage0 clears MT and AFH on every draw. homeGrid for the roles that are not the administrator: no Your day card unless there is margin to show, the list leaves out the next move, and no list card when nothing is left. nutLine(m, true): values only. Packing items rows use acts().

## 3.77 Today's end line (D-196b, 26 Nov 2026)
- vToday's end line says "End of your list." only when there are jobs; with none, it gives only the count with others (the page head already says "Nothing needs you today."). c2m.css: main details.box:not(.form)>summary has padding, 36 px and an arrow.

## 3.78 Lines with others name the role with "the" (D-196c, 26 Nov 2026)
- The list of items waiting on others (W) writes w as "with the <role>, <verb>" for every kind: recipes (ROLE_NAME of the step's role), prices, list revisions, settings and targets (the COO), re-approvals (the CFO). The With others summary counts by the text before the comma.
- CHANGELOG is sorted by ver (YYYY-MM-DD plus a letter) right after it is declared, so checkWhatsNew and wnRemember always take the newest as the last, whatever order the entries are typed in.

## 3.79 Material card and the lit place (D-197, 26 Nov 2026)
- matCard: for an editor, the nutrient table spans the card; under it a grid (.mcgrid): the density box (denBox, no button) and Save | Cancel on the left, the help (.mchelp) on the right at 900 px and over. The Save handler (n7mcsave) posts /api/c2m/density when the kg per L, or with a density saved, its source or date changed; then the nutrients.
- recFrom: set by goRec when a recipe is opened from Recipes by a role with Products and Recipes; the top bar lights Recipes while it is set; the product page's crumb reads "All recipes" and its handler (prodback) returns to Recipes. renderPage0 clears it when the place is not a product page.

## 3.80 Issued lists against today; renew; the VAN grid's verdict; nothing waiting cut off (D-198, 1 Dec 2026)
- docsState(D) (c2m-routes.js): the latest document per audience and white label client (MRP left out); ended = valid_till before today; behind = docSig(snapshot) differs from docSig(docData(audience, {client, eff if ahead}, ctx)). docSig = PL.rows of product, pack, cur, ppack, fed, disc, netfed, frp, mrp, sorted. ctx = { D, prices } so the white label rows are built once per state; docData then skips applyDueRevisions. Also lists: issued and Till per VAN list (c2m_list_price). Sent in the state as docsState to a role with pricedoc.all; behind and ended are added to GET /pricedocs/latest, behind to GET /pricedocs/latest-mine. A failure is logged and the jobs are left out; the state still answers.
- POST /lists/revise takes renew: true with no items: the checks "Change at least 1 price" and "No price changed" are skipped; the revision has items []; applyRevision then changes only the list's dates.
- ncpVan: each cell is judged with lcJudge(cost per pack before freight, price ex FED, the list's freight x pack size, the list's target), the list's key taken from LCARD by list and field. st none (target or freight not set): no colour, "not judged".
- State: proposals = every proposed or sent_back price, plus the last 60 of the rest; setting and target requests: every open one plus the last 20 or 30; list revisions: every proposed, sent_back or approved-not-applied one plus the last 30.
- POST /reapprovals/:id/dismiss reads the item's packs and passes a filter to reapprovalFor that leaves them out.

## 3.81 What I sent; accepted below target; blocked Approve cost (D-199, 1 Dec 2026)
- mySent() (c2m.js) reads proposals, listRevisions, settingRequests, targetRequests, pending and recipes for items by the person signed in (by, proposed_by, by_user, a recipe step) sent or decided in the last 30 days; sentSt(status) gives the colour and words; sentList draws them in 4 groups. homeGrid adds the tab "What I sent" for the administrator; vToday adds the section for the others. priceTag(packId) and listTag(list) draw the tag of the latest item on a row (green only 7 days after the decision).
- Server: tellSender(user, text, by) looks up the user's C2M role and writes a notice for it (not when the decider is the sender). Called by prices approve and sendback, list revisions approve and sendback, settings and targets approve and refuse. Refuse needs body.reason (400 without); decideReason writes it when migration 018 has run (an unknown column is ignored).
- POST /api/c2m/accepts (price.approve): kind pack|client, ref, reason, until (after today, within 366 days), gp, cost, price. Replaces an active one of the same kind and ref, in 1 transaction, with change record rows. POST /api/c2m/accepts/:id/end ends it. A missing table answers 400 "needs migration 018". State: accepts (active rows) and acceptReady, to roles with see.margin.
- accOf(kind, ref, now) (page): the active acceptance and whether it still holds against now (cost, price, GP): broken when until < today, cost > cost_at + 0.005, price < price_at - 0.005, or GP < gp_at - 2. Used by ncpRows (state acc), toChange0 (below target left out), the To change table, the Margin client rows and the newly red clients job.
- costBlock(v): the packs of the recipe's product with a cost gap other than "no approved recipe"; shown on the cost step, in its job and in the COO's stuck line.

## 3.82 The monthly price cycle (D-200, 1 Dec 2026)
- Server: proposeOne(req, body) (1 white label price, from today) is used by POST /prices/propose and POST /prices/package (1 transaction; batch_id = the first id; a review row for revMonth). approveOne(p, req) (from today; cancels a waiting price; cuts the price in force) is used by POST /prices/:id/approve (refused for a price of a package) and POST /prices/package/:batch/approve (then autoClientDoc, 1 notice). POST /prices/package/:batch/sendback needs a note.
- listDates(when): month = 1st of next month to its end; now = today to this month's end. POST /lists/revise stores them; a monthly package writes the list's review. The list approve route: from = max(valid_from, today), till = monthEnd(from).
- issueDoc(aud, fields, opts, reasons, by, ctx) is the Create PDF of the builder and C2M's own; distIssued(data) keeps D-42. applyRevision ends with autoListDocs(list, from, till). POST /reviews (list.revise for a list, price.propose for a client). applyDueReviews() issues a client's list on the 1st after a No change; it runs after applyDueRevisions when the state is read.
- Page: cycFields/cycBody: white label no date; VAN list the When choice (default: from the 15th Monthly review, before it Mid-month). reviewItems/reviewBody (panel review), pkgBody (panel pkg), jobs: "Monthly price review for …" (CFO), "Approve prices: <client>, N packs" (COO).

## 3.83 No Monday wait (D-201, 1 Dec 2026)
- c2m-routes.js NO_WAIT = true: weekly() takes the Monday branch every day; the bill-move refusal is off; applyDue selects every waiting row (no apply_on test); its notice reads "Waiting cost changes". State weekly = { ready, monday: true, noWait: true, next }. Page: weekNote and wkStrip0 word it as "goes in when saved"; wkHeld() is false (monday true).

## 3.84 The master price table (D-202, 1 Dec 2026)
- Server: the revise, approve and send back routes are named handlers (reviseList, approveRev, sendbackRev) and also run through callFn (its fake reply now has locals). POST /lists/revise-all (list.revise): 1 transaction, reviseList per store, bundle_id = the first id. POST /lists/bundle/:id/approve and /sendback (list.approve; a note needed): each revision of the send, with req.c2mBundle; approveRev and sendbackRev refuse a member of a send of 2 or more otherwise; retract of a member withdraws the send. POST /reviews kind lists renews each store not reviewed or busy. deriveList dealer: disc 0, net = nsv. State m020.
- Page: ncpVan (GP on cost, with FED under lists 1 and 2, mxChecks marks), mxReviewBody (panel mxrev), bundleBody (panel bundle), jobs: Approve VAN price lists (COO, 1 per send), VAN price lists sent back (CFO, 1 per send). reviewItems merges the list rows into 1 when m020. List prices opens the master table when m020.
- PDF (c2m-pricelist.js): dealer fields cur (price without FED), netfed (with FED), mrp; rows read nsv (no discount) and work out with FED at the document's FED %.

## 3.85 What needs fixing, marked where it is (D-208, 2 Dec 2026)
- Any table: data-fixt="key" on the table; rows fix-red (must fix) or fix-amber (to check) with data-fixrow="id" and their reasons (fixWhy) under the name; the cell to fill gets input.need or td.cneed. fixBar(key, red, amber, what, one, many) above the table. fixApply() runs after every redraw: with FIXONLY[key] it hides the rows with no mark (class fixhide; only when the table has a marked row); with fixGoto it brings that row (or the first red, then the first amber) into view, flashes it and puts the cursor in its first need cell, once.
- fixJump(key, rowId): shows only the rows to fix, clears that table's Find, and asks fixApply for that row. Used by the Approvals jobs "… no printed MRP" and "… above the printed MRP" and the MRP box on Margin.
- Master price table (ncpVan): no printed MRP = list 1 or 2 has a price and printMrp of the farmer prices is empty (typed figures first; for a pack nothing is typed on, also ST.mrpMissing); above the MRP = mxMrp(G, typed, true) for every pack, plus ST.mrpIssues for a pack nothing is typed on; below cost = GP below 0; 2 rows on 1 list = G.dup above 1. Amber = mxChecks.

## 3.86 Packs not costed, marked (D-208b, 2 Dec 2026)
- gapHow(p, gap) turns each cost gap of the server (c2m-engine.js: no approved recipe, the recipe has no lines, a material has no rate, no packing bill, its packing bill is missing or has no items, no price for an item, no labour or FOH rate, pack size 0) into words with where to fix it. noRateMats(p) names the lines of the approved recipe (of the followed product when the product follows one) whose grade has no rate in ST.rates or is marked noRate; when none can be named the generic words stay.
- notCostedList: table notc, every row fix-red. Its button carries data-fixpack; the openprod click sets fixGoto { key: 'pkt', rowId } before the product draws.
- vProduct, Cost by pack: a pack with no cost is fix-red with packGaps under its size, only with see.cost; fixBar('pkt') above the table.

## 3.87 Packs costed with no price, marked (D-208c, 2 Dec 2026)
- wlClient: fx(r) = amber "Not costed yet" when r.c is null; red "No price" when r.pr is empty with no proposal waiting (r.wait) and no dated price (r.nx), the same test as noPrice0; red "Price below cost" when r.gp < 0 and nothing waits. The New price input of a red row takes class need; "needed" only for no price. fixBar('wlc') above the table. The rows are put in order red, amber, then the rest, each group in the order of before (vPrices2's sort), so a pack with no price is never buried under packs below target.
- The Approvals job: when every pack of noPrice() is of 1 client and there are 2 or more, go() opens Clients, White Label, that client, and fixJump('wlc', first pack). toChangeTable marks rows with "no price" fix-red, with a link (data-np-cl, data-np-pk) that closes the panel and does the same for its client.

## 3.88 Materials missing data, marked (D-208d, 2 Dec 2026)
- matTable: mfx(m) gives the reasons from matState (p-amber: to classify, to enter: fields, density needed, to enter) and, with seeR, the rate (noRate: added with no rate, or its rate is empty). isOutOf('grade') gives none. Rows fix-red with data-fixrow = gradeId; the Class select takes class need; the rate cell cneed and "needed". fixBar('mats').
- The jobs: the QC Head's opens the panel mats with matFilter 'todo' and fixGoto to the first red row; the CFO's opens Inputs, Materials, filter norate, fixGoto to the first rate waiting.

## 3.89 Stuck recipes, marked (D-208e, 2 Dec 2026)
- recStuck(v): null unless v is at a step (STEP_ROLE) and its last step is older than 2 working days (isStuck); else { n, who, mine, since, txt }, txt adding costBlock(v) at the cost step. pStuck(p): the first stuck version of a product that does not follow another.
- vRecipes sorts stuck and yours (0), stuck (1), yours (2), the rest (3). vProducts marks a product row fix-red with pStuck; fixBar('prods') counts the shown list. The group button data-stuckgo sets Products, prodF 'progress', FIXONLY.prods and fixGoto.
- fixApply: with fixGoto, the row is looked for across every table with the key; a row holding th is never hidden (tables drawn without thead: Recipes, Products, Materials).

## 3.90 O2S names to settle, marked (D-208f, 2 Dec 2026)
- vNames: pnW(u) = u.rs > 0 or u.openKg > 0 (the same test as the Approvals job's Nw); red when true, amber otherwise; R.o2s sorted waiting first, then by sales, then by open kg. data-fixrow = u.key (pnKey(name) + '#' + size). The Product select takes class need while nothing is picked or guessed.
- The job's go(): closePanel, goPlace('setup'), nsu 'names', fixJump('pnset', the first waiting key).
- 2 Dec 2026 (D-210): the MRP printing list is compared with today's printed MRP like the other lists (no more Not checked); behind, it is under Needs you and in the CFO's Approvals job, which adds that packs would be printed with the old MRP.

- 2 Dec 2026 (D-215): public price pages. PUB = {farmers: farmer_pb, farmer_sn; trade: dist, dealer}. pubDoc(aud): applyDueRevisions, then docData(aud, {ref: ''}, {}), kept 60 s. pubList: PL.title, PL.BASIS, the default fields, PL.rows with a price, PL.notes. PL.pdf(..., {pub: true, inline}) prints "Prices in force on" and Effective from in place of Number and Issued. tradeCode(make): setting pub_trade_code (32 hex), made with crypto.randomBytes(16); codeOk compares in constant time. c2m-prices.html reads the path (/farmers or /trade/<code>), draws each list as a sheet in the PDF layout, tabs per list (the tab kept in the address #aud), View PDF, Download PDF, Print.

- 3 Dec 2026 (D-217): vBrand is now prodOverview(p), the Overview tab of vProduct (tabs: overview when CAN('see.price'), recipe, cost, history). ptab0() gives the first tab: overview with see.price, else recipe; data-openprod without data-ptab, GOTO prod and brand, and data-clbrand use it or overview. A saved place clients with cl.brand is turned into products / openProd / overview before drawing. VAN brand products: hidePr hides the price rows and the GP note.

- 3 Dec 2026 (D-218): cl gains page (the client open) and ctab (its tab). vClients: kind wl, page ? clPage(page) : clIndex(); kind van as before, under clSwitch2 (Clients | VAN brand prices). clLines(): customers (not a farmer segment, not VAN) plus FY sales lines of cat wl, dist, dealer, other matched by name or O2S name; a line with no client is kept with cu null. clInPage makes wlClient skip its heading, picker and figures. The redirect from scr prices to clients sets cl.page from ncp.cl when kind is wl. navSnap keeps page and ctab; the place key is client:<page>.

- 3 Dec 2026 (D-219): recLanes(p, vers, sel) in place of the version chips in vProduct's recipe tab. Lanes by v.rname (default p.defaultName or the approved version's name, first). Card cost: approved default k.cost.total; other approved p.others[].packs[].total for the pack; else k.cost.total - k.cost.materials + v.materials (number), est. Age: wdays from the version's last step. Card press: data-recver, as before.

- 3 Dec 2026 (D-220): groupLists sets rrp on each dist row from the farmer row of the same pack (pb) and on each dealer row (sn), with FED as entered, numbers above 0 only. FIELDS dist and dealer: ['rrp', 'Recommended retail price, with FED', 1] then ['mrp', 'MRP printed on the pack', 0]. DOC_SIG includes rrp.

- 3 Dec 2026 (D-221): vProducts draws prodFixBar and prodTable(list, td, ro) in place of the client folders (byC, .cr) and no longer returns vVanProducts for prodKind van. prodMark(p, td, ro): pStuck, then the To do pill (red or amber). prodGrp toggles group rows (data-pgrp).

- 3 Dec 2026 (D-222): mixLadder(rows, cost) and ladderBox(rows, cost, o) in c2m.js; vMargin2 shows ladderBox(costed, nmCost, {showCust}) above Needs attention; clPage's Margin tab shows it for this FY (r.cost). mixJobs(): last closed month, products with agreed part > SET('mix_alert_rs'); Approvals job for price.approve and see.margin. Server: MIX_ROW (mix_alert_rs, needs approval) added like LIST_ROWS in POST /settings and inserted on approval; MARGIN_SETTINGS includes it.

- 3 Dec 2026 (D-227): jobs(): Certify labour and FOH needs labour.manage and not ADM(); fields due (the 5th), kind red after it, since = due after it. vToday fyi: noAsk(text) = not /waits? for you/; one() and digest() add "No approval needed" only then; the read fold says "more than 30" when the server sent 31. Server: the read-notices query LIMIT 31 (was 30). save_packing_assign's notice: "Packing bill of the <brand> <size> <sold per> pack". costNoticeTail: pk(n) = 1 pack / n packs. verLine(appr, inProg) in the product heading.

- 3 Dec 2026 (D-228): vCosts: need leaves out a card in state off (freight with no rate) unless a product has channel Dealer or Farmer (frUsed). CPARTS.next = 'Recent cost changes'; wkStrip0's button and vNext's head use it when weekly.noWait; vNext's ans with noWait: "Nothing waits: a cost change goes in when it is saved."; wrow: decidedBy monday or c2m reads ", put in by C2M" (noWait). meChange(c) for lf_rate, lf_pick, packing_rate and packing_bill rows of Month end step 4 (null otherwise). lfCertBox: yw = labour.manage and not ADM(). Server POST /api/c2m/checks: kind lf_cert from an administrator is refused (403).

- 3 Dec 2026 (D-229): lcJudge returns bfr when the target is set, freight is not, and GP before freight < target − 0.05 (else nofr). lcRows sorts bfr with below. vVanLists' card counts nc (below cost) and nbf (bfr) before saying the target or freight is not set; vVanList counts bfr in nb and after, tone t-warn, text "below target before freight". vanMargin: bfr is judged, class late, row state p-amber "below target before freight: <list>" after below; p-red names every list below cost ("a, b and c"). vVanMargin's gpTxt adds ", before freight". vCostHist Why = audWhy(cause). Price history's note gets a <br>. vListCheck: rgn(x) adds the region only when the client line does not already contain it. c2m-pricecheck: "Not on the …" lowercases the first letter only. repSig: costs = approved cost per pack; prices = price history count, max id, approved list revisions; margin = sales count and last date.

- 3 Dec 2026 (D-230): nsuO2s ends with o2sUnplaced(): ST.unmatched with its Rs total, and ST.fieldMap in a fold. Audit route: AUDIT_KIND costs + cost_pending, prices + list_bundle; AUD_THING cost_pending, list_bundle; AUD_DID approve_urgent, hold, drop, urgent, printed_mrp, one_price; itemOf names cost_pending (label), list_bundle (the lists of its revisions), list_price (list + listName or p; a row gone: "A list row no longer there"); audWhy drops a leading ": ", turns a leading dist, dealer or farmer into the list's name and capitalises; BYN(u) labels c2m, c2m-auto, import and each migration; a setting request summary is "label from X to Y". Client: the Who filter shows x.n. nsuLines0: dist and dealer lines show Price list and no product count. Products and variants: lists joined with " and ". boActuals: mon(month). topRates and the rate check leave out the Standard grade.

## 3.91 VAN brand lists by nutrient group (D-231, 7 Dec 2026; the order no longer makes a list older since D-236, 3.96)
- Order (lib.masterCmp, groupLists; the page's vanCmp is the same rule): group in the order of lib.LIST_GROUPS (Nitrogen, Phosphate, Potash, NPK, Secondary nutrients, Micronutrients, Soil amendment), not grouped last; in a group solids (sold per kg) before liquids (sold per L); then list_ord (none last); then A to Z; then pack size. With no group on any product (before 021) the order is D-87's: A to Z, packs small to large.
- A row not on a master pack carries g '' and prints last with the not grouped.
- Heading rows: c2m.js lgHead (the price list preview), ncpVan (the master price table), c2m-pricelist.js pdf (a band; a heading and its first row move to the next page together; a group that runs onto a new page repeats its heading there, "(continued)"), c2m-prices.html (the public pages). The page's table code offers no column sort on a table with full-width rows, so these tables keep the group order.
- An issued PDF (docSig): once rows carry groups, the printed order (group, product, pack) counts with the prices, so a PDF in the old order is older than today and Approvals asks for a new one ("older than today's prices or product order").
- Approvals, the first page (jobs0): for lists.link, "n VAN brand products have no group on the price lists", with up to 4 names; Show the products opens Setup, Products and variants.

## 3.92 What the QC Head and the Production Manager are told; What changed at login (D-232, 7 Dec 2026)
- jobs0, for grade.declare (not the administrator), after migration 014: products in use with no declared grade, up to 3 named. For nutrient.edit without material.save (the QC Head): materials with certGap (a nutrient material with a nutrient row whose certificate is "Entered before ..." or has no date), up to 5 named with their %. Inputs' first line adds the same count (certN).
- A draft (not sent back) whose path is 'other' (another recipe beside an approved Default; the server decides the path): title adds the recipe name; text says it does not move cost, what it changes against the approved Default (recDiff: a quantity changed, a material added or dropped; at most 3) and to send it on or delete it. Stuck after 2 working days as any draft.
- What changed: checkWhatsNew shows an entry only when it has a line marked critical for the person (wnCrit; the administrator only lines marked critAdmin, as he holds every action), and the box lists only those lines; with none, the entries are marked seen quietly. The Guide's What changed lists every line (wnLines), as before.

## 3.93 Preview as (D-233, 7 Dec 2026)
- Who: a System Administrator only (the platform's isSystemAdmin). What: any person with a C2M role, or any C2M role, held or not.
- How: the preview tab sends X-C2M-Preview-User or X-C2M-Preview-Role on every request. c2mAuth reads it before the person's own role: not a GET, 403; not a System Administrator, 403; no such person or role, 404; else req.c2m is the person's (or the role's) access with preview { by, user, roleOnly, role, label, name, holders }. Every route then answers as for that person. The sign-in is the administrator's own; no save can carry the preview.
- The page: PVX from the address (preview, previewRole) or this tab's sessionStorage (c2m.preview { u, r, at }); over after 30 minutes from at. PRE() is any preview (PVX or the KAM screen PV): api refuses a body, seenSet does nothing, rolePageKey is null, checkWhatsNew returns. The band: vPvxBar from ST.previewAs.
- Review fixes (D-233): PV_READONLY lets the 2 draft previews through api() in a preview, and previewAuth lets readOnlyPost through on the server. vPvxEndedBar after the 30 minutes until OK. html.pvx-on draws a red frame; .pvx-badge stays at the bottom right. A click on a link to the launcher ends the preview for the tab.

## 3.94 Screens checked person by person (D-234, 7 Dec 2026)
- shortNm(name): the first word, or the first 2 when the first matches NM_PRE (a common first part). personName, the menu foot and rtWho use it; the server's personNm the same rule.
- sinceDay(at): relDay without "on"; every "since …" line uses it (waiting lines, client price tables).
- wAgeTxt(from): a wait in working days ("since today" at 0); the lines on Today, the With others ages and the COO's price card use it. ageTxt (calendar days) stays for O2S's last pull.
- vToday and the Approvals figures: the oldest wait is max wdays(since), in working days.
- matTable: To do = amber data, or (nutrient.edit, not material.save) certGap and not out of use.
- recBar(list, stN): fixBar with lead words; mine = myStep(v), the rest named by recStuck(v).who.

## 3.95 The open points closed (D-235, 7 Dec 2026)
- PL_RULED: Muhammad Ismail 5 lists; Shahid Saleem, Abkar Ali, Bilal Khan dropped.
- jobs: the PDF block (Issue a new PDF, lists ended) runs for every pricedoc.all holder, the administrator too; Renew (le) not for the administrator.
- certN and the QC Head's certificate job leave out materials out of use (isOutOf grade), as noCert and To do.
- prodFixBar: reds whose stuck recipe is not mine (pStuck(p).mine false) are named by who; the rest counted as a fix.
- vLists (Price list viewer): the tabs sorted lists first (Distributor, Dealer, Farmer Punjab, Farmer Sindh, Farmer Sindh credit, Website), then clients; sel = the picked tab, else the first with an issued PDF not ended (VPLX), else the first.

## 3.96 Only a price makes an issued list older (D-236, 7 Dec 2026)
- docSig(aud, data): the sorted pairs of each row's pack (when linked) and its prices (cur, ppack; the MRP printing list: mrp; rrp left out since the RRP is no longer printed), without names, so a renamed or moved row is no change and 2 packs that swap prices are. behind = the issued snapshot's docSig differs from today's.
- autoClientDoc: only when clientHasList(client) (a white label document with that client exists).
- No change keeps the number: applyRevision with no items calls extendListDocs (each audience of the list: extendDoc, else its first PDF); the client review and applyDueReviews call extendClientDoc. extendDoc(aud, client, till): latestDoc; if docBehind (prices differ from today) returns null so a new PDF is issued; else sets valid_till and snapshot.till, audit price_doc extend. Runs after the commit (txNotes), as autoListDocs.
- A farmer revision that changes a printed MRP no longer issues the dist and dealer lists again.
- RRP: FIELDS dist and dealer have no rrp; RETIRED keeps it for docFields(aud), used by pdf() so an older PDF that picked rrp reprints with it; notes(aud, data, picked) adds the RRP line only when picked has rrp.
- Price lists (page): white label clients with no document left out; History (PLH, plHist) reads /pricedocs/history.

## 3.97 The Printed MRP table (D-237, 7 Dec 2026)
- mrpLists(fed): today's farmer, dist and dealer rows with every waiting revision (proposed, or approved and not applied) laid over, derived as deriveList does.
- mrpFloor(G, packId): the pack's farmer prices (Punjab, Sindh, Sindh credit), list 2 with FED (from nsv), list 1 with FED, highest first, as mrpIssues judges them.
- mrpTable(): per farmer row with a packId: snc, worked (lib.workedMrp), workedNext (worked after the waiting prices, when it differs), mrp (lib.printMrp), floor and its word, pmrpBy, pmrpAt.
- POST /api/c2m/mrp/:packId: whole rupees above 0; the pack must have a farmer row; refused when a waiting farmer revision changes its pmrp; refused below the floor (names the prices and the lowest allowed, rounded up); refused when unchanged; else every farmer row of the pack gets pmrp, pmrpBy, pmrpAt, audit list_price printed_mrp, writeVer++.
- reviseList: a farmer revision with a pmrp value is refused (the grid column is read only). mrpBlock's message points to Printed MRP.
- Review (7 Dec 2026): mrpLists returns G (all waiting revisions laid over) with G.all = [today, each waiting revision alone, all together]; mrpFloor takes the highest of each price across G.all. mrpBlock reads the list rows FOR UPDATE. extendDoc(aud, client, till, by, from, cx): returns null (a new PDF is issued) when the PDF picked a RETIRED field, when it ended before the day before from, when docBehind, or when it is no longer the latest inside the transaction; cx caches the data docBehind reads. autoListDocs extends each audience first. History also lists a PDF still in force (valid_till null or within 12 months). PL.title('wl') adds "in force to <Till>" when Till is in a later month.

## 3.98 A higher MRP goes with its price (D-238, 8 Dec 2026)
- reviseList (farmer): an item of a row on the list with values.pmrp: refused when below the row's printed MRP (set on Printed MRP); dropped when equal; else kept, so it waits with the revision and applyRevision sets pmrp, pmrpBy (proposer), pmrpAt on approval. mrpBlock's refusal points to the same send.
- mrpTable: mrpNext = the pmrp of the pack once every waiting revision is in force, when it differs from today's.
- extendDoc: snapshot.ext += {on: today, till, was}; PL.pdf meta adds "Extended on" (last ext.on) after "Valid till" unless the copy is public.
- Review of D-238: reviseList reads the farmer row FOR UPDATE and refuses a pmrp not a whole rupee above 0; applyRevision applies a revision's pmrp only when above the MRP in force (keepMrp; both the row and a pack linked meanwhile). POST /lists/revisions/:id/withdraw withdraws every approved, not yet applied revision of the same bundle. listItems and LIST_SAFE leave out terms.

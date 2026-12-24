# 9. Formulas and business rules

Version 1.0.3 · 20 Oct 2026 · Owner: Yawar; Tahir rules · Rule: R-5h item 9 (D-20)
Changed on 1 Dec 2026 (D-198): F-25 judges after the list's freight on the list's target, as F-44.
Changed in 1.0.3 (20 Oct 2026; 1.0.2 went live on 20 Oct at 11:24): B-27 added (1 master list, D-87); B-26 changed: names to settle are O2S names only.
Changed in 1.0.2 (19 to 20 Oct 2026; 1.0.1 went live on its own on 19 Oct at 23:19): B-26 added (product names, D-85); 20 Oct 2026: B-26 changed after review.
Changed in 1.0.1 (19 Oct 2026): F-22 against each product's target (D-81); B-24 and B-25 added (D-80, D-83); the 5 points confirmed (D-84).
Changed in 1.0.0 (19 Oct 2026): F-23 to F-25 and B-19 to B-22 added (D-74 to D-79); thresholds: wl_budget_gp no longer used; the "above: check" points.
Changed in 0.9.3 (19 Oct 2026): F-22 and B-18 added (VAN brand list margin, D-73).
Changed in 0.9.2 (19 Oct 2026): B-17 added (D-68); F-07 and F-10 name FED only, F-10 takes FED from the setting; F-21 added; fed_pct in the limits (D-72).
Changed in 0.9.1 (3 independent reviews, 18 Oct 2026 night): F-12 counts a dated price from its date and the Rs a proposal adds from its effective date; F-13 judges the target on products with a target (gpT) and states 1 colour rule; F-19 adds the Method bar and keeps kg and L apart; B-13 to B-16 added (D-60 to D-64).
Changed in 0.9.1 (documentation review, 18 Oct 2026): F-12 and F-13 tests name what really runs (lib copies unused, I-31); B-07 wording (503, not "does not start"); B-08 proved by flow W-06; F-19, F-20, B-12 get owner, ruling and test; F-19 and F-20 details; stuck and revision due rules; test ids carry their suite where they clash.
Changed in 0.9.0: F-19 GP bridge, F-20 PO price against approved price, B-12 next move and stuck (D-54, D-57). No earlier formula changed.
Changed in 0.8.0: no formula or rule changed; place names only. The product page, Price (Cost and price by pack from 0.9.0), shows F-08 price for target on cost today and the gap to it, max(price for target - price, 0), per kg or L (D-47).
Changed in 0.7.0: B-11 added (D-44).
Changed in 0.6.0: F-04, F-06 and F-16 say when a pack is costed (D-40); F-11 measures from the approved cost and is checked again on approval (D-41); B-05 adds the packing bill; B-09 added (D-42, previous price on the last list sent); B-10 added (D-43). Proof of the 0.6.0 rules: C2M App/tests/fix06.test.js (Y-xx).
Changed in 0.4.0 and 0.5.0: every worked example now uses made-up figures (public repo); F-05 rate order per D-37 (base bands last); F-09 floor includes labour (D-36); F-13 flag wording; B-04 adds dated approvals; settings list matches migration 001 (9 rows); band values removed.
Changed in 0.3.0 and 0.3.1: F-15 Pakistan time added. F-17 marked as proved by flow test H-02. F-05 and F-16 per the labour and FOH ruling. New rules B-01 to B-03 listed.

Code: c2m-lib.js (formulas), c2m-engine.js (nutrients). Proof: C2M App/tests/lib.test.js (F-xx) and C2M App/tests/flow.test.js (letters); the tests stay on Tahir's PC, outside apps/c2m. Units: Rs; per kg, or per L when a product is sold per L. Rounding: stored to 4 decimals; shown to 2 (Rs per kg) or 0 (Rs totals). Owner of every formula: Yawar; ruled by Tahir unless stated.

All worked examples below are example figures. Product A, Product B, Material M, Material N, Client X and the Rs amounts are made up. The real figures are in Yawar's sheets and in C2M itself, never in this file.

| Id | Formula or rule | Worked example (example figures) | Ruling | Test |
|---|---|---|---|---|
| F-01 | Rate warning when abs(new - last) / last x 100 > rate_warn_pct (rise or drop) | Material N 400 to 4,000 warns; 400 to 436 (9%) does not | D-10 (13 to 14 Oct) | F-01 (lib), P-02 (flow) |
| F-02 | Materials = sum of qty x latest rate | Product A: 1 x 50 + 0.10 x 400 = 90.00 | 10 Oct | F-02 |
| F-03 | Recipe total = sum of qty; above 1 = loss carried; below 1 = water or solvent not listed | Product A 1.10; a liquid with water not listed 0.40 | 10 Oct | F-03 |
| F-04 | Packing per kg = sum of primary price x pieces / pack + sum of secondary price x pieces / (packs per outer x pack). Costed only with a bill of at least 1 item, every item priced above Rs 0, and a pack size above 0; a bulk product, or a client-packed pack with no bill, carries 0 (D-40) | Product A 10 kg: bag 100/10 + carton 200/(2 x 10) = 20.00; Product B 25 kg: bag 150/25 + inner 50/25 = 8.00 | D-19, D-40 | F-04, C-02, Y-01 |
| F-05 | Rate choice, per kind (labour, FOH): products listed on the rate, then product type, then rates Yawar added for all products, then the base bands (is_base). Within a level: more conditions first, then latest date, then narrower pack range, then newest | a rate Yawar adds for all liquids beats the liquid base bands; a liquid rate beats a plain all-products rate | D-04, D-25, D-37 | F-05, F-18 |
| F-06 | Cost = materials + packing + conversion + freight. Not costed (no cost shown, cost approval refused) while any part is missing: a material rate (a rate of Rs 0 counts as missing), the packing (F-04), or a labour or FOH rate (F-16) (D-40) | Today: Product A 90.00 + 20.00 + 20.00 + 0 = 130.00. If the approved cost came from Yawar's sheet with a different conversion, e.g. 90.00 + 20.00 + 30.00 = 140.00, the approved cost stays 140.00 until Yawar approves the re-approval item | 10 Oct; D-25; A-19; D-40 | F-06, B-01, Y-01, Y-02 |
| F-07 | Margin % = (net price - cost) / net price x 100; net price excludes FED (the only tax on VAN, D-72) | Product A PO 200.00: on 130.00 = 35.0%; on 140.00 = 30.0% | 10 Oct | F-07 |
| F-08 | Target price = cost / (1 - target %); from 1.0.0 a product with no target of its own uses the company GP target (D-75, B-20) | Product B cost 150.00 at 25% = 200.00 | 10 Oct | F-08 |
| F-09 | Contribution floor = materials + packing + freight + labour rate (FOH left out as fixed) | 90.00 + 20.00 + 0 + 4.00 = 114.00 | D-36 | F-09 |
| F-10 | O2S net price: FED-inclusive / (1 + FED %); FED % is the setting fed_pct, 5 (D-72); free line 0. Every pull works out every PO line again at the FED of that day (open orders, the PO checks); each truck's sales price uses the FED in force on its truck date (D-241, 21 Dec 2026; was: past POs too, I-38) | 210.00 with FED gives 200.00; at FED 6%, 212.00 gives 200.00 | O2S rule; Tahir 19 Oct 2026 (D-72) | F-10, O-01, fix092 K-04 |
| F-22 | VAN brand list margin: GP on a list = (price per pack without FED - cost today per kg or L before freight x pack size) / price per pack without FED x 100. If 2 or more rows of 1 list are linked to 1 pack, the first with a price is used. Distributor: price ex FED (now). Dealer: NSV ex FED, before the additional discount (nsv). Farmer: the farmer price / (1 + FED %). Colour against the product's GP target, its own else the company GP target (from 1.0.1, D-81; was the company ambition GP): below 0 red; more than 0.05 points under it amber; else green. Portfolio: against the targets weighted by sales (as F-23). A row marked not a C2M pack is left out (D-80). Owner: Yawar | Example figures: cost 1,400 a pack; distributor 1,360 gives -2.9% (red); dealer NSV 1,640 gives 14.6% (amber at an example 30% ambition); farmer 2,520 with FED is 2,400 without, 41.7% (green) | Tahir 19 Oct 2026: 1 target, the ambition GP; before freight; dealer before the additional discount; FED 5% the only tax (D-70, D-72, D-73) | van093 L-03, L-04 |
| F-21 | FED on VAN brand lists: distributor price with FED = price ex FED x (1 + FED %); Sindh price with FED = price x (1 + FED %) (D-202: no additional discount); every price typed and printed as a whole rupee (D-203, 1 Dec 2026: was 2 decimals; the with-FED figures are kept to 2 decimals and printed rounded to the rupee). A FED change approved by Tahir works these again on every row. A price list document prints the FED % it was issued with. Owner: Yawar | Price 1,000 at FED 5% gives 1,050.00; at 6%, 1,060.00 | Tahir 19 Oct 2026: FED 5% is the only tax on VAN, on every product and client (D-72) | fix06, fix092 K-02, K-03 |
| F-11 | Re-approval when abs(cost - last approved) / last approved x 100 > reapprove_pct (3% of the product's cost per kg). The item shows from = last approved cost, to = new cost, % = (to - from) / from x 100. On approval each pack is checked again; one now within reapprove_pct of its approved cost, or no longer fully costed, keeps its approved cost. A pack with no approved cost yet is not batched by a rate or packing price save; when another trigger touches it (e.g. a packing bill assigned) it joins the item as "first cost", approved without the % check (D-41) | 140.00 to 147.00 (+5%) needs re-approval; 100.00 to 102.90 (2.9%) does not; approved 120.00, cost 110.00 rising to 114.00: shown as 120.00 to 114.00, -5.0% | 10 Oct; R-5i 6; D-41 | F-11, P-04, Y-04 |
| F-12 | Locked ("short of target on open POs") = max(target price - PO price, 0) x open kg, per open PO line at its own price. Forward = new kg x (gap now x (1 - f) + gap at the next price x f), where new kg = expected kg - kg already on open POs (not below 0), gap = max(target price - price, 0), and f = the share of the forward months on or after the start of a price already approved for a later date (0 when none). Expected kg = budget kg a year / 12 x forward_months, shared across a product's packs by kg shipped; or the last 91 days' trucks scaled to forward_months. The Rs a proposal adds = (new price - price now) x new kg x the share of the forward months on or after its effective date, the same on the propose panel, the proposal card and Tahir's approval (kgFrom). FOC open lines are not counted. Code: exposure(), fracAfter(), kgFrom() in c2m.html | Product B: target price 200.00, PO price 190.00, open 10,000 kg: locked = 10.00 x 10,000 = Rs 100,000. A next price of 205.00 from 46 days ahead on a 3-month horizon (91 days): f = 0.5; on 20,000 new kg with a gap now of 10.00: forward = 20,000 x (10.00 x 0.5 + 0 x 0.5) = Rs 100,000 | D-15, D-27, D-62 | Not proved by a figure test (I-31); ui09 V-16 proves the panel follows the typed price |
| F-13 | Flags: below cost red; no target and no budget grey "no target"; the target test uses gpT, the GP of only the customer's products that have a target, against their sales-weighted target: gap > red_gap_pts and Rs gap (gap x the sales of those products) > red_share_pct % of all white label sales in the period red "below target, large Rs gap"; gap > red_gap_pts with a small Rs gap amber "N pts below target, small Rs"; any other shortfall amber "slightly below target"; below budget amber. Colour rule on every screen: red = below cost, below floor or a red customer; amber = below target; green = on target | Client X: product A, target 25%, Rs 10M sales at 20% GP; product B, no target, Rs 40M at 40%. All products: 36% GP. gpT = 20% against 25%: 5 pts below on Rs 10M = Rs 0.5M. With Rs 130M of white label sales in the period, 1% is Rs 1.3M, so amber "5.0 pts below target, small Rs" (before 0.9.1 this client showed green at 36% against 25%). The same 5 pts on Rs 40M of targeted sales (Rs 2.0M) would be red | D-17, D-31, D-62, D-65 | Not proved by a figure test (I-31); ui09 V-06 checks the chips and rows Push 7g (D-169, 10 Nov 2026): the Rs test is gone; red = below cost or more than red_gap_pts short. |
| F-14 | Recipe chain draft, review, endorse, cost, approved; resend returns to the step that sent it back | | D-08, R-5i 1 | F-14, R-06 |
| F-15 | Pakistan time: every date and time C2M writes is Asia/Karachi (UTC+5, no daylight saving) | 20:30 UTC on 15 Oct is 16 Oct in Pakistan | 0.2.0 review fix | F-15 |
| F-16 | Conversion per kg = labour rate picked + FOH rate picked. Both must be found and above Rs 0, or the pack is not costed (D-40; Rs 0: Tahir 18 Oct) | Product A 4.00 + 16.00 = 20.00 | D-25, D-40 | F-16, Y-02 |
| F-17 | Nutrient % in product = sum of qty x % over nutrient inputs; non-nutrient inputs add 0 but count in weight; a blank field makes the analysis incomplete; an unclassified input is listed | A recipe with talc lists it as a non-nutrient input with its kg | D-23, R-5i 4a | H-02 (flow test, not a lib test) |

## 0.9.0 report and Today rules (owner: Yawar for F-19 and F-20, Tahir for B-12; ruled by Tahir 18 Oct 2026, D-54, D-57; code c2m.html bridge(), poCheck(), nextMove(), wdays())

| Id | Rule | Formula or order | Example (example figures) | Ruling | Test |
|---|---|---|---|---|---|
| F-19 | GP bridge, month B against month A (the month before) | Each pack and buyer counts as 1 line (a VAN pack sold to many buyers counts once per buyer). White label by default; chips for VAN brand and all. On lines sold in both months: Price = Σ (price B − price A) × kg B; Cost = Σ (restated cost A − restated cost B) × kg B, where restated = a truck costed on Yawar's 13 Oct sheet recosted with today's labour and FOH (other trucks keep their approved cost); Method = Σ (cost A − cost B) × kg B − Cost: the change of conversion basis to the bands plus any labour or FOH rate change since the sheet, not a material or packing change (shown only when not 0; D-35); Volume = Σ over kg and over L of (total B − total A) × GP per unit A; Mix = Σ over kg and over L of Σ (share B − share A) × total B × GP per unit A of the pack. New and lost = GP B of packs sold only in B − GP A of packs sold only in A. GP A + the parts = GP B within Rs 1, or the report does not show. Only costed trucks; the open month is not used | 1 pack, A: 100 kg at 50 cost 40, B: 120 kg at 52 cost 41, no method change: Price 240, Cost −120, Volume 200, Mix 0, Method 0; GP 1,000 to 1,320 | D-57, D-62 | ui09 V-11, V-18 |
| F-20 | PO price against approved price | Approved = the approved price in force on the PO's received date (the same rule as the server's inForce: latest start on or before the date, not ended). Gap per line = max(approved − price on PO, 0) × ordered kg. FOC lines (price 0) and VAN brand lines are left out; a line not placed on a client pack shows as such. The approved prices include those a newer price ended. Period: this month (default), last month or FY to date | approved 180, on PO 176, 10,000 kg: gap 40,000 | D-57 | ui09 V-11, V-15 |
| B-12 | Next move and stuck | Next move: the first approval, in the order recipe and cost steps, prices, re-approvals and list revisions, threshold and target changes, oldest first; else the first red item, else the first job, by priority and then oldest (full priority list in 03, 3.15). Stuck: waiting more than 2 working days, counting Monday to Saturday less public holidays (B-77) | step on Thursday, today Monday: 3 working days (Fri, Sat, Mon), stuck | D-54 | ui09 V-03, V-04 |

## 1.0.0 formulas (owner: Yawar; ruled by Tahir 19 Oct 2026, D-75, D-77, D-78, D-79; version 1.0.0; code c2m.html nmSum, ncpRows, ncpVan)

| Id | Formula | Units and rounding | Worked example (example figures) | Ruling | Test |
|---|---|---|---|---|---|
| F-23 | Margin sums for a group of trucks: Sales = sum(qty x price); Cost = sum(qty x cost on the truck's date) (restated: cost today); GP = Sales - Cost; GP % = GP / Sales x 100 (never an average of %); Target % = sum(target % x truck sales) / Sales; Against target Rs = GP - sum(target % / 100 x truck sales) | Rs, rounded to whole Rs on screen; % to 1 place | 2 trucks: 100 kg at 50 with cost 40 (target 20%), 200 kg at 60 with cost 45 (target 25%): Sales 17,000; Cost 13,000; GP 4,000; GP 23.5%; Target 23.5%; against target 4,000 - (1,000 + 3,000) = 0 | D-79 | c2m100 T-04, T-05, T-06 |
| F-24 | Client price: GP % = (price - cost today) / price x 100; price for target = cost today / (1 - target %); new GP % on a typed price the same way | Rs per kg or L to 2 places; % to 1 place | cost 80, target 20%: price for target 100.00; typed 110: new GP 27.3% | D-78 | c2m100 T-08, T-09 |
| F-25 | VAN brand price grid: cost per pack = (cost today - freight) x pack size; GP % on each list = (price ex FED - cost per pack - the list's freight x pack size) / price ex FED x 100, judged on the list's own target, as F-44 (changed 1 Dec 2026, D-198: was before the list's freight, on the product's target; not judged while the list's target or freight is not set); distributor price is ex FED; dealer NSV is ex FED, before the additional discount; farmer price ex FED = price / (1 + FED %) | Rs per pack; % to 1 place | cost 40 per kg, freight 2, 25 kg: 950 per pack; farmer price 1,575 with FED 5%: 1,500 ex FED; GP 36.7% | D-77, D-72 | c2m100 T-10 |

## Business rules with a test

| Id | Rule | Owner | Ruling | Test |
|---|---|---|---|---|
| B-19 | Buyer line: category from O2S on each PO; white label clients, distributors and dealers named; COBO and VGreen 1 line each; farmers under the farmer list each sale was picked on, never named (D-159; was pooled as "Farmers and other"); any other channel "Other sales" | Tahir | D-74, D-159 | lib J-01; c2m100 T-01, T-07 |
| B-20 | Every product has a GP target: its own, else the company GP target | Tahir | D-75 | lib J-02; c2m100 T-03 |
| B-21 | Red: below cost, or more than red_gap_pts (2) short of target; amber: short within that; the same rule on every screen, Margin and Approvals included. The Rs test (red_share_pct) was dropped on 10 Nov 2026 | Tahir | D-79, D-168, D-169 | p23 |
| B-26 | 1 name per VAN brand product (D-85): a linked list row carries the official name and the pack as size and unit (1 L, 25 kg; the farmer list in the name); an unlinked row has its first name back; an official name is the trade name only, with no pack size in it, and may be shared by products whose pack sizes differ (Tahir, 20 Oct 2026); a name or O2S spelling is never a name of another VAN brand product with a pack size in common; the name before a rename stays as a spelling when O2S trucks or an unlinked list row use it; a list row whose size can be read is offered only packs of that size and unit; packs under 1 L or 1 kg are written 500 ml, 250 g (D-86); a product goes out of use only with no list row linked to it (D-86); a change that moves O2S trucks is shown (trucks, Rs, first date) and saved only with the counts seen; spellings together at most 120 characters, no sign \|; Tahir and Yawar both edit, no approval, every change logged with the name before; C2M never changes O2S | Tahir | D-85 | c2m102 X-01 to X-11 |
| B-27 | 1 master list (D-87): every row of the 3 lists belongs to a master pack and prints under its official name and pack, products A to Z, packs small to large. Carried over once: a name is matched on its official name or spellings, else loosely (no %, no words in brackets), else by spec and pack size, else by the product it was linked to; 1 pick per name for every list; 1 row per pack per list; rows not carried kept read only and never printed; each row that would leave is chosen, never by default; the description is C2M's | Tahir, 20 Oct 2026 | D-87, D-88 | c2m103 M-01 to M-05, M-08, M-10 |
| B-28 | A pack comes off a list when Tahir or Yawar takes it off, with a reason, no approval (1 or more lists of 1 pack at once); a price moves to another pack with no approval and the other is told; a pack coming back brings the prices it left with; never while a revision with Tahir or waiting holds the row; it is kept read only with its prices; a row off a list is never printed, priced, revised, linked or taken off twice | Tahir, 20 Oct 2026 | D-88 | c2m103 M-09 |
| B-24 | A VAN brand list row of a product C2M does not cost is marked "not a C2M pack" by Yawar only, with no approval; a linked row, a row that names a C2M VAN pack (name, size and unit, as B-18; a row with no size in it: its name equal to a C2M VAN product) or a row a waiting revision adds cannot be marked; a pack cannot be added to a list where a marked row names it; Undo waits while a revision adds a pack to that list; Tahir's panel for a revision that adds a row lists the marked rows; the mark is audited with who and when, and is taken out by Undo or by linking the row; a marked row is not counted as not linked (so it does not block an added pack, I-43), is never suggested a pack and is left out of the VAN brand list margin; it stays on its list and prints | Tahir | D-80 | c2m101 W-01 to W-04, W-06, W-07 |
| B-25 | Margin names each client or buyer line that has trucks in the period and group shown but none with a cost (approved on its date, or today with the restated switch), saying whether they have no cost or match no C2M pack, and each line partly left out with its truck counts, in 1 line, with no figures | Tahir | D-83 | c2m101 W-05 |
| B-23 | A new price for a white label pack closes every older sent-back price of that pack, and a new revision of a list every older sent-back revision of it (status replaced, logged); a sent-back price's valid-till date is kept on the new price sent from Client prices | Tahir | D-78, D-77 | c2m100 T-17, T-18 |
| B-22 | A list revision may add a row only for a VAN brand pack not yet linked on that list, with a price above 0, and only when every row of that list is linked to its pack; a pack waiting to be added cannot be linked to a row of that list meanwhile; if a row of the list is linked to the pack by the time it applies, that row takes the prices instead of a new row (so no pack is entered twice by these routes); an added distributor row counts as never sent (no previous price). The farmer list names the pack in the product column. A link that would put a 2nd row of a list on 1 pack is refused (D-77); a pair made before 1.0.0 is still shown and flagged, and blocks adds to that list until corrected. A list with a revision with Tahir, or approved and waiting for its date, takes no new prices in the grid | Tahir | D-77 | c2m100 T-02, T-13 |
| B-01 | The move to the bands is not loaded as approved. The 13 Oct approved cost is Yawar's sheet; packs moving over 3% wait in 1 re-approval item for white label (a second item holds the VAN brand packs, D-44). An empty "approve ticked" is refused | Yawar | D-25, A-19 | B-01 |
| B-02 | A KAM never receives cost, margin or ungranted columns; settings and cost documents stay with Yawar and Tahir | Tahir | R-2 People and rights | B-02, A-04, G-03 |
| B-03 | Labour and FOH rates: no future dates; pack range checked; a list rate keeps its form filter; the last rate of a kind cannot be retired | Yawar | D-25 | B-03 |
| B-04 | 1 price waiting for Tahir per pack; 1 revision waiting per list; 1 approved price waiting for its date per pack (a newer approval cancels the older); 1 approved revision waiting for its date per list (a new revision is refused until it applies or is withdrawn) | Yawar, Tahir | D-22, D-28, D-34 | flow G-04, V-01, V-02, W-01, W-02 |
| B-05 | Cost approval needs a rate for every material, a labour and a FOH rate for every pack, and for every VAN-packed pack a packing bill with at least 1 item, every item priced above Rs 0, and a pack size above 0; the refusal names the pack and what is missing | Yawar | D-25, D-40 | R-07, B-03, Y-01 |
| B-06 | Reprocessed products take the solid reprocessed band; the floor includes labour | Yawar | D-30, D-36 | flow V-03, lib F-09 |
| B-07 | Without the platform pool (or pdq and auth) C2M answers 503 with the reason and the platform keeps running; dates must come back as text | Tahir | D-21 | flow W-03 |
| B-08 | 1 open target request per product | Yawar | D-06 | flow S-02 (the request), flow W-06 (2 quick clicks open only 1 request) |
| B-09 | Distributor list: the previous price is the price on the last distributor list issued (until C2M issues one, the list loaded from Yawar); % change = (now - previous) / previous x 100; no previous price prints "new" and "New price"; no price prints a blank change and reason. A dealer discount is typed as % and stored as a fraction, also on revise and resend (5% is stored 0.05) | Yawar | D-28, D-42 | Y-05, Y-06 |
| B-10 | Approving a re-approval approves today's cost, even when it moved after the item was shown; the change record keeps both figures. A pack now within reapprove_pct of its approved cost, or not fully costed, is left on its approved cost | Yawar | D-41, D-43 | P-04, Y-04 |
| B-11 | VAN brand: 1 product per pack with 1 cost in every channel; any non white label O2S line matches on brand and pack (other O2S spellings in o2s_brand); the sale keeps the buyer, channel and region; no per-pack price proposal | Yawar | D-44 | van07 Z-01 to Z-08 |
| B-13 | A truck counts as sold only with its O2S gate pass date (approvedDate); a truck still loading is not copied. FOC lines (price 0) are kept out of sales, GP and open POs and listed on their own with their cost. A pack whose approved price ended with none in force has no price | Yawar | D-60, D-62 (ruling 14, 14b, 3) | fix091 N-01, N-03, N-04 |
| B-14 | Approve ticked only: the packs not ticked go into a new open item "Left open from item N" (those still beyond reapprove_pct, or with no approved cost) | Yawar | D-61 | fix091 N-02 |
| B-15 | The person who proposed a price, list revision, setting or target cannot approve it (403); refusing your own request is allowed. Every labour or FOH rate added or retired, packing bill changed or given to a pack, product type or reprocessed change puts a notice on Tahir's Today with the packs moved | Tahir | D-63 (ruling 19, ruling 12) | fix091 N-02, N-05 |
| B-16 | The rate check needs a purchase register rate (digits above 0) for each of the 15 materials with the most Rs in the month; the tie to the books needs ERP sales and COGS above 0; the server works out and keeps C2M's own sales and COGS for the month (FOC cost apart). A solid recipe adding to below 0.98 or above 1.20 kg per kg shows a check box before its cost is approved | Tahir (rate check), Yawar (tie, recipe) | D-64 (D-18, ruling 9) | flow (rate check), fix091 N-07 |
| B-18 | A VAN brand list row is in the VAN brand list margin only once Yawar has linked it to a VAN brand pack; C2M suggests a pack only where the name (size taken out), the size and the unit (kg or L) agree, and marks it "suggested: check"; Save sends and counts every suggestion shown; only Yawar links, only to a VAN brand pack; each link and unlink is audited. Owner: Yawar; Tahir rules | D-70, D-73 | van093 L-01, L-02, L-05, L-06 |
| B-17 | State of a white label pack at today's price (Prices, By customer): not costed grey; no price red ("costed, no price", or "no price, with Tahir", "no price, Rs X from date", "price ended date"); price below the contribution floor red "below floor" (checked first: the floor is below cost, so it is the worse case); GP on cost today below 0 red "below cost"; no target grey; GP below target by more than 0.05 pts amber "below target"; else green "on target". Sorted red, amber, grey, green; All clients first. The product page uses the same rule (packState calls it). The average row is trucks shipped in the period chosen on Margin, at cost today. Example figures: price 180.00, cost today 146.20, floor 132.20, target 27%: GP 18.8%, amber "below target" | Yawar | D-68, D-65, F-13 | ui09 V-19 |

## Limits and thresholds (Setup, Settings and targets; owner: Yawar proposes, Tahir approves; D-18)
Need Tahir's approval: rate_warn_pct 10 · reapprove_pct 3 · red_share_pct 1 (no longer used from push 7g, D-169; hidden in Company settings) · red_gap_pts 2 · forward_months 3 · fed_pct 5 (added by the first load; above 0 and below 100; D-72).
Need Tahir's approval from 1.0.0: budget_gp (the company GP target, the target of any product with none, D-75; set in code, no SQL). Notice to Tahir: ambition_gp · conv_budget_month; wl_budget_gp is no longer used (1.0.0, D-75). "Above: check" on Client prices: more than 5 points over target (constant ABOVE_PTS in c2m.html; to confirm, I-39). They start at 0 in migration 001 and are set by the first load from the budget.
Bands: the base bands (Rs per kg, set by Yawar; loaded at first load), from 13 Oct (A-15, D-38): solid not reprocessed; solid reprocessed; liquid packs 10 L and above; liquid packs below 10 L. Each is split into a labour rate and a FOH rate.
Other fixed rules: any waiting item more than 2 working days, Monday to Saturday less the public holidays (B-77), is "stuck" (D-54; Tahir's "Recipe stuck" job, D-33); a time-based client's price is due for revision when it started 30 or more days ago, or has no start date; the O2S pull lock frees after 10 minutes; the GP bridge refuses to show when its parts miss the change by more than Rs 1 (F-19).
Test ids: lib tests share the F- ids of this file; flow tests use letters (A-, B-, D-, I-, V-, W- clash with other ids in these documents), so a test is named with its suite where it could be mistaken (flow V-01 is not ui09 V-01).

## Piece 3: rate order with the variant (owner: Yawar; Tahir ruled 21 Oct 2026, D-95, D-98; code c2m-lib pickConversionRule, c2m-engine recipeOwner and packCost)

A pack takes 1 labour rate and 1 FOH rate, each the first match of these levels: (1) the client's pack (a rate listing the product, with its pack range and form); (2) the variant of the product; (3) its product type; (4) a rate for all products, then the base bands. A rate set for a variant is used only for that variant: it never reaches the type or general level, and a pack with another variant ignores it. Inside a level the more specific rate wins, as before. B-rule: a product that follows a VAN product takes that product's approved recipe, so materials = the followed recipe at today's rates; packing = its own bill; conversion = its own labour and FOH by the order above; freight as before. Its approved cost is its own: new versions are written when the followed recipe is approved (for fully costed packs) and when the CFO presses Approve cost on it. A pack's size has at most 3 decimals; a liquid is sold per L, a solid per kg.
| F-26 | Packing item bought per kg (26 Oct 2026, D-119) | Price per piece = Rs per kg / pieces in 1 kg, kept to 4 decimals; then as every primary line: price per piece x pieces / pack size. Carton (secondary): price x pieces / (packs per carton x pack size) | (860 / 29) = 29.6552 per piece; / 25 kg = 1.1862 per kg. Carton 160 / (4 x 3 L) = 13.33 per L | D-119 | fix08.test |
| F-27 | Cost on a truck's date (26 Oct 2026, D-120) | The last approved cost version whose valid_from date is before the truck's date; with none, the first version | Versions 1 Oct (10) and 20 Oct (20): truck 20 Oct uses 10, truck 21 Oct uses 20, truck 15 Sep uses 10 | D-120 | fix08.test |
| F-28 | Target change effect shown to Yawar and Tahir (D-119) | Over the product's FY trucks with a cost: Rs short = sales x target / 100 - GP, now and with the new target (company target when "company") | Sales Rs 10M, GP Rs 2.2M: at 25% short Rs 300,000; at 20% Rs 200,000 above target | D-119 | fix08ui |
| F-29 | Printed MRP (D-122) | base = Sindh credit price with FED per pack, or with none the higher of Punjab and Sindh; MRP = ceiling(base / 50) x 50 | 1,234 -> 1,250; 4,800 -> 4,800; 1,251 -> 1,300; no credit, Punjab 2,610: 2,650 | D-122 | fix09.test |
| B-30 | Prices above the printed MRP (D-122) | Farmer Punjab, Farmer Sindh, Dealer FRP, Dealer net with FED, Distributor price with FED, Dealer and Distributor Recommended MRP; each named with its MRP on Approvals and Margin | Punjab 1,300 against MRP 1,250 is named | D-122 | fix09.test |
| F-30 | Approved price for a truck (26 Oct 2026, D-124) | For a client product: the approved price of the pack whose start is on or before the day the truck's PO came in and whose end, if any, is on or after it; with 2, the later start (as the PO price report, F-20). VAN brand packs: none per pack (priced on the lists). A PO price that differs by more than Rs 0.005 is marked, with the gap. Used only to show; GP still uses the PO price. |
| F-31 | Cost parts of a truck (D-124) | materials + packing + conversion + freight of the cost version approved on the truck date (F-27) = that truck's cost per kg or L. Restated view: today's parts. |

## Yawar's feedback (owner: Tahir; D-139, D-140, 30 Oct 2026; code c2m-routes "Yawar's feedback", c2m-engine approvedVersion)
| Rule | Says | Decision | Test |
|---|---|---|---|
| B-30 | An entry is deleted only when nothing uses it, with a reason; its values go to the change record first. Approved prices, old recipe versions, approved costs and trucks are never deleted; an approved recipe is deleted only under B-80 (D-184, 23 Nov 2026) | D-139, D-184 | yw1 Y-03 to Y-08, Y-12; yw2 YU-04 |
| B-31 | An entry in use is taken out of use instead: hidden from forms and pickers, kept in every approved cost, put back from its row | D-139 | yw1 Y-03, Y-07; yw2 YU-05 |
| B-32 | Edit never rewrites a cost: a new rate, packing price, labour or FOH Rs or freight Rs is a new dated entry; the re-approval % applies as before | D-139 | yw1 Y-06b; yw2 YU-06 |
| B-33 | Only the Default recipe sets cost, price for target and margin. Another approved recipe writes no cost | D-140 | yw1 Y-09 |
| B-34 | Make default writes a new approved cost for every pack of the product and its followers from that moment; trucks dated the next day on carry it (costOnDate) | D-140 | yw1 Y-11; yw2 YU-08 |
| B-35 | A variant name is never a pack size (a number with kg, g, L or ml) | D-138 | yw1 Y-02; yw2 YU-03 |

## 4 Nov 2026 (D-145)
| ID | Rule | Detail |
|---|---|---|
| F-20, F-30 (changed) | PO checked by its time | A PO line, and a truck through its PO, is checked against the approved price in force when the PO was entered. A price approved on the PO's own date counts only if it was approved at or before the PO's entry time (c2m_o2s_po_line.entered_at); with no entry time (older orders, or before migration 008) it does not count, and the price in force the day before is used. Example: Rs 180 in force; Rs 190 approved at 15:00 on 4 Nov; a PO entered at 09:00 on 4 Nov at Rs 180 is not below the approved price; a PO entered at 16:00 at Rs 180 is Rs 10 below. Code: c2m.html priceOn, priceCounts; lib.priceCountsForPo. A price still starts the day it is approved for everything else. |
| F-11 (changed) | Missing re-approval % | When reapprove_pct is missing or not a number, 3 is used (lib.REAPPROVE_DEFAULT); a missing setting never switches re-approval off. |
| F-23 (changed) | Targets of 0 | A product target of 0 or less is no target: it takes the company GP target (lib.targetOr), the same on the server and the page. |
| F-23 (Client prices header) | GP with no expected kg | When no pack has expected kg, the header GP is the GP on 1 kg or L of each pack, weighted by price: sum(price - cost) / sum(price) x 100, never an average of %. |
| F-31 | Freight in force | The freight per kg for a Dealer or Farmer product is the latest rate for its segment and region dated today or earlier (Pakistan date); a rate dated ahead waits. A freight save batches packs of that segment and region that moved past the re-approval % (as every cost input). Which products carry freight is unchanged (I-25 open). |
| B-34 | Daily O2S pull | C2M pulls O2S by itself once a day at about 06:00 Pakistan time, and once 3 minutes after the server starts when the last finished pull is 20 hours old or more. It uses the same claim as Pull now, so only 1 pull runs at a time; a pull already running is left alone. Checked every 15 minutes; a failed pull is tried again at the next check. |
| B-12 (label) | Stuck label | The stuck label on Approvals counts working days (Monday to Saturday, less public holidays, B-77), the same days the stuck rule counts: "Stuck 13 working days". |

## 4 Nov 2026 (D-146)
| ID | Rule | Detail |
|---|---|---|
| F-32 | VAN brand PO against its price list | For each VAN brand PO line (not white label, not FOC) dated 11 Oct 2026 or later: pick the list by channel and region (Distributor in Sindh: list 2, Distributor and dealer, Sindh (D-205, 1 Dec 2026); any other distributor: list 1, Distributor and dealer. Dealer in Punjab: list 1. Dealer in Sindh: list 2, its 1 price (D-202: no additional discount). COBO: farmer list, Sindh cash column, always. VGreen: farmer list, Punjab column. Farmer PO: farmer list by the PO's region: Punjab column; in Sindh the Sindh cash column when the payment terms are Advance or COD, the Sindh credit column when they are a number of days; a dealer or farmer outside Punjab and Sindh as Punjab; a Sindh farmer with no payment terms Sindh cash; a region C2M cannot read: not checked) Take that list as it stood on the PO date: today's rows, with each applied list revision dated after the PO date undone by its "from" values (newest first), a row a later revision added left out (a row put back from the taken-off list stays), and a row taken off the list after the PO date put back (a duplicate dropped at the carry-over never). A revision dated on the PO date counts by the PO's time, as F-30: only if approved at or before the PO was entered. The row is the one linked to the PO's pack, else the row that names the pack (name, size and unit). PO price per pack = net price per kg or L x pack size, ex FED for the distributor and dealer lists, for the farmer list (which includes FED) the full price the buyer pays: x (1 + FED %) when the PO charges FED (O2S FED Inclusive or Exclusive), as entered when it charges none (FED None or empty). FED % is today's setting. Difference % = (PO price - list price) / list price x 100. Within 1% either way = at list price; above that = above list; below = below list. No row, or no price in its column = not on its list. A client's own pack on a VAN brand PO = cost only (GP % on its cost on the PO date shown). Code: c2m-pricecheck.js (check, listFor, rowsOnDate). |
| B-36 | The check never blocks | The price check marks only. It never blocks a PO, never changes a price and never changes Margin: sales still count at the price O2S entered (F-10). |

## 5 Nov 2026 (D-147)
| ID | Rule | Detail |
|---|---|---|
| B-37 | No empty figure is saved as 0 | Settings and month-end actual labour and FOH take digits only; an empty box is refused, and 0 is saved only when typed. |
| B-38 | 1 labour and 1 FOH rate per set of products | A new labour or FOH rate for exactly the same products as an active one is refused; the old one is changed with Edit (it retires and replaces it). |
| F-31 (changed) | Freight region | A freight rate's region matches a client's region with capitals and spaces ignored; a saved region takes the spelling already in use by clients or freight rows. |

## 5 Nov 2026 (D-148)
| ID | Rule | Detail |
|---|---|---|
| B-39 | Effect before saving | A packing price, packing bill, labour, FOH or freight change shows, before it is saved, the packs whose cost would move more than the re-approval % (setting reapprove_pct, default 3). The check runs the real save and undoes it, so the figures are the ones the save would make. |

## 5 Nov 2026 (D-149)
| ID | Rule | Detail |
|---|---|---|
| B-40 | Monday is cost day | A material, packing price, packing bill or freight change saved on a Monday (Pakistan time) goes in at once; saved Tuesday to Sunday it goes in at Monday 00:00. A first cost goes in at once. Urgent: a reason and the COO's approval. Labour and FOH are reviewed monthly, outside this rule. |
| B-41 | Correct within 1 hour | The person who saved a cost change that went in can correct its figure within 1 hour, with the effect shown first; the correction is a new save on the same day, logged. After the hour: a change for Monday, or urgent. |

## 5 Nov 2026 (D-150)
| ID | Rule | Detail |
|---|---|---|
| F-33 | Labour and FOH per kg | Labour per kg or L = the labour rate the product is on (Low unless moved); FOH per kg or L = the FOH rate it is on. Conversion = labour + FOH. All packs of a product share them. A rate not filled or Rs 0 is missing: the pack is not costed (I-20). Replaces the bands and special rates (D-27 onward) from migration 011. |
| B-42 | From the day saved | A rate change or a product's move is in force from the day it is saved; trucks already shipped keep the cost in force when they shipped. |
| B-43 | Go-live is free | Until 30 Nov 2026 the first figure of a rate and a product's first move need no re-approval. When all the rates are filled, each pack's cost that day becomes its approved cost once (cause "Switch to Low and High"). From 1 Dec every change and every move sends packs over the re-approval % to re-approval and tells the COO. |
| B-44 | Monthly certificate | By the 5th, the CFO certifies the month before, starting with the month of the switch: No change or Changed. Reminded on Approvals from the 1st; overdue after the 5th. Once certified a month is not overwritten. |

## 5 Nov 2026 (D-151)
| ID | Rule | Detail |
|---|---|---|
| B-45 | Bill picks its packs | A packing bill lists its packs. A pack with no bill gets it at once; a pack moved from another bill waits for Monday (B-40). A pack's first bill sends no re-approval unless it has no approved cost yet. |
| F-31 (changed) | Freight region | Picked from the regions on clients and freight rows (R13); a region on neither is refused. |

## 5 Nov 2026 (D-152)
| ID | Rule | Detail |
|---|---|---|
| B-46 | Price cycle (R33) | A client price or VAN list revision takes effect on a Monday. Approved after its Monday: the next Monday. Urgent, with a reason, the day Tahir approves it. |
| F-34 | Projected price (R36) | Cost today ÷ (1 − target GP %), Rs per kg or L, shown with 2 decimals. |
| F-35 | Brand margin, FY to date | Sales = Σ kg × PO price of trucks since 1 July; GP % = Σ kg × (price − cost) ÷ Σ kg × price over trucks with a cost. |

## 5 Nov 2026 (D-153)
| ID | Rule | Detail |
|---|---|---|
| F-36 | GP after freight, VAN list | (list price without FED − cost per pack − freight per pack) ÷ list price without FED. Freight per pack = the list's Rs per kg × pack size. Dealer, Sindh: NSV before the additional discount (R40). Farmer lists: price ÷ (1 + FED %). |
| F-37 | Price for target, VAN list | (cost + freight) ÷ (1 − list target), × (1 + FED %) on a farmer list, rounded up to the next whole rupee (R41). |
| B-47 | Which target on a list | The list's target judges every pack on that list (R39). Products no longer shows a standard margin (Tahir, 20 Nov 2026, push 10c). |
| B-48 | List target and freight | Set by the CFO with a reason, approved by the COO, the first figures too (R42). Until both are set: GP shown before freight, no pack judged, no price for target. Changed only on the list's page (not Setup, Settings). A pack sold per L: freight per L = the Rs per kg figure. |

## 6 Nov 2026 (D-154)
| ID | Rule | Detail |
|---|---|---|
| F-38 | Labour and FOH charged | Σ kg made × the rate its product is on that day (R43); stock for no brand: the base product's rate, or Low when its products differ. The base is O2S's base name, matched to C2M products through O2S's product master (D-155). Before Low and High exist, "Low" is the lowest of its products' rates (D-156). Kg made in the month of the first rate, before its day, is charged at that day's rates (R47, D-156). |
| F-39 | Under or over charged | Actual less charged: more than 0 is under charged (−), less than 0 over charged (+). Margin: company GP after it = (GP − (actual less charged)) ÷ sales, for the month; pack GP unchanged (R44). |
| F-40 | VAN brand list freight in Margin | Cost per kg of a VAN brand sale + its list's freight Rs per kg (lf_ setting as set today); the list picked by the price check's rule (R46); no list: none, named. |
| B-49 | Month lock | After actuals, tie to the books and the COO check; COO only; reopen with a reason; a locked month's actuals and checks cannot change; Margin compares today's sales and cost (without list freight) with the lock (R45). |

## 6 Nov 2026 (D-157)
| ID | Rule | Detail |
|---|---|---|
| F-41 | Against target Rs (Margin by client and brand) | GP Rs − target % × sales Rs, summed over the trucks that are judged; target per truck (R55, also on the Margin page): white label, its product's target GP (else the company target); VAN brand, the target of the price list the sale was on (lt_ setting of its list); a VAN brand sale with no list, or on a list with no target set, is not judged and is left out of target and against target. Target % of a group = target Rs ÷ judged sales. GP % on a total = total GP ÷ total sales. |
| F-42 | GP at its start (Price history) | (price − the pack's approved cost in force on the price's first day) ÷ price × 100; the cost in force is the newest approved before that day, else the pack's first approved cost (as Margin), marked "on its first cost, approved later". Below target: more than 0.05 points under the product's target. |
| F-43 | Last per pack (Cost history) | Each pack's newest approved cost in the dates; change = (that total − the cost before the dates) ÷ the cost before the dates, where the cost before the dates is the previous cost of the pack's earliest approval in the dates. |
| F-44 | VAN brand list margin after freight | GP = (list price per pack without FED − cost per pack before freight − the list's freight Rs per kg or L × pack size) ÷ list price per pack without FED; judged on the list's own target (lt_ setting); freight not set: not judged; the same function as the price lists (lcJudge). Replaces F-22's "before freight". |
| B-50 | Report downloads | The ticked rows shown, else every row shown; only the columns shown; the total row only when nothing is ticked. Every report opens on the current month (R49); "This year" is the financial year from 1 July. |

## 6 Nov 2026 (D-158)
| ID | Rule | Detail |
|---|---|---|
| F-45 | Totals in Your own report | A total or group row adds kg (kg and L together, as "Kg or L"), Rs (sales, cost, GP, against target, short of target, labour and FOH charged) and the count of rows. GP % = the row's GP ÷ its sales × 100, never an average of the rows' %. Target % = target Rs ÷ judged sales (nmSum, R55). Price, cost and each part per kg on a total = Rs ÷ kg (weighted by kg). A change %, a rate, a list price or a date is never added: those columns are not shown on group rows. Sales totals use Margin's own sums, so they equal Margin for the same dates. |
| F-46 | Short of target Rs (Open POs) | Per open line: the larger of 0 and (target % × sales Rs − GP Rs), at today's cost (VAN brand after its list's freight); added over the lines; a line not judged (no target) adds nothing. |
| F-47 | Rate change % (Rates) | (now − was) ÷ was × 100 for the same item (material grade, packing item, labour or FOH rate by name, freight segment and region), 2 decimals; the first rate of an item has no change. |
| B-51 | Saved reports | Kept for the person who saved them; only the recipe (data set, dates, columns in order, filters, show, group by), never the figures; opening builds it again on today's data. 1 name once per person; saving over needs the person to press Save over it. |

## 7 Nov 2026 (D-159)
| ID | Rule | Detail |
|---|---|---|
| B-52 | Farmer list lines (R56) | Farmers are not clients. A farmer sale (O2S channel Farmer) is grouped under the farmer price list it was picked on: Farmer list, Punjab (lkey farmer_pb); Farmer list, Sindh cash (farmer_sn); Farmer list, Sindh credit (farmer_snc). Each line's GP = sales − cost after its list's freight; target = that list's target (lt_farmer_pb, lt_farmer_sn, lt_farmer_snc; R55); not judged where the list has no target. White label clients, distributors, dealers, COBO and VGreen stay client lines; any other channel is 1 line, Other sales. |
| B-53 | Punjab default for farmers (R59) | A farmer sale or open PO line whose region O2S does not have is taken as on the Farmer list, Punjab, for its Margin line, list freight (lf_farmer_pb), target and the VAN brand PO price check, and marked; Margin says how many. A dealer with no region keeps the old rule: no list, not checked. A farmer outside Punjab and Sindh is on the Punjab column as before (4 Nov 2026). |


## 9 Nov 2026 (D-162)
| ID | Rule | Detail |
|---|---|---|
| B-54 | 1 nutrient, 1 basis (R60) | The analysis adds up by "shown as". K2O and K, P2O5 and P are different nutrients and never add up together; no conversion is made. 1 "shown as" once, in any letters' case. |
| B-55 | A saved material is complete (R61) | % in product of a nutrient = sum over the lines of kg per kg x % in the material. A material the QC Head has saved counts 0 for any nutrient not on its card. A material not saved yet makes the analysis not complete (its typed values still add up). |
| B-56 | Declared grade check (R62) | Meets when the Default recipe's % >= label % - tolerance; below by label % - recipe % (2 decimals); unknown when the analysis is not complete. A warning only. |
| B-57 | A material with no rate (R66) | No rate is not Rs 0: the pack is not costed and the recipe cannot pass the cost step until the CFO saves its rate. |

## 9 Nov 2026 (D-163)
| ID | Rule | Detail |
|---|---|---|
| B-58 | % of mix (R67) | % of mix of a line = its kg per kg / the recipe's total kg per kg x 100. Shown only; lines are saved as kg per kg. |
| B-59 | Resend (R63) | Lines compared as "grade:kg per kg" pairs (6 decimals), order ignored. Equal: back to the sender; different or not known: the QC Head. |
| B-60 | Red at a check (R68) | Red = the analysis not complete, or a declared nutrient below the label (meets when recipe % >= label % - tolerance). A low figure while not complete is not red for the label, only for the analysis. |

## 10 Nov 2026 (D-164)
| ID | Rule | Detail |
|---|---|---|
| B-61 | A value per unit of material (R71) | Dosed in kg: w/w as typed; w/v / material density. Dosed in L: w/v as typed; w/w x material density. Missing density: held back, not complete, named. Never 1.0. Example: Amino Acid liquid 40% w/v at 1.20 kg per L is 33.33 kg per 100 kg. |
| B-62 | The analysis basis | Sum of kg per kg (or per L) of the lines x the value per unit, x 100: % w/w for a product sold per kg, % w/v for one sold per L. Example: Tornado 0.2245 kg per L x 40 / 1.20 = 7.483% w/v. |
| B-63 | The other basis (R72) | w/w to w/v: x product density; w/v to w/w: / product density. Example: 7.483% w/v / 1.25 = 5.99% w/w. Shown in brackets; without the product density, not shown. |
| B-64 | Label on the other basis | Checked after converting the recipe figure with the product density (B-63); without it the line is not complete and red at a check. Limits: w/w 0 to 100, w/v 0 to 300, density 0.5 to 3.0 kg per L. g per L / 10 = % w/v. |

## 17 Nov 2026 (D-170)
| ID | Rule | Detail |
|---|---|---|
| B-65 | Window open | Open while today (Pakistan date) <= golive_until. Only the administrator sets it. |
| B-66 | Recipe from the sheet | A product with an approved or old recipe version whose note starts "Imported from". In the window its Default recipe goes draft, then cost, then approved. |
| B-67 | The close | The day after golive_until: for each pack of a product in use with a complete cost today, if abs(approved - today) >= Rs 0.005, a new approved cost = today's cost (materials + packing + labour + FOH + freight). Once per golive_until. |

## 18 Nov 2026 (D-171)
| ID | Rule | Detail |
|---|---|---|
| B-68 | Every recipe in the window | While the window is open a draft of any recipe of any product goes draft, then cost, then approved. B-66 (recipe from the sheet) no longer limits it. |

## 20 Nov 2026 (D-173)
| ID | Rule | Detail |
|---|---|---|
| B-69 | Badge | Administrator: decisions only (kind approve). Other roles: all their jobs. |
| B-70 | Job topic | Panel first (re-approval, not costed, materials, review list, actuals: Costs and month end; price, proposal, list revision, target, carry: Prices and targets; names, sheet items, settings: Setup; recipe: Recipes), then the start of the title; anything else Setup. |
| B-71 | Notice digest | 3 or more notices by 1 person on 1 day fold into 1 line; fewer show 1 by 1. |
| B-72 | Verdict chip | Points = target minus GP on sales with a target, each rounded to 1 decimal; "On target" when the status says on target. |

## 20 Nov 2026 (D-174)
| ID | Rule | Detail |
|---|---|---|
| B-73 | VAN brand pack boxes | All packs = Cannot be costed + Costed (Costed includes Follows, when the pack has a cost, and Cost moved); Recipe waiting = recipe not approved, inside Cannot be costed (its box says so). A pack that follows another recipe but has no cost is Cost missing. |
| B-74 | Cost box state | Problem when the box has a problem; To do when month end is not locked, a labour or FOH certificate is due, or (in the go-live window) a change saved before the window waits for Monday; Not set up for freight with no rate in force today; Waiting when only a later-dated freight rate or (outside the window) a Monday change waits (not counted as needing attention); else Up to date (Locked for a locked month). Order: Problem, To do, Not set up, Waiting, Up to date. |
| B-75 | Packing last change | The latest of the packing item rate dates and the packing bill saves. |
| B-76 | Price list state | Ended (valid till before today; the latest document of that list, so not replaced), Starts (effective after today), else In force (till its valid till, if any). Issued = a list with any document; Never issued = the rest of the 7 VAN brand lists and white label clients in use. |
| B-77 | Working days | Monday to Saturday from the day after the start to today, less the public holidays the COO keeps (c2m_holiday). Stuck = more than 2. "Waiting N days" stays in calendar days. |
| B-78 | Price list number | VAN/PL/<year>/<nnn>: 1 more than the larger of the year's counter (setting pl_seq_<year>) and the highest number already issued that year; never a count. 2 documents can never share a number (UNIQUE, migration 017), and an issued number is never given again; a document that fails before it is saved leaves no gap. |
| B-79 | Rounding and FED | Money rounds half away from 0 and never shows -0; a % between -0.05 and 0.05 shows 0.0%. FED: a real 0% is 0 in the code; Company settings still takes FED above 0 only; a blank or invalid FED setting is 5%. A blank setting is not set, never 0. |

## 23 Nov 2026 (D-184)
| ID | Rule | Detail |
|---|---|---|
| B-80 | Remove a recipe | 1 Remove button on every recipe (its head; its row in the product's list of approved recipes). By state: draft: deleted by whoever has recipe.start (the person who sent it back and has no recipe.start closes it instead); review, endorse, cost: closed by the person with that step's right, never deleted; approved: deleted by the CFO (recipe.step.cost) or the administrator only when all 4 hold: not the Default (engine approvedVersion), no c2m_cost_version row with its id, no audit row action default on it, and, when it is the Default, no product follows it; an approved recipe of a product that itself follows another product is never deleted (Tahir, 23 Nov 2026); old: never; closed: deleted by the CFO or the administrator. A deleted version's number is given again to the next version (MAX + 1, Tahir 23 Nov 2026). Every delete needs a reason (1 of 4 reasons, Other needs a note); 1 press, no second Confirm. Lines, steps, name and state go to the change record first. When the deleter is not the writer (step written or imported), a notice goes to the production role with the reason. |

## 24 Nov 2026 (D-186)
| Rule | Subject | Text |
|---|---|---|
| B-81 | Below-target reason | A new price needs a below-target reason only when its GP is more than 0.05 points under the target. This is the allowance of the pack's colour (B-17): a pack shown as on target is never asked for the reason. Same test on the page (belowT) and the server. |
| B-82 | GP target limit | A company, ambition or white label GP target is 0 or more and below 100. At 100% or more no price meets it, so it is refused. List targets were already above 0 and below 100. |
| B-83 | Take back and drop | The sender of a list revision takes it back while it waits for the COO, or drops it after it was sent back; the proposer of a price does the same. The administrator may do it for them. An approved price or revision waiting for its date is withdrawn only by the COO, with a reason. |
| B-84 | Empty recipe | A recipe with no lines has no materials cost; its packs are not costed and say "the recipe has no lines". |
- B-79, added: rounding first tidies the value to 15 significant digits, so a value held just under a half (2050.42499...) rounds up to 2050.43.
- B-59 says 6 decimals for the line signature; the code uses 8 (lineSig). The code is right; B-59 is read as 8 from this date.

## 24 Nov 2026 (D-187)
| Rule | Subject | Text |
|---|---|---|
| B-85 | Window close and re-approval | When the go-live window closes, each costed pack's cost that day becomes its approved cost (D-170) and every open re-approval item is closed with it. An item that names a pack not fully costed at the close stays open. |
| B-86 | Certificate correction | A labour and FOH certificate is given once per month. It is corrected only after the COO reopened that month later than the certificate, and while the month is not locked. |
| B-87 | Client-packed and packing bills | A product whose packing the client supplies needs no packing bill and may carry one (VAN adds a carton or a label). A bulk product carries none. |

## 2 Dec 2026 (D-206)
| Rule | Subject | Text |
|---|---|---|
| F-11 (changed) | Re-approval % on the page | The page uses the server's figure: missing or blank is 3, 0 is every move (RAP() in c2m.js; lib.reapprovePct on the server). |
| F-12 (changed) | Forward months | Whole months from 1 to 24 (the server refuses others). On the page a missing figure, or one below 1, is 3 (FWD() in c2m.js). |
| F-32 (changed) | A revision that adds a pack already on a row | Recorded when applied as a change of that row with its values before; the price check of an older PO puts the row back as it was (rowsOnDate). |
| B-88 | 1 waiting request per setting | A company setting (list targets and freight included) has at most 1 request waiting for the COO; a send naming one already waiting is refused whole. |

## 2 Dec 2026 (D-207)
| Rule | Subject | Text |
|---|---|---|
| F-21 (changed) | Printed MRP | The printed MRP of a pack is a typed whole rupee with FED (pmrp on the farmer row), changed only through a list send approved by the COO. Its first figure is the D-122 rule: Sindh credit price with FED rounded up to the next Rs 50 (with no credit price, the highest farmer price, rounded the same way). Lists 1 and 2 print this MRP; there is no Recommended MRP. |
| B-89 | No price above the printed MRP | A send is refused while any price of a pack it touches is above that pack's printed MRP: list 1 and list 2 with FED, lists 3, 4 and 5 as typed. A case on a pack not touched stays on Approvals as a job. The other checks of D-202 still never block. |

| F-26 | RETIRED 7 Dec 2026 (D-236, Tahir: "Take RRP off the lists"); printed only on a PDF issued before. Recommended retail price on the Distributor list and the Dealer list Sindh (D-220, 3 Dec 2026): the pack's farmer price for the region, with FED: list 1 = Farmer Punjab price; list 2 = Farmer Sindh cash price; never Sindh credit. None when the pack has no farmer price. | Rs per pack, whole rupees | farmer row pb 5,800, sn 5,900, snc 6,100: list 1 prints Rs 5,800, list 2 Rs 5,900 | D-220 | routes-220 |

| F-27 | Margin ladder (D-222, 3 Dec 2026), over trucks with a cost: C = company GP target; for each sale s = qty x price, g = its GP, t = its target (F-23; none set: C). GP at company target = sum(s) x C; targets agreed below it = sum(s x (C - t)); below own target = sum(s x t - g); GP made = sum(g) = GP at company target - agreed - below own, exactly. By product: the same sums over its sales. Approvals: a product whose agreed part in the last closed month is above the amount set (mix_alert_rs). | Rs, % to 1 place | Syngenta: s 55.9M at t 18.8%, GP -3.8%; s 47.2M at t 19.5%, GP 26.0%; C 21.5%: 22.17M - 2.45M - 9.57M = 10.15M | D-222 | page-222 |
| B-24 | A white label client price has at most 2 decimals (paisa), e.g. 207.87 per kg (D-224, 3 Dec 2026; was whole rupees from 22 Oct 2026). VAN brand list prices and the printed MRP stay whole rupees (D-203, D-207). | Rs per kg or L, 2 places | 207.87 accepted; 207.875 refused, 207.88 suggested | D-224 | routes-224 |
| F-28 | Price per pack on the client price table (D-225): price per kg or L x pack size (a ml or g pack in L or kg), Rs without FED, 2 places. | Rs, 2 places | 176.71 x 25 kg = 4,417.75; 212.30 x 0.5 L = 106.15 | D-225 | page-225 |

## 3 Dec 2026 (D-227)
- No formula changed. Rule: Certify labour and FOH is the CFO's job (the COO does not get it); due by the 5th for the month before; after the 5th it is overdue, counted in working days (Monday to Saturday, holidays out), as the rate check.

## 3 Dec 2026 (D-228)
- No formula changed. Rule: a Costs card is "needs attention" when it is Problem or To do, or Not set up while something uses it (freight: a Dealer or Farmer product). The labour and FOH certificate is given by the CFO only; the server refuses it from the administrator.

## 3 Dec 2026 (D-229)
- No formula changed. Rule (Tahir, "Yes, with A"): on a VAN brand list with a target and no freight, a price is amber, "below target before freight", when (price ex FED − cost before freight) ÷ price ex FED × 100 < target − 0.05. Freight can only lower GP, so the pack will stay below after freight. Above that it stays "freight not set", not judged. Below cost is red at once, as before.

## 7 Dec 2026 (D-231)
- No formula changed. Rule R-231 (Tahir): a VAN brand list prints by group N, P, K, NPK, Secondary nutrients, Micronutrients, Soil amendment; in a group the solids, then the liquids; each part by the product's place (website order; a product not on the website at the end of its part); then A to Z; packs small to large. A product with no group prints last under "Not grouped yet".

| F-48 | Printed MRP (D-237, 7 Dec 2026): worked MRP = Farmer, Sindh credit price with FED, rounded up to the next Rs 50 (no credit price: the higher of Punjab and Sindh; D-122). The printed MRP is set by the CFO or the COO, any whole rupee at or above the pack's highest list price (farmer Punjab, Sindh, Sindh credit; list 2 and list 1 with FED; waiting prices included); it never follows a price by itself. | Rs per pack, whole rupees | Sindh credit 6,082.50: worked 6,100; lowest allowed 6,083; 6,090 accepted, 6,050 refused | D-237 | routes-237 |

| F-48a | Printed MRP change paths (D-238, 8 Dec 2026): higher, with a price: sent in the revision, in force on the COO's approval; any figure, no price needed: Printed MRP, at once, no approval, never below a list price (today's or waiting); lower with a price: refused. | Rs per pack, whole rupees | MRP 6,090; Punjab 6,200 alone refused; Punjab 6,200 with MRP 6,300 waits; approved: 6,300 | D-238 | routes-237 (7) |

## 17 Dec 2026 (D-239, change list 2026-12-17a)
- No formula changed. Rule R-239 (Tahir, 17 Dec 2026): on a price list shown or printed without the Pack size column, every product shows its pack in its name. Farmer, Website and MRP lists print the name as written in the master (it holds the pack; fix of 17 Dec 2026). Distributor, dealer (Sindh) and white label lists print the name, a space, and the row's pack ("Vital Potash 5 kg"), unless the name already ends in that pack, by size ("1 Ltr" is "1000 ml", "0.5 kg" is "500 g") or as written ("25 Kg Bag"). The number and the unit of the size never break across 2 lines. With Pack size printed, the name and the pack print apart. A distributor, dealer or white label document issued before D-239 follows the same rule when opened again (Tahir, 17 Dec 2026: "Show pack too"). Tests: page-pdfpack, page-239.

## 21 Dec 2026 (D-240)
- R-240: a pull changes nothing when O2S data is NULL or unreadable, or has no orders, shipments or production log while C2M holds rows from them; except the first pull that sees a mark of the COO's year-end reset or Import a snapshot in O2S, which goes through and names it in its issues.

## 21 Dec 2026 (D-241)
- R-241: the year-end reset keeps last year in C2M as history; a pull that finds under half the PO lines or trucks C2M holds (20 or more) is refused like an empty list, unless the COO pulls anyway with a reason; each truck's sales price is worked out at the FED in force on its truck date (c2m_fed_rate). F-10 is changed by this.
- R-241 (review): a FED start day is in the current month at the earliest and never in a locked month.

## 24 Dec 2026 (D-242)
- R-242: O2S takes recipes only from C2M. Raw material needed = quantity still to make x qty of each line (per 1 kg or L made, process loss included). Owner: Tahir.

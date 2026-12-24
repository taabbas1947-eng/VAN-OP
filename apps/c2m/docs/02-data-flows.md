# 2. Data flow diagrams

Version 1.0.3 · 20 Oct 2026 · Owner: Yawar; data links set by Tahir and Yawar in Setup, From O2S · Rule: R-5h item 2 (D-20)
Changed in the next version (21 Oct 2026; piece 1 of 4): 2.21 added: roles (D-89, D-90).
Changed in 1.0.3 (20 Oct 2026; 1.0.2 went live on 20 Oct at 11:24): 2.20 added: the carry-over into the master and printing from the master (D-87).
Changed in 1.0.2 (19 to 20 Oct 2026; 1.0.1 went live on its own on 19 Oct at 23:19): 2.19 added: product names (D-85). 20 Oct 2026: row 8 (the check of trucks).
Changed in 1.0.1 (19 Oct 2026): 2.18 added: the "not a C2M pack" mark on a list row (D-80).
Changed in 1.0.0 (19 Oct 2026): 2.17 added: buyer lines from O2S (D-74) and the added list row (D-77).
Changed in 0.9.2 (19 Oct 2026): step 3 divides FED-inclusive PO prices by (1 + FED %), the setting fed_pct (D-72).
Changed in 0.9.1 (3 independent reviews, 18 Oct 2026 night): step 4 counts a truck only with its gate pass (D-60); 2.16 FOC and notices (D-62, D-63).
Changed in 0.9.1 (documentation review, 18 Oct 2026): 2.2 a truck counts only with its gate pass (approvedDate, D-60), issues list and change record; 2.4 the price in force uses valid_to as the last day; new level 1 flows 2.10 to 2.15 (recipe chain, price proposal, setting and target requests, import queue, monthly checks and grants, Reports and the 0.9.0 state fields).
Changed in 0.9.0: the state adds read-only fields for Yawar and Tahir (price history, PO lines, import date, next document number) built from tables C2M already holds; nothing new is read from O2S and nothing is written (D-58).
Changed in 0.8.0: place names only (Setup, From O2S); no data flow changed (D-45 to D-52).
Changed in 0.7.0: O2S line matching for VAN brand packs (D-44).
Changed in 0.4.0 and 0.5.0: 4 levels of rate choice (base bands last, is_base); list revisions wait for their date (applied) and can be withdrawn; prices picked by the date in force; price documents dated ahead; loader path; restated history on the margin board.
Changed in 0.3.0 and 0.3.1: conversion line fixed (1 labour + 1 FOH rate, 3 levels). New Level 1 flows: re-approval, list revision, material class, price document snapshot. KAM data filter shown.

Style: close to Yourdon/DeMarco. A cylinder is a data store, named as its real table. A rectangle is a process. A parallelogram is an outside source. Each arrow says what data moves. Rule references as in 01.

## 2.1 Level 0: context (owner: Tahir; D-01, D-12, D-21)

```mermaid
flowchart LR
  P[(Platform: auth_users, user_module_roles)] -- who is signed in, C2M role --> C2M((C2M))
  O[(O2S: app_state row 1)] -- PO lines, prices, open kg, trucks out, read only --> C2M
  Y[/Yawar's sheets, one-time import by loader/load-import-pack.js/] -- rates, recipes, packing, targets, budget kg, budget lines, lists --> C2M
  C2M -- price list PDFs, prices only --> U[Clients, distributors, dealers, website, KAMs]
  C2M -- nothing --> O
```
C2M writes to no other system (D-12). C2M is the recipe master and the only source of recipes (Tahir, 24 Dec 2026, D-242). O2S reads them from C2M by GET /api/c2m/recipes-for-o2s (2.43). Corrected 24 Dec 2026: this line said O2S holds no recipes; O2S holds a recipe list of its own, which its next change closes for editing and keeps as history. The loader and the import pack stay in the C2M App folder on Tahir's PC, outside apps/c2m; they never go to the public repo.

## 2.2 Level 1: O2S pull (owner: Yawar or Tahir; D-21; code c2m-o2s.js)

| Step | Reads | Writes |
|---|---|---|
| 1 | c2m_source (claim: status to Pulling, only if not already Pulling, or Pulling for more than 10 minutes) | c2m_source.status, last_pull_note "Pulling since ..." |
| 2 | app_state.data (orders, shipments) | c2m_sync_run (start) |
| 3 | each order line | c2m_o2s_po_line: net price (FED-inclusive / (1 + FED %), fed_pct, 5 now; free 0), ordered, dispatched, open kg (0 if short-closed and not reopened, or "Old POs") |
| 4 | each shipment not voided, with a known line | c2m_o2s_truck: date (approvedDate: the gate pass approval), kg. A truck still loading has no approvedDate and is left out until its gate pass (D-60) |
| 5 | rows from older pulls | deleted from c2m_o2s_po_line and c2m_o2s_truck |
| 6 | customers not matched; prices below Rs 10 | c2m_sync_run.issues_json; c2m_source status Read (or Failed with the reason); c2m_audit (action pull, with the counts) |

## 2.3 Level 1: cost (owner: Yawar; D-16, D-19, D-25; code c2m-engine.js)

| Input store | Data moved | Used for |
|---|---|---|
| c2m_recipe_version, c2m_recipe_line | approved version's lines (grade, qty per kg) | materials |
| c2m_material_rate | latest rate per grade | materials |
| c2m_client_pack → c2m_packing_bill → c2m_packing_bill_line → c2m_packing_item, c2m_packing_rate | items, level, pieces, packs per outer, latest price per piece | packing per kg (F-04) |
| c2m_conversion_rule (with is_base) + c2m_conversion_rule_product, with c2m_client_product (base_product_id, form, reprocessed) and pack size | 1 labour rate and 1 FOH rate picked, each by level: listed products, then product type, then rates Yawar added for all products, then the base bands (is_base = 1); each checks form, reprocessed and pack range; only active rates dated today or earlier | conversion = labour + FOH (F-05, F-16) |
| c2m_freight_rate, c2m_customer.region | segment x region | freight (dealer, farmer only) |
| c2m_cost_version | dated approved totals | margin on each truck by its date; re-approval base |

## 2.4 Level 1: margin board (owner: Tahir; D-11, D-15, D-27)
c2m_o2s_truck + c2m_o2s_po_line are matched to c2m_client_pack: a white label line by customer name in c2m_customer.o2s_names, brand, channel group and pack; any other line by brand and pack alone to the VAN brand pack (D-44), with the buyer, channel and region kept on the sale. c2m_client_product.o2s_brand may hold other O2S spellings separated by |. Each truck takes the cost in force on its date (c2m_cost_version), or, with the switch "restated at today's labour and FOH rates", the truck's approved cost with today's labour and FOH rates in place of its conversion, for costs that came from Yawar's sheets (D-35). The price in force on a date comes from c2m_price (approved, valid_from on or before the date, valid_to empty or on or after it: valid_to is the last day the price applies). GP by customer, product, PO. Open PO lines give the locked-in gap at each line's own price. Forward exposure: expected kg = budget kg (c2m_client_product.budget_kg_year / 12 x forward_months) or the last 3 months' run rate, chosen by a switch on the screen (not saved), less kg already on open POs.

## 2.5 Level 1: re-approval (owner: Yawar; R-2 Cost; 1.3)

```mermaid
flowchart LR
  T[Trigger: rate, packing price, bill edit or assign, labour or FOH rate added or retired, product type, reprocessed flag, import rate correction] --> R1[Recost every pack]
  CV[(c2m_cost_version)] -- last approved total per pack --> R1
  RA[(c2m_reapproval)] -- packs already in open items --> R1
  ST[(c2m_setting)] -- reapprove_pct --> R1
  R1 -- packs moved over the %: packId, label, from, to, pct --> RA
  RA -- open items --> Y[Yawar: approve all, ticked, or close]
  Y -- approve: materials, packing, conversion, freight, total, cause --> CV
  Y -- status approved or dismissed, by, at --> RA
  Y -- who, what, why --> AU[(c2m_audit)]
```

## 2.6 Level 1: VAN list revision (owner: Yawar and Tahir; D-28; 1.7)

```mermaid
flowchart LR
  LP[(c2m_list_price)] -- current row values --> P[Yawar proposes]
  P -- list, rows from and to, reason, dates --> LR[(c2m_list_revision)]
  LR -- proposed revision --> T[Tahir decides]
  T -- sent_back, back_reason --> LR
  T -- approve dated today or earlier: new values, previous values, worked FED and net, issued and valid till --> LP
  T -- status approved; applied 1 now, or 0 while it waits for its date --> LR
  T -- withdraw a waiting revision: status withdrawn --> LR
  W[First load of C2M on or after the date: applyDueRevisions] -- waiting revisions due --> LP
  W -- applied 1 --> LR
  W -- action applied, once --> AU
  LP -- prices only, safe columns --> PDF[Price list PDF]
  P -- who, why --> AU[(c2m_audit)]
  T -- who, why --> AU
```

## 2.7 Level 1: material class (owner: Himayat; D-23; 1.5)

```mermaid
flowchart LR
  MT[(c2m_material_type)] -- classes, nutrient fields, nutrient_role --> H[Himayat or Yawar sets class]
  H -- type_id --> RM[(c2m_raw_material)]
  H -- old class and grade values --> AU[(c2m_audit)]
  H -- non-nutrient class: nutrients cleared --> MG[(c2m_material_grade)]
  N[Himayat enters %] -- nutrients_json per field --> MG
  MG -- % per field --> AN[Recipe nutrient analysis]
  RM -- nutrient_role per input --> AN
```

## 2.8 Level 1: price list documents and the snapshot (owner: creator; D-14)

```mermaid
flowchart LR
  PR[(c2m_price, approved)] -- white label rows in force on the document's date, and their own start dates --> B[Build document]
  LP[(c2m_list_price)] -- list rows, the list's own issued and valid till --> B
  LR[(c2m_list_revision, approved, applied 0)] -- for a document dated ahead: waiting revisions up to that date, laid over today's rows --> B
  G[(c2m_list_grant)] -- may this KAM use this list or client? --> B
  B -- ref VAN/PL/year/number, fields, reasons, note, snapshot of rows and dates --> PD[(c2m_price_doc)]
  PD -- saved snapshot --> PDF[PDF, prints as issued]
  G -- grant checked again on download --> PDF
```
The snapshot sits in c2m_price_doc.fields_json. A reprint uses it, so the document never changes after issue. With no effective date typed, a white label document takes the client's latest approved price date; a VAN list document takes its own list's dates.

## 2.9 What leaves the server for a KAM (owner: Tahir; R-2 People and rights; 0.3.1)
Only these list columns: p, d, pack, prev, now, fed, mrp, terms, nsv, disc, net, netfed, frp, pb, sn, snc. Farmer columns only for granted farmer lists. No cost, no margin, no settings, no products, no recipes. Documents: 07 and 11 only (the route serves them; the KAM's state carries no document list yet, I-35).

## 2.10 Level 1: recipe chain (owner: Majid to Yawar; D-08, D-09, D-16; code c2m-routes.js recipes)

| Step | Reads | Writes |
|---|---|---|
| Majid writes a version | c2m_recipe_version (1 in progress per product), c2m_recipe_line of the version copied | c2m_recipe_version (draft), c2m_recipe_line, c2m_recipe_step (written), c2m_audit |
| Each step: send, review, endorse | c2m_recipe_version.state, locked FOR UPDATE | c2m_recipe_version.state, c2m_recipe_step (sent, resent, reviewed, endorsed), c2m_audit |
| Send back (reason + advice) | c2m_recipe_version.state | sent_back_by, sent_back_state, sent_back_reason, sent_back_advice; c2m_recipe_step (sent_back); c2m_audit |
| Yawar approves cost | rates, packing, conversion rules (every pack fully costed, D-40) | c2m_recipe_version (approved; the previous approved becomes old), c2m_cost_version per pack, c2m_recipe_step (cost_approved), c2m_audit |

## 2.11 Level 1: client price proposal (owner: Yawar proposes, Tahir approves; D-06, D-22, D-34, D-40, D-56)

| Step | Reads | Writes |
|---|---|---|
| Yawar proposes | pack cost today (c2m-engine packCost), target_gp, c2m_price in force (prev price), open proposals | c2m_price (proposed: price, reason, below_target_reason, valid_from, valid_to); a sent-back proposal it replaces becomes replaced; c2m_audit |
| Tahir approves | c2m_price waiting for its date for the same pack | new row approved (valid_from = later of its date and today, prev_price, cut_price_id, cut_prev_to); price in force gets valid_to = the day before; an older waiting price becomes cancelled; c2m_notice to Yawar when one is cancelled; c2m_audit |
| Tahir sends back | c2m_price (proposed) | status sent_back, back_reason; c2m_audit |
| Tahir withdraws a waiting price | c2m_price (approved, valid_from after today), c2m_price_doc issued with it | status withdrawn; the shortened price gets cut_prev_to back; c2m_notice to Yawar; c2m_audit (withdrawn, end restored) |

## 2.12 Level 1: setting and target requests (owner: Yawar proposes, Tahir decides; D-18, D-06)

| Step | Reads | Writes |
|---|---|---|
| Yawar changes settings | c2m_setting (needs_approval) | budget lines: c2m_setting at once, c2m_notice to Tahir, c2m_audit; thresholds: c2m_setting_request (open) |
| Yawar asks a client target | c2m_client_product.target_gp, open c2m_target_request (1 per product) | c2m_target_request (open), c2m_audit |
| Tahir approves or refuses | the request, locked | request status approved or refused; on approval c2m_setting.v or c2m_client_product.target_gp; c2m_audit |

## 2.13 Level 1: import queue (owner: Yawar; D-07, D-10)

| Step | Reads | Writes |
|---|---|---|
| Accept | c2m_import_item (open) | status accepted, decided_by, decided_at, decision_note; c2m_audit |
| Correct | c2m_import_item (open), payload | status corrected, decision_note; a rate item also writes c2m_material_rate and can write c2m_reapproval (rate controls); c2m_audit |

## 2.14 Level 1: monthly checks and list grants (owner: Yawar and Tahir; D-18, R-2 People and rights)

| Step | Reads | Writes |
|---|---|---|
| Yawar enters actuals | c2m_monthly_actual (old values) | c2m_monthly_actual; c2m_audit with the old values |
| Tahir's rate check, Yawar's tie to the books | c2m_monthly_check (old values) | c2m_monthly_check (rate_check by coo only, tie_books by cfo only); c2m_audit |
| Yawar grants or removes a list or client | user_module_roles (person has a C2M role), c2m_customer | c2m_list_grant (insert or delete); c2m_audit |
| Tahir or Yawar copies a manager's grants to another, ticks or clears all clients (D-97) | user_module_roles, c2m_list_grant (the source), c2m_customer | c2m_list_grant (delete then insert for the target, or insert or delete the clients); c2m_audit with the old and the new grants |
| Tahir or Yawar looks at a manager's screen (D-97) | the same data the manager would get (c2m_list_grant for him, the price lists, white label prices) | nothing: read only; the page refuses every save while it shows |

## 2.15 Level 1: Reports and the 0.9.0 state fields (owner: Tahir; D-55, D-57, D-58; read only, cfo and coo)

| State field | Read from | Used by |
|---|---|---|
| priceHistory | c2m_price: approved, or replaced with no send-back reason (an approved price a newer one ended) | Product page, Price history; PO price report (F-20) |
| poLines | c2m_o2s_po_line received in this financial year (from 1 Jul), matched to a pack | PO price against approved price (F-20) |
| sales | c2m_o2s_truck + c2m_o2s_po_line, with the cost in force on the truck's date (c2m_cost_version) | GP bridge (F-19), Margin |
| importedAt | earliest c2m_recipe_step.at with action imported | age of the items from Yawar's sheets on Today |
| nextDocRef | count of c2m_price_doc this year + 1 | number shown on the price list preview |
| fam, typeName | c2m_base_product (product types in id order) | family colour chip and type name (every role that receives products) |
Nothing is written. Export to Excel is made in the browser.

## 2.16 Flows added in 0.9.1 (owner: Yawar; version 0.9.1, 18 Oct 2026)

| From | Data | To | Rule |
|---|---|---|---|
| c2m_o2s_truck and c2m_o2s_po_line (net_price 0) | FOC trucks with the approved cost on their date | state foc (cfo, coo), the customer page | D-62, ruling 14b |
| c2m_price (approved, valid_to passed, none in force) | last price and its last day | state priceEnded per pack; Prices "price ended" | D-62 |
| Labour and FOH rate, packing bill, product type, reprocessed saves | what changed and how many packs moved | c2m_notice (for_role coo), Tahir's Today | D-63 |
| Tahir's and Yawar's monthly check entries, with C2M's own month figures | register rates; ERP and C2M sales and COGS | c2m_monthly_check.data_json; state checks.data | D-64 |

## 2.17 Level 1: buyer lines and the added list row (owner: Tahir rules the sync, Yawar keeps the lists; D-74, D-77; version 1.0.0, 19 Oct 2026)

```mermaid
flowchart LR
  O[(c2m_o2s_po_line: customer_name, channel)] -->|customer, channel on each PO| BL[c2m-lib buyerLine · D-74]
  T[(c2m_o2s_truck)] -->|kg, gate pass date| S
  BL -->|cat and line: named for white label, distributors, dealers; COBO; VGreen; farmers under their farmer list (Farmer list, Punjab / Sindh cash / Sindh credit, D-159; was Farmers and other); Other sales| S[GET /api/c2m/state: sales, foc, open, poLines carry cust and cat]
  S --> M[Margin chips and lines · D-79]
  S --> C[Client prices, client chips by FY sales · D-78]
  G[Client prices, VAN brand prices: a price for a pack not on a list] -->|items {id null, packId, values}| R[(c2m_list_revision.items_json: added 1)]
  R -->|Tahir approves| L[(c2m_list_price: new row, data_json with packId and the derived prices)]
```

- Nothing new is stored for a buyer line: it is worked out on every read from the O2S category on the PO. A farmer's name is read from O2S but never sent to the page (cust is "Farmers and other", region empty).
- The added row is written only when Tahir approves (or on its date), through the same apply step as any revision (applyRevision).

## 2.18 The "not a C2M pack" mark (owner: Yawar; Tahir ruled 19 Oct 2026, D-80; version 1.0.1)

| Step | From | To | Data that moves | Rule |
|---|---|---|---|---|
| 1 | Yawar, Client prices (Not placed) or Reports, VAN brand list margin | POST /api/c2m/lists/links | {id, noPack: true} or {id, noPack: false} | D-80 |
| 2 | links route | c2m_list_price.data_json | noPack = 1, noPackBy (user), noPackAt (date); packId taken out. Undo or a link takes the 3 keys out | D-80, B-24 |
| 3 | links route | c2m_audit | list_price, not_c2m_pack (old: the pack id or null; new: "not a C2M pack") or not_c2m_pack_undone | D-80 |
| 4 | c2m_list_price | GET /api/c2m/state listItems (cfo and coo only; never the KAM) | the row with its mark | D-80 |
| 5 | listItems | the grid, the report and POST /lists/revise | a marked row is not counted as "not linked"; it is left out of the report; the list prints it as before | D-80, B-24 |

## 2.19 Product names (owner: Tahir and Yawar; D-85; version 1.0.2)

| Step | From | To | Data that moves | Rule |
|---|---|---|---|---|
| 1 | Tahir or Yawar, Setup, Product names | POST /api/c2m/names/product/:id | official name, O2S spellings | D-85 |
| 2 | names route | c2m_client_product.brand, o2s_brand | official name; spellings separated by \| (at most 120 characters) | D-85, B-26 |
| 3 | names route | c2m_list_price (data_json p, pack; columns product, pack) | every row linked to the product's packs takes the new name | D-85 |
| 4 | links route | c2m_list_price | a link renames the row (listName, listP, listPack keep its first name); an unlink gives that name back | D-85 |
| 5 | POST /api/c2m/names/o2s | c2m_client_product.o2s_brand | an O2S name added as a spelling | D-85 |
| 6 | c2m_o2s_po_line, c2m_o2s_truck (O2S copy) | matcher (engine) | a VAN brand line is placed on brand and pack size, by the official name or any spelling | D-44, D-85 |
| 7 | every step above | c2m_audit | product_name rename or o2s_names (old and new, with trucks and Rs moved), list_price link, rename | D-85 |
| 8 | c2m_o2s_po_line, c2m_o2s_truck (O2S copy) | names route, preview | the trucks a name change would move off or onto the product, with Rs and first date, before saving; read only | D-85, review 1.0.2 |

## 2.20 1 master list (owner: Tahir rules; Tahir or Yawar; D-87; version 1.0.3)

| Step | From | To | Data that moves | Rule |
|---|---|---|---|---|
| 1 | c2m_list_price (dist, dealer, farmer), c2m_client_product, c2m_client_pack | POST /api/c2m/lists/master/preview | the plan: rows already linked, groups of rows by name with C2M's guess, 2-row choices, rows that leave, a signature; nothing is written | D-87, B-27 |
| 2 | the carry-over screen | POST /api/c2m/lists/master/carry | the picks, choices and row picks, with the signature of the plan seen | D-87 |
| 3 | carry route | c2m_list_price data_json (packId, p, pack; listName, listP, listPack keep the name before) and columns product, pack | each carried row linked to its master pack under the official name | D-85, D-87 |
| 4 | carry route | c2m_list_price.list_name dist_old, dealer_old, farmer_old; data_json.left {at, by, why} | a row not carried, kept as it was, read only | D-87 |
| 5 | carry route | c2m_audit | list_price link (each row carried), left_list (each row that left), list_master carried (once: the flag) | D-87 |
| 6 | c2m_list_price, c2m_client_pack, c2m_client_product | state lists, price list documents, the KAM's lists | after the carry-over each row prints under its master pack's official name and pack, products A to Z, packs small to large; rows of the _old lists never | D-87 |
| 7 | the issued distributor list | c2m_list_price data_json prev | the price printed becomes each row's previous price, matched by master pack (after the carry-over; by name before it) | D-42, D-87 |
| 8 | Take off a list (POST /api/c2m/lists/remove) | c2m_list_price list_name <list>_old, data_json.left; c2m_audit left_list with the prices; c2m_notice to the other person | the row off the list, its prices kept | D-88 |
| 9 | Product names, Edit (POST /api/c2m/names/product/:id/spec) | c2m_client_product.spec; c2m_audit product_name spec (before and after) | the description all 3 lists print | D-88 |
| 10 | carry route | c2m_list_revision status replaced (revisions Tahir sent back); c2m_notice to Yawar and to the other person | closed at the carry-over; told | D-87 |

## 2.21 Roles (next version; D-89, D-90)

| From | Data | To | When |
|---|---|---|---|
| Administrator (Setup, Roles) | label, ticked actions | c2m_role (and c2m_audit) | on Create, Save, Delete |
| user_module_roles (platform) | the person's role key | C2M, each request | every request |
| c2m_role | the role's actions | C2M, each request | every request; if the table is missing the 6 built-in roles are used |
| C2M | actions, admin, nav | the page (state.me, /me) | page load and after each change |

## 2.22 Clients, products, variants (piece 3; owner: Tahir; D-94, D-95, D-98)

The forms write to c2m_customer, c2m_client_product, c2m_client_pack and the 5 link tables (c2m_product_family, c2m_product_variant, c2m_product_ext, c2m_pack_ext, c2m_rule_variant); every write is also a row in c2m_audit. The engine reads the link tables in loadAll (empty when migration 003 has not run). A follower's cost reads the followed product's approved recipe (recipeOwner), its own packs and bills, and the rate picked by client pack, variant, type, general. O2S is read only: a brand name O2S writes is matched to a product by the matcher, and the variant is carried in the name.

### Printed MRP (26 Oct 2026, D-122)
c2m_list_price (farmer rows, by packId) -> lib.printMrp -> the MRP printing list (POST /pricedocs audience mrp, snapshot stored with the document) and lib.mrpIssues (state.mrpIssues: farmer, dealer and distributor rows of the same pack) -> Approvals job, Margin line. Nothing is stored for the MRP itself: it is worked out from the prices in force.

### Round 4 (26 Oct 2026, D-124, D-125)
- c2m_cost_version (version on the truck date) → each sale's `parts` in GET /state → Margin drill-down. c2m_price (Price history) → approved price on the truck date, worked out in the page.
- c2m_audit → GET /api/c2m/audit, joined in the route to client products, packs, prices, recipe versions, materials, packing items and bills, rules, target and setting requests, list revisions and price documents for their names → Change record. Read only.

## 2.23 Out of use and the Default recipe (owner: Tahir; D-139, D-140; migration 007)
- Take out of use writes 1 row in c2m_out_of_use (material grade, packing item, packing bill, client); Put back deletes it. The state call sends outOfUseKeys ("customer:12") and the pickers leave those items out unless already picked. No cost is recalculated: approved costs keep the item.
- Delete writes the old values to c2m_audit (action delete) and removes the rows. Its uses are read from: recipe lines (materials), packing bill lines (packing items), client packs (packing bills), today's pack costs (labour and FOH, freight), client products, O2S PO lines, KAM grants and issued price lists (clients), recipe versions, approved costs, prices, followers, VAN list rows, open re-approvals, waiting targets and O2S lines (products).
- The Default recipe: c2m_recipe_default holds the recipe name per product (none = "Main"); c2m_recipe_name holds a version's name (none = "Main"). The engine's approvedVersion picks the Default's approved version; Make default writes c2m_cost_version rows (cause "Default recipe set to ...") for the product and its followers, and 1 notice for Tahir.

## 2.24 VAN brand PO price check (owner: Tahir; D-146; migration 009)
- The pull (c2m-o2s.js orderRegion) writes c2m_o2s_po_line.region: the region on the O2S customer record (dealer matched by the code in the order, others by segment and name, never a parent); a dealer with none takes it from his code (DLR-PB-..., DLR-SN-...). Until 009 is run the column is not written (SHOW COLUMNS check).
- The state call (c2m-routes.js, see.margin and see.price) reads c2m_o2s_po_line, c2m_list_price (dist, dealer, farmer and their _old rows) and the applied rows of c2m_list_revision, and sends listCheck. The region is the PO line's, else the C2M customer record's (c2m_customer.region). Nothing is written.

## 2.25 Effect before saving (owner: Tahir; D-148)
- A save to /api/c2m/packing/rate, /packing/bill, /packing/assign, /rules/conversion, /rules/conversion/:id/replace or /freight with ?dry=1 runs the same code inside 1 database transaction and rolls it back: no row, audit line, re-approval or notice is kept. Every insert into c2m_reapproval the save would make is listed instead of written (caught in q, so packing price, which writes its own item, is covered too).
- No new table or column.

## 2.26 Next week's costs (owner: Tahir; D-149; migration 010)
- POST /api/c2m/rates, /packing/rate, /packing/bill and /freight, Tuesday to Sunday: the save is run once and rolled back (its own checks, and the effect), then written to c2m_cost_pending (1 waiting row per item; saving again replaces it). Nothing else is written.
- Every 15 minutes (and at start) C2M reads waiting rows with apply_on on or before today and runs each save as its saver, in 1 transaction with marking the row applied; a failure marks it failed with the reason and tells the CFO and COO.
- The state call sends weekly {ready, monday, next} and pending (waiting and failed rows, and those applied in the last 8 days) to roles with see.margin.

## 2.27 Labour and FOH, Low and High (owner: Tahir; D-150; migration 011)
- engine.loadAll reads c2m_lf_rate and c2m_lf_pick (soft: before 011 they read as missing and the old c2m_conversion_rule rates apply). engine.conversionOf gives each pack its labour and FOH from its product's pick (none = Low) and the rate in force on the date.
- POST /api/c2m/lf/rate and /lf/pick write 1 row each and an audit line; when not first, a re-approval item and a notice to the COO; a first figure tells the COO too, a first move tells no one. The fill that completes all the rates also writes 1 c2m_cost_version per pack with an approved cost (cause "Switch to Low and High...") and an audit line lf_baseline, once. The certificate is a c2m_monthly_check row, kind lf_cert, data {result}.
- The state call sends lf {ready, from, rates [kind, name, label, rsPerKg, validFrom, history], picks [id, labour, foh, lSet, fSet]} to roles with see.margin.

## 2.28 Bill packs and freight region (owner: Tahir; D-151)
- POST /api/c2m/packing/bill takes packIds: the packs ticked. Packs not yet on the bill get packing_bill_id; a pack on another bill makes the save wait in c2m_cost_pending (kind packing_bill); packs on the bill and not listed stay. POST /api/c2m/packing/assign goes through the same weekly cycle (kind packing_assign).
- POST /api/c2m/freight refuses a region not found on c2m_customer.region or c2m_freight_rate.region.
- A held bill save keeps packFrom (where each moving pack was); on Monday a pack gone, made bulk or client packed, or moved since is left out. Packs with no bill on a held save are given the bill at once (as /packing/assign). POST /api/c2m/products/:id/full refuses a move of an existing pack's bill Tuesday to Sunday once migration 010 is run.

## 2.29 Clients place and price cycle (owner: Tahir; D-152)
- The page builds the Clients place from the state it already reads (products, packs, proposals, list revisions, sales, open POs). New in the state: each pack's approvedFrom (the date of its approved cost), and urgent (the reason, or null) on proposals and list revisions, read from c2m_audit rows with action urgent.
- POST /api/c2m/prices/propose and /lists/revise store valid_from as a Monday, or today when urgent; an urgent save writes an audit row (entity price or list_revision, action urgent, why = the reason).
- On approval the effective date is worked again: urgent = the approval day; otherwise the first Monday on or after the later of valid_from and today. A list revision's valid_from is moved to that date before it waits or applies.

## 2.30 List target and freight (owner: Tahir; D-153)
- POST /api/c2m/settings with changes lt_<list> (target GP %) and lf_<list> (freight Rs per kg) for dist, dealer, farmer_pb, farmer_sn, farmer_snc, and why. Always held as a c2m_setting_request; the summary carries "not set" for a first figure and the reason.
- On approval the c2m_setting row is updated, or inserted when it does not exist yet. The state sends these keys to roles with see.margin. The page works GP from the list rows (c2m_list_price, linked to packs) and each pack's cost today.

## 2.31 Month end (owner: Tahir; D-154)
- O2S pull: d.productionLog → c2m_o2s_production (id, made_on, base, brand, po, kg), upserted with the pull's id, older rows deleted after; only when migration 012 is run.
- State (see.margin): monthEnd.months[YYYY-MM] for this month and the 6 before: absorbed (kg, stockKg, splitKg, noRateKg, labour and foh rows by rate name with kg and Rs, products) and changes (c2m_audit rows of lf_rate, lf_pick, freight, packing, cost_pending, conversion_rule and lt_/lf_ settings). Sales rows of VAN brands carry lkey and lfr (list freight Rs per kg) or noList.
- Stock made for no brand (fix 4b, D-155): its base is O2S's base name. O2S's product master (app_state masters.products, the list O2S itself reads, read only, kept 10 minutes and refreshed on every pull) gives the brands packed from each base; the C2M products of that base are those whose O2S name is 1 of them, or, for a VAN brand product, its own name. The lock snapshot also keeps notChargedKg.
- POST /api/c2m/monthend/coo-check, /lock, /reopen write c2m_monthly_check rows of kind coo_check (seen ids) and lock (the snapshot); reopen deletes the lock row and keeps it in c2m_audit.

## 2.32 Reports (owner: Tahir; D-157)
- GET /api/c2m/reports/costs (see.margin) reads c2m_cost_version joined to c2m_client_pack, c2m_client_product and c2m_customer: every approved cost of every pack with its parts, cause, approved_by, and the same pack's previous total (prev, prevFrom). Read only.
- GET /api/c2m/reports/prices (see.margin) reads c2m_list_price (rows on the lists and taken off them, `<list>_old`) and every approved c2m_list_revision (applied or waiting for its date): items_json gives each item's from and to values. Read only.
- Price history, client prices: from the state's priceHistory (approved white label prices), with the cost history for GP at its start.
- Margin by client and brand: from the state's sales rows, as Margin (nmRows, nmCost, nmSum), in the browser.
- Open PO rows (state, see.margin): a VAN brand line now carries lkey and lfr (its list and that list's freight Rs per kg or L) or noList, picked as for trucks (R46).
- Downloads are made in the browser (Excel by the page's own .xlsx writer, CSV as UTF-8 text with a byte order mark; PDF through the print box). Nothing is sent to the server. Column choices are kept in the browser (localStorage c2m.rtcols.<report>).

## 2.33 Your own report (owner: Tahir; D-158)
- Sales and Open POs: the state's sales and open rows, in the browser, costed as Margin's approved view (nmCost, nmSum, saleTgt); nothing new is sent.
- Pack cost and Client prices: GET /api/c2m/reports/costs (as Cost history; client prices from the state's priceHistory with phWlBase). VAN list prices: GET /api/c2m/reports/prices.
- Rates: new GET /api/c2m/reports/rates (see.margin), read only: c2m_material_rate (with c2m_material_grade, c2m_raw_material), c2m_packing_rate (with c2m_packing_item), c2m_conversion_rule (the rates before Low and High), c2m_lf_rate (when migration 011 is run), c2m_freight_rate, and c2m_audit rows of entity freight for who saved a freight rate (the freight table keeps no name).
- Kg made: new GET /api/c2m/reports/made?from&till (see.margin), read only: c2m_o2s_production in the dates, charged by Month end's own absorbedFor (each entry collected as it is charged), with Month end's sums per month. Before migration 012 it answers ready false with the reason.
- Saved reports: c2m_saved_report (migration 013). The state call carries savedReports {ready, rows} for a person who sees margin (their own rows only); GET /api/c2m/reports/saved gives the same. POST save, rename and delete write the row and a c2m_audit row (entity saved_report); each answer returns the person's list, so the page does not reload. Only the recipe (spec_json) is kept, never the figures.
- Downloads of Your own report are made in the browser, as every report (2.32).

## 2.34 Farmer list lines and the Punjab default (owner: Tahir R56, R59; D-159, 7 Nov 2026)
- State call (see.margin): each VAN brand sale, FOC line, open PO line and PO price report line (poLines) now picks its list first (listFr: PC.listFor on the PO's region, else the C2M client record's region, and the payment terms), then its client line: lib.buyerLine(grp, channel, name, lkey). A farmer's line is the name of its list (Farmer list, Punjab; Sindh cash; Sindh credit); any other unknown channel is Other sales (cat oth).
- A farmer with no region (no region column yet, or none on the O2S customer) is picked on the Farmer list, Punjab: lkey farmer_pb, lfr = lf_farmer_pb, and lkeyDefault true. Price check lines (listCheck.lines) carry dflt true for the same case, and their client line from the list they were checked on.
- Nothing new is stored: lkey, lkeyDefault and the client line are worked out on each state call from O2S's PO lines as before.

## 2.35 Guide and Find anything: 1 map of where each job opens (owner: Tahir R24, R25, R57; D-160, 7 Nov 2026)
Built 7 Nov 2026, not pushed. Page only: no route, no table, nothing stored on the server.
- GOTO (c2m.js; c2m.html until push 10h, 20 Nov 2026) is 1 table of places by key ("kind:value", e.g. cost:labour, setup:set.people, vlist:farmer_pb, rep:own, appr:Re-approve, guide:Close the month). Each kind says whether this person can open it (navHas, CAN), how the place reads, and how to get there. finderGo(key) is the only router: it clears what the top bar clears (panel, report, list, form, drill) and then follows the key. The Guide's Start buttons and Find anything's results both call it.
- GUIDE_JOBS rows carry their Start key (or 1 per role); gjMine() keeps the rows of the person's Guide role (gRole: CFO or COO by Margin, else the role, else by the role's actions) whose key canGo() allows. Find's results pass through canGo() too, so no result leads where the person cannot go.
- Read from state only (ST.customers, ST.sales, ST.products, ST.packingItems, ST.materials, ST.grants, REPORTS). Kept in this browser only: which Guide rows are open (for the sitting) and the list filters Start or Find set (LFQ, and Margin's search or the materials search when Find set them; cleared on the next top-bar place). Find's index of white label clients and clients with sales (finderIx) is kept in memory for the loaded state and rebuilt when it changes (independent review 6b).

## 2.36 Nutrients, declared grades and materials with no rate (owner: Tahir R60, R61, R62, R66; D-162, 9 Nov 2026)
Built 9 Nov 2026, not pushed. Migration 014.
- Who writes what: the QC Head writes c2m_nutrient (the list), c2m_grade_nutrient and c2m_grade_check (a material's nutrients, on Save of its card), c2m_declared_grade (a product's label) and classes (c2m_material_type: name and the nutrients it suggests, as "shown as" names in nutrient_fields). The CFO may also add and edit classes. The QC Head, the Production Manager and the CFO write c2m_raw_material and c2m_material_grade with no c2m_material_rate row (a material with no rate); the CFO alone writes rates.
- Notices (c2m_notice, for the CFO): a nutrient added by someone else; a material added with no rate by the QC Head or Production Manager.
- Who reads what: state carries m014, nutrientList and declared (to every role with see.products or see.materials); materials carry suggest, nutRows (nutrient, %, certificate, date), checked, checkedBy, checkedAt, notEntered and noRate (no Rs) to see.materials. The engine builds each grade's nutrients and fields from these tables (engine.nutrientMode), so every recipe's analysis, the recipe panel and Today read the new data with no other change.
- The one-time copy (routes nutBackfill, lib.nutrientBackfill): on the first state read after 014, when c2m_nutrient is empty, reads c2m_material_type and c2m_material_grade.nutrients_json and writes the list, the values and the checks in 1 transaction, logged once (entity nutrient, action copy). The old columns are not changed or cleared.
- The Production Manager now holds see.materials: he reads Inputs, Materials and nutrients (no packing; no Rs on Inputs beyond the rates he already saw as a cost reader).

## 2.37 The recipe path after push 7b (owner: Tahir R63 to R65, R68, R69; D-163, 9 Nov 2026)
Built 9 Nov 2026, not pushed. No migration.
- Send back now keeps the lines as they were in the change record (c2m_audit, entity recipe, action sent_back, new_value {to: draft, lines: "grade:qty|…"}); resend compares them with the lines now (lib.lineSig, lib.resendTo). A version sent back before 7b has no stored lines, so its resend goes to the QC Head.
- Every step and send back, close and approval writes c2m_notice rows for the role named (qc, plant, cfo, production), in the same transaction as the step.
- Pass (advance) takes a note: kept on c2m_recipe_step.note and in the notice. Close writes state closed, a step closed with the reason, an audit row and a notice.
- State: each recipe gains path (default or other), flags (why a comment is needed, at review and endorse) and backSig (a draft sent back). The Production Manager, QC Head and Plant Manager now receive notices (their role, last 30 days).

## 2.38 Liquids, push 7c (owner: Tahir R70 to R73; D-164, 10 Nov 2026)
Built 10 Nov 2026, not pushed. Migration 015.
- Material card save (POST /api/c2m/grades/:id/nutrients) now carries measure per row into c2m_grade_nutrient.measure. Declared grade save carries measure per row into c2m_declared_grade.measure; a row with none takes w/v for a product sold per L, w/w otherwise.
- POST /api/c2m/density writes or removes 1 row of c2m_density (kind grade or product), with an audit row (entity density, entity_id "grade:8" or "product:32").
- engine.loadAll reads c2m_density into D.density {grade, product}; each material grade gains nutMeasure and density; engine.analysisOpts gives each recipe its basis (per L or per kg) and the product density (its own, else that of the product whose recipe it follows).
- State: m015; productDensity (to see.materials or see.products); materials[].density; nutRows[].measure; declared rows .measure; recipes[].nutrients.basis, .rho and fields[].noDensity.

## 2.39 The role page, push 7e (owner: Tahir; D-166, 10 Nov 2026)
- Sign: POST /api/c2m/signoff {page, version} writes 1 c2m_audit row (entity signoff, entity_id "production:1", action signed, new_value {role, label}); a second sign of the same page and version writes none. The COO's sign is skipped.
- State: signed (the page ids this person has signed); for the COO, signoffs {rows: every sign, people: every C2M person with role label and whether the role is the administrator}.

## 2.40 Push 10e: public holidays, price list numbers and the dated-ahead preview (owner: Tahir; D-176, 20 Nov 2026)
- Holidays: the COO, Company settings → POST /api/c2m/holidays → c2m_holiday (+ c2m_audit entity holiday) → state holidays for every role → wdays on Approvals (stuck) skips them.
- Numbers: Create PDF → POST /api/c2m/pricedocs → in 1 transaction: lock c2m_setting pl_seq_<year>, next = 1 + the larger of it and the highest issued number, write it, insert c2m_price_doc (UNIQUE ref) → state nextDocRef shows the counter's next.
- Preview: a document dated ahead → POST /api/c2m/pricedocs/preview {audience, client, eff and till as Create PDF sends} → docData on the From date → rows (nothing saved, no number, not counted as a save) → the page shows them in step 4 and lists their changed rows in step 2 for reasons.

## 2.41 Groups on the VAN brand lists (owner: Tahir; D-231, 7 Dec 2026)
- Who writes: Tahir or Yawar, c2m_client_product.list_group and list_ord (POST /api/c2m/names/product/:id/group); migration 021 filled them once.
- Who reads: masterPacks (group, ord) → groupLists (order, row g) → the state's lists (every role that receives them), the PDFs (rows _g), the public pages (groups). Products carry listGroup and listOrd to the roles that see products.

## 2.42 Last year's sales and FED by truck date (owner: Tahir; D-241, 21 Dec 2026)
- Year-end reset: the first pull that sees O2S's fresh "Year-end reset" mark sets kept_at and kept_tag on every c2m_o2s_po_line, c2m_o2s_truck and c2m_o2s_production row O2S no longer holds (open_kg 0 on PO lines) instead of removing them. No pull removes a kept row. A kept row O2S holds again (same id) is current again.
- Who reads kept rows: month figures, sales and margin on the state, truck impact, Month end (they are history). Open orders read open_kg > 0 only; the PO screens read the current financial year only.
- FED: c2m_fed_rate (from_date, pct) is written when a FED change is saved or approved, with the day it starts. Each pull writes c2m_o2s_truck.net_price at the FED on the truck's date; month figures, the state's sales and truck impact read COALESCE(truck price, PO line price). c2m_o2s_po_line.net_price stays at today's FED (open orders, the PO checks).

## 2.43 Recipes to O2S (owner: Tahir; D-242, 24 Dec 2026)
- c2m_client_product, c2m_customer, c2m_client_pack, the approved Default recipe version and its lines, c2m_raw_material and c2m_material_grade → GET /api/c2m/recipes-for-o2s → O2S (raw material needed for open orders). Read only; C2M stores nothing about the read.
- Never sent: rates, costs, prices, margins, notes, people.
- O2S side (reading it, keeping a last copy, the raw material screen): not built yet; it is O2S's own change.

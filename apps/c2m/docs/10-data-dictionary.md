# 10. Data dictionary and glossary

Version 1.0.3 · 20 Oct 2026 · Owner: Yawar; Himayat for material classes · Rule: R-5h item 10 (D-20)
Changed in the next version (21 Oct 2026; piece 1 of 4 after Tahir's rulings D-89 to D-95; the version number is set at the push; 1.0.3 is live): 10.11 added: role, action, administrator, grantee (D-89, D-90).
Changed in 1.0.3 (20 Oct 2026; 1.0.2 went live on 20 Oct at 11:24): after review, D-88 (take off a list, the description, rows leaving chosen). 10.10 added (D-87).
Changed in 1.0.2 (19 to 20 Oct 2026; 1.0.1 went live on its own on 19 Oct at 23:19): 10.9 added (D-85); 20 Oct 2026: trucks moved, wasPack.
Changed in 1.0.1 (19 Oct 2026): 10.8 added (D-80).
Changed in 1.0.0 (19 Oct 2026): 10.7 added (D-74 to D-79).
Changed in 0.9.3 (19 Oct 2026): 10.6 added (VAN brand list margin, D-73).
Changed in 0.9.2 (19 Oct 2026): net_price without FED only; setting fed_pct; glossary FED; dealer list headings ex FED and with FED (D-72).
Changed in 0.9.1 (3 independent reviews, 18 Oct 2026 night): 10.4 added (fields and terms of D-60 to D-65).
Changed in 0.9.1 (documentation review, 18 Oct 2026): price and list revision status values as the code writes them; reprocessed set on the product page; rows for importedAt, nextDocRef, fam, typeName; full audit action list (in 04); customer segment list; product page has 5 tabs; new glossary words (Waiting on others, Waiting for date, With Tahir, Reports, Folder tabs, PO price against approved price).
Changed in 0.9.0: state fields priceHistory, poLines, importedAt, nextDocRef, fam, typeName; glossary Left rail, Find anything, Next move, Stuck, Family colour, Working table, GP bridge (D-53 to D-58).
Changed in 0.8.0: glossary entries Panel, Product page, Inputs, Setup, Topic and answer line (D-45 to D-52).
Changed in 0.7.0: channel values (D-44).
Changed in 0.4.0 and 0.5.0: is_base, applied, the settings, waiting and withdrawn approvals, audit actions; band values and budget figures removed (public repo).
Changed in 0.3.0 and 0.3.1: rs_per_kg fixed (1 rate of 1 kind, labour or FOH). Added nutrient_role, kind, product type, reprocessed, budget_kg_year, valid_from and valid_to, every status value and every pick list. Column-level detail of every table is in 04.

## 10.1 Key fields

| Field | Meaning | Unit or values | Source | Rule |
|---|---|---|---|---|
| net_price | Price per kg or L on the O2S PO line, without FED | Rs | O2S orders[].lines[].invoicePrice; / (1 + FED %) when fedMode is Inclusive (fed_pct, 5 now); 0 for free orders | F-10, D-72 |
| open_kg | Kg still to ship on a PO line | kg or L | ordered less dispatched; 0 when short-closed and not reopened, or in an "Old POs" customer | D-15 |
| truck_date | Day the truck counts as a sale | date | O2S shipments[].approvedDate (gate pass approved); a truck still loading is not a sale yet | D-16, D-60 |
| qty (recipe line) | Input per 1 kg (or L) of product, loss included | kg per kg | Majid; day 1 from Yawar's sheet | R-2 Recipes |
| rate | Latest purchase rate of a material grade | Rs per kg or L | Yawar, with source | D-10 |
| price_per_piece | Price of 1 packing item | Rs | Yawar, with source | D-19 |
| pieces, packs_per_outer | Pieces of an item per pack; for a secondary item, packs held by 1 outer | number | Yawar's packing bill | D-19 |
| kind (c2m_conversion_rule) | Which part of conversion a rate is | labour, foh | Yawar | D-25 |
| rs_per_kg (c2m_conversion_rule) | Rs per kg or L of 1 named rate of 1 kind. A product's conversion = the labour rate picked + the FOH rate picked | Rs per kg or L | Yawar's rates; base bands loaded at first load, from 13 Oct | D-25, F-16 |
| is_base (c2m_conversion_rule) | Whether the rate is a base band. Rates Yawar adds are 0 and beat the base bands | 0, 1 | Loader sets 1 on the bands; Yawar's form sets 0 | D-37 |
| rs_per_kg (c2m_freight_rate) | Freight per kg for a segment and region | Rs per kg | Yawar | D-05 |
| base_product_id (product type) | The product's type: a production line of budget V9, used to assign labour and FOH rates | a c2m_base_product name | Loader from budget V9 (A-16); Yawar changes it | D-25 |
| reprocessed | Whether the product is reprocessed; picks the solid reprocessed band. Set per product | 0 no, 1 yes | Yawar, product page, Cost and price by pack | D-04, D-25, D-30, D-47 |
| nutrient_role (c2m_material_type) | Whether a material class carries nutrients | nutrient, none, unclassified | Loader; Himayat changes a material's class | D-23 |
| nutrients_json | % of each nutrient field in a material grade | % (0 to 100) per field | Himayat | D-23 |
| target_gp | Target gross margin for the client product | %; blank = no target, never 0 | B2B sheet; override approved by Tahir | D-06 |
| budget_gp | GP in the FY 2026-27 budget | % | Budget V9 | A-13 |
| budget_kg_year | Kg (or L) a year in the FY 2026-27 budget | kg or L a year | Budget V9 | D-27, A-09 |
| valid_from, valid_to (c2m_price) | Effective date ("Takes effect from") and valid till of a client price. On approval valid_from becomes the later of the proposed date and the approval date; the price in force gets valid_to. An approved price with valid_from after today waits for its date (1 per pack) | date | Yawar proposes; Tahir approves | D-22, D-34, R-5i 3 |
| valid_from (c2m_conversion_rule) | First day a labour or FOH rate applies; today or earlier | date | Yawar | D-25 |
| valid_from, valid_till (c2m_list_revision) | New effective date and valid till of a VAN list | date | Yawar | D-28 |
| applied (c2m_list_revision) | Whether the revision's prices are in the list. An approval dated ahead stays 0 until the first load of C2M on or after its date | 0, 1 | C2M | D-34 |
| issued, valid_till (c2m_list_price) | Effective date and valid till of the VAN list; a VAN list PDF is dated from these | date | Loader (11 Oct); list revisions | D-14, D-28 |
| packing_mode | Who supplies packing | VAN, client, bulk | Yawar | D-26 |
| price_rule | How a client's price changes | time, po, list; blank = to set | Yawar | R-5 client price rule |
| importedAt (state, cfo and coo) | Day Yawar's sheets were loaded: the earliest c2m_recipe_step.at with action imported; the age of the items from his sheets on Today | date and time | C2M | D-54 |
| nextDocRef (state, cfo and coo) | Next free price list number, shown on the preview; fixed only when the PDF is created | VAN/PL/year/nnn | C2M (count of c2m_price_doc this year + 1) | D-14, D-58 |
| fam (state, products and white label list rows) | Family colour of the product's type | a colour code; grey when the product has no type | C2M (c2m-lib familyColour, 7 Brand Master colours in turn by type id) | D-55 |
| typeName (state, products) | Name of the product's type | a c2m_base_product name, or empty | C2M | D-25, D-55 |
| channel | Sales channel of a client product | White label, or VAN brand (1 product per VAN pack, sold in every channel; the sale keeps the O2S channel: COBO, VGreen, Dealer, Distributor, Farmer). D-44 | O2S | R-2, D-44 |

## 10.2 Pick lists, in full

| List | Values | Where |
|---|---|---|
| Roles | cfo, coo, production, qc, plant, viewer | user_module_roles |
| Recipe state | draft, review, endorse, cost, approved, old | c2m_recipe_version.state |
| Recipe step action | imported, written, sent, resent, reviewed, endorsed, cost_approved, sent_back | c2m_recipe_step.action |
| Price status | proposed, approved, sent_back, replaced, cancelled (a waiting price ended by a newer approval), withdrawn (a waiting price Tahir withdrew). Approved with valid_from after today = waiting for its date | c2m_price.status |
| List revision status | proposed, approved, sent_back, replaced, withdrawn (a waiting revision Tahir withdrew). Approved with applied 0 = waiting for its date | c2m_list_revision.status |
| Re-approval status | open, approved, dismissed | c2m_reapproval.status |
| Import item status | open, accepted, corrected | c2m_import_item.status |
| Import item kind | rate (a correction is saved as a rate), note (records the decision only) | c2m_import_item.kind |
| Import item area | Rates, Packing, Recipes, Products, Rules, Targets, Customers, Prices | c2m_import_item.area |
| Setting request status | open, approved, refused | c2m_setting_request.status |
| Target request status | open, approved, refused | c2m_target_request.status |
| Packing bill status | draft, approved | c2m_packing_bill.status |
| Data source status | Not yet run, Not yet set, Ready, Pulling, Read, Failed | c2m_source.status |
| Conversion kind | labour, foh | c2m_conversion_rule.kind |
| Rate scope (on the form) | general (all products), type (a product type), list (a list of products) | POST rules/conversion |
| Form | solid, liquid | c2m_client_product.form, scope_form |
| Sold per, material unit | kg, L | c2m_client_product.sold_per, c2m_raw_material.unit |
| Packing mode | VAN, client, bulk | c2m_client_product.packing_mode |
| Packing level | primary, secondary | c2m_packing_bill_line.level |
| Packing item kind | bag, pouch, bottle, can, drum, seal, inner, label, carton, cap, other, to itemise | c2m_packing_item.kind |
| Price rule | time, po, list | c2m_customer.price_rule |
| Customer group | White label, VAN brand, Both | c2m_customer.grp |
| Customer segment | White label, COBO, Dealer, Distributor, VGreen, Farmer | c2m_customer.segment |
| Freight segment | Dealer, Farmer | c2m_freight_rate.segment |
| nutrient_role | nutrient, none, unclassified | c2m_material_type.nutrient_role |
| Material classes (loaded) | Calcium and sulphur source (Ca%, S%: gypsum, Plaster of Paris, POP, calcium hydroxide); Non-nutrient: binder (starch, granulation agent, bentonite); Non-nutrient: filler (talc, fly ash); Non-nutrient: anti-caking agent (fume silica, silica); Non-nutrient: colour (dyes); Non-nutrient: pH adjuster (citric acid, NaOH); Non-nutrient: wetting agent or adjuvant; Potash source (K%); Potash and sulphate source (K%, SO4%); Nitrogen and phosphate source (N%, P%); Nitrogen source (N%; includes MEA); Phosphate source (P%); Sulphur source (S%); Humic source (Humic%, K%); Micronutrient (Zn%, Fe%, Mn%, Cu%, B%, Mg%); Organic source (N%, OM%: amino acid, poultry mud, press mud, molasses); Other input: to classify | c2m_material_type |
| Product types (loaded) | Compost Line, Granulation Line, Humic Line - Crystal, Humic Line - Pellets, Humic Line - Powder, Humic-Liquid, Micro Granule, Micro Nutrients-Liquid, NPK Line, Sulfur Coating Line, Traded-Solid; Yawar can add more | c2m_base_product |
| List names | dist, dealer, farmer | c2m_list_price.list_name, c2m_list_revision.list_name |
| List fields a revision may change | dist: now, mrp · dealer: nsv, disc (fraction; typed as % on screen), frp, mrp · farmer: pb, sn, snc | POST lists/revise |
| List columns that may leave the server | p, d, pack, prev, now, fed, mrp, terms, nsv, disc, net, netfed, frp, pb, sn, snc | safeRow in c2m-routes.js |
| Price list audiences | wl (white label client, monthly), dist (distributor and channel partner), dealer (dealer, Sindh), farmer_pb, farmer_sn, farmer_snc, web (website) | c2m_price_doc.audience, c2m_list_grant |
| Grant kind | list, client | c2m_list_grant.grant_kind |
| Monthly check kind | rate_check, tie_books | c2m_monthly_check.kind |
| Notice for | coo, cfo | c2m_notice.for_role |
| Exposure basis (screen only, not saved) | budget kg, run rate (last 3 months) | Margin screen switch |
| History basis (screen only, not saved) | cost approved on the truck's date; restated at today's labour and FOH rates | Margin screen switch |
| Settings | rate_warn_pct, reapprove_pct, red_share_pct, red_gap_pts, forward_months, fed_pct (Tahir approves; fed_pct is added by the first load, D-72); budget_gp, ambition_gp, wl_budget_gp, conv_budget_month (notice to Tahir; start at 0, set by the first load) | c2m_setting.k |
| Audit actions | the full list is in 04, c2m_audit (0.5.0 added cancelled, withdrawn, applied, cost moved since shown) | c2m_audit.action |

## 10.3 Glossary
- **GP**: gross profit margin, (price - cost) / price.
- **FOH**: factory overheads.
- **Labour rate, FOH rate**: named Rs per kg rates; each product takes 1 of each.
- **Bands (base bands)**: the conversion levels ruled on 13 Oct (Rs per kg, set by Yawar; loaded at first load), split into labour and FOH. Any rate Yawar adds beats them.
- **Conversion**: labour plus FOH charged to a product per kg.
- **Product type**: the production line a product is made on (budget V9).
- **Reprocessed**: a flag Yawar sets on a product; a reprocessed solid takes the solid reprocessed band.
- **Re-approval**: Yawar's approval of a new cost after a change moved it more than 3%.
- **Contribution floor**: lowest price that covers materials, packing, freight and the labour rate.
- **Waiting (approval)**: a price or list revision Tahir approved for a later date. It takes over by itself on that date; Tahir can withdraw it before then.
- **Freight inwards**: transport of materials to the plant. Material rates are delivered, so it is not part of FOH.
- **Locked in**: margin gap on POs already agreed.
- **Forward exposure**: margin gap on the coming months' expected volume, less kg already on open POs.
- **Rs at stake**: forward exposure in rupees, shown on the margin board.
- **Non-nutrient input**: binder, filler, anti-caking agent, wetting agent or adjuvant, colour, pH adjuster.
- **List revision**: a change to VAN brand list prices, approved by Tahir.
- **Sheet against C2M**: in Setup, From Yawar's sheets (0.8.0; Back Office before), comparing Yawar's 13 Oct sheet with C2M's cost today.
- **Panel** (0.8.0): the box that opens on the right of Today (full screen on a phone) to do 1 job or approval without leaving Today (D-46).
- **Product page** (0.8.0; tabs changed in 0.9.0): 1 page per client product with 5 tabs: Recipe, Cost and price by pack, Price history, Sales, History (D-47).
- **Inputs** (0.8.0): Materials (1 table: class, nutrient %, and for Yawar and Tahir the rate), Packing items and Packing bills (D-48).
- **Setup** (0.8.0): what drives C2M (customers, O2S link, Yawar's sheets, settings and targets, list access, records, documentation); it replaced Back Office (D-49).
- **Topic and answer line** (0.8.0): every screen opens with its topic in capitals and 1 line that answers it; longer explanations are under "How this works" (D-51).
- **COBO**: VAN's own outlets.
- **KAM**: key account manager.
- **White label**: products VAN makes under a client's brand.
- **FED**: federal excise duty, the only tax on VAN, on every product and client; the % is the setting fed_pct, 5 (D-72, 10.5).
- **MRP, FRP**: maximum retail price, farmer retail price.
- **NSV**: dealer price before discount.
- **PKT**: Pakistan time, Asia/Karachi.
- **Left rail**: the VAN navy column on the left of every C2M screen (0.9.0, D-53) with Find anything and the places.
- **Find anything**: Ctrl K, or the box at the top of the rail: finds a place, a client product, a customer, a material or a report.
- **Next move**: the 1 item at the top of Today that should be done first (B-12).
- **Stuck**: waiting more than 2 working days, Monday to Saturday (D-54).
- **Family colour**: the colour of a product's type, shown as a small square before its name (D-55).
- **Working table**: a table with search, filter chips with counts, a totals row and Export to Excel.
- **GP bridge**: the report that splits the change in GP between 2 months into price, volume, mix, cost and new and lost products (F-19).
- **Waiting on others** (0.9.0, D-54): the group on Today of items waiting with someone else, with who has each and its age.
- **Waiting for date** (0.9.0, D-56): the Prices view of prices Tahir approved for a later date.
- **With Tahir** (0.9.0, D-56): the Prices view of proposals waiting for Tahir (called Proposals before 0.9.0).
- **Reports** (0.9.0, D-57): the place for Yawar and Tahir with 14 report cards; 2 built, 12 after their pictures are approved.
- **PO price against approved price** (0.9.0, F-20): the report of O2S PO lines entered below the approved price.
- **Folder tabs** (0.9.1, D-59): the bordered tabs for the views inside a place, with counts in a badge.
- **priceHistory, poLines** (state, cfo and coo only): every approved price with its dates; every O2S PO line placed on a client pack, open or shipped, with its received date, ordered kg and price.

## 10.4 Added in 0.9.1 (owner: Yawar for figures, Tahir for controls; D-60 to D-65; version 0.9.1, 18 Oct 2026)

| Field or term | Meaning | Allowed values, unit | Rule |
|---|---|---|---|
| truck_date | The O2S gate pass approval date (approvedDate). A truck still loading has none and is not a sale yet | date | D-60, ruling 14 |
| foc (state) | Trucks of FOC lines (price 0): date, customer, group, brand, pack, packId, PO, kg, approved cost on the date. Not in sales or GP | list; kg or L; Rs per kg or L | D-62, ruling 14b |
| priceEnded (state, per pack) | The last approved price and its last day, when it has ended and no approved price is in force; the pack then has no price | {price Rs, till date} or null | D-62, ruling 3 |
| lastPoPrice (state, per pack) | The last O2S PO price of a white label pack, for information | Rs per kg or L, or null | D-62 |
| gpT | GP % of only the products of a customer that have a target; the customer's target and gap are judged on it | % | D-62 |
| GP on cost today | The same trucks at today's cost of each pack, beside GP on the approved cost on each truck's date | % | D-62 |
| GP at budget % | Actual costed sales x the budget GP %: what GP would be at budget, not the budget itself | Rs | D-62 |
| Short of target on open POs | Σ max(price for target − PO price, 0) x open kg: a shortfall to target, not a loss | Rs | D-62, D-15 |
| Method (GP bridge) | The part of the cost change between 2 months that comes from the 13 Oct change of conversion basis | Rs | D-62, D-35 |
| Left open from item N | A re-approval item holding the packs not ticked when item N was approved in part | text cause | D-61 |
| Monthly check data | rate_check: the 15 materials with the most Rs in the month, each with C2M rate, date, source, Rs and register rate; tie_books: ERP sales and COGS with C2M's own figures for the month | JSON in c2m_monthly_check.data_json; Rs | D-64 |

## 10.5 Added in 0.9.2 (owner: Yawar; Tahir ruled 19 Oct 2026, D-72)

| Field or word | Meaning | Unit or values | Rule |
|---|---|---|---|
| FED | Federal excise duty: the only tax on VAN, charged on every product and client. White label prices are without FED; the distributor and dealer lists show the price without and with FED; farmer prices include it | % (fed_pct, 5) | D-72, F-21 |
| fed_pct | The FED % C2M uses everywhere: O2S prices that include FED, distributor price with FED, dealer net with FED, the notes on every price list, and the farmer price without FED in the VAN brand list margin report (when built) | % above 0 and below 100 | D-72 |
| fedPct (state, document) | The FED % in the state for every role, and the FED % stored with each price list document when it is issued | % | D-72 |
| Net price ex FED, Net price with FED | Dealer list headings (were "Net price ex taxes" and "Net price with taxes") | Rs per pack | D-72 |

## 10.6 Added in 0.9.3 (owner: Yawar; Tahir ruled 19 Oct 2026, D-73)

| Field or word | Meaning | Unit or values | Rule |
|---|---|---|---|
| packId (in c2m_list_price.data_json) | The C2M VAN brand pack a list row is; set by Yawar in Reports, VAN brand list margin; absent = not linked. Never sent to a KAM | c2m_client_pack.id | D-73, B-18 |
| VAN brand list margin | The report of every linked VAN pack's GP on the distributor, dealer and farmer list against its cost today and the ambition GP | report | D-73, F-22 |
| Cost today, per pack | Cost today per kg or L x pack size | Rs per pack | F-22 |
| Dealer NSV, ex FED | The dealer net sale value before the additional discount, without FED | Rs per pack | F-22 |
| Below ambition | GP more than 0.05 points under the company ambition GP (ambition_gp) | state | F-22 |
| Not linked | A list row with no C2M pack yet: left out of the report's table, counted and listed under it | state | B-18 |
| suggested: check | A pack C2M proposes for a list row because the name, size and unit agree; it is saved only when Yawar presses Save, which counts it | state | B-18 |
| Pack no longer active | A list row linked to a pack whose product is now inactive: left out of the report until Yawar picks again or unlinks it | state | B-18 |

## 10.7 Added in 1.0.0 (owner: Yawar; Tahir ruled 19 Oct 2026, D-74 to D-79; version 1.0.0)

| Word or field | Meaning here | Allowed values or unit | Rule |
|---|---|---|---|
| cat (on sales, foc, open, poLines) | The buyer category from O2S on the PO | wl, dist, dealer, cobo, vg, farm | D-74 |
| Buyer line (cust) | The name C2M shows for a buyer: the client, distributor or dealer name; or COBO, VGreen; farmers by their farmer list (D-159; was Farmers and other); Other sales | text | D-74, D-159 |
| Farmers and other | Every farmer and other buyer, pooled, never named | 1 line | D-74 |
| Company GP target | Setting budget_gp: the target of any product with none of its own | % | D-75 |
| Against target | GP Rs less the GP the target asks for on the same sales (F-23) | Rs; "short Rs", "above Rs" or "on target" | D-79 |
| Restated | Past trucks at today's cost, for comparison only | switch on Margin | D-79 |
| Above: check | A client price more than 5 points over its target | state on Client prices | D-78 |
| Added row | A list row created by an approved revision for a VAN pack not on that list | items_json added 1 | D-77 |
| Approvals | The place that was Today, for Yawar and Tahir | place | D-76 |
| Back office | Removed in D-115: its tabs are in Setup | place | D-76, D-115 |
| More | The places kept out of the rail: Reports, Inputs, Guide | sheet | D-76 |

## 10.8 Added in 1.0.1 (owner: Yawar; Tahir ruled 19 Oct 2026, D-80 to D-83; version 1.0.1)

| Word or field | Meaning here | Allowed values or unit | Rule |
|---|---|---|---|
| Not a C2M pack | A VAN brand list row of a product C2M does not cost; it stays on the list and prints, but is left out of the VAN brand list margin report and does not block an added pack | mark set by Yawar | D-80 |
| noPack (c2m_list_price.data_json) | The row is marked not a C2M pack | 1, or absent | D-80 |
| noPackBy, noPackAt (data_json) | Who marked the row, and on which day | user name; date (Pakistan time) | D-80 |
| Not placed | A list row with no pack and no mark; while a list has one, no pack can be added to it | | D-80, I-43 |
| Left out (Margin) | A client or buyer line with trucks in the period but none costed: named in 1 line, with no figures | | D-83 |

## 10.9 Added in 1.0.2 (owner: Tahir and Yawar; D-85; version 1.0.2)

| Word or field | Meaning here | Allowed values or unit | Rule |
|---|---|---|---|
| Official name (c2m_client_product.brand) | The 1 name of a product: shown in C2M and printed on the price lists | text, at most 120 characters, no sign \|, the trade name only (Tahir, 20 Oct 2026), shared only by products whose pack sizes differ; formerly unique among VAN brand products | D-85 |
| O2S spelling (c2m_client_product.o2s_brand) | Another name O2S writes for the product; keeps its trucks costed until O2S is corrected | names separated by \|, together at most 120 characters | D-85 |
| listName, listP, listPack (c2m_list_price.data_json) | The name a list row had before it was renamed to a pack's official name; given back on unlink | text | D-85 |
| Names to settle | List rows with no pack, O2S names C2M cannot place, and linked rows under another name | | D-85 |
| Pack as C2M writes it | Size and unit, e.g. 1 L, 25 kg | | D-85 |
| Trucks moved by a name change | O2S trucks that would lose their cost under the product (leave) or be costed under it (join), with Rs (kg or L x O2S net price) and the first truck date | count, Rs | D-85, review 1.0.2 |
| Out of use (c2m_client_product.active = 0) | A VAN brand product taken out of use from Setup, Product names: off C2M's screens, the grid and Margin; nothing deleted; Put back in use sets active = 1 | 0 or 1 | D-86 |
| wasPack | The link a page showed for a list row when it sent a link; a different link now means the screen was out of date (409) | pack id or null | D-85, review 1.0.2 |

## 10.10 Added in 1.0.3 (owner: Tahir and Yawar; D-87; version 1.0.3)

| Word or field | Meaning here | Values |
|---|---|---|
| Master, master pack | C2M's VAN brand products and packs: each held once; the 3 lists are its price columns | a client pack id |
| Carry-over, Carry into the master | the one-time step that links today's list rows to master packs | done once, by Tahir or Yawar |
| Name (on the carry-over) | a product name as written on today's lists, pack size taken out; 1 pick per name for every list | text |
| C2M's guess | same name; same name without % or brackets; same spec and size; linked before | text |
| Leaves the printed lists | a row not carried: kept read only under dist_old, dealer_old or farmer_old | why: not in C2M, no pack of its size, another row kept for its pack |
| listMaster (state) | {carried {at, by} or null, old: rows kept read only} | |
| left (data_json) | {at, by, why} on a row that left | |
| Master order | products A to Z by official name, then packs small to large | |

| Take off a list | Tahir or Yawar takes a pack off 1 list, with a reason, no approval | why: text |
| Off the lists | every row taken off or left at the carry-over, with its prices and who, when and why; read only | |
| Description on the price lists | C2M's spec of a VAN brand product, printed on all 3 lists | at most 200 characters |
| listOld (state) | the rows off the lists: {id, list, name, prices, left} | |
| Waiting (carry-over) | a row whose picked product has no pack of its size: its pack or "Leaves the lists" is chosen | |

## 10.11 Roles (next version; D-89, D-90)

| Word or field | Meaning here | Values |
|---|---|---|
| Role | a named set of ticked actions; people hold 1 role in C2M | the 6 starting roles, or one made in Setup, Roles |
| Action | 1 thing a role may do or see, as a key such as price.propose | see 11.11 |
| Administrator | the COO role: every action, locked; creates and edits roles | Tahir, Ahmer Shehzad |
| role_key | the stored name of a role, made from its name (lower case, hyphens) | text, at most 30 characters |
| holders | the people who hold a role now (from user_module_roles) | user names |
| admin (state.me) | true for a person holding the administrator role | true or false |
| actions (state.me) | the keys the person's role holds | list |
| grantee (state.people) | a person whose role may print granted lists, so Setup lists them for list and client grants | true or false |

## 10.12 Added in piece 3 (owner: Tahir; D-94, D-95, D-98)

| Term | Meaning |
|---|---|
| Product family | A VAN product that has variants, for example Humi Grow or Fusion Potash (c2m_product_family) |
| Variant | A form of a family: Powder, Pellets, Granular. Each variant is its own VAN product with its own recipe, packs, cost and rates (c2m_product_variant) |
| Follows | A white label product takes the approved recipe, the material cost only, of a VAN product. Its packing, labour and overhead stay its own |
| Follower | A product that follows a VAN product |
| Only for this client | A pack tagged with 1 client and kept off the VAN lists (c2m_pack_ext) |
| Who supplies the packing | VAN (VAN packs it, needs a packing bill), Client (the client supplies the packing), Bulk (the client packs it; no VAN packing) |
| Group | VAN brand, White label or Both; it follows the client's products |
| client.add, variant.add | The actions: add a client, product and pack; add or tag a variant |

- Printed MRP (D-122): the MRP printed on a VAN brand pack; Farmer, Sindh credit price with FED rounded up to the next Rs 50 (no credit price: the higher of Punjab and Sindh). Not stored; worked out from the farmer list in force.
- Recommended MRP (D-122): the suggested retail price Yawar types on the Dealer and Distributor lists (field mrp), like the FRP; not the printed MRP. Was called MRP and Benchmark MRP.
- parts (sale, D-124): the 4 cost parts [materials, packing, conversion, freight], Rs per kg or L, of the cost version used for a truck; sent with each sale, not stored.
- Change record line (D-125): at, by (user name), entity, entity id, action, why, from c2m_audit; the screen adds the item's name and a kind (recipes, costs, prices, products, settings).
- Product, Variant, Pack, Client product (D-128): the 4 product words; see doc 07, "The 4 product words".

## 10.13 Added on 30 Oct 2026 (owner: Tahir; D-138 to D-140)
| Word | Meaning | Where |
|---|---|---|
| Variant | The form of a product: Powder, Pellets, Granular, Crystal. Never a size | Setup, Products and variants; Add a product; Add a variant |
| Pack | A size: 1 L, 3 L, 20 L, 25 kg. Each pack has its own packing bill | every product |
| Packing bill | The packing items for 1 pack (bag, label, carton) and how many of each | Costs, Packing cost |
| Find box | The search above a list; "2 of 59" = rows shown of rows in the list | every list |
| Delete | Removes an entry nothing uses, with a reason; its values stay in the change record | every list |
| Take out of use / Put back in use | Hides an entry from forms and pickers while every approved cost keeps it; undone from its row | materials, packing items, packing bills, clients, products |
| Default recipe | The approved recipe that sets a product's cost, price for target and margin | product page, Recipe |
| Another recipe | A second approved way to make a product (e.g. DAP in place of TSP), named; its cost is shown, never used | product page, Recipe; Recipes |
| Make default | Yawar switches the Default to another approved recipe; cost moves from that moment | product page, Recipe |
| Main | The name of a product's first recipe when none was given | recipe names |
| What changed | The box at login, and the Guide section, listing the updates for your job | login; Guide |
| CHANGELOG | The list of updates inside c2m.js (c2m.html until push 10h, 20 Nov 2026), 1 entry per release, each line marked with who it is for | c2m.js |

## 10.14 Added on 4 Nov 2026 (owner: Tahir; D-146)
| Word | Meaning | Where |
|---|---|---|
| At list price | A VAN brand PO price within 1% of the list price, above or below | VAN brand PO against its price list |
| Above list, Below list | A VAN brand PO price more than 1% above or below the list price | same |
| Not on its list | The PO's product and pack has no row, or no price in its column, on the list it is checked against | same |
| Cost only, no list | A client's own pack on a VAN brand PO: checked against its cost, never against a list | same |
| Not checked | A line C2M cannot check, with the reason (for example a farmer whose region is not known, or a PO dated before 11 Oct 2026) | same |
| region (PO line) | The customer's region from O2S, on each PO line (migration 009) | c2m_o2s_po_line |

## 10.15 Added on 5 Nov 2026 (owner: Tahir; D-149)
| Term | Meaning | Where |
|---|---|---|
| Next week's costs | Cost changes saved Tuesday to Sunday that go in at Monday 00:00 | c2m_cost_pending; Costs, Open next week's costs |
| Cost day | Monday: a cost change saved that day goes in at once | B-40 |
| Urgent change | A waiting change Yawar asks to go in now, with a reason; Tahir approves it | c2m_cost_pending.urgent, reason |
| First cost | The first cost of a material or packing item, the first freight rate of a segment and region, a new packing bill or one no pack uses: goes in at once | B-40 |
| Correct (minutes left) | Within 1 hour of a change going in, its saver corrects the figure | B-41 |

## 10.16 Added on 5 Nov 2026 (owner: Tahir; D-150)
| Term | Meaning | Where |
|---|---|---|
| Labour rate Low, High | Named labour rates, Rs per kg or L | c2m_lf_rate (kind labour) |
| FOH rate Low, High | Named FOH (factory overhead) rates, Rs per kg or L | c2m_lf_rate (kind foh) |
| On Low, On High | The labour or FOH rate a client product uses; Low when never moved | c2m_lf_pick |
| Not filled | A named rate with no figure yet; its packs are not costed | c2m_lf_rate.rs_per_kg NULL |
| Labour and FOH certificate | The CFO's monthly No change or Changed for the month before | c2m_monthly_check, kind lf_cert |

## 10.17 Added on 5 Nov 2026 (owner: Tahir; D-152)
| Word | Meaning | Where |
|---|---|---|
| Clients | The place for prices: White Label and VAN Brands | top bar |
| Brand page | 1 white label brand: recipe, cost by pack, prices, margin | Clients, White Label, client, brand |
| Existing price | The client's last PO price for the pack | c2m_o2s_po_line |
| Current price | The approved price in force today | c2m_price |
| Projected price | The price for the target GP at today's cost | worked on the page |
| Urgent price | A price or list revision in force the day Tahir approves it | c2m_audit, action urgent |

## 10.18 Added on 5 Nov 2026 (owner: Tahir; D-153)
| Word | Meaning | Where |
|---|---|---|
| List target | The target GP % of 1 VAN price list | c2m_setting lt_<list> |
| List freight | Freight Rs per kg for 1 VAN price list | c2m_setting lf_<list> |
| GP after freight | GP on a list price after the list's freight | worked on the page |

## 10.19 Added on 6 Nov 2026 (owner: Tahir; D-154)
| Word | Meaning | Where |
|---|---|---|
| Kg made | Kg produced in O2S in the month | c2m_o2s_production |
| Charged | Labour or FOH put into product costs on kg made | worked on Month end |
| Under or over charged | Actual labour or FOH less charged | Month end, Margin |
| COO check | The COO's monthly check of top material rates and every cost change | c2m_monthly_check kind coo_check |
| Lock | A month closed by the COO, its figures kept | c2m_monthly_check kind lock |

## 10.20 6 Nov 2026 (D-155)
- c2m_o2s_production.base: O2S's base name as O2S writes it on the production entry (for example Potassium Humate, NP 6.32), not a C2M production line. Matched to C2M products through O2S's product master (03 §3.36).

## 10.21 6 Nov 2026 (D-157)
| Word | Meaning | Where |
|---|---|---|
| From, Till | The dates a report shows; every report opens on the current month | Reports, the bar |
| Ticked rows | The rows a download holds; none ticked: every row shown | Reports |
| Labour + FOH | Labour and FOH (factory overhead) per kg or L in an approved cost, kept together | c2m_cost_version.conversion |
| Change (cost) | Against the same pack's approved cost before it; "first" for a pack's first cost | Cost history |
| GP at its start | GP of a client price at the cost in force on its first day | Price history |
| Against target Rs | GP Rs less the GP the target would give on the same sales | Margin by client and brand |
| First data load | The start of VAN list history in C2M (11 Oct 2026 for a list revised since) | Price history, VAN lists |
| lkey, lfr on an open PO row | The list an open VAN brand PO line is priced on, and that list's freight Rs per kg or L (null: not set) | state, open |
| c2m.rtcols.<report> | The columns a person hid on a report, kept in that browser | localStorage |

## 10.22 6 Nov 2026 (D-158)
| Word | Meaning | Where |
|---|---|---|
| Your own report | A report a person makes in Reports from 1 of 7 data sets | Reports |
| Data set | Sales, Open POs, Pack cost, Client prices, VAN list prices, Rates, Kg made | Your own report |
| Totals by group | 1 row per client, brand, month (and so on), adding what adds up | Your own report |
| Short of target Rs | What an open line's GP is below its target, in Rs (F-46) | Your own report, Open POs |
| Charged as | How Month end charged a production entry: for a PO, stock at its base's rate, stock at Low, base not known, no rate | Your own report, Kg made |
| c2m_saved_report | A saved report: id, owner (platform username), name (1 to 120 letters, once per owner), spec_json, created_at, updated_at (migration 013) | database |
| spec_json | The recipe: set (sales, open, costs, wlp for client prices, vanp for VAN list prices, rates, made), period ({q: month, last, m3, year or all} or {from, till}), cols (column keys in order), filters ({key: value}), show (rows or group), groupBy (a group key) | c2m_saved_report |
| saved_report (audit) | entity of the change record for save, rename and delete; old and new hold the name and the recipe | c2m_audit |
| c2m.rtcols.own | The columns hidden on Your own report's bar; cleared when the builder changes | localStorage |

## 10.23 7 Nov 2026 (D-159)
| Field | Meaning | Where |
|---|---|---|
| lkeyDefault | true when a farmer sale, FOC line or open PO line had no region in O2S and is taken as on the Farmer list, Punjab (R59); absent otherwise | state: sales, foc, open |
| dflt | true on a price check line of a farmer with no region, checked against the Farmer list, Punjab (R59) | state: listCheck.lines; c2m-pricecheck listFor and check |
| cust (farmer sale) | The farmer price list the sale was picked on: Farmer list, Punjab; Farmer list, Sindh cash; Farmer list, Sindh credit (R56); was Farmers and other | state: sales, foc, open, poLines, listCheck.lines |
| cat oth | A sale whose O2S channel is empty or not 1 of O2S's 6: the line Other sales | state: sales, foc, open, poLines |
| cat farm | Now Farmer lists (the 3 farmer list lines); was Farmers and other | page CATN, CAT1; lib CATS |

## 10.24 9 Nov 2026 (D-162)
| Term | Meaning | Where |
|---|---|---|
| Nutrient | 1 row of the nutrient list: shown as (label), full name, basis, measured as (% w/w or % w/v), hidden | c2m_nutrient; state nutrientList |
| Shown as (label) | How a nutrient is written everywhere and the key a recipe's analysis adds up by, e.g. N, K2O, Amino acids | c2m_nutrient.label |
| Basis | What the % is of: Total N, as K2O, free amino acids; empty when not stated | c2m_nutrient.basis |
| Checked | The QC Head has saved the material's nutrients; a nutrient not on its card counts as 0 | c2m_grade_check; state materials[].checked |
| Suggested nutrients | The nutrients a class proposes for its materials; they lock nothing | c2m_material_type.nutrient_fields; materials[].suggest |
| nutRows | A material's nutrients with %, certificate and its date | c2m_grade_nutrient; materials[].nutRows |
| notEntered | A material that carries nutrients and is not checked yet; on a recipe, the list of such materials | materials[].notEntered; recipes[].nutrients.notEntered |
| Declared grade | What a product's label promises, nutrient by nutrient, and the tolerance below it | c2m_declared_grade; state declared |
| Tolerance | Points below the label still taken as meeting it (0 = none) | c2m_declared_grade.tol |
| noRate | A material added with no rate, waiting for the CFO | materials[].noRate |
| m014 | true once migration 014's tables can be read | state m014 |

## 10.25 9 Nov 2026 (D-163)
| Term | Meaning | Where |
|---|---|---|
| Closed (recipe version) | A version not going ahead, closed with a reason; kept with lines and steps; not the product's latest | c2m_recipe_version.state = closed; step closed |
| path | default (Production Manager, QC Head, Plant Manager, CFO) or other (Production Manager, QC Head, CFO) | state recipes[].path |
| flags | Why a comment is needed to pass this recipe now | state recipes[].flags |
| backSig | The lines as they were when sent back | state recipes[].backSig; c2m_audit sent_back new_value.lines |
| % of mix | A line's share of the recipe's total kg per kg | Edit lines (page only) |

## 10.26 10 Nov 2026 (D-164)
| Term | Meaning | Where |
|---|---|---|
| % w/w | kg of nutrient per 100 kg | c2m_grade_nutrient.measure, c2m_declared_grade.measure = w/w |
| % w/v | kg of nutrient per 100 L (g per 100 mL); can be above 100 | measure = w/v |
| Density | kg per L at 20 °C, as supplied (material) or finished (product), with its source and date | c2m_density; state materials[].density, productDensity |
| basis (analysis) | w/w for a product sold per kg, w/v for one sold per L | state recipes[].nutrients.basis |
| rho | The product density the analysis is shown with | state recipes[].nutrients.rho |
| noDensity | The materials whose density is missing for a nutrient | state recipes[].nutrients.fields[].noDensity |

## 10.27 10 Nov 2026 (D-166)
| Term | Meaning | Where |
|---|---|---|
| Role page | The page about a person's role in C2M, read and signed once per version | page ROLE_PAGES; c2m_audit entity signoff |
| Sign-off | A person's signature on a role page version, with the date and time | c2m_audit, entity signoff, entity_id "page:version"; state signed |

## 10.28 10 Nov 2026 (D-167)
| Term | Meaning | Where |
|---|---|---|
| Notices read | The newest notice id a person has marked as read | c2m_audit entity notices_read; state noticesReadUpto |
| Price list issuer | The name and role printed under "Issued by" on a price list and its preview | c2m-pricelist.js ISSUER; state issuer |

## 10.29 17 Nov 2026 (D-170)
| Term | Meaning | Where |
|---|---|---|
| Go-live window | The days until golive_until when cost changes go in at once and recipes from the sheet go straight to the CFO | c2m_setting k golive_until; state golive |
| golive_reset | The last day whose close has run, so the close runs once | c2m_setting k golive_reset |
| Opening product | A client product with a recipe version imported from Yawar's sheet (note starts "Imported from") | state golive.opening |

## 10.30 20 Nov 2026 (D-176)
| Term | Meaning | Where |
|---|---|---|
| Public holiday | A day the COO lists; working days skip it | c2m_holiday (day, name, added_by, added_at); state holidays |
| pl_seq_<year> | The last VAN/PL number used in that year | c2m_setting k pl_seq_2026 and so on; not shown in Company settings |
| targetOwn, targetDefault | On a product, sale or open PO in the page: the server's own target, and true when the page filled it from the company target | page state only |

## 10.31 1 Dec 2026 (D-199)
| Term | Meaning | Where |
|---|---|---|
| What I sent | The last 30 days of what a person sent and what became of it | page only (mySent) |
| Sent tag | Amber outline = with the next person; green = approved; red = sent back or refused; grey = closed or accepted | page only (.stag s-wait, s-ok, s-back, s-off) |
| Accepted below target | A pack price or white label client the COO accepts below target until a review date | c2m_accept; state accepts, acceptReady |
| Acceptance ended | The acceptance no longer holds: cost up, price down, GP more than 2 points below the accepted GP, or the date passed | page only (accOf) |
| decide_reason | The COO's reason for refusing a setting or target change | c2m_setting_request, c2m_target_request |

## 10.32 1 Dec 2026 (D-200)
| Term | Meaning | Where |
|---|---|---|
| Monthly price review | The CFO's review of each VAN list and white label client for a month: No change, or a package | c2m_review; state reviews, m019 |
| Package | The new prices of 1 client (or 1 VAN list) sent together, approved or sent back as a whole | c2m_price.batch_id; c2m_list_revision (1 per list) |
| Monthly review / Mid-month | A VAN list package from the 1st of next month, or from the day the COO approves it | POST /lists/revise when: month | now |
| Review month | From the 15th, next month; before it, this month | revMonth (server), revMonthC (page) |

## 10.33 1 Dec 2026 (D-202)
| Term | Meaning | Where |
|---|---|---|
| Master price table | The 5 VAN lists side by side, 1 row per pack, price by hand, GP on cost beside it | page (ncpVan) |
| The 5 lists | 1 Distributor and dealer (store dist, now); 2 Distributor and dealer, Sindh (dealer, nsv); 3 Farmer, Punjab (farmer, pb); 4 Farmer, Sindh (sn); 5 Farmer, Sindh credit (snc) | c2m_list_price |
| Send (bundle) | The revisions of 1 send of the master table | c2m_list_revision.bundle_id |
| Check | A price that is not above the price it should be above (list 2 over 1, 4 over 3, 5 over 4); never blocks | page (mxChecks) |

## 10.34 7 Dec 2026 (D-231)
| Term | Meaning | Where |
|---|---|---|
| Group on the price lists | A VAN brand product's nutrient family, as on van.com.pk: N Nitrogen, P Phosphate, K Potash, NPK, SEC Secondary nutrients, MICRO Micronutrients, SOIL Soil amendment | c2m_client_product.list_group |
| Place in the group | 1 first; blank last; solids and liquids each in this order | c2m_client_product.list_ord |
| Not grouped yet | A product with no group: printed last, listed on Approvals | page, PDF |
| Heading row | The group's name on its own row before its first product | page, PDF, public pages |

## 10.35 7 Dec 2026 (D-237)
| Term | Meaning | Where |
|---|---|---|
| Worked MRP | Farmer, Sindh credit price with FED, up to the next Rs 50 | Printed MRP table |
| Printed MRP | The MRP printed on the pack; set by the CFO or the COO | c2m_list_price.data_json pmrp (farmer row) |
| Set by, on | Who set the printed MRP last, and when (Pakistan time) | data_json pmrpBy, pmrpAt (farmer row); not sent to KAMs |
| Highest list price | The highest list price of the pack, today's or waiting: the printed MRP may not be below it | Printed MRP table |

## 10.36 21 Dec 2026 (D-241)
| Term | Meaning | Where |
|---|---|---|
| Kept | Last year's PO line, truck or production row kept at the year-end reset; history, no open kg | kept_at, kept_tag on c2m_o2s_po_line, c2m_o2s_truck, c2m_o2s_production |
| Truck price | The truck's sales price per kg at the FED on its date | c2m_o2s_truck.net_price |
| FED from | The day a FED rate starts, for trucks | c2m_fed_rate.from_date |
| Pull anyway | The COO's pull after a refused pull, with his reason | issues of the sync run; c2m_audit action "pull anyway" |

## 10.37 24 Dec 2026 (D-242)
- No new table or column. The fields GET /api/c2m/recipes-for-o2s sends are listed in doc 05, 24 Dec 2026.

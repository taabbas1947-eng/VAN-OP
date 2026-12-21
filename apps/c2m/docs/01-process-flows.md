# 1. Process flow diagrams

Version 1.0.3 · 20 Oct 2026 · Owner: Yawar (CFO) keeps it current; Tahir approves changes · Rule: R-5h item 1 (D-20)
Changed in the next version (21 Oct 2026; piece 1 of 4; the number is set at the push): 1.21 added: a role is made or changed (D-89, D-90).
Changed in 1.0.3 (20 Oct 2026; 1.0.2 went live on 20 Oct at 11:24): after review, 1.20: take a pack off a list, the description, rows leaving chosen (D-88). 1.20 added: 1 master list and the carry-over into it (D-87); 1.19 Product names keeps official names and O2S spellings only, list rows are no longer settled there.
Changed in 1.0.2 (19 to 20 Oct 2026; 1.0.1 went live on its own on 19 Oct at 23:19): 1.19 added: product names, 1 name everywhere (D-85). 20 Oct 2026: the check of trucks before saving a name change.
Changed in 1.0.1 (19 Oct 2026): 1.17 a list row can be marked "not a C2M pack" and the report colours against each product's target (D-80, D-81); 1.18 the Not placed step in the VAN brand price flow (D-80).
Changed in 1.0.0 (19 Oct 2026): 1.18 added: where each job is done for Yawar and Tahir from 1.0.0, the white label client price flow and the VAN brand price grid flow (D-76 to D-79). 1.15 stands for the other roles.
Changed in 0.9.3 (19 Oct 2026): 1.17 VAN brand list margin added to the Reports flow, with the link step (D-73).
Changed in 0.9.2 (19 Oct 2026): the 12 unbuilt reports carry no version number (built after their pictures are approved).
Changed in 0.9.1 (3 independent reviews, 18 Oct 2026 night): 1.3 approve ticked only leaves the rest in a new item (D-61). Other 0.9.1 logic is in 03, 3.16.
Changed in 0.9.1 (documentation review, 18 Oct 2026): 1.1 cost approval checks every pack is fully costed (D-40); 1.3 rate and packing price saves do not yet leave out waiting packs (I-18), Tahir sees re-approvals under Waiting on others; 1.5 and 1.7 place names; 1.6 refusals (D-40, D-44, D-56); 1.11 2 re-approval items; new diagrams 1.9 to 1.13, new 1.16 Today and 1.17 Reports; 1.15 Reports, 6 Prices views, 5 product page tabs; rule numbers on every step.
Changed in 0.9.0: no flow changed. Where work is done stays as 1.15; Today now orders it (next move, groups, ages: D-54) and Reports join for Yawar and Tahir (D-57).
Changed in 0.8.0: new 1.15 Where each job is done (the screen redesign, D-45 to D-52); place names in 1.3, 1.4, 1.5 and 1.9 moved to the 0.8.0 screens.
Changed in 0.7.0: new 1.14 VAN brand products (D-44).
Changed in 0.6.0: cost approval waits until every pack is costed (D-40); re-approval measured from the approved cost and checked again on approval (D-41).
Changed in 0.4.0 and 0.5.0: rate order (rates Yawar adds beat the base bands); approvals dated ahead wait for their date, only 1 may wait, Tahir can withdraw it; O2S pull lock frees itself after 10 minutes; Tahir sees re-approvals under "For your information"; no real figures in this file (public repo).
Changed in 0.3.0 and 0.3.1: re-approval is now approve all, approve ticked, or close with a reason, and has 8 triggers. New flows: labour and FOH rate choice, Himayat's Materials, VAN list revision, O2S pull, price proposal with dates.

Rule references: R-2 = Design Record section 2; R-5b to R-5i = Design Record sections 5b to 5i; D-xx = 06-decisions.md; F-xx = 09-formulas-and-rules.md.

Legend: each subgraph is a lane (a role and its named owner). A dashed arrow is a send back. A rounded box is a start or end. A diamond is a decision. C2M has no reopen: once approved, an item changes only through a new item (a new recipe version, a new price, a new revision); withdraw (1.6, 1.7) is the only undo, and only before the date. Diagrams are Mermaid; they render on GitHub and in most Markdown viewers. The app's Setup, System documentation, shows the source text.

## 1.1 Recipe (owner: Majid; R-2 People and rights; D-08, D-09; R-5i 1 and 2)

```mermaid
flowchart LR
  S([Start: a change, or an imported recipe that does not rebuild]) --> A
  subgraph Production [Majid, Production Manager]
    A[Write new version or check imported recipe · D-08] --> B[Send for review]
  end
  subgraph QC [Himayat, QC Head]
    C[Review inputs and nutrient analysis · D-08, D-23]
  end
  subgraph Plant [Fahim, Plant Manager]
    D[Endorse recipe, nutrients and cost · D-08]
  end
  subgraph CFO [Yawar, CFO]
    E{Every pack fully costed: material rates, packing for a VAN-packed pack, labour and FOH above Rs 0? · D-40}
    E -- yes --> F([Approved: official recipe, dated cost version per pack · D-16])
    E -- no --> E2[Refused, naming each pack and what is missing · D-40]
  end
  B --> C --> D --> E
  C -. send back: reason + advice · D-09 .-> A
  D -. send back .-> A
  E -. send back .-> A
  A -. resend goes straight to whoever sent it back · R-5i 1 .-> C
```

- 1 version in progress per client product (R-2 Recipes).
- A one-time change (e.g. TSP replaced by DAP) was an ordinary new version (R-5i 2, D-22). Since 30 Oct 2026 (D-140) it is another recipe of the product, kept beside the Default: see 1.24.
- On cost approval the previous approved version becomes "earlier version" and every pack gets a new dated cost version.
- Cost approval is refused, naming the pack, until every pack is fully costed on the version: material rates, a priced packing bill for a VAN-packed pack, a labour and a FOH rate (D-40, 0.6.0).
- The plant is not forced to make the C2M recipe for now (R-5c).

## 1.2 Rate change (owner: Yawar; R-2 Rates; D-10)

```mermaid
flowchart TB
  subgraph CFO [Yawar, CFO]
    A[Try a new rate, with source · D-10] --> B{Rise or drop above rate_warn_pct? · F-01}
    B -- yes --> W[Did you mean? Tick 'Yes, I meant this rate'] --> C
    B -- no --> C[Effect shown: every pack, cost now and after, approved cost and %, Rs on open POs, price for target · D-10, D-41]
    C --> D{Save or drop · D-10}
    D -- drop --> X([Nothing changes])
    D -- save --> E[Rate saved, dated, with source, every recipe recosts · D-10, D-16]
  end
  E --> F{Any pack moved more than reapprove_pct from its approved cost? · F-11}
  F -- yes --> G[1 re-approval item for this cause · see 1.3 · D-41]
  F -- no --> Y([Done])
```
No approval by Tahir for rates (D-10). Packing item prices follow the same flow (D-19).

## 1.3 Re-approval (owner: Yawar; R-2 Cost; R-5i 6; changed in 0.3.1)

Triggers. Each makes 1 item for its cause, holding every pack whose cost now differs from its approved cost by more than reapprove_pct (3%). A pack already waiting in an open item is left out (not yet for a rate save or a packing price save: open issue I-18).
1. A material rate saved (Inputs, Materials).
2. A packing item price saved.
3. A packing bill edited.
4. A packing bill assigned to a pack.
5. A labour or FOH rate added or retired.
6. A product's type changed.
7. A product's reprocessed flag changed.
8. A rate corrected in the import queue.
Also: closing an item makes a new item if packs still differ for another cause (0.3.1).
If a pack's cost moved again between the item being shown and Yawar approving it, C2M approves today's cost and writes "cost moved since shown" in the change record, with the shown and the approved figure (0.5.0).
Each pack shows its last approved cost as "from" and the % against it. On approval each pack is checked again: one now within reapprove_pct of its approved cost, or no longer fully costed, keeps its approved cost and is named (D-41, 0.6.0).

```mermaid
flowchart TB
  T([Trigger 1 to 8]) --> I[Item on Yawar's Today, worked in a panel · R-2 Cost]
  subgraph CFO [Yawar, CFO]
    I --> Q{Decide · R-2 Cost}
    Q -- Approve all, 2 steps --> A1[New dated cost version for every pack still over the % and costed · D-41, D-43]
    Q -- Approve ticked only --> A2{At least 1 ticked? · B-01}
    A2 -- no --> R1[Refused: tick at least 1 pack, or close]
    A2 -- yes --> A3[New cost for ticked packs; the packs not ticked go into a new open item 'Left open from item N' · R-5i 6, D-61]
    Q -- Close: the change was wrong --> Z1[Write why in the box · R-2 Cost] --> Z2[Item closed, approved costs unchanged · R-2 Cost]
  end
  subgraph COO [Tahir, COO]
    V[Sees open items under 'Waiting on others' on Today: with Yawar, re-approve, with its age; Open shows the packs read only; the administrator may approve or close from the route (D-96, replaces D-54)]
  end
  Z2 --> Z3{Packs still differ for another cause? · R-2 Cost}
  Z3 -- yes --> I
  Z3 -- no --> E([Done])
  A1 --> E
  A3 --> E
  I -.-> V
```

## 1.4 Labour and FOH rate choice (owner: Yawar; D-25; R-5i 7; F-05, F-16)

```mermaid
flowchart TB
  subgraph CFO [Yawar, CFO: Setup, Settings and targets]
    A[Add a named rate: labour or FOH, Rs per kg, from date today or earlier] --> B{Applies to}
    B -- all products --> B1[Optional: form, reprocessed, pack range]
    B -- a product type --> B2[Pick the type]
    B -- a list of products --> B3[Tick the products]
    B1 --> C{Checks pass? future date, pack range, form · 0.3.1}
    B2 --> C
    B3 --> C
    C -- no --> X[Refused with the reason]
    C -- yes --> D[Saved, applies from its date by itself]
    R[Retire a rate, with why] --> R1{Every pack still has a labour and a FOH rate?}
    R1 -- no --> X2[Refused: add the replacing rate first]
    R1 -- yes --> R2[Retired]
  end
  subgraph C2M [C2M, for every product and kind]
    P1{Product listed on a rate of this kind?} -- yes --> W[Take it]
    P1 -- no --> P2{Rate for its product type?} -- yes --> W
    P2 -- no --> P3{Rate Yawar added for all products that fits form, reprocessed, pack?} -- yes --> W
    P3 -- no --> P4[Base band that fits form, reprocessed, pack] --> W
    W --> SUM[Conversion = labour picked + FOH picked · F-16]
  end
  D --> P1
  R2 --> P1
  SUM --> RA[Moved costs go to re-approval · 1.3]
```
Any rate Yawar adds beats the base bands (D-37). Within a level: more conditions first, then the latest date, then the narrower pack range, then the newest (decision table in 03). The base bands (Rs per kg, set by Yawar; loaded at first load) are 4 rates for all products, marked is_base: solid not reprocessed, solid reprocessed, liquid packs 10 L and above, liquid packs below 10 L. Each band is split into a labour rate and a FOH rate (A-15). Freight inwards is not part of FOH (D-38). The reprocessed flag is set per product (D-30).

## 1.5 Material class and nutrient % on Inputs, Materials (owner: Himayat; D-23, D-48; R-5i 4 and 4a)

```mermaid
flowchart LR
  subgraph QC [Himayat, QC Head: Inputs, Materials]
    A[Today: N materials need a class or nutrient %, opens in a panel · D-46] --> B[Inputs, Materials, filter To do · D-48]
    B --> C{Class right? · D-23}
    C -- no --> D[Pick class, Save class · D-23]
    D --> D2{New class adds no nutrients? · R-5i 4a}
    D2 -- yes --> D3[Nutrient values cleared, old values kept in the change record · D-23]
    D2 -- no --> E
    C -- yes --> E{Nutrient source? · R-5i 4a}
    E -- yes --> F[Enter % per field; 'Blank fields are 0' starts unticked, tick it only when the certificate shows none · R-5i 4; corrected 9 Nov 2026, the code never ticked it. After migration 014 replaced by the material card, 1.39] --> G([Complete])
    E -- no --> G2([Adds no nutrients: nothing to enter · R-5i 4a])
    D3 --> G2
  end
  subgraph CFO [Yawar, CFO]
    Y[Can do the same in Inputs, Materials, and sees and saves the rate; adds materials with a rate · D-10, D-48]
  end
```
Non-nutrient inputs (binder, filler, anti-caking agent, wetting agent or adjuvant, colour, pH adjuster) count in recipe weight and cost and add 0 to the analysis. No rates or cost are shown on this screen.

## 1.6 Price proposal (owner: Yawar proposes, Tahir approves; R-2 Prices; D-06, D-22, D-34; R-5i 3)

```mermaid
flowchart LR
  subgraph CFO [Yawar, CFO]
    A0[Prices, To change: Propose opens a side panel · D-56] --> A
    A[Price, reason the client will read, Takes effect from today or later, valid till · D-22, D-34] --> K{Refused? pack not costed · D-40; VAN brand pack · D-44; client reason empty · D-56}
    K -- yes --> KX([Refused with the reason])
    K -- no --> B{GP below target on cost today? · D-06}
    B -- yes --> R[Written below-target reason required · D-06] --> C
    B -- no --> C{Another price already waiting for Tahir for this pack? · D-22}
    C -- yes --> X[Refused: wait for Tahir]
    C -- no --> W[Waiting for Tahir]
    F[Revise and resend: replaces the sent-back proposal]
  end
  subgraph COO [Tahir, COO]
    W --> D{Approve, 2 steps, or send back}
    D -- send back with reason --> F
    D -- approve --> G{Takes effect after today?}
    G -- no --> E([In force now: previous price taken now, old price ends today])
    G -- yes --> H[Approved, waiting for its date: today's price stays in force until then]
    H --> H2{Another approved price already waiting for this pack?}
    H2 -- yes --> H3[The older waiting price is cancelled; change record says 'cancelled']
    H --> WD[Tahir can Withdraw it, with why, before its date]
    WD --> WD2([Withdrawn: today's price stays; change record says 'withdrawn'])
  end
  F --> W
  H -. on its date .-> E2([Takes over by itself: the price in force is picked by date])
```
Only 1 approved price may wait for its date per pack. The approve reply is {ok, waitsUntil, cancelled}.

## 1.7 VAN brand list revision (owner: Yawar proposes, Tahir approves; D-28; R-5i 10)

```mermaid
flowchart LR
  subgraph CFO [Yawar, CFO: Prices, VAN brand lists]
    A[Revise a list: type only the prices that change, Now and change % shown · D-28] --> B[Reason, effective from today or later, valid till · D-28, D-34]
    B --> C{A revision already waiting for this list, or an approved one waiting for its date? · D-34}
    C -- yes --> X[Refused]
    C -- no --> W[Proposed · D-28]
    F[Revise and resend: replaces the sent-back revision · D-09]
  end
  subgraph COO [Tahir, COO]
    W --> D{Approve, 2 steps, or send back · D-28}
    D -- approve, dated today or earlier --> E([Applied: list rows, previous prices and list dates change, new PDFs use them · D-28, D-42])
    D -- approve, dated ahead --> WT[Approved, waiting for its date · D-34]
    WT -- first load of C2M on or after its date --> E
    WT -- Tahir withdraws, with why --> WX([Withdrawn: the list stays as it is · D-34])
    D -- send back with reason --> SB[Sent back · D-09]
  end
  SB --> F --> W
```
Only 1 revision may wait per list. While an approved revision waits for its date, a new revision of that list is refused: Tahir withdraws it first, or Yawar waits until it takes effect. C2M applies a waiting revision on its first load on or after the date; the change record says "applied", once. The approve reply is {ok, waitsUntil}.
Dealer discount is typed as % on the screen and stored as a fraction, also on revise and resend. Distributor price with FED and dealer net prices are worked out. The previous price on a distributor list is the price on the last distributor list issued (D-42, 0.6.0).

## 1.8 O2S pull (owner: Yawar or Tahir; D-12, D-21)

```mermaid
flowchart LR
  subgraph People [Yawar or Tahir]
    A[Pull now, Setup, From O2S · D-12]
  end
  subgraph C2M [C2M]
    A --> B{Another pull running? · D-21}
    B -- yes, started less than 10 minutes ago --> X([409: a pull is already running])
    B -- no --> C[Mark O2S source Pulling · D-21] --> D[Read app_state row 1, read only · D-12, D-21]
    D --> E[Copy PO lines and trucks, remove rows from older pulls · D-16]
    E --> F{Failed?}
    F -- yes --> G([Source Failed with the reason, previous pull's data stays · D-21])
    F -- no --> H([Source Read, counts and issues shown · D-21])
  end
```
1 pull at a time. A pull left "Pulling" for more than 10 minutes (for example after a crash) frees itself, so the next Pull now runs (0.5.0). C2M never writes to O2S.

## 1.9 Client price rule (owner: Yawar; R-5 client price rule)

```mermaid
flowchart LR
  subgraph CFO [Yawar, CFO: Setup, Customers]
    A[Open a customer · R-5] --> B{Price rule · R-5}
    B -- time --> T[Time-based, with cycle e.g. monthly · R-5]
    B -- po --> P[Fixed for each PO · R-5]
    B -- list --> L[VAN brand list prices · D-28]
    T --> S[Save: rule, cycle, region, O2S names · R-5, D-05]
    P --> S
    L --> S
    S --> E([Saved, in the change record · D-20])
  end
```
- Time-based (e.g. Client X, monthly): POs received before the effective date are supplied at the PO price.
- PO-based (e.g. Client Y): the price is fixed for that PO.
- Others: to be set by Yawar in Setup, Customers (A-06).

## 1.10 Price list documents (owner: creator; D-14)

```mermaid
flowchart LR
  subgraph Maker [Yawar or Tahir; a KAM for granted lists only]
    A[Prices, Price lists: pick audience and client · D-14] --> B{KAM? · R-2 People and rights}
    B -- yes --> G{List or client granted? · R-2}
    G -- no --> X([403: not granted])
    G -- yes --> F
    B -- no --> F[Pick fields, dates, reference, note, reasons · D-14]
    F --> V[Check the preview: number, issued and effective block, 2 signatures · D-58]
    V --> C[Create PDF: C2M numbers it VAN/PL/year/number and saves the rows · D-14]
    C --> E([PDF prints as issued; a distributor list sets each row's previous price · D-42])
  end
```
Pick audience, pick fields, set dates and reference, check the document, Create PDF. Cost and margin are never available as fields. With no effective date typed, a white label PDF takes the client's own latest approved price date, and a VAN list PDF takes its own list's dates (0.3.1). A document dated ahead shows the prices in force on that date: waiting list revisions applied over today's rows, and the client prices in force on that date (0.5.0). Every page carries the footer and "page n of N"; there is no blank last page (0.5.0). KAMs download only granted lists, cannot set notes, dates or reasons, and the grant is checked again on download.

## 1.11 Import (owner: Yawar; D-07, R-4)

```mermaid
flowchart LR
  L[Loader, once, from Tahir's PC · D-07, R-4] --> Q[Items from Yawar's sheets on Yawar's Today · D-07, D-46]
  subgraph CFO [Yawar, CFO]
    Q --> D{Accept or correct · D-07}
    D -- accept --> A([Accepted, pre-fill kept · D-07])
    D -- correct, with why --> K{Rate item? · D-07}
    K -- yes --> R[Saved through the rate controls: digits, warning, re-approval · D-10]
    K -- no --> N([Decision recorded only; the figure does not change · D-07])
    R --> A2([Corrected · D-07])
  end
```
Day-1 masters load from Yawar's sheets with `loader/load-import-pack.js` (in the C2M App folder on Tahir's PC, outside apps/c2m, because the loader and the import pack hold Yawar's figures). Every conflict or data question stays open in Yawar's import queue until he accepts or corrects it. A rate correction passes the rate controls and can make a re-approval item. The 13 Oct cost is loaded as Yawar's sheet; the move to the bands waits in 2 re-approval items, 1 for white label packs and 1 for VAN brand packs (A-19, D-44).

## 1.12 Settings and targets (owner: Yawar proposes, Tahir approves; D-18, D-06)

```mermaid
flowchart LR
  subgraph CFO [Yawar, CFO: Setup, Settings and targets]
    A[Change a setting or ask a client target · D-18, D-06] --> B{Threshold or target? · D-18}
    B -- budget line --> N([Applied at once, notice to Tahir · D-18])
    B -- threshold or target --> W[Request waits for Tahir; 1 open target request per product · D-06]
  end
  subgraph COO [Tahir, COO]
    W --> D{Approve or refuse, in a panel on Today · D-18, D-46}
    D -- approve --> Y([Value applied · D-18])
    D -- refuse --> Z([Nothing changes · D-18])
  end
```
Thresholds (rate warning, re-approval, red flag share and gap, forward horizon) and client target overrides: Yawar proposes, Tahir approves or refuses (2 steps). Only 1 open target request per product. Budget and ambition lines (budget_gp, ambition_gp, wl_budget_gp, conv_budget_month) start at 0 in the migration and are set by the first load; a later change applies at once with a notice to Tahir.

## 1.13 Monthly (owner: Yawar and Tahir; D-18)

```mermaid
flowchart LR
  M([1st of the month: jobs on Today · D-54]) --> Y1
  M --> T1
  subgraph CFO [Yawar, CFO]
    Y1[Enter last month's actual labour and FOH · D-18] --> Y2([Shown against conv_budget_month · D-18])
    Y3[Tie to the books: ERP sales and COGS · D-18] --> Y4([Gap shown · D-18])
  end
  subgraph COO [Tahir, COO]
    T1[Check the top 15 rates against the purchase register · D-18, D-39] --> T2([Marked done; Yawar is refused this check · D-18])
  end
  M --> Y3
```
Yawar enters actual labour and FOH; C2M shows them against conv_budget_month. Re-entering a month keeps the earlier values in the change record (0.5.0). Tahir (second person) ties the top 15 rates to the purchase register; Yawar cannot do this check. Yawar enters ERP sales and COGS to tie C2M to the books.

## 1.14 VAN brand products (owner: Yawar; D-44, ruling 8, 18 Oct 2026)

```mermaid
flowchart TB
  S[Yawar's Master Cost Sheet, VAN Brands tab: 1 column per pack · D-44] --> L[Day-1 load: 1 C2M product per VAN product, its packs, 1 recipe, a packing bill per pack · D-44, D-19]
  L --> C[1 approved cost per pack: Yawar's figure; today's cost on the bands · D-44, A-19]
  O[O2S truck: buyer, channel, region, brand, pack, PO price · D-12] --> M{White label? · D-44}
  M -- yes --> W[Client's own product and pack · D-03]
  M -- no --> V[The VAN pack with that brand and pack size, whoever buys it · D-44]
  V --> G[Sale keeps buyer, channel and region; GP = PO price less the pack's cost on the truck's date · D-16, D-44]
  C --> G
```
- A product whose packs carry different recipes in Yawar's sheet is held as 2 products (each keeps 1 recipe), e.g. a 3 L pack costed with other quantities.
- A VAN pack has no single price: each channel has its own list. VAN prices change through the VAN brand list revisions (1.7); a per-pack price proposal is refused.
- O2S VAN packs with no costing column load with no cost and are listed in Yawar's import queue.

## 1.15 Where each job is done (owner: Tahir; 0.8.0 and 0.9.0; D-45 to D-59, Tahir's screen rulings of 18 Oct 2026)

Every job and approval starts on the person's Today and is done in a panel there; the screens behind are for looking and for setup. Rules, rights and approval steps are those of 1.1 to 1.14, unchanged.

```mermaid
flowchart LR
  subgraph T [Today: next move, To approve, To do, Waiting on others · D-54]
    J[Job or approval, with its age · D-54] --> P[Panel on Today: the numbers, who sent it, the buttons · D-46]
    P --> A{Approve, send back, accept or enter · D-46}
    A --> D[Done: the panel shows the new state; Close or Escape · D-46]
  end
  subgraph S [Places in the left rail for looking and setup · D-53]
    M[Margin · D-11] --- RP[Reports: GP bridge, PO price against approved price; 12 more after their pictures are approved · D-57]
    RP --- PR[Products: 1 page per client product; tabs Recipe, Cost and price by pack, Price history, Sales, History · D-47]
    PR --- PC[Prices: To change, With Tahir, Waiting for date, By customer, Price lists, VAN brand lists · D-56]
    PC --- IN[Inputs: Materials, Packing items, Packing bills · D-48]
    IN --- SE[Setup: customers, O2S, Yawar's sheets, settings and targets, access, records, documentation · D-49]
  end
  PR -. Open to approve .-> P
  PC -. Open to approve .-> P
  SE -. Open to approve .-> P
```

| Job | Who | Opens on Today in a panel |
|---|---|---|
| Check, review, endorse, approve cost of a recipe | Majid, Himayat, Fahim, Yawar | the recipe version, with its steps and buttons (also opened from the product page or Recipes: "Open to ...") |
| Re-approve cost | Yawar (Tahir reads) | the item: approve all, approve ticked, close as wrong |
| Packs not costed | Yawar | each pack with what is missing, and its product page |
| Items from Yawar's sheets | Yawar | the queue: accept or correct |
| Price sent back, prices to change | Yawar | the proposal and its form; the list with Propose |
| List revision sent back | Yawar | the revision and its form |
| Monthly actuals, tie to the books | Yawar | the entry forms |
| Rate check | Tahir | Mark done |
| Approve a price, a list revision, a threshold change, a target change | Tahir | the item and Approve or send back (refuse) |
| Materials to complete | Himayat | the materials table on To do |
| Customers flagged red | Tahir | opens Margin (analysis, not a job) |
| Packs costed with no price | Yawar | opens Prices, To change (D-54) |

## 1.16 Today: the next move (owner: Tahir; D-54, B-12; 0.9.0)

```mermaid
flowchart TB
  subgraph C2M [C2M, for the person signed in]
    A[Build the jobs: group approve, do or red; priority; start date · D-54] --> B{Any approval? · D-54}
    B -- yes --> N1[Next move = first approval by priority, oldest first · B-12]
    B -- no --> C{Any red item? · D-54}
    C -- yes --> N2[Next move = first red item by priority, oldest first · B-12]
    C -- no --> N3[Next move = first job by priority, oldest first; undated last · B-12]
    N1 --> G[Then To approve, To do, Waiting on others; every line shows its age; stuck after more than 2 working days, Monday to Saturday less public holidays · D-54, D-176]
    N2 --> G
    N3 --> G
  end
```

## 1.17 Reports (owner: Yawar and Tahir; D-57; 0.9.0)

```mermaid
flowchart LR
  subgraph People [Yawar or Tahir]
    A[Reports: 14 cards in 4 groups · D-57] --> B{Built? · D-57}
    B -- no --> L([Shows "not built yet": its picture goes to Tahir for approval first · D-57])
    B -- yes, GP bridge --> G[Pick group and month; parts must add up within Rs 1 · F-19]
    B -- yes, PO price --> P[Pick this month, last month or FY to date · F-20]
    B -- yes, VAN brand list margin --> V{Each list row linked to its C2M pack? · D-73}
    V -- no --> K[Yawar checks the suggested pack, picks the rest, Save links, or marks a row Not a C2M pack · D-73, D-80]
    K --> V
    V -- yes --> M[Every VAN pack: GP on each list against cost and its product's GP target; pick the farmer list · F-22, D-81]
    G --> X([Export to Excel])
    P --> X
    M --> X
  end
```

## 1.18 The 1.0.0 places and the 2 price flows (owner: Tahir rules, Yawar proposes, Tahir approves; D-76, D-77, D-78; version 1.0.0, 19 Oct 2026)

Yawar and Tahir work on 5 places: Approvals (the earlier Today), Products, Client prices, Margin and Setup. Reports, Inputs and Guide are under More (Back office was merged into Setup, D-115). Every approval is still done in a panel (D-46).

```mermaid
flowchart LR
  subgraph Yawar [Yawar, CFO]
    W1[Client prices, White label clients: pick a client, chips ordered by FY sales · D-78] --> W2[Type a new price in the row; new GP shows at once · F-24]
    W2 --> W3{Reason the client reads written? Below target: why written? · D-22, D-78}
    W3 -- no --> W2
    W3 -- yes --> W4[Send to Tahir: 1 price proposal per pack · D-78]
    V0[Not placed: link each list row to its pack, or mark it Not a C2M pack · D-80] --> V1
    V1[Client prices, VAN brand prices: each VAN pack once, 5 list columns · D-77] --> V2[Type the prices that change, or a price for a pack not on a list · D-77]
    V2 --> V3{Reason and dates written? · D-28}
    V3 -- no --> V2
    V3 -- yes --> V4[Send to Tahir: 1 list revision per list · D-77]
  end
  subgraph Tahir [Tahir, COO]
    W4 --> T1[Open to approve, from the row or from Approvals: the panel · D-46, D-78]
    V4 --> T2[List revision on Approvals and under the grid: the panel · D-46, D-77]
    T1 --> T3{Approve? · D-63: never his own}
    T2 --> T3
    T3 -- send back, with a reason --> SB([Back to Yawar on Approvals: revise and resend · D-28])
    T3 -- approve --> T4{Dated today or earlier? · D-34}
    T4 -- yes --> IN([In force now: price, or list rows changed; a pack not on the list gets its row · D-77])
    T4 -- later --> WT([Waits for its date; Tahir can withdraw it before then · D-34])
  end
```

| Step | Owner | Input | Rule | Feeds |
|---|---|---|---|---|
| Pick the client | Yawar | client chips, ordered by FY sales | D-78 | the rows of that client |
| Type a new price | Yawar | price per kg or L | F-24 | new GP %, the send bar's Rs over the forward months (F-12) |
| Send white label prices | Yawar | reason, why below target, from date | D-22, D-78 | 1 proposal per pack (POST /prices/propose) |
| Not placed: link or mark | Yawar | a pack for each list row, or "Not a C2M pack" (no approval; Undo) | D-80, B-24 | the link (POST /lists/links); a marked row no longer blocks an added pack and is left out of the VAN brand list margin report |
| Type VAN brand prices | Yawar | price per pack on each list | D-77, F-25 | 1 revision per list (POST /lists/revise), new rows marked added |
| Approve or send back | Tahir | the panel | D-46, D-63 | price or list in force, or back to Yawar |

## 1.19 Product names: 1 name per product (owner: Tahir and Yawar both edit; Tahir ruled 19 Oct 2026, D-85; version 1.0.2)

```mermaid
flowchart LR
  subgraph SRC [Where names come from]
    O2S[O2S trucks and POs, read only]
    PL[Price list rows]
  end
  subgraph TY [Tahir or Yawar, Setup, Product names]
    S1[Names to settle: C2M's guess on each line · D-85]
    S2[Rename and link a list row · D-85]
    S3[Keep an O2S name as a spelling · D-85]
    S4[Rename linked rows still under another name · D-85]
    S5[Edit an official name or spellings · D-85]
  end
  O2S -- "name is an official name or a spelling" --> OK([Truck costed under the product])
  O2S -- "name not known" --> S1
  PL -- "row with no pack" --> S1
  S1 --> S2 --> LST([Row prints the official name on the next list])
  S1 --> S3 --> OK
  S4 --> LST
  S5 --> LST
```

| Step | Owner | Input | Rule | Feeds |
|---|---|---|---|---|
| Settle a list row | Tahir or Yawar | product and pack | D-85, B-26 | link (POST /lists/links); row renamed; old name kept |
| Settle an O2S name | Tahir or Yawar | product | D-85, B-26 | spelling added (POST /names/o2s); trucks costed at once |
| Rename linked rows | Tahir or Yawar | press twice (2 steps) | D-85 | POST /names/rename-linked |
| Edit official name or spellings | Tahir or Yawar | names; then Save anyway if trucks move (20 Oct 2026) | D-85, B-26 | POST /names/product/:id (preview first: trucks that leave or join); list rows follow; name before kept as a spelling |
| Mark not a C2M pack | Yawar | the mark | D-80 | as 1.17 and 1.18 |

## 1.20 1 master list: the 3 price lists print from the master (owner: Tahir rules; Tahir or Yawar carries over; Tahir ruled 20 Oct 2026, D-87; version 1.0.3)

Each VAN brand product and pack is held once, in C2M (the master; only products C2M costs). The distributor, dealer and farmer lists are its price columns: a price belongs to a master pack, and every list prints from the master, under the official name and pack, products A to Z, packs small to large. Today's list rows are carried into the master once.

```mermaid
flowchart LR
  subgraph TY [Tahir or Yawar, once: Client prices, VAN brand prices, Carry into the master]
    C1[Rows already linked stay · D-87]
    C2[C2M matches the rest by name and size, or by spec and size: shown to check · D-87]
    C3[Pick the master product of each name C2M cannot match, once for every list · D-87]
    C4[A row with no pack of its size: pick its pack, or it leaves · D-87]
    C5[2 rows on 1 pack of 1 list: choose the row whose prices stay · D-87]
    C6[Rows that leave the printed lists: shown before Carry over · D-87]
  end
  C1 --> CO[Carry over: 2-step confirm]
  C2 --> CO
  C3 --> CO
  C4 --> CO
  C5 --> CO
  C6 --> CO
  CO --> M([Every list row belongs to a master pack · prints from the master])
  CO -. "rows not carried" .-> OLD([Kept read only: never printed or priced · change record])
  M --> Y[Yawar types prices in the grid] --> T[Tahir approves the list revision] --> M
  M --> PDF([Price lists: official names, A to Z, packs small to large])
```

| Step | Owner | Input | Rule | Feeds |
|---|---|---|---|---|
| Open the carry-over | Tahir or Yawar | Carry into the master (grid, Product names, the margin report, the price list builder, or the Approvals panel) | D-87 | POST /lists/master/preview (reads only) |
| Check C2M's matches | Tahir or Yawar | look; change the pick if wrong | D-87, B-27 | the plan is worked again on each change |
| Pick a product | Tahir or Yawar | 1 pick per name, for every list it is on; or "Not in C2M: leaves the lists" | D-87 | the plan |
| Pick a row's pack | Tahir or Yawar | a pack of the row's size (any pack when the row has no size), or "Leaves the lists" | D-87 | the plan |
| Choose between 2 rows | Tahir or Yawar | the row whose prices stay | D-87 | the plan |
| Carry over | Tahir or Yawar | press twice | D-87 | POST /lists/master/carry: links, official names, rows left kept read only, change record; once only |
| A row with no pack of its size | Tahir or Yawar | its pack, or "Leaves the lists" | D-88 | Carry over waits until every such row is chosen |
| After the carry-over | Yawar types, Tahir approves | prices in the grid | D-77 | list revisions as before; a price on the wrong pack is moved in the VAN brand list margin report (2 rows swap in 1 save) |
| Take a pack off a list | Tahir or Yawar, no approval | Take off a list (grid row), why | D-88 | POST /lists/remove: the row stops printing, kept read only with its prices under "Off the lists"; logged; the other is told |
| Description on the lists | Tahir or Yawar | Setup, Product names, Edit, "Description on the price lists" | D-88 | POST /names/product/:id/spec: all 3 lists print it |

## 1.21 A role is made or changed (next version; D-89, D-90)

```mermaid
flowchart TD
  A[Tahir or Ahmer Shehzad opens Setup, Roles] --> B{New role or an existing one?}
  B -->|New| C[Name it and tick what it may do]
  B -->|Existing| D[Pick it and change the ticks]
  C --> E[Create role]
  D --> F[Save role]
  E --> G[(c2m_role, change record)]
  F --> G
  G --> H[Takes effect at the next request of everyone holding it]
  D --> I{Delete?}
  I -->|a person holds it| J[Refused: move them first in People and access]
  I -->|nobody holds it| K[Deleted, logged]
```

| Step | Owner | Input | Rule | Feeds |
|---|---|---|---|---|
| Open Setup, Roles | Administrator role | pick or New role | D-89, D-90 | GET /roles |
| Tick actions | Administrator role | the ticks and the name | D-90 | POST /roles or /roles/:key |
| Give the role to a person | Tahir, platform People and access | the person and the role | D-90 | user_module_roles |

## KAM lists: who sees which price list (D-97)

```mermaid
flowchart LR
  T[Tahir or Yawar: Price lists, Who can see them, or Setup, KAM lists] --> P[1 row per person]
  P --> A[Tick price lists and client chips: each tick saves at once]
  P --> B[Copy from another manager: replaces his ticks]
  P --> C[See what they see: read only]
  A --> G[(c2m_list_grant)]
  B --> G
  G --> K[The KAM opens Price lists: only what is ticked, approved prices only]
  A --> L[(change record)]
  B --> L
```

A manager with nothing ticked sees "No price list is granted to you yet. Ask Tahir or Yawar". Nobody is told when something is granted: Tahir or Yawar tells the manager.

## 1.22 Add a client, add a product, add a variant (owner: Tahir rules; Tahir or Yawar add; Majid adds a variant; D-94, D-95, D-98; piece 3)

```mermaid
flowchart TD
  A["Setup, Clients and buyer lines: Add client (Tahir or Yawar)"] --> B{"What does it buy?"}
  B -->|VAN brand| C["Saved: matched by the name O2S writes"]
  B -->|White label or Both| D["Step 2: Add a product"]
  D --> E{"Follows a VAN product's recipe?"}
  E -->|yes| F["Takes the approved material cost of that VAN product"]
  E -->|no| G["Majid writes its own recipe; Himayat, Fahim, Yawar approve"]
  F --> H["Packs: size, packing bill, who supplies the packing, only for this client"]
  G --> H
  H --> I["Yawar approves the packing bill and, for a follower, presses Approve cost; Yawar sets the price"]
  V["Add a variant (Majid, Tahir or Yawar)"] --> W["New VAN product; recipe is a copy of the main one, a draft"]
  W --> G
```

Rate order for a pack: the client's pack, the variant, the product type, the general rate. When a followed VAN recipe is approved, each fully costed pack of its followers gets a new approved cost.

### MRP printing list (26 Oct 2026, D-122)
Yawar changes a Sindh credit price on Client prices, VAN brand prices (the send bar warns if any price would be above the new MRP) -> Tahir approves the list revision -> on its date the farmer prices are in force -> printed MRP = Sindh credit price rounded up to the next Rs 50 (no credit price: the higher of Punjab and Sindh) -> Yawar makes the MRP printing list on Client prices, Price lists, for packing and the printer. Any list price above its MRP is a job on Approvals and a line on Margin. FRP and Recommended MRP (suggested prices) are changed with the buttons under the VAN brand grid.

### Round 4 (26 Oct 2026, D-124 to D-132)
- Why did a pack's margin move? Margin, open the line, open the pack: each truck shows its PO price, the price approved on its date and the cost on its date with its parts; Open the product goes to the Cost tab.
- Who changed it? Setup, Record and checks, Change record: pick the person, the kind or the dates, or search a name, then Show.
- First cost of old packs: the first time Yawar or Tahir opens this version, packs with no approved cost wait on Approvals in 1 item; Yawar approves them like any re-approval.
- A VAN brand list revision that would put a price above the printed MRP is named in Tahir's panel before he approves; he may approve.

## 1.23 Edit and Delete a row (owner: Tahir rules; Yawar and Tahir act; Majid deletes his own drafts; D-139, 30 Oct 2026)

```mermaid
flowchart TB
  subgraph Person["Yawar or Tahir (Majid: a draft recipe)"]
    E[Edit in the row] --> F[The Add form, filled in]
    D[Delete in the row]
  end
  F --> W{What changed?}
  W -- words: name, kind, source --> S1[Saved at once, logged]
  W -- material rate or packing price --> S2[Try a rate or Change packing price opens filled in: effect shown, then saved as a new dated entry]
  W -- labour or FOH Rs or date --> S3[New rate, same scope, replaces the old one; costs over the re-approval % wait on Approvals]
  W -- freight Rs --> S4[New dated freight row]
  D --> U{C2M checks what uses it}
  U -- nothing --> R[Write why, press Delete twice] --> X[Deleted; values kept in the change record]
  U -- something --> N[C2M names what uses it]
  N --> O{List}
  O -- material, packing item, packing bill, client --> OU[Take out of use, with a reason: hidden from forms and pickers, kept for past costs; Put back in use in its row]
  O -- labour or FOH --> RT[Retire, as before]
  O -- product --> PO[Take out of use, as before]
```
- Never deleted: approved prices, old recipe versions, approved costs, trucks. An approved recipe is deleted only as in 1.45 (D-184, 23 Nov 2026).
- A client product's Edit (its page, Edit this product) saves names, product type, variant, who packs, packs added or removed, packing bills and client-only packs in 1 save.

## 1.24 Another recipe and the Default (owner: Tahir rules; Majid writes; Yawar approves and switches; D-140, 30 Oct 2026)

```mermaid
stateDiagram-v2
  [*] --> draft: Majid, Another recipe for this product (named)
  draft --> cost: Majid sends (short path)
  cost --> approved: Yawar approves cost (no cost is written)
  cost --> draft: Yawar sends back
  approved --> Default: Yawar, Make default (new approved cost on every pack; Tahir told)
  Default --> approved: another recipe made the Default
  approved --> old: a newer version of the same recipe is approved
```
- A new version of the Default recipe goes Majid, Himayat, Fahim, Yawar, as in 1.1, and replaces the Default once approved.
- Only the Default sets cost, price for target and margin. The other approved recipes show their cost beside it, for reading only.

## 1.25 Daily O2S pull and POs checked by their time (owner: Tahir rules; C2M runs it; D-145, 4 Nov 2026)

```mermaid
flowchart LR
  T[About 06:00 Pakistan time, or 3 minutes after a restart when the last pull is 20 h old] --> C{Is a pull already running?}
  C -- yes --> S[Skip; checked again in 15 minutes]
  C -- no --> P[Pull O2S: PO lines with their entry time, trucks with a gate pass] --> M[Margin and the PO price report use them]
  N[Pull now, Setup, From O2S] --> C
```
- A PO is checked against the price in force when it was entered (F-20, F-30 changed). A price approved later the same day does not mark that PO.
- Freight: a rate dated ahead waits for its date; a freight save waits for re-approval like any cost (F-31).

## 1.26 VAN brand PO against its price list (owner: Tahir rules; C2M marks; the CFO and COO read; D-146, 4 Nov 2026)

```mermaid
flowchart LR
  O[O2S PO line, VAN brand, priced] --> P[Daily pull: line with channel, region, payment terms]
  P --> A{Client's own pack?}
  A -- yes --> K[Cost only, no list]
  A -- no --> L{Which list}
  L -- Distributor, Punjab dealer --> D[Distributor list]
  L -- Sindh dealer --> S[Dealer list, net]
  L -- COBO --> C[Farmer list, Sindh cash]
  L -- VGreen --> V[Farmer list, Punjab]
  L -- Farmer --> F[Farmer list by region; Sindh cash or credit by terms]
  L -- region not known --> N[Not checked, reason shown]
  D & S & C & V & F --> M{List on the PO date: within 1%?}
  M -- yes --> At[At list price]
  M -- no --> Off[Above or below list]
  M -- no row --> NL[Not on its list]
  Off & NL --> R[Approvals line for the CFO and COO, and the report]
```
- Nobody acts inside C2M on a mark: the CFO and COO read the report and take it up outside (with the KAM or O2S). No PO is blocked; Margin keeps the O2S price.

## 1.27 Change a cost on Costs (owner: Tahir and Yawar rule; Yawar acts; D-148, 5 Nov 2026)
- Yawar opens **Costs** in the top bar. 6 boxes: Material cost, Packing cost, Labour, FOH, Freight cost, Month end. He opens the box of the cost that changed.
- He types the change and presses Save. C2M shows its effect under the form: the packs whose cost would move more than the re-approval % (default 3%), with approved and new cost per kg. Nothing is saved yet.
- He presses Save again with the same figures: the change is saved and logged; the packs listed wait for re-approval on Approvals. A Saved box stays on the screen with Open Approvals, Change another, Back to Costs and Close.
- Changing a figure after the effect is shown asks for the effect again. A change dated ahead shows "Starts on ..." and moves nothing today.
```mermaid
flowchart LR
  C[Costs] --> B[Open a box] --> F[Type the change] --> S1[Save: effect shown, nothing saved]
  S1 --> S2[Save again: saved and logged] --> R{Packs moved more than the %?}
  R -- yes --> A[Wait on Approvals for re-approval]
  R -- no --> D[Done]
  S2 --> SB[Saved box: Open Approvals, Change another, Back to Costs]
```

## 1.28 Monday is cost day (owner: Tahir and Yawar rule; Yawar saves; Tahir approves urgent; C2M runs Monday; D-149, 5 Nov 2026)
- Yawar changes a material, packing price, packing bill or freight cost on Costs. The effect shows first (1.27).
- On a Monday it goes in when saved. Tuesday to Sunday it waits in Next week's costs: he can change it (save again) or drop it until Monday.
- Monday 00:00 (Pakistan time): C2M puts every waiting change in, as Yawar's save; packs that move more than the re-approval % wait for his re-approval; Tahir gets 1 notice.
- Urgent: Yawar ticks Urgent and writes why; Tahir sees it on Approvals and approves it (in at once) or sends it to Monday.
- For 1 hour after a change goes in, Yawar can correct the figure (effect first).
```mermaid
flowchart LR
  Y[Yawar saves a cost] --> F{First cost?}
  F -- yes --> IN[In at once]
  F -- no --> M{Monday?}
  M -- yes --> IN
  M -- no --> W[Next week's costs]
  W --> C[Change or drop until Monday]
  W -- Urgent, with a reason --> T{Tahir on Approvals}
  T -- Approve now --> IN
  T -- Not urgent --> W
  W -- Monday 00:00 --> IN
  IN --> R[Packs over the % wait for re-approval]
  IN --> K[Correct within 1 hour]
```

## 1.29 Labour and FOH, Low and High (owner: Tahir and Yawar rule; Yawar sets; D-150, 5 Nov 2026)
- At the switch (migration 011) every product is on Labour Low and FOH Low and the 4 rates are not filled. Approvals tells Yawar to fill them; until then packs have no labour or FOH cost.
- Yawar fills or changes a rate on Costs, Labour or FOH (effect first). In force from the day saved. Go-live (while the window is open, until its last day), the first figure: no re-approval; when all the rates are filled, each pack's cost that day becomes its approved cost. Later changes: packs over the re-approval % go to re-approval; Tahir is told.
- Yawar moves a product to High (or back) in the product list; effect first; in force from the day saved. Go-live first move: no re-approval. Later moves, and every move from 1 Dec: its packs go to re-approval.
- From the 1st of each month Approvals asks Yawar to certify the month before (starting with the month of the switch); due by the 5th, overdue after. No change, or Changed and then change the rates.
```mermaid
flowchart LR
  S[Migration 011: all on Low, rates not filled] --> F[Yawar fills 4 figures]
  F --> C[Packs costed again; cost that day becomes approved]
  M[1st of month] --> A[Approvals: certify last month by the 5th]
  A -- No change --> D[Done]
  A -- Changed --> R[Change a rate: from that day]
  R --> Q[Packs over the % to re-approval; Tahir told]
  P[Move a product Low to High] -- first move --> D
  P -- later move --> Q
```

## 1.30 Packing bill and its packs; freight region (owner: Tahir and Yawar rule; Yawar acts; D-151, 5 Nov 2026)
- Yawar opens a bill on Costs, Packing cost, and ticks the packs it is for. Save shows the effect first. Packs with no bill get it at once; packs moved from another bill, and a change to the bill's items when packs use it, wait for Monday (urgent with Tahir's approval). 1 save, 1 re-approval item.
- On the product page, moving a pack to another bill also waits for Monday; a pack's first bill goes in at once.
- Set freight: Yawar picks the region from the list of regions on clients and freight rows.

## 1.31 Clients place and the Monday price cycle (owner: Tahir and Yawar rule; Yawar proposes, Tahir approves; D-152, 5 Nov 2026)
- Yawar or Tahir opens Clients: it opens on White Label (or the side last used); the switch at the top goes to VAN Brands. White Label: pick the client (its packs with price, cost, GP and target, as on Client prices before), then a brand in a row: the brand page shows recipe, cost by pack, the 3 prices and margin. New price opens the price panel for that pack.
- Yawar types new prices and sends them to Tahir. From is a Monday (the next Monday by default). Urgent: tick and write why.
- Tahir approves on Approvals. A price or list revision goes in on its Monday; if that Monday has passed, on the next Monday; urgent the day he approves.
- VAN Brands: Products, Prices by list (the list grid, as before) and Price lists (the builder, as before). The 5 list cards with target margin and freight come in push 3b.

## 1.32 VAN price lists, target and freight (owner: Tahir and Yawar rule; Yawar proposes, Tahir approves; D-153, 5 Nov 2026)
- Yawar opens Clients, VAN Brands, Price lists and opens a card. He sees each pack's GP after freight against the list's target, worst first.
- New price: types it in the row, writes the reason, sends; the revision goes to Tahir and takes effect on Monday (urgent the day approved).
- Change target or freight: types the new figures and why; the effect (packs below target or cost) shows before sending; Tahir approves on Approvals.

## 1.33 Month end (owner: Tahir and Yawar rule; Yawar steps 1 and 3, Tahir steps 4 and 5; D-154, 6 Nov 2026)
- After a month ends, Costs › Month end opens on it. Yawar enters actual labour and FOH (step 1). C2M shows labour and FOH charged on kg made in O2S and the under or over (step 2). Yawar ties C2M to the books (step 3).
- Tahir fills the register rate of the top materials, ticks every labour, FOH, packing and freight change of the month as seen, and presses COO check done (step 4). Then he locks the month (step 5). He can reopen it with a reason.
- Approvals gives each person the next job and opens Month end.

## 1.34 Reports: the tools and 3 new reports (owner: Tahir and Yawar read; Tahir rules; D-157, 6 Nov 2026)
- More › Reports lists 7 ready reports in 3 groups: Cost (Cost history), Prices (Price history, PO price against approved price, VAN brand PO against its price list, VAN brand list margin), Money (Margin by client and brand, GP bridge). Conversion recovery left "Coming later": Costs › Month end answers it.
- Every report opens on the current month (R49) with its answer line, then 1 bar: From and Till, quick choices (This month, Last month, Last 3 months, This year from 1 July, All), Columns, a tick box per row and 1 for all rows shown, and Excel, CSV and PDF (R28, R30, R48). GP bridge keeps its own month chips as its dates; VAN brand list margin is a picture of the lists in force today, so it has no dates.
- Download: the ticked rows that are shown, or every row shown when none is ticked; only the columns shown. Excel and CSV start with the report name, the dates and filters, and "Downloaded by <first name>, <date time>". PDF opens a clean print page in the browser's print box; the person picks "Save as PDF" (R50).
- Cost history and Price history read their data when opened ("Loading…"; an error line with Try again if the read fails).

## 1.35 Your own report, saved reports and Adjust (owner: Tahir and Yawar make and keep their own; Tahir rules; D-158, 6 Nov 2026)
- More › Reports opens with Your own report first: Make a report, then the person's own saved reports (name, saved when, data set and how it shows). Before migration 013 the group says saving needs it; a report can still be made and downloaded.
- Make a report (R52): 1 row per step, as Custom report in O2S. Data: 1 of 7 sets (R53): Sales, Open POs, Pack cost, Client prices, VAN list prices, Rates, Kg made. Period: This month, Last month, Last 3 months, FY to date, All, or From and Till. Columns: the set's default columns; Add any other; ‹ › move a column; ✕ takes it out (at least 1 stays). Filters: the set's own (kind, client, brand, region, price list, list, kind of rate, base, how charged). Show: Each row, or Totals by group with Group by (client, brand, client and pack, month, region, kind, price list, and so on per set).
- The answer line names the period, the grouping, how many, and for Sales and Open POs the GP, GP % and sales (Kg made: kg and Rs charged). The table runs through the same bar as every report: ticks, Columns, Excel, CSV, PDF.
- Save as… (R54): type a name, Save. The same name again: C2M says so and offers Save over it. Saved: the crumb shows its name. On Reports: Open builds it on today's data; Rename; Delete (asks twice). Each person sees only their own.
- Adjust, on the bar of a ready report, opens it in Your own report on its data set, with its dates, filters and shown columns: Cost history → Pack cost; Price history, client prices → Client prices (In force today kept as a filter); Price history, VAN lists → VAN list prices; Margin by client and brand → Sales, totals by client (or by client and pack); GP bridge → Sales by month over its 2 months. PO price against approved price, VAN brand PO against its price list and VAN brand list margin have no matching data set: their Adjust is shown off, with the reason.

## 1.36 Words, messages and farmer list lines (owner: Tahir rules R26, R56, R59; Claude built; D-159, 7 Nov 2026)
- Margin opens as before on the whole company. Its Group chips are Whole company, White label, Distributors, Dealers, COBO, VGreen and Farmer lists (Other sales shows only when a sale has no O2S category C2M knows). Under Farmer lists, the lines are Farmer list, Punjab; Farmer list, Sindh cash; Farmer list, Sindh credit: each with its sales, cost after its list's freight, GP, GP %, its list's target and against target. Farmers are never named.
- A farmer sale with no region in O2S is placed on the Farmer list, Punjab. Margin says, under the month end lines: "N farmer sales had no region in O2S and are taken as on the Farmer list, Punjab." The VAN brand PO against its price list report marks such a line "no region in O2S: taken as Punjab" and counts them in its answer line.
- Setup, Clients lists the 3 farmer list lines (with their sales FY to date) in place of Farmers and other; its first line is the Sync setting, and the table's last column is Price setting.
- A message that cannot do what was asked says what to do next: Press Refresh (a row no longer in C2M), Nothing to save (nothing was changed), not switched on yet (IT has 1 step to run), or Press Refresh and try again, and tell IT the time (an unexpected error). Nothing was saved in each case.

## 1.37 Guide jobs with steps and Start; Find anything (owner: Tahir rules R24, R25, R57; Claude built; D-160, 7 Nov 2026)
Built 7 Nov 2026, not pushed. No migration.
- Every role opens the Guide on its own jobs: 1 row per job, in the person's words, with who does it and a Start button. The answer line says "Your jobs: N. Tap a job for its steps, then Start." Rows are closed; tapping a row opens its 3 to 6 numbered steps (places and buttons in bold, as they are on screen) and what happens next; tapping again closes it. Rows per role at build: COO 36, CFO 55, Production Manager 10, QC Head 6, Plant Manager 5, KAM 4 (docs 11, 11.22).
- Start opens the job's first screen: a place, a part of it (a Costs box, a Setup part, a VAN price list, Make a price list PDF, a report), a form (+ New, Add a variant; Write a new recipe version, Another recipe), or Approvals with its list filtered to the job's lines (e.g. Re-approve) when at least 1 line has its words; otherwise the whole list shows. While such a filter is on, a line under the heading says "Showing only items with "…": N other items hidden." with Show all (independent review 6b). A filter set this way is cleared when the person next picks a place from the top bar or Find.
- The Production Manager, QC Head, Plant Manager and KAMs have job rows in place of their short lists (R57); How C2M works and Who does what stay under them.
- Find anything (Ctrl K) finds, among places the person can open only: clients from the client list (a client with no sales too) and their Margin, brands and VAN brand products, materials, packing items (opened on Packing cost, filtered to the item), the cost boxes by everyday words, the 5 VAN price lists, Make a price list PDF, All 5 side by side, KAM lists, Company settings, Change record, Sheet items, re-approvals, the built reports and Your own report, and the Guide's jobs (opened on the Guide, the row open, with its Start). Choosing the place Reports opens the Reports page.

## 1.38 Phone tap targets, the Back button and 1 tab style (owner: Tahir rules R21, R58; Claude built; D-161, 7 Nov 2026)
Built 7 Nov 2026, not pushed. No migration.
- On a phone (760 px wide or less) every button, link, tick line, tab, chip, Find box, date box and list box on a page or in a panel is at least 40 px to tap (R21). Approving, re-approving and reading client and brand pages work fully on a phone. A re-approve tick: the whole line is the tap target. The "Change the target" pencil is a 40 px button. Entering rates and price lists stays laptop work; their wide tables keep scrolling inside their own box. The laptop look is unchanged.
- The phone Back button goes back 1 step and stays inside C2M: brand page to its client, client to Clients as it opened, report to Reports, a part of a place (a Costs box, a tab) to the place, a place to the place before. An open panel, Find or the More sheet closes first. Only the first view of a visit (Approvals, usually) leaves C2M on Back. Filters, chips, Find boxes and typing are not steps.
- Typed and not saved: if a box on the page or panel holds text the person typed and has not saved, Back first asks on the page "Leave without saving?" with Stay (keeps the text and the place) and Leave (goes back 1 step). No browser dialog.
- The address names the place (#kind:value, the keys of Find anything and the Guide's Start, e.g. #brand:30, #cost:packing, #rep:costs). A reload, or an address sent to someone, opens that place if the person can open it; otherwise Approvals (Today for Production, QC and the Plant Manager; a KAM's first place).
- Tabs (R58): 1 tab style for switching between places and parts of a page: White Label and VAN Brands; Products and Price lists; Setup and its parts; the product page; Inputs; Prices; Price history; Chart and Table on Margin; a KAM's lists; System documentation. Chips only filter what a table shows (status, client, kind, period and quick dates, group, show).

## 1.39 Materials and nutrients: 1 nutrient list, a card per material, declared grades, a material with no rate (owner: Tahir rules R60, R61, R62, R66; Claude built; D-162, 9 Nov 2026)
Built 9 Nov 2026, not pushed. Needs migration 014 (Ahmer runs it); until then Inputs works as before (1.x above).

```mermaid
flowchart TD
  subgraph QC [Himayat, QC Head]
    N1[Nutrients tab: Add a nutrient · shown as, full name, basis, w/w or w/v] --> N2{Shown as already in the list, any letters' case?}
    N2 -- yes --> N3([Stopped: use the one in the list])
    N2 -- no --> N4([In the list; the CFO is told · R60])
    M1[Materials: find the material; set its class if wrong] --> M2[Open: the material card]
    M2 --> M3[Add a nutrient from the list, or Not in the list: add it there and then]
    M3 --> M4[Type %, certificate, date for each row]
    M4 --> M5{Every row has a % from 0 to 100?}
    M5 -- no --> M6([Stopped: type it, or Remove the row])
    M5 -- yes --> M7([Saved and checked: a nutrient not on the card counts as 0 · R61])
    G1[Declared grades: Enter or Edit for a product] --> G2[Each nutrient on the label: % and tolerance below it]
    G2 --> G3([Saved: Check column compares the Default recipe · meets, or below by how much; a warning, never a block · R62])
  end
  subgraph PM [Majid, Production Manager]
    A1[Inputs, Materials: not in the list] --> A2[Add a material: name, grade, class or To classify, unit, supplier or why]
  end
  A2 --> A3([Added with no rate; the CFO is told · R66])
  QC -.-> A2
  subgraph CFO [Yawar, CFO]
    A3 --> R1[Approvals: N materials wait for your rate · Open materials, filtered]
    R1 --> R2[Change cost: rate and source] --> R3([Costed; a recipe using it can now pass the cost step])
  end
```
- A class (Nitrogen source, Amino acid source, Binder) only suggests nutrients: on a material that has not been saved yet, each suggested nutrient not typed shows as "to enter". The QC Head or the CFO adds and edits classes (Classes tab). Changing a material between 2 nutrient classes keeps its nutrients, all shown on its card; changing it to a class that adds no nutrients clears them (kept in the change record).
- The first time C2M runs after migration 014 it copies every class field (N% becomes the nutrient N) and every % already entered into the new tables, once; a material whose class fields were all entered starts as saved (checked).

## 1.40 The recipe path after push 7b (owner: Tahir rules R63, R64, R65, R68, R69; Claude built; D-163, 9 Nov 2026)
Built 9 Nov 2026, not pushed. No migration (the recipe tables already hold a step comment and any state). Replaces the path drawn earlier where it differs; an approved version still never changes.

```mermaid
flowchart TD
  A[Majid writes or revises the draft · Edit lines: grade and nutrients in the picker, % of mix, live total and analysis against the label · R67] --> B[Himayat checks · what changed, against the label, material data missing; Open material to fix it himself]
  B -->|Default recipe| C[Fahim endorses]
  B -->|another recipe of the product · R64| D[Yawar approves cost]
  C --> D
  D --> E([Approved: Majid is told · R65])
  B -. passing with something red needs a comment · R68 .-> B
  C -. passing with something red needs a comment .-> C
  B -. send back: reason and advice .-> A
  C -. send back .-> A
  D -. send back .-> A
  A -. resend, lines changed since sent back · R63 .-> B
  A -. resend, no line changed .-> C
  A -. resend, no line changed .-> D
  B -. close with a reason · R69 .-> X([Closed: Majid is told; kept with lines and steps])
  C -. close .-> X
  D -. close .-> X
  A -. a draft sent back: closed by its sender .-> X
```
- Each arrow forward writes a notice to the next person (QC Head, Plant Manager, CFO); send back, close and approval write one to the Production Manager. The Production Manager, QC Head and Plant Manager see their notices of the last 30 days on Today, For your information.
- Red at a check: the analysis is not complete, or (after migration 014) a nutrient below the product's declared grade. A low figure while the analysis is not complete is "not complete", not below.
- A closed version is not the product's latest: the next version starts from the approved one, and a product whose only version was closed shows "Write the first recipe" again.

## 1.41 Liquids: % w/w and % w/v, and densities, push 7c (owner: Tahir rules R70 to R73; Claude built; D-164, 10 Nov 2026)
Built 10 Nov 2026, not pushed. Migration 015 (Ahmer runs it; until then C2M works as after push 7b).

```mermaid
flowchart TD
  A[Himayat, material card: each % as the certificate states it, w/w or w/v] --> B{any value on the other basis from how the material is dosed?}
  B -->|no| C[Its figures add up as typed]
  B -->|yes| D[Himayat enters its density, kg per L at 20 °C, with source and date · R70]
  D --> C
  B -. density missing .-> X[Only the figures that need it show not complete, naming the material · R71]
  C --> E[Recipe analysis: % w/w for a product sold per kg, % w/v for one sold per L]
  F[Himayat, declared grade: each label nutrient w/w or w/v, as the label states it] --> G{label on the other basis from the analysis?}
  G -->|no| H[Checked as it is]
  G -->|yes| I[Majid enters the product's density on Inputs, Declared grades · R70; the lines added up show beside it as a hint · R73]
  I --> H
  G -. product density missing .-> Y[That label line is not complete: the product density is missing]
  E --> H
  H --> J[Shown in the label's basis, the other beside it when the product density is known · R72]
```
- Every % entered before 015 is w/w, as C2M took it so far: nothing moves until Himayat marks a value w/v.
- A label check that cannot be done for lack of the product density is red at a check ("the product density is missing, so the label cannot be checked"), so passing needs a comment.

## 1.42 The role page, read and signed once (owner: Tahir; Claude built; D-166, 10 Nov 2026)
Built 10 Nov 2026, not pushed. No migration.

```mermaid
flowchart LR
  A["Signs in, opens C2M"] --> B{"Signed this page, this version?"}
  B -->|yes| Z["C2M opens as before"]
  B -->|no| C["Role page fills the screen; nothing behind it takes a click"]
  C --> D["Reads to the end, ticks: I have read this page and understand my role and jobs"]
  D --> E["Sign and open C2M"]
  E --> F["Kept in the change record: who, page and version, date and time"]
  F --> Z
  G["Tahir changes a role's page: a new version"] -.-> B
```
- 6 pages: Production Manager, QC Head, Plant Manager, CFO, Price list viewer (KAM), and a role made on the launcher (built from its places and Guide rows). The COO does not sign; he reads every page and sees who signed on More, Setup, Record and checks, Role sign-offs.
- Each page: your role in 1 paragraph, 1 where you sit, 2 your places, 3 your jobs, 4 what done looks like, 5 what you do not see or do, 6 always true. About 1 to 2 minutes to read; never more than 5.
- What changed (at login) waits until the page is signed. The page stays readable any time: Guide, Read your role page.

## 1.43 The go-live window (owner: Tahir rules; Claude built; D-170, 17 Nov 2026)
```mermaid
flowchart TD
  A["Tahir opens the window: a last day (Costs strip)"] --> B["Every cost change goes in when saved: material, packing item, packing bill, labour, FOH, freight. No Monday wait, no urgent approval, no re-approval item"]
  A --> C["Majid starts a new version of a recipe from Yawar's sheet, corrects the lines"]
  C --> D["Send to the CFO: the QC Head and the Plant Manager are skipped"]
  D --> E["Yawar approves the cost: the new version is the Default, its packs get an approved cost"]
  A --> F["The day after the last day, or Close the window now"]
  F --> G["Each fully costed pack: its cost that day becomes its approved cost. Packs not fully costed keep theirs and are named to Tahir and Yawar"]
  G --> H["Back to normal: Monday wait, re-approval, the full recipe path"]
```
- A recipe from Yawar's sheet: the product has an approved or old recipe version whose note starts "Imported from" (the day 1 load). A product written in C2M keeps the full path in the window.
- A version sent to the CFO in the window stays with the CFO after the window ends; he approves it as before.
- Changes saved before the window that still wait for Monday stay waiting: save again to put one in now, or drop it.

## 1.44 Every recipe straight to the CFO in the go-live window (owner: Tahir rules; Claude built; D-171, 18 Nov 2026)
```mermaid
flowchart TD
  A["Window open (to 30 Nov 2026)"] --> B["Majid writes a recipe: a new product's first recipe, a new version, or another recipe of a product"]
  B --> C["Send to the CFO: the QC Head and the Plant Manager are skipped"]
  C --> D["Yawar approves it and its cost in 1 press, or sends it back to Majid"]
  D -- sent back --> B
  E["Window closed"] --> F["Normal paths: Default recipe Majid, Himayat, Fahim, Yawar; another recipe Majid, Himayat, Yawar"]
```
- Widens 1.43: in the window the path no longer depends on whether the product came from Yawar's sheet.
- A version already with the QC Head or the Plant Manager when this went live keeps its path; the one who holds it passes it or sends it back, and a resend in the window goes straight to the CFO.
- A version sent to the CFO in the window stays with the CFO after the window ends.

## 1.45 Remove a recipe (owner: Tahir rules; Claude built; D-184, 23 Nov 2026)
```mermaid
flowchart TD
  A["Remove on a recipe"] --> B{"State?"}
  B -->|"Draft"| D1["Delete: Production Manager, CFO, COO"]
  B -->|"With QC Head, Plant Manager or CFO"| D2["Close: the person at that step"]
  B -->|"Approved"| C{"Default?"}
  C -->|"Yes"| K1["Stays: make another recipe the Default first"]
  C -->|"No"| E{"Ever used? approved cost, ever Default, follower"}
  E -->|"Never"| D3["Delete: CFO, COO"]
  E -->|"Used"| K2["Stays: kept for past costs"]
  B -->|"Old version"| K2
  B -->|"Closed"| D4["Delete: CFO, COO"]
```
- Every delete and close needs a reason picked from the box; 1 press. Lines and steps stay in the change record; the Production Manager is told when someone else deletes his recipe.

## 1.46 Take back a list revision; drop what was sent back (owner: Tahir rules; Claude built; D-186, 24 Nov 2026)
- A list revision waiting for the COO: the person who sent it presses Take back (Clients, VAN Brands, Price lists, All 5 side by side, under List revisions). It becomes withdrawn; the list is free for a new revision. Until now only the COO could free the list, by sending it back.
- A price or a list revision the COO sent back: Revise and resend as before, or Drop it when it is no longer wanted. It becomes withdrawn and its job leaves Approvals.
- An approved revision waiting for its date is still withdrawn only by the COO, with a reason.
- Each press writes 1 line in the change record with who and why (taken back, or dropped after it was sent back).

## 1.47 Rulings of 24 Nov 2026 built with the fixes push (owner: Tahir rules; Claude built; D-187)
- Go-live window close: after each costed pack takes its cost that day as its approved cost, every open re-approval item is closed in the same step, with a line in the change record. An item that names a pack left not costed stays open. The COO and the CFO read the count in the close notice.
- Labour and FOH certificate: certified once per month. If it is wrong: the COO reopens the month (with a reason), then the CFO presses Correct: no change or Correct: changed in the certificate box. Once corrected it is closed again.
- A client-packed product may carry a VAN packing bill: tick its pack on the bill in Costs, Packing cost, or pick the bill in Edit this product.

## 1.48 Where a product is found, and how the COO reads Approvals (owner: Tahir rules; Claude built; D-190, D-191, 24 Nov 2026)
1. Any person with the Products place opens Products and picks a side of the switch: All, VAN Brands or White label.
2. VAN Brands lists every pack with its cost today and its state; a row opens the product page. All and White label list the products by client.
3. The price lists of the VAN brands stay under Clients, VAN Brands. A link there opens Products, VAN Brands.
4. The COO opens Approvals: reads the 4 figures, acts on the next move, then works the tabs To approve, Stuck with others, To do. The news is read in its card on the right and marked as read there.

## 1.49 Settling a cost from its card; finding a job in the Guide (owner: Tahir rules; Claude built; D-192, 25 Nov 2026)
1. The CFO opens Costs. Cards with something to settle come first.
2. On a card, each line in colour is 1 thing to settle. Pressing it opens the part on that thing: the materials with no cost, the packs with no packing bill, the next step of Month end, the changes waiting for Monday.
3. Open at the foot of a card opens the part with its whole list.
4. In the Guide a person sees only their own jobs, as cards. Pressing a card shows the steps; Start opens the first screen.

## 1.50 A new client price, and an O2S name to settle (owner: Tahir rules; Claude built; D-193, 25 Nov 2026)
1. The CFO opens Clients, White Label, picks the client, and types a new price in its row.
2. After the change shows the new GP %, the change in points and, when below target, "reason needed".
3. The CFO writes the reason the client reads (and why below target, when asked) and presses Send to the COO. The COO approves as before.
4. An O2S name with no product: when sales or open orders wait on it, it is a job on Approvals; otherwise it waits in Setup, Products and variants, where the COO or the CFO places it.

## 1.51 Finding a less used action (owner: Tahir rules; Claude built; D-194, 25 Nov 2026)
1. A row shows its main action as a button. Its other actions (Edit, Rename, Take out of use, Delete) are under ••• beside it.
2. Pressing ••• opens a short menu; pressing an item acts as the button did; Delete still asks first.

## 1.52 Reminding, red clients and the rate check (owner: Tahir rules; Claude built; D-195, 26 Nov 2026)
1. The COO sees a recipe stuck with someone on Approvals, Stuck with others, and presses Remind. That person finds the notice in C2M. Once a day at most.
2. When a white label client turns red on margin, the COO gets 1 job naming it. Open margin shows the red clients and marks them as seen.
3. The rate check of last month is due on the 5th; after the 5th it shows as overdue on the list of the person who does it.

## 1.53 What a person sent, and accepted below target (owner: Tahir rules; Claude built; D-199, 1 Dec 2026)
1. A person sends something (a price, a list revision, a setting, a target, a cost change, a recipe step). It shows amber, "With <next person> since …", on its row and under What I sent.
2. The COO approves: it turns green, "Approved …, in force from …", and the sender gets a notice. He sends back or refuses (with a reason): it turns red with the reason, and the sender gets a notice; the sender revises and resends, or drops it.
3. A price or white label client that stays below target on purpose: the COO presses Accept below target, writes why and a review date. It shows grey and leaves the red counts. It turns red again by itself when it gets worse (cost up, price down, GP more than 2 points lower) or the date passes; the COO then accepts it again or acts.

## 1.54 The monthly price cycle (owner: Tahir rules; Yawar reviews; Tahir approves; D-200, 1 Dec 2026)
1. From the 15th, Approvals gives the CFO "Monthly price review for <next month>", due by the 25th; a VAN list with no list for this month is asked for at once.
2. For each VAN list: No change (renewed by itself from the 1st to the month end; its PDFs keep their numbers with the new dates, D-236), or new prices as 1 package from the 1st. The COO approves it (it waits for the 1st) or sends it back with a note.
3. For each white label client: No change (a client with a price list keeps its number, running to the month end; a client with none gets none, D-236), or its new prices as 1 package. The COO approves the whole package (in force that day; C2M issues a new list if the client has one) or sends it back with a note.
4. Mid-month: a VAN list package marked Mid-month, or a client package, takes effect the day the COO approves it.

## 1.55 The master price table (owner: Tahir rules; Yawar types and sends; Tahir approves; D-202, 1 Dec 2026)
1. The CFO opens Clients, VAN Brands, List prices: the master table. He types the new prices of any list by hand; each GP shows beside its price; a check marks a Sindh price not above Punjab, or credit not above cash.
2. He presses Review and send: every change, its GP and the checks; he writes the reason, picks Monthly review or Mid-month, and sends once.
3. The COO approves the whole send (the monthly review on the 1st, mid-month the same day; C2M issues the PDFs that day) or sends it back with a note; the CFO changes the prices and sends again.

## 1.56 VAN brand lists by nutrient group (owner: Tahir rules; Tahir or Yawar set the group; D-231, 7 Dec 2026)
```mermaid
flowchart LR
  A[VAN brand product] --> B{Group set?}
  B -->|yes| C[Its group: N, P, K, NPK, Secondary, Micronutrients, Soil amendment]
  B -->|no| D[Prints last under Not grouped yet; Approvals lists it]
  D --> E[Tahir or Yawar: Setup, Products and variants, Edit, Save group]
  E --> C
  C --> F[Solids first, then liquids; each by place; packs small to large]
  F --> G[Lists, PDFs, public pages, master table: a heading row before each group]
```

## 1.57 Printed MRP (owner: the CFO or the COO; D-237, 7 Dec 2026)
```mermaid
flowchart LR
  A[Farmer, Sindh credit price with FED] --> B[Worked MRP: up to the next Rs 50]
  B --> C[Printed MRP table: worked beside printed]
  C --> D{CFO or COO types a new MRP}
  D -->|below a list price of the pack| E[Refused: the lowest allowed is named]
  D -->|at or above| F[Saved at once, no approval: who and when, change record]
  F --> G[MRP printing list: issue a new PDF for packing and the printer]
  A -.->|price moves| H[Printed MRP stays; the table shows the new worked figure]
```

## 1.58 A higher MRP with its price (D-238, 8 Dec 2026)
```mermaid
flowchart LR
  A[CFO types a farmer price above the printed MRP] --> B{Higher MRP typed in the same send?}
  B -->|no| C[Refused: raise the MRP in the same send]
  B -->|yes| D[Waits for the COO with the prices; Printed MRP shows it waiting]
  D -->|COO approves| E[Price and MRP in force together]
  D -->|COO sends back| F[Neither takes effect]
  G[CFO or COO: any MRP no price needs] --> H[Printed MRP: at once, never below a list price]
```

## 1.59 A pull refused, and the year-end reset (D-241, 21 Dec 2026)
```mermaid
flowchart LR
  A[Pull now or the daily pull] --> B{O2S has a list empty, or under half the PO lines or trucks C2M holds, 20 or more?}
  B -->|no| C[Pulled as before]
  B -->|yes, first pull after the COO's year-end reset| R[Pulled: last year's PO lines, trucks and production kept as history]
  B -->|yes, no fresh mark| D[Refused: nothing changes, the last pull stays]
  D -->|daily pull| N[Notice to the COO, once a day]
  D -->|COO checks O2S| E[Pull anyway: he writes why]
  E --> F[Pulled; issues and audit name him and why]
```
Owner: Tahir. Rule R-241.

# Where wrong information gets into O2S: Production and Supply Chain

22 Dec 2026. Asked by Tahir: go on each user's journey, every task and screen, and find where a wrong entry gets in and why.

**How it was done.** Every task of Production, the Production Manager, Supply Chain, the Supply Chain Officer and the Warehouse was opened on the real screens in a browser, on a copy of the live data of 22 Dec, and the wrong thing was tried on purpose. The records since July were counted as well. Nothing was saved to the live system. "Silent" means it saved with no question and no warning. The staff were not asked, and nothing was checked on the floor.

## 1. What the records show

| What | Count |
|---|---|
| Open order lines that have a twin (same client and product on another open line) | 23 of 52 |
| Packing runs made while such a twin was open | 126 of 422 (30%) |
| Packing runs with 2 or more batches of that base to pick from | 311 of 422 (74%) |
| Trucks planned, then cancelled | 20 of 285 (7%); about 11 look like a typing or picking mistake (inferred, O2S keeps no reason) |
| Packing runs later corrected (wrong PO, wrong batch or entered twice) | 4; this is a minimum, mistakes nobody noticed are not in it |
| Packing typed 2 or more days late | 47 of 422; Aug 2 of 61, Dec 11 of 59 |
| Packing dated before the lab's first approval of the batch | 55 of 422; Dec 22 of 59. Packed early or dated wrong: not confirmed |

## 2. The main result

O2S is strong on quantity and weak on identity. It stops more Kg than the batch or the PO has. It does not help the person see which PO, which batch, which bag number, which day. After a wrong pick, Pack says only "Packed", and on a truck nobody after the planner compares the truck with the PO.

DC 5357 started at packing: batch RUKH26010 was packed for the old PO RUD2682401 on 18 Dec, not for the new PO 710. The truck then followed it.

## 3. Every task

### Production and Production Manager

| Task | Wrong thing tried | Result | Risk |
|---|---|---|---|
| Pack from a batch | wrong PO of 2 or 3 look-alikes; 10 times the packs; same packing twice; bag number blank or "12" | silent | High |
| | packed before the batch was made | asks why late, does not see the date is impossible | High |
| | more than the batch has | stopped | Low |
| Pack from a PO line (Today) | changed to the twin line | silent | Med |
| Pack a PO batch | more than allowed: stopped. A good save shows no message | | Med |
| Pack a batch of several POs | the PO list shows only the number and what it needs | | Med |
| Open batch against a PO | a PO whose lines are all closed short (24 of 48 in the list) | silent | High |
| Open batch in bulk | another product's batch letters; 400,000 Kg for 40,000 | silent | High |
| Open batch for several POs | plan filled as 219,296 Kg | silent | Med |
| Shift output | wrong batch; same shift under another in-charge; a date before the batch was opened | saved, the message names the batch | Med |
| | same shift and in-charge; future date; over 115% of plan | stopped | Low |
| Close batch | 9,200 Kg short | asks for a reason | Med |
| Reconcile what is left | 27,688 Kg written off as moisture loss | silent | High |
| Finished batches with a little left | the sheet opens with all of it as by-product; 1 tap saves | silent | High |
| Call by-product; Recycle; Merge | the quantity or the target batch is already picked | 1 tap saves | Med |
| Fix production; Fix this; Remove shift output; Close a line short; Why late | several | stopped or approved by the Plant Manager | Low |
| Correct a record: add missing production | bulk goes onto the first open batch, which is not named; no lot for the lab | silent | High |
| Correct a record: add missing packing | bag number, month and price are not asked | silent | Med |
| Clear QA hold; Big pack run seen | dots as the note; no note | accepted | Med |

### Supply Chain, Supply Chain Officer and Warehouse

| Task | Wrong thing tried | Result | Risk |
|---|---|---|---|
| Ready to ship list | looked for the PO's age, SO # and closed short | not shown | High |
| Plan a truck, 1 PO | SO "zzz", vehicle "x", phone "1", no destination, part bags | silent | High |
| Plan a truck, several POs | everything left ticked; no destination | silent (overload warns) | High |
| SO # on the truck | another open PO's number | stopped | Low |
| | a slip in typing; a closed PO's number | silent | High |
| Batch picker | more than ready: stopped. 13 Kg of a 25 Kg bag | silent | Med |
| Loading check | 1 tap, no count | silent | Med |
| Gate pass; papers; came back; short close; will not lift; bags not here | several | stopped | Low |
| Review truck | the planner reviews their own truck | allowed | High |
| Cancel shipment | after the gate pass and the review | allowed, no reason asked | Med |
| Edit a delivered truck | another truck's DC number, a date before packing, a new vehicle | 1 yes/no question, or silent | High |
| RM check | "In stock, full order" is already picked | 1 tap saves | High |
| RM received | 999,999 of 15,000 | cut to 15,000 without a word | Med |
| Move stock between POs | wrong price or no room: stopped. 99 Kg of 25 Kg bags | silent | Med |
| Fix a delivered DC; acknowledge a PO | several | stopped or clear | Low |

## 4. What to change, worst first

The codes are on the Pending List, section 7B.

- **E1. Pack: say which PO to fill.** The list does not show the received date, the pack price or how much is already packed. None of the 112 orders holds a due date, so O2S cannot say which is due first. 6595010664, 663 and 662 differ by the last digit only. PO 4224000021 has Ferti Huma twice, at 3,230 and 3,450 a bag.
- **E2. Read back before saving,** on Pack and on both truck sheets: PO, product, packs, batch, bag number, vehicle. Today the truck's last page shows only counts.
- **E3. Trucks: nothing ticked by itself when a customer has 2 or more POs ready,** and closed-short leftovers tagged and not ticked. 8 of the 14 POs on Ready to ship today are only closed-short leftovers.
- **E4. Bag number:** buttons with the brand's last numbers; blank or the wrong shape refused. Today VAN6LE001, the right number, gets a warning every time.
- **E5. The same packing twice:** stop until a note is written, as Shift output does.
- **E6. SO #:** when the PO has its own number, no other is accepted.
- **E7. Review truck:** products grouped by PO with the PO's date and SO #; the planner cannot review. Half of the reviews were signed within 1.6 minutes of the gate pass.
- **E8. Dates that cannot be true** are refused: packed before the batch was made, a truck dated before its packing.
- **E9. Open batch:** closed-short lines leave the list; the batch letters and the plan are checked against the product.
- **E10. Reconcile and Finished batches with a little left:** no quantity filled in; a large write-off goes to the Plant Manager (the limit is Tahir's decision).
- **E11. RM check:** nothing picked beforehand; a Partial with no amount refused.
- **E12. Edit a delivered truck:** DC number fixed; reason and approval needed.
- **E13. Whole bags** on trucks and stock moves, except bulk packs.
- **E14. Vehicle and driver** from a list of past ones; a warning when the same vehicle already has a DC that day.
- **E15. Smaller truck points:** reason on Cancel; bags counted at loading; destination required; 20 and 25 ton sizes.
- **E16. No batch picked beforehand** on Recycle, Merge and Add missing production. Pack from this batch on the Run card must carry its PO.

## 5. Already well protected: do not rebuild

More Kg than the batch or the PO has; whole packs in Pack; a batch the lab has not cleared; a brand of another base; future dates; the same shift output twice; a batch number already used; the DC number; no gate pass before QA; the loader cannot review; Fix production; Fix a delivered DC; short close; the price and room checks on a stock move.

## 6. Records that look wrong today, to be confirmed

Checked again against the data copy where marked. Nothing here was changed.

| Record | Why | Who confirms |
|---|---|---|
| **COA HG26043-L1** | humic acid 7.16% and K2O 40.71%, both marked FIT; swapped, because L2 has the same results the right way round. Batch HG26043 went to Syngenta on DCs 5270 to 5273 (Enrich, 36,000 Kg, 29 and 30 Oct). Which lot's COA was sent: not confirmed | Himayat |
| COAs FK26018-L1 and FK 26018-L1 | same Q.C. No. PQ0813, K2O 59.83% on one, 50.83% on the other | Himayat |
| COA HG26092-L1 | nitrogen 42.43%, usual about 32% | Himayat |
| COAs RUBS26005-L3 and L4 | they name RUBS26006-L1 and L2 | Masab |
| DC 5357 | known: goes to PO 710 (A18b) | in hand |
| DC 5258, 26 Oct, PUR-ORD-2026-00690-1 | the truck says SO 00325, the order says 00315 | Saad, Ismail |
| Batch HG26092, Sulfur Coated Urea, 1,000 Kg | HG is the humate series; VU26192 is missing | Majid |
| Batches VU26093 and VU26094, 20 and 21 Nov | they sit between VU26191 and VU26195 | Majid |
| Run PK6869, PO 710, 10,010 Kg in 40 Kg bags | 250.25 bags | Jawad |
| Run PK6200, Fusion Potash 25 Kg | packed 30 Oct, batch made 3 Nov | Majid |
| UKL226006, VP260016, NS260005; "FK 26018", "VLM 26001", "VLNPK26004." | an extra digit, space or dot | Majid |
| VG-VC-2607-1160 VL-Boron | price 0.001 | Finance |
| 4224000021 Ferti Huma | 1 of its 2 lines still has pack price 3,230 after the change to 3,450: right for older bags, or missed | Finance |
| 711 Basic | 100,000 ordered, 9,020 before | Finance, KAM |
| 7 packing runs of Aug to Oct on DCs for more Kg than they held | the batch trace is wrong, PO totals agree | Saad with QA |

Checked and removed: RUDP1026 V Germinator Pro, 500 L twice on 27 Oct, are 2 different batches (VG26004 and VG26005), so not a double entry.

## 7. Finance, KAM, CFO, Plant Manager and COO

Walked the same way on 22 Dec. Not every sheet was submitted: see section 9.

| Task (who) | Wrong thing tried | Result | Risk |
|---|---|---|---|
| New order (Finance Desk Officer) | 10 and 100 times the quantity | silent, no CFO check | High |
| | the same order again with 1 digit of the PO changed | silent | High |
| | printed price 34.5 for 3,450 | silent | High |
| | 10 times the price: customer bought it before / never bought it | goes to the CFO / a warning only | Med |
| | ERP SO # already on another PO | a warning, can still save | Med |
| | received or promised years away | silent | Med |
| | the exact same PO number; a junk SO # | stopped; goes to the CFO | Low |
| Correct the PO (CFO, COO) | invoice price 10 times, 0 or minus 5; also on a delivered or invoiced PO | silent, nobody told | High |
| | printed price changed after packing | silent | High |
| Mark invoiced (Finance Desk Officer) | "zzz" as the number; the same number on 2 DCs | silent | High |
| CFO check | approve | 1 tap; usual quantity and order value not shown | Med |
| Purchase request (CFO) | 5,000,000 Kg for a 250,000 Kg line | silent, 1 tap | High |
| Truck release (Plant Manager) | vehicle "zzz", no driver, wrong SO # | silent, 1 tap | High |
| Accept an UNFIT result (Plant Manager) | "approved" as the note | accepted | Med |
| Close a line short (Plant Manager) | own request; stock still at VAN | stopped | Low |
| New customer (Finance) | a second record for the same customer; 900 credit days | saved; the CFO is not told of the first record | Med |
| Correct a record: add missing PO (CFO) | client "Nobody", product "zzz", 999,999 | silent | High |
| Free sample (KAM, COO) | 10,000 Kg free | silent | Med |

What to change, worst first:

- **E19. New order: compare the quantity** with the customer's last orders of that product, show the order value in the read-back, and send a big jump to the CFO.
- **E20. New order: a near copy** (same customer, products and quantities, or a PO number 1 digit away) must be confirmed.
- **E21. Correct the PO, price:** limits, the last price beside it, pack price and totals worked out again, and Finance told.
- **E22. Invoiced tick:** the ERP invoice number's shape checked; a number already used is stopped; the DC's value shown.
- **E23. Approval sheets show the comparison:** truck release (SO #, ordered and left, the customer's other open POs), purchase request (ordered and stock), close short (earlier refusals), acknowledge (the price shows a dash today).
- **E24. Correct a record, add missing PO:** the same checks as New order.
- **E25. Dates and printed price** on New order and Correct the PO: refuse what cannot be true.
- **E26. Finance can read back the prices it typed,** and a sent-back order shows the price when the price is the reason. An access choice: Tahir's to decide.

From the records: 20 of 79 orders since 1 Aug were entered 2 or more days after receipt. 62 short closes were approved, 11 within 1 minute of the ask. 50 purchase requests were approved, 38 of them within 15 seconds of the one before; none was refused. That suggests signing in a row without reading (inferred). No DC has been marked invoiced yet.

Also seen: RUD2682401 was refused once, on 26 Sep; that refusal is copied onto each later request, so it looks like several. To be fixed with E23.

## 8. QA and Lab

Walked the same way on 22 Dec. Inspections stop a skipped answer; they do not ask if the answer can be true. On a COA nearly every field can be typed over, and the 2 people who sign after the analyst are not shown what is odd.

| Task (who) | Wrong thing tried | Result | Risk |
|---|---|---|---|
| Draft COA (Lab Rep) | humic acid and K2O swapped, UNFIT changed to FIT by hand | silent, also at review and approval | High |
| | K2O 75.5% for 7.55%; moisture 1.35% for 13.5% | FIT, silent | High |
| | spec lowered from 40 to 30 | silent; the next lot of the product opens with 30 | High |
| | a failing test row removed | the COA turns FIT | High |
| | another batch number, quantity or Q.C. No. | silent | High |
| | test date 2030, another analyst's name | silent | Med |
| | blank result | stopped | Low |
| Review and approve COA (AQCM, QCM) | the COAs above | 1 tap, nothing pointed out | High |
| Send lab sample | batch "zzz"; 5,000 g where 500 was asked | silent | Med |
| Inspect packed lot (QA) | 80 of 80 bags defective, remark "ok" | passed | High |
| | 999,999 bags checked of 431; 1 bag checked | silent | High |
| | "No price on this pack" where the PO has 8,800 | passed with a short remark | High |
| | dated 1 June for packing of December, reason "......" | silent | High |
| | a check left unanswered; own packing | stopped | Low |
| Inspect truck (QA) | price typed as 1 for all products | passed | High |
| | "After loading" on a truck not loaded | silent | High |
| Clear a hold; withdraw an inspection; supersede a COA | dots as the reason | accepted | Med |

What to change, worst first:

- **E27. COA: FIT follows the number.** A result outside its spec cannot be marked FIT by hand; it goes the deviation way.
- **E28. COA: compare with the product's usual results** and ask about one far away (a slip of the decimal, 2 results swapped).
- **E29. COA: batch, lot, product and quantity come from the lot,** not typed; a Q.C. No. used on another batch is pointed out.
- **E30. COA: a changed spec or a removed test needs a reason and the QCM,** and does not become the product's standard by itself.
- **E31. Review and approve COA: a short list of what is odd** at the top (changed by hand, far from usual, spec changed, dates).
- **E32. QA defects:** at or over the reject number a pass is not possible without the QCM; bags checked cannot be more than the lot. Ask QA first what they type there: many notes read like bags wasted in packing (inferred).
- **E33. QA price and pack size** are compared with the PO, and a difference must be answered.
- **E34. Dates and reasons:** no inspection or test before the thing was made; dots are not a reason.

From the records: 390 COAs, 2 marked FIT by hand against the number; 7 name another lot; 14 of 194 Q.C. Nos. are on 2 or more batch numbers; 147 have a test date before the lot's made date (9 of them approved since 1 Nov). 426 lot inspections: 31 of 306 with sample data passed at or over the reject number. 120 of 228 approvals of the QCM came within 1 minute of the one before.

## 9. Not covered yet

Complaint steps of QA and the QCM (no complaint in the data), the older 1-lot QA sheet, leave cover signing. In section 7, read in the code only or not submitted: Fix production approval, lab grade samples, Plant Manager's Add reason, part release, bags not here, truck came back. 2 people saving at once. The Plant screen on a phone. What staff would say about why they pick wrong.

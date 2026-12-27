# VAN Systems platform · people and access design

Draft for Tahir's rulings, 27 September 2026. Nothing here is built yet.
Tahir's brief: build the access panel and backend so they carry future apps,
even if VAN Systems grows into an ERP. Do not rush; test before deploying.
Standing condition: nothing built may leave any O2S account unable to work.

## 1. The layers

| Layer | What it answers | Where it lives | Status |
|---|---|---|---|
| **Person** | Who is this human? Name, title, department, company, WhatsApp, email, joined, left | `platform_people` (new) | proposed |
| **Account** | Can this person sign in? Username, password, switched on or off | `auth_users` (existing) | exists; not restructured |
| **App** | Which systems exist, who may enter each, and each app's role list | each app registers itself in code | partly exists (`MODULE_LIST`, `roleCatalogue()`) |
| **Grant** | Which role does this person hold in this app? | `user_module_roles` (existing) | exists; 1 role per app |
| **Permission** | What may that role do? | inside each app | exists; each app its own |
| **Access log** | Who changed what, when, from what to what | `platform_access_log` (new) | proposed |

### Why a person is separate from an account
An ERP knows people who never sign in: factory workers who get policies on
paper (Nigehbaan), drivers, Board members, leavers. If a person only exists as
a login, none of them can be recorded. So:

- `platform_people` holds the human. `person_id` never changes.
- `auth_users` stays the login, exactly as today. A person links to at most 1
  account, through `auth_users.id` (already present, never changes, and
  already used by 36 PD foreign keys).
- Nothing is added to or removed from `auth_users`. O2S reads it untouched.

### Why an access log
Compliance (Nigehbaan, ISO, audits) will ask "who gave this person that
access, and when?" Today nobody can answer. The log is append-only: every
create, detail change, switch-off, password reset and role grant writes 1 row.
Nothing ever edits or deletes a row.

## 2. Rules every app follows (the contract)

1. Sign in with the platform login. No app keeps users or passwords.
2. Register itself in code: key, name, whether it is live, who may enter
   (role holders only, or every active account), and a function returning its
   role list: `{ key, name, department, archived }`. Keys never change and are
   never reused; names may change; roles are archived, never deleted.
3. Read the signed-in person's role from `/api/me`, then apply its own
   permissions.
4. Never write `user_module_roles`, `auth_users` or `platform_people`.
5. For messages and escalation, call the platform's server-side services:
   `holdersOf(app, role)` and `contactsFor(usernames)`. Contacts never reach a
   browser except the platform administrator's.

## 3. Room left for later (designed for, not built)

- **Companies.** VAN and VGreen are separate companies. A grant could later
  carry a company, so one person holds different roles in each.
- **Org chart.** Departments and positions owned by the platform, fed from HR.
  Nigehbaan's 17 "roles" are really positions; O2S and PD roles are
  permissions. Keeping those 2 ideas apart is what lets both grow.
- **HR as the source of people.** HRMS (today a separate Django app with its
  own login) could later feed `platform_people`, so a new joiner appears once.
- **Apps outside this server.** A key per app for server-to-server calls.
- **More than 1 role per app.** Ruled out today (30 July, 26 Sept); the grant
  table can be widened later without touching O2S.

## 4. Phase 1: what gets built first

- Migration `MIGRATION-001` (local first, production by hand): creates
  `platform_people` and `platform_access_log`, and fills 1 person per existing
  account from `auth_users`. Read-only check queries before and after.
- Server: login and every request refuse a switched-off account (only an
  explicit switch-off; nobody else is affected); routes to edit a person,
  reset a password, switch off and on, all written to the log; the "who holds
  what" view; `holdersOf` and `contactsFor` ready for apps.
- Launcher "People and access": people list with search, details, contacts,
  switch off and on, reset password, 1 role column per app, and a "Who holds
  what" view showing vacant roles.
- Not in phase 1: renaming a username (stays in O2S until the O2S session),
  any O2S screen change, Nigehbaan joining, companies, org chart.

## 5. Testing before anything is deployed

1. **Automated, on a throwaway copy.** A real MariaDB loaded with the schema
   and accounts from `van_platform.sql`, the server booted against it, and a
   test suite that proves: every existing account's grants are unchanged; O2S
   endpoints answer exactly as before; a switched-off account is refused and
   switched back on works; the last administrator and last COO cannot be
   switched off; every change writes 1 log row; the migration can run twice
   safely.
2. **Local, on Tahir's XAMPP.** Tahir applies the migration and restarts. A
   read-only check script confirms every O2S account is still switched on and
   holds the same role. Tahir signs in as himself, 1 O2S user and 1 PD user.
3. **Production, only when Tahir chooses.** STATE check first, migration by
   hand (schema-qualified), then push. The same read-only check afterwards.

## Tahir's rulings, 27 September 2026

1. A person is separate from a login: `platform_people`, linked to at most 1
   login. The login table is not touched.
2. An access log from day 1, append-only.
3. Companies: a company field for information now; grants stay company-wide
   until an app needs 2 companies.
4. Testing: all 3 gates (automated on a throwaway copy, local XAMPP, then
   production when Tahir chooses).

## Status

Phase 1 built 27 September 2026 and passed gate 1. See
`docs/ACCESS-MODEL.md`, section "People and access, phase 1".
Gates 2 and 3 are Tahir's.

## Master data: what the platform holds (27 December 2026)

Owner: Tahir. Design: the page "VAN Platform: Access Control and Master Data", tab Master data (option C, 4 stages,
6 safety rules; copy in `docs/design/`). List: Ahmer (CTO), page "VAN Platform: Master Data List", 24 Dec 2026, 13 lists.

**Ruled (Tahir, 27 Dec 2026: "Stay in C2M"):** recipes, price lists, material and packing rates, and nutrients and
declared grades (assay) stay in C2M's tables with their sign-offs. The platform serves them to the apps that hold
the right. This settles how the line of 24 Dec 2026 in C2M's D-242, "all master data moves to the platform", is to be
read for these 4 lists: other apps read them through the platform; the tables do not move.

**Suggested, not ruled yet:** the platform holds products, customers, raw material names, packing material names, brand
and product group, people and departments, sales channels, units and forms, and 1 calendar (Ahmer's 9). Added by
Claude: a 14th list, places (company, plant, warehouse), which the access model needs as well.

**Not confirmed / open for Tahir:** the 9 lists and the 14th; what a customer is (suggested: a company, with branches
and contacts under it); who owns each list and who approves a new entry or a rename; who may read prices in other
apps; the order (suggested: products, customers, materials, company lists). Ahmer's counts come from a live copy of
24 Dec 2026 and were not checked again. Nothing is built. The register waits for the access model (ruling of 8 Dec
2026, "Yes, wait for Ahmer"); matching the lists by hand (stage 0) does not.

## Finance on the platform: several apps on 1 common core (27 December 2026)

**Goal (Tahir, 27 Dec 2026):** in the end VAN runs its own full accounting system on this platform: general ledger,
reporting, budgeting, auditing, approval of transactions, purchase, sale, stock, BOM and production. HR's salaries,
advances, loans, deductions and tax end there as entries.

**Ruled (Tahir, 27 Dec 2026: "Several, 1 core"):** several apps on 1 common core, not 1 large ERP app.

**Suggested, not ruled:** the new apps are Purchase, Stores and Finance; the core holds accounting rules, the stock
ledger, balances with customers, suppliers and employees, and the general ledger; the 12 shared services; the 7
records and 6 checks of the core; VAN and VGreen as 1 system with 2 sets of books. Design and worked examples:
`docs/design/VAN-Platform-Design-DRAFT-27-Dec-2026.html`, tabs "Long-term view" and "Common core". Nothing is built.

**Not confirmed:** how finished product is valued, when a sale counts, who owns the list of accounts, whether raw
material requests move out of O2S, payroll and tax rules in Pakistan. Finance and the auditor have not seen it.

**Ruled later the same day (Tahir, 27 Dec 2026):**

1. Stock valuation: "It could be average, it could be other methods too, so we have the capability." The method is a
   setting, not fixed in code. Suggested: per company and kind of stock (average, first in first out, planned cost);
   every receipt keeps its own quantity, cost and date, so any of these can be worked out.
2. A sale counts "when the truck leaves". Sale and cost are entered together; the invoice follows, through an
   account "sent, not yet invoiced". Suggested: the auditor confirms it against the delivery terms.
3. The CFO approves the list of accounts and 1 named person in Finance prepares it. The person is not named yet.

This settles 3 of the points under "Not confirmed" above. Which method VAN starts with is still open.

**Law to respect (read 27 Dec 2026):** Sales Tax Act 1990, updated to 30 June 2026, section 2(44)(a): the time of
supply of goods is delivery or receipt of payment, whichever is earlier (payment added by the Finance Act 2024). So
the tax date can come before the sale date when a customer pays in advance; the core keeps the 2 dates apart. For the
tax adviser to confirm. IAS 2: average or first in first out; standard cost only if close to actual; not last in
first out.

**Facts from Tahir (27 Dec 2026):** tax on sales changes with each Finance Act and is today FED in sales tax mode, so
every tax is a setting with from and to dates. A purchase order is approved on paper by the Finance Manager (his
word "fincation manager", to be confirmed), the CFO and the COO, against a material request raised in the ERP.
Suggested: the same 3 approvals on screen, before the order goes out.

**Ruled (Tahir, 27 Dec 2026: "Yes, keep them"):** O2S keeps every past year when a new financial year starts. The
work is O2S's own. The core needs it: past documents stay readable and a document number is never used again.

## People, teams and self service (27 December 2026, asked by Tahir, not ruled, not built)

A manager adds a member of the team and gives access inside set limits; staff get 1 self-service door; HR is linked.
Design: the draft page, tab "People and teams". 3 decisions are open: (1) how a manager gives access, suggested: from
a set list, with a second yes for sensitive access; (2) how HR joins, suggested: shared sign-in and a list of people
from HRMS, without pay or private facts; (3) what the self-service page holds, suggested: what waits for you, my
access, my team, with links to HRMS for leave and attendance. A yes to (1) changes the ruling of 28 October 2026
that only a System Administrator gives access, and moves extra duties (26 September 2026) from the apps to the
platform. HRMS must first record 1 named line manager for each person, a leaving date, and real moves.

**Ruled later the same day (Tahir, 27 December 2026: "Yes, set list"):** decision 1. A manager gives ordinary access
from a set list; sensitive access needs a second yes. Record: `docs/ACCESS-MODEL.md`, last section. Decisions 2 (HR)
and 3 (self-service page) are open.

## The design page on 27 December 2026, and where each thing is kept

The page "VAN Platform: Access Control and Master Data" now has 8 tabs. The CTO's "Master Data List" (24 Dec 2026, 13
lists, 7 questions) is a tab in his words, unchanged, with a note on what was ruled since (lists 5, 7, 8 and 9 stay in C2M).

| What | Where |
|---|---|
| Rulings and what is open | this file; `docs/ACCESS-MODEL.md` for access |
| The drawn design, 8 tabs, same as published | `docs/design/VAN-Platform-Design-DRAFT-27-Dec-2026.html` |
| The page before 27 December (4 tabs) | `docs/design/VAN-Platform-Access-Control-and-Master-Data.html` |
| What was read, sources, how sure | `docs/PLATFORM-RESEARCH-2026-12-27.md` |
| What was done, in order, and what is next | `OP-HANDOFF-PLATFORM.md`, last entry |

**Suggested order for the platform (not ruled):** 1. a 1-page set of rules for new apps, before the next app joins;
2. a read-only comparison of products between O2S and C2M (stage 0 of the master data plan; needs no access model);
3. the CTO's review; 4. stage 1 of the access model.

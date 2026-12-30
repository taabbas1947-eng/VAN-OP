# Shared / cross-module — OP Handoff

*Entries that touched more than one module, or the platform. Split out of
`OP-HANDOFF.md` on 23 September 2026. Original order, unedited.*

*An entry only belongs here when it genuinely spans modules. The repo rule is
still: never edit two modules in one change.*

> ## The rule for this file
>
> **One file per module.** Cross-module work is recorded here. O2S goes in
> `OP-HANDOFF-O2S.md`, PD in `OP-HANDOFF-PD.md`. Anything genuinely spanning both goes in
> `OP-HANDOFF-SHARED.md`, and should be rare — the module rule already says
> never edit two modules in one change.
>
> **Never rewrite this file from a copy you have been holding.** On
> 23 September 2026 the same entry was lost three times that way: a session
> read the file, worked for a while, then wrote back a whole-file rebuild from
> its stale copy, silently deleting everything another session had appended in
> between.
>
> Before every write:
> 1. **Re-read this file from disk immediately before writing.** Not a copy
>    read earlier in the session.
> 2. **Append only.** New entries go at the end. Never regenerate the file.
> 3. **Assert that your new text begins with the exact bytes you just read.**
>    If it does not, stop and re-read.
> 4. **Read it back after writing** and confirm both the previous last heading
>    and your new heading are present.
>
> A correction to an old entry is a single exact string replacement on freshly
> read content, with the target asserted to occur exactly once. **Never delete
> an entry** — corrections are appended and cross-referenced.

---

## 2026-08-17 · PD + PLATFORM · pre-launch fixes applied

**Module:** PD, and PLATFORM (the patches cross the boundary — `server.js` sign-in and
error handling, `launcher.html` escaping and role labels, `render.yaml`). Flagged and
authorised before applying.

**Branch:** `prelaunch-fixes`, cut from `df3ce60`. **NOT committed, NOT pushed.**
Review the diff in GitHub Desktop and commit there.

**Applied, in this order:**
1. `pd/reviews/VAN_PD_fixpack.patch` — 13 pre-launch faults (A1, A2, B1, B2, B5, C1, C2,
   C3, C5, C8, D10, D12, E9)
2. `pd/reviews/VAN_PD_02_intake.patch` — idea form to 3 fields, draft saving, calmer
   duplicate check, drop box linked from Home (D1–D5)
3. `pd/reviews/VAN_PD_03_queues.patch` — G3–G6 into My Work, Agronomy trial lifecycle,
   Production feasibility queue, next step on the Board (D6, D7, D9)

**Also changed:** `render.yaml` — `plan: free` → `plan: starter`, added the `disk` block
and `PD_LIBRARY_DIR`. Backup at `render.yaml.bak`. `.gitignore` — added `~$*`.
Untracked the stray Word lock file.

**Verified:** all 21 fix markers present; gate-order, blank-record and login-throttle
guards confirmed by their user-facing text; `server.js`, `pd-routes.js`, `pd-lib.js` and
both inline scripts parse. The four patched files are byte-for-byte identical (sha256)
to the build that was booted against MariaDB and driven through a browser as each role.

**Still to do before anyone signs in:**
- Change every seeded password. Confirm `van@2026` is not live, especially on `admin`.
- Confirm the Render instance really is Starter, and that a disk is attached at `/var/data`.
- Confirm `SESSION_SECRET` is set to a fixed value.

**Next:** notification layer (one G1-decision email to the submitter, plus a daily My Work
digest — no other events). Blocked on the mail transport decision. Then the DAP-parity
calculation, blocked on VAN margin + freight + dealer margin. NP 5-40 seeding deferred.

**Note:** commit `df3ce60 "FIXES ON PD"` added review documents only — no code changed in it.

---

## 2026-09-11 — PD 002 migration to PRODUCTION (done) + local verify · O2S docs

**Re-recording this session's ops history — it was lost when the working-tree
OP-HANDOFF was reset during the merge, and is not in HEAD.**

**`002_pd_core_rebuild` applied to PRODUCTION** (`jodilkah_vanop_db`), by hand in
HostGator phpMyAdmin, 2026-09-09 — after `ca934d4` confirmed live on Render (the
migration-retired server.js, so no boot-loop recreate risk). Pre-flight guard
first ABORTED on 2 stray pilot rows (killed test hypothesis "DAP replacement" +
its G1 kill decision) — data-safety mechanism confirmed, tested on local first.
Cleared the 2 rows, re-imported: **96 queries**. Verified read-only: **15/15 new
core tables present, 17/17 old dropped**, `pd_materials`/`library`/`dropbox`
kept. **O2S intact** — app_state rev 6737, **54 orders, 86 batches**, 15 users.
Every prod write done by Tahir in phpMyAdmin; Claude read-only only.

**Local `van_platform` migrated to `002`** the same way, 2026-09-11, then
boot-tested locally (port 3001): clean boot, `/` `/o2s` `/pd` all 200,
`/api/me` = `o2s:COO`+`pd:coo`, PD routes (`/api/pd/library`, `/api/pd/dropbox`)
200 on the new schema, `/api/state` 54 orders. **All green.**

**O2S docs added this session** (docs only, no app code): `docs/ACCESS-ROLES.md`,
`docs/ACCESS-ROLES-O2S.md`, `docs/o2s-access-matrix.html`,
`docs/o2s-order-flow.html`.

**Migrations 003, 004, 005 applied to PRODUCTION 2026-09-11** (by Tahir, phpMyAdmin
Import, in order), after read-only review confirmed all three are non-destructive
(no DROP/DELETE/TRUNCATE; only touch `pd_*` tables + read-only FKs to `auth_users`;
O2S untouched). Reviewed each first:
- `003_pd_history_and_notices` — creates `pd_field_history` (append-only + 2
  triggers) and `pd_notices`; adds `pd_observations.door_chosen`.
- `004_material_grade_load` — widens `pd_materials` (assay cols nullable,
  +`physical_form`/`grade_source`); soft-deactivates the 10 old placeholder seed
  rows (kept, `active=0`); `INSERT IGNORE` the ~58 real grades from Tahir's
  returned worksheet.
- `005_pd_claim_identity` — adds UNIQUE `(claim_number, version)` on `pd_claims`
  (fixes the duplicate claim-number race).

**Verified applied by fingerprint** (no schema_migrations ledger — checked
information_schema): has_003_history/notices/door_chosen = 1/1/1, has_004
column+data = 1/1, has_005 index = 2. `pd_materials` = **68 total / 58 active**
(10 placeholders deactivated + 58 new grades). Prod schema now matches the
`f11162f` "PD Live" code. Every prod write done by Tahir; Claude read-only only.

**Migration 006 (`006_pd_roles`) also applied to PRODUCTION 2026-09-11** — appended
`field_agronomy` + `associate_agronomy` to the `auth_users.pd_role` ENUM. This is
the one migration that touches the shared `auth_users` table — PD-scoped
(`pd_role` column only), O2S untouched, no rows changed. Pre-checked the ENUM held
exactly the expected 11 values before applying; confirmed both new values present
after. Applied as a schema-qualified `ALTER jodilkah_vanop_db.auth_users …` because
phpMyAdmin's SQL context was stuck on `information_schema` (the file's unqualified
`auth_users` / `DATABASE()` fails unless the app DB is the selected one).

**ROLE ASSIGNMENT DEFERRED — Tahir onboards via the front end.** The PD pilot
people are not in `auth_users` yet (no `nadeem` / `erum` / `maleeha` / `himmayat`
accounts; `abdul.majid` may be Majid but has `pd_role = NULL`). `006` added the
role *options* only — you can't assign a role to an account that doesn't exist.
As each person is onboarded in Manage Access, assign: Himmayat → `rta` (R&D
Manager), Majid → `production`, Maleeha → `agronomy` (Lead), Nadeem →
`field_agronomy`, Erum → `associate_agronomy`. No rush — the roles sit available
until then; nothing is broken.

**Local `van_platform` migrated 003 → 004 → 005 → 006 on 2026-09-11** — now level
with prod. Both databases are on the full 002→006 set. Nothing outstanding on the
schema.

---


## 25 September 2026 — PLATFORM — the access model: one writer for roles, the catalogue, the platform administrator

Tahir's rulings the same day, taken on the "VAN Systems Access Model" page
(claude.ai). Built on local, pushed by Tahir in commits 364cb02 and b92d5bc.
Full write-up: `docs/platform/ACCESS-MODEL.md`.

### The rule

The platform owns identity and who holds which role. Each module owns what
its roles are and what they may do. Rulings: the platform is the only writer
of roles, on 3 conditions (no glitch or access issue in O2S, nothing changes
for an O2S user, no update goes to O2S); the platform administrator is a
grant of its own, seeded from the COO; a person's HR title moves to the
platform later (step 6, not needed for PD); no shared function logins exist
(dummy accounts only); a role belongs to its module, so a PD-only role such
as agronomy is neither removed nor flagged on the platform. Claude only
identifies roles that look like the same role under 2 names.

### Built

- `server.js`: `setModuleRole()` / `clearModuleRole()` are the only code that
  writes `user_module_roles` and the mirror columns. `/api/platform/access`
  and the `/api/users` routes O2S's Users & Access already calls both use
  them; a rename carries the person's rows with them (and `renameUser` is now
  an UPDATE, so `auth_users.id`, which PD's owner_id points at, no longer
  changes); a delete removes the rows. `GET /api/platform/catalogue` returns
  every module's roles in its own words (O2S from its store with departments;
  PD from pd-lib; QMS and ComPha not live; Platform). The platform
  administrator is `user_module_roles (module 'platform', role 'admin')`,
  seeded at boot from the O2S COO rows; the `admin` gate and Manage access
  read it, and the COO role still works during the changeover.
- `launcher.html`: Manage access draws 1 column per module from the
  catalogue, grouped by each module's departments; QMS and ComPha show "not
  live"; a Platform column for the administrator.
- `pd/pd-lib.js`: `PD_ROLE_INFO` (department and lead per role). Keys and
  gates unchanged; lead flags checked against `LEAD_ROLES`.
- `docs/platform/RECONCILE-2026-09-25.sql`: read-only report of where the 2
  stores disagree, plus the 2 corrections ruled (ismaeel is Finance Desk
  Officer; the `ali` and `majid` rows had no account behind them). Applied
  on local by Tahir. Verified live on local: catalogue, grouped dropdowns,
  platform-admin rows for tahir and ahmer, and the O2S write path landing in
  both stores.
- `o2s.html`: not touched. 0 lines.

### Findings on the way

- O2S's store has both "Finance Desk Officer" (id `finance`) and "Finance"
  (id `finance-2`): a rename history. Tahir: both are real roles under
  Finance (Invoicing Officer, Procurement Accountant). Nothing to change.
- HostGator's phpMyAdmin SQL tab stays on `information_schema` and `USE`
  does not move it (seen 11 Sept and again today). Every production
  statement must write `jodilkah_vanop_db.<table>`.
  `pd/migrations/STATE-CHECK-PRODUCTION.sql` is the schema-qualified copy of
  the check; regenerate it from STATE-CHECK.sql, do not edit by hand.

### Production, checked today

STATE-CHECK on `jodilkah_vanop_db`: 003 to 006 APPLIED, 007 and 008 NOT
APPLIED. The pushed code reads both, so PD in production fails on any Run,
the dossier and the Report until 007 and 008 go in. Nobody uses PD there
yet. Schema-qualified versions of both were given to Tahir to paste when he
chooses. The access model needs no migration on production; the platform
rows seed at boot. After the deploy, run RECONCILE PART 1 there.

### Next

Tahir creates `mali` (Muhammad Ali) and `irfan` (Muhammad Irfan) in Manage
access (a password is typed, so his); then O2S KAM for both, PD Team member
for Muhammad Ali, Irfan's PD role still to be ruled. Then the PD roster. For
QMS and ComPha: publish a catalogue and read `/api/me`; nothing else.

## RESUME HERE — access management and roles, state at 25 Sep 2026, end of session

**Git:** commits 364cb02 (access model) and b92d5bc (STATE-CHECK-PRODUCTION)
are on origin/main. The 2 handoff files above are the only uncommitted change.
**Local:** server restarted, RECONCILE PART 2 applied, Manage access verified
live. **Production:** 003 to 006 applied, 007 and 008 not yet; the access
model needs no production migration.

**Tahir's 3 open confusions, to work through next, in this order. Nothing is
to be built until each is ruled; each is a ruling, not a bug.**

1. **"I cannot see Fahim's role in PD."** Fahim is Plant Manager in O2S and
   holds no PD role, so PD shows nothing for him. PD has no role called Plant
   Manager. PD's `production` role is labelled "Production Manager", is a
   lead, and the 11 Sept plan put Abdul Majid on it. Question for Tahir: does
   Fahim get PD at all; if yes, as `production` beside Majid (2 people may
   hold the same role), or does PD get a role of its own for the Plant
   Manager? PD_ROLE_INFO and the pd_role ENUM (migration) would both change
   for a new role.

2. **"I cannot see a System Administrator role; Ahmer is still COO."** There
   is no such role anywhere. In O2S, "System Administrator" is Ahmer's
   per-person TITLE (`USER_TITLE`), his role is COO (Tahir, 24 Sept: keeps
   COO rights, shown with that title). On the platform he now holds the
   `platform` / `admin` grant, shown as "Platform administrator". The
   platform catalogue has exactly 1 role today. Tahir wants to talk about
   adding platform-level roles: what they are, what each may do on the
   launcher and in Manage access, and whether "System Administrator" should
   be a platform role, an O2S role, or stay a title. Note that any O2S change
   is the O2S session's.

3. **PD's access level per role, before go-live and handover.** As coded
   today, from pd-lib.js and pd-routes.js:
   - No PD role: no PD at all.
   - Every PD role: read the library; write through the door; open a
     Question, Approach or Run; record readings and Claims; own what they
     opened and close their own; search; dossier; My desk; the Report.
   - Triage (file and move entries, undo a reclassification, close a
     Problem, replies): custodian, registrar, coo.
   - Lead (name someone else the owner, settle a Question, close another's
     Approach, Run or Claim, edit another's, write or retire a Constraint):
     qc_head, rta, production, agronomy, field_agronomy, associate_agronomy,
     custodian, coo.
   - Pin library reading to a Problem: qc_head, rta, production, agronomy,
     custodian, lab_tech, coo. Archive or restore a library item: custodian,
     coo.
   - Combination Bank moderation (10 Sept ruling): custodian, registrar, coo.
   - member, ceo, consultant, registrar, lab_tech otherwise: the "every PD
     role" line only.
   Tahir wants to go through this per role and rule before handover. Put it
   in front of him as a table, role by role, and take the rulings.

**Also pending:** create `mali` and `irfan` in Manage access (Tahir types
the password); O2S KAM for both; PD Team member for Muhammad Ali; Irfan's PD
role to be ruled. Then the PD roster. Then 007 and 008 on production, then
RECONCILE PART 1 there, both schema-qualified.

---

## 26 September 2026 — PLATFORM (opened as PD) — the access model explained, and 6 rulings

Opened as PD; Tahir asked first to understand the access model ("who gets
access from where"), before any PD work. **Nothing was edited in code.** This
entry only records what was found and ruled. The build is PLATFORM work and
waits for a `platform` declaration.

### What the code does today (read 26 Sept, server.js / launcher.html / o2s.html / pd-lib.js)

- 3 questions, 3 layers: who the person is (`auth_users`), which app and role
  (`user_module_roles`, written only by `setModuleRole()`), what the role may
  do (inside each app).
- Each app answers the third question differently. O2S: roles are data in its
  own store (`masters.roles`), permissions from the screen access matrix, the
  rights table (`roleRights`), and at least 167 `state.role==='…'` checks in
  code. PD: 13 roles fixed in `pd-lib.js` plus the `pd_role` ENUM, gates fixed
  in code. Platform: 1 role, `admin`, fixed in code. Titles (`USER_TITLE` in
  O2S) are per-person labels, not roles.
- People are managed in 2 places. Launcher Manage access: create (no role),
  grant or remove a role in any app, app admin. It cannot rename, reset a
  password or delete. O2S Users & Access: create (with an O2S role, KAM if
  none), rename, reset password, delete, O2S role only. Its list is every
  `auth_users` row, so PD-only people show there with a blank role.
- Deleting a person in O2S deletes their login and every app's rows. PD
  tables hold foreign keys to `auth_users(id)`, so deleting someone who owns
  PD records should fail with a database error (not tested).
- `auth_users.active` exists and PD checks it, but `/api/login` does not, and
  `getUser()` does not read it. Setting `active=0` today does NOT stop a
  person signing in.
- O2S takes the role from the login token, so a role changed in Manage access
  only reaches O2S after that person signs out and in again.
- Renaming a custom O2S role changes only O2S's store; holders keep the old
  name in `auth_users.role` and `user_module_roles`.

### Tahir's rulings, 26 Sept 2026

1. **People are managed on the launcher only.** Create, rename, reset
   password, deactivate, and every app's role. O2S Users & Access becomes a
   view of O2S people and their O2S role (O2S role can still be changed
   there); it stops creating, renaming and deleting people.
2. **Leavers are deactivated, never deleted.** They cannot sign in and drop
   out of pick lists; their name stays on every record in O2S and PD.
3. **A role renamed in O2S carries through** to everyone who holds it on the
   platform.
4. **Titles move to the platform, per person** — a label, not a role, grants
   nothing (this is the step 6 already ruled on 25 Sept).
5. **The new app already signs in with the platform login.** It joins by the
   2-point contract in `docs/platform/ACCESS-MODEL.md`: publish a role
   catalogue, read `/api/me`.
6. The standing rule is confirmed: the platform holds people and
   person → app → role; each app holds its own role list and what each role
   may do.

### Build plan (not started)

- **Step 1, PLATFORM:** login and `getUser()` honour `active`; launcher gains
  rename, reset password, deactivate/reactivate and title per person;
  deactivated people drop out of the catalogue's holders and of `/api/me`;
  a server route that renames an O2S role for its holders through
  `setModuleRole()`; update `docs/platform/ACCESS-MODEL.md`.
- **Step 2, O2S (its own session):** Users & Access loses create, rename and
  delete, and points to the launcher; `renameRole()` calls the Step 1 route;
  titles read from the platform instead of `USER_TITLE`; Guide and
  `guide.test.js` updated in the same change.
- Open, not yet ruled: whether O2S admins keep password reset (Tahir chose
  "launcher only", so no, unless he says otherwise); whether a role change
  should take effect without signing in again.

Files changed: this entry only. Pushed: no.

**Next:** Tahir declares `platform` to start Step 1. PD's own open items
(Fahim's PD role, PD access per role) are unchanged and follow after.

### Standing condition for this build — Tahir, 26 Sept 2026

"Don't build anything which leaves any of the O2S accounts stopped working."
Every step above must keep every existing O2S account signing in and doing
exactly what it does today. How Step 1 keeps to it:

- Before login checks `active`, a read-only query on local (and on
  production, before that deploy) must show every account with an O2S role
  at `active=1`. If any shows 0, stop and ask; do not ship. (The 11 Sept
  dump `van_platform.sql` shows all 15 accounts at 1, and the column is
  `NOT NULL DEFAULT 1`, but that dump is old.)
- Only an explicit Deactivate on the launcher ever sets `active=0`. It
  refuses the last platform admin, the last O2S COO, and yourself.
- Tokens already issued keep working; nobody is signed out by the release.
- Step 2 (O2S) removes buttons only. It changes no account, no role and no
  right.
- The O2S role rename carry-through moves holders to the new name in the
  same request, and is tested on local with a throwaway role first.
- After Step 1 on local: check every O2S account against the new login gate
  with a script, and Tahir signs in as himself, one O2S user and one PD user.

Also this session: a `git status` run from the Cowork shell left a stale
`.git/index.lock` (the shell may not delete files). It was moved to
`_to_delete/index.lock.stale-2026-09-26` so GitHub Desktop is not blocked.
Do not run git commands that write the index from that shell.

### Later the same session — Nigehbaan's 3 questions, ruled

Nigehbaan (the new app) asked 3 questions before designing. Checked in code:
`user_module_roles` has PRIMARY KEY (username, module), so 1 role per person
per app is enforced by the database; `auth_users` holds no phone or email;
`/api/platform/users` sits behind `accessAdmin` (platform admin or an app
admin only).

Tahir's rulings: 1 role per person per app stays, extra duties are the app's
own data; WhatsApp and email live on the platform per person beside the
title; "who holds role X" is answered to the app's server only, for its own
roles; Nigehbaan joins inside the VAN-OP server as a module. Written into
`docs/platform/ACCESS-MODEL.md`, section "Rulings of 26 September 2026".

Step 1 (PLATFORM) grows by 2 items: contact fields (WhatsApp, email) on the
person, edited on the launcher; and a server-side holders function
`(module, role) -> active holders with name, title, WhatsApp, email`. Both
are additive columns and a new function; neither touches how O2S signs in.

Files changed: `docs/platform/ACCESS-MODEL.md` (section appended), this
entry. Pushed: no.

### 27 September 2026 — Nigehbaan's 4 follow-up questions (answers and what is open)

Nigehbaan asked 4 more (their HANDOFF.md §6f). Checked in code and answered:

- **Table:** Nigehbaan uses `user_module_roles` only (role is VARCHAR(64)
  text). `auth_users.role` and `pd_role` are mirrors for O2S and PD only
  (`LEGACY_COL`). A new Nigehbaan role needs no database change. Joining
  does need platform code: `validModuleRole()` refuses any module but o2s,
  pd and platform; `REAL_MODULES` and `MODULE_LIST` must list it.
- **Publishing today:** `roleCatalogue()` asks each module live; nothing is
  copied. PD: fixed keys in code, names free to change. O2S: admin screen,
  name is the key. A held role that leaves a list stays held, shown
  "Not filed", not flagged.
- **Default access today:** none. A new person holds no role; the launcher
  shows a tile locked unless the person holds a role in that module.
- **Empty roles:** noted. The holders function returns an empty list for a
  vacant role, never an error, and excludes deactivated people.

Tahir, 27 Sept: **Speak up must be open to everyone, even without an
account — like a hotline**, possibly a form separate from the app.
Precedent in the repo: PD's drop box `/pd/drop` is public, no login,
honeypot plus 5 per hour per IP, and it stores the sender's IP.

**Open, Tahir to ask Nigehbaan, then rule:** how roles are published (code
or admin screen), what happens when a held role is removed, whether
Policies is also public or sign-in only, how Speak up protects anonymity,
and whether Committee Chair is a platform role or a Nigehbaan seat (Tahir:
"we have to discuss this"). Question list given to Tahir in chat.

Files changed: this entry. Pushed: no.

---

## 27 September 2026 — PLATFORM — People and access, phase 1 built and through gate 1

**Module:** PLATFORM (declared by Tahir). O2S and PD code not touched. The
VAN Compliance System folder was read only; nothing written there.

**Tahir's rulings today:** build the access panel and backend so they carry
future apps, even an ERP; no haste; test before deploy. A person is separate
from a login; an access log from day 1; company recorded for information,
grants company-wide for now; 3 test gates. Full design:
`docs/platform/PLATFORM-DESIGN.md`. What was built:
`docs/platform/ACCESS-MODEL.md`, section "People and access, phase 1".

**Files changed:** `server.js` (platform parts only: `auth()`, `/api/login`,
`/api/me`, `setModuleRole`/`clearModuleRole`, `/api/platform/*`, boot chain),
`launcher.html` (People and access page), `CLAUDE.md` (PLATFORM row of the
module map). **New:** `platform/migrations/P001_people_and_access_log.sql`,
its `.PRODUCTION.sql` copy, `P001-CHECK.sql`,
`tests/platform/people-access.test.js`, `docs/platform/PLATFORM-DESIGN.md`.
**Pushed:** no.

**Gate 1 (done, in the cloud workspace, on a throwaway MariaDB built from
`van_platform.sql` of 11 Sept plus PD 007 and 008):**
- Every one of the 15 accounts was recorded before the change (sign-in,
  `/api/me`, `/api/state`, PD library, and the platform and O2S admin reads,
  plus every row of `auth_users` and `user_module_roles`) and again after,
  with the new code both **without** P001 and **with** P001. All identical
  apart from the new fields added on purpose.
- P001 ran twice cleanly; the production copy ran with `information_schema`
  selected; both triggers refuse edits and deletes; deleting a login through
  O2S still works and leaves the person with no login.
- `people-access.test.js`: 19 of 19 passed (switch off and on, open session
  stops, restart keeps it, other accounts unaffected, own-login and last-COO
  guards, password reset, details checks, logging with before and after,
  O2S Users & Access still works and is logged, who holds what, grants
  unchanged at the end).
- `holdersOf` and `contactsFor` run against the copy: vacant role returns
  [], a switched-off holder drops out and returns when switched back on.
- The page driven in Chromium as `tahir` and as `saad`: list, search,
  Details, save, switch off and back on, history, who holds what, locked
  tile for a non-admin, no horizontal scroll at phone width, no console
  errors.
- Files in `E:\VAN-OP` are byte-identical (sha256) to the tested ones.

**Not tested:** a live XAMPP or HostGator database (gates 2 and 3); the
last-platform-administrator guard (unreachable in practice, because the
person switching someone off is themselves an administrator and cannot
switch themselves off).

**Gate 2, Tahir's (local XAMPP):**
1. In phpMyAdmin select `van_platform`, run `platform/migrations/P001-CHECK.sql`
   and keep the result. Every `active` must be 1.
2. Paste `P001_people_and_access_log.sql`. The last result must show
   logins = people_with_login, logins_without_person = 0, switched_off = 0.
3. Restart the local server (`npm start`). The boot log should say
   "Platform: 0 switched-off login(s)."
4. Run P001-CHECK again and compare: same roles, every `has_person` = 1.
5. Sign in as yourself, 1 O2S user and 1 PD user. Open People and access,
   add your title, look at Who holds what.

**Gate 3:** production only when Tahir chooses: P001-CHECK (schema-qualified)
first, then `P001_people_and_access_log.PRODUCTION.sql`, then push, then the
check again.

**Next after the gates:** the O2S piece (Users & Access becomes a view;
username rename moves to the platform; `renameRole()` carries holders
through), then Nigehbaan's open rulings (open-to-all flag for Policies,
Chairman and Board accounts, the harassment seal versus the COO's admin
rights, how Nigehbaan reads payroll now that HRMS is separate). PD's own
open items (Fahim's PD role, PD access per role) are unchanged.

### 27 September 2026 (later) — the repo folder renamed to `E:\VAN Systems`

Tahir renamed `E:\VAN-OP` to `E:\VAN Systems`. Checked afterwards: HEAD still
`e4e0100`; every change from the entry above is present, and `server.js` and
`launcher.html` are byte-identical (sha256) to the tested files. `CLAUDE.md`
§3 and §3.1 now name the new folder. GitHub Desktop must be pointed at the new
folder (Locate). The GitHub repository keeps its name, VAN-OP.

**Not from this session:** `VAN Ops Design System.zip` changed at 20:20 UTC
the same evening (233,008 → 229,609 bytes). The only difference is that
`redesign/VAN Ops - Control Tower (Redesign).html` is missing from the zip.
Tahir to decide whether that was meant; if not, discard that change in
GitHub Desktop before committing.

---

## RESUME HERE — PLATFORM — state at 27 Sep 2026, end of session

**Module:** PLATFORM. Next session opens with `platform`.

### What this session did (26–27 Sept 2026)

1. **Explained the access model** as the code has it: 3 layers (person, which
   app and role, what the role may do); O2S roles are data, PD roles are code,
   the platform has 1 role; titles are labels, not roles.
2. **Rulings taken** (all written in `docs/platform/ACCESS-MODEL.md` and
   `PLATFORM-DESIGN.md`): people are managed on the launcher only; leavers are
   switched off, never deleted; an O2S role rename carries through to holders;
   title, WhatsApp and email live on the platform per person; 1 role per
   person per app, extra duties are the app's own data; "who holds role X" is
   answered to an app's server only; Nigehbaan joins inside this server; a
   person is separate from a login; an access log from day 1; company is
   information only for now; 3 test gates before anything is live.
   Standing condition: nothing may leave any O2S account unable to work.
3. **Nigehbaan (VAN Compliance System)** read, never written. Its questions
   answered and its answers checked against the platform (see the Nigehbaan
   entries above).
4. **Built People and access, phase 1** (`server.js` platform parts,
   `launcher.html`, `platform/migrations/P001*`, `tests/platform/`).
5. **Gate 1 passed** on a throwaway copy of the 11 Sept backup: every
   account identical before and after, with and without P001; 19 of 19 tests.
6. **Security register:** S-06 added (the backup `van_platform.sql` with
   password hashes is committed to GitHub).
7. **Folder renamed** by Tahir to `E:\VAN Systems`; checked intact.

### Where things stand

- Git: HEAD `e4e0100`. All of the above uncommitted, not pushed.
- `VAN Ops Design System.zip` shows as changed but not by this session (1
  file missing inside it). Discard unless Tahir meant it.
- Local database: P001 not applied. Production: P001 not applied.
- **Code without P001 behaves exactly as today**, except for 1 thing: sign-in
  now refuses any login whose `auth_users.active` is 0. O2S ignored that
  column until now (only PD read it). So before this code goes live, the
  target database must have no O2S login at `active = 0`.

### Tahir's asks, in order

1. **Before pushing:** run this read-only query on production (HostGator
   phpMyAdmin, SQL tab) and expect **0 rows**:
   `SELECT username, name, role, active FROM jodilkah_vanop_db.auth_users WHERE active = 0;`
   If it returns anyone, stop and bring the names here; do not push.
2. **Push** (GitHub Desktop, repo at `E:\VAN Systems`): commit everything
   listed as changed except the zip (discard it unless intended).
3. **After the deploy:** the Render log should say
   "Platform: 0 switched-off login(s)." Sign in as yourself and 1 O2S user.
   People and access opens with the note that the migration is waiting.
4. **Real-data test (gate 1 again):** export production and local
   (phpMyAdmin → Export → Quick → SQL) into `E:\VAN DB Exports` (outside
   the repo) and connect that folder here.
5. **Gate 2 (local):** P001-CHECK, then P001, restart, P001-CHECK again,
   3 sign-ins. **Gate 3 (production):** the same, with the `.PRODUCTION.sql`
   copy, when Tahir chooses.

### Next, after the gates

The O2S piece (Users & Access becomes a view; username rename moves to the
platform; `renameRole()` carries holders), in its own O2S session. Then
Nigehbaan's open rulings: the open-to-every-active-person flag for Policies,
Chairman and Board accounts, the harassment seal versus the COO's admin
rights, how Nigehbaan gets payroll now that HRMS is separate. PD's own open
items (Fahim's PD role, PD access per role) are unchanged.

**28 Sept 2026 — pre-push check done.** Tahir ran the read-only query on
production (`SELECT … FROM jodilkah_vanop_db.auth_users WHERE active = 0`):
**0 rows.** No O2S login is switched off, so the new sign-in check affects
nobody on deploy. Cleared to push; P001 stays for later.

---

## 28 September 2026 — PLATFORM: where it stands (written for a new coder)

This entry supersedes the two "RESUME HERE" blocks above (25 Sept access
management, 27 Sept platform) as the place to start. Nothing above is
deleted; the detail and the reasons stay there.

### The platform in 1 paragraph

1 Node/Express server (`server.js`) serves the launcher (`/`), O2S (`/o2s`)
and PD (`/pd`) with 1 sign-in (token in `localStorage` as `van_token`). The
platform owns **people, logins, and who holds which role in each app**; each
app owns **its role list and what each role may do**. Rules and tables:
`docs/platform/ACCESS-MODEL.md`. The long-term design (built to grow into an
ERP): `docs/platform/PLATFORM-DESIGN.md`.

| Layer | Table | Written by |
|---|---|---|
| Person | `platform_people` (P001) | People and access |
| Login | `auth_users` (unchanged; `active = 0` means switched off) | People and access; O2S Users & Access until the O2S piece |
| Role per app | `user_module_roles` (1 row per person per app) + mirror columns `auth_users.role` (O2S) and `pd_role` (PD) | only `setModuleRole()` / `clearModuleRole()` |
| History | `platform_access_log` (P001, append-only by trigger) | only `logAccess()` |

### Rulings in force (26–27 Sept, Tahir)

People are managed on the launcher only. Leavers are switched off, never
deleted. A role renamed in O2S carries through to its holders. Title,
WhatsApp and email live on the platform per person (a title grants nothing).
1 role per person per app; extra duties are the app's own data. "Who holds
role X" is answered to an app's server only (`platformServices.holdersOf`,
`contactsFor`). A person is separate from a login. An access log from day 1.
Company is recorded for information only. 3 test gates before anything is
live. **Standing condition: nothing built may leave any O2S account unable to
work.**

### What is live, and what is not

- **Pushed 28 Sept** (`b807e01`, then `9bb3877`): People and access, phase 1.
  Render deploys on push. **Not yet confirmed here:** the Render log line
  "Platform: 0 switched-off login(s)." and a sign-in by Tahir after deploy.
- Before pushing, production was checked: 0 logins at `active = 0`, so the
  new sign-in check affects nobody.
- **P001 is applied to neither database.** Until it is, the server works
  exactly as before and People and access shows "the migration is waiting";
  details, contacts and history appear after P001. Role changes and "Who
  holds what" already work.
- Gate 1 passed on a throwaway copy of the **11 Sept** backup (every account
  identical before and after; 19 of 19 tests). **Gate 1 on the real data is
  still to run** (Tahir, 27 Sept: the real copy is production, with more
  accounts and platform-only roles such as the Agronomy roles).

### Next, in order

1. Tahir confirms the deploy (Render log line; sign in as himself and 1 O2S
   user; open People and access).
2. Tahir exports production and local (phpMyAdmin → Export → Quick → SQL)
   into `E:\VAN DB Exports`, outside the repo, and connects the folder. Claude
   re-runs gate 1 on both in a throwaway database, then deletes the copies.
3. Gate 2, local: `platform/migrations/P001-CHECK.sql`, then
   `P001_people_and_access_log.sql`, restart, P001-CHECK again, 3 sign-ins.
4. Gate 3, production, when Tahir chooses: the same with the
   `.PRODUCTION.sql` copy.
5. **The O2S piece**, in an O2S session: Users & Access becomes a view (no
   create, rename or delete of people); username rename moves to the
   platform; `renameRole()` in O2S calls a platform route so holders follow;
   the Guide updated in the same change.
6. **Nigehbaan joining** (compliance app, `E:\VAN Compliance System`, read
   only from this repo). Its answers are in its own
   `PLATFORM-ANSWERS-2026-09-27.md`. Still to rule: an "open to every active
   person" flag so everyone can read Policies; whether the Chairman and Board
   get accounts; the harassment committee's seal versus the COO being
   administrator of every app; how Nigehbaan gets payroll now that HRMS is a
   separate app with its own login. Then: Nigehbaan in `MODULE_LIST`,
   `validModuleRole()` and `REAL_MODULES`; `platformServices` handed to its
   routes.

### The 25 Sept open items, now

- Fahim's PD role: **open** (PD; see `OP-HANDOFF-PD.md`, 28 Sept).
- "System Administrator": **ruled 26 Sept** — a title per person on the
  platform, not a role. Stored in `platform_people.title` once P001 is in.
- PD access per role: **open** (PD).
- Accounts for Muhammad Ali (`mali`) and Muhammad Irfan (`irfan`): not
  confirmed as created. Create them on People and access.

### Things a new coder will trip on

- `/api/users` (O2S's Users & Access) still creates, renames and deletes
  logins; it writes roles through `setModuleRole()`, so the log records them
  as `via = o2s-users`. It closes in the O2S piece.
- Renaming a **username** is not on People and access on purpose: O2S's
  records point at usernames.
- Production SQL must name the database on every table
  (`jodilkah_vanop_db.<table>`): HostGator's SQL tab stays on
  `information_schema`.
- Never run `git status` or other index-writing git commands from the Cowork
  shell: it cannot delete the lock file it leaves. Use
  `git --no-optional-locks status`.
- `tests/platform/people-access.test.js` resets passwords; it refuses any
  database not marked as a throwaway copy.

Files changed in this entry's session: `CLAUDE.md` (§1 module map
corrected, "New to this repo" line, §3.0 current state), `README.md`
(rewritten for the platform), `OP-HANDOFF.md` (a "Start here" table),
`OP-HANDOFF-PD.md` (28 Sept entry), this entry. Pushed: no.

---

## 30 September 2026 — PLATFORM: local database refreshed; restructure plan drafted

### Local database is now a copy of production (28 Sept)

- Tahir exported production (`jodilkah_vanop_db`, 28 Sept 11:49) and
  imported it into local `van_platform` on XAMPP. The first attempt failed
  on `max_allowed_packet`: the O2S state row in `app_state` is about 1.9 MB.
  Fix: raise it (`SET GLOBAL max_allowed_packet=1073741824`, and
  `--max-allowed-packet=1G` on the client).
- Then applied locally: PD `007`, PD `008` and **platform `P001`**. Checked:
  7 delivery contexts, `pd_runs.recipe_text` present, 22 logins = 22 people
  with a login, 1 access-log row. **So P001 is now applied locally**; the
  28 Sept entry's "applied to neither database" is out of date for local.
  Production still has neither 007, 008 nor P001.
- `van_platform.sql` (the 11 Sept dump) was deleted from the repo by Tahir;
  the deletion is waiting to be committed. The production dump was kept out
  of the repo. Neither dump should ever be committed: both contain every
  user's password hash.

### Restructure plan (Core + apps), drafted 30 Sept

Tahir's brief: one foundation app that controls O2S, PD, QMS, CRMS,
Nigehbaan and any future app. HRMS and the website stay separate.
**Written up in `docs/platform/RESTRUCTURE-PLAN.md`.** Nothing is built yet.
The decisions taken:

- **One paid Render service** for Core and every app (no per-app deploys for
  now).
- The interruption on deploy is caused by the **persistent disk**
  (`pd-library`): with a disk attached, Render cannot swap old and new
  copies with no gap. Fix: move PD Library files off the disk (MySQL or
  Cloudflare R2, Tahir to choose), remove the disk, and add
  `healthCheckPath: /api/health`. Until then, deploy at a quiet hour.
- Every app is built to one **app contract**: `apps/<key>/` with `app.json`,
  `server.js` (`roles`, `migrate`, `register`), `ui/`, `migrations/`,
  `tests/`. It receives only the `sdk` from Core, and a failing app takes
  down only itself.
- Hosting options compared (Render private services, free tier, Railway,
  VPS + Coolify); the plan's §7 records them. Staying on Render.

### Next, in order

1. Tahir reads `docs/platform/RESTRUCTURE-PLAN.md` and answers its §9 open
   questions (app keys such as `compha`/Nigehbaan and `crms`, the O2S
   catch-all route, MySQL vs R2 for Library files, night use of O2S, the
   repo name, where the handoff files live).
2. **Phase 1: folder organisation** on disk and in the repo. Moves only, no
   behaviour change. Afterwards, rewrite CLAUDE.md §1 and §3.0.
3. Phase 0 (can run in parallel): Z1 (PD Library off the disk, a PD
   session) and Z2 (the health check in `render.yaml`, PLATFORM).

Note: the repo folder is now
`G:\VAN\VAN Systems\VAN Platform\VAN-OP`. CLAUDE.md §3.0 still says
`E:\VAN Systems`. GitHub Desktop needs "Locate…" pointed at the new path.

Files changed in this entry's session: `docs/platform/RESTRUCTURE-PLAN.md`
(new), this entry. Pushed: no.

---

## 1 October 2026 — PLATFORM: folder restructure done (phase 1) — RESUME HERE

**Tahir's ruling, 1 Oct:** VAN-OP **is** the platform. It is not an app beside
O2S and PD; it is the base every app runs on. So everything at the repo root
belongs to the platform, and every app lives under `apps/`.

### The layout now (on disk, not yet committed)

```
VAN-OP/   (repo folder now E:\VAN\VAN Systems\VAN Platform\VAN-OP)
├── server.js  launcher.html  package.json  render.yaml  assets/  .claude/
├── docs/        platform docs + SECURITY-REGISTER.md + OP-HANDOFF-ARCHIVE-2026-09-23.md
├── migrations/  P001 (+ CHECK, PRODUCTION), RECONCILE-2026-09-25.sql
├── tests/       people-access.test.js
├── OP-HANDOFF.md (index)  OP-HANDOFF-PLATFORM.md (this file, was OP-HANDOFF-SHARED.md)
└── apps/
    ├── o2s/  o2s.html · tests/ · docs/ (all O2S docs, parked work, NEWPO review) · OP-HANDOFF-O2S.md
    └── pd/   pd.html · drop.html · pd-lib.js · pd-routes.js · migrations/ · tests/ · docs/{model,audit} · OP-HANDOFF-PD.md
```

### Removed from the repo (all still in Git history)

`Claude outputs/` and `VAN Ops Design System.zip` → moved by Tahir to
`VAN Platform\Deliverables\Claude outputs\` (split O2S/PD/Platform), outside the
repo. `Logo/` (2 brand PDFs) deleted by Tahir. `van_platform.sql` deleted.
`data/` (old file-store auth.json) sent to the Recycle Bin: unused, MySQL only.
The two August proposals (`PROPOSAL-o2s-split.md`, `PROPOSAL-server-split.md`)
deleted: done or superseded. `reviews/` emptied (NEWPO review → `apps/o2s/docs/`).
Two O2S spreadsheets in Deliverables are **live work**: Abdul Majid's
"Batch leftovers to account 26 Sep 2026.xlsx" and the "O2S clean-up list".

### Code changed (paths only, no behaviour)

- `server.js`: `require('./apps/pd/pd-lib')`, `require('./apps/pd/pd-routes')`,
  `sendFile` for `apps/pd/drop.html`, `apps/pd/pd.html`, `apps/o2s/o2s.html`; comments.
- `apps/pd/pd-routes.js`: local `LIBRARY_DIR` fallback one `..` deeper (still
  `<repo>/van_library_files`; Render uses `PD_LIBRARY_DIR`).
- `apps/o2s/tests/` harness, instructions, recon, whatsnew: `data/state.json`
  path one `..` deeper (BOMs preserved). `manual.test.js` reads `../docs/`.
- `tests/people-access.test.js`: `ROOT` is now one level up.
- ~190 path mentions in docs and comments re-pointed; CLAUDE.md §0 intro, §1
  module map, §3.0 and §4.1 rewritten for "the repo is the platform".
  `o2s.html`, `pd.html`, migrations, frozen test baselines, parked
  WORK-IN-PROGRESS and old handoff entries were **not** edited.

### Verified

Server booted in file mode on a spare port: `/` launcher, `/pd`, `/pd/drop`,
`/drop`, `/o2s` all 200 with the right page. O2S suite: 37 pass; the other 27
stop only because `data/state.json` does not exist on this machine (and did
not before); their error shows the path resolves to `VAN-OP\data\state.json`.
Syntax checks pass; 34 of 34 relative doc links resolve. **Not run:** PD tests
(need MySQL; XAMPP MySQL was off).

### Next, in order

1. **Before pushing:** tell the collaborator O2S is now `apps/o2s/o2s.html`;
   they push first, then Tahir commits ("Restructure: repo root is the
   platform; apps under apps/") and pushes at a quiet hour (it deploys).
2. Start XAMPP MySQL; run PD tests and a real boot against `van_platform`.
3. Rewrite `docs/RESTRUCTURE-PLAN.md` §8 to the layout as built, and drop
   "Core" (the name is **platform**); refresh `docs/ARCHITECTURE.md` §2 tree.
4. CLAUDE.md §3.0 "Folder" line still says `E:\VAN Systems`.
5. Move `VAN-Systems-Platform-Design.md` into `docs/` (recommended);
   `MODELING-GROUND-RULES.md` stays at the root.
6. `.gitignore`: Tahir removed `data/`; recommended to add it back.
7. Pending decisions: Dropbox or OneDrive as the one shared drive; old O2S
   catch-all route; Library files to MySQL or R2 (zero-downtime deploys);
   `npm run o2s:state` to export O2S state from MySQL for the tests.
8. Then phase 0 (Z1/Z2 + Render build filter for docs/tests/logs) and phase 2
   (the loader; `compha` → `nigehbaan`; apps register via `app.json`).

Files changed this session: everything listed above, plus this entry.
Pushed: **no**.

---

## 2 October 2026 — PLATFORM: restructure checked on real data; docs brought up to date — RESUME HERE

Follows the 1 October entry above. Items 2 to 6 of its "Next" list are done.

**Checked against local MySQL.** The server started against `van_platform`:
`/`, `/pd`, `/pd/drop`, `/drop`, `/o2s`, `/api/health` all 200 with the right
page; 49 role rows; 0 switched-off logins.

**PD API suites**, each on its own throwaway copy `van_pd_test` (copied from
`van_platform` with mysqldump, the 6 test accounts the suites expect added to
the copy only, server on :4310, copy dropped afterwards; `van_platform` only
read): screens 64 of 64, spine 123 of 123, intake 132 of 134. **The 2 intake
failures are a PD item, not caused by the move:** the test expects Problem
numbers `P-01`, PD gives `P-001`; the numbering code was not touched. Decide in
a PD session whether the test or the format is right. The 2 browser suites
were not run (Playwright is not installed here).

**Encoding.** On 1 Oct a byte-order mark was wrongly added to 4 O2S tests
(harness, instructions, recon, whatsnew); removed. A repo-wide check now finds
no file whose BOM differs from the last commit.

**Done today:**
- `VAN-Systems-Platform-Design.md` moved into `docs/`; CLAUDE.md §2 points there.
- CLAUDE.md §3.0 "Folder" line: `E:\VAN\VAN Systems\VAN Platform\VAN-OP`;
  §3.1 now says "the repo folder (§3.0)" instead of an old path.
- `.gitignore`: `data/` added back, with the reason.
- `docs/RESTRUCTURE-PLAN.md` rewritten: "Core" replaced by **the platform**;
  §8 is the layout as built, with the checks; §6 statuses; §9 open items.
- `docs/ARCHITECTURE.md` §2 tree and §3 routing row updated to `apps/`; the
  5 Aug history note corrected (it moved O2S to `o2s/o2s.html` then).

**Still stale, not changed (not asked):** CLAUDE.md §3.0 says pushed to
`9bb3877` on 28 Sept; `origin/main` is at `adec803`. `docs/ARCHITECTURE.md` §1
still describes PD as "gates G3 to G6", the pre-rebuild model.

**Next:**
1. Tell the collaborator O2S is now `apps/o2s/o2s.html`; they push first.
2. Tahir commits everything in one commit and pushes at a quiet hour (it deploys).
3. Open decisions (`docs/RESTRUCTURE-PLAN.md` §9): O2S catch-all route,
   Library files to MySQL or R2, night use of O2S, one shared drive, O2S
   test-state export.
4. Then phase 0 and phase 2.

Files changed today: `CLAUDE.md`, `.gitignore`, `docs/RESTRUCTURE-PLAN.md`,
`docs/ARCHITECTURE.md`, `docs/VAN-Systems-Platform-Design.md` (moved), the 4
O2S test files (BOM removed), this entry. Pushed: **no**.

---

## 3 October 2026 — PLATFORM: restructure pushed and live (03e5b02) — RESUME HERE

**Pushed:** commit `03e5b02` "Restructure: the repo is the platform; apps under
apps/", 3 Oct 2026 11:50, one commit for the whole restructure of 1 and 2 Oct.
GitHub had no other new commits. Render deployed it. **Live check from here:**
`/api/health`, `/`, `/o2s`, `/pd`, `/pd/drop` on van-control-tower.onrender.com
all 200 with the right page.

**Before the push, 2 Oct and 3 Oct:**
- Every pending change was classified: 138 files moved with bytes unchanged,
  about 40 moved with path-only edits, 7 edited in place, 2 new
  (`docs/RESTRUCTURE-PLAN.md`, `OP-HANDOFF-PLATFORM.md`), deletions as planned.
  No `.env`, no dump, no `data/`.
- **P001 rehearsed on production data**, locally, on throwaway databases built
  from the 28 Sept production export (both dropped; `van_platform` and the real
  production database untouched). The exact `.PRODUCTION.sql` file, run from
  `information_schema` as phpMyAdmin does: no error; 22 logins = 22 people;
  0 logins without a person; 1 log row; roles (49 rows) and switch-offs (0)
  unchanged; a 2nd run changes nothing; editing or deleting a log row is
  refused; the server starts on the migrated copy. Platform test suite: 16 of
  19; the 3 failures are the test's own 11 Sept assumptions (it resets login
  `lab`, which production no longer has, and expects `fahim` to hold no PD
  role; on production he holds `coo`). Fixing the test to make its own test
  account is a small change, not done (not asked).
- P001 file headers corrected: local applied 28 Sept; production not applied
  (Tahir checked 2 Oct: 0 rows).

**Migration state, as known on 3 Oct:**

| Migration | Local | Production |
|---|---|---|
| PD 001 to 006 | applied | applied |
| PD 007, 008 | applied | not applied on 28 Sept (not re-checked since) |
| Platform P001 | applied | not applied (checked 2 Oct) |
| RECONCILE-2026-09-25 | n/a | **do not run**: out of date |

**The 25 Sept reconcile no longer fits production** (seen in the 28 Sept
copy): its 2 fixes are moot, and there are new mismatches it does not cover:
8 platform role rows for usernames with no login (`abdul.majid`, `aqcm` x2,
`imran`, `lab`, `qa`, `qcm` x2) and `majid` (login says Production Manager,
platform says Production). A new reconcile is needed when Tahir decides;
nothing changed.

**After this entry:** `CLAUDE.md` §3.0 now names `03e5b02`. That edit and this
entry are uncommitted docs changes (a push of them redeploys, as there is no
Render build filter yet).

**Next, when Tahir chooses:**
1. Root `.md` compression (proposal made 2 Oct, on hold): remove the repeats
   across `CLAUDE.md`, `README.md`, `OP-HANDOFF.md`, `MODELING-GROUND-RULES.md`.
2. Whether and when to run P001 on production.
3. A new role reconcile written against today's production.
4. Open items in `docs/RESTRUCTURE-PLAN.md` §9; then phase 0 and phase 2.

Pushed: this entry and the CLAUDE.md line, **no**.

---

## 3 October 2026 (later) — PLATFORM: PDF library and the mount line for the O2S public batch check

Piece 1 of 2 (piece 2, the routes, is O2S: see `apps/o2s/OP-HANDOFF-O2S.md`, 3 Oct entry).
- `package.json` / `package-lock.json`: `pdfkit` ^0.15.2 added (server-made QC report PDF).
  `npm install` reports the same 4 moderate advisories as before this change.
- `server.js`: 1 `require` line mounting `apps/o2s/public-routes.js`, after PD's routes and before
  the `/api` catch-all. Sign-in, `/api/me` and every other route untouched.
- The routes answer with no sign-in, by design (spec of 10 Sept: the number on the bag is the key).
  Only van.com.pk may call them from a browser; rate limit 60 per visitor per 10 minutes.

**Website contact forms (task 1, VAN-Website repo):** no change made. Which form emails which inbox
is set in `VAN-Website/api/enquiry.php` line 29: dealer and partner to partner@, lab-test and
farmer-plan to kisan@, report-bag to info@. Mail works only after the 4 setup steps in that file
(cPanel Email Routing to Remote for Zoho, website@ on Zoho, ping.php, a test per form).

Pushed: **no**.

---

## 6 October 2026 — PLATFORM: VAN-OP brought up to date and prepared for push — RESUME HERE

**Correction to the entry above:** the inboxes were later changed by Tahir (VAN-Website `31e7ed5`,
pushed): dealer, partner and lab-test to partner@; farmer-plan and report-bag to info@.

**Packages added for the lab report (piece 1, PLATFORM):** `pdfkit` ^0.15.2, and the fonts
`@fontsource/tinos` and `@fontsource/arimo` ^5.3.0 (SIL OFL 1.1; the report's letters are drawn from
their outlines). `npm install` still reports the same 4 moderate advisories as before.
**New setting:** `PUBLIC_EXTRA_ORIGINS` (comma list, empty on Render) lets a local test copy of the
website call `/api/public/*`. Production unchanged.

**Brought in 6 commits from GitHub before pushing** (taabbas1947-eng, 5 and 6 Oct: "test", "o2s fixed",
"fixed", "inspection fix", 2 log updates): `apps/o2s/o2s.html`, O2S tests, 3 new O2S tests, and 2 files
under the OLD path `o2s/tests/_to_delete/` (a 2,400-line debug test and verify_seed.js). Done by: backup
of the 9 pending files to the scratchpad, stash, fast-forward pull, stash pop. Only
`apps/o2s/OP-HANDOFF-O2S.md` clashed: resolved as their file byte for byte + our 8 entries after it.
All other files back identical to the backup.

**Checked on the combined code:** syntax ok; lab report tests 62/62; O2S suite 41 pass (27 need
`data/state.json`, absent here, as before); server boots on local MySQL, 7 pages 200; public routes:
EX-HG26027 200 with CORS for van.com.pk, encrypted PDF, unknown 404.

**For the collaborator:** `o2s/tests/_to_delete/` recreates the old root `o2s/` folder; apps live under
`apps/` since 1 Oct. Left as they pushed it; their call to delete it.

Pushed: **no** (ready).

## 7 Oct 2026 — Nigehbaan tile on the launcher, opens the demo (MODULE: PLATFORM) — NOT PUSHED

Tahir: name a tile "Nigehbaan نگہبان", "VAN's compliance & risk guardian". He ruled the CRMS
"Compliance & Risk" tile (earlier ComPha) is Nigehbaan, so it is replaced, and the tile opens the demo.

- `launcher.html`: the CRMS tile is now "Nigehbaan نگہبان" with a "Demo" label; opens `/nigehbaan`
  in a new tab; open to everyone (no `data-module`, like HRMS), because the demo has no sign-in and keeps
  its data in the browser. Bottom note and meta description say Nigehbaan instead of CRMS.
- `server.js`: route `/nigehbaan` and `/nigehbaan/*`, before the O2S catch-all, serves
  `apps/nigehbaan/nigehbaan-demo.html`. That file is kept out of git while the repository is public
  (S-07), so on Render it is missing and the address answers 503 with a short "not available on this
  server yet" page instead of falling into O2S.
- Checked on a second local server (port 3001): `/nigehbaan` 200 with the demo; with the file moved away
  503 and the message; `/o2s` and `/pd` unchanged; launcher shows the tile and no "CRMS" anywhere.
- Not done: `MODULE_LIST` still says `compha`/ComPha (P1 in `apps/nigehbaan/docs/NIGEHBAAN-PLAN.md`); no
  role, catalogue or sign-in change. The launcher's Manage-access comment still names ComPha.

Pushed: **no** (ready).

## 12 Oct 2026 — Launcher: C2L, C2M, dates, People & access in the header (MODULE: PLATFORM) — NOT PUSHED

Tahir: disable the PD tile and rename it "C2L · Concept to Launch", coming 15 Oct; Nigehbaan coming 1 Nov;
a new tile "C2M · Cost to Margin"; remove the Access tile and make it a header button.

- `launcher.html` only. Tile order: O2S, C2L, C2M, HRMS, Nigehbaan, QMS.
  - C2L (was PD): not clickable, label "Coming Oct 15". The PD app still answers at `/pd` for anyone who has
    the address; only the tile is closed. `MODULE_LIST`, roles and Manage access still say PD.
  - C2M: new "Coming soon" tile. No app key, route or roles yet.
  - Nigehbaan: not clickable, label "Coming Nov 1". `/nigehbaan` still serves the demo where the file exists.
  - Access tile removed. "People & access" is a header button beside Sign out, drawn only for the COO /
    platform administrator and subsystem admins (same rule as the old tile); the server still checks every
    call (`accessAdmin`).
  - Phone width: the header wraps instead of pushing the page sideways (it overflowed before this change too;
    the extra button made it 558px on a 375px screen). New `@media (max-width:640px)` block.
  - Bottom note and meta description name the new tiles and dates.
- Checked on a test copy with a pretend identity (no server, no password): admin sees the button and it opens
  People & access; a KAM does not see it; tiles and labels as above; 375px wide: no sideways scroll.

Pushed: **no** (ready).

### 12 Oct 2026 (2) — Launcher note and C2M date (MODULE: PLATFORM) — NOT PUSHED

The 12 Oct launcher entry above was pushed by Tahir as `e730699` "launcher Redesign.".

Tahir: COO stays an O2S role with its own powers; the platform has its own Platform Administrator role.
Only the note under the tiles changes: "…the rest stay locked until your System Administrator grants you
access." (his wording). The 2 other launcher messages that name the COO (no systems yet; a locked tile)
are unchanged. C2M label: "Coming Oct 16". `launcher.html` only.

Pushed: **no** (ready).
- Later the same day, Tahir: "change both". The locked-tile message now reads "O2S — ask your System
  Administrator for access."; the unused no-systems box (hidden by CSS and by `renderApp`, so never seen)
  reads "Ask your System Administrator to grant you access." (was "…your COO… O2S or PD access").


### 13 Oct 2026 — Launcher landing view redesign, "People first" (MODULE: PLATFORM) — NOT PUSHED

Tahir chose the design (Option E) after comparing options A to E. **Files changed: `launcher.html` only.**
Only the logged-in landing view (`#appView`) changed: new look, scoped CSS under `#appView`; the login view,
People and access view and **all JavaScript are byte-identical** (checked by diff). Ids and the hooks the JS
uses (`.tile[data-module]`, `.code`, `.locked`, `.lockcta`, `#hello`, `#userchip`, `#nomods`) are unchanged.

What changed on the page, all Tahir's rulings of 13 Oct:
- Label beside the logo and the page `<title>`: "VAN SYSTEMS" / "VAN Systems" (was Operations Platform).
- One simple sentence under the welcome: "This is where our work is recorded today, so the people who come after us have our memory to build on." (Draft B, his pick; "recorded" and "to build on" are Claude's joining words, he has not rewritten them).
- Footer, centred at the bottom of the page: "© 2026 Vital Agri Nutrients (Pvt) Ltd. This system is developed in-house and operated by VAN. All rights reserved." (company name taken from the logo; wording not checked by a lawyer).
- Removed the bottom note (it also said C2M was "in build", which was wrong: C2M is coming 16 Oct).
- Nigehbaan tile: Urdu word removed, English letters only; no short code (Tahir chose to keep the name).
- Live systems are raised white cards with a green Live dot; coming systems are dashed outlines with the date as the main mark. The whole landing view fits one screen on desktop (checked at 1440x780, 1366x650, 1920x1000).

Tested: local copy with `/api/me` mocked for a platform administrator (People and access button shows and opens) and for a user with no modules (O2S locks, toast shows, HRMS stays open): no page errors. Independent reviewer: no breakage; its look points (locked tile showing "Live", header not sticky, light grey text) were fixed.
Not changed on purpose (design of the landing view only): the sign-in card still says "One sign-in for the whole VAN Operations Platform." and the People and access header still uses the old label.
**Ready to push (not pushed).** After the push, check `/` live: the landing view, the locked tile for a limited user, People and access.

**Correction, same day (Tahir: "uniform across system, app and platform"):** the 2 items listed above as "not changed" were changed after all. `launcher.html` only: the sign-in card now reads "One sign-in for all of VAN Systems." (Claude's wording, not yet confirmed by Tahir) and the People and access header label is now "VAN SYSTEMS", like the landing view. A search of the repo's html, js, json and yaml files found no other "Operations Platform" text; the O2S and PD apps were not touched.

**13 Oct 2026, later — PUSHED by Tahir and checked live (MODULE: PLATFORM).** The landing redesign and the 2 wording fixes above are live at `van-control-tower.onrender.com`. Checked in Tahir's signed-in Chrome: tab title "VAN Systems"; landing view with the new sentence, 6 tiles and the centred footer, fits one screen; label "VAN SYSTEMS" on the landing and People and access headers; People and access opens and loads people; the sign-in card line "One sign-in for all of VAN Systems." is in the live page; `/o2s` and `/api/health` answer 200. **Not checked live:** the locked-tile state for a limited user (needs a non-COO sign-in; tested locally only) and the sign-in screen itself (Tahir was already signed in).


### 16 Oct 2026 — O2S alerts, push 1 of 2: the platform part (MODULE: PLATFORM, Tahir allowed server changes for notifications only) — NOT PUSHED

The Plant Manager asked for alerts on laptop and phone, even with O2S closed. Tahir ruled the design (picture "O2S Notifications", version 3, after an independent design review) and that it is built in 2 pushes: platform first, then O2S.
**Files changed (platform only):**
- `package.json` + `package-lock.json`: `web-push` ^3.6.7 (installed with npm; adds 14 packages to the lock).
- `render.yaml`: names `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (sync: false; values set by hand in Render, never in the repo).
- `server.js`: 1 guarded block after the public routes mounts `apps/o2s/notify-routes.js` only when that file exists, handing it `{ store, pdq, auth, admin, services: platformServices, express, path, fs }`. Before the `/api` 404 and the O2S catch-all. Until push 2 the file is not there, so nothing changes. A broken alerts file is logged ("O2S alerts not mounted") and skipped, so it can never stop the launcher, PD or O2S from starting.
- `docs/ARCHITECTURE.md` (routes table, the 3 settings), `docs/ACCESS-MODEL.md` (O2S alerts use holdersOf), `CLAUDE.md` module map (O2S row: notify-routes.js, sw.js, manifest.json, icons, migrations).
- New `tests/notify-mount.test.js` (16 checks: package, lock, render.yaml without values, mount position, guard and try/catch, server boots in local-file mode on a free port and answers /api/health, O2S alert routes absent until push 2). Ran in the cloud workspace with this exact server.js: 16 passed; with a deliberately broken notify-routes.js the server still started. Independent review: no blockers; its 3 small points fixed (handoff, try/catch, free port). On this computer's Linux shell the server boot step does not answer (the shell cannot run a listening server); the 13 file checks pass.
**For Tahir, after push 1 (any time before push 2 goes live):** on your computer, in the VAN Systems folder: `npx web-push generate-vapid-keys`. In Render, Environment: VAPID_PUBLIC_KEY = the public key, VAPID_PRIVATE_KEY = the private key, VAPID_SUBJECT = mailto: and an email you choose. Save. Never paste the private key into chat.
**Live check after push 1:** `/`, `/o2s`, `/pd` load; `/api/health` ok; `/api/o2s/push/key` answers 404 JSON (routes not there yet). Nothing else changes.


## 16 Oct 2026 — Launcher: the line under "Welcome back" changed (MODULE: PLATFORM) — NOT PUSHED
- **File changed:** `launcher.html`, 1 line (the `<p class="why">` under "Welcome back"). Nothing else touched.
- **Old line (7 Oct, Draft B):** "This is where our work is recorded today, so the people who come after us have our memory to build on."
- **New line (Tahir's pick, 16 Oct):** "Someone who has not joined us yet will one day learn from what you do here: who we hired, what we risked, why we decided. Leave them something worth finding." The words are the psychology expert's draft; Tahir chose it from 2 independent expert drafts (psychology and change management).
- **Not confirmed:** the change management expert's draft asked people to record what did not work. Tahir has not ruled on that, so the line does not ask for it.
- **Guide and documentation:** this is page copy only, no flow, rule, role or data changed, so no Guide or System documentation entry was needed.
- **Pushed or not:** not pushed. `apps/o2s/OP-HANDOFF-O2S.md` was already modified before this session and was not touched.
- **Next:** Tahir commits and pushes with GitHub Desktop, then checks `/` on the live site.

- **Same day, layout fix (Tahir: "2 lines, not 3"):** `launcher.html` only. The line is now 2 deliberate halves, split at the colon: line 1 "Someone who has not joined us yet will one day learn from what you do here:" and line 2 "who we hired, what we risked, why we decided. Leave them something worth finding." CSS: removed the `36em` width cap on `.why`, minimum font size .9rem (was 1rem), and the 2 halves stack only from 900px wide (`@media (min-width:900px)`). Checked in Chrome with the real Inter font: 2 lines at 1920, 1440, 1366, 1280, 1100, 1024, 940 and 900 wide, no overlap with the emblem. Below 900 the text flows as one paragraph (3 lines at 768, 5 on a phone). Still not pushed.

## 16 Oct 2026 (evening) — O2S alert tables and P001 applied on both databases (MODULE: PLATFORM) — NOT PUSHED

From the collaborator's note: the alerts code was live (build 2026-10-16c/d) and the VAPID keys set on Render;
only the 3 tables were missing.
- **O001 (O2S alerts), local:** run on `van_platform` (XAMPP, port 3306, matching `.env`; the note's "port
  3307, no van_platform" did not apply on this computer, MySQL was only not running). Run twice: 3 empty
  tables `o2s_push_devices`, `o2s_push_open`, `o2s_push_held`; 38 → 41 tables; `app_state` unchanged (rev
  10134). No production export made.
- **O001, production:** applied by Tahir in phpMyAdmin on `jodilkah_vanop_db`; 3 tables created. Note for
  next time: O001 has no database prefix, and HostGator's SQL tab can stay on `information_schema`; a
  prefixed copy was given in chat in case of error.
- **P001 (People and access), production:** applied by Tahir in phpMyAdmin, the `.PRODUCTION.sql` file;
  `platform_people` and `platform_access_log` created. Checked beforehand: the production copy equals the
  local file except the database prefix; HostGator allows triggers (PD 003 has 2 on live). Local already had
  it (28 Sept: 22 people, both triggers).
- Files changed: the "Applied" lines in both P001 files and the PLATFORM line of `CLAUDE.md` §3.0 (it said
  P001 was on neither database); this entry. No code change.
- Next: People & access on live should no longer show "migration waiting"; titles, WhatsApp and email can
  be filled per person (alerts and Nigehbaan reminders read them).

Pushed: **no** (ready).

## 17 Oct 2026 — C2M (Cost to Margin): rulings and integration plan (MODULE: PLATFORM) — NOT PUSHED

The collaborator shared C2M v0.5 (built 15–16 Oct, local only) as the folder `VAN Platform\Cost and Pricing\`.
Read in full, nothing copied into the repo yet. C2M: cost per client pack (materials + packing + labour + FOH +
freight, dated and approved), margin against O2S POs and trucks, approvals for recipes, prices and VAN price
lists, price-list PDFs without cost. 39 `c2m_` tables; roles cfo, coo, production, qc, plant, viewer; reads O2S
read-only; no new npm package.

**Tahir's rulings, 17 Oct 2026:**
1. C2M owns cost, recipes and price; cost stays out of PD and O2S. Written into `CLAUDE.md` §2 (new paragraph
   under the 1 Sept cost ruling, which is kept).
2. C2M's direct read of O2S `app_state` is allowed as a read-only exception until the platform `sdk` gives a
   "read O2S" service. Written under rule 3 of `docs/RESTRUCTURE-PLAN.md` §3.5.
3. The launcher date ("Coming Oct 16") changes after step 4 below.

**Plan, in this order (Tahir agreed):**
1. Rulings (this entry). Done.
2. PLATFORM push: hand apps the mysql2 pool (C2M needs transactions; today only `pdq` leaves the `if
   (DATABASE_URL)` block), mount `apps/c2m/c2m-routes.js` before the `/api` 404 and the O2S catch-all, and
   register `c2m` in `MODULE_LIST`, `validModuleRole`, `REAL_MODULES` and `roleCatalogue` (C2M exports `ROLES`).
   Launcher tile stays closed. Guarded like the alerts mount: no C2M files → nothing changes.
3. C2M push: copy only `apps/c2m/` (never `loader/`, `import pack/`, `local database/`, `harness/`, `Build
   Inputs/`). Ask the collaborator for the missing `package.json`/`tests/` and the fix for `tests/run-all.js`
   (I-16); check the flag rule (`c2m-lib.js:161` fixed Rs against D-31 share of sales). Run
   `001_c2m_core.sql` on local `van_platform`; test locally as CFO and COO.
4. Live, empty: Tahir runs `001_c2m_core.PRODUCTION.sql` in phpMyAdmin; roles given in People and access.
5. Real data last, once: the collaborator's loader (`--production`, refuses a second run) against live at a
   quiet hour; Yawar checks against his cost sheets; then the tile opens with its new date.

**Open, from C2M's own notes:** VAN brand products have no cost (A-07); no freight (A-08); most clients without a
price rule (A-05/A-06); 3 real packing bills, the rest placeholders (A-03/A-12). The loader has real customer
prices hard-coded and C2M's `.gitignore` does not exclude `loader/`.

Pushed: **no** (ready).

### 17 Oct 2026 (2) — C2M step 2: the platform part, built and tested (MODULE: PLATFORM) — NOT PUSHED

- `server.js` (23 lines added, 3 changed; o2s and pd lines untouched):
  - `dbPool` keeps the mysql2 pool for apps that need transactions (null in local-file mode).
  - C2M's roles are read from `apps/c2m/c2m-routes.js` (`ROLES`) only when that file exists (`C2M_INSTALLED`);
    a broken file is logged ("C2M roles not loaded") and skipped.
  - When installed: `c2m` in `MODULE_LIST`, `REAL_MODULES`, `validModuleRole` (its own list only) and
    `roleCatalogue` (department "C2M"); the subsystem-admin error names `REAL_MODULES`.
  - Guarded mount after the O2S alerts block, before the `/api` 404 and the O2S catch-all:
    `require(C2M_FILE)(app, { pdq, pool: dbPool, auth, path, fs, crypto })`; a broken file is logged ("C2M not
    mounted") and skipped.
  - Until step 3 adds `apps/c2m/`, nothing changes for anyone.
- New `tests/c2m-mount.test.js`: 18/18 (static checks + boot in local-file mode without C2M: health ok,
  `/api/c2m/*` 404, launcher 200). `tests/notify-mount.test.js` still passes.
- Checked on a throwaway copy (outside the repo, since removed) with C2M v0.5's `apps/c2m/` added, against
  local `van_platform`: `/c2m` 200 "C2M · Cost to Margin"; `/api/c2m/me` 401 signed out, 403 with no c2m role;
  catalogue has a C2M column with its 6 roles; platform admin's adminModules o2s, pd, c2m; `/o2s`, `/pd`, `/`
  200. C2M tables not created (step 3).
- Docs: `CLAUDE.md` module map (C2M row), `docs/ARCHITECTURE.md` (routes table, API list).

**Local database, same day (not repo work):** XAMPP MySQL crashed on reading permissions (Windows: mysqld.exe
fault 0x80000003, 11:21 and 11:24). Cause: MySQL's own permission table `mysql.db` was corrupt (its rows were one
grant for a non-existent `vanplatform@localhost`, repeated until the index broke). Repaired with `REPAIR TABLE
mysql.db USE_FRM` (rows unreadable, table now empty; nothing needed it: `vanplatform@%` has ALL on `*.*`).
Separately, at 11:27 33 of 41 `van_platform` tables were gone from disk (cause not found; no MySQL log
of statements). Rebuilt local `van_platform` from Tahir's production export of 17 Oct (`Downloads`, kept out
of the repo) by command line with `--max-allowed-packet=1G` and foreign key checks off: 41 tables,
`app_state` rev 14341 (2.6 MB), 22 logins, 49 role rows, 22 people, 4 triggers, alert tables. XAMPP
`my.ini` `[mysqld] max_allowed_packet` raised 1M → 64M (the 2.6 MB row would fail after a restart).

Pushed: **no** (ready). Next: step 3 (C2M files into `apps/c2m/`).

- **Correction, same day:** the 33 missing local `van_platform` tables at 11:27 were dropped by Tahir in
  phpMyAdmin to make room for the import of the live export. Not a fault.
- **Independent review (code + data safety), same day: "push, but know this".** Fixed in the same change:
  - C2M gets its **own small pool** (`dbPool`, 3 connections, same settings): its O2S pull and approvals hold a
    connection for a whole transaction, which on the shared 5-connection pool could keep O2S saves waiting.
    O2S and PD stay on the main pool. C2M's queries and transactions both run on its own pool.
  - **Only a platform administrator gives C2M `cfo` or `coo`** (a C2M sub-admin could otherwise promote
    themselves to price approver; C2M docs 11 §11.6 say only Tahir hands out C2M roles).
  - Mount only when C2M's roles loaded (`C2M_INSTALLED`), so the mount and People and access always agree.
  - Test now 20/20. **Installed path run for real** (throwaway copy + C2M v0.5 files, local `van_platform`):
    admin grants saad C2M viewer and admin → saad's own `cfo` and `coo` refused 403 → `plant` allowed →
    unknown role 400 → `/api/c2m/me` 200 on C2M's pool → cleaned up (0 rows; the grant/revoke rows stay in the
    local append-only access log) → `/o2s`, `/pd`, `/`, `/c2m` 200.
  - Left, known: removing C2M later hides held c2m roles from People and access (still revocable by API); 2
    admins editing the same role at once (old behaviour); launcher fallback lists o2s/pd only; the C2M tile
    stays closed until step 5 although C2M's guide says the person "sees C2M" once granted. To the register:
    S-16 (PD `coo` sub-admin self-grant, existing), S-17 (C2M raw error page; `NODE_ENV`). (Numbered S-15/S-16 at first; renumbered the same day because the collaborator's S-15 landed first.)
- Possible later: 5 + 3 connections per running server; during a Render deploy 2 servers overlap (up to 16).
  Check HostGator's per-user connection limit if "too many connections" ever appears.

### 17 Oct 2026 (3) — Tahir: C2M live now; PD to be replaced by C2L (MODULE: PLATFORM) — NOT PUSHED

- **C2M:** live now with known limits; roles Tahir (coo) and Yawar (cfo) only; no customer PDFs until v0.6.
  Steps and findings: `apps/c2m/OP-HANDOFF-C2M.md` (17 Oct entries).
- **Launcher:** the C2M tile is live and role-based (`data-module="c2m"`), as in the C2M log entry (3).
- **Pulled, same day:** the collaborator's 3 commits (`2775bbb`, `2df7716`, `590e45d`, O2S) were fast-forwarded
  before this push. Their S-15 (complaint cost) came first, so this session's register entries became S-16 and
  S-17.
- **Task 2, ruled, waiting:** PD is to be replaced by the collaborator's **C2L**, which has not been received yet.
  When it arrives:
  - remove PD's code and page;
  - **delete the `pd_*` tables on live** (Tahir: "delete everything"), after a backup export, because it
    cannot be undone. PD has 36 foreign keys to `auth_users`; drop the PD tables only, never `auth_users`;
  - remove PD from `MODULE_LIST`, `REAL_MODULES`, `validModuleRole` and `roleCatalogue`, and its rows in
    `user_module_roles` (logged);
  - mount C2L the same way as C2M.

  PD's production migrations 007/008 are therefore never to be run.

Pushed: no.

## 17 Oct 2026 (evening) — PD removed; C2L replaces it (MODULE: PLATFORM) — NOT PUSHED

Tahir: "lets remove PD today". His earlier ruling on PD's data was "delete everything". C2L has not arrived
yet; its launcher tile stays "coming".

**Code (this change):**
- `apps/pd/` deleted (44 files; git history keeps them).
- `server.js`, 105 lines out:
  - removed: the pd-lib require, `runPdMigration` (start-up `admin` pd_role bootstrap), `pdAuth`,
    `pdSurface`, `pdAuditLogger` and `/api/pd` use, the pd-routes mount, and the `/pd` and `/drop` pages;
  - PD taken out of `LEGACY_COL`, `MODULE_LIST`, the role catalogue, `validModuleRole`, `REAL_MODULES` and the
    users list (`pdRoles`);
  - **the start-up copy of `auth_users.pd_role` into `user_module_roles` is removed; otherwise deleted PD
    grants would come back on every restart.**
  - `/drop`, `/pd` and `/pd/*` now redirect 302 to the launcher, never into the O2S catch-all. `/api/pd/*`
    answers 404.
- `launcher.html`: PD role list and PD fallback column removed; C2L tile note.
- `render.yaml`: `pd-library` disk and `PD_LIBRARY_DIR` removed. The disk held only PD Library uploads.
  Without it, Render can deploy with no gap (restructure plan Z1). **Render dashboard: delete the disk by
  hand** if the service is not synced from `render.yaml`.
- Tests:
  - new `tests/pd-removed.test.js` (17/17);
  - `tests/c2m-mount.test.js` updated (20/20);
  - `tests/people-access.test.js` now uses C2M as the second app and checks a PD grant is refused (throwaway
    database only; not run here).
- Docs: `CLAUDE.md` (module map, §0 shorthand, §3.0, §4.1), `OP-HANDOFF.md` index, `docs/ARCHITECTURE.md`.

**Database: `migrations/P002_remove_pd.sql` (+ `.PRODUCTION.sql`, every table prefixed):**
1. 1 access-log row per PD grant (`role.revoke`, via `migration`).
2. Delete PD rows from `user_module_roles`.
3. Drop `auth_users.pd_role`.
4. Drop the 33 `pd_*` tables, with foreign key checks off; the 2 triggers go with `pd_field_history`.

No non-PD table references a PD table; checked locally.

**Local (`van_platform`) run:**
- before: 19 PD grants, 33 PD tables; after: 0 / 0 / column gone.
- 19 history rows written.
- O2S rev 14341, C2M 133 products and 22 logins untouched.
- A second run stops at the column step with the documented harmless error.

**Checked on a second local server** (port 3001, this code, local database):
- `/`, `/o2s` and `/c2m` 200; `/pd` 302 to `/`; `/api/pd/me` 404.
- `/api/me` and the catalogue show o2s, c2m and platform only.
- No start-up errors.

**Production: by Tahir in phpMyAdmin, after a backup export,** `P002_remove_pd.PRODUCTION.sql`. Before the
push or after it, either is fine. Until it runs, the live `pd_*` tables just sit unused, because nothing
reads them.

Pushed: **no**.
- **Independent review (code + data safety), same day: "push, but know this".** Changed in response:
  - P002's `DROP COLUMN pd_role` moved to the **last** statement, so a re-run after an interrupted run
    finishes the table drops.
  - The drop-box and Library counts moved to a **new read-only `P002-CHECK.sql` (+ `.PRODUCTION`)**, run
    first. Once the tables are gone, those counts would stop a re-run.
  - History and grant delete now run as **one transaction with the grants locked** (`FOR UPDATE`), so a
    double "Go" cannot log twice. The PD admin flag is logged (`admin.revoke`).
  - The AFTER check lists logins left with no access.
  - Docs updated: `README.md` and the `docs/ACCESS-MODEL.md` note. `P001-CHECK.sql` and
    `RECONCILE-2026-09-25.sql` are marked history, because they read `pd_role`.
- Tested on a fresh copy of the 17 Oct live export:
  - first run: 0 drop-box, 0 Library items, 1 PD admin, 19 grants, 33 tables → all gone;
  - history 1 `admin.revoke` + 19 `role.revoke`, not doubled by a second run;
  - O2S rev unchanged.
  - The "interrupted run" test was not finished: re-importing the test copy jammed local MySQL on
    `ALTER TABLE pd_materials` in the test database. Tahir to restart MySQL; the `p002_check` database is
    then to be dropped.
- **Corrected order (data-safety review): push FIRST, then the SQL.** If the SQL runs while old code is
  still live, an admin giving a PD role in that window gets an error but the grant is saved with no
  history row. So: push → Render deploys → backup export → `P002-CHECK.PRODUCTION.sql` →
  `P002_remove_pd.PRODUCTION.sql`. Keep that backup; on live it is the only copy of 68 PD material rows (assay
  data), 7 delivery contexts and 3 PD audit rows.
- **Render disk:** the backup does not cover it. Live `pd_library_items` has 0 rows, but old orphan files may be
  on the disk. Delete the disk in the Render dashboard if the service is not synced from `render.yaml`;
  until then deploys keep their gap.

### 17 Oct 2026 (late) — PD removal applied on live (MODULE: PLATFORM)

- The push "Remove PD (replaced by C2L)" went first, then Tahir ran `P002_remove_pd.PRODUCTION.sql` in phpMyAdmin
  on `jodilkah_vanop_db`.
- The first run stopped at **#1217**: phpMyAdmin's "Enable foreign key checks" tick box overrides the file's
  `SET FOREIGN_KEY_CHECKS = 0`. By then the history and PD grant removal had committed, and some tables were
  dropped. Re-run with the box unticked: **AFTER 0, 0, 0** (no PD grants, no `pd_*` tables, no `pd_role`
  column).
- The re-run wrote no extra history, because the grants were already gone. The tip is now in both P002 files'
  "Applied" lines.
- **Open:**
  - the Render `pd-library` disk (delete it in the dashboard if still attached; then deploys have no gap);
  - local MySQL restart, then `DROP DATABASE p002_check` (the jammed test copy).

Pushed: no (log and P002 notes only).

## 21 Oct 2026 — Platform piece 1b: People and access gives C2M's own roles (MODULE: PLATFORM) — NOT PUSHED

C2M piece 1 (collaborator, 21 Oct) moved C2M's roles into its own table `c2m_role` (C2M migration 002), edited on
C2M's Roles screen. Its note asked the platform to read that table. Done in `server.js` only:
- New `c2mRole(role)`:
  - returns `{ key, builtin }` for an **exact** match in `c2m_role` (`WHERE BINARY role_key = ?`; "CFO" is not
    "cfo"), else null;
  - **only if the table is missing** (`ER_NO_SUCH_TABLE`, 002 not run) it uses C2M's 6 built-in roles (`C2M_ROLES`);
    any other read error is thrown;
  - always null while C2M is not installed.
- `validModuleRole` is now async; for `c2m` it is `!!(await c2mRole(role))`. Its one caller, `POST
  /api/platform/access`, awaits it.
- `roleCatalogue()`: the C2M column comes from `SELECT role_key, label, builtin FROM c2m_role ORDER BY label`, with the
  same fallback. A read error other than a missing table is logged ("C2M roles: c2m_role could not be read").
- **Sub-admin guard added (independent review, 21 Oct): only a platform administrator gives a role made on C2M's
  Roles screen** (`builtin = 0`; such a role can carry approve rights such as `price.approve` or
  `reapproval.decide`). A C2M sub-admin gives built-in roles only, and still not C2M CFO or COO.
- Unchanged: `user_module_roles` (live `role` is varchar(64); C2M keys are at most 30 characters), the legacy column,
  O2S and platform-admin logic, `C2M_INSTALLED`, the module key `c2m`.
- Tests: `tests/c2m-mount.test.js` 24/24. It now fails if an `await` on `validModuleRole` is ever dropped (proved on an
  in-memory copy: a Promise is truthy and would let every role through).
- **Checked on local** `van_platform` with a server on port 3001, test rows removed after:
  - **With `c2m_role`:** 6 roles listed; plant 200; "boss" 400.
  - **`c2m_role` renamed away:** fallback lists 6; qc 200; "boss" 400.
  - **New role `test_1b`:** listed at once; granted to fahim 200; C2M `/api/c2m/me` recognised it with its actions.
  - **"CFO" in capitals:** 400.
  - **saad as C2M sub-admin:** custom role 403, for others and for himself; plant 200; cfo 403. Platform admin, custom
    role: 200.
  - Every grant, change and revoke is in `platform_access_log`. Cleaned up: no test grants left; `c2m_role` back to 6.
- Independent review: "push but know". Its findings 1 (sub-admin escalation), 2 (capitals), 3 (fallback hid errors),
  4 (grants while C2M not installed), 6 (weak tests) and 7 (docs) are fixed. Left, low: a grant and a role deletion
  at the same moment can leave someone holding a deleted role; it shows "Not filed" and can be revoked.
- Docs: `apps/c2m/docs/11-access-and-roles.md` (the "known limit" line replaced), this entry.

**Live:** C2M migration `002_c2m_roles.PRODUCTION.sql` (phpMyAdmin), before or after this push. Until it runs, People
and access shows C2M's 6 built-in roles, exactly as before.

Pushed: **no**.

## 21 Oct 2026 (2) — Piece A: the System Administrator holds all access power; COO is an ordinary role (MODULE: PLATFORM) — NOT PUSHED

Tahir asked to restructure People and access and to describe the access matrix. His rulings (multiple choice):
person-first layout; Save button plus confirm; one name, **"System Administrator"**; and on the COO: "now on COO
has the ultimate power so all the power goes to System Administrator and COO become any other role in the system".
Then: only a System Administrator gives O2S COO and C2M CFO/COO; the "last O2S COO" guard is dropped.

Checked first on the 17 Oct live export: the only O2S COOs (tahir, ahmer) both already hold platform/admin, so
nobody loses access power.

**Built (piece A, rights; `server.js`, `launcher.html`):**
- The `admin` gate, `isPlatformAdmin`, `/api/me` and `loadAdminCaps` read only the `platform`/`admin` grant.
  Local-file mode (no database) still lets the O2S COO stand in.
- The launcher's `_isCOO` is `me.platformAdmin` only. The role line reads "System Administrator · all systems".
- **Start-up seed:** the grant is copied from O2S COO rows **only when no platform/admin row exists at all** (a
  fresh database). Before, it was copied on every boot, which re-promoted any new O2S COO.
- Grant guard reworded: "Only a System Administrator can give the O2S COO role" (still refused to an app admin).
  C2M CFO/COO and custom C2M roles: System Administrator only.
- Switch-off: the "last O2S COO" guard is removed. The last System Administrator stays protected.
- Messages:
  - "System Administrator" in every access error;
  - the switched-off message;
  - the too-many-failed-sign-ins message ("ask your System Administrator to reset the password");
  - the catalogue label.
- Docs: `docs/ACCESS-MODEL.md` (System Administrator section and switch-off guards).

**Tests:**
- `tests/people-access.test.js`, on a throwaway copy of the 17 Oct live export, dropped after: **19 of 20**. New:
  - "an O2S COO who is not System Administrator has no access power": `/api/me` platformAdmin false; People and
    access 403; create login 403;
  - "the only O2S COO can be switched off like anyone; a second System Administrator can switch the first off and
    on";
  - both restore their rows in `finally`; "every grant that existed before is still there, unchanged" passes.
- The 1 failure is old: "new password" needs a login `lab`, which neither the live data nor local has. The test
  was written for an older fixture.
- The "last System Administrator" refusal cannot be reached through the app: the caller is always an active
  admin and cannot switch themselves off. It stays as a backstop and is noted in the test.
- `tests/c2m-mount.test.js` 24/24; `tests/pd-removed.test.js` 17/17.

**Independent review: "push but know".** Fixed: wording ("ask the COO"), docs, weak tests. Open, for the **O2S
session** (O2S-owned; not changed here):
1. O2S's own Users and Access screen (`o2s.html` `addUser`, `saveEditUser`, `delUser`, `migrateAccountsV1`)
   still shows to the O2S COO. For a COO who is not System Administrator its saves now get 403 "admin only" or
   "Could not add user". Suggest hiding it or saying "ask your System Administrator". O2S's Change-password text
   says "the COO resets it from People".
2. O2S work routed to the COO role (approvals, alerts in `notify-routes.js`) has nobody if the only COO is
   switched off. O2S's own `/api/users` still refuses to demote or delete the last COO, so the 2 screens
   disagree. O2S to decide.

Also known: the start-up seed counts rows, not active admins. Every admin switched off but rows present → no
seed, so recovery is by database edit. Not reachable through the app.

Pushed: **no**. Next: piece B, the new People and access screen (person-first; tabs People / Roles by app /
Activity; Save plus confirm; live apps only; the new look).


## 21 Oct 2026 (3) — Piece B: the new People and access screen, and the review fixes (MODULE: PLATFORM) — NOT PUSHED

Tahir's rulings (21 Oct): person-first layout; changes saved with a Save button and a confirm; one name,
"System Administrator"; live apps only. Tahir: "lets not push until we test every thing working as we want to
be". Pieces A and B go out together, after Tahir has tested them himself.

**Files:** `launcher.html` (People and access rebuilt: `#adminView`, CSS `.pa-*`, JS from `__manage` to
`__actfilter`), `server.js` (`GET /api/platform/activity`; review guards below), `docs/ACCESS-MODEL.md`,
`tests/people-access.test.js`.

**The screen.**
- Tabs: People / Roles by app / Activity. Activity is for a System Administrator only.
- People: a list on the left (search; chips Active, No access, Switched off; "+ Add a person"). On the
  right, one person: Access (1 row per live app plus the System row, App admin tick), Details, Login
  (password; switch off/on with a confirm) and History in plain sentences.
- Access changes are a draft: "N changes not saved", then Save access. Anything that removes or replaces
  a held role asks first and lists every change. The phone layout stacks, with "← All people".
- An app admin sees only their own app's ordinary roles. There is no Add, Details, Login or Activity for them.

**Independent review (4 reviewers: code, screen, workflow, data safety). Fixed:**
1. **Server:** an app admin could demote or remove an O2S COO, C2M CFO/COO or C2M custom role. The guard
   checked only the role being given. New `sysAdminOnlyRole()` also checks the held role on POST and DELETE.
   Tested (new test, plus a browser check as a C2M app admin).
2. **Server:** removing a System Administrator is refused if no other active one would remain.
3. **Screen:** rows the server would refuse are locked, with the reason shown (System Administrator's row,
   protected held role, own System row). No "Switch off" on your own login.
4. **Screen:** a dropped connection says so. One save at a time (buttons disabled). A refused role skips its
   App admin tick, and the message lists exactly what saved and what did not.
5. **Screen:** unsaved changes ask before being dropped (other person, Roles click, Launcher, closing the tab).
6. **Screen:** the draft remembers what the admin saw, so another admin's change to an untouched app is not
   reverted. Typed Details and password survive a redraw. Save details sends only the changed boxes.
7. **Screen:** Add a person checks WhatsApp and email before creating the login. If details fail afterwards,
   the error stays on the person's page with the typed values put back.
8. **Screen:** History and Activity say when they failed to load, not "Nothing recorded yet". Their limits are
   shown (50 / 300).
9. **Screen:** sign-out clears the screen, so the next person on a shared PC never sees the last one's page.
   Readable greys; changed rows marked in words, not by colour alone; usernames passed safely in onclick.
10. Removed example text that looked like real data (Plant Manager / Production / VAN / Muhammad Ali).

**Tests:** people-access 20 of 21 on a throwaway copy (the 1 failure is the old fixture gap: no `lab` login).
c2m-mount 24/24, pd-removed 17/17, notify-mount 15/15. Browser-tested on port 3001 as System Administrator,
C2M app admin, ordinary user and at phone width. Test rows were removed and local roles restored.

**Not fixed: decisions for Tahir or the app owners (recorded in `docs/ACCESS-MODEL.md`):**
- O2S Authorisation panel: the O2S COO still sets every O2S role's rights (o2s.html `granter==='COO'`), saved
  through `/api/state`. O2S session.
- C2M Roles screen: the C2M COO can widen a built-in role, which an app admin may then give. C2M session.
- O2S CFO is not protected the way C2M CFO is (an O2S app admin can give it). Tahir to rule.
- A demoted O2S COO keeps COO inside O2S until their next sign-in (token up to 30 days). Switch off is
  immediate.
- O2S `DELETE /api/users` hard-deletes a login with no log entry, including a System Administrator's. O2S
  session.
- Two System Administrators acting in the same second could still leave none (read-then-write, no lock).
  Very unlikely with 2 admins; recovery by database edit.
- The launcher's own role line shows C2M role keys ("C2M · viewer") instead of names.

**Before the push, run on live (read only), to confirm nobody loses access power:**
`SELECT username FROM user_module_roles WHERE module='platform';` and
`SELECT username FROM user_module_roles WHERE module='o2s' AND role='COO';`
Anyone who is COO but not on the first list loses access power at deploy, and anyone on the first list keeps it.

Pushed: **no**. Next: Tahir tests with the checklist; then one push for pieces A and B together.

## 24 Oct 2026 — Local database moved to MariaDB 13; tests fixed for live data; access flow on hold (MODULE: PLATFORM) — NOT PUSHED

**Local database.** XAMPP MySQL crashed twice after abrupt shutdowns (damaged system table `mysql.proxies_priv`). Tahir
removed XAMPP's MySQL and installed **MariaDB 13.0** as a Windows service on port 3306. `van_platform` was rebuilt from
the live export of 24 Oct (`E:\VAN\VAN Systems\VAN Platform\jodilkah_vanop_db.sql`, outside the repo): local data =
live as of that day. C2M migrations 004 and 005 were already in live. `.env` now connects as root (git-ignored). Old
XAMPP data folder kept at `E:\VAN\Backups\xampp_mysql_data_2026-10-24` (MariaDB 13 cannot open it directly: the 10.4
server did not shut down cleanly). An unused `vanplatform` user exists on `van_platform.*`.

**Live checks answered by the export.** System Administrators = ahmer, tahir; O2S COOs = ahmer, tahir, so pieces A and B
take access power from nobody. The only app admin on live is tahir (O2S), redundant as he is System Administrator.

**Tests** (`tests/people-access.test.js`): 3 tests assumed the old local test data and are now data-independent: role-
grant logging clears and restores fahim's existing C2M role; who-holds-what checks the vacant mark is correct instead
of requiring a vacant C2M role; new-password makes its own `pw.test` login (no `lab` login on live). Result on a
throwaway copy of the live data: **21 of 21**. c2m-mount 24/24, pd-removed 17/17, notify-mount 15/15. The throwaway
copy reads the root login from `.env`.

**On hold (Tahir, 24 Oct): the access flow.** Tahir wants more brainstorming before deciding. Open questions:
1. Remove app admin? (Proposed: yes. The 3 rules: System Administrator = logins and who gets which role; each app's
   top role designs that app's roles; if an app has nobody in its top role, a System Administrator gives it.)
2. Ahmer (IT): System Administrator plus an "IT User" role per app instead of COO? Tahir's idea: IT User + app admin.
3. O2S CFO: System Administrator only, like C2M CFO?
4. Who designs roles: today O2S COO (`addRole`, o2s.html) and C2M's `roles.manage`; a System Administrator cannot
   unless he holds those roles.

Pushed: **no**. Pieces A and B and these test fixes wait for the flow decision, Tahir's own test, then one push.


## 28 Oct 2026 — Roles trial: System Administrator designs every app's roles from one screen (PLATFORM, then C2M, then O2S) — LOCAL TRIAL, NOT PUSHED

**Rulings (Tahir, 28 Oct).** All access power with the System Administrator: he creates roles, sets their rights and
assigns them, in every app, from one platform screen; COO and CFO keep their business powers as rights; app admin is
dropped; Option A (each app keeps its roles and offers a roles service). Design: `docs/ROLES-DESIGN.md` (§7A = what the
trial found, the review fixes and what is still open). Tahir: build it locally, test it, then share it with the others
and take their recommendations on the flow.

**Where it is.** Git branch `roles-trial`, its own folder `E:\VAN\VAN Systems\VAN Platform\VAN-OP-roles-trial` (a git
worktree; `node_modules` is a link to VAN-OP's), its own database `roles_trial` (a copy of `van_platform`, the live export
of 24 Oct). Pieces A and B stay uncommitted in `VAN-OP` on `main`, untouched. Trial server: port 3003 (sign in with the
live passwords).

**Built, one module per piece:**
1. PLATFORM: app admin removed (`/api/platform/admin` answers 410; only a System Administrator manages access); the Roles
   by app tab is the role designer; apps get `isSystemAdmin` and `logAccess` in `platformServices`; role changes logged
   as `role:<name>`.
2. C2M (a proposal for the collaborator): `/api/c2m/rolesvc/*`; `roles.manage` removed from the catalogue; COO keeps
   `is_admin` (D-89 business rules) and shows locked; "Remove" (C2M has no archive), never a built-in role.
3. O2S: `apps/o2s/o2s-rolesvc.js` (mounted by 1 guarded line); edits `masters.roles/roleRights/roleRightsSet` with the
   revision guard; only the 21 rights in force can be set, the other 12 show O2S's own answer; separation of duties
   checked; O2S COO shown locked; `o2s.html` unchanged.

**Tested (trial):** people-access 23/23 twice on fresh copies; c2m-mount 25/25; pd-removed 17/17; notify-mount 15/15;
each service 15/15 (scratch script); O2S obeys a role made on the platform; the screen's answers for rights not in
force match O2S's own check; phone width. Independent review (code, data safety): findings fixed, the rest listed in
`docs/ROLES-DESIGN.md` §7A "Still open".

Pushed: **no**. Next: Tahir tests the trial; then share it (collaborator for C2M; O2S's own Authorisation panel must
close before the rule holds in O2S); then decide what goes live, piece by piece.

## 30 Oct 2026 — Roles trial: committed, published, caught up with main (MODULE: PLATFORM, branch roles-trial) — NOT PUSHED

- 30 Oct: the 5 uncommitted access files in the main folder (pieces A and B of 21 Oct, the tests of 24 Oct, the 28 Oct
  entry, docs/ROLES-DESIGN.md) were checked against the trial: the trial holds all of it, or replaced it on purpose (app
  admin removed). Committed on roles-trial (426277c); Tahir published the branch and discarded the main folder's copies.
- The trial's O2S numbers that main took meanwhile were renumbered (D-350..D-353, R-049, build 2026-10-30a; c09bd5d).
- main (a4d0593, d64ccf3, aaaa16b) merged into roles-trial. Details: O2S and C2M handoffs, 30 Oct. Platform files had no
  conflicts. Platform suites: c2m-mount 25/25, notify-mount 15/15, pd-removed 17/17 (people-access needs a throwaway
  database, not run).
- Next: Tahir tests the trial; his 3 sign-off questions; then the collaborator's review; then what goes live, piece by piece.

## 2 Nov 2026 — Roles trial renumbered to follow main, then merged into main (MODULE: PLATFORM, branch roles-trial)

Renumbered on 2 Nov 2026, before merging into main (main took D-350 to D-355, R-049 and builds 2026-10-30a to 30f on 30 Oct): the roles trial's D-350, D-351, D-352, D-353 are now D-356, D-357, D-358, D-359; Guide rule R-049 "Who sets your access" is now R-050; build 2026-10-30a is now 2026-11-02a. Entries above keep the old numbers (append-only). The C2M decision D-142 (C2M's own numbers) is unchanged.

## 2 Nov 2026 — Roles trial merged into main (MODULE: PLATFORM) — NOT PUSHED

The roles trial (System Administrator designs every app's roles on the launcher; O2S sign-off ticks; C2M COO unlocked, C2M
D-142) is merged into main locally, after main's 30a..30f were merged into the trial (O2S handoff, same date). No migration
is needed. Tahir pushes main from GitHub Desktop when ready; Render deploys main.

## 21 Nov 2026 — C2M's own pool from 3 to 8 connections (MODULE: PLATFORM, 1 piece, then back to C2M) — NOT PUSHED

- Why: the live check of C2M push 10h showed C2M's open spends about 3.3 s reading small tables (411 rows at most): a single read answers in about 150 ms, but reads wait for a connection. server.js gives C2M 1 pool (dbPool) for everything, its pdq included, with 3 connections; C2M sends about 60 reads per open.
- Tahir's choice (panel, 21 Nov 2026): raise C2M's pool to 8; O2S keeps its 5. Other options shown: C2M reads on O2S's 5 (O2S could wait up to about 2 s), or no platform change (cut reads inside C2M).
- Files: server.js (the dbPool line, connectionLimit 3 to 8, and its comment), tests/c2m-mount.test.js (the pin on that line). Nothing else in server.js changed.
- Database connections: at most 5 + 8 = 13 per running server, 26 while a Render deploy overlaps 2 servers. Before the push Tahir checks in phpMyAdmin: SHOW VARIABLES LIKE 'max_user_connections'; it must be 0 or above 13 (26 for deploys without errors).
- Test: tests/c2m-mount.test.js 25 of 25.
- Next: the C2M piece (apps/c2m only): correct the push 10g documents (they said 7 connections; it was 3), keep plain reads to 7 of the 8 so 1 stays for saves, measure again live.
- Correction after the independent review (21 Nov 2026), same entry: mysql2 keeps every opened connection for ever unless maxIdle is below connectionLimit, so 8 would have stayed open all day. The line is now `connectionLimit: 8, maxIdle: 2, idleTimeout: 300000` (idle C2M connections close after 5 minutes; 2 kept); the pin in tests/c2m-mount.test.js matches (25 of 25). HostGator shared hosting allows 25 MySQL connections per cPanel account, all database users together (https://www.hostgator.com/help/article/mysql-connection-limits-processor-limits). Normal use: O2S 5 + C2M 2 = 7 (was 8); up to 13 only while C2M opens run. The pre-push check above (max_user_connections) may not show that account cap: check in cPanel how many MySQL connections the account uses at a busy hour instead.
- Push order: server.js, tests/c2m-mount.test.js and the apps/c2m files of push 10i go in 1 push. The C2M part alone, on 3 connections, would be slower than today (about 6.2 s simulated).

## 5 Dec 2026 — Landing view and sign-in reskinned as "The wheel", in the look of van.com.pk (MODULE: PLATFORM, design only) — NOT PUSHED

- Asked (Tahir, 5 Dec 2026): a powerful, interactive landing page that carries VAN's identity, after the VAN website; design only, no data, code logic or other change. 3 options were drawn inline (A the field, B the chain, C the wheel). **Tahir chose C.**
- **File changed: `launcher.html` only.** It replaces the "People first" landing view of 13 Oct 2026.
- The look, taken from van.com.pk as read on 5 Dec 2026: Fraunces for headlines, Public Sans for text (both added to the Google Fonts link; Inter and Space Grotesk stay for People and access), paper `#f7f4ee`, ink `#171a16`, gold `#e3b25a`, green `#2f5d3f`, on a dark page `#1f1e19`. The header is a paper pill, as on the site.
- The ring: 1 part for each system, drawn by `buildWheel()` from the tiles. **The tiles stay in the page as the source** of every link, lock and word, so `lockTile()` and `renderApp()` decide access exactly as before. Hooks unchanged: `.tile[data-module]`, `data-href`, `.code`, `.locked`, `.lockcta`, `#hello`, `#userchip`, `#nomods`. `renderApp()` gained 1 call, `buildWheel()`, before `view('app')`.
- How it behaves: pointing at a part (or reaching it with Tab or the arrow keys) turns it gold and shows that system in the middle (icon, code, status) and beside the ring (name, what it does, the way in). A click opens a live system; a locked one shows the same "ask your System Administrator" message as before; a coming one only shows its label. By touch, the first tap shows a system and the second opens it. Only the chosen tile is shown; the others are hidden, and each part of the ring carries the name and status for screen readers. Motion is off under "reduce motion".
- Words: unchanged, with 3 small exceptions. The Open label now names the system ("Open O2S", "Open C2M", "Open T2P"); a line above the greeting reads "Vital Agri Nutrients · VAN Systems"; a hint under the ring says how to use it. The story band and the horse emblem beside it are gone from the landing view (the emblem is still inside the logo; `assets/van-emblem.png` is still served).
- Sign-in card: same look (dark page, paper card, ink button). Its fields, labels and wording are unchanged.
- People and access (`#adminView`) is not changed and keeps its light look. The toast gained a thin light border so it shows on the dark page.
- The logo file has a white ground; `mix-blend-mode:multiply` lets the paper show through it. A logo file with a clear ground would be cleaner. Not confirmed: whether Tahir has one.
- Checked in the browser with a throwaway preview (no database: local MySQL was not running, so `npm start` stopped at the database): sign-in view; landing view at 1024 wide and at 375 wide (no sideways scroll); a live, a locked and a coming system; the locked message; click on O2S goes to `/o2s`; keyboard focus and Enter; no console errors. Not checked: a real sign-in against the local database, and a real phone.
- Tests: `tests/pd-removed.test.js` 17 of 17; O2S `accessmoved` 53 of 53 and `header1127e` 39 of 39 (they read the launcher's wording). Not run: `tests/people-access.test.js` and `tests/c2m-mount.test.js` (they need the local database). No test pins the landing view's look.
- Not changed, for Tahir to decide: the coming labels still read "COMING OCT 20" (C2L) and "COMING NOV 2" (Nigehbaan); both dates have passed.
- Next: Tahir looks at it locally, then pushes `launcher.html` and this file from GitHub Desktop when ready.
- **Same day, later (Tahir): the coming dates.** C2L now reads "COMING 27 DEC 2026" (was "OCT 20") and Nigehbaan "COMING 22 JAN 2027" (was "NOV 2"). The year is shown because 1 date is in 2026 and the other in 2027. `launcher.html` only: the 2 labels and their 2 comments. This settles the "for Tahir to decide" line above. Q2P still reads "COMING SOON". Checked in the preview (middle of the ring and the label beside it); `tests/pd-removed.test.js` 17 of 17. NOT PUSHED.

## 5 Dec 2026 — Study for a central identity and access service (IAM): findings, 4 decisions open (MODULE: PLATFORM) — no file changed

- Asked (Tahir, 5 Dec 2026): People and access must become the user and access centre for every future app (accounting, inventory, manufacturing: an ERP within about 1 year). First find out how the 2 apps control access today, study the best models, and lay the foundation; the database design is the next phase.
- Read: docs/ACCESS-MODEL.md, ROLES-DESIGN.md, ACCESS-ROLES.md, PLATFORM-DESIGN.md, SECURITY-REGISTER.md, server.js (token, auth), and the access code of O2S and C2M (2 read-only checks). Nothing was edited.
- Found, today: the platform owns people, logins, who holds which role (`user_module_roles`, 1 role per person per app) and the append-only access log. Each app owns its roles and rights in its own store and its own shape: O2S in its data document (`masters.roles`, `roleRights`, `accessMatrix`, `signoffs`; 39 rights, 26 decided by ticks), C2M in `c2m_role` (51 actions). A System Administrator designs both from Roles by app, through each app's roles service.
- Found, enforcement: C2M checks every action on the server, removes cost, price and margin by role on the server, and enforces maker and checker. O2S decides every business right, the KAM limit, price hiding and the 2-person rules in the browser; its save route checks only the sign-in (register S-01, S-05, S-18, already open; nothing new raised).
- Gaps for an ERP: 1 role per app; no scope (company, plant, department) on a grant; no common shape for rights; no rule against bad pairs of roles across apps; no dated or stand-in access; no review of access; HRMS is not the source of people; no keys for outside systems.
- Models read (web, 5 Dec 2026): NIST RBAC standard (INCITS 359), Microsoft Dynamics 365 Finance, Oracle Fusion, SAP S/4HANA, Odoo, ERPNext.
- Proposed to Tahir, not ruled: (1) the platform stores every app's roles, rights and assignments in one set of tables; apps declare their rights and ask the platform; this would replace ruling 5 of 28 Oct 2026 (Option A). (2) A person may hold several roles; rules stop bad pairs. (3) An assignment carries scope and dates. (4) Every new module checks on the server from day 1, as C2M does; O2S moves later as its own piece.
- Next: Tahir rules on the 4 points; then the design goes into a new docs/IAM-DESIGN.md and the database design starts (local first).

## 5 Dec 2026 — Company email on every login, password reset by email, the password rule, Your page, and the paper look of People and access (MODULE: PLATFORM) — NOT PUSHED

- Asked (Tahir, 5 Dec 2026): build now (1) My page, option A "scroll on"; (2) email and self password reset at platform level; (3) the look of People and access, option 1 "paper desk" (look only). The structural redesign of People and access (several roles, duties, scope) waits for the CTO and the database design.
- Tahir's rulings this session, in his words: "Person adds it, then confirms"; "Everyone gets a company mailbox"; last date to confirm "10 th december", after which an unconfirmed login cannot open the apps; "no shared login allowed"; "dont guess but check, read and test before you do anything"; the password rule: "Require at least 8 to 15+ characters (or a multi-word passphrase), Block commonly guessed passwords and credentials known from data breaches. Should be a combination of words or digits or special number any 2 of them"; a forgotten password is set again "through forget password link only"; Ahmer is refining the live artifact "VAN Systems Access Design" and the role page waits until he has finalised it.
- **Files changed (all PLATFORM; nothing under `apps/`):** new `platform-email.js`, `platform-password.js`, `migrations/P003_login_email_and_reset.sql` and `.PRODUCTION.sql`, `tests/email-reset.test.js`, `tests/launcher-mypage.test.js`, `tests/password-rule.test.js`; edited `server.js`, `launcher.html`, `tests/people-access.test.js`, `docs/ACCESS-MODEL.md`, `docs/ARCHITECTURE.md`, `docs/SECURITY-REGISTER.md`, `README.md`, `CLAUDE.md`, `render.yaml`, `package.json`, `package-lock.json` (adds `nodemailer`), and this file.
- **Not pushed, not committed.** Ready to push.
- What was built (the full record is in `docs/ACCESS-MODEL.md`, last sections: rulings E1 to E8, data, both process flows, settings, routes, the password rule, tests):
  - Company email: a person adds their own `@van.com.pk` or `@vgreen.com.pk` address on Your page with their current password; a link goes to that mailbox; the link opens a card and the button "Yes, confirm this email" confirms it. 1 login has 1 mailbox and 1 mailbox has 1 login (the table refuses a second). A System Administrator can only take an email away.
  - Forgot password: on the sign-in card. A link goes to the confirmed mailbox, works once, for 30 minutes. The answer is the same for every login name typed.
  - The password rule (`platform-password.js`), asked at the 4 places the platform sets a password: 8 or more characters; at least 2 of letters, numbers, special characters (a space counts, so a phrase passes); commonly guessed passwords refused (also VAN's words, app codes, the person's own name); leaked passwords refused by asking the public Pwned Passwords list (only 5 characters of a hash go out; skipped if the list does not answer in 3 seconds; switch `PW_BREACH_CHECK=off`).
  - Your page: under the ring. 1 row per system with the person's role and what it is for, then details, company email, password.
  - People and access: paper look only; every control as it was. Added: chip "Email not confirmed", the sign-in email on the person with Remove, 5 new history sentences.
- **Nothing changes on the live server until 3 things are done**, and the code is written so: (1) push; (2) Tahir runs `migrations/P003_login_email_and_reset.PRODUCTION.sql` by hand; (3) `MAIL_TRANSPORT` and `MAIL_FROM` are set on Render AND that mailbox answers a test sign-in. Until all 3, nobody is asked for an email and nobody is locked. The exception is the password rule: it applies to every new password from the push.
- The lock after the last date: default `EMAIL_GATE=launcher` (the launcher will not open an app for an unconfirmed login). `enforce` also makes the server refuse that login's app calls.
- Migration P003: applied to local `van_platform` on 5 Dec 2026 (2 new tables, additive). Production: by Tahir, by hand, later.
- **Found: local `van_platform` is an old copy.** It has 15 logins and none of the P001 tables, though P001's header says local was applied on 28 Sept. So the tests ran on a throwaway copy, `van_p003_test` (built from local, with P001 and P003). That copy still exists on XAMPP and can be dropped. Local MySQL was started by this session and was left running.
- Shared-login check (Tahir asked): live People and access read on 5 Dec 2026 through Tahir's signed-in browser: 23 logins, all on, each with 1 person's name; none matches O2S's shared pattern; 0 had an email. Whether any is used by 2 people in practice cannot be shown from the data.
- A second reading of the new code (a separate reviewer, same day) found 6 defects, all corrected before any push: the confirm link could be used twice at the same moment and lose the address; a sending mailbox that was set but could not send would have locked people after the last date; opening the confirm link confirmed with no click; a `name+tag@` address could link 1 mailbox to 2 logins; a note from a link could show to the next person signing in; typed password fields were lost when Your page was redrawn.
- Tests, 5 Dec 2026: `tests/email-reset.test.js` 21 of 21 (throwaway copy); `tests/password-rule.test.js` 14 of 14; `tests/launcher-mypage.test.js` 11 of 11; `tests/pd-removed` 17, `c2m-mount` 25, `notify-mount` 15; O2S `accessmoved` 53, `rights` 61, `shell` 333, `header1127e` 39: all pass. `tests/people-access.test.js`: 21 of 23 on a freshly built throwaway copy. The 2 that fail come from the copy, not from this change: the O2S roles service (`max_allowed_packet` on the local MySQL) and the C2M roles service (the copy has no C2M tables). Before this change the same run gave 20 of 23; the third was a stale last check in the test itself (it signed `lab` in with a password the test has set on its own login `pw.test` since 24 Oct 2026), corrected today. The test makes its own logins, so it needs a fresh copy each run. Checked in the browser on the throwaway copy: add and confirm an email, the confirm card, forgot and reset, the rule in all 4 password forms, a real leaked password refused, People and access, phone width.
- Open, for Tahir:
  1. "Forgot password link only": the System Administrator's "Set new password" is still there. Until the sending mailbox is live it is the only way back in for a person who forgot. Remove it now, remove it once email is live, or keep it?
  2. The sending mailbox: which address sends (for example `no-reply@van.com.pk`), and its SMTP details from the CTO or IT, to set on Render.
  3. With the default lock, a person who opens `/o2s` directly (a bookmark) is not stopped and never sees the ask. `EMAIL_GATE=enforce` stops them, but O2S then signs them out without saying why. Showing the reason is an O2S piece (`MODULE: O2S`), and a C2M piece.
  4. Passwords set before today are not judged by the rule. Should everyone choose a new password once?
  5. Should a confirmed sign-in email also fill the person's contact email?
- O2S pieces noted, not done (module boundary): O2S's "Change my password" box still says "at least 6 characters" (the server now answers with the new rule, and O2S shows that answer); the 2 older O2S routes `POST /api/users` and `PUT /api/users/:username` set a password without the rule (S-27).
- Not built: the full list of what a role may do on Your page (each app keeps it and answers only a System Administrator today). It comes with the central access service.
- Security register: S-22 to S-27 added (`docs/SECURITY-REGISTER.md`).
- Next: Tahir looks at it locally, then pushes from GitHub Desktop; runs P003 on production; gives the sending mailbox. When Ahmer has finalised the artifact: read it and its comments first, then the role page, `docs/IAM-DESIGN.md` and the database design (local first).

## 5 Dec 2026 (second entry) — Everyone chooses a new password once from 10 Dec 2026; an administrator-set password is only a way in (MODULE: PLATFORM) — NOT PUSHED

- Correction to the entry above: its heading says NOT PUSHED. Tahir pushed that work the same day (commit `8b5e9ac`, "Platform and landing page security and login"). He has asked Ahmer to run the P003 migration on production and to set the sending mailbox on Render (`MAIL_TRANSPORT`, `MAIL_FROM`).
- Tahir's rulings (5 Dec 2026, after the push), in his words: everyone should choose a new password once: "yes, force them to set a new passwrod"; the System Administrator's "Set new password": "lets keep it as backend should have a option to reset passwrod for anything". Then, by choice from 3 questions: forcing starts "From 10 Dec 2026"; people already signed in: "Sign everyone out once"; a password an administrator sets, or a new login's first password: "Yes, they must choose their own".
- **Files changed (all PLATFORM; nothing under `apps/`):** new `platform-pwstate.js`, `migrations/P004_password_state.sql` and `.PRODUCTION.sql`, `tests/password-force.test.js`; edited `server.js`, `platform-email.js`, `launcher.html`, `tests/email-reset.test.js`, `tests/people-access.test.js`, `tests/launcher-mypage.test.js`, `tests/password-rule.test.js`, `docs/ACCESS-MODEL.md` (rulings E8 to E10 and the section "Everyone chooses a new password once"), `docs/ARCHITECTURE.md`, `docs/SECURITY-REGISTER.md`, `README.md`, `CLAUDE.md`, `render.yaml`, and this file.
- **Not pushed, not committed.** Ready to push.
- What was built:
  - Table `platform_password_state` (P004): who has chosen their own password under the rule, and whose password an administrator set.
  - Before the day: the launcher shows each person a note, "Choose a new password before 10 Dec 2026". Changing it on Your page counts.
  - From 10 Dec 2026, 00:00 Pakistan time: every login that has not chosen is signed out of every app once, with no step for anyone on Render. At sign-in the password is checked, then the launcher's sign-in card shows "Choose a new password"; saving it signs the person in (`POST /api/password/renew`). O2S's own sign-in page shows the server's sentence telling the person to do it on the front page; no O2S change was needed for that.
  - A password set through "Set new password", and a new login's first password, are asked to be replaced at the next sign-in, at any date.
  - People and access: a chip "New password due" with a count, and a line on each person.
- **It forces nothing until P004 is run on production.** Without the table, sign-in and the apps work as today. Settings: `PW_CHANGE_FROM` (default `2026-12-10`; a time may follow, `2026-12-10T06:00`), `PW_CHANGE=off`.
- For Tahir and Ahmer to know: (1) if P004 is run on or after 10 Dec, the sign-out happens within 1 minute of running it; (2) the 2 System Administrators are made to choose like everyone else; (3) until the sending mailbox is live, a person who forgets the new password needs a System Administrator, and that password again only lets them in.
- Migration P004: applied to local `van_platform` on 5 Dec 2026 (15 logins, 0 chosen). Production: by Tahir or Ahmer, by hand.
- Tests, 5 Dec 2026: `tests/password-force.test.js` 14 of 14 and `tests/email-reset.test.js` 21 of 21 (throwaway copy `van_p003_test`, rebuilt with P001, P003, P004); `tests/people-access.test.js` 21 of 23 (the same 2 that come from the copy); `tests/password-rule.test.js` 14 of 14; `tests/launcher-mypage.test.js` 11 of 11; `pd-removed` 17, `c2m-mount` 25, `notify-mount` 15; O2S `accessmoved` 53, `shell` 333, `header1127e` 39, `rights` 61. The 3 database tests now switch the forcing off for themselves (`PW_CHANGE=off`) so they do not depend on the date. Checked in the browser on the throwaway copy: the note before the day; the chip and the person line; on the day an earlier sign-in is dropped with the reason; the sign-in card's "Choose a new password" refuses a short, a same, a common and an own-name password and accepts a phrase; O2S's sign-in page shows the sentence.
- Seen on the throwaway copy only, not caused by this work: O2S could not save its data there ("The server answered 500"). The same local MySQL refuses large writes in `tests/people-access.test.js` (`max_allowed_packet`). Not confirmed as the cause of the 500 on screen; local only.
- Next (Tahir asked for it in this session): the O2S piece, as its own declared step, MODULE: O2S. Its record goes in `apps/o2s/OP-HANDOFF-O2S.md`.

## 5 Dec 2026 (third entry) — After the O2S piece: the platform's tests and documents follow (MODULE: PLATFORM) — NOT PUSHED

- The O2S piece asked for in this session is done as its own declared step: O2S build 2026-12-05a. Its record is `apps/o2s/OP-HANDOFF-O2S.md`, entry of 5 Dec 2026 (42). In short: O2S's Change my password states the rule; O2S's sign-in page shows the server's sentence and a link to the front page when a login is stopped (code `PASSWORD_CHANGE_NEEDED` or `EMAIL_NOT_CONFIRMED`); O2S's 2 older people addresses in `server.js` (`POST /api/users`, `PUT /api/users/:username`) ask the password rule and call `pwState.setByAdmin`; a rename there calls `pwState.reload()`.
- Platform files changed in this follow-up (nothing under `apps/`):
  - `tests/people-access.test.js`: the O2S people check used a 7-character password; it now uses one that passes the rule.
  - `tests/password-rule.test.js`: the check "asked at every place" also pins the 2 O2S addresses.
  - `docs/SECURITY-REGISTER.md`: S-27 marked handled (left for the security department to confirm), 1 log row.
  - `docs/ACCESS-MODEL.md`: the "Not covered (an O2S piece)" paragraph now says it is covered, and how.
- Tests after the follow-up: password-rule 14 of 14; launcher-mypage 11 of 11; password-force 14 of 14 and email-reset 21 of 21 (each on a freshly rebuilt throwaway copy); people-access 21 of 23 on the throwaway copy, the same 2 failures as before and from the copy itself (the o2s roles service: local MySQL `max_allowed_packet`; the c2m roles service: the copy has no C2M tables). O2S whole suite: 17,407 passed, 0 failed.
- The local database `van_platform` was not changed by this follow-up. The throwaway copy `van_p003_test` is still on the local MySQL and can be dropped at any time.
- For Tahir or Ahmer, by hand, when they choose: `migrations/P004_password_state.PRODUCTION.sql` on production (P003 first if it is not there yet). Until P004 is there nothing is forced and nobody is stopped. If it is run on or after 10 Dec 2026, every login is stopped within 1 minute and chooses a new password at the next sign-in, System Administrators too.
- Still open for Tahir: the sending mailbox on Render (`MAIL_TRANSPORT`, `MAIL_FROM`), sent to Ahmer; when to set `EMAIL_GATE=enforce`; whether a confirmed sign-in email also fills the contact email. The role page waits for Ahmer's final "VAN Systems Access Design" artifact.

## 5 Dec 2026 (fourth entry) — Your page redrawn as a self-service page: status cards (MODULE: PLATFORM) — NOT PUSHED

- Why: Tahir, on seeing Your page: "very poor design, you have just reproduced all the apps' names again, an app that does not exist yet is not needed here, it should be a clear simple page, like a self service, there is no way to check if I have already registered and connected my email". 3 options were drawn; Tahir chose A, "status cards".
- What Your page is now (`launcher.html`): no list of systems. 1 card "who you are": name, username, title, and 1 line "Your roles" with only the systems the person holds a role in, by the ring's short name; a system not open yet, a system with no role, and an old role in a removed system (local data still has 4 PD role rows) are not shown. 1 card "Company email" and 1 card "Password", side by side (1 column on a phone). Each has a tag always in view, 1 sentence and 1 button; its form opens inside the card.
- Company email tags: Confirmed (with the day) · One step left · Not added yet · Needed now · Not open yet. A confirmed address reads Confirmed even while email is switched off. Password tags: Due before 10 Dec 2026 · New password needed · Chosen on (day) · no tag when the server does not say.
- Server, additive only: `/api/me` `passwordState` gains `chosenAt` (`platform-pwstate.js`, `server.js`) and `account` gains `confirmedDay` (`platform-email.js`). Both are the day in Pakistan time, `YYYY-MM-DD`, worked out in the database, so the day is right whatever time zone the database server keeps. `confirmedAt` is unchanged.
- Kept working: the 2 notes beside the greeting open the matching card's form (`__myGo`, `__pwGo`); `POST /api/me/email`, `POST /api/me/password`; typed text survives a redraw; `PW_HINT` and the 6 `pwWeak(` uses.
- Removed from the launcher: the per-system rows and their helpers (`myRow`, `myAccount`, `MY_DO`, `comingText`, `__myToggle`, `_myOpen`, the `.my-row` styles).
- Files changed: `launcher.html`, `platform-pwstate.js`, `platform-email.js`, `server.js` (1 line in `/api/me`), `tests/launcher-mypage.test.js`, `tests/password-force.test.js`, `tests/email-reset.test.js`, `docs/ACCESS-MODEL.md` (E6, "Your page (launcher)", the 2 `/api/me` rows, tests), `docs/ARCHITECTURE.md`, `README.md`, `CLAUDE.md` (1 test count). Nothing under `apps/`. No migration.
- Tests: `launcher-mypage` 14 of 14 (was 11; the new checks run the page's drawing on made-up people and fail on the old page, 7 failures); `password-rule` 14 of 14; on a throwaway database copy: `password-force` 14 of 14, `email-reset` 21 of 21, `people-access` 21 of 23 (the same 2 copy-limit failures as before: O2S roles service and C2M roles service).
- Seen in the browser on the throwaway server (`van_p003_test`): Not added yet → form → One step left → the emailed link → Confirmed on 5 Dec 2026; Due before 10 Dec 2026 → form → Chosen on 5 Dec 2026; email switched off (Not open yet, and Confirmed for an address already confirmed); an ordinary user and a System Administrator; phone width with no sideways scroll.
- Production today: P003 and the sending mailbox decide what the email card says. Until both are there it reads "Not open yet: nothing for you to do today". Until P004 is there the password card has no tag.
- Next: unchanged from the third entry (P003 and P004 on production by Tahir or Ahmer; the sending mailbox on Render; the role page waits for Ahmer's final "VAN Systems Access Design" artifact).

## 5 Dec 2026 (fifth entry) — Migration P004 is on production (MODULE: PLATFORM) — NOT PUSHED
- Tahir reports that he has run `migrations/P004_password_state.PRODUCTION.sql` on production. I did not check production myself: that needs a sign-in or a database look, and I did neither.
- No restart is needed. The live server looks for the table every 30 seconds and reloads who has chosen every 60 seconds (`platform-pwstate.js`).
- What happens from now on: before 10 Dec 2026 nobody is stopped. Every login sees the note "choose a new password", and Your page's password card shows its tag. From 10 Dec 2026, 00:00 Pakistan time, a login that has not chosen is signed out of every app and must choose at sign-in. This includes the 2 System Administrators.
- How to see it is working: in People and access, the System Administrator sees the chip "New password due", with the number still to choose. When it reads 0, close S-26 in `docs/SECURITY-REGISTER.md`.
- Not confirmed: whether P003 is on production. Ahmer was asked to run it (see the correction in the second entry). P004 does not need P003, but until P003 is there and the sending mailbox is set, a person who forgets the new password needs a System Administrator.
- Correction to the fourth entry: its heading says NOT PUSHED, but that work was pushed the same day (commit `a03711b`, "platform").
- Files changed: `CLAUDE.md` (§3.0, the P004 line), `docs/SECURITY-REGISTER.md` (S-26, 1 dated update line), and this file. Nothing under `apps/`. No code and no migration changed.
- Next: P003 on production, if it is not there yet; the sending mailbox on Render (`MAIL_TRANSPORT`, `MAIL_FROM`). The role page still waits for Ahmer's final "VAN Systems Access Design" artifact.

## 5 Dec 2026 (sixth entry) — Migration P003 is on production too (MODULE: PLATFORM) — NOT PUSHED
- Tahir reports that P003 (`migrations/P003_login_email_and_reset.PRODUCTION.sql`) is on production. This answers the "Not confirmed" point in the fifth entry. I did not check production myself.
- What changes on the live site: nothing visible yet. Company email and reset by email open only when the tables are there AND the sending mailbox works (`platform-email.js`, `ready`). Until `MAIL_TRANSPORT` and `MAIL_FROM` are set on Render and the mailbox answers a test, Your page's email card reads "Not open yet: nothing for you to do today". Nobody is asked for an email and nobody is locked.
- Until then, anyone who forgets their new password after 10 Dec 2026 needs a System Administrator ("Set new password"). That password only lets them in; they then choose their own.
- Files changed: `CLAUDE.md` (§3.0, the P003 line), `docs/ARCHITECTURE.md` and `README.md` (P004 added to the list of migrations, which stopped at P003), and this file. Nothing under `apps/`. No code and no migration changed.
- Next: the sending mailbox on Render (Tahir or Ahmer), then the timing of `EMAIL_GATE=enforce`. The role page still waits for Ahmer's final "VAN Systems Access Design" artifact.

## 5 Dec 2026 (seventh entry) — Last date to confirm the company email stays 10 Dec (MODULE: PLATFORM) — NOT PUSHED
- Tahir's ruling, 5 Dec 2026: "Keep 10 Dec". Recorded as E11 in `docs/ACCESS-MODEL.md`. `EMAIL_LAST_DATE` is not set on Render, so the default `2026-12-10` applies.
- What it means: the lock on the launcher begins only once the sending mailbox works. If Ahmer sets the mailbox on or after 11 Dec, every login with no confirmed email is stopped at the launcher at once. The apps' own addresses stay open until `EMAIL_GATE=enforce` is set.
- Ahmer's list for email (nothing in the code changes): (1) on Render, set `MAIL_TRANSPORT` (a van.com.pk mailbox, SMTP port 465 or 587; Render blocks port 25 on every plan) and `MAIL_FROM`. (2) In the Render log, see "Platform email: the sending mailbox answered. Email is on." (3) Test on himself: add his email on Your page, open the link, check that it is not in spam. (4) Every login has its own van.com.pk or vgreen.com.pk mailbox; People and access shows who has none.
- Files changed: `docs/ACCESS-MODEL.md` (E11) and this file. Nothing under `apps/`. No code.
- Next: the sending mailbox on Render (Ahmer), ideally before 10 Dec; later, the timing of `EMAIL_GATE=enforce`.

## 6 Dec 2026 — Session close: where things stand, the artifacts, and the next session's agenda (MODULE: PLATFORM) — NOT PUSHED (this entry only)

**Where things stand (checked 6 Dec 2026)**
- Branch `main`, in step with `origin/main` at `c588814` ("migrations"). Everything from 5 Dec is pushed except this entry.
- Production, as Tahir reported: P001, P002, P003 and P004 are all run. P004 takes effect on 10 Dec 2026 (everyone chooses a new password once). Email stays switched off until the sending mailbox works (see the seventh entry of 5 Dec, Ahmer's 4-step list).
- Last date to confirm the company email: 10 Dec 2026, kept by Tahir (ruling E11, `docs/ACCESS-MODEL.md`).
- Local: XAMPP MySQL (`van_platform`). The throwaway copy `van_p003_test` was dropped on 5 Dec. Local `van_platform` is an old copy with none of the P001 tables (entry of 5 Dec, first): tests run on a throwaway copy only.

**The artifacts (read the live one, never a local copy)**
- **"VAN Systems Access Design"**: https://claude.ai/artifact/1kksMRWTayjpmxRCx16MdD (slug `061c044d-c668-4b7d-8c0c-494eed5972ec`). Live version on 6 Dec: `1796495701-914a`. It is **public** (anyone with the link), so it never carries passwords, tokens, contacts, or a list of security gaps with file and line.
  - What it is: the design of users, roles and access for every app on the platform (options A to C, scope, duties, the gaps found in O2S and C2M), written on 5 Dec from the IAM study (entry "Study for a central identity and access service", 5 Dec).
  - Ahmer (CTO) is refining it. **Rule (Tahir, 5 Dec):** no role page, no `docs/IAM-DESIGN.md` and no access database work until Tahir says Ahmer has finalised it. Then read the live page and all its comment threads first, and build from what it says.
  - Changed on 5 Dec: its C2M line under "To confirm" now gives the result of the full C2M audit check (every C2M action that changes business data writes an audit row in the same save; 156 audit calls; 3 small exceptions: marking notices as seen, the public price link's code when C2M first creates it, a Company settings change waiting for the COO). Still open there: whether those 3 should also write an audit row. The check was a code read only. No C2M file was changed.
  - Tahir's 7 comment threads, all on "To confirm" (each has 1 reply). For the next session to take up:
    1. Scope levels: Tahir: "company, plant, head office, department level, warehouse, and authority and approval level". Open: is head office its own level, and is the approval level kept apart from scope?
    2. Read the company ERP for a deeper understanding ("everyone in VAN will use this system"); his sentence was cut off after "also read the". Needs ERP access (exports or a read-only user). ERP analysis stays out of git (folder `ERP/` at the root).
    3. HRMS becomes the source of people: policy centre, attendance, payroll computation, HR data. Read the Dropbox HR folder and today's HR system (needs access).
    4. A second person to approve an access change: best practice, kept simple now, possible later by how sensitive the role is.
    5. Option C (an identity product): Tahir asked "what it means?". Explain it in plain words.
    6. How many O2S roles exist today: "check now". Needs Tahir to read People and access, or his OK for a read-only look at production.
    7. "Do the full check" on C2M's audit: done, see above. The thread has not been answered or resolved.
- Other artifacts of the same days (O2S design options, VGreen and so on) belong to other work and are not listed here.

**Next session (Tahir, 6 Dec 2026): what we will discuss**
1. **Database.** The access tables for every app (users, roles, rights, assignments with scope and dates), local first, in `migrations/` as P005 and on. Starting point: the 4 points from the IAM study, still not ruled: (1) the platform stores every app's roles, rights and assignments in one set of tables; (2) a person may hold several roles, with rules against bad pairs; (3) an assignment carries scope and dates; (4) every new app checks on the server from day 1, and O2S moves later as its own piece. Then write `docs/IAM-DESIGN.md`.
2. **Security.** Tahir named it, so this is platform work (CLAUDE.md §2A, point 5). Starting point: `docs/SECURITY-REGISTER.md` (S-01 to S-27). The open items that touch access most: S-01, S-05 and S-18 (O2S decides rights in the browser), S-26 (close when "New password due" reads 0), S-27 (2 O2S routes set a password without the rule). Also still open: when to set `EMAIL_GATE=enforce`.
3. **Building and managing Claude API agents on the platform.** Nothing exists yet: no Anthropic package in `package.json` and no Claude API code in the repo (checked 6 Dec). Questions to settle before any build, with drawn options first (design options before build):
   - What the agents are for, and which app's data each may read or change.
   - How they run. Options as Anthropic names them: (a) the Claude API (Messages API) with tools, the loop run by our Node server on Render; (b) Claude Managed Agents (beta): Anthropic runs the loop and a sandbox, our server starts sessions; (c) the Claude Agent SDK, run on our own server.
   - An agent as a user of the platform: its own login or service identity, its own role and scope, every action it takes in the access log, and a person who approves what it may do. This is the "keys for outside systems" gap from the IAM study.
   - Where the API key lives (a Render setting only, never in git or chat), which model, the monthly cost limit, and who can switch an agent off.
4. **Users and roles.** The role page and the redesign of People and access (several roles per person, duties, scope, conflict rules). Waits for Ahmer's final artifact (rule above).

**Still open, for Tahir or Ahmer**
- The sending mailbox on Render (`MAIL_TRANSPORT`, `MAIL_FROM`), ideally before 10 Dec.
- Access to the ERP, the Dropbox HR folder and the HRMS, for threads 2 and 3.
- The O2S role count (thread 6).
- Whether C2M's 3 exceptions should write an audit row (a C2M decision; record it in `apps/c2m/OP-HANDOFF-C2M.md` when taken).

- Files changed: this file only.

## 7 Dec 2026, MODULE: PLATFORM (piece 3 of 3 of Preview as; C2M D-233 and O2S D-400 before it)
- Tahir asked for a way to see other people's screens (a check could sign in only as him). Design page "Preview as: design" (published artifact, v2), his rulings by multiple choice: read only; System Administrator only; C2M and O2S; 30 minutes; log only; the button on the People and access row; a role nobody holds too; option 2, inside each app (no pass in the person's name, the sign-in code not touched).
- Built: launcher.html (PREVIEW_APPS; a "Preview as" section on a person, a button per app the person holds a role in; "Preview <app> as this role" in Roles by app; the history sentence for action preview). docs/ACCESS-MODEL.md, new section. tests/preview-as.test.js (10; 8 fail on the code before). launcher-mypage 14 of 14, password-rule 14 of 14. Not run: people-access, email-reset, password-force (they need a throwaway copy of the database; the platform's server.js is changed only by the O2S route, which they do not touch).
- The apps: C2M (apps/c2m/OP-HANDOFF-C2M.md, D-233, suite 1,639 pass) and O2S (apps/o2s/OP-HANDOFF-O2S.md, build 2026-12-07a, D-400, suite 17,456 pass). server.js has 1 new O2S route, POST /api/o2s/preview.
- NOT PUSHED. Next: 1 independent review over the 3 pieces, then Tahir pushes all together; then a live check (Tahir previews Himayat in C2M and O2S).
- Review round 1 (code, data safety, workflow and screens; 3 independent agents): no save in anyone's name, the sign-in safe. Fixed: O2S failed or ended preview fell into the administrator's own writable O2S; false "Nothing is saved" at the start of role previews; sign-in refused inside an O2S preview tab; a stopped save's message covered; the band scrolled away (now a red frame and a badge); an administrator without an O2S role could not preview O2S; C2M draft previews refused; launcher: no button for himself, switched-off and unsaved changes named, the words; Activity leaves previews out (server.js /api/platform/activity, WHERE action <> 'preview'). Tests now: platform preview-as 12; C2M 1,647 pass (routes-233 24, page-233 27); O2S 17,470 pass (preview1207a 61; accessmoved and notify16c pins moved).
- Review round 2 and a last delta check: "safe to push". Activity now shows role previews (a role has no history), not person previews. tests/preview-as 12. NOT PUSHED; commit as 3 pieces (see the RESUME HERE in apps/c2m/OP-HANDOFF-C2M.md and apps/o2s/OP-HANDOFF-O2S.md). Not run here: people-access, email-reset, password-force (they need a throwaway copy of the database).

## 7 Dec 2026, MODULE: PLATFORM: the access control artifacts, linked (NOT PUSHED; this entry only)
- Tahir asked (7 Dec, 20:01) that the access control development work link its artifact, so the next session finds it.
- **"Preview as: design"**: https://claude.ai/artifact/JcmJjGYCGhTKhetyD4hXBQ (slug `8ea9b189-bd62-410a-a67b-d92453db9003`, live version `1796630811-d389`, last changed 7 Dec 2026). The design behind the 7 Dec "Preview as" entry above (read only, System Administrator only, 30 minutes, log only). It is in no claude.ai folder.
- **"VAN Systems Access Design"**: link already in the 6 Dec session-close entry above (https://claude.ai/artifact/1kksMRWTayjpmxRCx16MdD). On 7 Dec the artifact tools of a PD session could not open it ("not found"); it may belong to another surface or account. Check it from the Cowork session that made it.
- PD artifacts are not platform work. They are registered in E:\PD\Start Here\PD Handoff 6 Dec 2026.md, section 9, and kept in the claude.ai folder "VAN Systems".
- Files changed: this file only. The uncommitted C2M changes in the working tree belong to another session and were not touched.
- Correction, 7 Dec 2026 (20:09): on Tahir's word, "Preview as: design" now sits in the claude.ai artifact folder "VAN Systems" (https://claude.ai/artifacts?folder=49b70b59-3f46-4384-a1c9-49f4eb5a8dba). This replaces "It is in no claude.ai folder" in the entry above.

## 8 Dec 2026, MODULE: PLATFORM: the access control model for every app, 3 options drawn, B recommended (NOT BUILT; this entry only)

- Asked (Tahir, 8 Dec 2026), in his words: "Beofre we build option 3 which is my take, we need to stegrheted the foudnatrion of platform ... lets first workon the access control model of the all apps since this will become a centeral management system for van all apps and ERP in future to a weakness of plaform or ill planned next app will make user, controls, data, secuuity, intergity, confidentiality availability a night mare." Option 3 is option C of the master data strategy (`apps/c2m/OP-HANDOFF-C2M.md`, entries of 8 Dec 14:34 and after); it waits for this work.
- The session moved from MODULE: C2M to MODULE: PLATFORM for this. Nothing was edited outside this file and the C2M handoff.
- **Ahmer's "VAN Systems Access Design" could not be read.** `get_artifact` and `read_comments` say "not found"; the frame address answers 403; in Tahir's Chrome the claude.ai link shows "Page not found" while signed in as Tahir. It may be in Ahmer's account or another workspace. The rule of 5 Dec stands: no role page, no `docs/IAM-DESIGN.md`, no access database work until it is read. The new page says nothing on it overrules Ahmer's page.
- Read (code and documents, 8 Dec 2026): `server.js` (token: 30 days, carries the O2S role, not tied to the password; `user_module_roles` primary key username plus module, so 1 role per person per app; `isPlatformAdmin`; `accessAdmin`; `roleCatalogue`; `/api/state` checks only the sign-in), `apps/c2m/c2m-routes.js` (`c2mAuth` reads the role from `user_module_roles` on every request; `can()` on every route; rights in `c2m_role.actions_json`), `docs/ACCESS-MODEL.md`, `docs/ROLES-DESIGN.md`, the register's headings, this file's entries of 5 to 7 Dec. Comments on the earlier pages: "Access Fixes 3 Nov" (4 threads of Tahir, O2S grants for named people, not model level); "Platform Access Flow" and "VAN Systems Access Model": none.
- **Published:** "Access Control: One Model for Every App", https://claude.ai/artifact/9mnagdQqnbrNyZaymNDgoC (slug `4709ecdf-f5e0-4dae-9b4f-8274428a3323`, version `1796729054-6763`, private to Tahir). Checked in Chrome: all 6 diagrams draw. Contents: today's picture; the 9 parts of a full model with today and the gap; options A (keep the 28 Oct split, add place and dates to the platform table), B (the platform holds rights, roles, assignments with place and dates, approval limits, conflict rules, reviews; each app asks 1 question on the server; RECOMMENDED), C (a ready-made identity system, Keycloak named as 1 open-source example); a comparison table; the B model as a data diagram (person, login with kind person, agent or outside system, place with levels company, head office, plant, department, warehouse, app, right, role, role right with approval limit, assignment with dates, given by, approved by, reason, conflict rule, review, access log); 9 rules; 6 stages (0 rulings and Ahmer's page; 1 platform tables and the check, filled from today's data, apps unchanged, daily comparison to 0; 2 C2M asks the platform, with the collaborator's agreement; 3 new apps from day 1, including the product register; 4 O2S checks its saves on the server, then asks the platform; 5 several roles, places, dates, conflict rules, reviews, agent logins, HRMS, shorter sign-ins); what it protects; 10 points to confirm.
- Numbers on the page from earlier reads, not recounted today: 23 logins (5 Dec), 2 System Administrators (5 Dec), O2S about 39 rights and C2M 51 actions (IAM study of 5 Dec; ROLES-DESIGN of 28 Oct said 33 and 48).
- Open for Tahir: Ahmer's page (finished? shared?); A, B or C (B replaces point 5 of the 28 Oct ruling); several roles per person; whether head office is its own level and approval limits are amounts per right; which roles need a second approver; review frequency; ERP built here or bought; HRMS timing and access; C2M only with the collaborator's agreement.
- Files changed: this file (and, as the C2M close, `apps/c2m/OP-HANDOFF-C2M.md`). NOT PUSHED.
- Next: Tahir's rulings; then read Ahmer's page; then stage 1 starts with `docs/IAM-DESIGN.md` and the P005 migration, local first.
- Ruling (Tahir, 8 Dec 2026, comment on the page, in his words): "We have to build our own ERP with our own coding and writting, we migt use best practices to code, documenration flowcharts from the refern ceworld best rpacties and eixsting ERP BUT NOTHING TO BE BOUGH FROM OUTSIDE". Page changed the same day (version `1796729367-a248`): point 7 of To confirm marked ruled; option C set aside (it takes a product from outside); a comparison row for the ruling; the standard sign-in door, if HRMS needs it, is to be written by VAN. A/B still open.
- **"VAN Systems Access Design" found deleted, and recovered from this computer (8 Dec 2026, Tahir asked).** Not in the claude.ai list, the "VAN Systems" folder or a search; the link answers "Page not found". The Cowork session that made it (`4c578753-b438-46d8-afd4-4d9401a80bbf`) was deleted on 5 Dec 2026 at 19:06 UTC (marker `deleted_4c578753...` and `.desktop-released.json`, reason "delete"); its last version `1796495701-914a` is from about 18:35 UTC that day. That the page went with the session is likely from the timing, not confirmed. The Claude app's own web cache still held 3 versions of the page (`1796471855-a032`, `1796494310-3ff8`, `1796495701-914a`); they were decompressed, read only, to the session scratchpad `recovered/` (temporary). The page was also installed as a Windows app on 5 Dec (Start menu and desktop). The comment threads are not in the cache and are lost; Tahir's answers in them are recorded in the 6 Dec entry above and in `VAN Systems Access Design Handoff 6 Dec 2026.md` (repo root).
- What the recovered page says, in short: today's picture (as on the new page); 8 ERP gaps; references (NIST RBAC, Dynamics 365, Oracle Fusion, SAP S/4HANA, Odoo, ERPNext); a model of person, login, assignment (job role, scope, start and end date), job role built from duties built from permissions, each app declaring its permissions, conflict rules on duties, 1 check on the server; 4 decisions (platform stores every app's roles; several roles; scope and dates; server check, O2S later); where the service runs: A part of the platform (recommended), B own separate service, C identity product. It matches option B of the new page; it adds the duty layer, which the new page lacks.- **1 page for platform design, with tabs (Tahir, 8 Dec 2026: "we should only keep one artifacts for this access control purpose and make tabs within it for other work, like transfering master data to plaform").** The Access Control artifact was renamed "VAN Platform: Access Control and Master Data" (same link, https://claude.ai/artifact/9mnagdQqnbrNyZaymNDgoC, version `1796731007-0468`). Tabs: Access control (8 Dec, current; now with the duty layer from the 5 Dec page: role made of duties, duty made of rights, conflict rules on duties, and "part of the platform, can be split out later"); Access design (the recovered 5 Dec page, text unchanged, with a note of how it was recovered and Tahir's answers from its lost threads); Master data (the 8 Dec strategy, with a note that option C is chosen and waits for the access model); Product names (the 8 Dec page). Links `#access`, `#design`, `#master`, `#names` open a tab. Checked in Chrome: all 4 tabs and their 18 diagrams draw. The earlier pages "Master Data: One Source in Stages" and "Product Names: One Source" still exist (the second holds Tahir's 5 answered comment threads); not deleted, waiting for Tahir. New platform design work goes into this page as a new tab, not a new artifact.- Deleted on Tahir's word (8 Dec 2026, "Yes, delete both"): the artifacts "Master Data: One Source in Stages" (`084f2c06-0709-4a9c-9fef-bcfe43d116c2`) and "Product Names: One Source" (`ff5774c9-1ed6-43c2-982a-ab30c43a34f7`), with the latter's 5 comment threads. Their content is in the tabs Master data and Product names of the 1 platform page. Links to them in older handoff entries (C2M, 8 Dec) no longer open.
- **Ruling (Tahir, 8 Dec 2026): "B, platform holds it".** The platform will hold every app's rights, roles and assignments; it replaces point 5 of the 28 Oct ruling. Recorded in `docs/ACCESS-MODEL.md` (new last section, with the ERP ruling and the open points) and `docs/ROLES-DESIGN.md` §1 point 5 (marked replaced). Page updated (version `1796732478-5541`): B marked chosen, To confirm point 2 ruled, stage 0 says what is still to rule. Nothing built. Next, still open: whether Ahmer's review must finish first; then stage 1 (`docs/IAM-DESIGN.md` and migration P005, local first) after the open points are ruled. Files changed by this session in PLATFORM: `docs/ACCESS-MODEL.md`, `docs/ROLES-DESIGN.md`, this file. NOT PUSHED.
- **Ruling (Tahir, 8 Dec 2026): "Yes, wait for Ahmer".** Stage 1 (`docs/IAM-DESIGN.md`, migration P005, any access table or role page) does not start until Ahmer (CTO) has reviewed the design page "VAN Platform: Access Control and Master Data" and Tahir says so. The page is private to Tahir: Tahir shares it with Ahmer from the page's Share button (Claude cannot change sharing). When Tahir says the review is done: read the live page and every comment thread first, then rule the open points, then stage 1. Recorded in `docs/ACCESS-MODEL.md`, last section. NOT PUSHED.
- **Backup copy of the design page (Tahir, 9 Dec 2026: "Yes, save a copy").** `docs/design/VAN-Platform-Access-Control-and-Master-Data.html`: the whole page with its 4 tabs, as published at version `1796732478-5541`; it opens in any browser (the diagrams need the internet for Mermaid). Why: Ahmer's 5 Dec page most likely disappeared when its chat was deleted, and the live page was made in this chat. If the live page is changed later, save a fresh copy here. Checked: no password, token or contact in it. Note: the GitHub repository answered 200 to an unsigned request on 9 Dec 2026 (still public, register S-07); the page names O2S's open access gaps in plain words, as the register already does. NOT PUSHED.


## 21 Dec 2026, MODULE: PLATFORM: the platform findings of the code audit of 17 Dec 2026 (NOT PUSHED)

Started by the session that ran C2M's D-240/D-241 (pushed as d9dcfb2); the O2S findings are being fixed in their own session at the same time. Source: the audit answer in transcript e96b7089 (items 6 and 15, and the security list). Tahir ruled 2 questions on 21 Dec 2026: "Refuse rename" and "Refuse, switch off".

**Files changed:** `server.js`, `launcher.html` (the new-login form's username check), `tests/audit17-platform.test.js` (new), `tests/people-access.test.js`, `docs/ACCESS-MODEL.md` (section "Login names are fixed; deleting a login is refused"), `docs/SECURITY-REGISTER.md` (S-29 to S-31), this entry. No migration.

**Built:**
1. `PUT /api/users/:username` refuses a username change (400, says to make a new login, give it its roles, price lists and email again, and switch the old one off). Name, role and password changes work as before; a role change is still logged. Audit item 6: a rename left C2M grants and saved reports, O2S alerts, the history and the switch-off under the old name.
2. `DELETE /api/users/:username` answers 410: switch the login off on People and access. `store.renameUser` and `store.delUser` are taken out, so nothing in the server can rename or delete a login.
3. 1 username rule (`USERNAME_OK`: a-z 0-9 . _ -, 2 to 60, not dots alone) on People and access (server and launcher form) and on O2S's add-user route, which before took any username.
4. `parseMysqlUrl`: a password with @ is read whole (to the last @; nothing decoded, so working addresses read as before; checked on 11 address forms by the reviewer).
5. Startup: a database that cannot be reached ends the server with "Server not started: <code> (<message>)" and exit 1. A busy port still shows Node's own trace (not changed).

**Tests:** `tests/audit17-platform.test.js` 23 of 23 (failed on the old code; note: on the OLD code its add-user calls write 5 test logins to the gitignored `data/auth.json`; they were removed by hand). No-database platform tests all pass (password-rule 14, launcher-mypage 14, c2m-mount 25, notify-mount 15, pd-removed 17, preview-as 12). On a throwaway copy of local van_platform (`van_t17_throwaway`, made, P001 applied to it only, then dropped; MySQL started for this and stopped after): people-access 21 of 23 (the 2 roles-service tests need the O2S and C2M role tables the local database does not have; same result without this change's routes involved), email-reset 21 of 21, password-force 14 of 14. Found on the way: local `van_platform` does not have P001's tables (`platform_people`, `platform_access_log`) although §3.0 of CLAUDE.md says it was applied on 28 Sept, and still has the `pd_*` tables (P002 not applied locally). Not changed; for Tahir to decide.

**Independent review (2 reviewers, 21 Dec 2026): Push, but know this.** Fixed after it: the dot-only usernames, the unused store functions, the message naming what must be set again, the upper limit on People and access, an outdated comment at People and access, S-29 moved to Closed items, a role change through PUT pinned by a test. Left: (a) `apps/o2s/tests/signin1205a.test.js` line 157 now fails (it looks for `store.renameUser(`; should look for `store.putUser(`), and O2S's System Documentation (api.json API-08 and API-09, access.json ~864, dataflows.json ~97) still describes rename and delete: both are O2S files, sent to the O2S session [O2S findings of the 17 Dec 2026 code audit] on 21 Dec; (b) a misspelt username can now only be replaced (new login, old one switched off); (c) in local-file mode (development only) a login can no longer be removed at all.

**Security (recorded, not fixed, per §2A):** S-29 closed by the rename refusal; S-30 (switch-off list fails open at boot) and S-31 (crafted sign-in header shows the error page with file paths) open for the security department.

**Not done here:** audit item 11 (`POST /api/state` after a refused save) is O2S's route and was left to the O2S session.

**Next:** Tahir pushes when ready (with the O2S session's fix of signin1205a line 157, or that 1 O2S check stays red). After deploy: nothing to check on screen; People and access's Add a person refuses a login name over 60 characters or of dots alone. NOT PUSHED.

Update, same day: point (a) under "Left" is done by the O2S session (its D-438): `apps/o2s/tests/signin1205a.test.js` now checks `store.putUser(` and passes 103 of 103 against this server.js (checked here); O2S's System Documentation (API-07, API-08, API-09, access.json, dataflows.json) is updated. Both changes are in O2S's files, to be pushed with this one.

## 27 Dec 2026, MODULE: PLATFORM: Ahmer's master data list read; recipes, prices, rates and assay stay in C2M (RULING ONLY, NOTHING BUILT)

- Tahir gave Ahmer's page "VAN Platform: Master Data List" (24 Dec 2026, 13 lists, 7 questions). Read against the 8 Dec design and the code.
- **Ruling (Tahir, 27 Dec 2026): "Stay in C2M"** for recipes, price lists, rates and assay (his lists 5, 7, 8, 9); the platform serves them. Recorded in `docs/PLATFORM-DESIGN.md`, last section, with what is still open.
- Found: O2S keeps its own holiday list (`masters.holidays`, for complaints), which the page does not show; C2M's customers already carry their O2S spellings (`c2m_customer.o2s_names`); O2S takes raw material recipes from C2M since 24 Dec; O2S's dashboard still shows "Value of loss, cost"; places are on no list. No record found of Ahmer's review of the access design, which stage 1 waits for.
- For C2M (its own session): D-242's line "all master data moves to the platform" needs a dated note pointing to this ruling.
- Files changed: `docs/PLATFORM-DESIGN.md`, this entry. No code, no migration. NOT PUSHED.
- Next: Tahir on the 9 lists; then stage 0, matching products and customers by hand from live data (read only).


## 27 Dec 2026 (later), MODULE: PLATFORM: the long-term view, drafted as a new tab (NOT PUBLISHED, NOT PUSHED, nothing built)

- Asked (Tahir, 27 Dec 2026): look at all artifacts and earlier platform, access and master data discussions, and take a long-term view of the platform as the backbone of VAN's modular apps and agentic ERP: system, security, data, API, integrations, structure, schema, design, efficiency, decision making; "no hurry".
- Read: 18 artifact pages with their comments, `docs/`, the PD, Nigehbaan and other app records, the code, and Tahir's typed messages in the transcripts still on disk (17 Oct to 27 Dec 2026; the older chats are gone, so older rulings come from written records).
- Made: `docs/design/VAN-Platform-Design-DRAFT-27-Dec-2026.html`, a copy of the 1 design page with a new first tab "Long-term view". The live page (version 1796732478-5541) is unchanged; it is public, so publishing waits for Tahir's word.
- The tab suggests: 9 shared services under every app (people and access, master lists, approvals, record of events, documents, messages, connections, agent service, calculation tool); a rule and a first step for each of the 10 areas; 3 agent levels and a short "never" list; 5 stages that end by a test, not a date; 6 places where the record disagrees; 8 decisions. All marked as suggestions. Nothing in it is ruled by being there.
- 3 changes it suggests to the access plan of 8 Dec: O2S's server check starts in the foundation; agent logins come before the first agent; O2S answers C2M's questions before any O2S record moves (C2M reads `app_state` whole, `apps/c2m/c2m-o2s.js`).
- The "never" list narrows Tahir's PD ruling of 6 Dec (agent rules are set per role, no fixed "never block"), so it needs his ruling.
- Also fixed in the draft: diagram labels cut at the end (the font loaded after the drawing) and the page scrolling sideways on every tab.
- Checked: all 21 diagrams draw on 5 tabs; no sideways scroll at desktop and phone width; 1 independent review, 15 points, corrected; the corrected text had no second review.
- Next: Tahir rules decision 1 (are the 9 services the backbone); then publish the tab if he agrees; then Ahmer's review of the access model, still not on record.
- Files changed: the draft above and this file.

## 27 Dec 2026 (third entry), MODULE: PLATFORM: the 9 services tested against world practice; draft is now version 2 (NOT PUBLISHED, NOT PUSHED, nothing built)

- Asked (Tahir, 27 Dec 2026): test the 9 shared services against the best ERP architectures, frameworks and research, and say if the foundation is right.
- Result: half right. 7 of the 9 stand. Record of events becomes 2 (audit trail, business events). The calculation tool stays a shared tool of product development and QMS (ruling 40) and leaves the list. Added: company settings, reports, timed jobs. That makes 12 services. **Missing altogether: a common core** (production record, stock ledger, accounting rules, general ledger), which SAP, Oracle, Dynamics 365, ERPNext and Odoo all have in some form.
- Evidence: makers' documents (23 claims confirmed, 2 refuted, by 3 checks each); the services one by one and the in-house research by 2 separate readings; FBR Sales Tax General Order 01 of 2026 read in full (licensed integrator; 72 hours to correct an invoice). Build order and the shape are reasoning, not proven by a source. ISA-95 itself, Gartner's report and most study full texts were not read (abstracts only).
- Suggested, needs Tahir's word: today's ledger stays official until the end and an own ledger comes last. This narrows his ruling of 8 Dec (VAN builds its own ERP) and is shown so on the page (decision 10). Also new: decision 9 (a second person who can run and restore the system) and 11 (which app owns the production record).
- Draft changed: `docs/design/VAN-Platform-Design-DRAFT-27-Dec-2026.html`, tab "Long-term view", now 11 decisions, with a sources section. It replaces the "9 services" and "8 decisions" of the entry above.
- Checked: 1 independent review of version 2 (11 points; 1 not upheld, on the 2007 study; the rest corrected); the corrected text had no second review. 3 diagrams of the tab draw; no sideways scroll on desktop, and on phone width before the last text corrections.
- Next: Tahir on decision 1 (12 services and 1 common core), then publishing.
- Files changed: the draft and this file.

## 27 Dec 2026 (fourth entry), MODULE: PLATFORM: the long-term view tested against a full finance system; draft is now version 3 (NOT PUBLISHED, NOT PUSHED, nothing built)

- **Goal stated by Tahir, 27 Dec 2026:** HR does salary, advance, loan, deduction and tax, and all of it ends as entries in the accounts. VAN will in the end have its own full accounting (GL) app: accounting, reporting, budgeting, auditing, approval of transactions, purchase, sale, stock, BOM, production. He has not decided if it is 1 module or several. The platform must be able to host it. This settles that VAN's own ledger is a goal; when it becomes official is open.
- He did not say yes or no to "12 shared services and 1 common core".
- Corrected in the draft: production is daily work, so it left the common core; "balances with customers, suppliers and employees" came in (advances and loans need it). The core is now accounting rules, stock ledger, balances, general ledger. The own ledger is built early in stage 4 and runs beside today's system, not last as the third entry said.
- Suggested, not ruled: 3 new apps (Purchase, Stores, Finance) on the core; HR and payroll stays its own app and sends totals; BOM is C2M's recipe and packing bill; no production app at first (batch in O2S, material in Stores, recipe in C2M); 8 things to fix in the design now; decisions 10, 11 and 12 (12: VAN and VGreen, 1 system with 2 sets of books).
- Found: O2S already has the raw material request, CFO approval and receipt (PF-04, and an older path with GRN); whether they move to Purchase is not ruled.
- Evidence: Microsoft, ERPNext, Frappe HR and Oracle documents, read by a helper; SAP and Odoo not read for this part. Pakistan payroll and tax rules, and the HRMS code, not read.
- Checked: 1 independent review of version 3 (13 points, corrected); the corrected text had no second review.
- Files changed: the draft and this file.

## 27 Dec 2026 (fifth entry), MODULE: PLATFORM: RULING, several finance apps on 1 common core; the core designed on paper (NOT PUBLISHED, NOT PUSHED, nothing built)

- **Ruling (Tahir, 27 Dec 2026): "Several, 1 core".** Several apps on 1 common core, not 1 large ERP app. Recorded in `docs/PLATFORM-DESIGN.md`, last section. That the apps are Purchase, Stores and Finance is suggested, not ruled.
- New tab "Common core" in `docs/design/VAN-Platform-Design-DRAFT-27-Dec-2026.html`: how work becomes an entry, 6 checks, 7 records (account, accounting rule, month, entry, entry line, stock line, budget line), and 1 advance, 1 purchase and 1 batch followed to the accounts (13 entries, balance checked by script, made-up amounts). 6 questions for Tahir and Finance.
- Read from code, not live data: O2S has no record of material or bags used by a batch (by ruling), no supplier, price or received quantity on a receipt, no company or plant on any record; products are joined by brand name; the invoice mark holds the number, not the amount. "Start new financial year" (`startNewYearClean` in `apps/o2s/o2s.html`) deletes orders, shipments, batches and history from the live data, keeps a downloaded snapshot, and restarts DC numbers.
- **For O2S (its own session, not done here):** before 1 Jul 2027, decide how past years are kept and make document numbers unique across years. Company and plant on each record, and fixed product numbers, can also start before any finance app.
- Checked: 1 independent accounting review (14 points and a list of open cases). Corrected, or listed under "To confirm" on the page; the corrected text had no second review. Finance and the auditor have not seen it.
- Files changed: the draft, `docs/PLATFORM-DESIGN.md`, this file.

## 27 Dec 2026 (sixth entry), MODULE: PLATFORM: 3 accounting rulings recorded; reading the current ERP waits for Tahir's sign-in (NOT PUBLISHED, NOT PUSHED)

- **Rulings (Tahir, 27 Dec 2026):** the stock costing method is a setting, average or others; a sale counts when the truck leaves; the CFO approves the list of accounts and 1 named person in Finance prepares it (person not named). Recorded in `docs/PLATFORM-DESIGN.md`, last section, and in the draft's "Common core" tab (example 3 changed: sale and cost entered at the gate, then the invoice).
- Read at source: Sales Tax Act to 30 June 2026, section 2(44): tax point is delivery or payment, whichever is earlier.
- He offered browser access to the current ERP, reading only. Its analysis stays in the private folder `ERP/`, never in git; the reading plan is there.
- Not taken as ruled: whether O2S keeps past years (his "and yes" may have meant only the ERP access).
- Files changed: the draft, `docs/PLATFORM-DESIGN.md`, this file.

## 27 Dec 2026 (seventh entry), MODULE: PLATFORM: the current ERP read for the common core (NOT PUBLISHED, NOT PUSHED)

- Tahir signed in; read only, nothing changed. The data and the analysis are in the private folder `ERP/discovery/` (files 05 and 06), never in git. No findings are repeated here.
- "Common core" tab corrected: material used by a batch, and supplier and price of a receipt, already exist in the current ERP under the same batch number, so they are taken over with their history; the tax on a sale is named FED or sales tax; petty cash expenses added to the cases not drawn yet.
- Files changed: the draft and this file.

## 27 Dec 2026 (eighth entry), MODULE: PLATFORM: 2 facts from Tahir put into the core design (NOT PUBLISHED, NOT PUSHED)

- Tax on sales changes with each Finance Act; today it is FED in sales tax mode. So a tax is a dated setting (name, rate, goods, from, to), never fixed in code.
- A purchase order is approved on paper by the Finance Manager, the CFO and the COO, against the material request raised in the ERP. ("Fincation manager" in his words; Finance Manager is not confirmed.) Suggested: the same 3 approve on screen.
- He also ruled: the ERP is read to understand, not to audit.
- Files changed: the draft, `docs/PLATFORM-DESIGN.md`, this file.

## 27 Dec 2026 (ninth entry), MODULE: PLATFORM: RULING, O2S keeps every past year (O2S's work, not done here; NOT PUSHED)

- **Ruling (Tahir, 27 Dec 2026): "Yes, keep them"**, on: should O2S keep every past year when a new financial year starts. Today `startNewYearClean` in `apps/o2s/o2s.html` clears orders, shipments, batches, stock and history from the live data and restarts document numbers.
- For O2S, in its own session, before 1 July 2027. Until then nobody presses "Start new financial year".
- Files changed: `docs/PLATFORM-DESIGN.md`, this file.

## 27 Dec 2026 (tenth entry), MODULE: PLATFORM: managers adding their team, self service and HR, drawn as a new tab (NOT PUBLISHED, NOT PUSHED)

- Asked by Tahir, 27 Dec: the platform as a self-service portal for staff; HR, today a separate app with its own login, to be rethought; a manager adds a team member and gives access to an app, or to an activity in it, inside his authorisation, under tight control; and a study of reference platforms.
- Read: the 26 Sept, 28 Oct, 5 Dec and 8 Dec rulings; the platform's code; the HRMS code in `E:\HRM` (read only, nothing changed; live system not read); published guides of Microsoft, Oracle, Workday, Salesforce, SailPoint, AWS, Google, Odoo, Frappe HR, NIST, OWASP and ARBAC97. SAP's own pages could not be opened; Saviynt and the ISO text were not read.
- New tab "People and teams" in the draft: 3 decisions with drawn options (6 diagrams), 9 limits on a manager, stand-in rules, HR link and what happens if HR's list fails, who owns which fact, self-service page, joining, moving and leaving, full list of controls with an order, 5 questions for the CTO.
- Suggested: 1 B (the manager gives ordinary access from a set list; sensitive access needs a second yes); 2 B (shared sign-in, and HR sends the list of people, no pay or private facts); 3 the platform's first page is the 1 door and HR's screens stay in HRMS.
- It would change 2 rulings and needs Tahir's yes: 28 Oct (only a System Administrator gives access) and 26 Sept (extra duties kept inside each app).
- Independent review: 15 points, taken in. No second review of the corrected text. Diagrams drawn at 1280 and 375 px before the corrections.
- Kept from 8 Dec: nothing of access is built before the CTO's review.
- Files changed: the draft, `docs/PLATFORM-DESIGN.md`, this file.

## 27 Dec 2026 (eleventh entry), MODULE: PLATFORM: RULING, a manager gives access from a set list (NOT BUILT, NOT PUSHED)

- **Ruling (Tahir, 27 Dec 2026): "Yes, set list"**, on: may managers give ordinary access from a set list, with a second yes for sensitive access. It replaces the "gives access" part of the 28 Oct ruling; extra duties (26 Sept, point 5) move to the platform with it. Recorded in `docs/ACCESS-MODEL.md`, last section, and marked in the draft.
- Open: decisions 2 (HR link) and 3 (self-service page); the 9 limits in detail; publishing the new tabs for the CTO's review.
- When publishing: revise the lines of the older Access control tab that belong in the security register, not on a public page.
- Files changed: `docs/ACCESS-MODEL.md`, `docs/PLATFORM-DESIGN.md`, the draft, this file.

## 27 Dec 2026 (twelfth entry), MODULE: PLATFORM: design page PUBLISHED for the CTO's review (REPO NOT PUSHED)

- Published on Tahir's word ("Yes, publish"): the page "VAN Platform: Access Control and Master Data", same link, https://claude.ai/artifact/9mnagdQqnbrNyZaymNDgoC, version `1798392012-21ae` (replaces `1796732478-5541`). 3 new tabs: Long-term view, Common core, People and teams. It is public.
- The older tabs Access control and Access design were reworded in part; the reasons are in `docs/SECURITY-REGISTER.md`. The page as it was stays in `docs/design/VAN-Platform-Access-Control-and-Master-Data.html`.
- What is published is `docs/design/VAN-Platform-Design-DRAFT-27-Dec-2026.html`, byte for byte. Checked before publishing: 7 tabs, 28 diagrams drawn, 0 sideways scroll. The page was not opened again at its public address.
- Next: Tahir holds the review with the CTO (tab People and teams, 5 questions) and gives the answers; then stage 1 of the access model may start (ruling of 8 Dec). Open for Tahir: HR link, self-service page, the 12 services.
- Files changed: the draft, `docs/SECURITY-REGISTER.md` (S-32), this file.

## 27 Dec 2026 (thirteenth entry), MODULE: PLATFORM: SESSION CLOSE. RESUME HERE (REPO NOT PUSHED SINCE `1045298`)

Tahir asked for a full handoff because he will close and delete this chat. This entry is enough to start from; the 12 entries above hold the detail.

**1. What we are building, in Tahir's words and rulings**
- The platform is the backbone of all VAN apps, and in the end VAN's own full ERP and accounting: general ledger, reporting, budgeting, auditing, approvals, purchase, sale, stock, BOM and production, with HR's salaries, advances, loans, deductions and tax ending there as entries. "No hurry"; take the long-term view.
- It is also to be a self-service door for staff. A manager adds team members and gives access inside set limits.

**2. Done today after the twelfth entry**
- The CTO's "Master Data List" page added to the design page as the 8th tab (`#lists`), his text word for word (checked by script), with a note on top: lists 5, 7, 8 and 9 stay in C2M; the rest is open. Asked by Tahir, who had already shared the link, so the link is the same.
- Published: https://claude.ai/artifact/9mnagdQqnbrNyZaymNDgoC, slug `4709ecdf-f5e0-4dae-9b4f-8274428a3323`, version `1798394426-00ee` (replaces `1798392012-21ae`). Public. On a phone the tab bar no longer stays on top.
- Checked before publishing on the local copy: 8 tabs, 29 of 29 diagrams drawn, no sideways scroll at 1024 px, and none on the new tab at 375 px. No independent review of the new tab. The public address was not opened.
- The CTO's own page (https://claude.ai/artifact/Jt8SaSxTret54jDAXYvwJU, version `1798093742-1698`, 24 Dec) was not changed and is still up. Its text now lives in the tab; new comments and changes belong in the tab.
- Written: `docs/PLATFORM-RESEARCH-2026-12-27.md` (all research, with sources and what was not read).
- Seen in the folder: the O2S change that keeps every year (build 2026-12-27g, O2S's own session) was there, not committed.

**3. Rulings in force (Tahir)**
| Date | Ruling |
|---|---|
| 8 Dec | The platform holds every app's rights, roles and assignments (B). VAN builds its own ERP in its own code. Stage 1 waits for the CTO's review and Tahir's word |
| 8 Dec | Master data option C: the platform is the 1 door, in 4 stages |
| 27 Dec | Recipes, price lists, rates and assay stay in C2M; the platform serves them |
| 27 Dec | Several finance apps on 1 common core |
| 27 Dec | Stock costing method is a setting. A sale counts when the truck leaves. The CFO approves the list of accounts, 1 named Finance person prepares it |
| 27 Dec | O2S keeps every past year |
| 27 Dec | A manager gives ordinary access from a set list; sensitive access needs a second yes |

**4. Not ruled; do not treat as decided**
- The 12 shared services as the backbone (asked twice, no direct answer).
- HR: suggested, HRMS stays, uses the platform's sign-in and sends a list of people without pay or private facts.
- Self-service page: suggested, the platform is the first door; leave and attendance stay in HRMS.
- The CTO's 9 lists for the platform, and a 14th, places. What a customer is. Who owns each list.
- The 9 limits on a manager, stand-ins, what is sensitive, review every 6 months, which managers get a list.
- Purchase, Stores and Finance as the new apps; VAN and VGreen as 1 system with 2 sets of books; starting costing method; loss; stock below 0.
- The Finance person's name; whether "fincation manager" means Finance Manager.

**5. Next, in the order suggested to Tahir (his choice, nothing started)**
1. The 1-page rules for new apps, before the next app joins. Dates in our records: C2L on the launcher 27 Dec 2026, Nigehbaan 22 Jan 2027; not checked again.
2. Read-only comparison of products between O2S and C2M (stage 0).
3. The CTO's review: tab People and teams (5 questions) and tab Access control. Tahir shares the page with him. Before touching the page, read the live version and all comments; he may have changed it.
4. Record his answers here and in `docs/ACCESS-MODEL.md`; then, on Tahir's word, stage 1: `docs/IAM-DESIGN.md` and migration P005, local first.

**6. Carried over for other apps (their own sessions)**
- **O2S yearly store, stage 2, planned and not built.** Kept here because the plan was only in a chat's notes folder. It needs Tahir's yes to 1 new table and 1 new server part.
  1. Number marks: O2S remembers the highest DC, gate pass, sample and complaint number, before anything moves.
  2. Table `o2s_year_store` (migration O003, adds only): year, kind, record id, record, moved_at, rev; unique on kind and id.
  3. `apps/o2s/yearstore-routes.js`: signed-in reading and the yearly move, never an edit; mounted by 1 guarded line.
  4. The move, for a year closed at least 3 months, in 1 transaction on a known rev: copy, read back, compare, then take out of `app_state`. Only finished orders whose trucks, batches, packing runs and lab reports nothing open still uses. `o2s-statesafe.js` must know the move, and an old open tab must not bring records back.
  5. Readers: past-year screen, batch trace, old complaints, reprints, "PO already entered", used batch numbers. 6. Logs older than 90 days go the same way.
  - Test with it: C2M's pull deletes PO lines, trucks and production O2S no longer holds (`c2m-o2s.js` lines 175, 188, 189), so C2M changes first; the lab report check on van.com.pk reads 1 year at a time. First move about 1 Oct 2027 (day not confirmed). The 25 MB save limit is reached about mid-2028 (estimate).
- **O2S:** company and plant on each record, and fixed product numbers, can start before any finance app.
- **C2M:** D-242 needs a dated note pointing to the ruling "Stay in C2M".
- **HRMS (another developer):** a named line manager for each person, a leaving date, real moves, a list of positions.

**7. How to work on the design page again**
- Read the live page and its comments first. Edit `docs/design/VAN-Platform-Design-DRAFT-27-Dec-2026.html` directly (it has mixed line endings; keep them), test every tab, then publish to the same slug with the live version as base. The build scripts were temporary and are not needed.
- 1 page with tabs, never a new page. It is public: no security findings, no findings from the current ERP, no private facts.
- **If the online page is deleted:** open the local file in a browser (diagrams need the internet), or publish it again. A new page gets a new link, so the CTO must be sent it.

**8. Not kept in this repo**
- The current ERP's analysis: private folder `ERP/`, on this computer only. Start at `ERP/README.md`.
- The chat itself, the helpers' full reports and the downloaded pages: findings and links are in the research file; the raw copies go when the chat and its temporary folder are deleted.

**Files changed since the twelfth entry:** the draft page, `docs/PLATFORM-RESEARCH-2026-12-27.md` (new), `docs/PLATFORM-DESIGN.md`, `OP-HANDOFF.md` (pointer), this file. No code, no migration. READY TO PUSH (NOT PUSHED).

## 27 Dec 2026 (fourteenth entry), MODULE: PLATFORM: after the close; 2 corrections to the thirteenth entry (NOT PUSHED)

The thirteenth entry stays the place to start. Changed since:
- **Pushed by Tahir:** commit `5111840` holds the thirteenth entry's files and the O2S build 2026-12-27g.
- **Section 8, raw records: now kept.** Tahir copied them to `E:\VAN-PLATFORM-ARCHIVE`, on this computer only, outside this repo: the full chat, `helpers`, `pages-and-sources`, `o2s-notes`. Compared byte for byte with the originals: 0 of 707 files missing or different; the chat file is complete up to the moment of copying. It may hold facts from the current ERP: never publish it.
- **Section 6, O2S yearly store: ON HOLD** until Tahir has spoken to the CTO (reported by the O2S session; not checked here). 1 base batch often serves many orders, so moving whole orders would spoil stock figures. 3 choices: A, details move and the record stays (its suggestion); B, whole orders move (the plan in section 6); C, only old history lines move. Current record: `apps/o2s/OP-HANDOFF-O2S.md`, last entry.
- Files changed: this file.

## 30 Dec 2026, MODULE: PLATFORM: the O2S page is no longer downloaded in full on every open (NOT PUSHED)

- **Cause:** the catch-all in `server.js` sent `apps/o2s/o2s.html` (about 6.5 MB, about 1.9 MB compressed) with `no-store`, so the browser kept no copy.
- **Change:** that one route now sends `Cache-Control: private, no-cache`. The browser keeps the page and asks on every open: unchanged answers 304, a new build 200. The launcher, Nigehbaan and every `/api/*` answer are as before.
- **Seen live before the change (30 Dec):** `/o2s` already carried an ETag and a Last-Modified of the same day, and passed Cloudflare uncached (`cf-cache-status: DYNAMIC`).
- **Tests:** new `tests/o2s-page-cache.test.js` (9 of 9; a copy of the repo in a temp folder, no database: 200, then 304, then a same-size new build gives 200, then 304). notify-mount 15, c2m-mount 25, pd-removed 17, launcher-mypage 14, password-rule 14, O2S buildid 12: all passed.
- **Not checked:** on a phone, or live after a push. The first open after each deploy still downloads the whole page.
- **Limit:** a phone that restores a closed tab, or the Back button, may show the kept copy without asking. O2S's own new-build check then offers the refresh.
- **For O2S (not edited here):** `apps/o2s/docs/System Documentation/api.json`, the catch-all entry, still says "sent with no-store"; it should say `private, no-cache` (30 Dec 2026), then run `build_sysdoc.py`.
- Files: `server.js`, `tests/o2s-page-cache.test.js` (new), `docs/ARCHITECTURE.md`, this file.

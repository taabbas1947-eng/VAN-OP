# CLAUDE.md — VAN Systems repo: how to work here

_Read this first, every session, before touching any file._

**New to this repo?** Read in this order: this file (§0, §1, §2, §2A, §3.0),
then `README.md`, then the last "RESUME HERE" entry of the handoff file for
the module you are working in (§4.1). `OP-HANDOFF.md` is the index.

**This repo is the platform** (Tahir, 1 Oct 2026). The platform is the base:
sign-in, the launcher, people and access, roles, the server and the deploy.
O2S, PD and every future app (QMS, CRMS, Nigehbaan, …) are **apps that run on
it**. The platform is not one of the apps: everything at the repo root belongs
to the platform; each app lives in its own folder. The single most common way
to cause damage here is to edit the wrong app's files because the session never
established which part it was in.

---

## 0. THE DECLARATION RULE (do this before anything else)

**Claude has no memory between sessions.** A new Cowork session starts blank —
it does not remember yesterday's module, decision, or half-finished change.
So the module cannot be remembered; it must be **declared and echoed** each time.

**Tahir opens every working session with one line:**

```
MODULE: PD
```
or
```
MODULE: O2S
```
or
```
MODULE: PLATFORM        (launcher, login, /api/me, access matrix)
```
or
```
MODULE: C2M        (Cost to Margin, apps/c2m/)
```

### 0.1 The shorthand — Tahir does not have to type "MODULE:"

Tahir works fast and types short. **The bare word is the declaration.** These
are all the same instruction and Claude treats them as binding:

| What Tahir types | What it means |
|---|---|
| `pd` · `PD` · "lets do pd" · "pd app" · "working on pd" | `MODULE: PD`: **PD was removed on 17 Oct 2026**; C2L replaces it. Ask Tahir which app he means |
| `o2s` · `O2S` · "the 2nd app" · "order to ship" | `MODULE: O2S` |
| `platform` · "launcher" · "login" · "the access matrix" | `MODULE: PLATFORM` |
| `c2m` · `C2M` · "lets do c2m" · "cost to margin" · "costing app" | `MODULE: C2M` |

The declaration **holds for the whole session** until Tahir names a different
one. He does not have to repeat it every message. Claude does not ask again
mid-session for something already declared.

**Claude must reply, before its first edit, with:**

1. the module it is working in,
2. the exact file list it is allowed to touch for that module,
3. the file list it must NOT touch,
4. `git status` + current branch.

If Tahir has not declared a module, **Claude asks — it does not guess.**
If a request would cross the boundary, Claude **stops and says so** rather than
quietly editing both sides.

### 0.2 Switching modules mid-session

Saying the other module's name switches modules. When that happens Claude must,
**before the next edit**:

1. state that the module changed, PD → O2S or the reverse,
2. report anything left unfinished in the module being left,
3. re-echo the new module's allowed and forbidden file lists.

**Never edit both modules in one change.** If a job genuinely needs both sides,
Claude splits it into two declared pieces and does them one after the other —
it does not quietly touch both and call it one task.

---

## 1. Module map — which files belong to whom

| Module | Owns these paths | Live at |
|---|---|---|
| **O2S** (Order to Ship) | **everything under `apps/o2s/`** — `o2s.html` (the app, ~18,900 lines), `tests/` · the O2S routes in `server.js` (`/api/state`, `/api/rev`, `/api/users`) · the public lab report check for van.com.pk, `public-routes.js` (no sign-in, read-only; mounted by 1 line in `server.js`) · O2S alerts on laptop and phone, `notify-routes.js`, `sw.js`, `manifest.json`, its icons and `migrations/` (mounted by 1 guarded line in `server.js`, 16 Oct 2026) · `data/state.json` (local-file mode only) | `/o2s` (and any path not claimed by another app); `/api/public/batch/*` |
| **PD** (Product Development) | **REMOVED 17 Oct 2026** (Tahir): `apps/pd/` deleted (git history keeps it), its routes, roles, Render disk and `pd_*` tables removed (`migrations/P002_remove_pd.sql`). The collaborator's **C2L** (Concept to Launch) replaces it; the launcher tile is C2L. `/pd`, `/pd/*` and `/drop` redirect to the launcher. | (none) |
| **PLATFORM** (the repo itself — the base every app runs on) | **everything at the repo root that is not inside an app's folder**: `server.js` (sign-in, `/api/login`, `/api/me`, `/api/platform/*`, mounting the apps) · `platform-email.js` (company email on every login, password reset by email: `/api/me/email`, `/api/email/confirm`, `/api/password/*`; 5 Dec 2026) · `platform-password.js` (the one password rule, asked wherever the platform sets a password; 5 Dec 2026) · `platform-pwstate.js` (everyone chooses a new password once from 10 Dec 2026, and an administrator-set password is only a way in: `/api/password/renew`; 5 Dec 2026) · `launcher.html` (sign-in, the ring, Your page, People and access) · `migrations/` (P001 to P004, RECONCILE) · `docs/` (design, access model, architecture, restructure plan, the security register) · `tests/` · `OP-HANDOFF.md`, `OP-HANDOFF-PLATFORM.md` · `package.json`, `render.yaml`, `assets/`, `.claude/` · tables `auth_users`, `user_module_roles`, `platform_people`, `platform_access_log`, `platform_login_email`, `platform_email_token`, `platform_password_state` | `/` |
| **C2M** (Cost to Margin) | **everything under `apps/c2m/`** (being integrated, 17 Oct 2026: platform part ready, app files arrive in step 3) — `c2m.html`, `c2m-routes.js` (every `/c2m` and `/api/c2m/*` route, mounted from `server.js` by 1 guarded line), `c2m-engine.js`, `c2m-lib.js`, `c2m-o2s.js` (reads O2S `app_state`, read-only: the exception in `docs/RESTRUCTURE-PLAN.md` §3.5), `c2m-pricelist.js`, `migrations/`, `docs/` · tables `c2m_*` · owns cost, recipes and price (§2) | `/c2m` (launcher tile closed until it opens) |
| **HRMS** | **not in this repo.** A separate Django app with its own login at `van-hrms-31hl.onrender.com`; the launcher card only links to it | its own address |
| **QMS, CRMS** | not built | "Coming soon" cards |

### The one genuinely shared file: `server.js`

`server.js` (~960 lines, 28 Sept 2026) serves **every** app — this is deliberate ("one
codebase, one login, one deploy" — see `docs/VAN-Systems-Platform-Design.md` §1).
It is the only place the modules physically touch. It holds the PLATFORM code
(sign-in, `/api/me`, `/api/platform/*`, People and access) and O2S's few routes;
PD's routes live in `apps/pd/pd-routes.js`.

Rules for `server.js`:

- PD work edits `apps/pd/pd-routes.js`, not `server.js` (only the `require` lines
  mount PD).
- O2S work may only edit **outside** those handlers.
- Neither module edits the auth block, `/api/login`, or `/api/me` — that is
  PLATFORM work and needs an explicit `MODULE: PLATFORM` declaration.
- **Route order matters**: `/pd` must stay registered *before* O2S's catch-all,
  or `/pd` silently serves the O2S app. Do not reorder route registration.

**Known trap:** the `/pd` handler is a catch-all — `/pd/pd-lib.js` returns
`pd.html`, not JavaScript. That is fine today because `pd-lib.js` is a
**server-side Node module**, never fetched by the browser (`pd.html` contains no
`<script src=…>` at all). Do not "fix" this by adding a browser-side import of
`pd-lib.js` without adding a real static route first.

---

## 2. Standing rules that still apply

`MODELING-GROUND-RULES.md` (Tahir, 2026-06-17 / 2026-07-28) is **permanent** —
never push, ask before master-data changes, no false alerts, read-only by
default, no invented rates.

**Cost — settled 2026-09-01, Tahir ruled: cost is OUT of PD.** Ground-rule 0
(*"this system does NOT manage cost"*) applies platform-wide — no PD exception.
The old candidate-screen cost engine (ex-works `(RM + conversion)/(1 − loss)`,
ranking by rupees per kg of P₂O₅ — `apps/pd/pd-lib.js:188–232`) does **not** carry
into the PD rebuild; it is removed from `apps/pd/docs/model/REUSE-RULES.md` §2's
whitelist. Record: `apps/pd/docs/model/PENDING-DECISIONS.md` §D.

**Cost — updated 2026-10-17, Tahir ruled: C2M owns cost, recipes and price.**
Cost stays OUT of PD and O2S. C2M (Cost to Margin, `apps/c2m/`) is the one place
that manages cost: recipes, material, packing, labour and overhead rates, dated
cost versions, prices, VAN price lists and margin. Ground-rule 0 above now means
"no app except C2M manages cost". No other app computes or stores a cost of its
own; if one needs a cost, it asks C2M.

**Never push.** Build and verify locally, then say "ready to push (not pushed)".
Tahir pushes with GitHub Desktop.

**Migrations: local database first, production by hand, later — Tahir's rule,
23 September 2026.** Every migration and every test runs against the LOCAL
database (`van_platform` on his XAMPP) until that work is finished and checked.
Only then does Tahir apply the same migration to production by hand, at a
moment of his choosing. So: never treat a migration as incomplete because
production has not had it yet, never press for the production run as the next
step, and never ask him to open cPanel mid-task. A migration written this
session is "done" when it is applied locally and the file is in the repo.
Production is a separate, later, human decision.

---

**The Guide moves with the app — Tahir's rule, 24 September 2026.** "Keep updating
the guides and rules, my jobs, how this app works WITH EVERY NEW CHANGE, ADDITION
AND PUSH." Every O2S change that alters a flow, a job, a rule or who does what also
updates the in-app Guide in the same change: `guideMyJob` (My job), `guideHow`
(How the app works), `guideRules` (The rules), `TD_LABEL` / `TD_NEXT` (the job
cards), and the changelog entry. `apps/o2s/tests/guide.test.js` pins what the Guide must
say; add lines to it with each change. A change whose Guide is not updated is not
finished.

**System documentation moves with every app — Tahir's rule, 15 Oct 2026 (added
here 16 Oct 2026).** Every app on this platform keeps System documentation from
day one: process flows, data flows, system logic, data schemas, API, dated
decisions, the Guide, the change log, formulas and rules, data dictionary,
access and roles, tests and open issues. Whoever builds or changes anything,
in any app or on the platform, updates the documentation **in the same change**:
a new or changed flow, rule, data list, field, API address, role, right or
decision goes into its part with the date, an owner, and its rule number where
a rule applies. Anything not proven is written as "Not confirmed" with the
question for Tahir. A change whose documentation is not updated is not finished.
Each app has a test that fails the build when its documentation is missing an
entry (O2S: `apps/o2s/tests/audit16a.test.js`). O2S's documentation source is
`apps/o2s/docs/System Documentation/` (1 JSON file per part); edit it there,
run its `build_sysdoc.py` to rebuild the data inside `o2s.html`, then run the
tests. Never edit that data in `o2s.html` by hand. The app page can be opened before
sign-in, so security findings never go into it; they stay in
`docs/SECURITY-REGISTER.md`.

## 2A. Security and access control are NOT Tahir's job

**Ownership.** Security, authentication, passwords, access control and
infrastructure hardening belong to a **different department**. They are not
Tahir's work and they are not a gate on Tahir's work. Tahir's job is the
**application** — features, correctness, usability, and getting changes live.

**So the rule is:**

1. When Claude finds a security defect, it **records it and moves on.** It does
   not stop the session, does not put it at the top of the reply, and does not
   ask Tahir to fix it.
2. Every finding goes into **`docs/SECURITY-REGISTER.md`** —
   one row, dated, with what it is, how it was confirmed, and what it lets an
   attacker do. That file is the standing letter to the other department.
3. Claude mentions security **once, briefly, at the end of a session** — a
   pointer to the register, not a lecture. If nothing new was found, it says
   nothing at all.
4. Claude **never blocks a release** on a security item, and never writes
   "before you launch you must…" about one. It ships the app.
5. If Tahir explicitly says *"do the security work"*, that is a
   `MODULE: PLATFORM` declaration and the normal rules apply. Only then.

**What Claude still does without asking:** it will not *introduce* a new
security hole, and it will not remove an existing protection. Writing safe code
is part of writing code. Fixing the department's backlog is not.

**Delivery is the priority.** When Claude has to choose between a perfect change
and a live one, it ships the live one and writes the remainder down.

---

## 3.0 Where things stand (checked 28 Sept 2026) — read this before §3

§3 below is the 16 August snapshot, kept as history. This is the current one.

- **Folder:** `E:\VAN\VAN Systems\VAN Platform\VAN-OP` (since 1 Oct 2026;
  earlier `E:\VAN-OP`, then `E:\VAN Systems`). The website repo `VAN-Website`
  sits beside it in `VAN Platform\` and is separate. The
  GitHub repository is still `taabbas1947-eng/VAN-OP`. Branch `main`, pushed
  to `03e5b02` on 3 Oct 2026 (the restructure: the repo is the platform, apps
  under `apps/`); Render deploys from it. Live check after that deploy: `/`,
  `/o2s`, `/pd`, `/pd/drop` and `/api/health` all answer 200.
- **Live on Render:** `van-control-tower.onrender.com` → launcher `/`, O2S
  `/o2s`, PD `/pd`. Data in MySQL on HostGator (`jodilkah_vanop_db`). Local
  development runs against XAMPP (`van_platform`) via `.env`.
- **O2S** is live and in daily use. Its state and next steps:
  `apps/o2s/OP-HANDOFF-O2S.md`, last "RESUME HERE" block.
- **PD** was **removed on 17 Oct 2026** (Tahir): code, roles, Render disk and
  `pd_*` tables (`migrations/P002_remove_pd.sql`, local done; production by
  Tahir). C2L replaces it. Its 007/008 migrations will never run.
  History: git, and `OP-HANDOFF-PLATFORM.md` entry of 17 Oct.
- **C2M** (Cost to Margin) is live in stages since 17 Oct 2026: state and next
  steps in `apps/c2m/OP-HANDOFF-C2M.md`, last entry.
- **PLATFORM:** People and access, phase 1 is pushed (commit `b807e01`). Its
  migration `migrations/P001…` is applied to **both** databases: local
  28 Sept, production 16 Oct 2026 (by Tahir in phpMyAdmin). Design:
  `docs/PLATFORM-DESIGN.md`. What exists: `docs/ACCESS-MODEL.md`.
  State and next steps: `OP-HANDOFF-PLATFORM.md`, entry of 28 Sept.
  5 Dec 2026: company email on every login, password reset by email, Your page
  and the paper look of People and access are built (migration P003, local
  done; production done by 5 Dec 2026, reported by Tahir). Rules: `docs/ACCESS-MODEL.md`, last section.
  The same day: the password rule, and everyone chooses a new password once
  from 10 Dec 2026 (migration P004: local done; production done 5 Dec 2026,
  reported by Tahir).
  State: `OP-HANDOFF-PLATFORM.md`, last 2 entries of 5 Dec.
- **Nigehbaan** (compliance app, separate folder `E:\VAN Compliance System`,
  read-only to this repo's sessions) will join as a module inside this
  server. Its open questions are in `OP-HANDOFF-PLATFORM.md`.
- **Tests:** O2S `apps/o2s/tests/` (Guide pinned by `guide.test.js`), PD
  `apps/pd/tests/` (408 passing at the last run, 10 Sept), PLATFORM
  `tests/people-access.test.js` (19 of 19 on 27 Sept; runs only on a
  throwaway database copy), `tests/email-reset.test.js` (21 of 21 on 5 Dec;
  throwaway copy only), `tests/launcher-mypage.test.js` (14 of 14; no database)
  `tests/password-rule.test.js` (14 of 14; no database, no network) and
  `tests/password-force.test.js` (14 of 14 on 5 Dec; throwaway copy only).
- **Security findings** go to `docs/SECURITY-REGISTER.md`
  (S-01 to S-27 on 5 Dec 2026), per §2A.

---

## 3. Verified state (checked 2026-08-16) — history; §3.0 is current

- Folder: `E:\VAN Systems` — **correct folder**, this is the live repo. (Renamed from `E:\VAN-OP` on 27 Sept 2026; the GitHub repository is still called VAN-OP.)
- Remote: `https://github.com/taabbas1947-eng/VAN-OP.git`
- Branch: `main` @ `bad0680` *"real pd major chnages"* — working tree clean,
  in sync with `origin/main`.
- **This commit is confirmed deployed and running.** Proof is the migration
  statement count in the Render log: the migration file gained exactly one
  statement (the A6 `ALTER`), and the log moved `25 statements applied` →
  `26 statements applied` in step. No failed-statement line, no aborted boot.
- Structure changed on 2026-08-15: PD routes now live in **`apps/pd/pd-routes.js`**
  (~1,550 lines), O2S under **`o2s/`**. `server.js` is down to ~556 lines and is
  now genuinely PLATFORM-only — auth, login, `/api/me`, mounting the two
  modules. **Section 1's "one shared file" note is now much narrower than it
  was: the modules barely touch.**
- Other branches: `dashboard-intervention-view` @ `759342e` (stale) and
  `prelaunch-fixes` @ `6134503` — **redundant, its changes are inside `main`.**
  Safe to delete.
- Live auth confirmed working: `/api/me` → `tahir` / COO, modules `o2s:COO` +
  `pd:coo`. **PD has no real data yet** (empty pilot, as intended).
- `_to_delete/` holds **stale duplicate copies** of `pd.html`, `pd-lib.js`,
  `migrations/`, `PORTING_STATUS.md`. It is gitignored. **Never open, edit, or
  read these as source** — they are the old versions and will mislead.
- `apps/pd/PORTING_STATUS.md` is **retired** (10 Sept 2026) and now contains only a
  pointer. It described the July 2026 gate-based port, which the September
  nine-object rebuild replaced. **`apps/pd/OP-HANDOFF-PD.md` is the single status
  document for PD** — its most recent dated entry is the current state. Do not
  start a second one. (It was `OP-HANDOFF.md` until 23 Sept 2026; see §4.)

### 3.1 How changes reach the working tree — no patch files, ever

Four commits in a row committed `.patch` **files** instead of applying them:
435 lines of patch text, zero lines of changed code. In GitHub Desktop,
committing a patch and applying one look identical. That was a **method**
failure, not a carelessness failure, so the method changed:

- **Claude writes finished files directly into the repo folder (§3.0).** No `.patch` files
  are produced, handed over, or stored. Ever.
- **Tahir's whole job is: commit and push what GitHub Desktop shows.** No apply
  step. No merge step. No branch step.
- Claude still **never pushes** (§2).

If Claude ever finds itself about to write a `.patch` file, that is the bug.

---

## 4. Session-close rule

End every working session by appending to **your module's handoff file**:
module worked in · files changed · pushed or not-pushed · what's next.
That file, not Claude's memory, is the continuity between sessions.

### 4.1 One handoff file per module — and how to write to it

| Module | File |
|---|---|
| O2S | `apps/o2s/OP-HANDOFF-O2S.md` |
| C2M | `apps/c2m/OP-HANDOFF-C2M.md` |
| PD | removed 17 Oct 2026 (its log is in git history) |
| PLATFORM, or genuinely cross-app | `OP-HANDOFF-PLATFORM.md` (repo root) |

1 Oct 2026: each app's log moved into its app folder (names unchanged); the
platform's log stays at the root, because the root is the platform, and was
renamed from `OP-HANDOFF-SHARED.md` to `OP-HANDOFF-PLATFORM.md`. If you find an
`OP-HANDOFF-O2S.md` or `OP-HANDOFF-PD.md` at the repo root, or any
`OP-HANDOFF-SHARED.md`, a session wrote to an old address: stop, and splice its
entries into the right file by hand rather than letting the log split.

`OP-HANDOFF.md` is now an **index only — never append session entries to it.**
`docs/OP-HANDOFF-ARCHIVE-2026-09-23.md` is the pre-split original, kept byte for byte
so the split is reversible; never write to it either.

**Why.** Until 23 Sept 2026 every module appended to one 400 KB file. That day
the same entry was lost three times: a session read the file, worked for a
while, then wrote back a whole-file rebuild from its now stale copy, silently
deleting everything another session had appended in between. Both sessions
believed they had written successfully. One file per module removes most of the
collision; the rules below remove the rest.

**Before every write to a handoff file:**

1. **Re-read it from disk immediately before writing.** Not a copy read earlier
   in the session, however few minutes ago.
2. **Append only.** New entries go at the end. Never regenerate the file.
3. **Assert your new text begins with the exact bytes you just read.** If it
   does not, stop and re-read — something changed under you.
4. **Read it back afterwards** and confirm the previous last heading and your
   new heading are both present.

A correction to an old entry is a single exact string replacement on freshly
read content, with the target asserted to occur exactly once. **Never delete an
entry** — corrections are appended and cross-referenced.

If an entry you wrote earlier in the session has gone missing, do not simply
re-append it. Re-read the file first and splice it back in without disturbing
anything written since — otherwise you do to someone else exactly what was done
to you. That happened on 23 Sept too, and cost a second recovery.

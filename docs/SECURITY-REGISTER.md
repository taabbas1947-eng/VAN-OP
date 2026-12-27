# VAN Operations Platform — Security Register

**Owner: the security / IT department. Not the PD or O2S application work.**

This file exists so that security defects found while building the application
are **written down and handed over**, instead of stopping application work or
being forgotten. Nothing in this register is a gate on a PD or O2S release.

- Application work (features, correctness, usability) is Tahir's.
- Everything in this file belongs to the security department.
- Findings are added here as they are discovered. Nothing is removed — items are
  marked **CLOSED** with a date and who closed them, so the history survives.

**System:** VAN Operations Platform · `van-control-tower.onrender.com`
**Repository:** `github.com/taabbas1947-eng/VAN-OP`
**Hosting:** Render (web service) · MySQL on HostGator

---

## Open items

### S-01 · Any logged-in account can read and destroy the entire O2S dataset
**Severity: critical · Confirmed live, not theoretical · Raised 2026-08-16**

`GET /api/state` and `POST /api/state` require only that a request carries a
valid session. They do **not** check that the account has any O2S role — or any
role at all.

**How it was confirmed.** An account holding **no O2S role and no PD role**
signed in normally, called `GET /api/state`, and received the complete O2S
dataset — every order, customer, batch and shipment. The same account then
called `POST /api/state` and the server accepted the write, returning `{"rev":1}`.

**What it allows.** Any person who can log in, at any privilege level, can read
all commercial data and overwrite the entire operational dataset in a single
request. There is no per-record protection to fall back on, because O2S stores
everything as one JSON document.

**Direction of fix (for the department to evaluate, not a prescription):** the
same module/role check already applied to the `/api/pd/*` routes needs applying
to `/api/state`. PD's surface-gating pattern is the working reference.

---

### S-02 · Seeded accounts still hold the default password
**Severity: critical · Raised 2026-08-16**

Accounts created by the seeding routine were issued the password `van@2026`,
including the **`admin`** account. As far as is known these have not been
changed, and the site is on a public URL.

**What it allows.** Anyone who learns or guesses the default gets an account —
and via `admin`, control of the platform's user and role administration.

**Note.** A login throttle now exists (shipped 2026-08-16), so this is not
brute-forceable at speed. It does nothing about a *known* default.

---

### S-03 · `SESSION_SECRET` not confirmed set
**Severity: high, pending verification · Raised 2026-08-16**

It has not been verified whether `SESSION_SECRET` is set to a strong random
value in the Render environment. If it is unset or left at a default, session
tokens may be forgeable, which would let an attacker impersonate any user
without a password at all — including `admin`.

**This one is a five-minute check** in Render → Environment. It is listed as a
finding only because it is unverified, not because it is known to be wrong.

---

### S-04 · Library uploads may be writing to temporary storage
**Severity: medium — data loss, not a breach · Raised 2026-08-16**

`render.yaml` requests a 1 GB persistent disk at `/var/data` and points
`PD_LIBRARY_DIR` at it. Render only acts on that file if the service is managed
as a Blueprint. If the plan was changed by hand in the dashboard instead, the
disk was never attached.

**Why it is silent.** The upload code calls `mkdirSync(..., {recursive:true})`,
so with no disk present it will happily create the directory on the container's
**temporary** filesystem. Uploads succeed, appear correct, and then **vanish on
the next deploy or restart.** No error is raised, nothing is logged.

**Check:** Render → Settings → Disks should list a disk named `pd-library`.
If that list is empty, this is live.

---

## S-05 · The money screen is gated; the money dataset is not · MODULE: O2S

**Raised:** 23 September 2026, while wiring the Reports screen open to every role.

**What it is.** `Sales & Budget` (screen `budget`) is deliberately narrow —
`owners:['CFO','Plant Manager','Finance']` — so PKR figures are restricted. But
the Report Builder on the **Reports** screen carries a dataset called
`finance: 'Finance · sales & invoicing'` whose fields include
`price` (PKR/Kg) and `value` (Sale value PKR), and `RB_DATASETS` has **no role
gating at all**: `rbSetDS()` and `rbDef()` take whatever the dropdown offers.

So any role that can open Reports can read invoice prices and sale values by
picking one item from a list. The intent expressed by gating `budget` is not
carried through.

**Not introduced by the Reports ruling.** Thirteen of the fourteen roles —
including QA Inspector, Lab Rep, AQCM, QCM and Production — were already owners
of `reports` before 23 September. The ruling added `Finance Desk Officer`, a
Finance role that would legitimately see prices anyway. The gap is older than
the ruling; the ruling is only how it was found.

**Not a customer-facing leak.** The standing rule that no price may appear on an
outgoing document is untouched — this is an internal screen. It is a question of
who inside the plant sees commercial terms.

**The fix, when the COO wants it,** is one gate in the dataset list rather than a
redesign: filter the dropdown in `rbRender()` by role, or give `RB_DATASETS`
entries an optional `owners:[…]` the way `SCREENS` already has. Left for him to
rule on — he may well be content that his managers see prices.

### S-06 · A full database backup, with every password hash, is committed to the repository
**Severity: high · Confirmed from the repository · Raised 2026-09-27**

`van_platform.sql` in the repository root is a phpMyAdmin export of the local
database dated 11 Sept 2026. It is tracked by Git (last touched in commit
`216d95c`), so it is in the GitHub history. It holds every row of every table,
including `auth_users.pass_hash` for all accounts and the O2S business data.

**How it was confirmed.** `git ls-files van_platform.sql` lists it; the file
contains the `INSERT INTO auth_users` rows with the hashes.

**What it lets an attacker do.** Anyone who can read the repository (now or
from its history) gets the password hashes to attack offline, plus customer,
order and batch data. Removing the file today does not remove it from history.

**Suggested handling (for the security department).** Stop tracking the file
and ignore `*.sql` exports in the root; decide whether the history needs
rewriting and whether the affected passwords should be changed.

### S-07 · The VAN-OP repository on GitHub is public
**Severity: high · Confirmed from GitHub · Raised 2026-10-07**

`github.com/taabbas1947-eng/VAN-OP` is readable by anyone, without signing in.

**How it was confirmed.** `https://api.github.com/repos/taabbas1947-eng/VAN-OP`
answers 200 to a request with no credentials. GitHub answers 404 there for a
private repository.

**What it lets an attacker do.** Everything in the repository and its history is
public: the code, the handoff logs (staff names, customers, decisions), and the
database backup of S-06 with every password hash. Anything committed later, such
as app demos with seed data, is public the moment it is pushed.

**Suggested handling (for the security department).** Make the repository
private (GitHub → Settings → Danger zone → Change visibility), then handle S-06,
because a copy taken while it was public cannot be recalled.

---

### S-08 · Render reports 6 vulnerable packages (1 critical, 1 high, 4 moderate) · MODULE: PLATFORM
**Severity: moderate in practice · Confirmed with `npm audit` · Raised 2026-10-10**

`npm audit` on the repository lists 6 advisories, all in the server's dependencies. `npm audit fix` clears all of them without a major version change.

| Package | Severity | What the advisory says | Does it reach VAN Systems? |
|---|---|---|---|
| proxy-addr | critical | IP spoofing through an IPv4-mapped IPv6 trusted subnet | Probably not today: `server.js` does not set `trust proxy` and does not read `req.ip`. Not checked in the apps' own server code. |
| compression | high | memory leak when a response closes early, a denial of service | Yes if the middleware is mounted. `package.json` lists it. |
| body-parser, qs, express | moderate | denial of service through crafted request bodies and query strings | Yes: `express.json` is used, with a 25 MB limit. |
| mysql2 | moderate | decompression bomb in the compressed MySQL protocol | Only if compression is switched on for the database connection. Not checked. |

**What it lets an attacker do.** Mostly make the server slow or crash (denial of service) with crafted requests. No advisory here exposes data by itself.

**Suggested handling (for the security department).** Run `npm audit fix`, commit `package.json` and `package-lock.json`, deploy, and confirm sign-in, `/o2s` and `/api/state` still work. Raised while working in O2S. Not fixed, because dependency changes are PLATFORM work (CLAUDE.md §2A).

---

### S-09 · Audit trail rows can be lost when 2 people save at the same moment · MODULE: O2S
**Severity: moderate · Confirmed by an independent review in a sandbox · Raised 2026-10-15**

When 2 people save changes within the same few seconds, O2S merges the 2 copies. Most audit rows (`state.audit`) carry no id, so the merge treats the whole audit list as one value and keeps one person's copy. The other person's new audit rows are dropped with no message. The action log is not affected (its rows have ids).

**What it lets happen.** A change is made and saved, but the "who changed what, from what, to what" row for it can disappear. Nobody is told. It is a gap in the record, not a way in for an attacker.

**Example found.** Supply Chain marks a line "Waiting for client" while Production packs on the same order: after the merge, Production's "Packed" audit row was gone; the pack itself and the action log were kept.

**Suggested handling.** Give every audit row an id when it is written (about 35 places in `o2s.html` write audit rows; only a few give an id, the new 15g rows among them), so the merge keeps rows from both people. Raised while building O2S 15g; not fixed in 15g because it touches every audit writer.

---

### S-10 · Any signed-in login can read every login, name and role · MODULE: PLATFORM
**Severity: low to moderate · Confirmed by reading server.js · Raised 2026-10-16**

`GET /api/users` needs only a signed-in token (`auth`, not `admin`), and returns every account's username, name and role. A floor login (for example a shared Production login) can list who has which role, including the COO accounts.

**What it lets someone do.** Map the people and roles for a targeted password guess or a phishing message. It does not expose passwords or hashes.

**Suggested handling.** Return only what the screens need to each role (O2S needs names for the Guide and Your people; only Back Office needs usernames and roles), or limit the full list to admins. Raised while documenting O2S (16a); not fixed, platform work.

---

### S-11 · A new login can be created with a 1-character password · MODULE: PLATFORM
**Severity: moderate · Confirmed by reading server.js · Raised 2026-10-16**

`POST /api/users` (admin only) checks that a password is present but not its length or strength, so an admin can create an account with a password such as "1".

**What it lets someone do.** Guess into a weakly set account.

**Suggested handling.** Refuse passwords under a minimum length on create and on change, on the server. Raised while documenting O2S (16a); not fixed, platform work.

---

### S-12 · Any signed-in login can make O2S send alerts with a fixed job name to other people · MODULE: O2S
**Severity: low to moderate · Found by the independent review of O2S 16c · Raised 2026-10-16**

`POST /api/o2s/push/jobs` takes the job list from the screen. The server checks each job name against the roles it may go to, builds the text itself from the saved data by record id, and allows 30 calls a minute per login. A login that writes its own requests can still make up jobs with real names and new keys, so people of a role, or 1 named O2S person (for jobs whose role is set when they are made, such as Refused or Lab test), get alerts that carry the job name, PO, product and batch number of any record.

**What it lets someone do.** Send misleading or repeated alerts. It does not change any O2S data and the text never carries client names, prices or typed words. (S-01 already lets any login rewrite all O2S data.)

**Handled in 16c.** At most 100 jobs per save call. **Suggested further.** A cap on alerts per person per minute; check save-mode jobs against the server's own copy before and after the save.

---

### S-13 · A made-up 15-minute list can close every open alert so the next list alerts everything again · MODULE: O2S
**Severity: low · Found by the independent review of O2S 16c · Raised 2026-10-16**

A sweep is taken from any signed-in login whose version matches the server (readable from `/api/rev`), at most once per 10 minutes. An empty list closes every open alert row; the next real list then alerts every open job again. A made-up first list can also mark alerts as started with nothing recorded.

**What it lets someone do.** Cause a burst of repeat alerts about real open jobs. No O2S data changes.

**Suggested handling.** Refuse a list that would close more than a set share of open rows, or build the list on the server.

---

### S-14 · The alert server would post to any https address (fixed in 16c) · MODULE: O2S
**Severity: low · Found by the independent review of O2S 16c · Raised 2026-10-16 · Fixed in build 2026-10-16c before release**

`POST /api/o2s/push/subscribe` took any https address as a device, so the server could be made to post to an address someone chose. Fixed before release: only the push services of Chrome, Edge, Firefox and Safari are taken (fcm.googleapis.com, android.googleapis.com, push.services.mozilla.com, notify.windows.com, push.apple.com); test in tests/notify16c.db.test.js.

---

### S-15 · Complaint cost and responsibility will be hidden on screen only · MODULE: O2S

**Raised:** 16 October 2026, by the independent audit of the complaint design (not built yet).

**What it is.** Tahir ruled that the rupee cost of a complaint and the responsibility rows (who was Primary, who was Also) are hidden on screen, the same way prices are today. They will still be stored in the one O2S dataset, which every signed-in login receives through `GET /api/state` (see S-01 and S-05). A login with browser tools could read them.

**Suggested handling (for the security department).** Same fix as S-01 and S-05: serve role-restricted parts of the data from the server only to the roles that may see them. Until then, treat the cost and responsibility rows as readable by any login.

### S-16 · A PD sub-admin can give themselves PD's top role · MODULE: PLATFORM
**Severity: medium · Confirmed from the code · Raised 2026-10-17**

The grant route (`POST /api/platform/access`, `server.js`) stops a subsystem admin from giving O2S's COO role,
and since 17 Oct C2M's CFO and COO roles, but not PD's `coo`. Someone ticked as PD admin can make themselves or
anyone PD `coo`. Found by the independent review of the C2M platform change; the C2M gap was closed in the same
change. Suggested handling: the same 1-line guard for PD's lead roles, or no self-grant at all for sub-admins.

### S-17 · C2M can show a raw error page with server file paths · MODULE: C2M
**Severity: low · Confirmed from the code · Raised 2026-10-17**

If C2M's role lookup fails (e.g. the database is down), `c2mAuth` passes the error to Express's default handler,
which prints a stack trace with file paths, because `NODE_ENV` is not set to `production` on Render. Also a
platform point: setting `NODE_ENV=production` in Render hides stack traces for every app.

### S-18 · A KAM's client limit is on screen only · MODULE: O2S
**Severity: medium · Confirmed from the code · Raised 2026-11-27**

R-051 (a KAM sees only his own clients) is applied in the browser: `kamRun` narrows the lists before a screen is drawn. The browser of a KAM still receives the whole O2S dataset from `GET /api/state` (all clients, orders and prices), as every login does (S-01). Until build 2026-11-27a the Ctrl K search also ran outside `kamRun` and listed every client's POs to a KAM; that screen gap is closed in that build. What it allows: a KAM who opens the browser's developer tools, or calls `/api/state`, can read other KAMs' clients and their prices. Suggested handling: same as S-01, S-05 and S-15: the server sends a KAM only his own clients' records.

### S-19 · A KAM receives the dates of every VAN price list · MODULE: C2M
**Severity: low · Confirmed from the code · Raised 2026-12-01**

`GET /api/c2m/state` for a Price list viewer (apps/c2m/c2m-routes.js, KAM branch, `out.lists.issued`, `till`, `dates`) carries the issue and valid-till dates of all 3 VAN brand lists, whatever the person is granted. Seen live on 1 Dec 2026 through See what they see (Irfan, granted dealer and farmer lists, receives the distributor list's dates). Only dates, no prices. The state also carries every product family and variant name. What it allows: a KAM learns when lists not granted to him were issued and end. Suggested handling: send only the dates of granted lists.

### S-20 · A KAM's first download issues a numbered list and resets the distributor baseline · MODULE: C2M
**Severity: low · Confirmed from the code · Raised 2026-12-01**

`POST /api/c2m/pricedocs` (apps/c2m/c2m-routes.js, viewer branch, push 10a) lets a Price list viewer create the first document of a granted list when none exists. That uses a VAN/PL number, and for the distributor list it rewrites the previous price of every distributor row (rule D-42), the baseline of the next revision. The "already issued" check runs outside the transaction, so 2 first downloads at once can make 2 numbers. What it allows: a person with read-only intent changes master list data and the document numbering. Suggested handling: only pricedoc.all issues; a viewer only downloads.

### S-21 · Today job text is written into the page without escaping · MODULE: O2S
**Severity: medium · Confirmed from the code · Raised 2026-12-04**

O2S's Today renderer (`o2s.html`, the `title=it.what` lines in the Today list and the escalation tables) writes each job's `what` text into HTML as is. Several job builders put typed text into it, for example the move-stock refusal (`pmvActionItems`, the Plant Manager's typed reason, the asker's name). What it allows: a person who can type a refusal reason or a name can make script run in another user's browser when that job shows on their Today. Found by the independent review of O2S 2026-12-04b; the new DC fix jobs of that build escape their text, the older builders do not. Suggested handling: escape in the renderer, or in every builder.

### S-22 · A sign-in keeps working after the password is changed or reset · MODULE: PLATFORM
**Severity: medium · Confirmed from the code · Raised 2026-12-05**

The sign-in token (`makeToken` / `readToken` in `server.js`) carries the username, role, name and a 30-day expiry, and nothing tied to the password. Changing a password (`POST /api/me/password`), a System Administrator's reset, and the new reset by email (`POST /api/password/reset`, `platform-email.js`) rewrite the password only. What it allows: someone who holds a copy of a person's token stays signed in for up to 30 days after that person sets a new password. Switching the login off does stop every token at once. Suggested handling: a number per login inside the token, raised at every password change and checked in `auth()`.

### S-23 · The first company email on a login is proven by the password alone · MODULE: PLATFORM
**Severity: medium · Confirmed from the code · Raised 2026-12-05**

By ruling (5 Dec 2026) each person adds their own company email with their current password and confirms it from a link (`POST /api/me/email`). A person who knows another login's password (see S-02) can link a company mailbox they control to that login, and from then on reset its password by email. What limits it: only `van.com.pk` and `vgreen.com.pk` addresses are accepted; 1 mailbox serves 1 login, so it costs them their own; every add and confirm is in the access log and shows in People and access. Suggested handling: after the last date, the System Administrator reads the "Company email confirmed" lines in Activity once against the staff list; or the mail administrator supplies the list of mailboxes and the platform accepts only the address that matches the person.

### S-24 · Wrong tries of the current password are not counted when changing a password · MODULE: PLATFORM
**Severity: low · Confirmed from the code · Raised 2026-12-05**

`POST /api/me/password` (`server.js`, since 24 Sept 2026) checks the current password with no count of wrong tries. The sign-in page counts 10 per 15 minutes and adding an email counts 6 an hour. The shortest password accepted everywhere, including the new reset, is 6 characters with no other rule. What it allows: someone holding a person's token can keep guessing that person's password. Suggested handling: the same count as sign-in, and a longer minimum.

Update 2026-12-05 (same day): the length part is closed by the password rule (Tahir's ruling; `platform-password.js`: 8 or more characters, 2 of 3 kinds, commonly guessed and leaked passwords refused). The missing count of wrong current passwords stays open.

### S-26 · Passwords set before the password rule are not judged · MODULE: PLATFORM
**Severity: medium · Confirmed from the code · Raised 2026-12-05**

The password rule of 5 Dec 2026 judges a password only when it is set. The server holds only a scrambled form of each existing password, so every password chosen before that date stays as it is, however short or common, until its owner next changes it. The seeding routine's starting password (S-02) is among the ones the rule now refuses for new use. What it allows: an old weak password keeps working. Suggested handling: have every login choose a new password once (for example at the next sign-in, where the server sees the typed password and can judge it), on a date Tahir sets.

Update 2026-12-05 (same day): Tahir ruled it. Built in `platform-pwstate.js`: from 10 Dec 2026 every login is signed out once and must choose a new password at sign-in. It takes effect on the live server only once migration P004 is run there. Close this item when the People and access chip "New password due" reads 0.

Update 2026-12-05 (later the same day): Tahir reports P004 run on production. Every login now sees the note to choose a new password; from 10 Dec 2026 a login that has not chosen is stopped. The item stays open until the chip reads 0.

### S-27 · Two older O2S routes set a password without the password rule · MODULE: O2S
**Severity: low · Confirmed from the code · Raised 2026-12-05**

`POST /api/users` and `PUT /api/users/:username` (`server.js`, O2S's routes, System Administrator only) still write any password they are given, with no rule. The O2S screen has not called them since access moved to the launcher (its buttons stop at `accessMoved()`), so today they are reached only by a direct call from a System Administrator's sign-in. What it allows: a System Administrator's token can set a weak password past the rule. Suggested handling: put the same rule in those 2 routes, or remove their password part, as an O2S piece.

**Update 2026-12-05 (O2S build 2026-12-05a, not pushed at the time of writing): handled.** Both routes now ask the platform's password rule before anything is written (400 with the rule's sentence) and mark the login as set by an administrator, so the person must choose their own password at the next sign-in. Pinned by `tests/password-rule.test.js` and `apps/o2s/tests/signin1205a.test.js`. For the security department to confirm and close.

### S-25 · Counts per network address may treat every caller as one · MODULE: PLATFORM
**Severity: low · Read from the code, not confirmed on the live server · Raised 2026-12-05**

`server.js` does not set Express's `trust proxy`, so behind Render `req.ip` may be Render's own address for every caller. `platform-email.js` therefore keeps its per-address counts wide (60 forgot-password requests and 200 link checks per 15 minutes) and relies on the per-login counts and the 256-bit link tokens. What it allows: nothing by itself; a flood of forgot-password requests could use up the shared count and make real requests wait 15 minutes. Suggested handling: confirm what `req.ip` shows on Render, then set `trust proxy` to match.

### S-28 · An id inside a single-quoted onclick is escaped only for double quotes · MODULE: O2S
**Severity: low · Read from the code, not confirmed on the live server · Raised 2026-12-16**

O2S builds links such as `onclick="openOrder('<id>');return false"` with `_av(id)` (`o2s.html`, `function _av`), which escapes `&` and `"` but not `'`. An id that held a single quote would close the string inside the onclick. Order ids are made by the app (`nid`), so no case is known today. The same pattern was already in `mvCommentRow` (30a) and is repeated in the new Morning view comments panel (`mvbComments`, 2026-12-16e). Direction (for the department): escape `'` (and `\`) for values placed inside single-quoted JavaScript strings, or pass ids through a data attribute.

### S-30 · If the switch-off list cannot be read at startup, nobody is switched off, sometimes without a log line · MODULE: PLATFORM
**Severity: medium · Confirmed from the code · Raised 2026-12-21 (code audit of 17 Dec 2026)**

`loadSwitchedOff()` (`server.js`) runs once at boot. If the database check for the switch-off column fails (`platformTables()` catches the error and answers "no column"), it returns quietly and the list stays empty; if the read itself fails, 1 line is logged and the server starts anyway. Either way every switched-off login can sign in again until the next restart that reads the list. What it allows: a leaver whose login was switched off gets back in after a restart during a database hiccup. Suggested: retry the read, and refuse sign-in (fail closed) until the list has loaded once.

### S-31 · A crafted sign-in header returns the framework's error page, with server file paths, to anyone · MODULE: PLATFORM
**Severity: low · Confirmed from the code (a 1-line Node test shows the check throws); not confirmed on the live server · Raised 2026-12-21 (code audit of 17 Dec 2026)**

`readToken()` (`server.js`) compares the token's signature with `crypto.timingSafeEqual` after checking only the length in characters. A signature of the right number of non-ASCII characters has a different length in bytes, so the call throws inside `auth()`, and the error reaches Express's default handler. Without `NODE_ENV=production` (`render.yaml` does not set it) that handler answers with a page that shows the stack and the server's file paths. No sign-in is needed. What it allows: an outsider learns the server's folder layout and library versions. Suggested: compare the byte lengths (or catch the throw) and answer 401; set `NODE_ENV=production` on Render.

## Closed items

### S-29 · Renaming a switched-off login switched it back on until the next restart · MODULE: PLATFORM
**Severity: medium · Confirmed from the code · Raised 2026-12-21 (code audit of 17 Dec 2026) · Closed the same day**

Sign-in and every request check switch-off against a list held in memory under the username (`switchedOff` in `server.js`). `PUT /api/users/:username` (O2S's older route, System Administrator only) could rename a login, which moved the row but not the memory list, so a switched-off login signed in again under its new name until the server restarted. **Closed 2026-12-21:** Tahir ruled "Refuse rename"; the route now refuses any username change (pinned by `tests/audit17-platform.test.js`). Nothing for the security department to do beyond confirming.


---

## Log

| Date | Change |
|---|---|
| 2026-08-16 | Register created. S-01 to S-04 raised from the PD audit. |
| 2026-09-23 | S-05 raised from O2S: the Report Builder's finance dataset is not role-gated. |
| 2026-09-27 | S-06 raised from PLATFORM: a full database backup with password hashes is committed (`van_platform.sql`). |
| 2026-10-07 | S-07 raised while starting Nigehbaan: the VAN-OP repository on GitHub is public. |
| 2026-10-10 | S-08 raised from O2S: Render's npm audit shows 6 vulnerable packages; `npm audit fix` clears them. |
| 2026-10-15 | S-09 raised from O2S 15g: audit rows without ids can be lost when 2 people save at once. |
| 2026-10-16 | S-10 and S-11 raised while documenting O2S (16a): /api/users readable by any login; no minimum password length on new logins. |
| 2026-10-16 | S-12 to S-14 raised by the independent review of O2S 16c (alerts); S-14 fixed before release. |
| 2026-10-16 | S-15 raised by the independent audit of the complaint design: cost and responsibility hidden on screen only (ruled), still in /api/state. |
| 2026-10-17 | S-16 and S-17 raised by the independent reviews of the C2M platform change (C2M CFO/COO self-grant closed in that change). |
| 2026-11-27 | S-18 raised while building O2S 2026-11-27a (search): the KAM client limit is applied on screen only; the search gap itself is closed in that build. |

| 2026-12-01 | S-19 and S-20 raised by the review of the C2M KAM path: list dates of ungranted lists in the KAM state; a KAM can issue the first numbered list. |
| 2026-12-04 | S-21 raised by the independent review of O2S 2026-12-04b: Today job text is not escaped (older builders such as stock-move refusals). |
| 2026-12-05 | S-22 to S-25 raised from PLATFORM while building company email and password reset by email: tokens outlive a password change; the first email is proven by the password alone; no count on wrong current passwords; per-address counts behind Render. |
| 2026-12-05 | The password rule built (Tahir's ruling): the length part of S-24 closed. S-26 and S-27 raised: passwords set before the rule are not judged; 2 older O2S routes set a password without it. A second reading of the new email code the same day found 6 defects, all corrected before any push (listed in `docs/ACCESS-MODEL.md`, "Review of 5 Dec 2026"). |
| 2026-12-05 | S-27 handled in O2S build 2026-12-05a: the 2 older O2S routes ask the password rule and mark the login as set by an administrator. Left open for the security department to confirm. |
| 2026-12-16 | S-28 raised by the independent review of O2S 2026-12-16e: `_av` does not escape single quotes for ids inside single-quoted onclick strings (pre-existing pattern, repeated in the new Morning view comments panel). |
| 2026-12-21 | S-29 to S-31 raised from PLATFORM by the code audit of 17 Dec 2026: a renamed switched-off login came back on (S-29, closed the same day: renaming is refused, Tahir's ruling); the switch-off list fails open at boot; a crafted sign-in header shows the error page with file paths. |
| 2026-12-27 | S-32 raised from PLATFORM: the public design page (claude.ai) described, from 8 to 27 Dec 2026, how the apps check rights today (the subject of S-01, S-05, S-18 and S-22). The lines were taken out on 27 Dec 2026 (version `1798392012-21ae`). Older versions of the file remain in this repository's history and in `docs/design/VAN-Platform-Access-Control-and-Master-Data.html`. For the security department to decide whether that matters. |

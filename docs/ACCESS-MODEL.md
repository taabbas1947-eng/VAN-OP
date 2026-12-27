# VAN Systems · the access model

Ruled by Tahir on 25 September 2026. Built the same day in `server.js`,
`launcher.html` and `apps/pd/pd-lib.js`. (17 Oct 2026: PD was removed, with its `pd_role` mirror column and
PD roles; `LEGACY_COL` now holds O2S only. Read PD below as history; C2L replaces it.) The full proposal with the findings is the
"VAN Systems Access Model" page on claude.ai.

## The rule

**The platform owns identity and who holds which role. Each module owns what
its roles are and what they may do.**

| Layer | Where | Written by |
|---|---|---|
| Identity | `auth_users`: username, name, password, active | Manage access (create), O2S Users & Access (name, password) |
| Membership | `user_module_roles`: person, module, role, is_admin | **Only** `setModuleRole()` / `clearModuleRole()` in server.js |
| Permissions | O2S: rights, access matrix, departments. PD: its gates. | Each module, in its own store |

`auth_users.role` and `auth_users.pd_role` stay as mirrors, written by the same
2 functions, because O2S and PD still read them. They are never written by
anything else.

## What each screen does

- **Manage access (launcher)** grants or changes a role. It draws 1 column per
  module from `GET /api/platform/catalogue`, grouped by that module's own
  departments, with a title beside the name where the module gives one.
- **O2S Users & Access** is unchanged on screen. The routes it calls
  (`/api/users`) now write the platform table too. A rename carries the
  person's rows with them; a delete removes them. (Changed 21 Dec 2026, Tahir:
  a rename and a delete are now refused; see the section "Login names are fixed".)
- **O2S Admin → Roles** is still where an O2S role is created. The platform
  reads it from O2S's store (`masters.roles`: name, deptId, builtin, archived).

## Platform administrator

A grant of its own: module `platform`, role `admin`, shown as **System Administrator**. The `admin` gate
and People and access read it.

**Ruled by Tahir, 21 Oct 2026: the System Administrator holds all access power; COO is an ordinary role.**
The O2S COO no longer counts as administrator (the changeover rule ended): not in the `admin` gate, `/api/me`,
the admin capabilities or the launcher. The start-up step that seeded the grant from the O2S COO rows now runs
only when no System Administrator exists at all (a fresh database). Only a System Administrator gives O2S COO,
C2M CFO or COO, and roles made on C2M's Roles screen. Local-file mode (no database, development only) has no
role table, so there the O2S COO stands in. Before this ruling the two live O2S COOs (tahir, ahmer) were checked
to hold the System Administrator grant, so nobody lost access power.

Review of 21 Oct 2026, same day: those roles are also changed and taken away only by a System Administrator. An
app admin may not move someone off O2S COO, C2M CFO or COO, or a C2M custom role (`sysAdminOnlyRole` in server.js;
the screen shows the row locked with the reason). Removing a System Administrator is refused when no other active
System Administrator would remain (the same rule as switching one off). The start-up seed counts grant rows, not
active logins: if every System Administrator is switched off, recovery is by hand in the database.

**What this ruling does not reach (recorded 21 Oct 2026, not built; for Tahir and the app owners):** O2S's own
Authorisation panel still lets the O2S COO set every O2S role's rights, and C2M's Roles screen still lets the C2M COO
widen a built-in role that an app admin may then give. O2S's Users & Access refuses an O2S COO who is not a System
Administrator. A role taken away takes effect in O2S at the person's next sign-in (the token carries the O2S role
for up to 30 days); switching off takes effect at once.

**Ruled by Tahir, 28 Oct 2026 (design agreed, not built):** the System Administrator creates every
role, sets its rights and assigns it, in every app, from one platform screen; COO and CFO become
ordinary roles; app admin will be dropped. Each app keeps its roles and offers a roles service.
Design and open questions: `docs/ROLES-DESIGN.md`. Until it is built, the rules above stand.

## For the next module (QMS, ComPha)

2 things and no more:

1. Publish a role catalogue: add the module to `MODULE_LIST` in server.js with
   `live: true` and give `roleCatalogue()` its roles as
   `{ key, name, title, department, archived }`.
2. Read `GET /api/me` for the person's role in your module, then apply your
   own permissions.

Do not write `user_module_roles` from module code. Do not compare your roles
with another module's: a role belongs to its module (Tahir, 25 Sept: agronomy
is not an O2S job and does not exist in O2S; it exists on the platform because
those people need PD).

## Checking a database

`migrations/RECONCILE-2026-09-25.sql` PART 1 is a read-only report of every
place the 2 stores disagree. Run it on local first, then production.

## Rulings of 26 September 2026

Tahir, 26 Sept. Not built yet; these are PLATFORM Step 1 in
`OP-HANDOFF-PLATFORM.md` unless marked otherwise. Standing condition: nothing
built may leave any O2S account unable to work.

1. **People are managed on the launcher only**: create, rename, reset
   password, deactivate, and every app's role. O2S Users & Access becomes a
   view of O2S people and their O2S role (O2S work, its own session).
2. **Leavers are deactivated, never deleted.** Their name stays on every
   record.
3. **A role renamed in O2S carries through** to everyone who holds it.
4. **Title, WhatsApp number and email live on the platform, per person**,
   edited on the launcher. A title is a label and grants nothing. No app
   keeps its own copy.
5. **1 role per person per app stays.** The platform role is the person's
   job. Extra duties (covering Tax, a committee seat, standing in for
   someone) are assignments the app keeps in its own data, keyed by the
   platform username.
6. **"Who holds role X" is answered to an app's server only**, for that
   app's own roles: username, name, title, active, WhatsApp, email. Users'
   browsers never receive other people's contacts. `/api/platform/users`
   stays admin-only and is not for apps.
7. **Nigehbaan joins inside the VAN-OP server** as a module, like O2S and PD,
   so its server code calls the platform function directly; no key needed.

### For Nigehbaan, in full

- Sign in with the platform login; read the person's Nigehbaan role from
  `GET /api/me`.
- Publish the role catalogue (see "For the next module" above).
- 1 Nigehbaan role per person. Tax cover, committee seats and similar duties
  are Nigehbaan's own tables, keyed by platform username.
- Contacts and titles come from the platform, never stored in Nigehbaan.
- For nudges and the Monday summary, Nigehbaan's server code calls the
  platform's holders function for its own roles (to be built in Step 1).
- Module rules from `CLAUDE.md`: its own folder and route block, registered
  before O2S's catch-all; never writes `user_module_roles`.

## People and access, phase 1 (built 27 September 2026, not pushed)

Design and rulings: `docs/PLATFORM-DESIGN.md`. In short:

| Table | Holds | Written by |
|---|---|---|
| `platform_people` | The human: name, title, department, company, WhatsApp, email. `account_id` links to at most 1 login (`auth_users.id`); NULL = a person with no login | People and access only |
| `auth_users` | The login, unchanged. `name` is kept in step with the person's name because O2S and PD read it. `active = 0` means switched off | People and access (switch off, password); O2S Users & Access until the O2S session |
| `platform_access_log` | 1 row per change: actor, action, subject, app, before, after, via. Triggers refuse UPDATE and DELETE | the platform only, through `logAccess()` |

Created by `migrations/P001_people_and_access_log.sql` (local) and
its `.PRODUCTION.sql` copy. Until P001 is applied, the server behaves exactly
as before; the person's page then says Details, switch off and history need migration P001.

**Switched off.** Only an explicit switch-off on People and access sets
`active = 0`. From then on the login is refused and any open session stops
(checked in `auth()` from a set held in memory, loaded at boot). Roles are
kept, so switching back on restores them. Guards: not yourself, not the last
System Administrator. (The "last O2S COO" guard was dropped on 21 Oct 2026, Tahir: COO is an ordinary role.
O2S's own `/api/users` routes still refuse to demote the last COO; that is O2S's to decide. Since 21 Dec 2026 they
refuse every delete: see the section "Login names are fixed".)

**Logged actions:** `account.create`, `person.update`,
`account.password_reset` (never the password), `account.switch_off`,
`account.switch_on`, `role.grant`, `role.change`, `role.revoke` (from
`setModuleRole()` / `clearModuleRole()`, so O2S's Users & Access is logged
too, marked `via = o2s-users`), `admin.grant`, `admin.revoke`. Logging is
best effort: if the log cannot be written, the change still stands and the
server log says why.

**Services for apps** (server side, `platformServices`): `holdersOf(app,
role)` and `contactsFor(usernames)` return switched-on people with name,
title, WhatsApp and email. A vacant role returns an empty list. Hand
`platformServices` to an app's routes when it is mounted; contacts never go
to a browser except the platform administrator's. O2S alerts
(`apps/o2s/notify-routes.js`, 16 Oct 2026) receive it and use `holdersOf('o2s',
role)` to find who an alert goes to.

**Routes (platform administrator):** `PATCH /api/platform/people/:username`,
`POST /api/platform/people/:username/password`,
`POST /api/platform/people/:username/active`,
`GET /api/platform/people/:username/history`. **Access administrators:**
`GET /api/platform/holders` (who holds what, vacant roles marked).
`/api/platform/users` rows gain `active`, `personId`, `title`, `department`,
`company`, and for the platform administrator `whatsapp` and `email`.
`/api/me` gains `title`.

**Not in phase 1:** renaming a username (O2S's records point at usernames;
stays in O2S's Users & Access until the O2S session), any O2S screen change,
Nigehbaan joining, the "open to every active person" flag, companies as a
scope on grants, the org chart.

**Tests:** `tests/people-access.test.js` (19 checks) runs only
against a throwaway copy (`PLATFORM_TEST_DB=throwaway`; it refuses
`van_platform` and production by name).

## Company email on every login, password reset by email, and Your page (built 5 December 2026, not pushed)

Owner: Tahir (COO). Code: `platform-email.js` (mounted by 1 guarded line in
`server.js`), `platform-password.js` (the password rule), `launcher.html`.
Tables: migration `P003_login_email_and_reset.sql`.

### Rulings (Tahir, 5 Dec 2026)

| No. | Ruling |
|---|---|
| E1 | Every login is linked to the person's own company mailbox: an address ending in `@van.com.pk` or `@vgreen.com.pk`. Everyone gets a company mailbox. |
| E2 | The person adds the address themself, with their current password, and confirms it by opening a link sent to that mailbox. The System Administrator cannot type an email in for someone; they can only take one away. |
| E3 | No shared login. 1 login has 1 mailbox and 1 mailbox belongs to 1 login. |
| E4 | Last date to confirm: 10 Dec 2026 (Pakistan time). After it, a login with no confirmed company email cannot open the apps. |
| E5 | A person who forgot their password asks for a link ("Forgot password?" on the sign-in card). It goes to the confirmed mailbox and lets them set a new password. |
| E6 | Every user has their own page on the platform ("Your page"). Redrawn the same day (Tahir, 5 Dec 2026: "it should be a clear simple page, like a self service"; it must not repeat the list of apps, must not show an app that does not exist yet, and must show whether the email is already registered): who the person is and the roles they hold, 1 card for their company email and 1 for their password, each saying where it stands. See "Your page (launcher)" below. |
| E7 | The password rule (Tahir, 5 Dec 2026): "Password length first: require at least 8 to 15+ characters (or a multi-word passphrase). Block commonly guessed passwords and credentials known from data breaches. Should be a combination of words or digits or special number, any 2 of them." Built as: 8 or more characters; at least 2 of letters, numbers, special characters; commonly guessed and leaked passwords refused. See "The password rule" below. |
| E8 | A person can reset their own password on the platform, and a forgotten password is set again through the "Forgot password?" link (Tahir, 5 Dec 2026). The System Administrator's "Set new password" on People and access stays: "lets keep it as backend should have a option to reset password for anything" (Tahir, 5 Dec 2026). |
| E9 | Everyone chooses a new password once: "yes, force them to set a new password" (Tahir, 5 Dec 2026). From 10 Dec 2026, and everyone is signed out once on that day. See "Everyone chooses a new password once" below. |
| E10 | A password a System Administrator sets, and the first password of a new login, only lets the person in: at their next sign-in they must choose their own (Tahir, 5 Dec 2026). |
| E11 | E4's last date stays 10 Dec 2026, whenever the sending mailbox goes live: "Keep 10 Dec" (Tahir, 5 Dec 2026). `EMAIL_LAST_DATE` is not set on Render. If the mailbox answers on or after 11 Dec, a login with no confirmed email is stopped at the launcher at once (with the default `EMAIL_GATE=launcher`; the apps' own addresses stay open until `enforce`). |

### Data (migration P003)

| Table | Field | Holds |
|---|---|---|
| `platform_login_email` | `account_id` (key) | The login, `auth_users.id`. At most 1 row per login. |
| | `email` (unique) | The CONFIRMED address. Empty until the link is opened. The unique key is what refuses a second login on the same mailbox (E3). |
| | `confirmed_at` | When the person opened the link. |
| | `pending_email`, `pending_at` | An address waiting for its link. It replaces `email` only when confirmed. |
| `platform_email_token` | `account_id`, `purpose` | 1 row per link sent; purpose is `confirm` or `reset`. |
| | `email` | The mailbox the link was sent to. |
| | `token_hash` (unique) | SHA-256 of the link's token. The token itself is never stored. |
| | `expires_at`, `used_at` | A link works once. Confirm: 24 hours. Reset: 30 minutes. A newer link of the same kind ends the older one. `expires_at` is written and compared in UTC, so the database's own clock zone cannot move it. |

`platform_people.email` is a different thing: a contact address the System
Administrator types (label "Contact email"), used by `contactsFor` and
`holdersOf` for alerts. It is not used for sign-in or reset.
Not confirmed: whether a confirmed sign-in email should also fill the contact
email. Question for Tahir.

### Process: adding and confirming an email

1. The person signs in. If their login has no confirmed email, a note beside
   the greeting asks for it, with the last date.
2. On Your page, on the "Company email" card, they press "Add my email" and
   type the address and their current password. `POST /api/me/email`.
3. The server checks: signed in; a company domain; a plain address (a
   `name+tag@` form of a mailbox is refused, so 1 mailbox has 1 address);
   the current password; no other login has that address confirmed. It
   stores the address as waiting, and sends 1 link to that mailbox. If the
   email cannot be sent, nothing is left waiting.
4. The person opens the link. It opens the launcher at `/?confirm=<token>`;
   the launcher takes the token out of the address bar, asks the server
   which mailbox and login the link is for (`POST /api/email/confirm/check`)
   and shows a card: "Link the mailbox … to the login …?" with the button
   "Yes, confirm this email". Opening the link confirms nothing.
5. The person presses the button. `POST /api/email/confirm`. The link is
   used up first, so 2 presses at the same moment confirm once. If 2 logins
   were waiting on the same address, only the first to confirm gets it; the
   other is refused.

### Process: forgot password

1. Sign-in card, "Forgot password?". The person types their username or
   their company email. `POST /api/password/forgot`.
2. The answer is the same whether or not the login exists or has an email.
   A link goes only to a switched-on login's confirmed mailbox.
3. The link opens `/?reset=<token>`. The launcher signs out whoever was
   signed in on that browser, checks the link (`POST /api/password/reset/check`)
   and shows the login's name.
4. The person types the new password twice. `POST /api/password/reset`.
   The password must pass the password rule (E7); a refused password does
   not use the link up. The link is used up before the password is written,
   so it can never set 2.
5. They sign in with the new password.

A signed-in person who knows their password changes it on Your page
(`POST /api/me/password`, since 24 Sept 2026).

### The last date and the lock

| Setting (environment) | Default | Meaning |
|---|---|---|
| `MAIL_TRANSPORT` | not set | The sending mailbox, as an SMTP address. It counts only once it has answered a test sign-in (tried at start and every 10 minutes). Until then nobody is asked for an email and nobody is locked: a wrong password or host here switches nothing on. |
| `MAIL_FROM` | `VAN Systems <no-reply@van.com.pk>` | The sender shown. |
| `PUBLIC_URL` | Render's own address | The site's address used in links. Never taken from the caller's request. |
| `EMAIL_DOMAINS` | `van.com.pk,vgreen.com.pk` | Allowed mailbox domains (E1). |
| `EMAIL_LAST_DATE` | `2026-12-10` | Last date to confirm (E4), Pakistan time. |
| `EMAIL_GATE` | `launcher` | `off`: nobody is locked. `launcher`: after the last date the launcher will not open an app for an unconfirmed login. `enforce`: the server also refuses that login's app calls (HTTP 401, code `EMAIL_NOT_CONFIRMED`). |
| `MAIL_DEV_LOG` | not set | Local testing only: `1` prints each link to the server console instead of sending it. Never on the live server. |
| `PW_BREACH_CHECK` | on | `off` stops the server asking the public list of leaked passwords (E7, rule 4). The other 3 password rules stay. |

Rule: a login is locked only when ALL of these hold: the 2 tables exist, a
sending mailbox is set and has answered, the last date has passed, `EMAIL_GATE` is not
`off`, and the login has no confirmed email. So a missing migration or a
missing mailbox can never lock anyone out. If the list of confirmed logins
cannot be read, nobody is locked.

The person's own page (`/api/me`, `/api/me/*`), sign-in and People and
access (`/api/platform/*`) always stay open, so a locked person can add and
confirm, and a System Administrator can always work.

Not confirmed: when to switch `EMAIL_GATE` to `enforce`. With `launcher`
(the default) a person who types `/o2s` straight into the browser still
gets in. With `enforce`, O2S signs that person out without saying why,
because O2S's own page does not show the message yet (an O2S change).
Question for Tahir.

### Routes

| Route | Who | Does |
|---|---|---|
| `POST /api/me/email` | signed in | Add or change my company email (needs my current password); sends the confirm link. |
| `POST /api/email/confirm/check` | holder of the link | Is the link still good, and for which mailbox and login. Confirms nothing. |
| `POST /api/email/confirm` | holder of the link | Confirms the address (the button on the card). |
| `POST /api/password/forgot` | anyone | Sends a reset link to the login's confirmed mailbox. Same answer always. |
| `POST /api/password/reset/check` | holder of the link | Is the link still good, and for which login. |
| `POST /api/password/reset` | holder of the link | Sets the new password. |
| `DELETE /api/platform/people/:username/email` | System Administrator | Takes a login's email away (a wrong mailbox, or one handed to another person). |
| `GET /api/me` | signed in | Gains `account` (my email, waiting address, last date, locked) and, for C2M, `roleName`. Nothing removed. Since the redraw of Your page (5 Dec 2026) `account` also carries `confirmedDay`: the day the email was confirmed, in Pakistan time, as `YYYY-MM-DD`. |
| `GET /api/platform/users` | System Administrator | Each row gains `loginEmail`, `loginEmailPending`, `loginEmailConfirmedAt`; the answer gains `loginEmail` (last date, lock). |

Counts that stop abuse: 6 tries an hour per login to add an email (a
mistyped address is not counted); 3 reset links an hour per login. A link's own protection is its 256-bit random token.

**Logged actions** (all in `platform_access_log`, never a password or a
token): `email.add`, `email.confirm`, `email.remove`,
`account.reset_request`, `account.password_reset_email`.

### The password rule (E7)

Owner: Tahir (COO). Code: `platform-password.js`. Date: 5 Dec 2026.

| No. | Rule | Sentence the person sees |
|---|---|---|
| 1 | 8 or more characters. Longer is better: a phrase of several words is the best password. | "The password needs 8 or more characters. A phrase of several words is best." |
| 2 | At least 2 of these 3 kinds: letters, numbers, special characters. A space counts as a special character, so a phrase of several words passes. | "The password needs at least 2 of these 3: letters, numbers, special characters (a space counts)." |
| 3 | Not a commonly guessed password: the well-known ones ("Password1", "Welcome@123", "pakistan786"), also with capitals, numbers, signs and the usual swaps ("P@ssw0rd"); keyboard and number runs ("qwerty123", "a1b2c3d4"); VAN's own words and app codes ("van@2026", "O2S@2026!"); the person's own name, username or mailbox name. | "That password is one of the commonly guessed ones…" or "A password built from your own name, username or the company name is easy to guess…" |
| 4 | Not a password known from a data breach. | "That password is in a list of passwords leaked in data breaches…" |

Where it is asked (every place the platform sets a password):

| Place | Route |
|---|---|
| A person changes their own password (Your page; O2S's "Change my password" uses the same route) | `POST /api/me/password` |
| A person sets a new password from the emailed link | `POST /api/password/reset` |
| A System Administrator creates a login | `POST /api/platform/users` |
| A System Administrator sets a new password for someone | `POST /api/platform/people/:username/password` |
| A person made to choose a new password at sign-in | `POST /api/password/renew` |

The launcher shows the rule beside each of the 4 password fields and checks
rules 1 and 2 before sending. The server is the judge of all 4.

Rule 4 uses an outside service: the public "Pwned Passwords" list
(`api.pwnedpasswords.com`). The server sends the first 5 characters of the
SHA-1 of the password and compares the answer itself. The password never
leaves the server, and nothing about who is asking is sent. If the list does
not answer in 3 seconds the check is skipped and the other 3 rules decide,
so setting a password never depends on that service. Switch:
`PW_BREACH_CHECK=off`. Checked on 5 Dec 2026 from the development
computer: the list answered in about 1 second. Not confirmed: that the live
server (Render) can reach it; if it cannot, rule 4 is skipped there and
nothing else changes.

The rule judges NEW passwords only. The server holds only a scrambled form
of each existing password, so a password set before 5 Dec 2026 is not judged
until it is next changed. Tahir ruled the same day that everyone chooses a
new password once (E9): see "Everyone chooses a new password once".

Covered the same day by the O2S piece (O2S build 2026-12-05a, D-399 in
O2S's System Documentation): the 2 older O2S routes `POST /api/users`
and `PUT /api/users/:username` now ask the rule and mark the login as
set by an administrator; O2S's own "Change my password" box states the
rule; and O2S's sign-in page shows the server's sentence, with a link to
the front page, when a login is stopped (code `PASSWORD_CHANGE_NEEDED` or
`EMAIL_NOT_CONFIRMED`).

### Everyone chooses a new password once (E9, E10)

Owner: Tahir (COO). Code: `platform-pwstate.js` (mounted by 1 guarded line
in `server.js`), `launcher.html`. Table: migration `P004_password_state.sql`.
Date: 5 Dec 2026.

Why: a password set before the password rule (E7) cannot be judged, because
the server holds only its scrambled form. So each login chooses a new one
that the rule sees.

| Table | Field | Holds |
|---|---|---|
| `platform_password_state` | `account_id` (key) | The login, `auth_users.id`. At most 1 row per login. No row = has not chosen yet. |
| | `chosen_at` | When the person last chose their own password under the rule: on Your page, on the sign-in card, or through the emailed link. |
| | `set_by_admin_at` | When a System Administrator last set this login's password, or created the login. Not empty = the person must choose their own now. |

Rule: a login must choose a new password when (a) a System Administrator
set its password and the person has not chosen since, at any date; or (b)
it has never chosen and the day has come (`PW_CHANGE_FROM`, default
10 Dec 2026, from 00:00 Pakistan time).

Process:

1. Before the day, the launcher shows each person who has not chosen a note
   beside the greeting: "Choose a new password before 10 Dec 2026", with a
   button to the password box on Your page. A person who changes their
   password there has chosen and is not stopped on the day.
2. On the day, every login that has not chosen is signed out once: the
   apps stop answering its earlier sign-in (HTTP 401, code
   `PASSWORD_CHANGE_NEEDED`), so O2S and C2M return to their sign-in.
3. At sign-in (`POST /api/login`) the password is checked as always. If it
   is right and the login must choose, the answer is HTTP 403, code
   `PASSWORD_CHANGE_NEEDED`, with the sentence "You must choose a new
   password before you can sign in. Open the VAN Systems front page, sign in
   there and choose it. …" and no sign-in is given. O2S's own sign-in page
   shows that sentence as it is.
4. On the launcher's sign-in card the person then sees "Choose a new
   password": the new password twice. `POST /api/password/renew` (username,
   the password just typed, the new one). The new password must pass the
   password rule and differ from the old one. On success the person is
   signed in at once and the apps open.
5. `chosen_at` is written. The login is not asked again.

Settings (environment):

| Setting | Default | Meaning |
|---|---|---|
| `PW_CHANGE_FROM` | `2026-12-10` | The day, Pakistan time, from 00:00. A time may follow: `2026-12-10T06:00`. |
| `PW_CHANGE` | on | `off`: nobody is made to choose. The table is still kept up to date. |

Nothing is forced when the table is not there (P004 not run), when
`PW_CHANGE=off`, or when the state cannot be read. A fault here cannot stop
sign-in or the apps.

Routes:

| Route | Who | Does |
|---|---|---|
| `POST /api/password/renew` | a login that must choose | Checks the password just typed (wrong tries are counted with sign-in's own count: 10 in 15 minutes), sets the new one, signs the person in. Answers 409 for a login that does not need it. |
| `GET /api/me` | signed in | Gains `passwordState` (`from`, `started`, `needed`, `forced`, `why`, `chosenAt`); empty until P004 is run. `chosenAt` is the day the person last chose their own password, in Pakistan time, as `YYYY-MM-DD`, else empty: Your page shows it. Stays open for a login that must choose, so the launcher can say why. |
| `GET /api/platform/users` | System Administrator | Each row gains `passwordDue` (`rule`, `admin` or empty); the answer gains `passwordChange` (the day, and whether it has come). |

People and access shows a chip "New password due" with a count, and on each
person whether they still have to choose. Logged action:
`account.password_renew` (never the password).

Known limits. The System Administrators are made to choose like everyone
else. A person who forgets the new password uses "Forgot password?" (once
their company email is confirmed) or asks a System Administrator, whose
password then only lets them in (E10).

### Your page (launcher)

Under the ring on the landing view, on paper. A self-service page (Tahir,
5 Dec 2026, option A "status cards", chosen from 3 drawn options). It does
not list the systems again: the ring is that list. Owner: PLATFORM. Drawn
from `/api/me`.

| Part | Shows |
|---|---|
| Who you are | Name, username, title, and 1 line "Your roles": only the systems the person holds a role in, by the ring's short name (O2S, C2M). A system that is not open yet, a system the person has no role in, and an old role in a removed system (PD) are not shown. A System Administrator sees "System Administrator" and a button to People and access. Sign out. |
| Company email card | A tag that is always in view, then the address, 1 sentence and 1 button. The form opens inside the card when the button is pressed. |
| Password card | A tag that is always in view, 1 sentence and 1 button. The form opens inside the card when the button is pressed. |

Company email tag, by what `/api/me` `account` says:

| Tag | When | Button |
|---|---|---|
| Confirmed | an address is confirmed (with the day, `confirmedDay`) | Change my email (none while email is switched off) |
| One step left | a link was sent and not opened yet | Send the link again |
| Not added yet | no address, and the last date has not locked the login | Add my email |
| Needed now | no address and the login is locked (E4) | Add my email |
| Not open yet | email is not switched on (`ready` false) and no address is confirmed; an address waiting on record is still shown | none |

Password tag, by what `/api/me` `passwordState` says:

| Tag | When | Button |
|---|---|---|
| Due before 10 Dec 2026 | `needed`, before the day (the date is `from`) | Choose a new password |
| New password needed | `needed` and `forced` (the launcher sends such a login to the sign-in card first) | Choose a new password |
| Chosen on (day) | the person chose their own (`chosenAt`) | Change my password |
| no tag | `passwordState` is empty (P004 not run, or switched off) | Change my password |

The 2 notes beside the greeting ("Add my email", "Change my password")
open the matching card's form and bring it into view. A redraw keeps what
the person has typed in a form that stays open.

Not built: the full list of what a role may do. Each app keeps that itself
today (O2S in its own data, C2M in `c2m_role`) and answers only a System
Administrator. Since the redraw of 5 Dec 2026 Your page names the role
only; O2S says what each role does in its own Guide, "My job". The
full list comes with the central access service (study of 5 Dec 2026, waiting
for the CTO's comments).

### People and access

Look only (option 1, "paper desk", Tahir, 5 Dec 2026): paper, ink, green,
Fraunces and Public Sans. Every control is as it was. Added: a chip
"Email not confirmed" with a count, the person's sign-in email under Login
with a Remove button, and the 5 new actions in History and Activity.

### Shared logins: check of 5 Dec 2026

Live People and access, read on 5 Dec 2026: 23 logins, all switched on. Each
carries 1 person's name, and none matches the pattern O2S calls shared
(`kam`, `coo`, `cfo`, `qcm`, `aqcm`, `lab`, `prod`, `qa`, `sc`, `pm`,
`finance`, with or without a number). 0 of 23 had an email on file.
Not confirmed: whether any of the 23 is used by more than 1 person in
practice. The system keeps no record that could show it. From 10 Dec 2026 the
mailbox rule (E3) gives each login 1 owner.

### Tests

`tests/email-reset.test.js` (21 checks; throwaway database only, with P001
and P003 applied), `tests/launcher-mypage.test.js` (14 checks; reads the
files and runs Your page's drawing on made-up people, no database), `tests/password-rule.test.js` (14 checks; no
database, no network: the leaked list is played by a stand-in) and
`tests/password-force.test.js` (14 checks; throwaway database only, with
P001, P003 and P004 applied).

### Review of 5 Dec 2026 (same day, before any push)

A second reading of the new code found these, all corrected the same day:
the confirm link could be confirmed twice at the same moment and lose the
address (now the link is used up first); a sending mailbox that was set but
could not send would have locked people after the last date (now it must
answer first); opening the confirm link confirmed without a click (now a
button); a `name+tag@` address could link 1 mailbox to 2 logins (now
refused); a note from a link could show to the next person signing in on the
same browser (now cleared); what a person had typed into the password fields
was lost when Your page was redrawn (now kept).

## Preview as (built 7 December 2026, not pushed)

Tahir, 7 Dec 2026: "you need to find a solution to see other people screens as
you cant blindly read code and dont look screen". His rulings, by multiple
choice: read only; the System Administrator only; C2M and O2S first; 30
minutes; log only (the person is not told); the button on each person's row in
People and access; a role nobody holds can be previewed too; built inside each
app, so the sign-in stays the administrator's own and nothing is ever done in
the person's name.

- **Where it starts.** People and access, a person: a "Preview as" section
  with a button for each app the person holds a role in (O2S, C2M). Roles by
  app, a saved role that is not archived: "Preview <app> as this role". Each
  opens the app in a new tab: `/o2s?preview=<username>`,
  `/c2m?previewRole=<role key>` and so on.
- **Who.** Only a System Administrator (`isPlatformAdmin`). Each app checks
  it again on its own server side: C2M on every request of the preview tab
  (headers `X-C2M-Preview-User` or `X-C2M-Preview-Role`, GET only, every save
  refused); O2S at the start (`POST /api/o2s/preview`).
- **What the tab does.** A red band names the person or the role, says read
  only and gives the end time. Every save is stopped. Sign out ends the
  preview and never signs the administrator out. Nothing is marked seen.
  After 30 minutes the tab returns to the administrator's own page.
- **The record.** 1 line in `platform_access_log` per preview: action
  `preview`, module `c2m` or `o2s`, via `preview`, subject the username (so it
  shows in that person's history) or `role:<key>`; at most once in 30 minutes
  for the same administrator and person or role. The history reads "C2M page
  previewed (QC Head), read only".
- **Not changed.** The sign-in check (`auth`), `/api/login`, `/api/me`. No
  migration: the log table exists since P001.
- **Tests.** `tests/preview-as.test.js` (10 checks; no database);
  C2M `routes-233` and `page-233`; O2S `preview1207a`.
- **After the review of 7 December 2026** (code, data safety, workflow and
  screens; nothing saved in anyone's name). Fixed the same day: an O2S preview
  that cannot start stays read only and says why (it never turns into the
  administrator's own O2S); after 30 minutes both apps say "The preview ended
  ... what you press here is saved" until OK; a red frame and a badge stay in
  view; a role preview says it shows nothing given to a person by name; signing
  in inside an O2S preview tab works; going back to the launcher ends the
  preview for the tab; the administrator has no Preview button on his own row;
  a switched-off person and unsaved role changes are named; Activity no longer
  lists previews (they stay in the person's history); "exactly as they see it"
  became "as they see it", with the one-time sign-in pages named as not shown.
- **Known.** A log line at most once in 30 minutes per administrator and
  person or role, kept in the server's memory; a failed write shows only in
  the server's log.
- **Review round 2** (same day, all 3 reviewers: push, but know this). The corner badge was dropped (it covered buttons); the red frame stays. Activity shows role previews, because a role has no history of its own; person previews stay in the person's history only. An O2S preview that did not start keeps its place in the tab, so a reload tries again.

## Login names are fixed; deleting a login is refused (21 December 2026, built, not pushed)

Owner: Tahir. Source: the code audit of 17 Dec 2026, platform findings, fixed 21 Dec 2026.

1. **A username never changes** (Tahir, 21 Dec 2026: "Refuse rename"). `PUT /api/users/:username` refuses a
   different `username` with 400: "A login's username cannot be changed. Make a new login on People and access
   and switch this one off." Name, role and password changes through that route work as before. Why: a rename
   moved only the role rows; C2M's price-list grants (`c2m_list_grant`) and saved reports, O2S alert
   subscriptions, the access history and the switch-off stayed under the old name, and whoever was later given
   that name inherited them (security register S-29). No screen offered a rename: O2S's buttons stop at
   "access moved", and People and access never had one.
2. **A login is never deleted** (Tahir, 21 Dec 2026: "Refuse, switch off"; ruling of 27 Sept 2026, point 2
   above). `DELETE /api/users/:username` answers 410: "Deleting a login was removed on 21 Dec 2026. Switch it
   off on People and access instead: its history and roles are kept." Before, it removed the login for good and
   wrote nothing to the access log.
3. **1 username rule wherever a login is made**: letters, numbers, `.` `_` `-`, 2 to 60 characters, on People
   and access (server and the launcher's form, which now also says the name cannot be changed later) and on
   O2S's add-user route. Before, O2S's route took spaces, 1 character or any length, and People and access had
   no upper limit (the column holds 191).
4. **Smaller, same day:** a database password with `@` in it is now read whole (`parseMysqlUrl`, the password
   runs to the last `@`; nothing is decoded, so a working address reads as before). A database that cannot be
   reached at startup ends the server with 1 line, "Server not started: …", and exit code 1, instead of an
   unhandled error.

Tests: `tests/audit17-platform.test.js` (no database; 19 checks, failed on the old code), and
`tests/people-access.test.js` (throwaway copy only) now expects the delete refused, a rename refused, and
switch-off instead, and that a role change through that route is still logged. Not confirmed: whether anything outside this repo (a script, Nigehbaan) ever called the
rename or delete routes; nothing in this repo does except O2S's screens behind "access moved".

Security items found by the same audit and recorded, not fixed (per CLAUDE.md §2A): S-30 (the switch-off list
fails open at boot) and S-31 (a crafted sign-in header shows the error page with file paths).

## Ruling of 8 December 2026: the platform holds the access model (option B, not built)

Owner: Tahir (COO). Design page: "VAN Platform: Access Control and Master Data", tab Access control
(claude.ai artifact, private to Tahir).

1. **B, the platform holds it** (Tahir, 8 Dec 2026: "B, platform holds it"). The platform will keep every
   app's rights, roles and assignments in 1 set of tables. Each app lists its rights and asks the platform 1
   question on the server: may this person do this, here? Business rules inside a record (maker and checker,
   for example) stay in the app. This replaces point 5 of the ruling of 28 Oct 2026 (docs/ROLES-DESIGN.md
   §1), that each app keeps its own roles and rights. Until it is built, every rule above stands and the
   apps' roles services work as they do today.
2. **VAN builds its own ERP, in its own code; nothing is bought from outside** (Tahir, 8 Dec 2026, in his
   words: "We have to build our own ERP with our own coding and writting, we migt use best practices to code,
   documenration flowcharts from the refern ceworld best rpacties and eixsting ERP BUT NOTHING TO BE BOUGH FROM
   OUTSIDE"). So a bought or outside identity product is not used. If HRMS (its own server) has to share the
   sign-in, VAN writes a standard sign-in door (OpenID Connect) into the platform.

**Proposed with B, not yet ruled:** roles made of duties and duties made of rights, nothing given to a person
directly; several roles per person; every grant has a place (company, head office, plant, department,
warehouse) and dates; approval limits apart from place; conflict rules on duties, across apps; a second
approver for sensitive roles; a regular review; own logins for agents and outside systems; HRMS as the source
of people; the service as part of the platform, in today's server.

**Order (stages):** 0 rulings and the recovered 5 Dec design read; 1 platform tables and the 1 check, filled
from today's data, apps unchanged, a daily comparison to 0 differences (local database first, migration P005
and on, docs/IAM-DESIGN.md); 2 C2M asks the platform (with the collaborator's agreement); 3 new apps from
day 1; 4 O2S checks its saves on the server, then asks the platform (an O2S piece); 5 the parts above are
switched on, each by ruling.

**Ruled 8 Dec 2026 (Tahir: "Yes, wait for Ahmer"):** stage 1 does not start until Ahmer (CTO) has reviewed the
design page and Tahir says so. (Ahmer's own page of 5 Dec was deleted with its session; its text was recovered
on 8 Dec and is a tab of the design page; its comments were lost.)

**Not confirmed / open for Tahir:** several roles per person;
whether head office is its own level; approval limits as amounts per duty; which roles need a second approver
and who approves; how often access is reviewed; when HRMS becomes the source of people.

## Ruling of 27 December 2026: a manager may give access from a set list (not built)

Owner: Tahir (COO). Design: the platform design draft, tab "People and teams" (`docs/design/`).

1. **Ruled (Tahir, 27 Dec 2026: "Yes, set list"):** a manager may give ordinary access to the manager's own team,
   from a list set for that manager. Sensitive access needs a second yes.
2. **What it replaces:** the part of the 28 October 2026 ruling that only a System Administrator **gives** roles.
   Unchanged: only a System Administrator creates roles, sets their rights and writes the managers' lists.
3. **What follows from it, as told to Tahir before his yes:** extra duties move from each app (26 September 2026,
   point 5) to the platform and carry an end date.
4. **Until it is built, every rule above stands** and only a System Administrator gives access. The build waits for
   the CTO's review (ruling of 8 December 2026).

**Suggested, not ruled:** the 9 limits in detail, the rules for a stand-in, which access counts as sensitive, the
second owner of each app, a review every 6 months, which managers get a list and what is on each.

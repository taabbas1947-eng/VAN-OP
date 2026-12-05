# VAN Systems — the VAN Operations Platform

One sign-in and one server for Vital Agri Nutrients' operations apps.
**Code and data are separate**: the code lives here (GitHub → Render); the
team's live data lives in an external **MySQL database on HostGator** that
survives every deploy.

**Before changing anything, read `CLAUDE.md`.** It says which files belong to
which app, the standing rules, and where things stand today (§3.0).

## What is in here

| Path | What it is |
|---|---|
| `server.js` | The Node/Express server. Sign-in, `/api/me`, People and access (`/api/platform/*`), O2S's routes, and it mounts the apps (O2S alerts, C2M). |
| `launcher.html` | The front door at `/`: sign-in (with Forgot password), a part of the ring per app, **Your page** (self-service: each person's details and roles, and where their company email and password stand), and **People and access** (every person, their details, their role in each app, who holds what). |
| `platform-email.js` | Company email on every login and password reset by email (5 Dec 2026). Rules and settings: `docs/ACCESS-MODEL.md`. |
| `platform-password.js` | The one password rule (5 Dec 2026): 8 or more characters, 2 of 3 kinds, commonly guessed and leaked passwords refused. Asked wherever the platform sets a password. |
| `platform-pwstate.js` | Everyone chooses a new password once, from 10 Dec 2026; a password set by a System Administrator only lets the person in (5 Dec 2026, migration P004). |
| `apps/o2s/` | **O2S — Order to Ship.** `o2s.html` is the whole app. Live and in daily use. Tests in `apps/o2s/tests/`; manuals, specs and parked work in `apps/o2s/docs/`. |
| `apps/c2m/` | **C2M — Cost to Margin.** `c2m.html`, `c2m-routes.js` (every `/c2m` and `/api/c2m/*` route), engine, lib, O2S copy, price-list PDFs, `migrations/`, `docs/`. Live in stages since 17 Oct 2026. |
| `apps/nigehbaan/` | **Nigehbaan** (compliance and risk): plan and demo; not built yet. |
| (PD) | **PD — Product Development was removed on 17 Oct 2026**; the collaborator's C2L replaces it. Its files are in git history. |
| `migrations/` | The platform's database changes: P001 (people and the access log), P002 (PD removed), P003 (login email and one-time links), P004 (who has chosen their own password), the 25 Sept role reconcile. |
| `docs/` | The platform's documents: design, access model, architecture, restructure plan, and the **security register**. |
| `tests/` | The platform's tests. Run only against a throwaway database copy. |
| `OP-HANDOFF.md` | The index of the session logs. The platform's log is `OP-HANDOFF-PLATFORM.md`; each app keeps its own in its folder (`apps/o2s/OP-HANDOFF-O2S.md`, `apps/c2m/OP-HANDOFF-C2M.md`, `apps/nigehbaan/OP-HANDOFF-NIGEHBAAN.md`). Start at the last "RESUME HERE" entry. |

**The repo is the platform.** Everything at the root belongs to it; each app
(`apps/o2s/`, `apps/c2m/`, and every app to come) lives in its own folder under `apps/` with its own
`docs/`, `tests/` and log.

Not in this repo: **HRMS** (a separate Django app with its own login; the
launcher links to it) and **Nigehbaan** (the compliance app, being built in
its own folder, to join this server as a module).

## How access works (short version)

- A **person** (`platform_people`) is separate from a **login** (`auth_users`).
- Each login holds **1 role per app** (`user_module_roles`), set only on
  People and access. Each app decides what its roles may do.
- Every change to people, logins and roles is written to an append-only
  **access log** (`platform_access_log`).
- Full description: `docs/ACCESS-MODEL.md`.

## Run locally

1. XAMPP with MySQL/MariaDB running and a database called `van_platform`.
2. A `.env` file in this folder (never committed) with
   `DATABASE_URL=mysql://root:@127.0.0.1:3306/van_platform` and a fixed
   `SESSION_SECRET`.
3. `npm install`, then `npm start` → http://localhost:3000

Always set `DATABASE_URL`. Without it the server falls back to a local file
store in `data/` (unused since the move to MySQL); C2M and People and access
need the database.

## Database changes

Migrations run on the **local database first**; production is applied by
hand later, when Tahir chooses (`CLAUDE.md` §2). HostGator's phpMyAdmin SQL
tab stays on `information_schema`, so every production statement names the
database (`jodilkah_vanop_db.<table>`); each migration has a `.PRODUCTION.sql`
or schema-qualified copy for that.

## Deploy

Commit and push with GitHub Desktop → Render deploys `main` automatically.
The data is untouched by a deploy. Render needs 2 environment variables:
`DATABASE_URL` (the HostGator MySQL) and `SESSION_SECRET` (a fixed long
random string, so sign-ins survive restarts). In HostGator cPanel → Remote
MySQL, Render's outbound host must be allowed. For company email and password
reset by email Render also needs `MAIL_TRANSPORT` (the sending mailbox) and
`MAIL_FROM`; until they are set, nobody is asked for an email or locked
(`docs/ACCESS-MODEL.md`).

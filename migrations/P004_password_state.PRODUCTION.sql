-- ===========================================================================
-- PLATFORM · P004_password_state.PRODUCTION.sql — who has chosen their own password
-- under the password rule, and whose password was set by an administrator
--
-- Written 5 December 2026, on Tahir's rulings the same day:
--   1. Everyone is made to choose a new password once ("yes, force them to
--      set a new password"), from 10 Dec 2026. A password set before the
--      password rule cannot be judged by the server (it holds only a
--      scrambled form), so each login chooses a new one that the rule sees.
--   2. Everyone is signed out once on that day, so the same day everyone
--      signs in again and chooses.
--   3. The System Administrator keeps "Set new password". A password set by
--      an administrator, and the first password of a new login, works only
--      to get in: the person must then choose their own.
--
-- WHAT IT DOES
--   * Creates platform_password_state: at most 1 row per login
--     (auth_users.id).
--       chosen_at        when the person last chose their own password
--                        under the rule (Your page, the sign-in card, or
--                        the emailed link). NULL = not yet.
--       set_by_admin_at  when a System Administrator last set this login's
--                        password. Not NULL = the person must choose their
--                        own at their next sign-in.
--   * The table starts EMPTY. A login with no row has not chosen yet.
--
-- WHAT HAPPENS ONCE IT IS THERE
--   * Before 10 Dec 2026 (setting PW_CHANGE_FROM): nobody is stopped. The
--     launcher shows each person a note asking them to choose a new password.
--     A person who does so is not stopped on 10 Dec.
--   * From 10 Dec 2026, 00:00 Pakistan time: a login that has not chosen is
--     signed out of every app, and at sign-in is asked to choose a new
--     password before anything opens.
--   * Without this table the server forces nothing: sign-in works as before.
--
-- WHAT IT DOES NOT DO
--   * It does not ALTER, UPDATE or DELETE anything in auth_users or any other
--     table. No password is changed by this file.
--
-- SAFE TO RUN TWICE: CREATE TABLE IF NOT EXISTS only.
--
-- HOW TO RUN (PRODUCTION): paste this whole file into the SQL tab of phpMyAdmin
-- on HostGator. Every table is named with its database, jodilkah_vanop_db, so
-- it does not matter which database is selected. The local copy is
-- P004_password_state.sql.
--
-- Applied: see OP-HANDOFF-PLATFORM.md, entry of 5 Dec 2026 (the second one).
-- ===========================================================================

-- BEFORE: how many logins there are (each will choose a new password once).
SELECT COUNT(*) AS logins FROM jodilkah_vanop_db.auth_users;

CREATE TABLE IF NOT EXISTS jodilkah_vanop_db.platform_password_state (
  account_id      INT       NOT NULL PRIMARY KEY,
  chosen_at       DATETIME  NULL,
  set_by_admin_at DATETIME  NULL,
  updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_platform_password_state_account FOREIGN KEY (account_id)
    REFERENCES jodilkah_vanop_db.auth_users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- AFTER: the table exists; on a first run nobody has chosen yet.
SELECT (SELECT COUNT(*) FROM jodilkah_vanop_db.auth_users) AS logins,
       (SELECT COUNT(*) FROM jodilkah_vanop_db.platform_password_state WHERE chosen_at IS NOT NULL) AS have_chosen,
       (SELECT COUNT(*) FROM jodilkah_vanop_db.platform_password_state WHERE set_by_admin_at IS NOT NULL) AS set_by_administrator;

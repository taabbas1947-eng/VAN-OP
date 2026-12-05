-- ===========================================================================
-- PRODUCTION COPY of P003_login_email_and_reset.sql — generated, do not edit
-- by hand; regenerate from the local file. Every table is written as
-- jodilkah_vanop_db.<table> because HostGator's phpMyAdmin SQL tab stays on
-- information_schema. Paste the whole file into the SQL tab.
-- ===========================================================================
-- ===========================================================================
-- PLATFORM · P003_login_email_and_reset.sql — a company email on every login,
-- and the one-time links for confirming it and for resetting a password
--
-- Written 5 December 2026, on Tahir's rulings the same day:
--   1. Every login is linked to the person's own company mailbox
--      (van.com.pk or vgreen.com.pk). The person adds it and confirms it
--      from a link sent to that mailbox.
--   2. No shared login: 1 login has 1 mailbox, and 1 mailbox belongs to
--      1 login. The UNIQUE key on email below is what refuses a second.
--   3. A person who forgot their password gets a link to the confirmed
--      mailbox and sets a new one.
--
-- WHAT IT DOES
--   * Creates platform_login_email: at most 1 row per login (auth_users.id).
--     email is the CONFIRMED address (NULL until the link is opened);
--     pending_email is an address waiting for its link.
--   * Creates platform_email_token: 1 row per link sent. Only the SHA-256 of
--     the link's token is kept, never the token. A link works once and
--     expires (confirm: 24 hours; reset: 30 minutes).
--
-- WHAT IT DOES NOT DO
--   * It does not ALTER, UPDATE or DELETE anything in auth_users,
--     user_module_roles or platform_people. O2S and C2M read those as before.
--   * It adds no email for anybody and locks nobody. Both tables start empty.
--   * platform_people.email (a contact address the System Administrator
--     types) is left as it is. It is not used for sign-in or reset.
--
-- SAFE TO RUN TWICE: CREATE TABLE IF NOT EXISTS only.
--
-- HOW TO RUN (LOCAL): in phpMyAdmin select the van_platform database FIRST,
-- then paste this whole file into the SQL tab. For production use
-- P003_login_email_and_reset.PRODUCTION.sql, which names the database on
-- every table.
--
-- Applied: see OP-HANDOFF-PLATFORM.md, entry of 5 Dec 2026.
-- ===========================================================================

-- BEFORE: how many logins there are (each will need 1 mailbox).
SELECT COUNT(*) AS logins FROM jodilkah_vanop_db.auth_users;

CREATE TABLE IF NOT EXISTS jodilkah_vanop_db.platform_login_email (
  account_id    INT          NOT NULL PRIMARY KEY,
  email         VARCHAR(191) NULL,
  confirmed_at  DATETIME     NULL,
  pending_email VARCHAR(191) NULL,
  pending_at    DATETIME     NULL,
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_platform_login_email_email (email),
  CONSTRAINT fk_platform_login_email_account FOREIGN KEY (account_id)
    REFERENCES jodilkah_vanop_db.auth_users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS jodilkah_vanop_db.platform_email_token (
  token_id    BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
  account_id  INT          NOT NULL,
  purpose     ENUM('confirm','reset') NOT NULL,
  email       VARCHAR(191) NOT NULL,
  token_hash  CHAR(64)     NOT NULL,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at  DATETIME     NOT NULL,
  used_at     DATETIME     NULL,
  UNIQUE KEY uq_platform_email_token_hash (token_hash),
  KEY ix_platform_email_token_account (account_id, purpose),
  CONSTRAINT fk_platform_email_token_account FOREIGN KEY (account_id)
    REFERENCES jodilkah_vanop_db.auth_users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- AFTER: both tables exist and are empty on a first run.
SELECT (SELECT COUNT(*) FROM jodilkah_vanop_db.platform_login_email) AS login_emails,
       (SELECT COUNT(*) FROM jodilkah_vanop_db.platform_email_token) AS links_sent;

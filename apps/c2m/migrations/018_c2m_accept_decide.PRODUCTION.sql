-- PRODUCTION variant of 018_c2m_accept_decide.sql for HostGator phpMyAdmin (SQL tab). Same content; keep both in step.
-- Run once, by hand. Tables are written with their database name, because the SQL tab there stays on information_schema.
-- =============================================================================
-- C2M migration 018 (D-199, 1 Dec 2026; Tahir's rulings of 1 Dec 2026):
--   1. c2m_accept: a pack price or a white label client the COO accepts below target, with a reason and a review date.
--      While it holds, the pack or client shows grey "Accepted to <date>" and leaves the red counts; it turns red again by
--      itself when its cost rises, its price falls, its GP falls more than 2 points below the accepted GP, or the date passes.
--   2. decide_reason on c2m_setting_request and c2m_target_request: the reason the COO gives when he refuses one, which the
--      CFO now reads (a refusal needed no reason before, A4 of the review of 1 Dec 2026).
-- Changes nothing else; no O2S, C2L or platform table is touched. Safe to run twice: the table is made only when missing,
-- each column only when missing.
-- Until it runs, C2M works as before: Accept below target says the migration is needed, and a refusal is saved without its reason.
-- Documentation: apps/c2m/docs/04-database-schema.md (4.25), 06-decisions.md (D-199), 10-data-dictionary.md (10.31)
-- =============================================================================
CREATE TABLE IF NOT EXISTS jodilkah_vanop_db.c2m_accept (           -- accepted below target, until a review date (D-199)
  id INT AUTO_INCREMENT PRIMARY KEY,
  kind VARCHAR(10) NOT NULL,                    -- pack | client
  ref VARCHAR(160) NOT NULL,                    -- the pack id, or the client's name
  reason VARCHAR(400) NOT NULL,
  until_day DATE NOT NULL,                      -- the review date: red again after it
  gp_at DECIMAL(8,3) NULL,                      -- GP % when accepted
  cost_at DECIMAL(12,4) NULL,                   -- cost per kg or L when accepted (pack)
  price_at DECIMAL(12,4) NULL,                  -- price per kg or L when accepted (pack)
  status VARCHAR(12) NOT NULL DEFAULT 'active', -- active | ended | replaced
  by_user VARCHAR(64) NOT NULL,
  at DATETIME NOT NULL,
  ended_by VARCHAR(64) NULL,
  ended_at DATETIME NULL,
  KEY ix_accept (kind, ref, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 ROW_FORMAT=DYNAMIC;

SET @has := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'jodilkah_vanop_db' AND table_name = 'c2m_setting_request' AND column_name = 'decide_reason');
SET @sql := IF(@has = 0, 'ALTER TABLE jodilkah_vanop_db.c2m_setting_request ADD COLUMN decide_reason VARCHAR(400) NULL', 'SELECT ''c2m_setting_request.decide_reason already there'' AS note');
PREPARE st FROM @sql; EXECUTE st; DEALLOCATE PREPARE st;

SET @has := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'jodilkah_vanop_db' AND table_name = 'c2m_target_request' AND column_name = 'decide_reason');
SET @sql := IF(@has = 0, 'ALTER TABLE jodilkah_vanop_db.c2m_target_request ADD COLUMN decide_reason VARCHAR(400) NULL', 'SELECT ''c2m_target_request.decide_reason already there'' AS note');
PREPARE st FROM @sql; EXECUTE st; DEALLOCATE PREPARE st;

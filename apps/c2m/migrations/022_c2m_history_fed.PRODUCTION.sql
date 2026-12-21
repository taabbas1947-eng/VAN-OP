-- PRODUCTION variant of 022_c2m_history_fed.sql for HostGator phpMyAdmin (SQL tab). Same content; keep both in step.
-- Run once, by hand. Tables are written with their database name, because the SQL tab there stays on information_schema.
-- =============================================================================
-- C2M migration 022 (D-241, 21 Dec 2026; Tahir's rulings of 21 Dec 2026): last year's O2S sales kept at the year-end reset, and FED
--   by truck date.
--   kept_at, kept_tag on c2m_o2s_po_line, c2m_o2s_truck and c2m_o2s_production: a row the first pull after the COO's year-end reset
--   in O2S no longer finds is kept as history (kept_at = when, kept_tag = which reset) instead of being removed; a kept PO line has
--   no open kg. NULL = a row of O2S's current data.
--   net_price on c2m_o2s_truck: the truck's price per kg or L without FED, worked out at the FED in force on its truck date.
--   NULL = not worked out yet (the next pull fills it); until then the PO line's price is used, as before.
--   c2m_fed_rate: the dated FED list, 1 row per change (from_date, pct). Seeded with today's FED setting from 1 Jan 2000, so every
--   truck already in C2M keeps the FED it was worked out at (5%, the only FED C2M has had, D-72).
-- Changes nothing else; no O2S, C2L or platform table is touched. Safe to run twice: each column and the table are added only when
--   missing, and the seed row only when the list is empty.
-- Run on the local database first. Production later, by hand, with 022_c2m_history_fed.PRODUCTION.sql.
-- Until it runs, C2M works as before: a pull removes what O2S no longer holds, and every sale uses today's FED.
-- Documentation: apps/c2m/docs/04-database-schema.md (4.29), 06-decisions.md (D-241), 10-data-dictionary.md (10.36)
-- =============================================================================
SET @has := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'jodilkah_vanop_db' AND table_name = 'c2m_o2s_po_line' AND column_name = 'kept_at');
SET @sql := IF(@has = 0, 'ALTER TABLE jodilkah_vanop_db.c2m_o2s_po_line ADD COLUMN kept_at DATETIME NULL, ADD COLUMN kept_tag VARCHAR(80) NULL', 'SELECT ''c2m_o2s_po_line.kept_at already there'' AS note');
PREPARE st FROM @sql; EXECUTE st; DEALLOCATE PREPARE st;
SET @has := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'jodilkah_vanop_db' AND table_name = 'c2m_o2s_truck' AND column_name = 'kept_at');
SET @sql := IF(@has = 0, 'ALTER TABLE jodilkah_vanop_db.c2m_o2s_truck ADD COLUMN kept_at DATETIME NULL, ADD COLUMN kept_tag VARCHAR(80) NULL', 'SELECT ''c2m_o2s_truck.kept_at already there'' AS note');
PREPARE st FROM @sql; EXECUTE st; DEALLOCATE PREPARE st;
SET @has := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'jodilkah_vanop_db' AND table_name = 'c2m_o2s_truck' AND column_name = 'net_price');
SET @sql := IF(@has = 0, 'ALTER TABLE jodilkah_vanop_db.c2m_o2s_truck ADD COLUMN net_price DECIMAL(12,4) NULL', 'SELECT ''c2m_o2s_truck.net_price already there'' AS note');
PREPARE st FROM @sql; EXECUTE st; DEALLOCATE PREPARE st;
SET @has := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'jodilkah_vanop_db' AND table_name = 'c2m_o2s_production' AND column_name = 'kept_at');
SET @sql := IF(@has = 0, 'ALTER TABLE jodilkah_vanop_db.c2m_o2s_production ADD COLUMN kept_at DATETIME NULL, ADD COLUMN kept_tag VARCHAR(80) NULL', 'SELECT ''c2m_o2s_production.kept_at already there'' AS note');
PREPARE st FROM @sql; EXECUTE st; DEALLOCATE PREPARE st;
CREATE TABLE IF NOT EXISTS jodilkah_vanop_db.c2m_fed_rate (
  from_date DATE PRIMARY KEY,                   -- the FED below is in force from this day until the next row's day
  pct DECIMAL(6,3) NOT NULL,                    -- FED %, e.g. 5.000
  set_by VARCHAR(64) NOT NULL,
  set_at DATETIME NOT NULL,
  why VARCHAR(200) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 ROW_FORMAT=DYNAMIC;
INSERT INTO jodilkah_vanop_db.c2m_fed_rate (from_date, pct, set_by, set_at, why)
  SELECT '2000-01-01', COALESCE((SELECT CAST(v AS DECIMAL(6,3)) FROM jodilkah_vanop_db.c2m_setting WHERE k = 'fed_pct' AND TRIM(v) REGEXP '^[0-9]+(\\.[0-9]+)?$'), 5), 'migration 022', NOW(), 'FED in force before the dated list (D-72, D-241)'
  FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM jodilkah_vanop_db.c2m_fed_rate);

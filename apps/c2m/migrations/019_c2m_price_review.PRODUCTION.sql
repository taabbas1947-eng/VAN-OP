-- PRODUCTION variant of 019_c2m_price_review.sql for HostGator phpMyAdmin (SQL tab). Same content; keep both in step.
-- Run once, by hand. Tables are written with their database name, because the SQL tab there stays on information_schema.
-- =============================================================================
-- C2M migration 019 (D-200, 1 Dec 2026; Tahir's rulings of 1 Dec 2026): the monthly price cycle.
--   1. c2m_review: the CFO's monthly review of each VAN brand list and each white label client, for a month: "No change", or a package
--      of new prices. 1 per list or client per month.
--   2. batch_id on c2m_price: the white label prices the CFO sends together for 1 client, approved or sent back by the COO as a whole.
-- Changes nothing else; no O2S, C2L or platform table is touched. Safe to run twice: the table is made only when missing, the column
-- and its key only when missing.
-- Until it runs, C2M works as before: client prices go 1 at a time, a VAN list is renewed with Renew, and the monthly review says the
-- migration is needed. The new dates (no Monday rule) and the PDFs C2M issues itself work without it.
-- Documentation: apps/c2m/docs/04-database-schema.md (4.26), 06-decisions.md (D-200), 10-data-dictionary.md (10.32)
-- =============================================================================
CREATE TABLE IF NOT EXISTS jodilkah_vanop_db.c2m_review (           -- the CFO's monthly price review (D-200)
  id INT AUTO_INCREMENT PRIMARY KEY,
  kind VARCHAR(10) NOT NULL,                    -- list | client
  ref VARCHAR(160) NOT NULL,                    -- dist | dealer | farmer, or the client's name
  month CHAR(7) NOT NULL,                       -- YYYY-MM, the month reviewed
  outcome VARCHAR(10) NOT NULL,                 -- nochange | package
  ref_id INT NULL,                              -- the list revision, or the price package (batch_id)
  by_user VARCHAR(64) NOT NULL,
  at DATETIME NOT NULL,
  issued TINYINT(1) NOT NULL DEFAULT 0,         -- a client's "No change": 1 once its monthly list is issued
  UNIQUE KEY uq_review (kind, ref, month)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 ROW_FORMAT=DYNAMIC;

SET @has := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'jodilkah_vanop_db' AND table_name = 'c2m_price' AND column_name = 'batch_id');
SET @sql := IF(@has = 0, 'ALTER TABLE jodilkah_vanop_db.c2m_price ADD COLUMN batch_id INT NULL, ADD KEY ix_price_batch (batch_id)', 'SELECT ''c2m_price.batch_id already there'' AS note');
PREPARE st FROM @sql; EXECUTE st; DEALLOCATE PREPARE st;

-- PRODUCTION variant of 020_c2m_list_bundle.sql for HostGator phpMyAdmin (SQL tab). Same content; keep both in step.
-- Run once, by hand. Tables are written with their database name, because the SQL tab there stays on information_schema.
-- =============================================================================
-- C2M migration 020 (D-202, 1 Dec 2026; Tahir's rulings of 1 Dec 2026): 1 send for all 5 VAN price lists.
--   bundle_id on c2m_list_revision: the revisions of the distributor and dealer list, the Sindh list and the farmer lists that the
--   CFO sends together from the master price table; the COO approves or sends back the whole send.
-- Changes nothing else; no O2S, C2L or platform table is touched. Safe to run twice: the column and its key are added only when missing.
-- Until it runs, the master table sends 1 revision per list as before, and List prices keeps its cards.
-- Documentation: apps/c2m/docs/04-database-schema.md (4.27), 06-decisions.md (D-202), 10-data-dictionary.md (10.33)
-- =============================================================================
SET @has := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'jodilkah_vanop_db' AND table_name = 'c2m_list_revision' AND column_name = 'bundle_id');
SET @sql := IF(@has = 0, 'ALTER TABLE jodilkah_vanop_db.c2m_list_revision ADD COLUMN bundle_id INT NULL, ADD KEY ix_lrev_bundle (bundle_id)', 'SELECT ''c2m_list_revision.bundle_id already there'' AS note');
PREPARE st FROM @sql; EXECUTE st; DEALLOCATE PREPARE st;

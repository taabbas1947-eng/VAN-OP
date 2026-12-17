-- O2S: earlier copies of the O2S data (A3 of the O2S Pending List; Tahir, 17 Dec 2026: "Every hour, keep 24").
-- Apply by hand: your local database (XAMPP, van_platform) first, then the live database in phpMyAdmin when you choose.
-- Adds 1 new table only. Changes no existing table and no data. Safe to run twice (IF NOT EXISTS).
-- Until this table exists, O2S saves exactly as before, without copies (the server log says so once).
-- After it exists, the server copies the stored O2S data here before a save when the newest copy is an hour old
-- or more, and keeps only the newest 24 copies (about 4 MB each, about 100 MB in all). apps/o2s/o2s-statesafe.js.

CREATE TABLE IF NOT EXISTS o2s_state_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  rev INT NOT NULL,
  saved_at DATETIME NOT NULL,
  bytes INT NULL,
  data LONGTEXT,
  KEY ix_o2s_hist_saved (saved_at)
) DEFAULT CHARSET=utf8mb4;

-- Check: the table is there and empty (the first copy is made at the next save).
SELECT COUNT(*) AS copies FROM o2s_state_history;

-- To see the copies later (read only):
--   SELECT id, rev, saved_at, bytes FROM o2s_state_history ORDER BY id DESC;
-- To get one back, do NOT write app_state by hand. Export that row's data column to a .json file and give it to the COO,
-- who restores it in O2S with Correct a record, Import a snapshot (it keeps the restore in the log and the server allows it).

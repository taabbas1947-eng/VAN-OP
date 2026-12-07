-- PRODUCTION variant of 021_c2m_list_groups.sql for HostGator phpMyAdmin (SQL tab). Same content; keep both in step.
-- Run once, by hand. Tables are written with their database name, because the SQL tab there stays on information_schema.
-- =============================================================================
-- C2M migration 021 (D-231, 7 Dec 2026; Tahir's rulings of 7 Dec 2026): the nutrient group of each VAN brand product on the price lists.
--   list_group on c2m_client_product: N, P, K, NPK, SEC (secondary nutrients), MICRO (micronutrients) or SOIL (soil amendment),
--   the 7 product families of van.com.pk; the lists print in that order, NPK after Potash, Secondary before Micronutrients.
--   list_ord: the product's place in its group (1 = first), as the website orders it; in a group the solids print first, then the
--   liquids (sold per L), each part in list_ord order. V-NPK 20:20:20, Chelated Zinc, V-Borate 17% and Bio Dividend are not on the
--   website: Tahir placed them (7 Dec 2026), each at the end of its part.
--   The 29 VAN brand products (and Green Sulfur (outsourced), out of use) are filled in below, by name. Vibrant was renamed
--   Humi Grow Plus (Vibrant) on 7 Dec 2026: both names are listed, so the file fits a database from before and after the rename.
-- Changes nothing else; no O2S, C2L or platform table is touched. Safe to run twice: the columns are added only when missing, and
--   a product's group is filled only while it is empty, so a group set later in C2M is never overwritten.
-- Until it runs, the lists print as before: products A to Z, packs small to large, no group headings.
-- Documentation: apps/c2m/docs/04-database-schema.md (4.28), 06-decisions.md (D-231), 10-data-dictionary.md (10.34)
-- =============================================================================
SET @has := (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = 'jodilkah_vanop_db' AND table_name = 'c2m_client_product' AND column_name = 'list_group');
SET @sql := IF(@has = 0, 'ALTER TABLE jodilkah_vanop_db.c2m_client_product ADD COLUMN list_group VARCHAR(8) NULL, ADD COLUMN list_ord SMALLINT NULL', 'SELECT ''c2m_client_product.list_group already there'' AS note');
PREPARE st FROM @sql; EXECUTE st; DEALLOCATE PREPARE st;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'N', list_ord = 1 WHERE channel = 'VAN brand' AND brand = 'Vital Urea' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'N', list_ord = 2 WHERE channel = 'VAN brand' AND brand = 'Nitro Sulfur' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'P', list_ord = 1 WHERE channel = 'VAN brand' AND brand = 'V-Ammonium Phosphate' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'P', list_ord = 2 WHERE channel = 'VAN brand' AND brand = 'Green Phosphate' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'P', list_ord = 3 WHERE channel = 'VAN brand' AND brand = 'Fusion Phosphate' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'P', list_ord = 4 WHERE channel = 'VAN brand' AND brand = 'V-Germinator Pro' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'K', list_ord = 1 WHERE channel = 'VAN brand' AND brand = 'Vital Potash' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'K', list_ord = 2 WHERE channel = 'VAN brand' AND brand = 'Fusion Potash Granular' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'K', list_ord = 3 WHERE channel = 'VAN brand' AND brand = 'Fusion Potash Powder' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'K', list_ord = 4 WHERE channel = 'VAN brand' AND brand = 'VL-Potash' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'K', list_ord = 5 WHERE channel = 'VAN brand' AND brand = 'VL-Potash Special' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'K', list_ord = 6 WHERE channel = 'VAN brand' AND brand = 'V-Potash Plus' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'NPK', list_ord = 1 WHERE channel = 'VAN brand' AND brand = 'Crop Star' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'NPK', list_ord = 2 WHERE channel = 'VAN brand' AND brand = 'VL-NPK' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'NPK', list_ord = 3 WHERE channel = 'VAN brand' AND brand = 'V-NPK 20:20:20' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'SEC', list_ord = 1 WHERE channel = 'VAN brand' AND brand = 'Cal-Mag V' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'SEC', list_ord = 2 WHERE channel = 'VAN brand' AND brand = 'V-Mg Essential' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'SEC', list_ord = 3 WHERE channel = 'VAN brand' AND brand = 'Green Sulfur' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'SEC', list_ord = 4 WHERE channel = 'VAN brand' AND brand = 'Green Sulfur (outsourced)' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'MICRO', list_ord = 1 WHERE channel = 'VAN brand' AND brand = 'VL-Micro Mix' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'MICRO', list_ord = 2 WHERE channel = 'VAN brand' AND brand = 'VL-Boron' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'MICRO', list_ord = 3 WHERE channel = 'VAN brand' AND brand = 'V-Zinc' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'MICRO', list_ord = 4 WHERE channel = 'VAN brand' AND brand = 'V-Transfarm' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'MICRO', list_ord = 5 WHERE channel = 'VAN brand' AND brand = 'Chelated Zinc' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'MICRO', list_ord = 6 WHERE channel = 'VAN brand' AND brand = 'V-Borate 17%' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'SOIL', list_ord = 1 WHERE channel = 'VAN brand' AND brand = 'V-Compost' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'SOIL', list_ord = 2 WHERE channel = 'VAN brand' AND brand = 'Humi Grow' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'SOIL', list_ord = 3 WHERE channel = 'VAN brand' AND brand = 'Humi Grow Plus (Vibrant)' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'SOIL', list_ord = 3 WHERE channel = 'VAN brand' AND brand = 'Vibrant' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'SOIL', list_ord = 4 WHERE channel = 'VAN brand' AND brand = 'Tornado' AND list_group IS NULL;
UPDATE jodilkah_vanop_db.c2m_client_product SET list_group = 'SOIL', list_ord = 5 WHERE channel = 'VAN brand' AND brand = 'Bio Dividend' AND list_group IS NULL;

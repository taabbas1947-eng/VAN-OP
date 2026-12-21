/* ============================================================================
 * C2M cost engine. Loads masters from the database and computes, for every client
 * pack: today's cost (materials + packing + conversion + freight), the approved
 * cost, and the dated cost in force on any day (ruling 14 Oct, 5f: cost by date).
 * Pure formulas live in c2m-lib.js; this file only gathers data and applies them.
 * ==========================================================================*/
'use strict';
const lib = require('./c2m-lib');

const today = () => lib.pkToday();

async function loadSettings(q) {
  const [rows] = await q('SELECT k, v, label, needs_approval FROM c2m_setting');
  const s = {}; rows.forEach(r => { s[r.k] = r.v == null || String(r.v).trim() === '' || !isFinite(Number(r.v)) ? null : Number(r.v); /* C1, 24 Nov 2026: a blank or non-numeric value is 'not set' (null), never 0; each reader has its own default */ if (r.k === 'budget_gp') r.needs_approval = 1; }); // 1.0.0: the company GP target is every untargeted product's target (D-75), so it waits for Tahir like a product target (review 19 Oct)
  return { values: s, rows };
}

/** Latest rate per material grade (and the one before it, for the rate warning). */
const NUT_LOGGED = new Set(); // each unreadable grade is named in the log once per server run, not on every page
async function loadRates(q) {
  const [rows] = await q(`SELECT g.id grade_id, g.grade, g.nutrients_json, m.id material_id, m.name, m.unit, m.type_id, t.name type_name, t.nutrient_fields, t.nutrient_role,
      r.rate, r.rate_date, r.source, r.entered_by, r.entered_at
    FROM c2m_material_grade g JOIN c2m_raw_material m ON m.id=g.material_id
    LEFT JOIN c2m_material_type t ON t.id=m.type_id
    LEFT JOIN c2m_material_rate r ON r.grade_id=g.id
    ORDER BY m.name, g.grade, r.rate_date DESC, r.id DESC`);
  const byGrade = new Map();
  /* 1 unreadable nutrients value no longer stops every page and save (audit 17 Dec 2026, finding 13): that grade reads as no nutrients,
     with nutrientsBad set, and the server log names it. */
  const nutBad = new Set();
  const nutrientsOf = r => { if (!r.nutrients_json) return {}; let v; try { v = JSON.parse(r.nutrients_json); } catch (_) { v = null; }
    if (v && typeof v === 'object' && !Array.isArray(v)) return v; nutBad.add(r.grade_id); if (!NUT_LOGGED.has(r.grade_id)) { NUT_LOGGED.add(r.grade_id); console.error(`[c2m] nutrients of ${r.name} ${r.grade} (grade ${r.grade_id}) cannot be read; taken as none`); } return {}; };
  for (const r of rows) {
    if (!byGrade.has(r.grade_id)) byGrade.set(r.grade_id, { gradeId: r.grade_id, materialId: r.material_id, name: r.name, grade: r.grade, unit: r.unit,
      typeId: r.type_id, type: r.type_name, role: r.nutrient_role || 'unclassified', fields: r.nutrient_fields ? r.nutrient_fields.split('|') : [], nutrients: nutrientsOf(r), history: [] });
    if (nutBad.has(r.grade_id)) byGrade.get(r.grade_id).nutrientsBad = true;
    if (r.rate != null) byGrade.get(r.grade_id).history.push({ rate: Number(r.rate), date: r.rate_date, source: r.source, by: r.entered_by });
  }
  for (const g of byGrade.values()) { g.rate = g.history.length ? g.history[0].rate : null; g.date = g.history.length ? g.history[0].date : null; g.source = g.history.length ? g.history[0].source : null; }
  return byGrade;
}

async function loadPacking(q) {
  const [items] = await q(`SELECT i.id, i.name, i.kind, r.price_per_piece, r.rate_date, r.source FROM c2m_packing_item i
     LEFT JOIN c2m_packing_rate r ON r.id = (SELECT r2.id FROM c2m_packing_rate r2 WHERE r2.packing_item_id=i.id ORDER BY r2.rate_date DESC, r2.id DESC LIMIT 1)
     ORDER BY i.kind, i.name`);
  const itemById = new Map(items.map(i => [i.id, { id: i.id, name: i.name, kind: i.kind, price: i.price_per_piece == null ? null : Number(i.price_per_piece), date: i.rate_date, source: lib.sourceText(i.source), buy: lib.buyOf(i.source) }]));
  const [bills] = await q('SELECT id, name, status, approved_at FROM c2m_packing_bill ORDER BY name'); // approved_at: the last save of the bill (push 10c, Costs shows the last packing change)
  const [lines] = await q('SELECT id, packing_bill_id, packing_item_id, level, pieces, packs_per_outer FROM c2m_packing_bill_line ORDER BY packing_bill_id, level, id');
  const billById = new Map(bills.map(b => [b.id, { id: b.id, name: b.name, status: b.status, at: b.approved_at ? String(b.approved_at).slice(0, 19) : null, lines: [] }]));
  for (const l of lines) {
    const b = billById.get(l.packing_bill_id); if (!b) continue;
    const it = itemById.get(l.packing_item_id);
    b.lines.push({ id: l.id, itemId: l.packing_item_id, item: it ? it.name : '?', price: it ? it.price : null, level: l.level, pieces: Number(l.pieces), packsPerOuter: l.packs_per_outer == null ? null : Number(l.packs_per_outer) });
  }
  return { itemById, billById };
}

async function loadRecipes(q) {
  const [vers] = await q('SELECT * FROM c2m_recipe_version ORDER BY client_product_id, version_no');
  const [lines] = await q('SELECT id, recipe_version_id, grade_id, qty FROM c2m_recipe_line ORDER BY recipe_version_id, id');
  const [steps] = await q('SELECT recipe_version_id, action, by_user, at, note FROM c2m_recipe_step ORDER BY id');
  const byVer = new Map(vers.map(v => [v.id, { ...v, lines: [], steps: [] }]));
  lines.forEach(l => { const v = byVer.get(l.recipe_version_id); if (v) v.lines.push({ id: l.id, gradeId: l.grade_id, qty: Number(l.qty) }); });
  steps.forEach(s => { const v = byVer.get(s.recipe_version_id); if (v) v.steps.push(s); });
  const byCp = new Map();
  for (const v of byVer.values()) { if (!byCp.has(v.client_product_id)) byCp.set(v.client_product_id, []); byCp.get(v.client_product_id).push(v); }
  return { byVer, byCp };
}

/** Everything needed to cost any client pack. */
async function loadAll(q) {
  // Speed: these reads do not depend on each other, so they run together (one wait instead of 16 in a row).
  const soft = async sql => { try { return (await q(sql))[0]; } catch (e) { if (e && (e.code === 'ER_NO_SUCH_TABLE' || e.errno === 1146)) return null; throw e; } };
  const [settings, rates, packing, recipes, [customers], [cps], [packs], [rules], [ruleProducts], [types], [freight], [versions], fam, pvs, exts, pexts, rvs, rnames, rdefs, ooUse, lfRates, lfPicks, nuts, gnuts, gchecks, decl, dens] = await Promise.all([
    loadSettings(q), loadRates(q), loadPacking(q), loadRecipes(q),
    q('SELECT * FROM c2m_customer ORDER BY grp DESC, name'),
    q('SELECT * FROM c2m_client_product WHERE active=1 ORDER BY customer_id, brand'),
    q('SELECT * FROM c2m_client_pack ORDER BY client_product_id, pack_size'),
    q('SELECT * FROM c2m_conversion_rule WHERE active=1'),
    q('SELECT rule_id, client_product_id FROM c2m_conversion_rule_product'),
    q('SELECT id, name FROM c2m_base_product ORDER BY name'),
    q('SELECT * FROM c2m_freight_rate ORDER BY valid_from DESC'),
    q('SELECT * FROM c2m_cost_version ORDER BY client_pack_id, valid_from, id'), // id too (audit 17 Dec 2026, finding 8): 2 costs approved in the same second keep the order they were saved in, so the later one is the cost
    // Piece 3 (D-98): families, variants, follows and client-only packs live in 5 link tables (migration 003). Until it is run they read as empty.
    soft('SELECT id, name FROM c2m_product_family ORDER BY name'), soft('SELECT id, family_id, name FROM c2m_product_variant ORDER BY family_id, name'),
    soft('SELECT * FROM c2m_product_ext'), soft('SELECT * FROM c2m_pack_ext'), soft('SELECT * FROM c2m_rule_variant'),
    // Migration 007 (D-139, D-140): recipe names, the default recipe of each product, and items out of use. Until it is run they read as empty.
    soft('SELECT recipe_version_id, recipe_name FROM c2m_recipe_name'), soft('SELECT client_product_id, recipe_name FROM c2m_recipe_default'), soft('SELECT entity, entity_id FROM c2m_out_of_use'),
    // Migration 011 (D-150): labour and FOH as named rates, Low and High, and each product's pick. Until it is run C2M uses the old rates.
    soft('SELECT * FROM c2m_lf_rate ORDER BY kind, name, valid_from, id'), soft('SELECT * FROM c2m_lf_pick ORDER BY client_product_id, kind, valid_from, id'),
    // Migration 014 (push 7a, D-162): the nutrient list, nutrients per material grade, checked grades, declared grades. Until it is run the class fields apply as before.
    soft('SELECT * FROM c2m_nutrient ORDER BY label'), soft('SELECT * FROM c2m_grade_nutrient'), soft('SELECT * FROM c2m_grade_check'), soft('SELECT * FROM c2m_declared_grade'),
    soft('SELECT * FROM c2m_density')]); // migration 015 (push 7c, D-164): densities of materials and products
  const m014 = nuts != null && gnuts != null && gchecks != null && decl != null;
  const nutrientList = m014 ? nuts.map(n => ({ id: Number(n.id), name: n.name, label: n.label, basis: n.basis || '', measure: n.measure || 'w/w', hidden: !!Number(n.hidden) })) : [];
  const m015 = m014 && dens != null; // push 7c: a basis (w/w or w/v) on each value and each label nutrient, densities
  const density = { grade: new Map(), product: new Map() };
  if (m015) for (const d of dens) { const k = d.kind === 'product' ? 'product' : d.kind === 'grade' ? 'grade' : null; if (k && Number(d.kg_per_l) > 0) density[k].set(Number(d.ref_id), { kgPerL: Number(d.kg_per_l), source: d.source || '', date: d.src_date ? String(d.src_date).slice(0, 10) : null, by: d.by_user }); }
  if (m014) nutrientMode(rates, nutrientList, gnuts, gchecks, m015 ? density.grade : null);
  const declared = new Map(); if (m014) { const nb = new Map(nutrientList.map(n => [n.id, n])); for (const d of decl) { const n = nb.get(Number(d.nutrient_id)); if (!n) continue; const k = Number(d.client_product_id); if (!declared.has(k)) declared.set(k, []); declared.get(k).push({ nutrientId: n.id, label: n.label, pct: Number(d.pct), tol: Number(d.tol) || 0, measure: d.measure === 'w/v' ? 'w/v' : d.measure === 'w/w' ? 'w/w' : null, by: d.by_user, at: d.at }); } }
  const variantsReady = fam != null && pvs != null && exts != null && pexts != null && rvs != null;
  const m007 = rnames != null && rdefs != null && ooUse != null;
  const rn = new Map((rnames || []).map(r => [Number(r.recipe_version_id), r.recipe_name]));
  for (const v of recipes.byVer.values()) v.rname = rn.get(Number(v.id)) || MAIN; // a version with no name row is the main recipe
  const recDefault = new Map((rdefs || []).map(r => [Number(r.client_product_id), r.recipe_name]));
  const outOfUse = new Set((ooUse || []).map(r => `${r.entity}:${Number(r.entity_id)}`));
  const ext = new Map((exts || []).map(e => [e.client_product_id, { familyId: e.family_id, pvariantId: e.pvariant_id, followsId: e.follows_product_id }]));
  const packExt = new Map((pexts || []).map(e => [e.client_pack_id, e.client_only_id]));
  const ruleVar = new Map((rvs || []).map(e => [e.rule_id, e.pvariant_id]));
  const custById = new Map(customers.map(c => [c.id, c]));
  const cpById = new Map(cps.map(c => [c.id, c]));
  const verByPack = new Map();
  versions.forEach(v => { if (!verByPack.has(v.client_pack_id)) verByPack.set(v.client_pack_id, []); verByPack.get(v.client_pack_id).push(v); });
  const ruleObjs = rules.map(r => ({ id: r.id, name: r.name, kind: r.kind, isBase: r.is_base, products: ruleProducts.filter(x => x.rule_id === r.id).map(x => x.client_product_id), scopePvariantId: ruleVar.has(r.id) ? ruleVar.get(r.id) : null, rsPerKg: Number(r.rs_per_kg), scopeClientProductId: r.scope_client_product_id, scopeBaseProductId: r.scope_base_product_id,
    scopeForm: r.scope_form, scopeReprocessed: r.scope_reprocessed, scopePackMin: r.scope_pack_min, scopePackMax: r.scope_pack_max, validFrom: r.valid_from, active: r.active, source: r.source }));
  const lf = lfRates != null && lfPicks != null ? lfIndex(lfRates, lfPicks) : null; // null: before migration 011, the old rates apply
  return { lf, settings, rates, packing, recipes, customers, custById, cps, cpById, packs, rules: ruleObjs, productTypes: types, freight, verByPack, families: fam || [], pvariants: pvs || [], ext, packExt, variantsReady, m007, recDefault, outOfUse, m014, nutrientList, declared, m015, density };
}

/** Push 7a (R60, R61, D-162): after migration 014 a material grade's nutrients come from the nutrient list, not its class.
 *  nutrients: { label: % }; fields: the nutrients the grade has, plus, until the QC Head has saved it (checked), the ones its class
 *  suggests, so a suggested one not typed yet shows as missing. A checked grade's unlisted nutrients count as 0. A grade that
 *  carries nutrients and is not checked is notEntered: a recipe using it is not complete, as its other nutrients are not known yet. */
function nutrientMode(rates, list, gnuts, gchecks, gdens) {
  const byId = new Map(list.map(n => [n.id, n])), byLow = new Map(list.map(n => [n.label.toLowerCase(), n.label]));
  const chk = new Map(gchecks.map(c => [Number(c.grade_id), { by: c.by_user, at: c.at }])); const rows = new Map();
  for (const r of gnuts) { const n = byId.get(Number(r.nutrient_id)); if (!n) continue; const k = Number(r.grade_id); if (!rows.has(k)) rows.set(k, []); rows.get(k).push({ nutrientId: n.id, label: n.label, pct: Number(r.pct), measure: r.measure === 'w/v' ? 'w/v' : 'w/w', cert: r.cert || '', certDate: r.cert_date ? String(r.cert_date).slice(0, 10) : null }); } // measure: push 7c (before 015 every value is w/w)
  for (const g of rates.values()) {
    const R = (rows.get(Number(g.gradeId)) || []).sort((a, b) => a.label.localeCompare(b.label)); const c = chk.get(Number(g.gradeId));
    g.suggest = g.fields.map(f => byLow.get(lib.fieldLabel(f).toLowerCase()) || lib.fieldLabel(f)).filter(Boolean); // the class's fields, as nutrients
    g.nutRows = R; g.checked = !!c; g.checkedBy = c ? c.by : null; g.checkedAt = c ? String(c.at).slice(0, 19) : null;
    g.nutrients = Object.fromEntries(R.map(r => [r.label, r.pct]));
    g.nutMeasure = Object.fromEntries(R.map(r => [r.label, r.measure])); g.density = gdens ? (gdens.get(Number(g.gradeId)) || null) : null; // push 7c
    if (g.role !== 'nutrient') { g.fields = []; g.nutrients = {}; g.notEntered = false; continue; }
    const f = R.map(r => r.label); if (!g.checked) for (const s2 of g.suggest) if (!f.some(x => x.toLowerCase() === s2.toLowerCase())) f.push(s2);
    g.fields = f; g.notEntered = !g.checked;
  }
}

/** The product whose recipe a product uses: itself, or the VAN product it follows (D-98: material cost only; packing, labour and overhead stay its own). */
function recipeOwner(D, cpId) { const e = D.ext && D.ext.get(cpId); return e && e.followsId ? e.followsId : cpId; }
/** The name of the recipe that sets a product's cost (D-140): the product's Default, "Main" when none is set. */
const MAIN = 'Main';
function defaultName(D, cpId) { const o = recipeOwner(D, cpId); return (D.recDefault && D.recDefault.get(Number(o))) || MAIN; }
/** Every approved recipe of a product: 1 per recipe name (approving a version makes the earlier one of the same name old). */
function approvedVersions(D, cpId) { return (D.recipes.byCp.get(recipeOwner(D, cpId)) || []).filter(v => v.state === 'approved'); }
/** The approved version that sets cost, price for target and margin: the Default recipe's (D-140). A product whose Default name has no
 *  approved version (before migration 007, or an old product) uses its latest approved version, as before. */
function approvedVersion(D, cpId) {
  const appr = approvedVersions(D, cpId); if (!appr.length) return null;
  const dn = defaultName(D, cpId); const d = appr.filter(v => (v.rname || MAIN) === dn);
  return d.length ? d[d.length - 1] : appr[appr.length - 1];
}
function latestVersion(D, cpId) { const list = (D.recipes.byCp.get(recipeOwner(D, cpId)) || []).filter(v => v.state !== 'closed'); return list.length ? list[list.length - 1] : null; } // push 7b: a closed version (R69) is not the product's latest

/** Push 7c: how a recipe's analysis is read: per L (a liquid product: % w/v) or per kg (% w/w), and the product's density. */
function analysisOpts(D, cpId) { const cp = D.cpById.get(Number(cpId)); const d = D.density && D.density.product; const ow = d && d.get(Number(recipeOwner(D, cpId))); // the density of the product whose mix it is (review 7c, minor 2: a follower uses its owner's)
  return { perL: !!cp && cp.sold_per === 'L', rho: (ow || {}).kgPerL || null, m015: !!D.m015 }; }
/** Materials cost of a recipe version at today's rates; also returns the priced lines. */
function priceRecipe(D, ver, rateOverride) {
  if (!ver) return null;
  const lines = ver.lines.map(l => { const g = D.rates.get(l.gradeId) || {}; const rate = rateOverride && rateOverride.gradeId === l.gradeId ? rateOverride.rate : g.rate;
    return { gradeId: l.gradeId, name: g.name || '?', grade: g.grade, qty: l.qty, rate, date: g.date, cost: rate == null ? null : l.qty * rate, nutrients: g.nutrients || {}, fields: g.fields || [], role: g.role || 'unclassified', type: g.type, checked: g.checked, notEntered: !!g.notEntered, nutMeasure: g.nutMeasure || {}, density: g.density ? g.density.kgPerL : null, unit: g.unit || 'kg' }; });
  const missing = lines.some(l => l.rate == null || !(Number(l.rate) > 0)); // a Rs 0 rate is a missing rate (review of 0.6.0)
  if (!lines.length) return { lines, materials: null, kgTotal: 0, missingRate: false, noLines: true }; // C5, 24 Nov 2026: a recipe with no lines has no materials cost; it is never Rs 0
  return { lines, materials: missing ? null : lib.materialCost(lines), kgTotal: lib.recipeTotal(lines), missingRate: missing };
}

/** Nutrient analysis of a recipe (ruled 13 Oct; non-nutrient inputs ruled 16 Oct, Design Record 5i 4a).
 * % in product = sum of qty x nutrient % over the lines. Non-nutrient inputs (binder, filler, anti-caking,
 * wetting agent, colour, pH adjuster) count in the weight and add 0. A nutrient input with a field left
 * blank makes that field incomplete; an unclassified input is listed for Himayat to classify. */
function nutrients(priced, opt) {
  /* Push 7c (R71, B-61, D-164): each value is changed to kg of nutrient per 1 unit of the material before it is added: dosed in kg,
     w/w as typed, w/v divided by the material's density; dosed in L, w/v as typed, w/w times the density. A value that needs a
     density that is missing is held back (noDensity) and its nutrient is not complete. The sum is % w/w for a product sold per kg
     and % w/v (kg per 100 L) for one sold per L. opt: { perL, rho } (rho = the product's density, kg per L, or null). */
  const perL = !!(opt && opt.perL), rho = opt && Number(opt.rho) > 0 ? Number(opt.rho) : null, on = !!(opt && opt.m015); // review 7c, M1: before 015 every value counts as typed, as before
  const out = {}, fields = new Set(), missing = new Map(), noDen = new Map(), carriers = [], unclassified = [], notEntered = [];
  for (const l of priced.lines) {
    if (l.role === 'none') { carriers.push({ name: l.name, type: l.type, qty: l.qty }); continue; }
    if (l.role !== 'nutrient') { unclassified.push(l.name); continue; }
    if (l.notEntered) notEntered.push(l.name); // push 7a: carries nutrients, not saved by the QC Head yet; its values so far still add up
    for (const f of l.fields) { fields.add(f); const v = (l.nutrients || {})[f]; if (v == null) { if (!missing.has(f)) missing.set(f, []); missing.get(f).push(l.name); continue; }
      const pc = on ? lib.perUnitPct(Number(v), (l.nutMeasure || {})[f] || 'w/w', l.unit, l.density) : Number(v); if (pc == null) { if (!noDen.has(f)) noDen.set(f, []); noDen.get(f).push(l.name); continue; }
      out[f] = (out[f] || 0) + l.qty * pc; }
  }
  return {
    fields: [...fields].map(f => ({ field: f, pct: out[f] == null || noDen.has(f) ? null : out[f], missing: missing.get(f) || [], noDensity: noDen.get(f) || [] })),
    carriers, carrierKg: carriers.reduce((s, c) => s + c.qty, 0), unclassified, notEntered, basis: perL ? 'w/v' : 'w/w', rho,
    complete: !unclassified.length && !notEntered.length && ![...missing.values()].some(x => x.length) && !noDen.size,
  };
}

/** Freight per kg for delivered prices (dealer, farmer) by segment x region (ruling 12 Oct). */
function freightFor(D, cp) {
  if (!['Dealer', 'Farmer'].includes(cp.channel)) return 0;
  const cust = D.custById.get(cp.customer_id) || {};
  // The latest rate already in force today (Pakistan date): a rate dated ahead waits for its date (audit 3 Nov 2026, D-145). Rows come newest first.
  const t = today(); const f = D.freight.find(x => x.segment === cp.channel && lib.sameRegion(x.region, cust.region) && String(x.valid_from).slice(0, 10) <= t); // capitals ignored (fault A7)
  return f ? Number(f.rs_per_kg) : 0;
}

/** Today's cost for 1 client pack. opts.rateOverride {gradeId, rate} lets "Try a rate" preview a change.
 *  A pack is costed only when every part of its cost is really there (0.6.0, defects 1 and 2 of the 18 Oct review):
 *  every material has a rate; a pack VAN packs has a packing bill with at least 1 item, every item priced above Rs 0,
 *  and a pack size above 0 (a bulk product, and a client-packed pack with no bill, carry no packing); and both a labour
 *  and a FOH rate apply. Otherwise costed is false and gaps says what is missing, so no Rs 0 part is ever priced. */
/* ---------- Labour and FOH, Low and High (Tahir and Yawar, 5 Nov 2026, R17 to R20, D-150; migration 011) ----------
   Each client product uses 1 named labour rate and 1 named FOH rate (no pick: Low). All its packs share the Rs per kg or L.
   A rate or a pick counts from the 1st of a month; the newest one on or before a date is in force. A rate not filled (NULL)
   or Rs 0 is missing, so the pack is not costed until it is filled (I-20). */
const day10 = v => String(v == null ? '' : v).slice(0, 10);
function lfIndex(rates, picks) {
  const R = new Map(), P = new Map(), names = { labour: new Set(), foh: new Set() };
  for (const r of rates) { const k = r.kind + '|' + r.name; if (!R.has(k)) R.set(k, []); R.get(k).push({ id: r.id, kind: r.kind, name: r.name, rsPerKg: r.rs_per_kg == null ? null : Number(r.rs_per_kg), validFrom: day10(r.valid_from), source: r.source, by: r.set_by, at: r.set_at }); if (names[r.kind]) names[r.kind].add(r.name); }
  for (const p of picks) { const k = Number(p.client_product_id) + '|' + p.kind; if (!P.has(k)) P.set(k, []); P.get(k).push({ id: p.id, name: p.rate_name, validFrom: day10(p.valid_from), by: p.set_by, at: p.set_at }); }
  return { R, P, names: { labour: [...names.labour], foh: [...names.foh] } };
}
/** The newest entry dated on or before date (entries are in date, then id order). */
const lfLatest = (list, date) => { let hit = null; for (const x of list || []) if (x.validFrom <= date) hit = x; return hit; };
/** The named rate a client product uses for a kind on a date: 'Low' when it has no pick. */
function lfPickOf(D, cpId, kind, date) { const x = lfLatest(D.lf.P.get(Number(cpId) + '|' + kind), date || today()); return x ? x.name : 'Low'; }
/** The rate in force for a kind and name on a date: { id, name, label, rsPerKg (null: not filled), validFrom } or null. */
function lfRateOf(D, kind, name, date) { const x = lfLatest(D.lf.R.get(kind + '|' + name), date || today()); return x ? { id: x.id, name: x.name, label: `${kind === 'labour' ? 'Labour' : 'FOH'} rate ${x.name}`, rsPerKg: x.rsPerKg, validFrom: x.validFrom } : null; }
/** Labour and FOH for a pack on a date, the same shape as lib.conversionFor: { labour, foh, rsPerKg }. Old rates before migration 011. */
function conversionOf(D, cp, pack, date) {
  /* A day before the first Low and High rate (the month before migration 011 ran) takes the old rates, as its trucks were costed (review 4, finding 1, D-154). */
  const before = D.lf && ![...D.lf.R.values()].some(list => (list || []).some(x => x.validFrom <= (date || today())));
  if (!D.lf || before) return lib.conversionFor({ clientProductId: cp.id, variantId: (D.ext.get(cp.id) || {}).pvariantId || null, baseProductId: cp.base_product_id, form: cp.form, reprocessed: cp.reprocessed, packSize: Number(pack.pack_size), onDate: date || today() }, D.rules);
  const one = kind => { const r = lfRateOf(D, kind, lfPickOf(D, cp.id, kind, date), date); return r ? { id: r.id, name: r.label, rsPerKg: r.rsPerKg } : null; };
  const labour = one('labour'), foh = one('foh');
  return { labour, foh, rsPerKg: (labour && labour.rsPerKg > 0 ? labour.rsPerKg : 0) + (foh && foh.rsPerKg > 0 ? foh.rsPerKg : 0) };
}

function packCost(D, pack, opts = {}) {
  const cp = D.cpById.get(pack.client_product_id); if (!cp) return null;
  const ver = opts.version || approvedVersion(D, cp.id);
  const priced = priceRecipe(D, ver, opts.rateOverride);
  const gaps = [];
  if (!ver) gaps.push('no approved recipe');
  else if (priced && priced.noLines) gaps.push('the recipe has no lines');
  else if (!priced || priced.materials == null) gaps.push('a material has no rate');
  let packing = 0;
  if (cp.packing_mode !== 'bulk') {
    const bill = pack.packing_bill_id ? D.packing.billById.get(pack.packing_bill_id) : null;
    if (pack.packing_bill_id && !bill) gaps.push('its packing bill is missing');
    else if (!bill && cp.packing_mode !== 'client') gaps.push('no packing bill');
    if (bill) {
      const size = Number(pack.pack_size);
      const lines = bill.lines.map(l => (opts.packOverride && opts.packOverride.itemId === l.itemId ? { ...l, price: opts.packOverride.price } : l));
      const unpriced = lines.filter(l => l.price == null || !(Number(l.price) > 0));
      if (!(size > 0)) gaps.push('pack size is 0');
      if (!lines.length) gaps.push('its packing bill has no items');
      if (unpriced.length) gaps.push('no price for ' + unpriced.map(l => l.item).join(', '));
      packing = lib.packingPerUnit(lines, size);
    }
  }
  const cv = conversionOf(D, cp, pack, today()); // Low and High after migration 011 (D-150), the old rates before
  const conversion = cv.rsPerKg;
  const rsTxt = x => (x.rsPerKg == null ? 'not filled' : `Rs ${Number(x.rsPerKg)}`);
  const rule = cv.labour || cv.foh ? { name: [cv.labour ? `Labour: ${cv.labour.name} (${rsTxt(cv.labour)})` : 'Labour: none', cv.foh ? `FOH: ${cv.foh.name} (${rsTxt(cv.foh)})` : 'FOH: none'].join(' · '), labour: cv.labour, foh: cv.foh } : null;
  const freight = freightFor(D, cp);
  // A labour or FOH rate of Rs 0 counts as missing (Tahir, 18 Oct 2026, I-20)
  if (!cv.labour || !(Number(cv.labour.rsPerKg) > 0)) gaps.push('no labour rate');
  if (!cv.foh || !(Number(cv.foh.rsPerKg) > 0)) gaps.push('no FOH rate');
  if (gaps.length) return { costed: false, gaps, packing, conversion, freight, rule, recipeVersionId: ver ? ver.id : null };
  return { costed: true, gaps, ...lib.costBreakdown({ materials: priced.materials, packing, conversion, freight }), labour: cv.labour ? Number(cv.labour.rsPerKg) : 0, rule, recipeVersionId: ver.id, kgTotal: priced.kgTotal };
}

/** Approved cost in force on a date (cost by date). Falls back to the earliest version, then today's cost. */
function costOnDate(D, packId, date) {
  const vs = D.verByPack.get(packId) || [];
  if (!vs.length) return null;
  let pick = null;
  for (const v of vs) if (String(v.valid_from).slice(0, 10) < date) pick = v; // a cost approved today applies from tomorrow's trucks (Tahir, 26 Oct 2026: trucks carry a date, not a time)
  return Number((pick || vs[0]).total);
}
/** The approved cost version in force on a date (object), or the earliest. */
function versionOnDate(D, packId, date) {
  const vs = D.verByPack.get(packId) || []; if (!vs.length) return null;
  let pick = null; for (const v of vs) if (String(v.valid_from).slice(0, 10) < date) pick = v; // from the day after approval; before the first approval, the first cost (D-111)
  return pick || vs[0];
}
function latestApproved(D, packId) { const vs = D.verByPack.get(packId) || []; return vs.length ? vs[vs.length - 1] : null; }

/** Find the client pack for an O2S line.
 *  White label (and any customer's own product): customer name in o2s_names, brand = o2s_brand, channel group, pack size.
 *  VAN brand (ruling 8, Tahir 18 Oct 2026; D-44): 1 product per pack for every channel, so any non white label line
 *  matches on brand and pack alone; the buyer, channel and region stay on the sale. o2s_brand may list other
 *  spellings separated by | (e.g. 2 O2S names for the same pack). */
function matcher(D) {
  const idx = new Map(), van = new Map(); const nm1 = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().toLowerCase(); // double spaces count as 1
  for (const p of D.packs) {
    const cp = D.cpById.get(p.client_product_id); if (!cp) continue;
    const brands = String(cp.o2s_brand).split('|').map(nm1).filter(Boolean);
    if (isVanBrand(cp)) { for (const b of brands.concat(nm1(cp.brand))) van.set(b + '#' + Number(p.pack_size), p); continue; } // 1.0.2 (D-85): the official name matches too, so a name corrected in O2S matches with no spelling
    const cust = D.custById.get(cp.customer_id); if (!cust) continue;
    const wl = cp.channel === 'White label';
    for (const nm of String(cust.o2s_names).split('|')) for (const b of brands) {
      idx.set([nm1(nm), b, wl ? 'wl' : 'van', Number(p.pack_size)].join('#'), p);
    }
  }
  return (customerName, brand, channel, pack) => idx.get([nm1(customerName), nm1(brand), channel === 'White Label' ? 'wl' : 'van', Number(pack)].join('#'))
    || (channel !== 'White Label' ? van.get(nm1(brand) + '#' + Number(pack)) : null) || null;
}
/** A VAN brand product under ruling 8: 1 product per pack, sold in every channel (D-44). */
function isVanBrand(cp) { return !!cp && cp.channel === 'VAN brand'; }
/** O2S channel words as C2M shows them. */
const CHANNEL_NAME = { Cobo: 'COBO', Vgreen: 'VGreen', 'White Label': 'White label' };

module.exports = {
  analysisOpts, MAIN, defaultName, approvedVersions, recipeOwner, loadAll, packCost, priceRecipe, nutrients, costOnDate, versionOnDate, latestApproved, approvedVersion, latestVersion, matcher, isVanBrand, CHANNEL_NAME, freightFor, today, conversionOf, lfPickOf, lfRateOf };

/* ============================================================================
 * C2M <- O2S, read only. Reads O2S's single data row (app_state, id 1) and copies
 * PO lines and trucks out into C2M's own tables (c2m_o2s_po_line, c2m_o2s_truck).
 * Never writes to app_state. Ruling 15 Oct 2026: read app_state directly.
 * Mapping rules: docs/02-data-flows.md and docs/10-data-dictionary.md.
 * ==========================================================================*/
'use strict';
const lib = require('./c2m-lib');
const pc = require('./c2m-pricecheck');

/** Customer name as C2M knows it: O2S writes dealers as "CODE | Name". */
function o2sCustomerName(client) {
  const s = String(client || '');
  return s.includes('|') ? s.split('|').slice(1).join('|').trim() : s.trim();
}

/** O2S's entry time (ISO, UTC) as Pakistan time 'YYYY-MM-DD HH:MM:SS', or null when O2S has none (older orders). */
function enteredPk(iso) { if (!iso) return null; const d = new Date(iso); return isNaN(d.getTime()) ? null : lib.pkNow(d); }

/** O2S channel to the segment its customer records use (as O2S's _chanToSeg). */
const CH_SEG = { 'White Label': 'White-label', Dealer: 'Dealer', Distributor: 'Distributor', Vgreen: 'VGreen', Cobo: 'COBO', Farmer: 'Direct Farmer' };
/** The region of an order's customer, as O2S keeps it on the customer record (migration 009, D-146), or null.
 *  O2S matches a dealer by the code written into the order ("DLR-PB-JHN-001 | Name"), every other customer by segment and name;
 *  a dealer with no region on his record takes it from his code when the code carries one (older dealer codes do). */
function orderRegion(o, customers) {
  const client = String(o.client || ''), cs = Array.isArray(customers) ? customers : [];
  if (o.channel === 'Dealer') { const code = client.split('|')[0].trim(); const c = cs.find(x => x && x.code === code); return pc.regionOf(c && c.region) || pc.regionFromCode(code); }
  const seg = CH_SEG[o.channel]; if (!seg) return null;
  const c = cs.find(x => x && x.segment === seg && !x.isParent && x.name === client); return pc.regionOf(c && c.region);
}

/** O2S's base for each brand, as O2S itself reads it (its product master: base, or the brand when no base, and any
 *  "also packed from" bases; applyProductsV1 in o2s.html reads masters.products only). Map: base in lower case -> Set of brands in lower case.
 *  Month end uses it to find the C2M products a stock batch can belong to (fix 4b, 6 Nov 2026: push 4 matched
 *  O2S base names against C2M's production lines, so stock kg was named "base not known"). */
function baseBrandsOf(d) {
  const nm = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().toLowerCase(); const out = new Map();
  const put = (b, br) => { const k = nm(b); if (!k || !br) return; if (!out.has(k)) out.set(k, new Set()); out.get(k).add(br); };
  const list = (d && d.masters && Array.isArray(d.masters.products)) ? d.masters.products : []; /* O2S reads only this list; custom products were merged into it (review 4b, finding 3) */
  for (const p of list) { if (!p || !p.brand) continue; const br = nm(p.brand); put(p.base || p.brand, br); if (p.catBase) put(p.catBase, br); for (const a of (Array.isArray(p.alsoBases) ? p.alsoBases : [])) put(a, br); }
  return out;
}
const BB = { at: 0, map: null };
/** The same map, read from O2S's data row and kept for 10 minutes (read only). null when it cannot be read and none was
 *  read before: Month end then says so and the month cannot be locked (review 4b, finding 1). */
async function o2sBaseBrands(q) {
  if (BB.map && Date.now() - BB.at < 10 * 60 * 1000) return BB.map;
  try { const [[row]] = await q('SELECT data FROM app_state WHERE id=1'); const d = row && row.data ? JSON.parse(row.data) : null;
    if (!d || !d.masters || !Array.isArray(d.masters.products)) throw new Error('O2S data has no product master');
    BB.map = baseBrandsOf(d); BB.at = Date.now(); }
  catch (e) { console.error('[c2m] O2S product master not read for Month end: ' + (e.code || e.message)); return BB.map || null; }
  return BB.map;
}

/** Pull O2S now. Returns {syncId, poLines, trucks, issues}. opts.force: the COO's Pull anyway, opts.why: his reason (D-241). */
const DROP_MIN = 20; // a drop is judged only when C2M holds at least this many PO lines or trucks (D-241)
async function pullO2S(q, byUser, opts) {
  const opt = opts || {}; const refuse = (m, what) => Object.assign(new Error(m), { status: 400, refused: true, what: what || null }); // shown as written on the page, not as "Something went wrong"
  // Migration 022 (D-241): history kept at the year-end reset, and each truck's price at the FED of its own date. Until it runs: as before.
  /* Migration 022 (D-241), in 2 parts checked apart (data-safety review, 21 Dec 2026): kept = the kept_at columns, which guard last
     year's rows from every delete; fedOk = each truck's price and the dated FED list. A check that fails stops the pull: it is never
     taken as "not migrated", or a pull could delete last year's kept rows. Until 022 runs: as before. */
  const colIn = async (t, c) => { try { const [r] = await q(`SHOW COLUMNS FROM ${t} LIKE '${c}'`); return r.length > 0; } catch (e) { if (e && e.code === 'ER_NO_SUCH_TABLE') return false; throw refuse('C2M could not check its own tables; nothing was changed and the last pull stays. Tell IT the time.'); } };
  const kept = (await colIn('c2m_o2s_po_line', 'kept_at')) && (await colIn('c2m_o2s_truck', 'kept_at'));
  const prodKept = await colIn('c2m_o2s_production', 'kept_at');
  const fedOk = (await colIn('c2m_o2s_truck', 'net_price')) && (await colIn('c2m_fed_rate', 'pct'));
  const cur = kept ? ' WHERE kept_at IS NULL' : ''; // O2S's current rows; kept history is not counted
  const [[row]] = await q('SELECT data FROM app_state WHERE id=1');
  if (!row || row.data == null || String(row.data).trim() === '') throw refuse('O2S data cannot be read: O2S has not saved any data yet. Open O2S once, then press Pull now again; if it still fails, tell IT the time.'); // NULL data too (audit 17 Dec 2026, finding 7)
  let d; try { d = JSON.parse(row.data); } catch (e) { d = null; }
  if (!d || typeof d !== 'object') throw refuse('O2S data cannot be read: what O2S saved is not readable. Nothing was changed in C2M; the last pull stays. Tell IT the time.');
  /* Sanity check before anything is written (audit 17 Dec 2026, finding 7): a pull removes every PO line, truck and production row it
     does not see, so a list that is missing or empty in O2S while C2M holds rows from it is refused, and the last pull stays.
     The COO's year-end RESET TO ZERO and Import a snapshot in O2S empty or shrink those lists on purpose (see the mark below). */
  const resetNote = [];
  let resetTag = null;
  { const held = async t => { try { const [[c]] = await q(`SELECT COUNT(*) n FROM ${t}${cur}`); return Number(c.n) || 0; } catch (e) { if (e && e.code === 'ER_NO_SUCH_TABLE') return 0; throw e; } };
    const empty = k => !Array.isArray(d[k]) || !d[k].length;
    const gone = [];
    if (empty('orders') && await held('c2m_o2s_po_line')) gone.push('orders');
    if (empty('shipments') && await held('c2m_o2s_truck')) gone.push('trucks');
    if (empty('productionLog') && await held('c2m_o2s_production')) gone.push('production');
    /* A large drop (Tahir, 21 Dec 2026, D-241): O2S holds less than half the PO lines or trucks C2M holds (at least 20), e.g. a faulty
       save that kept part of the data. Refused like an empty list; the COO may pull anyway after checking O2S. */
    const drop = [];
    { const hl = await held('c2m_o2s_po_line'), ht = await held('c2m_o2s_truck');
      const ol = (Array.isArray(d.orders) ? d.orders : []).reduce((n, x) => n + (x && Array.isArray(x.lines) ? x.lines.length : 0), 0);
      const lids = new Set(); (Array.isArray(d.orders) ? d.orders : []).forEach(x => (x && Array.isArray(x.lines) ? x.lines : []).forEach(l => l && lids.add(l.id)));
      const ot = (Array.isArray(d.shipments) ? d.shipments : []).filter(x => x && !x.voided && String(x.approvedDate || '').slice(0, 10) && lids.has(x.lid)).length; // only trucks the pull keeps (review)
      if (!gone.includes('orders') && hl >= DROP_MIN && ol * 2 < hl) drop.push(`${ol} PO lines (C2M holds ${hl})`);
      if (!gone.includes('trucks') && ht >= DROP_MIN && ot * 2 < ht) drop.push(`${ot} trucks out (C2M holds ${ht})`); }
    /* The COO's year-end reset or Import a snapshot in O2S marks its save (_wholeReplace). The first pull that sees a mark records it in
       its issues, whether or not anything is empty (review 21 Dec 2026), and an empty list is let through on that pull only. */
    const w = d._wholeReplace; const why = w && typeof w === 'object' && /^(Year-end reset|Import a snapshot)$/.test(String(w.why)) ? String(w.why) : null;
    const tag = why && typeof w.at === 'string' && /^\d{4}-\d{2}-\d{2}T[\d:.]{1,20}Z$/.test(w.at) ? `O2S ${why.toLowerCase()} of ${w.at}` : null;
    const [[used]] = tag ? await q('SELECT COUNT(*) n FROM c2m_sync_run WHERE issues_json LIKE ?', ['%' + tag + '%']) : [[{ n: 1 }]];
    const fresh = !!tag && !Number(used.n);
    const what = [gone.length ? `no ${gone.join(', no ')}` : '', drop.length ? `only ${drop.join(' and ')}` : ''].filter(Boolean).join('; ');
    if (what && !fresh && !opt.force) throw refuse(`O2S data has ${what}, though C2M holds them from the last pull. Nothing was changed in C2M; the last pull stays. Check O2S, then press Pull now again. If O2S is right, only the COO can pull anyway (Setup, From O2S).`, what);
    /* Before migration 022 C2M cannot keep last year: the reset would remove it for ever (review 21 Dec 2026). Refused until 022 runs. */
    if (fresh && why === 'Year-end reset' && !kept) throw refuse(`O2S was reset for the new year, but C2M is not yet updated to keep last year's sales (migration 022). Nothing was changed in C2M; the last pull stays. Tell IT to run migration 022, then press Pull now.`, 'a year-end reset before migration 022');
    if (what && !fresh && opt.force) resetNote.push(`Pulled anyway by ${byUser} (COO), though O2S had ${what}. Why: ${String(opt.why || '').slice(0, 200)}`);
    if (fresh && why === 'Year-end reset') resetTag = tag;
    if (fresh) resetNote.push(`${tag} (by ${String(w.by || 'the COO')}): ` + (why === 'Year-end reset' && kept ? `last year's PO lines, trucks and production are kept in C2M as history; C2M's current data is now what O2S holds.` : what ? `C2M now holds only what O2S holds; the ${[...gone, ...(drop.length ? ['missing PO lines or trucks'] : [])].join(', ')} of the last pull are no longer in C2M.` : 'seen; nothing C2M holds was missing.'));
  }
  BB.map = baseBrandsOf(d); BB.at = Date.now(); /* fix 4b */
  const now = lib.pkNow();
  const [ins] = await q('INSERT INTO c2m_sync_run (started_at, by_user) VALUES (?, ?)', [now, byUser]);
  const syncId = ins.insertId;
  const [[fr]] = await q("SELECT v FROM c2m_setting WHERE k='fed_pct'"); const fed = lib.fedPct(fr && fr.v); // D-72
  /* FED by truck date (Tahir, 21 Dec 2026, D-241): each truck's price is worked out at the FED in force on its own date, from the
     dated list c2m_fed_rate; the PO line's price (open kg, the PO checks) stays at today's FED. Until migration 022: today's FED. */
  let fedList = []; if (fedOk) { const [fl] = await q("SELECT DATE_FORMAT(from_date, '%Y-%m-%d') d, pct FROM c2m_fed_rate ORDER BY from_date"); fedList = fl.map(r => [String(r.d), lib.fedPct(r.pct)]); }
  const fedOn = day => { if (!fedList.length) return fed; let v = fedList[0][1]; for (const [d0, p0] of fedList) if (d0 <= day) v = p0; return v; };
  const back = kept ? ', kept_at=NULL, kept_tag=NULL' : ''; // a kept row O2S holds again is current again (e.g. a snapshot that undoes a reset)
  const issues = resetNote.slice();
  const lineById = new Map();
  // When each PO came in (migration 008, D-145): the time of O2S's "Created PO <po>" line in its action log, the earliest one
  // (printDecisionAt moves when a print decision is corrected, so it is only the fallback; review 4 Nov). Until 008 is run the column is not written.
  let hasEntered = false; try { const [cols] = await q("SHOW COLUMNS FROM c2m_o2s_po_line LIKE 'entered_at'"); hasEntered = cols.length > 0; } catch (e) { hasEntered = false; console.error('[c2m] entered_at check failed, PO entry times not written: ' + (e.code || e.message)); }
  // The customer's region on each PO line (migration 009, D-146), for the VAN brand PO price check; until 009 is run it is not written.
  let hasRegion = false; try { const [cols] = await q("SHOW COLUMNS FROM c2m_o2s_po_line LIKE 'region'"); hasRegion = cols.length > 0; } catch (e) { hasRegion = false; console.error('[c2m] region check failed, PO regions not written: ' + (e.code || e.message)); }
  const createdAt = new Map();
  for (const e of d.actionLog || []) { const m = e && /^Created PO (\S+) /.exec(String(e.what || '')); if (m && e.t && (!createdAt.has(m[1]) || String(e.t) < createdAt.get(m[1]))) createdAt.set(m[1], String(e.t)); }
  let nl = 0, nt = 0;
  // No delete-first: rows are upserted with this sync's id, then rows from older pulls are removed.
  // A failure part-way leaves the previous pull's data in place (audit finding 16).
  for (const o of d.orders || []) {
    const region = hasRegion ? orderRegion(o, d.customers) : null;
    for (const l of o.lines || []) {
      const price = lib.netPoPrice(l.invoicePrice, o.fedMode, o.foc, fed);
      if (!o.foc && price > 0 && price < 10) issues.push(`PO ${o.po}: ${l.brand} priced Rs ${l.invoicePrice} (below Rs 10, not a real price)`);
      if (!o.foc && !(price > 0)) issues.push(`PO ${o.po}: ${l.brand} has no price on a PO that is not FOC (C2M treats it as FOC: out of sales until the price is entered in O2S)`);
      const sc = l.shortClose || {};
      const closed = !!sc.approvedAt && !sc.reopenedAt;   // O2S keeps the approval on a close the COO has reopened; that line is open again (29 Oct 2026)
      const ordered = Number(l.ordered) || 0, disp = Number(l.dispatched) || 0;
      const openKg = closed || /old pos/i.test(String(o.po)) ? 0 : Math.max(ordered - disp, 0);
      await q(`INSERT INTO c2m_o2s_po_line (line_id, po, received, customer_name, channel, brand, pack, ordered_kg, dispatched_kg, open_kg, net_price, fed_mode, payment_terms, short_closed, sync_id${hasEntered ? ', entered_at' : ''}${hasRegion ? ', region' : ''})
               VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?${hasEntered ? ',?' : ''}${hasRegion ? ',?' : ''})
               ON DUPLICATE KEY UPDATE po=VALUES(po), received=VALUES(received), customer_name=VALUES(customer_name), channel=VALUES(channel), brand=VALUES(brand), pack=VALUES(pack),
               ordered_kg=VALUES(ordered_kg), dispatched_kg=VALUES(dispatched_kg), open_kg=VALUES(open_kg), net_price=VALUES(net_price), fed_mode=VALUES(fed_mode),
               payment_terms=VALUES(payment_terms), short_closed=VALUES(short_closed), sync_id=VALUES(sync_id)${back}${hasEntered ? ', entered_at=VALUES(entered_at)' : ''}${hasRegion ? ', region=VALUES(region)' : ''}`,
        [l.id, o.po, (o.received || '').slice(0, 10) || null, o2sCustomerName(o.client), o.channel || '', l.brand || '', Number(l.pack) || 0,
         ordered, disp, openKg, lib.round(price, 4), o.fedMode || null, o.paymentTerms || null, closed ? 1 : 0, syncId].concat(hasEntered ? [enteredPk(createdAt.get(String(o.po)) || o.printDecisionAt)] : [], hasRegion ? [region] : []));
      lineById.set(l.id, { inv: l.invoicePrice, fedMode: o.fedMode, foc: o.foc }); nl++;
    }
  }
  for (const s of d.shipments || []) {
    if (s.voided || !lineById.has(s.lid)) continue;
    /* A truck counts as out only once its gate pass is approved (approvedDate). A truck still
       loading has a dispatch date but no approvedDate: it is not a sale yet, and O2S still counts
       its kg as open on the PO (ruling 14; cost review 18 Oct 2026, D-60). */
    const dt = String(s.approvedDate || '').slice(0, 10);
    if (!dt) continue;
    const L0 = lineById.get(s.lid);
    if (fedOk) await q('INSERT INTO c2m_o2s_truck (id, line_id, po, dc, truck_date, kg, sync_id, net_price) VALUES (?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE line_id=VALUES(line_id), po=VALUES(po), dc=VALUES(dc), truck_date=VALUES(truck_date), kg=VALUES(kg), sync_id=VALUES(sync_id), net_price=VALUES(net_price)' + back,
      [s.id, s.lid, s.po, s.dc || null, dt, Number(s.kg) || 0, syncId, lib.round(lib.netPoPrice(L0.inv, L0.fedMode, L0.foc, fedOn(dt)), 4)]);
    else await q('INSERT INTO c2m_o2s_truck (id, line_id, po, dc, truck_date, kg, sync_id) VALUES (?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE line_id=VALUES(line_id), po=VALUES(po), dc=VALUES(dc), truck_date=VALUES(truck_date), kg=VALUES(kg), sync_id=VALUES(sync_id)' + back,
      [s.id, s.lid, s.po, s.dc || null, dt, Number(s.kg) || 0, syncId]);
    nt++;
  }
  /* O2S production, for Month end (migration 012, R10, R43, D-154): kg made each day with its base, and the PO and brand when
     O2S records them. Until 012 is run nothing is written. Old entries O2S keeps without an id get one from their own fields. */
  let np = 0; let hasProd = false; try { const [t] = await q("SHOW TABLES LIKE 'c2m_o2s_production'"); hasProd = t.length > 0; } catch (e) { hasProd = false; }
  if (hasProd) {
    const seen = new Map(); const from = (() => { const t = new Date(now.slice(0, 10) + 'T00:00:00Z'); t.setUTCMonth(t.getUTCMonth() - 8); return t.toISOString().slice(0, 8) + '01'; })(); /* the months Month end shows, and 1 more */
    const rows = [];
    for (const r of d.productionLog || []) { const kg = Number(r && r.kg) || 0; const day = String((r && r.date) || '').slice(0, 10); if (!(kg > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(day) || day < from) continue;
      if (r.opening || /opening|reconcile/i.test(String(r.incharge || '') + String(r.by || ''))) continue; /* O2S's own rule: an opening or reconcile entry is not kg made (review 4, finding 2) */
      let id = r.id ? String(r.id) : `old:${day}:${String(r.base || '').slice(0, 30)}:${kg}`; const n = (seen.get(id) || 0) + 1; seen.set(id, n); if (n > 1) id = `${id}:${n}`;
      rows.push([id.slice(0, 60), day, String(r.base || '').slice(0, 120), r.brand ? String(r.brand).slice(0, 120) : null, r.po ? String(r.po).slice(0, 60) : null, kg, syncId]); }
    for (let i = 0; i < rows.length; i += 300) { const B = rows.slice(i, i + 300); /* 300 rows a statement (review 4, finding 6) */
      await q(`INSERT INTO c2m_o2s_production (id, made_on, base, brand, po, kg, sync_id) VALUES ${B.map(() => '(?,?,?,?,?,?,?)').join(',')} ON DUPLICATE KEY UPDATE made_on=VALUES(made_on), base=VALUES(base), brand=VALUES(brand), po=VALUES(po), kg=VALUES(kg), sync_id=VALUES(sync_id)${prodKept ? ', kept_at=NULL, kept_tag=NULL' : ''}`, B.flat()); np += B.length; }
    if (resetTag && prodKept) await q('UPDATE c2m_o2s_production SET kept_at=?, kept_tag=? WHERE sync_id<>? AND kept_at IS NULL', [now, resetTag, syncId]);
    await q('DELETE FROM c2m_o2s_production WHERE sync_id<>?' + (prodKept ? ' AND kept_at IS NULL' : ''), [syncId]);
  }
  /* The first pull after the COO's year-end reset keeps what O2S no longer holds as history (Tahir, 21 Dec 2026, D-241): margin, sales and
     Month end still read last year; a kept PO line has no open kg, and the PO screens show the current financial year only. Any other
     pull removes what O2S no longer holds, as before (a PO deleted in O2S leaves C2M). Kept rows are never removed by a pull. */
  if (resetTag && kept) {
    await q('UPDATE c2m_o2s_truck SET kept_at=?, kept_tag=? WHERE sync_id<>? AND kept_at IS NULL', [now, resetTag, syncId]);
    await q('UPDATE c2m_o2s_po_line SET kept_at=?, kept_tag=?, open_kg=0 WHERE sync_id<>? AND kept_at IS NULL', [now, resetTag, syncId]);
    /* A reset pressed after the new year began (1 July) also keeps the new year's first trucks; entered again in O2S they would count twice (review) */
    const fy = (Number(now.slice(5, 7)) >= 7 ? now.slice(0, 4) : String(Number(now.slice(0, 4)) - 1)) + '-07-01';
    const [[nk]] = await q('SELECT COUNT(*) n, MIN(truck_date) d FROM c2m_o2s_truck WHERE kept_tag=? AND truck_date>=?', [resetTag, fy]);
    if (Number(nk.n)) issues.push(`${Number(nk.n)} truck(s) out from ${String(nk.d).slice(0, 10)} (this financial year) were kept with last year. Do not enter them again in O2S, or they count twice; tell IT if they were.`);
  }
  await q('DELETE FROM c2m_o2s_truck WHERE sync_id<>?' + (kept ? ' AND kept_at IS NULL' : ''), [syncId]);
  await q('DELETE FROM c2m_o2s_po_line WHERE sync_id<>?' + (kept ? ' AND kept_at IS NULL' : ''), [syncId]);
  // Customers on PO lines that C2M does not know yet
  /* Matched here, name by name, not with LIKE (audit 17 Dec 2026, finding 14): a % or _ in a name made SQL match other names, so an
     unmatched customer was not reported. The names are compared exactly as the SQL compared them: each of a customer's o2s_names. */
  const [pn] = await q('SELECT DISTINCT customer_name FROM c2m_o2s_po_line' + cur); // last year's kept lines are not reported again
  const [cn] = await q('SELECT o2s_names FROM c2m_customer');
  const known = new Set(); cn.forEach(c => String(c.o2s_names == null ? '' : c.o2s_names).split('|').forEach(n => known.add(n.toLowerCase())));
  pn.filter(u => !known.has(String(u.customer_name == null ? '' : u.customer_name).toLowerCase())).forEach(u => issues.push(`Customer not matched in C2M: ${u.customer_name}`));
  const fin = lib.pkNow();
  await q('UPDATE c2m_sync_run SET finished_at=?, po_lines=?, trucks=?, issues_json=? WHERE id=?', [fin, nl, nt, JSON.stringify(issues), syncId]);
  await q("UPDATE c2m_source SET last_pull_at=?, last_pull_note=?, status='Read' WHERE system_name='O2S' AND what LIKE 'Customers%'",
    [fin, `${nl} PO lines, ${nt} truck lines, ${issues.length} issues`]);
  return { syncId, poLines: nl, trucks: nt, production: np, issues };
}

module.exports = { pullO2S, o2sCustomerName, enteredPk, orderRegion, baseBrandsOf, o2sBaseBrands };

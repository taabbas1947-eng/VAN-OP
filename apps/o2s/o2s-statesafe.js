'use strict';
/* O2S save safety on the server (2026-12-17c; A3 of the O2S Pending List, code audit of 16 Dec 2026).
 * MODULE: O2S. Used by POST /api/state in server.js (one guarded line creates it; the route asks it twice).
 *
 * Before 17c the server took any body as the whole O2S data and kept no earlier copy: one faulty save
 * (an empty object, a cut-down list) replaced everything, and the only way back was a manual snapshot.
 * Tahir ruled on 17 Dec 2026 (panel): "Shape, and no big drop" and "Every hour, keep 24".
 *
 *   check(body)  refuses (the route answers 422, nothing is written) a body that is not O2S data: not an
 *                object, or orders, batches or shipments not lists, or masters not an object; and a body
 *                that would remove more than half of the orders the server holds (when it holds 20 or more),
 *                unless the body carries a NEW whole-data replace mark (one the stored data does not already
 *                hold): the COO's Import a snapshot (the year-end reset is refused since 2026-12-27g; o2s.html sets _wholeReplace before
 *                it saves). Review of 17 Dec: no clock is used (a device clock can be off), and an old mark that
 *                other screens pull and send back allows nothing. Only orders are guarded (Tahir's ruling):
 *                batches and shipments are not, and a run of saves that each remove just under half is not
 *                caught; the hourly copies are the way back.
 *   snapshot()   before a save, copies the stored data into o2s_state_history when the newest copy there is
 *                an hour old or more (or there is none), then keeps only the newest 24 copies. Each copy is
 *                about 4 MB. Runs only with MySQL, and only once migration apps/o2s/migrations/O002 is
 *                applied: until then it logs once, asks again each hour (O002 is applied by hand, with no
 *                restart), and the save goes on as before. The first copy made is logged once.
 *   saved(body)  after a save is accepted, notes how many orders the server now holds.
 *
 * Getting a copy back is by hand for now (phpMyAdmin, see O002's last lines): read-only by default. */
const KEEP = 24;                 // copies kept
const EVERY_S = 60 * 60;         // at most 1 copy an hour
const MIN_ORDERS = 20;           // below this, the drop rule does not apply (an empty or test database)

function shapeProblem(b) {
  if (!b || typeof b !== 'object' || Array.isArray(b)) return 'The data sent is not O2S data.';
  const miss = ['orders', 'batches', 'shipments'].filter(k => !Array.isArray(b[k]));
  if (miss.length) return 'The data sent is missing the ' + miss.join(', ') + (miss.length > 1 ? ' lists' : ' list') + ', so it is not the whole O2S data.';
  if (!b.masters || typeof b.masters !== 'object' || Array.isArray(b.masters)) return 'The data sent has no master lists, so it is not the whole O2S data.';
  return null;
}
function markOf(b) { const w = b && b._wholeReplace; return (w && typeof w === 'object' && typeof w.at === 'string' && w.at) ? w.at + '|' + (w.why || '') : null; }

module.exports = function makeO2sStateSafe(deps) {
  const { store, q } = deps; const log = deps.log || ((m) => console.error('[o2s state] ' + m));
  let known = null;        // orders held by the server, as of the last read or accepted save
  let knownMark = null;    // the whole-data replace mark the stored data holds
  let nextCheck = 0;       // ms: before this, no snapshot is due (saves a query on every save)
  let said = false, firstSaid = false;

  async function storedOrders() {
    if (known === null) { const s = await store.getState(); known = (s && s.data && Array.isArray(s.data.orders)) ? s.data.orders.length : 0; knownMark = markOf(s && s.data); }
    return known;
  }

  async function check(body) {
    const p = shapeProblem(body); if (p) return p;
    const cur = await storedOrders(), n = body.orders.length;
    const mark = markOf(body);
    if (cur >= MIN_ORDERS && n < cur / 2 && !(mark && mark !== knownMark && body._wholeReplace.why !== 'Year-end reset'))   // 2026-12-27g (D-496): O2S keeps every past year; a page opened before may still hold the old button
      return 'This save would remove ' + (cur - n) + ' of the ' + cur + ' orders on the server, so it was refused and nothing was written. Tell the COO.';
    return null;
  }

  function saved(body) { if (body && Array.isArray(body.orders)) { known = body.orders.length; knownMark = markOf(body); } }

  async function snapshot(now) {
    now = now || Date.now();
    if (!q || now < nextCheck) return false;
    try {
      const [r] = await q('SELECT TIMESTAMPDIFF(SECOND, MAX(saved_at), NOW()) AS age FROM o2s_state_history');
      const age = r && r[0] ? r[0].age : null;
      if (age !== null && age !== undefined && Number(age) < EVERY_S) { nextCheck = now + (EVERY_S - Number(age)) * 1000; return false; }
      await q('INSERT INTO o2s_state_history (rev, saved_at, bytes, data) SELECT rev, NOW(), LENGTH(data), data FROM app_state WHERE id=1 AND data IS NOT NULL');
      await q('DELETE FROM o2s_state_history WHERE id < (SELECT id FROM (SELECT id FROM o2s_state_history ORDER BY id DESC LIMIT 1 OFFSET ' + (KEEP - 1) + ') t)');
      nextCheck = now + EVERY_S * 1000;
      if (!firstSaid) { firstSaid = true; log('copies are on: a copy of the O2S data was kept in o2s_state_history (1 an hour, the newest ' + KEEP + ' kept).'); }
      return true;
    } catch (e) {
      if ((e && e.code === 'ER_NO_SUCH_TABLE') || (/o2s_state_history/.test(String(e && e.message)) && /exist/i.test(String(e && e.message)))) {
        nextCheck = now + EVERY_S * 1000; if (!said) { said = true; log('o2s_state_history is missing: apply apps/o2s/migrations/O002_state_history.sql. Saves go on without copies; asked again each hour.'); }
      } else { log('copy before save failed (the save goes on): ' + (e && e.message)); nextCheck = now + 5 * 60 * 1000; }
      return false;
    }
  }

  return { check, saved, snapshot, shapeProblem, KEEP, EVERY_S, MIN_ORDERS };
};
module.exports.shapeProblem = shapeProblem;

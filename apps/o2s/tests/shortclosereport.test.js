/* THE SHORT-CLOSE REPORT — shortfall by reason and by month. 23 September 2026.

   The last open item on the short-close feature. It was blocked on the BUCKETS
   ruling and is not blocked any more.

   IT IS A DATASET, NOT A SCREEN. Reports already has a Report Builder driven by
   `RB_DATASETS`: each entry declares its rows, its dimensions and measures, its
   date key and its filters, and the builder supplies grouping, the period bar,
   summarise, chart and export. "By reason and by month" is then two dimensions
   the user picks, not two hard-coded reports that go stale the first time he
   wants it by client instead. Nine datasets already work this way; this is the
   tenth, and it is about sixty lines rather than a new screen.

   THREE THINGS THIS FILE PINS THAT ARE EASY TO GET WRONG:

   1. THE FIGURES ARE THE FROZEN ONES. (Changed 17 Dec 2026, 2026-12-17n, A14, Tahir: ordered stays frozen; a LIVE close reads
      delivered and the packed stock still to ship now, so the shortfall follows the stock as it ships or is reversed; a
      reopened close keeps the figures of its approval. Section 3 pins the new rule.) `shortClose.orderedAtClose` and
      `deliveredAtClose` are written when the close is approved precisely so the
      shortfall still reads correctly a year later if the line's own numbers move
      underneath it. A report that read `l.ordered` would drift away from the
      decision it is reporting on.

   2. A REOPENED CLOSE IS STILL A ROW, WITH A ZERO SHORTFALL. It happened, and
      hiding it would make the reopen invisible; but counting its kg as shortfall
      would double-count work that went back into production. So it carries
      status 'Reopened', shortfall 0, and its kg sit in a separate `reopened`
      measure. Summing shortfall by reason is therefore honest with no filter
      applied - which is the only way a default view can be trusted.

   3. 'OURS' FOLLOWS THE REASON, AND AN UNREASONED CLOSE COUNTS AGAINST US.
      Same rule as `shortCloseAgainstUs`, not a second copy of the judgement.

   Run: node shortclosereport.test.js */
const H = require('./harness.js');
const vm = require('vm');

let pass = 0, fail = 0; const fails = [];
function ok(n, c, x) { if (c) pass++; else { fail++; fails.push(n + (x ? '  [' + x + ']' : '')); } }
function eq(n, g, w) { ok(n, g === w, 'got ' + JSON.stringify(g) + ' want ' + JSON.stringify(w)); }

/* ---- pull just the one dataset entry out of RB_DATASETS ---- */
const dsSrc = (() => {
  const i = H.html.indexOf('\n  shortclose:{');
  if (i < 0) throw new Error('not found: RB_DATASETS.shortclose');
  /* matchBlock slices from the index it is GIVEN, not from the brace it finds -
     grabTopVar relies on that to keep the `var NAME =` in front. So the entry's
     own `shortclose:` label has to be trimmed off here, or the sandbox is asked
     to evaluate a labelled statement and dies on the colon. */
  const blk = H.matchBlock(i, 'shortclose', '{');
  return 'var DS=' + blk.slice(blk.indexOf('{')) + ';';
})();

const box = { console };
box.globalThis = box;
vm.createContext(box);
vm.runInContext(
  H.grabTopVar('SHORTCLOSE_REASONS', '[') + '\n' +
  ['scReason', 'lineShortClosed', 'shortCloseGap', 'shortCloseAgainstUs', 'localDateOf'].map(H.grab).join('\n') +
  '\nvar state={orders:[]};\n' + dsSrc + H.scSrc(), box);
const DS = box.DS;

/* ---- fixtures ---- */
const sc = (over) => Object.assign({
  requestedBy: 'Ali Raza', requestedAt: '2026-08-10',
  approvedBy: 'Fahim Asghar', approvedAt: '2026-08-12',
  reasonCode: 'customer_cancelled', orderedAtClose: 100, deliveredAtClose: 60,
}, over || {});
const line = (over) => Object.assign({ brand: 'Vital Potash', base: 'Potassium Humate',
                                       ordered: 100, delivered: 60 }, over || {});
const order = (lines, over) => Object.assign({ po: 'PO-1', client: 'Excel Chemical',
                                               channel: 'Distributor', lines }, over || {});
const run = (orders) => { box.state.orders = orders; return DS.rows(); };

/* ================= 1. THE DATASET IS REGISTERED AND SHAPED ================= */
ok('RB_DATASETS carries a shortclose entry', /\n  shortclose:\{/.test(H.html));
ok('...with a label naming the shortfall', /label:'[^']*[Ss]hort/.test(dsSrc), DS.label);
eq('...keyed on the date the close was approved', DS.dateKey, 'date');
ok('...and declares its fields', Array.isArray(DS.fields) && DS.fields.length >= 10);
ok('...and its filters', Array.isArray(DS.filters) && DS.filters.length >= 4);

{
  const dims = DS.fields.filter(f => f.t === 'dim').map(f => f.k);
  const meas = DS.fields.filter(f => f.t === 'meas').map(f => f.k);
  /* "By reason and by month" is these two being groupable dimensions. Without
     `month` as a dimension of its own the builder can only group by the exact
     date, which for a report read once a quarter is no grouping at all. */
  ok('reason is a dimension', dims.indexOf('reason') > -1, dims.join(','));
  ok('month is a dimension', dims.indexOf('month') > -1, dims.join(','));
  ['po', 'client', 'product', 'side', 'status'].forEach(k =>
    ok(k + ' is a dimension', dims.indexOf(k) > -1, dims.join(',')));
  ['shortfall', 'reopened', 'ordered', 'delivered'].forEach(k =>
    ok(k + ' is a measure', meas.indexOf(k) > -1, meas.join(',')));
  ['reason', 'side', 'status', 'client'].forEach(k =>
    ok(k + ' can be filtered', DS.filters.indexOf(k) > -1, DS.filters.join(',')));
  /* Every declared field must exist on a row, or a column silently shows "—"
     for ever and nobody can tell a missing value from a missing field. */
  const r = run([order([line({ shortClose: sc() })])])[0];
  DS.fields.forEach(f => ok('rows carry the declared field ' + f.k, r[f.k] !== undefined));
}

/* ================= 2. WHICH LINES APPEAR ================= */
eq('an approved close is a row', run([order([line({ shortClose: sc() })])]).length, 1);
eq('a line with no close is not', run([order([line()])]).length, 0);
/* Asked for but not yet approved is a pending decision, not a closed line. It
   belongs in My Actions, where it already is, not in the shortfall report. */
eq('a requested-but-unapproved close is not a row',
   run([order([line({ shortClose: sc({ approvedAt: null, approvedBy: null }) })])]).length, 0);
eq('a reopened close IS a row', run([order([line({ shortClose: sc({ reopenedAt: '2026-09-01' }) })])]).length, 1);
eq('several orders and lines all come through',
   run([order([line({ shortClose: sc() }), line({ shortClose: sc() })]),
        order([line({ shortClose: sc() })], { po: 'PO-2' })]).length, 3);

/* ================= 3. THE FIGURES ARE THE FROZEN ONES ================= */
{
  /* The line's own numbers have moved since the close. The report must still
     report the close. */
  /* 17n (A14): closed 100 ordered, 60 delivered, 90 packed: 30 still ships, so 10 is short. The ordered quantity was then
     edited to 500 and the 30 delivered: still 10 short. */
  const L0 = line({ ordered: 100, delivered: 60, packed: 90, shortClose: sc({ orderedAtClose: 100, deliveredAtClose: 60 }) });
  eq('packed stock still to ship is not short', run([order([L0])])[0].shortfall, 10);
  const L1 = line({ ordered: 500, delivered: 90, packed: 90, shortClose: sc({ orderedAtClose: 100, deliveredAtClose: 60 }) });
  const r = run([order([L1])])[0];
  eq('ordered is the figure at the close, not today', r.ordered, 100);
  eq('delivered is today\'s, for a live close', r.delivered, 90);
  eq('...so the shortfall is unchanged once that stock ships', r.shortfall, 10);
  eq('...and matches shortCloseGap exactly', r.shortfall, box.shortCloseGap(L1));
  const L2 = line({ ordered: 100, delivered: 90, packed: 90, shortClose: sc({ orderedAtClose: 100, deliveredAtClose: 60, stillAtClose: 30, reopenedAt: '2026-09-01' }) });
  eq('a reopened close keeps the figures of its approval', run([order([L2])])[0].reopened, 10);
}

/* ================= 4. A REOPEN COSTS NOTHING AND HIDES NOTHING ================= */
{
  const r = run([order([line({ shortClose: sc({ reopenedAt: '2026-09-01' }) })])])[0];
  eq('a reopened close is marked as such', r.status, 'Reopened');
  eq('...contributes no shortfall', r.shortfall, 0);
  eq('...but its kg are still visible', r.reopened, 40);
  const c = run([order([line({ shortClose: sc() })])])[0];
  eq('a live close is marked Closed', c.status, 'Closed');
  eq('...carries the shortfall', c.shortfall, 40);
  eq('...and nothing in reopened', c.reopened, 0);
  /* The point of the split: summing shortfall with no filter is honest. */
  const rows = run([order([line({ shortClose: sc() }),
                           line({ shortClose: sc({ reopenedAt: '2026-09-01' }) })])]);
  eq('shortfall summed over both is the closed one only',
     rows.reduce((s, x) => s + x.shortfall, 0), 40);
  eq('...and reopened summed is the other', rows.reduce((s, x) => s + x.reopened, 0), 40);
}

/* ================= 5. REASON, SIDE AND MONTH ================= */
{
  const r = run([order([line({ shortClose: sc({ reasonCode: 'customer_cancelled' }) })])])[0];
  eq('the reason is spelled out, not left as a code', r.reason, 'Customer cancelled the balance');
  eq('a customer-side close is not ours', r.side, 'Customer');
  const o = run([order([line({ shortClose: sc({ reasonCode: 'our_shortfall' }) })])])[0];
  eq('our own shortfall is ours', o.side, 'Ours');
  eq('...and says so plainly', o.reason, 'We could not supply');
  /* Same rule as shortCloseAgainstUs, not a second copy of the judgement: an
     unreasoned close must never quietly improve the numbers. */
  const u = run([order([line({ shortClose: sc({ reasonCode: '' }) })])])[0];
  eq('a close with no reason counts against us', u.side, 'Ours');
  ok('...and says the reason is missing rather than showing a blank',
     /no reason/i.test(String(u.reason)), u.reason);

  eq('month is the year and month of the approval', r.month, '2026-08');
  eq('date is the approval date', r.date, '2026-08-12');
  eq('the request date is kept too', r.requestedon, '2026-08-10');
  eq('who asked', r.requestedby, 'Ali Raza');
  eq('who approved', r.approvedby, 'Fahim Asghar');
}

/* ================= 6. BY REASON AND BY MONTH ================= */
/* The question the report was asked for, answered by grouping the rows the
   builder would group. Two months, two reasons, one reopen that must not count. */
{
  const rows = run([
    order([line({ delivered: 60, shortClose: sc({ approvedAt: '2026-08-12', reasonCode: 'customer_cancelled',
                                  orderedAtClose: 100, deliveredAtClose: 60 }) }),
           line({ delivered: 150, shortClose: sc({ approvedAt: '2026-08-20', reasonCode: 'our_shortfall',
                                  orderedAtClose: 200, deliveredAtClose: 150 }) })]),
    order([line({ delivered: 30, shortClose: sc({ approvedAt: '2026-09-03', reasonCode: 'customer_cancelled',
                                  orderedAtClose: 80, deliveredAtClose: 30 }) }),
           line({ shortClose: sc({ approvedAt: '2026-09-05', reasonCode: 'our_shortfall',
                                  orderedAtClose: 90, deliveredAtClose: 90, reopenedAt: '2026-09-09' }) })],
          { po: 'PO-2' })]);
  const by = (a, b) => {
    const m = {};
    rows.forEach(r => { const k = r[a] + ' / ' + r[b]; m[k] = (m[k] || 0) + r.shortfall; });
    return Object.keys(m).sort().map(k => k + ' = ' + m[k]).join(' | ');
  };
  eq('shortfall by month and reason',
     by('month', 'reason'),
     '2026-08 / Customer cancelled the balance = 40 | 2026-08 / We could not supply = 50 | '
   + '2026-09 / Customer cancelled the balance = 50 | 2026-09 / We could not supply = 0');
  const side = {};
  rows.forEach(r => { side[r.side] = (side[r.side] || 0) + r.shortfall; });
  eq('...and split by whose fault it was', side.Customer + ' customer / ' + side.Ours + ' ours',
     '90 customer / 50 ours');
}

/* ================= 9. A REOPENED CLOSE SURVIVES A SECOND CLOSE (29 Oct) ================= */
{
  const first = sc({ approvedAt: '2026-10-02', reopenedAt: '2026-10-05T05:00:00Z', reopenedBy: 'Tahir Abbas', reopenedWhy: 'closed by mistake', tinyRemainder: true, orderedAtClose: 100, deliveredAtClose: 60 });
  const second = sc({ approvedAt: '2026-10-09', orderedAtClose: 100, deliveredAtClose: 70, approvedBy: 'Fahim Asghar' });
  const refused = sc({ approvedAt: undefined, refusedAt: '2026-09-01', refusedBy: 'Fahim Asghar' });
  const rows = run([order([line({ delivered: 70, shortClose: second, shortCloseHistory: [Object.assign({ id: 'SCH1' }, first), Object.assign({ id: 'SCH2' }, refused)] })])]);
  eq('a line closed twice gives 2 rows (the reopened one is not lost); a refused request is not a close', rows.length, 2);
  const r1 = rows.find(r => r.status === 'Reopened'), r2 = rows.find(r => r.status === 'Closed');
  ok('the earlier close reads Reopened, shortfall 0, its 40 in the reopened measure, reopened date shown', r1 && r1.shortfall === 0 && r1.reopened === 40 && r1.reopenedon === '2026-10-05');
  ok('the later close reads Closed with its own 30 shortfall', r2 && r2.shortfall === 30 && r2.reopened === 0);
  eq('summing the shortfall counts only the close that stands', rows.reduce((a, r) => a + r.shortfall, 0), 30);
  ok('the earlier one still reads as a tiny close in the How column', /Tiny/.test(r1.how));
  eq('a line never closed twice still gives 1 row', run([order([line({ shortClose: sc() })])]).length, 1);
  eq('history entries that were never approved or never reopened add no row', run([order([line({ shortClose: sc(), shortCloseHistory: [refused, sc({ approvedAt: '2026-08-01' })] })])]).length, 1);
  ok('the default columns carry Status, so a reopened close is not mistaken for a live one', /cols:\[[^\]]*'shortfall','status'/.test(H.html.slice(H.html.indexOf("{id:'shortclose', t:'Closed short'"), H.html.indexOf("{id:'shortclose', t:'Closed short'") + 400)));
}

console.log('\nShort-close report — shortfall by reason and by month: ' + pass + ' passed, ' + fail + ' failed');
fails.forEach(f => console.log('  FAIL  ' + f));
process.exit(fail ? 1 : 0);

/* 17 Dec 2026 (2026-12-17j), A11 of the O2S Pending List (code audit of 16 Dec 2026):
   a truck dated before the DC go-live skipped loading, gate pass, review and the Plant Manager; a future date was taken.
   Run: node truckdate1217j.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, eq, report, html } = H;
const g = n => { try { return H.grab(n); } catch (e) { return ''; } };

try {
  ok('truckDateGate exists', !!g('truckDateGate'));
  const ctx = { TODAY: new Date('2026-12-17T06:00:00Z') };
  vm.createContext(ctx);
  vm.runInContext("var DC_GO_LIVE='2026-07-01';\n" + g('truckDateGate'), ctx);
  const gate = d => vm.runInContext('truckDateGate(' + JSON.stringify(d) + ')', ctx);
  eq('today: taken', gate('2026-12-17'), null);
  eq('the go-live day itself: taken', gate('2026-07-01'), null);
  eq('a day last month: taken', gate('2026-11-20'), null);
  ok('the day before go-live: refused, and the message says why', /before 1 Jul 2026 cannot be entered[\s\S]*gate pass and the Plant Manager/.test(gate('2026-06-30') || ''));
  ok('a year earlier: refused', !!gate('2025-12-17'));
  ok('tomorrow: refused as a future date', /in the future/.test(gate('2026-12-18') || ''));
  ok('no date or a broken one: refused', !!gate('') && !!gate('17/12/2026'));

  const sd = g('saveDispatch'), mp = g('mpCreate'), se = html;
  ok('Plan the truck (one PO) checks the date before anything is written', /const _tg=truckDateGate\(dispForm\.date\|\|evToday\(\)\); if\(_tg\)\{ toast\(_tg\); return; \}/.test(sd) && sd.indexOf('truckDateGate') < sd.indexOf('nextDCNo()'));
  ok('Plan a truck (several POs) checks the date before anything is written', /var _tg=truckDateGate\(f\.date\|\|TODAY\.toISOString\(\)\.slice\(0,10\)\); if\(_tg\)\{ toast\(_tg\); return; \}/.test(mp) && mp.indexOf('truckDateGate') < mp.indexOf('nextDCNo()'));
  ok('the several-POs date box offers only go-live to today', /type="date" min="'\+DC_GO_LIVE\+'" max="'\+TODAY\.toISOString\(\)\.slice\(0,10\)\+'" value="'\+f\.date\+'" onchange="mpSet\(\\'date\\',this\.value\);renderMPShip\(\)"/.test(html));
  ok('editing a truck: a changed dispatch date follows the same rule; an unchanged one is left alone', /if\(f\.date!==\(\(f\.rows\[0\]&&f\.rows\[0\]\.s&&f\.rows\[0\]\.s\.dispatch\)\|\|''\)\)\{ var _tg=truckDateGate\(f\.date\); if\(_tg\)\{ toast\(_tg\); return; \} if\([^\n]*truckDayStop\('se'\)\) return; \}/.test(se));
  ok('a cleared date on the one-PO sheet is read as today, as the box shows', /truckDateGate\(dispForm\.date\|\|evToday\(\)\)/.test(sd));
  const df = g('dfSubmitShipment');
  ok('Add shipment record (backfill) checks the date before anything is written', /const _tg=truckDateGate\(dd\); if\(_tg\)\{ toast\(_tg\); return; \}/.test(df) && df.indexOf('truckDateGate') < df.indexOf('state.shipments'));
  ok('the truck edit date box offers only go-live to today', /type="date" min="\$\{DC_GO_LIVE\}" max="\$\{TODAY\.toISOString\(\)\.slice\(0,10\)\}" value="\$\{_av\(f\.date\)\}" onchange="shipEditForm\.date=this\.value;renderShipEdit\(\)"/.test(html));
} catch (e) { ok('the checks ran to the end (stopped: ' + e.message + ')', false); }
process.exitCode = report('A truck date before go-live or in the future is refused (2026-12-17j, A11)') ? 1 : 0;

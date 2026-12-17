/* 17 Dec 2026 (2026-12-17l), A13 of the O2S Pending List (code audit of 16 Dec 2026):
   packing from the diverted pool was always dated today and asked no Mfg month, unlike Pack.
   Run: node divpack1217l.test.js */
const H = require('./harness.js'); const { ok, eq, report, html } = H;
const g = n => { try { return H.grab(n); } catch (e) { return ''; } };

try {
  const sd = g('submitDivert'), rd = g('renderDivert'), od = g('openDivert');
  ok('submitDivert exists', !!sd);
  ok('a pack takes the date typed on the sheet, not always today', /const d=\(divForm\.mode==='recycle'\)\?TODAY\.toISOString\(\)\.slice\(0,10\):\(divForm\.date\|\|evToday\(\)\);/.test(sd));
  ok('the date rules of Pack: a future date refused, a late one needs a reason', /const _dg=evDateGate\(divForm,'date','pack'\); if\(_dg\)\{toast\(_dg\);return;\}/.test(sd));
  ok('refused until the Mfg month printed on the bags is picked', /if\(!divForm\.printedMfg\)\{toast\('Pick the Mfg month printed on the bags\. Read it off a bag\.'\);return;\}/.test(sd));
  ok('...the same words as Pack', /if\(!packForm\.printedMfg\)\{toast\('Pick the Mfg month printed on the bags\. Read it off a bag\.'\);return;\}/.test(g('doPack')));
  ok('the checks run before the pool is drawn', sd.indexOf('evDateGate(divForm') > 0 && sd.indexOf('evDateGate(divForm') < sd.lastIndexOf('consumeDivertSources(p,qty)') && sd.indexOf('!divForm.printedMfg') < sd.lastIndexOf('consumeDivertSources(p,qty)'));
  ok('...and after the recycle branch, which packs nothing', sd.indexOf("divForm.mode==='recycle'){") < sd.indexOf('evDateGate(divForm'));
  ok('the pack record carries the picked month (a different month is flagged to QA) and the late reason', /packBagFields\(d,_dt\.shelfMonths,divForm\.printedMfg\),evStamp\(d,'pack',divForm\.dateReason\)/.test(sd));
  ok('the sheet shows the date field and the month picker', /evDateField\('divForm','date','pack','Date this was actually packed','renderDivert\(\)'\)/.test(rd) && /packDatesBlock\(\(\(p\.sources\|\|\[\]\)\[0\]\|\|\{\}\)\.batchNo\|\|'', p\.id, divForm\.date\|\|evToday\(\), divForm, 'divForm', 'renderDivert\(\)'\)/.test(rd));
  ok('the expiry saved follows the shelf life on the sheet, as Pack (review of 17 Dec)', /packDates\(srcNo, p\.id, d, divForm\.shelfMonths\)/.test(sd) && !/bagShelfFor/.test(sd));
  ok('the sheet starts on today with the month not picked', /date:evToday\(\),dateReason:'',printedMfg:''/.test(od));
  ok('divForm is a var, so the shared date field can read it (window.divForm)', /^var divForm=\{/m.test(html) && !/^let divForm=/m.test(html));
  ok('the Guide now names 2 correction sheets that take the worked-out month', /The 2 correction sheets take the worked-out month and the shelf life already chosen for that batch number/.test(html) && !/The 3 correction sheets take the worked-out month, and the shelf life/.test(html));
} catch (e) { ok('the checks ran to the end (stopped: ' + e.message + ')', false); }
process.exitCode = report('Packing from the diverted pool asks the date and the month on the bags (2026-12-17l, A13)') ? 1 : 0;

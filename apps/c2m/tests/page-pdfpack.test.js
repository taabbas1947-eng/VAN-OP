// Fix of 17 Dec 2026 (code review): a price list PDF printed without the Pack size column keeps the pack in the product name.
// Since 4dd7218 (3 Dec 2026, review of D-215 (5)) the statement that does it sat inside a // comment, so it never ran: a farmer
// or MRP list issued without Pack size, or an older document reprinted from its stored fields, printed "Nutrivant K" for both the
// 25 kg and the 10 kg pack, each with its own price. The page preview (c2m.js) still showed the full name.
// Run: node apps/c2m/tests/page-pdfpack.test.js (no database, no jsdom). It reads every string drawn into the PDF.
const path = require('path'); const { Writable } = require('stream');
const PDFDocument = require('pdfkit');
const PL = require(path.join(__dirname, '..', 'c2m-pricelist.js'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };

// Every string the PDF draws, in order (doc.text is pdfkit's own method, wrapped for this test only).
let drawn = [], raw = []; // drawn: as a reader reads it (a non-breaking space read as a space); raw: as drawn
const text0 = PDFDocument.prototype.text;
PDFDocument.prototype.text = function (s, ...a) { if (typeof s === 'string') { raw.push(s); drawn.push(s.replace(/\u00a0/g, ' ')); } return text0.call(this, s, ...a); };
const pdfOf = (aud, data, picked, opt) => new Promise((res, rej) => {
  drawn = []; raw = []; const bufs = [];
  const w = new Writable({ write(c, e, cb) { bufs.push(c); cb(); } }); w.setHeader = () => {};
  w.on('finish', () => res({ bytes: Buffer.concat(bufs), drawn: drawn.slice(), raw: raw.slice() })); w.on('error', rej);
  try { PL.pdf(w, aud, data, picked, {}, opt || {}); } catch (e) { rej(e); }
});
const dflt = a => PL.fieldsFor(a).filter(f => f[2]).map(f => f[0]);
const without = (a, k) => dflt(a).filter(f => f !== k);

const farmer = { ref: 'VAN/PL/TEST', date: '2026-12-17', eff: '2026-12-17', fedPct: 5, list: [
  { p: 'Nutrivant K 25 kg', d: 'K2O 50%', pb: 9000, sn: 9100, snc: 9300, pmrp: 9500 },
  { p: 'Nutrivant K 10 kg', d: 'K2O 50%', pb: 3800, sn: 3850, snc: 3900, pmrp: 4000 },
  { p: 'Vital Zinc 1 L', d: 'Zn 10%', pb: null, sn: 1200, snc: 1250 }] };

(async () => {
  // (1) A farmer list without Pack size: each row keeps its pack in the name, so 2 packs of 1 product are told apart
  let r = await pdfOf('farmer_pb', farmer, without('farmer_pb', 'pack'));
  ok(r.bytes.length > 1000 && /%%EOF/.test(r.bytes.toString('latin1')), '(1) the PDF is written');
  ok(r.drawn.includes('Nutrivant K 25 kg') && r.drawn.includes('Nutrivant K 10 kg'), '(1) farmer list without Pack size prints "Nutrivant K 25 kg" and "Nutrivant K 10 kg"');
  ok(!r.drawn.includes('Nutrivant K'), '(1) the name cut to "Nutrivant K" is not printed');
  ok(!r.drawn.includes('Pack size'), '(1) no Pack size heading');

  // (2) With Pack size ticked (the default) the name and the pack print apart, as before
  r = await pdfOf('farmer_pb', farmer, dflt('farmer_pb'));
  ok(r.drawn.includes('Pack size') && r.drawn.filter(s => s === 'Nutrivant K').length === 2 && r.drawn.includes('25 kg') && r.drawn.includes('10 kg'), '(2) with Pack size: "Nutrivant K" twice, with 25 kg and 10 kg in their own column');
  ok(!r.drawn.includes('Nutrivant K 25 kg'), '(2) with Pack size the name is not printed with its pack');

  // (3) The MRP printing list without Pack size keeps the pack in the name too
  r = await pdfOf('mrp', farmer, without('mrp', 'pack'));
  ok(r.drawn.includes('Nutrivant K 25 kg') && r.drawn.includes('Nutrivant K 10 kg') && r.drawn.includes('Rs 9,500'), '(3) MRP list without Pack size prints the full names, with the printed MRP');

  // (4) An older document stored with fields from before the Pack size column reprints with the pack in the name
  r = await pdfOf('farmer_sn', farmer, ['product', 'cur']);
  ok(r.drawn.includes('Nutrivant K 25 kg') && r.drawn.includes('Vital Zinc 1 L') && r.drawn.includes('Rs 1,200'), '(4) an older Sindh document (product and price only) prints the full names');

  // (5) The public copy keeps the rule of review D-215 (5): only packs with a price; with Pack size the name prints apart.
  // The server makes the public copy with the default fields (Pack size ticked); the copy without it checks pdf() alone.
  r = await pdfOf('farmer_pb', farmer, dflt('farmer_pb'), { pub: true });
  ok(!r.drawn.some(s => /Vital Zinc/.test(s)), '(5) the public Punjab copy leaves out a pack with no Punjab price');
  ok(r.drawn.filter(s => s === 'Nutrivant K').length === 2, '(5) the public copy prints the name apart from its pack');
  r = await pdfOf('farmer_pb', farmer, without('farmer_pb', 'pack'), { pub: true });
  ok(!r.drawn.some(s => /Vital Zinc/.test(s)) && r.drawn.includes('Nutrivant K 25 kg'), '(5) a public copy without Pack size: priced packs only, full names');

  // (6) D-239 (Tahir, 17 Dec 2026: "Yes, add it"): a distributor, dealer (Sindh) or white label list printed without Pack size adds
  // the pack to the name, so 2 packs of 1 product are told apart; with Pack size the name and the pack print apart as before
  const dist = { ref: 'VAN/PL/TEST2', date: '2026-12-17', eff: '2026-12-17', fedPct: 5, list: [
    { p: 'Vital Potash', d: 'K2O 50%', pack: '5 kg', now: 1200, prev: 1200, fed: 1260 }, { p: 'Vital Potash', d: 'K2O 50%', pack: '20 kg', now: 4500, prev: 4500, fed: 4725 },
    { p: 'Old Mix 10 kg', d: 'x', pack: '10 kg', now: 900, prev: 900, fed: 945 }, { p: 'Loose Name', d: 'x', pack: '', now: 100, prev: 100, fed: 105 }] };
  r = await pdfOf('dist', dist, without('dist', 'pack'));
  ok(r.drawn.includes('Vital Potash 5 kg') && r.drawn.includes('Vital Potash 20 kg') && !r.drawn.includes('Vital Potash'), '(6) distributor list without Pack size prints "Vital Potash 5 kg" and "Vital Potash 20 kg"');
  ok(r.drawn.includes('Old Mix 10 kg') && !r.drawn.some(s => /10 kg 10 kg/.test(s)) && r.drawn.includes('Loose Name'), '(6) a name that already ends in a size is not given it twice; a row with no pack prints its name');
  r = await pdfOf('dist', dist, dflt('dist'));
  ok(r.drawn.filter(s => s === 'Vital Potash').length === 2 && r.drawn.includes('5 kg') && r.drawn.includes('20 kg') && !r.drawn.includes('Vital Potash 5 kg'), '(6) with Pack size the distributor name and pack print apart');
  const dealer = { ref: 'VAN/PL/TEST3', date: '2026-12-17', eff: '2026-12-17', fedPct: 5, list: [{ p: 'Vital Potash', d: 'K2O 50%', pack: '5 kg', net: 1150, netfed: 1207.5 }, { p: 'Vital Potash', d: 'K2O 50%', pack: '20 kg', net: 4400, netfed: 4620 }] };
  r = await pdfOf('dealer', dealer, without('dealer', 'pack'));
  ok(r.drawn.includes('Vital Potash 5 kg') && r.drawn.includes('Vital Potash 20 kg') && !r.drawn.includes('Vital Potash'), '(7) Sindh dealer list without Pack size prints the pack in the name');
  r = await pdfOf('dealer', dealer, dflt('dealer'));
  ok(r.drawn.filter(s => s === 'Vital Potash').length === 2 && r.drawn.includes('20 kg'), '(7) with Pack size the dealer name and pack print apart');
  const wl = { ref: 'VAN/PL/TEST4', date: '2026-12-17', eff: '2026-12-17', fedPct: 5, addressee: 'Client A', rule: 'time', wl: [
    { packId: 1, brand: 'Client Gold', spec: 'NPK', pack: '25 kg', size: 25, cur: 180, prev: 175 }, { packId: 2, brand: 'Client Gold', spec: 'NPK', pack: '500 g', size: 0.5, cur: 400, prev: null }] };
  r = await pdfOf('wl', wl, without('wl', 'pack'));
  ok(r.drawn.includes('Client Gold 25 kg') && r.drawn.includes('Client Gold 500 g') && !r.drawn.includes('Client Gold'), '(8) white label list without Pack size prints "Client Gold 25 kg" and "Client Gold 500 g"');
  r = await pdfOf('wl', wl, dflt('wl'));
  ok(r.drawn.filter(s => s === 'Client Gold').length === 2 && r.drawn.includes('500 g'), '(8) with Pack size the white label name and pack print apart');
  // (10) review of D-239: the size never breaks across 2 lines. A document issued before D-239 prints the pack in the name too (Tahir, 17 Dec 2026:
  // "Show pack too"): the PDF route draws a stored document (its snapshot and fields) with the same rule as a new one
  r = await pdfOf('dist', dist, without('dist', 'pack'));
  ok(r.raw.includes('Vital Potash 5\u00a0kg') && r.raw.includes('Vital Potash 20\u00a0kg'), '(10) the number and the unit are joined by a non-breaking space');
  r = await pdfOf('farmer_pb', farmer, without('farmer_pb', 'pack'));
  ok(r.raw.includes('Nutrivant K 25\u00a0kg'), '(10) the farmer full name too');
  const stored = { dist: ['product', 'spec', 'cur', 'fed'], dealer: ['product', 'spec', 'cur', 'netfed'], wl: ['product', 'spec', 'cur', 'ppack'] }; // fields as the builder saves them, Pack size unticked
  r = await pdfOf('dist', dist, stored.dist, { inline: true });
  ok(r.drawn.includes('Vital Potash 5 kg') && r.drawn.includes('Vital Potash 20 kg') && !r.drawn.includes('Vital Potash'), '(10) a distributor document issued before today, opened again, prints the pack in the name');
  r = await pdfOf('dealer', dealer, stored.dealer, { inline: true });
  ok(r.drawn.includes('Vital Potash 5 kg') && !r.drawn.includes('Vital Potash'), '(10) a dealer document issued before today, opened again, prints the pack in the name');
  r = await pdfOf('wl', wl, stored.wl, { inline: true });
  ok(r.drawn.includes('Client Gold 500 g') && !r.drawn.includes('Client Gold'), '(10) a white label document issued before today, opened again, prints the pack in the name');
  r = await pdfOf('farmer_pb', farmer, ['product', 'cur'], { inline: true });
  ok(r.drawn.includes('Nutrivant K 25 kg') && r.drawn.includes('Nutrivant K 10 kg'), '(10) a farmer document issued before today prints its full names (the fix of 17 Dec)');
  ok(PL.withPack('Vital Zinc 1 Ltr', '1000 ml') === 'Vital Zinc 1 Ltr' && PL.withPack('Brand 0.5 L', '500 ml') === 'Brand 0.5 L' && PL.withPack('Potash 25kg', '25 Kg Bag') === 'Potash 25kg' && PL.withPack('Old Mix 10 kg', '25 kg') === 'Old Mix 10 kg 25 kg', '(10) the same size written 2 ways is not printed twice; a different size is');
  ok(PL.withPack('Brand 25 Kg Bag', '25 Kg Bag') === 'Brand 25 Kg Bag' && PL.withPack('Brand 500 gms', '500 gms') === 'Brand 500 gms' && PL.withPack('Brand 2 x 5 L', '2 x 5 L') === 'Brand 2 x 5 L' && PL.withPack('Client 0.5 kg', '500 g') === 'Client 0.5 kg', '(10) a pack C2M cannot read as a size is not printed twice when the name already ends in it (review of D-239)');
  const RS = require('fs').readFileSync(require('path').join(__dirname, '..', 'c2m-routes.js'), 'utf8');
  const PS = require('fs').readFileSync(require('path').join(__dirname, '..', 'c2m-pricelist.js'), 'utf8');
  ok(/if \(!F\.some\(f => f\[0\] === 'pack'\)\) R\.forEach\(r => \{ if \(r\._full\) r\.product = keepSize\(r\._full\); \}\);/.test(PS), '(10) pdf() puts the pack in the name for every row that has one, with no condition on the document (Show pack too)');
  ok(/PL\.pdf\(res, d\.audience, data, meta\.fields, meta\.reasons \|\| \{\}, \{ inline: req\.query\.view === '1' \}\)/.test(RS) && /note: data\.note, snapshot: data \}\)/.test(RS), '(10) the PDF route draws every stored document by the same rule (nothing turns the pack in the name off)');
  ok(PL.withPack('Vital Urea', '25 kg') === 'Vital Urea 25 kg' && PL.withPack('Brand 05-kg', '5 kg') === 'Brand 05-kg' && PL.withPack('Vital Zinc 500ml', '500 ml') === 'Vital Zinc 500ml' && PL.withPack('X', '') === 'X' && PL.withPack(null, null) === '', '(9) withPack: adds the pack once, never to a name that already ends in that pack');
  ok(PL.withPack('Vitamin B12 L', '1 L') === 'Vitamin B12 L 1 L' && PL.withPack('Vitamin B12', '1 L') === 'Vitamin B12 1 L', '(9) a name that only looks like it ends in a size ("Vitamin B12 L") still gets its pack');
  const SRC = require('fs').readFileSync(require('path').join(__dirname, '..', 'c2m.js'), 'utf8'), wp = s => ((/const withPack = [^\n]*/.exec(s) || [''])[0] + (/const keepSize = [^\n]*/.exec(s) || [''])[0]);
  ok(wp(SRC) !== '' && wp(SRC) === wp(require('fs').readFileSync(require('path').join(__dirname, '..', 'c2m-pricelist.js'), 'utf8')), '(9) the page preview (c2m.js) and the PDF (c2m-pricelist.js) use the same withPack and keepSize');
  PDFDocument.prototype.text = text0;
  console.log(`page-pdfpack: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
})().catch(e => { PDFDocument.prototype.text = text0; console.error(e); process.exit(2); });

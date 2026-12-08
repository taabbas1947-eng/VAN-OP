// D-211 (Tahir, 2 Dec 2026): no list prints a Payment terms column, on the PDF (c2m-pricelist.js) or on the page (c2m.js).
// Run: node apps/c2m/tests/page-211.test.js
const fs = require('fs'), path = require('path');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const PL = require(path.join(__dirname, '..', 'c2m-pricelist.js'));
for (const a of Object.keys(PL.FIELDS)) ok(!PL.FIELDS[a].some(f => f[0] === 'terms' || /terms/i.test(f[1])), `PDF: the ${a} list has no Payment terms column`);
ok(!PL.FIELDS.dist.some(f => f[0] === 'rrp') && !PL.FIELDS.dealer.some(f => f[0] === 'rrp') && PL.docFields('dist').some(f => f[0] === 'rrp'), 'PDF: no list offers the recommended retail price; an older PDF still prints it (D-236)');
const page = fs.readFileSync(path.join(__dirname, '..', 'c2m.js'), 'utf8');
const def = (page.match(/const FIELDS = \{[\s\S]*?\n  mrp: [^\n]*/) || [''])[0];
ok(def && !/'terms'/.test(def) && !/'rrp'/.test(def) && /\['mrp', 'MRP printed on the pack', 0\]\]/.test(def), 'page: the list fields have no Payment terms column');
// an older PDF picked with terms prints without it
const F = PL.fieldsFor('dist').filter(f => ['product', 'cur', 'terms'].includes(f[0])).map(f => f[0]);
ok(F.join(',') === 'product,cur', 'an older document that picked terms prints without it: ' + F.join(','));
console.log(`page-211: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);

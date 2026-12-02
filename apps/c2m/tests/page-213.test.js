// D-213 (Tahir, 2 Dec 2026): each issue found in an O2S pull says where it is fixed (C2M or O2S), on both pull pages.
// Run: node apps/c2m/tests/page-213.test.js
const fs = require('fs'), path = require('path');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const src = fs.readFileSync(path.join(__dirname, '..', 'c2m.js'), 'utf8');
const def = (src.match(/function pullFix\(x\) \{[\s\S]*?\n  return 'Check it in O2S, then pull again\.'; \}/) || [''])[0];
ok(!!def, 'pullFix is defined');
const pullFix = def ? new Function(def + '; return pullFix;')() : () => '';
const c = pullFix('Customer not matched in C2M: Naya Sawera Pesticides');
ok(/^Fix in C2M: add this name to its client \(Clients, Edit, O2S names\), or add the client \(Products, \+ New, Add a client\)/.test(c) && /Nothing to change in O2S/.test(c), 'a customer not matched is fixed in C2M: ' + c);
ok(/^Fix in O2S: correct the price on this PO/.test(pullFix('PO VG-VC-2607-1160: VL-Boron priced Rs 0.001 (below Rs 10, not a real price)')), 'a price below Rs 10 is fixed in O2S');
ok(/^Fix in O2S: correct the price/.test(pullFix('PO X: Y has no price on a PO that is not FOC (C2M treats it as FOC: out of sales until the price is entered in O2S)')), 'a missing price is fixed in O2S');
ok(pullFix('Something else') === 'Check it in O2S, then pull again.', 'anything else: check it in O2S');
ok(!/Fixed in O2S, not in C2M\./.test(src) && (src.match(/\$\{esc\(pullFix\(x\)\)\}/g) || []).length === 2, 'both pull pages use it; the old line is gone');
console.log(`page-213: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);

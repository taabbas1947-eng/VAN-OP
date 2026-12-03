// Review of D-208 and D-214/D-215 (3 Dec 2026): "Show only these" across tables, nested and following rows, a row typed in, an odd
// row id, the phone rule, the Approvals MRP line with a row not linked to a pack.
// Run: node apps/c2m/tests/page-216.test.js
const fs = require('fs'), path = require('path'); const { JSDOM, html: PAGE } = require('./_page.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const html = fs.readFileSync(process.argv[2] || PAGE, 'utf8');
const css = fs.readFileSync(path.join(__dirname, '..', 'c2m.css'), 'utf8');
ok(/tr\.fixhide\{display:none!important\}/.test(css), '(1) the hide wins over the phone card rule');
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://x.test/c2m', beforeParse(w) { w.localStorage.setItem('van_token', 't'); w.fetch = () => new Promise(() => {}); w.scrollTo = () => {}; w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); } });
const w = dom.window; const E = s => w.eval(s); const doc = w.document;
setTimeout(() => {
  try {
    const box = doc.createElement('div'); doc.body.appendChild(box);
    const hid = id => doc.querySelector(`[data-fixrow="${id}"]`).classList.contains('fixhide');
    box.innerHTML = `<table data-fixt="prods"><thead><tr><th>P</th></tr></thead><tbody><tr data-fixrow="1" class="fix-red"><td>a</td></tr><tr data-fixrow="2"><td>b</td></tr></tbody></table>
      <table data-fixt="prods"><tbody><tr data-fixrow="3"><td>c</td></tr><tr data-fixrow="4"><td>d</td></tr></tbody></table>`;
    E("FIXONLY.prods = true; fixApply()");
    ok(!hid(1) && hid(2) && hid(3) && hid(4), '(2) Products: a client table with nothing to fix is hidden too, as the bar says');
    box.innerHTML = `<table data-fixt="mats"><tbody><tr data-fixrow="m1" class="fix-red"><td>red</td></tr><tr><td><table><thead><tr><th>History</th></tr></thead><tbody><tr id="h1"><td>old rate</td></tr></tbody></table></td></tr>
      <tr data-fixrow="m2"><td>plain</td></tr><tr id="after2"><td>its detail</td></tr></tbody></table>`;
    E("FIXONLY.mats = true; fixApply()");
    ok(!doc.getElementById('h1').classList.contains('fixhide') && !doc.getElementById('h1').closest('tr:not(#h1)').classList.contains('fixhide'), '(3) the History under a red row stays whole');
    ok(hid('m2') && doc.getElementById('after2').classList.contains('fixhide'), '(3) a row with no id goes with the row above it');
    box.innerHTML = `<table data-fixt="vgrid"><tbody><tr data-fixrow="7" class="fix-red"><td><input id="i7"></td></tr><tr data-fixrow="8"><td>x</td></tr></tbody></table>`;
    E("fixJump('vgrid', 7); fixApply()"); const i7 = doc.getElementById('i7'); i7.value = '150'; i7.dispatchEvent(new w.Event('input', { bubbles: true }));
    box.innerHTML = `<table data-fixt="vgrid"><tbody><tr data-fixrow="7"><td><input id="i7"></td></tr><tr data-fixrow="8"><td>x</td></tr><tr data-fixrow="9" class="fix-red"><td>y</td></tr></tbody></table>`; /* the redraw: row 7 is no longer red mid-typing */
    E('fixApply()'); ok(!hid(7) && hid(8) && !hid(9), '(4) a row typed in stays while Show only these is on');
    E("fixJump('vgrid', 9)"); E('fixApply()'); ok(hid(7), '(4) a new jump starts afresh');
    box.innerHTML = `<table data-fixt="pnset"><tbody><tr data-fixrow='a"b\\c' class="fix-red"><td>odd</td></tr></tbody></table>`;
    let threw = false; try { E(`fixJump('pnset', 'a"b\\\\c'); fixApply()`); } catch (e) { threw = e.message; } ok(!threw, '(5) a name with " or \\ does not break the page: ' + threw);
    // (6) Approvals: an MRP issue on a row not linked to a pack is named apart
    const src = fs.readFileSync(path.join(__dirname, '..', 'c2m.js'), 'utf8');
    ok(/not linked to a pack, so not marked in the table: link/.test(src) && /fixJump\('vgrid', lk \? lk\.packId : null\)/.test(src) && /find\(x => x\.packId != null\) \|\| \{\}\)\.packId/.test(src), '(6) the MRP line names rows not linked to a pack, and jumps to a linked one');
  } catch (e) { fail++; console.log('FAIL crashed: ' + e.message); }
  console.log(`page-216: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
}, 300);

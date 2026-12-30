/* BUILD 2026-12-30a (B4, D-510): products have ids and merge row by row in a save clash. Run: node apps/o2s/tests/prodids1230a.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, report, grab, html } = H, eq = (t, a, b) => H.eq(t, JSON.stringify(a), JSON.stringify(b));
const NAME = '2 people change the product list at once and both changes stay (2026-12-30a)';
if (!/function prodIds\(/.test(html)) { ok('products have ids', false); report(NAME); process.exit(1); }
const c = { JSON, Object, Array, String, Math, Date }; vm.createContext(c); ['_arrId', '_eq', 'merge3', '_hash', '_stableId', '_uid', 'ensureIds', 'prodIds'].forEach(n => vm.runInContext(grab(n), c));
const copy = x => JSON.parse(JSON.stringify(x));
const P = (brand, more) => Object.assign({ brand, base: brand, packs: [1], active: true }, more || {});
const doc = list => ({ masters: { products: list } });
const old = () => doc([P('Alpha'), P('Beta')]);
/* the same id on every device, and 1 product per name */
const a = old(), b = old(); c.prodIds(a); c.prodIds(b);
eq('the same product gets the same id on every device', a.masters.products.map(p => p.id), b.masters.products.map(p => p.id));
ok('2 names, 2 ids', a.masters.products[0].id && a.masters.products[0].id !== a.masters.products[1].id);
const keep = a.masters.products[0].id; a.masters.products[0].brand = 'Gamma'; c.prodIds(a);
eq('a product that has an id keeps it', a.masters.products[0].id, keep);
c.prodIds({}); c.prodIds({ masters: {} });
ok('no product list: nothing to do', true);
/* the clash, as mergeSrvCopy runs it */
function clash(mine, theirs, base) {
  const s = { JSON, Object, Array, String, Math, Date }; vm.createContext(s); ['_arrId', '_eq', 'merge3', '_hash', '_stableId', 'ensureIds', 'prodIds'].forEach(n => vm.runInContext(grab(n), s));
  const B = copy(base || old()), L = copy(B), S = copy(base || old()); s.prodIds(L); mine(L.masters.products); theirs(S.masters.products);
  s.prodIds(B); s.prodIds(L); s.prodIds(S); return s.merge3(B, L, S).masters.products;
}
let r = clash(l => { l[0].packs = [1, 20]; }, s => { s[1].active = false; });
eq('2 different products changed: both changes stay', r.map(p => [p.brand, p.packs, p.active]), [['Alpha', [1, 20], true], ['Beta', [1], false]]);
r = clash(l => { l.push(P('Mine', { id: 'PMm' })); }, s => { s.push(P('Theirs')); });
eq('each added a product: both stay', r.map(p => p.brand).sort(), ['Alpha', 'Beta', 'Mine', 'Theirs']);
r = clash(l => { l[0].packs = [5]; }, s => { s[0].active = false; });
eq('the same product, 2 different fields: both', [r[0].packs, r[0].active, r.length], [[5], false, 2]);
r = clash(l => { l[0].packs = [5]; }, s => { s[0].packs = [20]; });
eq('the same field of the same product: this tab', r[0].packs, [5]);
r = clash(l => { l.splice(1, 1); }, s => { s[0].active = false; });
eq('1 deleted a product, the other changed another: deleted and changed', r.map(p => [p.brand, p.active]), [['Alpha', false]]);
r = clash(l => { l[0].brand = 'Alpha 2'; }, s => { s[0].packs = [20]; });
eq('renamed by 1, changed by the other: 1 product with both', r.map(p => [p.brand, p.packs]), [['Alpha 2', [20]], ['Beta', [1]]]);
/* the loading steps and the form */
ok('load gives the ids', /applyCustomProducts\(s\); if\(typeof prodIds==='function'\) prodIds\(s\)/.test(html));
ok('the merge gives all 3 copies ids before it merges', /\[base, loc, j\.data\]\.forEach\(prodIds\);[\s\S]{0,200}const sb=_srvCopy\(j\.data\);/.test(grab('mergeSrvCopy')));
const sv = grab('pmSave');
ok('an edit keeps the id and a new product gets one', /rec\.id=arr\[i\]\.id;/.test(sv) && /if\(!rec\.id\)/.test(sv));
/* pmSave for real: add, then a product whose name a renamed one once had */
{ const s = { JSON, Object, Array, String, Math, Date, state: { masters: { products: [] } } }; vm.createContext(s); ['_hash', '_stableId', '_uid'].forEach(n => vm.runInContext(grab(n), s));
  const code = sv.slice(sv.indexOf('if(!rec.id){'), sv.indexOf('state.masters.groupOfBrand=')), put = (brand, arr) => { s.rec = { brand }; s.arr = arr.concat([s.rec]); vm.runInContext(code, s); return s.rec.id; };
  const first = put('Delta', []);
  eq('the same new name on 2 devices: the same id', put('Delta', []), first);
  ok('a renamed product still holding that id: a new id', put('Delta', [{ brand: 'Epsilon', id: first }]) !== first); }
/* review: a row never takes an id already in use, the copied row of the Vibrant rename gets its own, and an edit never writes "not bulk" */
const d2 = doc([P('Renamed', { id: c._stableId('PM', { brand: 'Alpha' }, ['brand']) }), P('Alpha')]); c.prodIds(d2);
ok('a new row never takes the id of a renamed one', d2.masters.products[0].id !== d2.masters.products[1].id);
ok('the rename step does not copy an id', /delete nw\.id;/.test(html) && /if\(nw\.id\) _cp\.id=nw\.id; else delete _cp\.id;/.test(html));
ok('an edit writes the bulk mark only when true', /if\(f\.ownBase\) rec\.bulk=true;/.test(sv) && !/bulk:!!f\.ownBase/.test(sv));
{ const s = { JSON, Object, Array, String, state: {} }; vm.createContext(s); vm.runInContext(grab('mergeDupNumbers'), s);
  const said = (mine, srv) => { s.state = doc(mine); return s.mergeDupNumbers(doc(srv)).filter(x => /products are now named/.test(x)).length; };
  eq('2 products end up with 1 name: said; names already saved that way, or all different: nothing', [said([P('Z', { id: '1' }), P('z', { id: '2' })], [P('Z', { id: '2' })]), said([P('Z', { id: '1' }), P('Z', { id: '2' })], [P('Z', { id: '1' }), P('Z', { id: '2' })]), said([P('Z', { id: '1' }), P('Y', { id: '2' })], [])], [1, 0, 0]); }
ok('the form saves to the product it opened, by id', /editingId:p\.id/.test(grab('pmEdit')) && /p\.id===f\.editingId/.test(sv));
report(NAME);

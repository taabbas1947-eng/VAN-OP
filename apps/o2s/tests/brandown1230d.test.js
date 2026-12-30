/* BUILD 2026-12-30d (B3). The brand owner shows after the name only where 2 active products share a name (Tornado- VAN,
   Tornado 500 ML UDPL), and Tornado 500 ML's owner changes from Vital Agri to UDPL once.
   Run: node apps/o2s/tests/brandown1230d.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, eq, report, html } = H;
const g = n => { try { return H.grab(n); } catch (e) { return ''; } };
const ctx = { JSON, Object, Array, Math, String, Date };
vm.createContext(ctx);
vm.runInContext('var state; var BRAND_AKA={Tornado:"Tornado-"}; function _tdEsc(x){ return String(x).replace(/&/g,"&amp;").replace(/</g,"&lt;"); }'
  + ['brandCanon', 'brandNameKey', 'brandOwnerTag', 'brandShown', 'ownerIn', 'brandOwnerV1'].map(g).join('\n'), ctx);
const P = (brand, owner, o) => Object.assign({ brand, owner, active: true }, o || {});
const list = () => [P('Tornado-', 'VAN'), P('Tornado 500 ML', 'UDPL'), P('BKK Zinc 10% 3 Liter', 'VAN'), P('BKK Zinc 10% 20 Liter', 'VAN'),
  P('Nutrivant K (Powder)', 'Kisan'), P('Nutrivant K (Granular)', 'Maxim'), P('Vibrant 04', 'VAN'), P('Vibrant 05', 'Rudolf'), P('Enrich', 'Vital Agri')];
ctx.state = { masters: { products: list() } };
eq('the 2 Tornados carry their owner', [ctx.brandShown('Tornado-'), ctx.brandShown('Tornado 500 ML')].join(' | '), 'Tornado- · VAN | Tornado 500 ML · UDPL');
eq('the old spelling too', ctx.brandShown('Tornado'), 'Tornado · VAN');
eq('2 pack sizes of 1 owner: no owner shown', ctx.brandShown('BKK Zinc 10% 3 Liter'), 'BKK Zinc 10% 3 Liter');
eq('different forms, different numbers, a name alone: no owner', ['Nutrivant K (Powder)', 'Vibrant 04', 'Enrich'].map(ctx.brandShown).join(), 'Nutrivant K (Powder),Vibrant 04,Enrich');
eq('an unknown name and no name', [ctx.brandShown('Nothing'), ctx.brandShown(''), ctx.brandShown(null)].join(), 'Nothing,,');
ctx.state.masters.products[0].active = false;
eq('the twin no longer active: no owner', ctx.brandShown('Tornado 500 ML'), 'Tornado 500 ML');
ctx.state.masters.products[0].active = true;
eq('a Today line gets the owner', ctx.ownerIn('Pack Tornado 500 ML from base', { l: { brand: 'Tornado 500 ML' } }), 'Pack Tornado 500 ML · UDPL from base');
eq('a truck of 2 products', ctx.ownerIn('Tornado-, Enrich', { shipLines: [{ brand: 'Tornado-' }, { brand: 'Enrich' }] }), 'Tornado- · VAN, Enrich');
eq('the same product twice is labelled once', ctx.ownerIn('Tornado- x', { l: { brand: 'Tornado-' }, batch: { brand: 'Tornado-' } }), 'Tornado- · VAN x');

const s = { masters: { products: [P('Tornado 500 ML', 'Vital Agri'), P('Enrich', 'Vital Agri')] }, audit: [] };
ctx.brandOwnerV1(s); ctx.brandOwnerV1(s);
eq('the owner changes once, only on Tornado 500 ML', s.masters.products.map(p => p.owner).join(), 'UDPL,Vital Agri');
eq('with 1 audit row', s.audit.map(a => a.id + ' ' + a.old).join(), 'AU-own30d Vital Agri');
s.masters.products[0].owner = 'VAN'; ctx.brandOwnerV1(s);
eq('a later change by a person is left alone', s.masters.products[0].owner, 'VAN');
const none = { masters: { products: [] } }; ctx.brandOwnerV1(none);
ok('no such product yet: not marked as done', !none.masters._own30d);

ok('the Pack sheet list shows it and still saves the name', /<option value="\$\{x\}"[^>]*>\$\{typeof brandShown==='function'\?brandShown\(x\):x\}/.test(html));
ok('order entry shows it and saves the name alone', /<option value="\$\{String\(b\.brand\)\.replace\(\/"\/g,'&quot;'\)\}"[^>]*>\$\{typeof brandShown/.test(html));
eq('a held lot and a stock move carry the owner', [ctx.ownerIn('QA held lot (Tornado-)', { lot: { brand: 'Tornado-' } }), ctx.ownerIn('Approve moving 5 Kg/L Tornado 500 ML', { mbr: 'Tornado 500 ML' })].join(' | '), 'QA held lot (Tornado- · VAN) | Approve moving 5 Kg/L Tornado 500 ML · UDPL');
ok('the Production cards and waiting rows show it', /class="pcard-t">'\+_pe\(\(typeof brandShown==='function'\?brandShown\(g\.brand\)/.test(html) && /class="wtm-t1">'\+qsEsc\(x\.brand\)\+\(typeof brandOwnerTag==='function'\?qsEsc\(brandOwnerTag\(x\.brand\)\)/.test(html));
ok('every other product pick keeps the bare name as its value', /<option value="\$\{String\(x\)\.replace\(\/"\/g,'&quot;'\)\}" \$\{x===divForm\.brand/.test(html) && html.split(`'<option value="'+String(x.brand).replace(/"/g,'&quot;')+'"'`).length===3);
ok('the migration runs at load', /loadBlendRecipesV2\(s\); if\(typeof brandOwnerV1==='function'\) brandOwnerV1\(s\);/.test(html));
report('brandown1230d');

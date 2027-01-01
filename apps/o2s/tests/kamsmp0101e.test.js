/* 2027-01-01e (D-534, W10): a VGreen order follows the KAM written on it; a white-label client's own brand is offered on a free
   sample only for that client. Run: node kamsmp0101e.test.js */
const vm = require('vm');
const H = require('./harness.js');
const { ok, eq, report, grab, html } = H;
let src = '';
try { src = ['kamOn', 'kamName', 'kamKnown', 'kamCustOf', 'kamOwns', 'kamOfOrder', 'kamOwnsOrder', 'kamOwnsRow', 'smpOwnBrands', 'smpFor'].map(grab).join('\n'); } catch (e) { }
ok('the functions are in o2s.html', !!src);
if (src) {
  const b = n => ({ brand: n });
  const st = { role: 'KAM', currentUser: { name: 'Abbas' }, masters: { kamNames: ['Abbas', 'Mamoon'] }, customers: [{ name: 'Alpha Ltd', code: 'A1', kam: 'Mamoon', brandKey: 'Alpha Ltd' }, { name: 'VGreen — Value Chain', segment: 'VGreen', kam: 'Abbas' }] };
  const s = { state: st, _chanToSeg: () => '', SEED: { catalog: { channelByClient: { 'Alpha Ltd': 'White Label', Beta: 'White Label', Dist: 'Distributor' }, brandsByClient: { Later: [b('Later Brand')], 'Alpha Ltd': [b('Alpha Gold'), b('Shared')], Beta: [b('Beta Max')], Dist: [b('Shared'), b('VAN Zinc')] } } },
    smpProducts: () => ['Alpha Gold', 'Beta Max', 'Shared', 'VAN Zinc', 'Unlisted', 'Later Brand'].map(b) };
  vm.createContext(s); vm.runInContext(src, s);
  const vg = k => ({ client: 'Vgreen', channel: 'Vgreen', kam: k });
  eq('a VGreen order: the KAM written on it', [s.kamOwnsOrder(vg('Abbas')), s.kamOwnsOrder(vg('Mamoon')), s.kamOwnsOrder(vg('Mamoon'), 'Mamoon')].join(), 'true,false,true');
  ok('a VGreen order with no KAM written: nobody, as before', !s.kamOwnsOrder(vg('')));
  eq('any other order still follows the customer, whatever is written on it', [s.kamOwnsOrder({ client: 'Alpha Ltd', channel: 'White Label', kam: 'Abbas' }, 'Abbas'), s.kamOwnsOrder({ client: 'Alpha Ltd', channel: 'White Label', kam: 'Abbas' }, 'Mamoon')].join(), 'false,true');
  const L = c => s.smpFor(c).map(p => p.brand).join('|');
  eq('for a white-label client: their own brands and the open ones', L('Alpha Ltd'), 'Alpha Gold|Shared|VAN Zinc|Unlisted');
  eq('for another: not the first one\'s brand', L('Beta'), 'Beta Max|Shared|VAN Zinc|Unlisted');
  eq('no client, or a new prospect: no private brand', L('') + ' / ' + L('__new'), 'Shared|VAN Zinc|Unlisted / Shared|VAN Zinc|Unlisted');
  eq('a white-label client added later: its brand only for it', [s.smpFor('').some(p => p.brand === 'Later Brand'), s.smpFor('Later').some(p => p.brand === 'Later Brand')].join(), 'false,true');
  st.orders = [{ po: 'V1', client: 'Vgreen', channel: 'Vgreen', kam: 'Abbas' }];
  eq('a complaint call row on a VGreen PO goes by the order', [s.kamOwnsRow({ po: 'V1', customer: 'Vgreen' }, 'Abbas'), s.kamOwnsRow({ po: 'V1', customer: 'Vgreen' }, 'Mamoon'), s.kamOwnsRow({ po: 'X', customer: 'Alpha Ltd' }, 'Mamoon')].join(), 'true,false,true');
}
ok('VGreen shows sales only on a KAM\'s target table', /r\.shared=r\.dealer\|\|r\.channel==='Vgreen'; r\.target=r\.shared\?null:/.test(html));
ok('no KAM is filled in on a VGreen order', /\(entryChannel!=='Vgreen'&&k===state\._lastKam\)/.test(html));
ok('a wrong KAM on a VGreen order can be corrected', /k:'kam',      l:'KAM \(VGreen\)'/.test(html) && /\(!x\.when\|\|x\.when\(tgt\)\)/.test(html));
ok('the KAM\'s order list uses it', /if\(o&&n&&kamOwnsOrder\(o,n,custs\)\) po\[String\(o\.po\)\]=1;/.test(html));
ok('the sample sheet lists it', /var prods=smpFor\(f\.client\);/.test(html));
ok('changing the client drops another client\'s brand', /if\(k==='client'\)\{ var ok=smpFor\(v\);/.test(html));
ok('submit refuses it', /is another client’s own brand\. Pick another product\./.test(html));
process.exitCode = report('VGreen KAM and the free sample list (0101e)');

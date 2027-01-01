/* 2027-01-01d (D-533, W9): Correct the PO picks the customer from the channel's list, and a truck added afterwards has a
   Correct button (Edit opened it and then refused "DC was not found"). Run: node cust0101d.test.js */
const vm = require('vm');
const H = require('./harness.js');
const { ok, eq, report, grab, html } = H;
const lists = { 'White Label': [{ id: 'Maxim Agri', label: 'Maxim Agri' }, { id: 'Lion "A" Agro', label: 'Lion "A" Agro' }], Dealer: [{ id: 'D1 | Noor', label: 'D1 | Noor' }], Cobo: [] };
let src = '';
try { src = ['coChannels', 'shipAddedStops', 'shipLineById', 'shipLineDates', 'invDispOf', 'coClientList', 'coOptsHTML', 'coClientBad', 'coClientFill', 'shipAddedRow', 'shipFixBtn', 'shipEdBtn', '_pe', '_av'].map(grab).join('\n'); } catch (e) { }
ok('the functions are in o2s.html', !!src);
if (src) {
  let can = true; const el = {};
  const s = { clientsForChannel: ch => lists[ch] || [], qsEsc: x => String(x), may: () => true, correctCanAmend: t => can && t === 'shipment', $: id => el[id] || null, state: { orders: [{ id: 'O1', channel: 'White Label', client: 'Maxim Agri' }] } };
  vm.createContext(s); vm.runInContext(src, s);
  eq('the list of the channel', s.coClientList('White Label', 'Maxim Agri').map(x => x.v).join('|'), 'Maxim Agri|Lion "A" Agro');
  eq('a name not in the list stays, marked', s.coClientList('Dealer', 'Old Name')[0].t, 'Old Name (not in the list)');
  ok('the current one is selected, quotes escaped', /<option value="Lion &quot;A&quot; Agro" selected>/.test(s.coOptsHTML(s.coClientList('White Label', 'Lion "A" Agro'), 'Lion "A" Agro')));
  ok('nothing picked: asked to pick', /^<option value="" selected>— pick the customer —/.test(s.coOptsHTML(s.coClientList('Dealer', ''), '')));
  eq('unchanged, even if not in the list: accepted', s.coClientBad('Dealer', 'Old Name', 'Old Name'), null);
  eq('another customer of the channel: accepted', s.coClientBad('White Label', 'Maxim Agri', 'Lion "A" Agro'), null);
  ok('a typed or wrong-channel name: refused', /not a White Label customer/.test(s.coClientBad('White Label', 'Maxim Agri', 'Maxim Agrii')));
  ok('no customer: refused', /Pick the customer/.test(s.coClientBad('White Label', 'Maxim Agri', '')));
  el.co_client = { value: 'Maxim Agri', innerHTML: '' }; el.co_channel = { value: 'Dealer' };
  s.coClientFill('O1');
  ok('changing the channel gives that channel\'s list and asks', /D1 \| Noor/.test(el.co_client.innerHTML) && /pick the customer/.test(el.co_client.innerHTML) && !/Maxim Agri/.test(el.co_client.innerHTML));
  el.co_channel.value = 'White Label'; el.co_client.value = ''; s.coClientFill('O1');
  ok('back to its own channel: its customer again', /<option value="Maxim Agri" selected>/.test(el.co_client.innerHTML));
  const added = { dispId: null, rows: [{ id: 'SH1', recon: true }] };
  ok('a truck added afterwards: Correct, not Edit', /openCorrect\('shipment','SH1'\)/.test(s.shipEdBtn(added)) && !/openShipEdit/.test(s.shipEdBtn(added)));
  ok('a normal truck keeps Edit', /openShipEdit\('T1'\)/.test(s.shipEdBtn({ dispId: 'T1', rows: [{ id: 'x' }] })));
  can = false; eq('a role that may not correct sees nothing', s.shipEdBtn(added), '');
}
if (src) {
  let inv = null, cmp = false;
  const st = { orders: [{ id: 'O1', po: 'P1', lines: [{ id: 'L1' }] }], shipments: [] };
  const s = { state: st, invNow: () => inv, provComplaintFor: () => cmp, clientsForChannel: () => [] }; vm.createContext(s); vm.runInContext(src, s);
  eq('a Farmer order keeps Farmer picked', s.coChannels(['White Label', 'Cobo'], 'Farmer').join('|'), 'White Label|Cobo|Farmer');
  eq('a channel not in the list stays', s.coChannels(['White Label'], 'Walk-in').join('|'), 'White Label|Farmer|Walk-in');
  eq('no channel: not set is offered', s.coChannels(['White Label'], '').join('|'), 'White Label|Farmer|');
  const sx = { id: 'SH1', po: 'P1', lid: 'L1', dispatch: '2026-12-10', delivered: '2026-12-12' };
  eq('nothing stops a plain added truck', s.shipAddedStops(sx).length, 0);
  inv = { taxInv: '3635' }; ok('invoiced: not reversed, the number said', /invoiced \(sales tax invoice 3635\)/.test(s.shipAddedStops(sx)[0]));
  inv = null; cmp = true; ok('in a complaint: not reversed', /complaint/.test(s.shipAddedStops(sx)[0])); cmp = false;
  eq('already reversed', s.shipAddedStops({ voided: true })[0], 'already reversed');
  const other = { id: 'SH0', po: 'P1', lid: 'L1', dispatch: '2026-11-01', delivered: '2026-11-03' };
  st.shipments = [sx, other]; const l = { dispatchDate: '2026-12-10', deliveredDate: '2026-12-12' }; s.shipLineDates(l, sx);
  eq('the line takes its dates from the trucks that stay', l.dispatchDate + ' ' + l.deliveredDate, '2026-11-01 2026-11-03');
}
ok('an added truck stays on the Delivered view', /i<80\|\|shipAddedRow\(g\)/.test(html));
ok('both Correct the PO places use the list', /<select id="co_client"/.test(html) && !/<input id="co_client"/.test(html) && /k:'client',   l:'Customer',        t:'text', opts:/.test(html));
ok('the page refuses before writing', html.indexOf("const _cb=(_cn||o.client)?coClientBad(") < html.indexOf("setO('client',") && html.indexOf('const _cb=') > 0);
ok('Shipments by PO shows it', /shipAddedRow\(g\)\?' <span class="muted" style="font-size:11px">added later<\/span> '\+shipFixBtn/.test(html));
ok('the dispatch date cannot pass the delivered date', /It was delivered on '\+String\(sx\.delivered\)/.test(html));
process.exitCode = report('Customer pick list and added trucks (0101d)');

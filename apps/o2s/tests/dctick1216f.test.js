/* BUILD 2026-12-16f. A whole PO did not go: pick the PO, tick its products (D-422). Tahir, 16 Dec 2026, on the panel: "Pick PO,
   tick products"; plan approved: "yes". Runs on the DC 5310 records (fix5310-fixture.json): PO COBO-2611-9374 with Vital Potash
   3,000 and Green Phosphate 6,750; a 3rd part of another PO is added where the test needs a DC that keeps something.
   It draws the real sheet and walks it to the last click. Run: node dctick1216f.test.js */
const H = require('./harness.js'); const vm = require('vm'); const fs = require('fs'); const { ok, eq, report, html } = H;
const FX = fs.readFileSync(__dirname + '/fix5310-fixture.json', 'utf8');
const a = html.indexOf('/* ===== FIX A DELIVERED DC'), z = html.indexOf('\nfunction pmvActionItems(){');
ok('the module is in o2s.html', a > 0 && z > a);
const line1 = n => { const i = html.indexOf('function ' + n + '('); return html.slice(i, html.indexOf('\n', i)); };
const src = (a > 0 && z > a ? html.slice(a, z) : '') + '\n' + line1('packFmt') + '\n' + line1('pmvWho') + '\n' + line1('pmvSame') + '\n' + H.grab('lotMoveLock');
let N = 0; const el = {};
const ctx = { console, JSON, Math, Object, Array, String, Date, Promise,
  fmt: n => Math.round(n).toLocaleString(), qsEsc: x => String(x == null ? '' : x).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), _tx: x => String(x || ''),
  rights: { 'dc.fix_request': 1, 'dc.fix_approve': 1 }, may: c => !!ctx.rights[c], denyRight: (c, w) => w + ': no right', toast() {}, logAction() {},
  save() {}, render() {}, closeModal() {}, nid: p => p + 'T' + (++N), dataOnly: s => s, BUILD_ID: 'test',
  CORRECT_REASONS: [{ k: 'wrongrec', t: 'Wrong record' }], correctReasonText: k => k,
  printDC() {}, srvUpToDate: async () => true, _pmvSheetOpen: () => false,
  $: id => el[id] || (el[id] = { classList: { add() {} }, innerHTML: '' }), document: { getElementById: () => null } };
vm.createContext(ctx); vm.runInContext(src, ctx);
const fresh = () => JSON.parse(FX);
const DSP = 'DSPmwq8pk1dpw1uyb', AT = '2026-12-16T13:00:00.000Z', RID = 'SHmwq8pk1f5o4rxn', GID = 'SHmwq8pk1etaeaoq', PO = 'COBO-2611-9374', GLID = 'O84_6061-fvpnL0';
const SHOAIB = { name: 'Shoaib', user: 'shoaib', role: 'Warehouse' }, PM = { name: 'Plant Mgr', user: 'pm1', role: 'Plant Manager' };
const row = (s, id) => s.shipments.find(x => x.id === id);
const pk = (s, id) => s.packingLog.find(p => p.id === id);
const lineOf = (s, id) => s.orders.find(o => o.po === PO).lines.find(l => l.id === id);
const qPo = (rowId, kg) => ({ id: 'DCFP1', kind: 'po', dispId: DSP, dc: '5310', rowId: rowId || GID, lotId: '', kg: kg == null ? 6750 : kg, brand: 'Green Phosphate', reasonCode: 'wrongrec', reason: 'The Green Phosphate bags stayed in the warehouse', proof: '', by: SHOAIB });
const qLess = (lot, kg) => ({ id: 'DCFL9', kind: 'less', dispId: DSP, dc: '5310', rowId: RID, lotId: lot, kg, brand: 'Vital Potash', reasonCode: 'wrongrec', reason: 'Some bags did not go', proof: '', by: SHOAIB });
const opts = h => [...h.matchAll(/<option value="([^"]*)"[^>]*>([^<]*)<\/option>/g)].map(m => ({ v: m[1], t: m[2] }));
const draw = f => { ctx.dcfForm = Object.assign({ dispId: DSP, kind: 'po', part: '', toBatchId: '', bagNo: '', srcLotId: '', toKey: '', kg: '', reasonCode: 'wrongrec', reason: '', proof: '' }, f); ctx.renderDcFix(); return el.modal.innerHTML; };

const withOther = s => { const x = JSON.parse(JSON.stringify(row(s, RID))); x.id = 'SHX'; x.po = 'OTHER-PO'; x.lid = 'OL1'; x.brand = 'Max Zinc'; x.kg = 500; x.batches = []; s.shipments.push(x); return s; };
const qT = (ids, kg) => ({ id: 'DCFT1', kind: 'po', dispId: DSP, dc: '5310', po: PO, rowId: ids[0] || '', rowIds: ids, lotId: '', kg, brand: '', reasonCode: 'wrongrec', reason: 'The whole PO stayed in the warehouse', proof: '', by: SHOAIB });

/* ===== the sheet ===== */
ctx.state = withOther(fresh());
let h = draw({ kind: 'po' });
eq('Which PO did not go: each PO once, with its products and total', opts(h).filter(o => o.v && o.v !== 'wrongrec').map(o => o.t).join(' | '), 'COBO-2611-9374 · Vital Potash 3,000, Green Phosphate 6,750 · 9,750 Kg/L | OTHER-PO · Max Zinc 500 · 500 Kg/L');
ok('no product list before a PO is picked', !/type="checkbox"/.test(h));
h = draw({ kind: 'po', part: PO, reason: 'The whole PO stayed' });
eq('the PO picked: its 2 products, both ticked', (h.match(/<input type="checkbox" checked onchange="dcfTick\(/g) || []).length, 2);
{ const tl = (h.match(/<div class="dcf-ticks">[^]*?<\/div>/) || [''])[0];
  ok('16g: the products are a plain tick list outside the field box (not headings), with normal tick boxes on 1 line with the name, rows tall enough to tap', /\(untick any that did go\)<\/label><\/div><div class="dcf-ticks"><label class="cmp-line" /.test(h) && (tl.match(/<label class="cmp-line" style="[^"]*display:flex;align-items:center[^"]*min-height:40px[^"]*">/g) || []).length === 2 && (tl.match(/<input type="checkbox" checked onchange="dcfTick\('[^']+',this\.checked\)" style="width:18px;height:18px;min-height:0;margin:0;padding:0;flex:none">/g) || []).length === 2 && /> Vital Potash · 3,000 Kg\/L/.test(tl)); }
ok('each product with its Kg/L and packing runs', /Vital Potash · 3,000 Kg\/L · 2 packing runs/.test(h) && /Green Phosphate · 6,750 Kg\/L · 2 packing runs/.test(h));
ok('the Kg/L box shows the ticked total, 9,750, and cannot be typed in', /<input type="number" disabled value="9750">/.test(h));
ok('no warning; what the Plant Manager will approve; the send button', !/banner warn/.test(h) && /What the Plant Manager will approve/.test(h) && /onclick="submitDcFix\(\)">Send to the Plant Manager</.test(h));
const d1 = ctx.dcfDraft(); eq('the request names the PO and both products, 9,750 Kg/L', [d1.po, d1.rowIds.join('+'), d1.kg, d1.brand].join('|'), PO + '|' + RID + '+' + GID + '|9750|Vital Potash, Green Phosphate');
ctx.dcfTick(RID, false); h = el.modal.innerHTML;
ok('untick Vital Potash: 1 box ticked, the total is 6,750', (h.match(/type="checkbox" checked/g) || []).length === 1 && /<input type="number" disabled value="6750">/.test(h));
ctx.dcfTick(GID, false); h = el.modal.innerHTML;
eq('untick both: the request says to tick 1 product', ctx.dcfProblems(ctx.state, ctx.dcfDraft()).join('|'), 'Tick at least 1 product of COBO-2611-9374 that did not go.');
ctx.dcfSet('part', 'OTHER-PO', true); eq('a new PO starts with every product ticked again', Object.keys(ctx.dcfForm.ticks).length, 0);
ctx.state = fresh(); h = draw({ kind: 'po', part: PO, reason: 'x' });
ok('every product on the DC ticked (the DC carries only this PO): refused, use Truck came back', /DC 5310 carries only COBO-2611-9374 Vital Potash, Green Phosphate\. If nothing went, use Truck came back\./.test(h));
h = draw({ kind: 'po', part: PO, ticks: { [GID]: false }, reason: 'x' });
ok('...untick 1 and it can be sent', !/banner warn/.test(h) && /What the Plant Manager will approve/.test(h));

/* ===== 1 approval takes every ticked product off ===== */
{ const s = withOther(fresh()); eq('2 products of 1 PO on a DC that keeps another PO: no problem', ctx.dcfProblems(s, qT([RID, GID], 9750)).join('|'), '');
  ok('the PO changed since the ask: refused', ctx.dcfProblems(s, qT([RID, GID], 9000)).some(t => /has changed since the ask\. Ask again\.$/.test(t)));
  ok('products of 2 POs in 1 request: refused', ctx.dcfProblems(s, qT([RID, 'SHX'], 3500)).some(t => t === 'Pick products of 1 PO only.'));
  const sig0 = ctx.dcfSig(s, qT([RID, GID], 9750)); pk(s, 'PK6859-cw57').shipKg = 2000; ok('a change to a run of the 1st product changes the signature', ctx.dcfSig(s, qT([RID, GID], 9750)) !== sig0); }
{ const s = withOther(fresh()); const res = ctx.dcfApply(s, qT([RID, GID], 9750), PM, AT); ok('applied', !!res);
  ok('both products kept as a record and voided, with the same fix', [RID, GID].every(id => row(s, id).voided === true && row(s, id).removedFromDc.fix === 'DCFT1'));
  eq('the DC keeps the other PO, which says revised', ctx.dcfRows(s, DSP).map(x => x.id + ':' + x.dcRevised).join(), 'SHX:1');
  eq('both lines: shipped and delivered down to 0', [lineOf(s, 'O84_6061-fvpnL10').dispatched, lineOf(s, 'O84_6061-fvpnL10').delivered, lineOf(s, GLID).dispatched, lineOf(s, GLID).delivered].join(), '0,0,0,0');
  eq('the 4 runs: their Kg back as cleared stock', ['PK6859-cw57', 'PK6880-r0kx', 'PK6882-l5m8', 'PK6886-r3w7'].map(id => ctx.dcfCleared(pk(s, id))).join(), '2960,40,6250,500');
  const ch = s.fixNotices[0].changes; ok('the changes: the DC once, each line, each run (7 rows)', ch.length === 7 && /^COBO-2611-9374 Vital Potash 3,000 \+ COBO-2611-9374 Green Phosphate 6,750 \+ OTHER-PO Max Zinc 500$/.test(ch[0].before) && ch[0].after === 'OTHER-PO Max Zinc 500');
  ok('the cascade: 1 line for the PO, it leaves To invoice for this DC', /^COBO-2611-9374 Vital Potash, Green Phosphate \(9,750 Kg\/L\) comes off DC 5310: the DC is printed again without it, and it leaves To invoice for this DC$/.test(res.cascade[0]));
  eq('1 request, 1 register row', s.corrections.filter(c => /DCFT1/.test(c.id)).length, 1);
  const once = JSON.stringify(s); eq('a second apply returns false and changes nothing', [ctx.dcfApply(s, qT([RID, GID], 9750), PM, AT), JSON.stringify(s) === once].join(), 'false,true'); }
{ const s = withOther(fresh()); const res = ctx.dcfApply(s, qT([GID], 6750), PM, AT);
  ok('only Green Phosphate ticked: Vital Potash stays, so the PO\'s To invoice is less', /and COBO-2611-9374 on To invoice for this DC is 6,750 Kg\/L less$/.test(res.cascade[0]) && !row(s, RID).voided); }
{ const s = withOther(fresh()); const q16e = Object.assign(qT([], 6750), { rowId: GID, rowIds: undefined, po: undefined });
  eq('a request asked on 16e (1 product, no list) still checks and applies', [ctx.dcfProblems(s, q16e).length, !!ctx.dcfApply(s, q16e, PM, AT), row(s, GID).voided].join(), '0,true,true'); }

/* ===== the independent review of 16f ===== */
const split = s => { const g = row(s, GID); const g2 = JSON.parse(JSON.stringify(g)); g2.id = 'SHG2'; g.batches = [{ lotId: 'PK6882-l5m8', batch: g.batches[0].batch, brand: g.batches[0].brand, kg: 6000 }]; g.kg = 6000;
  g2.batches = [{ lotId: 'PK6882-l5m8', batch: g.batches[0].batch, brand: g.batches[0].brand, kg: 250 }, { lotId: 'PK6886-r3w7', batch: 'x', brand: 'x', kg: 500 }]; g2.kg = 750; s.shipments.push(g2); return s; };
{ const s = split(withOther(fresh())); eq('2 products of 1 line, sharing a run: no problem', ctx.dcfProblems(s, qT([GID, 'SHG2'], 6750)).join('|'), '');
  const res = ctx.dcfApply(s, qT([GID, 'SHG2'], 6750), PM, AT); const ch = s.fixNotices[0].changes;
  ok('the line once, before and after (6,750 to 0)', ch.filter(c => /Green Phosphate: dispatched · delivered/.test(c.label)).map(c => c.before + '>' + c.after).join() === '6,750 · 6,750>0 · 0');
  ok('the shared run once, 0 to 6,250, and its note names all 6,250', ch.filter(c => /run of 2026-11-20/.test(c.label)).map(c => c.before + '>' + c.after).join() === '0>6,250' && /: 6,250 Kg\/L were on DC 5310/.test(pk(s, 'PK6882-l5m8').fixNote));
  eq('4 change rows: the DC, the line, 2 runs', ch.length, 4); }
{ const s = split(withOther(fresh())); lineOf(s, GLID).dispatched = 6000;
  ok('2 products of 1 line are checked together against what is on trucks', ctx.dcfProblems(s, qT([GID, 'SHG2'], 6750)).some(t => t === 'COBO-2611-9374 Green Phosphate has only 6,000 Kg/L on trucks.')); }
{ const s = withOther(fresh()); const q = qT([GID, GID], 13500);
  eq('a repeated product is counted once', ctx.dcfPoIds(q).join(), GID);
  ok('...so a request that doubles it does not match and is refused', ctx.dcfProblems(s, q).some(t => /has changed since the ask/.test(t)));
  ok('a request naming 1 PO with a product of another: refused', ctx.dcfProblems(s, Object.assign(qT(['SHX'], 500), { po: PO })).some(t => t === 'Pick products of 1 PO only.')); }
{ ctx.state = withOther(fresh()); draw({ kind: 'po', part: PO, reason: 'x' });
  const x = JSON.parse(JSON.stringify(row(ctx.state, GID))); x.id = 'SHNEW'; x.kg = 100; x.batches = []; ctx.state.shipments.push(x);
  ok('a product of the PO added after the sheet was drawn is not sent unseen', ctx.dcfDraft().rowIds.join() === RID + ',' + GID); }
{ const s = withOther(fresh()); const q = Object.assign(qT([RID, GID], 9750), { id: 'DCFT9' }); row(s, GID).voided = true;
  eq('approving after a product left the DC: plain words for the Plant Manager', ctx.dcfProblems(s, q).join(), 'A product on this request is no longer on DC 5310. Refuse it; it can be asked again.'); }

/* ===== the Guide and the build ===== */
ok('the Guide rule says tick and untick', /<b>A whole PO did not go<\/b> takes that PO off the DC \(all its products on the DC are ticked; untick any that went; 1 request, 1 approval\)/.test(html));
ok('the build is 2026-12-16f or later, with its change log entry', /var BUILD_ID='(2026-12-(16[f-z]|1[7-9][a-z]|[23]\d[a-z])|20(2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])';/.test(html) && /ver:'2026-12-16f', date:'2026-12-16', title:"A whole PO: tick its products; a brief for the Warehouse Morning view"/.test(html) && /ver:'2026-12-16g', date:'2026-12-16', title:"A whole PO: the tick list drawn as a list"/.test(html));
process.exitCode = report('A whole PO: tick its products (2026-12-16f, D-422)') ? 1 : 0;

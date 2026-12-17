/* ============================================================================
 * C2M price list documents (ruling 14 Oct 2026): 1 builder for every audience;
 * the creator picks the fields; a formal VAN document with logo and footer.
 * Cost and margin can never be printed: they are not in any field list below.
 * PDF made with pdfkit (already a platform dependency).
 * ==========================================================================*/
'use strict';
const path = require('path');
const fs = require('fs');
const lib = require('./c2m-lib');

const AUDIENCES = {
  wl: 'White label client (monthly)', dist: 'Distributor and dealer', dealer: 'Distributor and dealer, Sindh', /* D-202: 1 price per pack for distributors and dealers */
  farmer_pb: 'Farmer, Punjab', farmer_sn: 'Farmer, Sindh', farmer_snc: 'Farmer, Sindh credit', web: 'Website',
  mrp: 'MRP printing list (packing and printer)', // D-122
};
const FIELDS = {
  wl: [['product', 'Product', 1], ['spec', 'Specification', 1], ['pack', 'Pack size', 1], ['cur', 'Current price, Rs per kg or L', 1], ['ppack', 'Price per pack, Rs ex FED', 1], ['prev', 'Previous price', 1], ['chg', '% change', 1], ['reason', 'Reason for change', 1], ['eff', 'Effective date', 1]],
  dist: [['product', 'Product', 1], ['spec', 'Specification', 1], ['pack', 'Pack size', 1], ['cur', 'Price ex FED, Rs per pack', 1], ['fed', 'Price with FED', 1], ['prev', 'Previous price', 0], ['chg', '% change', 0], ['reason', 'Reason for change', 0], ['mrp', 'MRP printed on the pack', 0]] /* D-236 (Tahir, 7 Dec 2026): no Recommended retail price (D-220) */ /* D-211 (Tahir, 2 Dec 2026): no Payment terms column on any list; an older PDF reprints without it */,
  dealer: [['product', 'Product', 1], ['spec', 'Specification', 1], ['pack', 'Pack size', 1], ['cur', 'Price ex FED, Rs per pack', 1], ['netfed', 'Price with FED', 1], ['mrp', 'MRP printed on the pack', 0]] /* D-236 (Tahir, 7 Dec 2026): no Recommended retail price (D-220) */, // D-202: 1 price; the extra discount and FRP are gone
  farmer: [['product', 'Product', 1], ['spec', 'Specification', 1], ['pack', 'Pack size', 1], ['cur', 'Sale price, Rs', 1]],
  mrp: [['product', 'Product', 1], ['spec', 'Specification', 1], ['pack', 'Pack size', 1], ['mrp', 'MRP, Rs', 1], ['basis', 'Based on', 0]],
};
const fieldsFor = a => FIELDS[a.startsWith('farmer') || a === 'web' ? 'farmer' : a];
/** D-236: a field no longer printed, kept so that a PDF issued before reprints as it was sent. Never offered for a new PDF. */
const RETIRED = { dist: [['rrp', 'Recommended retail price, with FED', 0, 'reason']], dealer: [['rrp', 'Recommended retail price, with FED', 0, 'netfed']] };
const docFields = a => { const F = fieldsFor(a).slice(); (RETIRED[a] || []).forEach(r => { const i = F.findIndex(f => f[0] === r[3]); F.splice(i + 1, 0, r.slice(0, 3)); }); return F; };
/** The printed MRP rows (D-122): every farmer row with a price, its MRP rounded up to the next Rs 50. */
const mrpRows = list => (list || []).map(f => { const m = lib.printMrp(f); if (!m) return null; const z = splitPack(f.p); return { product: z.p, spec: f.d, pack: z.pack, _full: f.p, mrp: rs(m.mrp), basis: m.basis, _g: f.g }; }).filter(Boolean);
const rs = v => v == null || isNaN(v) ? '' : 'Rs ' + Math.round(v).toLocaleString('en-US');
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const fmtD = s => { if (!s) return ''; const p = String(s).slice(0, 10).split('-'); return `${+p[2]} ${MON[+p[1] - 1]} ${p[0]}`; };

/** The farmer list writes the pack inside the product name ("Nutrivant K 25 kg"); print the name and the pack apart. */
const splitPack = p => { const m = /^(.*?)[\s·,(-]*(\d[\d,]*(?:\.\d+)?|\.\d+)\s*-?\s*(kgs?|l|ml|gm|g|liters?|litres?|ltrs?|lit)\.?\)?\s*$/i.exec(String(p || '').trim()); if (!(m && m[1])) return { p: String(p || ''), pack: '' }; const u = m[3].toLowerCase(); return { p: m[1].trim(), pack: `${Number(m[2].replace(/,/g, ''))} ${u.startsWith('kg') ? 'kg' : u === 'ml' ? 'ml' : u === 'g' || u === 'gm' ? 'g' : 'L'}` }; }; // also Liter, Litre, Ltr, 05-kg and (01 Liter) (live check of D-122)
/** D-239 (Tahir, 17 Dec 2026): a distributor, dealer or white label row keeps its pack in its own field; on a list printed without the
 *  Pack size column it prints the name with the pack after it ("Vital Urea 25 kg"), as a farmer row does. A name that already ends in
 *  that same pack by size ("Old Mix 10 kg", "Brand 05-kg", "Zinc 1 Ltr" with "1000 ml") or as written ("Brand 25 Kg Bag", "Brand 2 x 5 L"),
 *  or a row with no pack, prints as it is.
 *  keepSize: the number and the unit of a size at the end of a name are joined by a non-breaking space (review of D-239). */
const withPack = (name, pack) => { const n = String(name == null ? '' : name).trim(), k = String(pack == null ? '' : pack).trim(); if (!n || !k) return n; const sz = t => { const m = /^(\d[\d,]*(?:\.\d+)?|\.\d+)\s*-?\s*(kgs?|l|ml|gm|g|liters?|litres?|ltrs?|lit)\b/i.exec(String(t || '').trim()); if (!m) return null; const v = Number(m[1].replace(/,/g, '')), u = m[2].toLowerCase(), th = u === 'ml' || u === 'g' || u === 'gm'; return (th ? v / 1000 : v).toFixed(6) + (u.startsWith('kg') || u === 'g' || u === 'gm' ? 'kg' : 'L'); }; const a = sz(splitPack(n).pack), nn = n.toLowerCase().replace(/\s+/g, ' '), kn = k.toLowerCase().replace(/\s+/g, ' '); return (a && a === sz(k)) || nn === kn || nn.endsWith(' ' + kn) || nn.endsWith('(' + kn + ')') ? n : `${n} ${k}`; };
const keepSize = s => String(s == null ? '' : s).replace(/(\d)[ \t]+(?=(?:kgs?|l|ml|gm|g|liters?|litres?|ltrs?|lit)\b\.?\)?\s*$)/i, '$1\u00a0'); // the size never breaks across 2 lines ("5" then "kg")
/** Size of a pack in kg or L, from the saved size, else from its text (ml and g are thousandths). */
const packSize = r => { if (Number(r.size) > 0) return Number(r.size); const m = /^([\d.]+)\s*(kg|L|ml|g)\b/i.exec(String(r.pack || '').trim()); if (!m) return null; const v = parseFloat(m[1]); return /^(ml|g)$/i.test(m[2]) ? v / 1000 : v; };
const money2 = v => Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** Rows for a document. wlRows come from approved client prices; list rows from c2m_list_price. */
function rows(aud, data, reasons = {}) {
  if (aud === 'wl') return data.wl.map(r => {
    const ch = r.prev ? (r.cur - r.prev) / r.prev * 100 : null; // null = a new price, no previous
    const k = 'p' + r.packId;
    const sz = packSize(r); return { product: r.brand, spec: r.spec || '', pack: r.pack, _full: withPack(r.brand, r.pack), cur: r.cur.toFixed(2), ppack: sz != null ? money2(Math.round(r.cur * sz * 100) / 100) : '', prev: r.prev != null ? r.prev.toFixed(2) : '', chg: ch == null ? 'new' : (ch > 0 ? '+' : '') + ch.toFixed(1) + '%',
      reason: reasons[k] != null ? reasons[k] : (r.reason || (ch == null ? 'New price' : Math.abs(ch) > 0.01 ? 'Raw material cost change' : 'No change')), eff: fmtD(data.eff), _k: k, _ch: ch, _fam: r.fam || null, _famName: r.famName || null }; // _ch: the page's reasons list (push 10e)
  });
  if (aud === 'dist') return data.list.map((d, i) => {
    const ch = d.prev ? (d.now - d.prev) / d.prev * 100 : null; const k = 'd:' + d.p + '|' + (d.pack || ''), k0 = 'd' + i; if (reasons[k] == null && reasons[k0] != null) reasons = { ...reasons, [k]: reasons[k0] }; /* keyed by product and pack (1.0.3: the list re-sorts A to Z); documents issued before keep their reasons by position */ const noPrice = d.now == null; // null = no previous price: "new", never "0.0%" (defect 12)
    return { product: d.p, spec: d.d, pack: d.pack, _full: withPack(d.p, d.pack), cur: rs(d.now), fed: rs(d.fed), prev: rs(d.prev), chg: noPrice ? '' : ch == null ? 'new' : (ch > 0 ? '+' : '') + ch.toFixed(1) + '%',
      reason: reasons[k] != null ? reasons[k] : (noPrice ? '' : ch == null ? 'New price' : Math.abs(ch) > 0.01 ? 'Price revised' : 'No change'), mrp: rs(d.mrp), rrp: rs(d.rrp), terms: d.terms === 'TBD' ? 'As agreed' : d.terms, _k: k, _ch: noPrice ? undefined : ch, _g: d.g };
  });
  if (aud === 'dealer') return data.list.map(d => { const p0 = d.net != null ? Number(d.net) : d.nsv != null ? Number(d.nsv) : null; /* D-202: 1 price per pack (net = the price on new rows); an older document prints as issued (review) */ return { product: d.p, spec: d.d, pack: d.pack, _full: withPack(d.p, d.pack), cur: rs(p0), disc: d.disc ? (d.disc * 100).toFixed(1) + '%' : '', netfed: rs(d.netfed != null ? d.netfed : p0 != null ? Math.round(p0 * (1 + lib.fedPct(data.fedPct) / 100) * 100) / 100 : null), frp: rs(d.frp), mrp: rs(d.mrp), rrp: rs(d.rrp), _g: d.g }; });
  if (aud === 'mrp') return mrpRows(data.list);
  const col = aud === 'farmer_sn' ? 'sn' : aud === 'farmer_snc' ? 'snc' : 'pb';
  return data.list.map(f => { const z = splitPack(f.p); return { product: z.p, spec: f.d, pack: z.pack, _full: f.p, cur: f[col] != null ? rs(f[col]) : '', _g: f.g }; });
}

function title(aud, data) {
  if (aud === 'wl') { const q = String(data.date || data.eff).split('-'); /* the month it is issued (Tahir, 22 Oct 2026) */ const tl = data.till ? String(data.till).slice(0, 7) : null; /* review of D-236: a list kept in force by No change says to when */ return { t: 'Price List', to: data.addressee, sub: `Monthly price list for ${MONL[+q[1] - 1]} ${q[0]}${tl && tl > q[0] + '-' + q[1] ? `, in force to ${fmtD(data.till)}` : ''}` }; }
  if (aud === 'dist') return { t: 'Price List for Distributors and Dealers', to: 'Distributors and dealers', sub: 'Prices per pack' };
  if (aud === 'dealer') return { t: 'Price List for Distributors and Dealers, Sindh', to: 'Distributors and dealers, Sindh', sub: 'Prices per pack' }; // D-202
  if (aud === 'web') return { t: 'Product Prices', to: 'van.com.pk', sub: 'Retail prices, Punjab' };
  if (aud === 'mrp') return { t: 'MRP Printing List', to: 'Packing and printer', sub: 'MRP printed on each pack' };
  return { t: 'Farmer Price List', to: { farmer_pb: 'Punjab', farmer_sn: 'Sindh', farmer_snc: 'Sindh, credit' }[aud], sub: 'Retail prices' };
}

/** FED is the only tax on VAN, charged on every product and client (Tahir, 19 Oct 2026, D-72); the % is the one stored with the document. */
const fedTxt = data => `${lib.fedPct(data && data.fedPct)}%`;
function notes(aud, data, picked) { const rrp = Array.isArray(picked) && picked.includes('rrp'); // D-236: the RRP line only on an older PDF that printed it
  const n = [];
  if (aud === 'wl') { n.push(`Prices are ex-factory and exclude FED (${fedTxt(data)}).`); if (data.rule === 'time') n.push('POs received before the effective date are supplied at the price on the PO.'); n.push('Prices apply to the packing arrangement agreed for each product.'); if (!data.till) n.push('Valid until replaced by a later list.'); }
  if (aud === 'dist') n.push(`Price with FED includes FED at ${fedTxt(data)}.${rrp ? ' Recommended retail price: the farmer price, Punjab, with FED.' : ''}`); // D-220, D-236
  if (aud === 'dealer') { n.push('Payment by demand draft, pay order or bank deposit only. No returns.'); if (rrp) n.push('Recommended retail price: the farmer price, Sindh, with FED.'); } // D-220, D-236
  if (aud === 'mrp') { n.push(`MRP includes FED (${fedTxt(data)}). It is the printed MRP of the pack; no list price of the pack is above it.`); /* D-237: no screen name on a document that goes to the printer */ n.push('Print this MRP on packs filled from the effective date. It changes only with a new MRP printing list.'); }
  if (aud.startsWith('farmer') || aud === 'web') n.push(`Prices include FED (${fedTxt(data)}) and may change; check the latest list.`);
  if (data.note) n.push(data.note);
  return n;
}

/** The price basis printed beside the client block (L2); never the same words as the title's line under the addressee. */
const BASIS = data => ({ wl: ['Rs per kg or L, ex factory', `FED (${fedTxt(data)}) extra`], dist: ['Rs per pack, ex FED', `FED at ${fedTxt(data)} in its own column`], dealer: ['Rs per pack', `Ex FED, and with FED at ${fedTxt(data)}`], farmer: ['Rs per pack', `FED (${fedTxt(data)}) included`], mrp: ['Rs per pack', `FED (${fedTxt(data)}) included`] });
const FOOTER = 'Vital Agri Nutrients (Private) Limited · Head office: 605 Al-Hafeez Heights, Gulberg III, Lahore 54660 · Plant: 49-Km Multan Road, Phool Nagar Bypass, Lahore · +92\u00a042\u00a035762215 · www.van.com.pk';
const LOGO = path.join(__dirname, 'assets', 'van-logo.png');

/** Write the PDF to a response stream. picked: array of field keys in order. */
function pdf(res, aud, data, picked, reasons, opt) { opt = opt || {}; // D-215: opt.pub, the public copy (no number); opt.inline, opened in the browser
  const PDFDocument = require('pdfkit');
  const doc = new PDFDocument({ size: 'A4', layout: picked.length > 6 ? 'landscape' : 'portrait', margin: 36, bufferPages: true });
  res.setHeader('Content-Type', 'application/pdf');
  const fname = opt.pub ? `VAN ${title(aud, data).t} ${title(aud, data).to} ${data.date}` : String(data.ref); // review of D-215 (5): Punjab and Sindh files differ
  res.setHeader('Content-Disposition', `${opt.inline ? 'inline' : 'attachment'}; filename="${fname.replace(/[^A-Za-z0-9_-]+/g, '-')}.pdf"`);
  doc.pipe(res);
  const W = doc.page.width - 72, NAVY = '#14327e', INK = '#14233a', MUTED = '#4a5a70', RED = '#e5262a';
  // 0.9.0 letterhead (approved picture H, 18 Oct 2026): number, issued and effective dates top right (L1)
  if (fs.existsSync(LOGO)) doc.image(LOGO, 36, 30, { width: 70 });
  doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(13).text('Vital Agri Nutrients (Private) Limited', 116, 42);
  doc.fillColor(MUTED).font('Helvetica').fontSize(9).text('www.van.com.pk', 116, 60);
  const t = title(aud, data);
  // The title sits top right, clear of the company name; a long title wraps and the dates move down (review 18 Oct, finding 3)
  doc.font('Helvetica-Bold').fontSize(13); const coEnd = 116 + doc.widthOfString('Vital Agri Nutrients (Private) Limited'); const ttw = 36 + W - coEnd - 14; doc.font('Helvetica-Bold').fontSize(14); const th = doc.heightOfString(t.t.toUpperCase(), { width: ttw, characterSpacing: 1 });
  doc.fillColor(NAVY).text(t.t.toUpperCase(), 36 + W - ttw, 30, { width: ttw, align: 'right', characterSpacing: 1 });
  const meta = (opt.pub ? [['Prices in force on', fmtD(data.date)], ['Effective from', fmtD(data.eff)]] : [['Number', data.ref], ['Issued', fmtD(data.date)], ['Effective from', fmtD(data.eff)]]).concat(data.till ? [['Valid till', fmtD(data.till)]] : []).concat(!opt.pub && Array.isArray(data.ext) && data.ext.length ? [['Extended on', fmtD(data.ext[data.ext.length - 1].on)]] : []); // D-238 (Tahir, 8 Dec 2026): a PDF kept by No change says when it was extended, so 2 copies of 1 number are told apart
  let my = 34 + th; meta.forEach(([l, v]) => { doc.fillColor(MUTED).font('Helvetica').fontSize(8.5).text(l, 36 + W - 190, my, { width: 80 }); doc.fillColor(INK).text(v, 36 + W - 110, my, { width: 110, align: 'right' }); my += 12; });
  const ry = Math.max(92, my + 6);
  doc.moveTo(36, ry).lineTo(36 + W, ry).lineWidth(2.5).strokeColor(NAVY).stroke();
  doc.moveTo(36 + W * 0.82, ry).lineTo(36 + W * 0.86, ry).lineWidth(2.5).strokeColor(RED).stroke();
  // Client block with the price basis beside it (L2)
  const B = BASIS(data); const basis = B[aud] || B.farmer; const cw2 = W / 2 - 20;
  // The box grows with a long client name, so its 2 lines never print on top of each other
  doc.font('Helvetica-Bold').fontSize(10.5); const h1 = Math.max(doc.heightOfString(t.to, { width: cw2 }), doc.heightOfString(basis[0], { width: cw2 }));
  doc.font('Helvetica').fontSize(8.5); const h2 = Math.max(doc.heightOfString(t.sub, { width: cw2 }), doc.heightOfString(basis[1], { width: cw2 }));
  const by = ry + 10, bh = 18 + h1 + 3 + h2 + 8; doc.rect(36, by, W, bh).fill('#f4f6fa');
  doc.fillColor(MUTED).font('Helvetica').fontSize(7.5).text('FOR', 46, by + 7, { characterSpacing: 1 }).text('PRICES', 36 + W / 2, by + 7, { characterSpacing: 1 });
  doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(10.5).text(t.to, 46, by + 18, { width: cw2 }).text(basis[0], 36 + W / 2, by + 18, { width: cw2 });
  doc.fillColor(MUTED).font('Helvetica').fontSize(8.5).text(t.sub, 46, by + 21 + h1, { width: cw2 }).text(basis[1], 36 + W / 2, by + 21 + h1, { width: cw2 });
  doc.y = by + bh;
  const F = docFields(aud).filter(f => picked.includes(f[0])); // D-236: an older PDF keeps its Recommended retail price column
  const R = rows(aud, data, reasons).filter(r => !opt.pub || (r.cur !== '' && r.cur != null)); // review of D-215 (5): the public copy, as its page, lists only packs with a price
  // An older document, or one without Pack size, keeps the pack in the name. Fix of 17 Dec 2026: from 3 Dec (4dd7218) this line sat
  // inside the comment above and never ran, so "X 25 kg" and "X 10 kg" both printed as "X" (tests/page-pdfpack.test.js).
  // D-239 (17 Dec 2026): distributor, dealer and white label rows carry _full too (withPack), so every list follows this rule, a document
  // issued before D-239 too (Tahir, 17 Dec 2026: "Show pack too"). keepSize: "5 kg" never breaks across 2 lines.
  if (!F.some(f => f[0] === 'pack')) R.forEach(r => { if (r._full) r.product = keepSize(r._full); });
  const cols = [['sr', 'Sr']].concat(F.map(f => [f[0], f[1]]));
  const widths = cols.map(([k, l]) => k === 'sr' ? 0.5 : (k === 'product' || k === 'spec' || k === 'reason') ? 2 : String(l || '').split(/\s+/).some(w => w.length > 10) ? 1.45 : 1); // a long word such as Recommended is not broken (review D-122)
  const tw = widths.reduce((a, b) => a + b, 0); const cw = widths.map(w => w / tw * W);
  let y = doc.y + 10;
  const numeric = k => ['cur', 'ppack', 'prev', 'fed', 'mrp', 'rrp', 'netfed', 'frp', 'chg', 'disc'].includes(k);
  // The heading band is as tall as its longest heading, so wrapped headings stay on the navy band (handover review)
  const hh = Math.max(18, ...cols.map(([, l], i) => doc.font('Helvetica-Bold').fontSize(8).heightOfString(l, { width: cw[i] - 6 }) + 10));
  function header() {
    doc.rect(36, y, W, hh).fill(NAVY); let x = 36;
    cols.forEach(([, l], i) => { doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(8).text(l, x + 3, y + 5, { width: cw[i] - 6, align: numeric(cols[i][0]) ? 'right' : 'left' }); x += cw[i]; });
    y += hh;
  }
  header();
  /* D-231 (Tahir, 7 Dec 2026, option 2): on a VAN brand list each nutrient group starts with a thin heading row (Nitrogen, Phosphate, ...);
     a document issued before migration 021 has no groups and prints as it was issued */
  const grp = R.some(r => r._g != null); let lastG; const GH = 15;
  R.forEach((r, ri) => {
    const vals = cols.map(([k]) => k === 'sr' ? String(ri + 1) : String(r[k] == null ? '' : r[k]));
    const h = Math.max(...vals.map((v, i) => doc.font('Helvetica').fontSize(8).heightOfString(v, { width: cw[i] - (cols[i][0] === 'product' && r._fam ? 15 : 6) }))) + 8;
    const head = grp && (ri === 0 || (r._g || '') !== (lastG || '')); lastG = r._g;
    let cont = false; if (y + h + (head ? GH : 0) > doc.page.height - 70) { doc.addPage(); y = 40; header(); cont = grp && !head; } // a heading never sits alone at a page foot
    if (head || cont) { doc.rect(36, y, W, GH).fill('#e3e8f2'); doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(8).text(lib.listGroupLabel(r._g) + (cont ? ' (continued)' : ''), 39, y + 4, { width: W - 6 }); y += GH; } // a group that runs onto a new page repeats its heading
    if (ri % 2) doc.rect(36, y, W, h).fill('#f4f6fa');
    let x = 36; vals.forEach((v, i) => { const sq = cols[i][0] === 'product' && r._fam; if (sq) doc.rect(x + 3, y + 5, 6, 6).fill(r._fam);
      doc.fillColor(INK).font('Helvetica').fontSize(8).text(v, x + (sq ? 12 : 3), y + 4, { width: cw[i] - (sq ? 15 : 6), align: numeric(cols[i][0]) ? 'right' : 'left' }); x += cw[i]; });
    y += h;
  });
  doc.y = y + 10; doc.x = 36;
  // Notes and signature stay together and above the footer rule (page height - 50): move them to a new page if needed
  const keyMap = new Map(); R.forEach(r => { if (r._fam && r._famName) keyMap.set(r._fam, r._famName); });
  const N = notes(aud, data, picked);
  const need = 14 + 12 * Math.ceil(keyMap.size / 5) + N.reduce((h, n) => h + doc.font('Helvetica').fontSize(8).heightOfString('• ' + n, { width: W }), 0) + 80;
  if (doc.y + need > doc.page.height - 60) { doc.addPage(); doc.y = 40; }
  if (cols.some(c => c[0] === 'product') && keyMap.size) { let kx = 36, ky = doc.y; doc.fillColor(MUTED).font('Helvetica').fontSize(7.5); [...keyMap].forEach(([c, nm]) => { const w = doc.widthOfString(nm) + 22; if (kx + w > 36 + W) { kx = 36; ky += 12; } doc.rect(kx, ky + 1.5, 6, 6).fill(c); doc.fillColor(MUTED).text(nm, kx + 10, ky, { lineBreak: false }); kx += w; }); doc.y = ky + 14; doc.x = 36; }
  N.forEach(n => doc.fillColor(MUTED).font('Helvetica').fontSize(8).text('• ' + n, 36, doc.y, { width: W }));
  // 1 signature (Tahir, 22 Oct 2026): a list that leaves VAN is issued by the CFO alone; Tahir's approval stays in C2M's record
  doc.moveDown(2); const sy = doc.y, half = W / 2 - 12;
  doc.moveTo(36 + W - half, sy).lineTo(36 + W, sy).lineWidth(0.8).strokeColor(INK).stroke();
  [[36 + W - half, 'Issued by', ISSUER.name, ISSUER.role]].forEach(([x, l, n, r]) => {
    doc.fillColor(MUTED).font('Helvetica').fontSize(7.5).text(l, x, sy + 5, { width: half }); doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(9.5).text(n, x, sy + 15, { width: half }); doc.fillColor(MUTED).font('Helvetica').fontSize(7.5).text(r, x, sy + 28, { width: half }); });
  doc.y = sy + 40;
  // Footer and page number on every page, drawn inside the page so no blank page is added (handover review)
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i); const bottom = doc.page.margins.bottom; doc.page.margins.bottom = 0;
    const fy = doc.page.height - 50;
    doc.moveTo(36, fy).lineTo(36 + W, fy).lineWidth(1.5).strokeColor('#e5262a').stroke();
    doc.fillColor(MUTED).font('Helvetica').fontSize(7).text(FOOTER, 36, fy + 6, { width: W, align: 'center', lineBreak: true });
    doc.text(`${data.ref ? data.ref + ' · ' : ''}Page ${i - range.start + 1} of ${range.count}`, 36, doc.page.height - 24, { width: W, align: 'right' });
    doc.page.margins.bottom = bottom;
  }
  doc.end();
}

/** Who issues a price list: 1 place for the PDF and the preview on the page (push 7g, finding 1). */
const ISSUER = { name: 'Yawar Hussain', role: 'Chief Financial Officer' };
module.exports = { ISSUER, AUDIENCES, FIELDS, RETIRED, fieldsFor, docFields, rows, title, notes, pdf, FOOTER, BASIS, fmtD, withPack, keepSize };

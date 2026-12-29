/* BUILD 2026-12-29f (D-505, R-105): B2 of the Pending List. Run: node apps/o2s/tests/poprint1229f.test.js */
const vm = require('vm');
const H = require('./harness.js'); const { ok, report, grab, html } = H, eq = (t, a, b) => H.eq(t, JSON.stringify(a), JSON.stringify(b));
const NAME = 'A PO is printed only when the person says so (2026-12-29f)';
if (!/function poPrinted\(/.test(html)) { ok('a PO is marked only on Yes', false); report(NAME); process.exit(1); }
ok('opening the PO marks nothing and saves nothing', !/printedAt|printCount|save\(/.test(grab('printPO')));
ok('the PO passes its number and id to its document', /printDoc\('PO '\+o\.po,inner,false,\{po:o\.po,id:o\.id,who:cnUserKey\(\)\}\)/.test(grab('printPO')));
/* the O2S side */
let saved = 0, sent = 0, drawn = 0, signed = true, money = true;
const c = { decodeToken: t => t === 'old' ? null : {}, _token: 't', _buildStale: false, cnUserKey: () => 'yawar', navigator: { onLine: true }, Date, String, INVOICE_ROLES: ['Finance'], PVX: false, authed: () => signed, mayMoney: () => money, save: () => saved++, saveNow: () => sent++, screenReports: () => drawn++,
  state: { role: 'CFO', screen: 'reports', currentUser: { name: 'Yawar' }, orders: [{ id: 'O1', po: '0138' }] } };
vm.createContext(c); vm.runInContext(grab('poPrinted'), c);
const o = c.state.orders[0];
eq('Yes marks it, saves at once and redraws the list', [c.poPrinted('O1', 'yawar'), o.printedBy, o.printCount, !!o.printedAt, saved, sent, drawn], ['ok', 'Yawar', 1, true, 1, 1, 1]);
c.poPrinted('O1'); eq('a second print counts 2', o.printCount, 2);
const no = () => { const n = saved; return [c.poPrinted('O1', 'yawar'), saved - n]; };
signed = false; eq('nobody signed in: nothing', no(), ['signin', 0]); signed = true;
c._token = ''; eq('no sign-in kept: nothing', no(), ['signin', 0]); c._token = 'old'; eq('the sign-in ran out unnoticed: not claimed', no(), ['signin', 0]); c._token = 't';
c.cnUserKey = () => 'other'; eq('someone else signed in since: nothing', no(), ['signin', 0]); c.cnUserKey = () => 'yawar';
c._buildStale = true; eq('an old O2S tab cannot save: not claimed', no(), ['old', 0]); c._buildStale = false;
money = false; eq('a role without money: nothing', no(), ['no', 0]); money = true;
c.state.role = 'Finance'; eq('the invoicing role: nothing', no(), ['no', 0]); c.state.role = 'CFO';
c.PVX = true; eq('a preview: nothing', no(), ['preview', 0]); c.PVX = false;
eq('a PO that is gone: nothing', [c.poPrinted('O9', 'yawar'), saved], ['no', 2]);
/* the document side: the bar and its question, run as the page would run it */
const d = {}; vm.createContext(d); d._pe = s => String(s).replace(/</g, '&lt;'); d.location = { origin: '', pathname: '/o2s' };
vm.runInContext(grab('_docAskJs'), d);
const els = {}; ['vanAsk', 'vanAskT', 'vanNo', 'vanYes'].forEach(i => els[i] = { className: '', textContent: i === 'vanAskT' ? 'Did PO 0138 print?' : '', style: {} });
let marked = [], answer = 'ok';
const w = { document: { getElementById: i => els[i] }, window: { opener: { poPrinted: id => { marked.push(id); return answer; } } }, String };
vm.createContext(w); vm.runInContext(d._docAskJs({ po: '0138', id: "O'1</script>" }), w);
w.vanAsked(); eq('after Print the question shows', els.vanAsk.className, 'on');
w.vanAns(false); eq('No marks nothing and shuts the question', [marked.length, els.vanAsk.className], [0, '']);
w.vanAsked(); w.vanAns(true); eq('Yes marks that PO and says so', [marked, els.vanAskT.textContent, els.vanYes.style.display], [["O'1</script>"], 'Marked as printed.', 'none']);
els.vanAskT.textContent = 'x'; w.vanAsked(); eq('Print again asks again, with both buttons', [els.vanAskT.textContent !== 'x', els.vanYes.style.display], [true, '']);
answer = 'old'; w.vanAns(true); ok('an old tab: it says to reload', /Reload O2S/.test(els.vanAskT.textContent));
w.window.opener = null; w.vanAns(true); ok('O2S closed: not marked, and it says so', /Not marked/.test(els.vanAskT.textContent));
ok('the id cannot end the script early', !/<\/script>/.test(d._docAskJs({ id: '</script>' })));
const bar = grab('_docBarHtml');
ok('only a document that asks gets the question; the others keep the plain Print button', /ask\?';vanAsked\(\)':''/.test(bar) && /ask\?_docAskJs\(ask\):''/.test(bar));
ok('the question never prints', /@media print\{#vanDocBar\{display:none!important\}\}/.test(bar));
ok('the Guide says it', /Opening a PO does not mark it/.test(html));
process.exitCode = report(NAME) ? 1 : 0;

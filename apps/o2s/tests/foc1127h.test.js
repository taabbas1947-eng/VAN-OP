/* BUILD 2026-11-27h. FOC samples: commercial or lab grade (D-388).
   Tahir ruled on 27 Nov 2026 (design page "O2S FOC samples: commercial and lab grade"): every sample has a type;
   commercial keeps its path; lab grade is asked in grams or ml, granted by the Plant Manager (Today card + alert,
   his tap closes it), sent and closed by the QCM (batch, quantity, date, how, who; no DC, gate pass or stock),
   then only the 30-day feedback job. Run: node foc1127h.test.js */
const H = require('./harness.js'); const vm = require('vm'); const { ok, eq, report, grab, html } = H;
const FN = ['smpOwnBrands', 'smpFor', 'smpStatusTxt', 'smpLabUnit', 'smpLineTxt', 'smpQtyTxt', 'smpLabMayGrant', 'smpLabMaySend', 'smpLabSend', 'smpList', 'smpById', 'smpKg', 'smpNextNo', 'smpStamp', 'smpMine', 'smpOwner', 'smpSince', 'smpFeedbackDue', 'smpLog', 'smpUnit', 'smpProducts', 'smpPeople', 'smpJobs', 'smpSubmit', 'smpDecide', 'smpFeedback', 'smpCancel', 'smpSentDate', 'smpMayView'];
let TODAY = '2026-11-27';
function mk(role, user) {
  const b = { console, toasts: [], state: { role, currentUser: { name: user, username: user }, samples: [], actionLog: [], batches: [],
      masters: { products: [{ brand: 'Max Potash', base: 'MP', pack: 25, packs: [25], form: 'Powder', active: true }, { brand: 'Cal-Mag V', pack: 1, packs: [1], form: 'Liquid', active: true }] } },
    usersList: [{ username: 'irfan', name: 'Muhammad Irfan', role: 'KAM' }],
    fmt: n => String(n), evToday: () => TODAY, calDays: (a, c) => Math.round((new Date(c) - new Date(a)) / 864e5), fyKey: () => '2026-27',
    _uid: p => p + Math.random().toString(36).slice(2, 8), save() {}, render() {}, closeModal() {}, logAction() {},
    toast(m) { b.toasts.push(m); }, denyRight: c => 'no ' + c, confirm: () => true };
  b.may = c => ({ 'sample.request': ['KAM', 'Finance', 'Finance Desk Officer', 'CFO', 'COO'], 'sample.approve': ['COO'] }[c] || []).indexOf(b.state.role) > -1;
  b._uRole = () => ({ by: b.state.currentUser.name, user: b.state.currentUser.username, role: b.state.role });
  vm.createContext(b);
  vm.runInContext("var SMP_STATUS={requested:'Waiting on the COO',granted:'Lab grade: granted, QCM to send',sent:'Lab grade: sent by the QCM'}; var SMP_LAB_HOW=['Courier','By hand']; var SMP_FEEDBACK_DAYS=30; var smpForm=null, smpAct=null;\n" + FN.map(grab).join('\n'), b);
  return b;
}
const b = mk('KAM', 'irfan'); const S = b.state;
const as = (role, user) => { S.role = role; S.currentUser = { name: user, username: user }; };
const form = k => "smpForm={kind:'" + k + "',client:'SYNGENTA',purpose:'Product trial',why:'lab check before the trial',lines:[{brand:'Max Potash',qty:'250'},{brand:'Cal-Mag V',qty:'100'}],neededBy:'2026-12-05',how:'Courier'}";
const jobs = () => JSON.stringify(b.smpJobs().map(j => [j.role, j.label]));

/* asking */
vm.runInContext(form('').replace("kind:''", "kind:''"), b); b.smpSubmit();
eq('no type picked: refused', b.toasts.pop(), 'Pick the sample type: commercial or lab grade'); eq('...nothing saved', S.samples.length, 0);
vm.runInContext(form('lab').replace("qty:'250'", "qty:''"), b); b.smpSubmit();
eq('lab grade with no quantity: refused', b.toasts.pop(), 'Set the quantity in grams or ml on every product');
vm.runInContext(form('lab'), b); b.smpSubmit();
const x = S.samples[0];
ok('lab grade saved, waiting for a grant', x && x.lab === true && x.status === 'requested');
eq('powder in grams, liquid in ml', JSON.stringify(x.lines.map(L => [L.qty, L.unit, L.kg])), '[[250,"g",0.25],[100,"ml",0.1]]');
eq('the asker is told it went to the Plant Manager', b.toasts.pop(), 'Sent to the Plant Manager to grant — SMP-0001');
eq('the status reads for the Plant Manager', b.smpStatusTxt(x), 'Lab grade: waiting on the Plant Manager');
eq('the job is the Plant Manager\'s grant, not the COO\'s approval', jobs(), '[["Plant Manager","Grant lab sample"]]');
ok('the job names grams and ml', /250 g \+ 100 ml/.test(b.smpJobs()[0].what));

/* grant */
const act = (o) => { b.__a = Object.assign({ id: x.id, note: '', lots: x.lines.map(() => ({ batch: '', qty: '' })), labHow: '', carrier: '', tracking: '', date: TODAY }, o || {}); vm.runInContext('smpAct=this.__a', b); };
as('KAM', 'irfan'); act(); b.smpDecide(true); eq('a KAM cannot grant', b.toasts.pop(), 'The Plant Manager grants a lab grade sample'); eq('...still waiting', x.status, 'requested');
as('QCM', 'qcm'); act(); b.smpDecide(true); eq('the QCM cannot grant', b.toasts.pop(), 'The Plant Manager grants a lab grade sample');
as('Plant Manager', 'fahim'); act(); b.smpDecide(false); eq('refusing needs a reason', b.toasts.pop(), 'Say why it is not approved');
act(); b.smpDecide(true);
ok('the Plant Manager grants it', x.status === 'granted' && x.approval.yes && x.approval.by === 'fahim');
ok('...the history says granted by the Plant Manager', /Granted by the Plant Manager/.test(x.history[x.history.length - 1].what));
eq('his card is gone; the QCM has the send job', jobs(), '[["QCM","Send lab sample"]]');

/* send and close */
as('Warehouse', 'shoaib'); act(); b.smpLabSend(); eq('the warehouse cannot send it', b.toasts.pop(), 'The QCM sends a lab grade sample');
as('QCM', 'qcm');
act(); b.smpLabSend(); eq('the batch is required', b.toasts.pop(), 'Type the batch of Max Potash');
act({ lots: [{ batch: 'MP-11', qty: '250' }, { batch: 'CM-1', qty: '' }] }); b.smpLabSend(); eq('the quantity sent is required', b.toasts.pop(), 'Type how much of Cal-Mag V you sent (ml)');
act({ lots: [{ batch: 'MP-11', qty: '250' }, { batch: 'CM-1', qty: '100' }] }); b.smpLabSend(); eq('how it went is required', b.toasts.pop(), 'Pick how it went');
act({ lots: [{ batch: 'MP-11', qty: '250' }, { batch: 'CM-1', qty: '100' }], labHow: 'By hand' }); b.smpLabSend(); eq('who carried it is required', b.toasts.pop(), 'Type who it was handed to');
act({ lots: [{ batch: 'MP-11', qty: '250' }, { batch: 'CM-1', qty: '100' }], labHow: 'Courier', carrier: 'TCS', date: '2026-11-28' }); b.smpLabSend(); eq('no future date', b.toasts.pop(), 'The date cannot be in the future');
act({ lots: [{ batch: 'MP-11', qty: '250' }, { batch: 'CM-1', qty: '100' }], labHow: 'Courier', carrier: 'TCS', tracking: 'T1' }); b.smpLabSend();
ok('the QCM records it and the job closes', x.status === 'sent' && x.labSend.how === 'Courier' && x.labSend.carrier === 'TCS' && x.labSend.lines.length === 2 && x.labSend.by === 'qcm');
ok('no DC, gate pass, issue, QA check or release on a lab grade sample', !x.dispatch && !x.issue && !x.qa && !x.release);
eq('nothing waits now: no "did it arrive" job', jobs(), '[]');
eq('the sent date is the QCM\'s date', b.smpSentDate(x), '2026-11-27');

/* feedback after 30 days */
TODAY = '2026-12-26'; eq('29 days: no feedback job yet', jobs(), '[]');
TODAY = '2026-12-27'; eq('30 days: the asker gets the feedback job', jobs(), '[["KAM","Sample feedback"]]');
as('KAM', 'irfan'); act({ result: 'Positive, no order yet' }); b.smpFeedback();
eq('feedback saved on a lab grade sample; nothing waits', jobs(), '[]');

/* refused path and cancel */
TODAY = '2026-11-27';
vm.runInContext(form('lab'), b); b.smpSubmit(); const y = S.samples[0];
as('Plant Manager', 'fahim'); b.__a = { id: y.id, note: 'not needed now', lots: [] }; vm.runInContext('smpAct=this.__a', b); b.smpDecide(false);
eq('refused: the asker reads why', JSON.stringify(b.smpJobs().filter(j => j.smp === y).map(j => [j.role, j.label])), '[["KAM","Sample not approved"]]');
as('KAM', 'irfan'); vm.runInContext(form('lab'), b); b.smpSubmit(); const z = S.samples[0];
as('COO', 'tahir'); b.__a = { id: z.id, note: '', lots: [] }; vm.runInContext('smpAct=this.__a', b); b.smpDecide(true);
eq('the COO can grant too (cover)', z.status, 'granted');
as('KAM', 'irfan'); b.__a = { id: z.id }; vm.runInContext('smpAct=this.__a', b); b.smpCancel(); eq('a granted lab sample can still be cancelled by the asker', z.status, 'cancelled');

/* commercial path unchanged */
vm.runInContext(form('comm').replace(/qty:'(\d+)'/g, "pack:'25',packs:'1'"), b); b.smpSubmit(); const c = S.samples[0];
ok('commercial: no lab mark, waits on the COO', !c.lab && c.status === 'requested' && JSON.stringify(b.smpJobs().filter(j => j.smp === c).map(j => j.label)) === '["Approve sample"]');

/* review fixes, 29 Nov 2026 */
{ const d = mk('AQCM', 'asif'); d.labCovers = r => r === 'QCM'; vm.runInContext('labCovers=this.labCovers', d); ok('the AQCM covering the QCM on leave may send', d.smpLabMaySend()); d.labCovers = () => false; vm.runInContext('labCovers=this.labCovers', d); ok('...and not when not covering', !d.smpLabMaySend()); }
ok('the status filter says Waiting for a grant', /k==='requested'\?'Waiting for a grant \(COO or Plant Manager\)'/.test(html));
/* rights, maps, alerts */
as('QCM', 'qcm'); ok('the QCM may open a sample', b.smpMayView());
ok('Today titles', /'Grant lab sample':\{title:'Lab grade sample to grant'/.test(html) && /'Send lab sample': \{title:'Lab grade sample to send'/.test(html));
ok('the sign-off lists carry the 2 jobs', /'QCM':\['Approve','Send lab sample','Bad bags in a lot'\]/.test(html) && /'Approve close short','Grant lab sample'[,\]]/.test(html));
ok('both jobs count as FOC samples, never Production', /Grant lab sample\|Send lab sample\)\$\/\.test\(lb\|\|''\)\) return 'FOC samples'/.test(html));
const NR = require('../notify-routes.js');
eq('alert: Grant lab sample to the Plant Manager', JSON.stringify(NR.JOB_ROLES['Grant lab sample']), '["Plant Manager"]');
eq('alert: Send lab sample to the QCM', JSON.stringify(NR.JOB_ROLES['Send lab sample']), '["QCM"]');

/* Guide, build, docs */
ok('rule R-005 explains the lab grade path', /<b>A lab grade sample<\/b> \(grams or ml\) takes a short path/.test(html) && /The COO grants every commercial sample/.test(html));
ok('My job tells the Plant Manager, the QCM and the KAM', /var _lab27h=\{'Plant Manager':/.test(grab('guideMyJob')));
ok('BUILD_ID 2026-11-27h or later', /var BUILD_ID='(?:2026-(11-(27[h-z]|2[89][a-z]|30[a-z])|12-\d\d[a-z])|20(?:2[7-9]|[3-9]\d)-\d\d-\d\d[a-z])';/.test(html));
ok('changelog has 2026-11-27h', /ver:'2026-11-27h'/.test(html));
ok('system documentation carries D-388', /"id":"D-388"/.test(html));
report('foc1127h');

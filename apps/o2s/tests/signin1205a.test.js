/* BUILD 2026-12-05a (D-399). Passwords and signing in (Tahir's platform rulings, 5 Dec 2026).
   1. Change my password states and checks the platform's password rule: 8 or more characters, at least 2 of
      letters, numbers, special characters. The server is the judge; O2S shows its sentence.
   2. When the platform stops a login for a reason it names (a new password is due, or the company email is not
      confirmed), O2S shows the server's sentence on its sign-in page with the way to the VAN Systems front page,
      and leaves the sign-in kept in the browser for the front page. Any other refusal signs out as before.
   3. The 2 people addresses on the server ask the rule and mark the login as set by an administrator.
   Run: node signin1205a.test.js */
const vm = require('vm');
const fs = require('fs');
const path = require('path');
const H = require('./harness.js');
let pass = 0, fail = 0; const fails = [];
const ok = (n, c, x) => c ? pass++ : (fail++, fails.push(n + (x ? '  [' + x + ']' : '')));
const eq = (n, g, w) => ok(n, g === w, 'got ' + JSON.stringify(g) + ' want ' + JSON.stringify(w));
const html = H.html;
const grab = name => { try { return H.grab(name); } catch (e) { return ''; } };
const ROOT = path.join(__dirname, '..', '..', '..');
const read = f => { try { return fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch (e) { return ''; } };
const server = read('server.js');
const count = (hay, needle) => hay.split(needle).length - 1;

(async () => {
  /* ---- 1. the password rule on Change my password ---- */
  const ruleSrc = grab('pwRuleLocal');
  ok('the rule check is in o2s.html', !!ruleSrc);
  if (ruleSrc) {
    const b = { Array, String, RegExp }; vm.createContext(b); vm.runInContext(ruleSrc, b); const w = b.pwRuleLocal;
    ['', 'a1', 'abc12', 'ab-12cd'].forEach(p => ok('fewer than 8 characters is refused: "' + p + '"', /8 or more characters/.test(w(p) || '')));
    ok('nothing typed is refused, not a crash', /8 or more characters/.test(w(null) || '') && /8 or more characters/.test(w(undefined) || ''));
    eq('8 characters of 2 kinds pass', w('ab-12cdx'), null);
    ['abcdefgh', 'ABCDefgh', '12345678', '!!!!????'].forEach(p => ok('1 kind only is refused: "' + p + '"', /at least 2 of these 3/.test(w(p) || '')));
    ['mango-tree-river', 'mangotree52', '5281-6630-91', 'green tea at 4', 'correct horse battery'].forEach(p => eq('2 kinds pass, a space counts: "' + p + '"', w(p), null));
    eq('Urdu letters count as letters', w('پاس ورڈ 2026 ٹیسٹ'), null);
    ok('characters are counted as the server counts them (a picture sign is 1 character)', /8 or more characters/.test(w('😀😀😀😀a1') || ''));
    let P = null; try { P = require(path.join(ROOT, 'platform-password.js')); } catch (e) {}
    ok('the platform rule file is readable', !!P);
    if (P) {
      eq('O2S and the server say the same sentence for a short password', w('a1'), P.MSG.short);
      eq('O2S and the server say the same sentence for 1 kind', w('abcdefgh'), P.MSG.kinds);
      eq('O2S and the server agree on the least length', P.MIN, 8);
      ok('O2S states the rule in the server\'s words', html.includes("var PW_RULE_TEXT='" + P.RULE_TEXT + "';"));
      ['ab-12cdx', 'abcdefgh', 'mango-tree-river', '12345678', 'ab1', 'green tea at 4'].forEach(p => eq('same verdict as the server on length and kinds: "' + p + '"', w(p), P.local(p, {})));
    }
  }
  const om = grab('openMyPassword'), sm = grab('saveMyPassword');
  ok('the sheet states the rule before the person types', /'\+PW_RULE_TEXT\+'/.test(om) && /8 or more characters/.test(om) && !/at least 6 characters/.test(om));
  ok('the sheet says where a forgotten password is set again, not the COO', /Forgot password\?/.test(om) && /System Administrator/.test(om) && !/the COO resets it/.test(om));
  ok('saving asks the rule first and the 6-character check is gone', /var weak=pwRuleLocal\(nw\); if\(weak\)\{ toast\(weak\); return; \}/.test(sm) && !/nw\.length<6/.test(sm) && !/at least 6 characters/.test(sm));
  ok('the server\'s own sentence is still shown', sm.includes("toast((j&&j.error)||'Could not change the password.')"));

  /* ---- 2. the stop note ---- */
  const top = (html.match(/\nvar _stopNote=null;/) || [''])[0] + (html.match(/\nvar STOP_CODES=\{[^}]*\};/) || [''])[0];
  const parts = ['authStopFrom', 'stopSession', 'stopNoteHTML', 'poPricesClear', 'entryUserSeen', 'setSession', 'qsEsc'].map(grab);
  const SRC = top && parts.every(Boolean) ? top + '\nfunction rmForget(){}\n' + parts.join('\n') : '';
  ok('the stop note code is in o2s.html', !!SRC);
  const box = () => {
    const store = { van_token: 'tok' };
    const sheet = { innerHTML: '<input value="typed">' };
    const full = { innerHTML: '<div>a lab report</div>', open: true, classList: { remove: () => { full.open = false; } } };
    const s = { console, String, JSON, Object, Promise, store, sheet, full, closed: 0, closeModal: () => { s.closed++; }, $: id => (id === 'modal' ? sheet : id === 'coaFS' ? full : null), localStorage: { setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; }, getItem: k => (k in store ? store[k] : null) } };
    s.state = { currentUser: { name: 'A', username: 'a', role: 'KAM' }, role: 'KAM' };
    vm.createContext(s);
    vm.runInContext("var _token='tok', smpForm={half:1};\n" + SRC + "\nfunction peek(){ return { note:_stopNote, token:_token, smp:smpForm }; }\nfunction setNote(n){ _stopNote=n; }", s);
    return s;
  };
  const resp = (status, body) => ({ status, ok: status < 400, clone() { return { json: async () => { if (body === undefined) throw new Error('not JSON'); return body; } }; } });
  if (SRC) {
    { const s = box(); const r = await s.authStopFrom(resp(401, { error: 'Choose a new password first: open the VAN Systems front page and sign in there.', code: 'PASSWORD_CHANGE_NEEDED' }));
      eq('a new password is due: the call is a stop', r, true);
      eq('the note carries the server\'s sentence', s.peek().note && s.peek().note.text, 'Choose a new password first: open the VAN Systems front page and sign in there.');
      eq('and its code', s.peek().note && s.peek().note.code, 'PASSWORD_CHANGE_NEEDED');
      s.stopSession();
      eq('this page\'s session ends', s.peek().token, '');
      eq('the person is signed out of this page', s.state.currentUser, null);
      eq('the sign-in kept in the browser is left for the front page', s.store.van_token, 'tok');
      eq('a half-typed free-sample form does not pass to the next person', s.peek().smp, null);
      ok('the note is still there for the sign-in page', !!s.peek().note);
      eq('a sheet left open is put away', s.closed, 1);
      eq('and what was typed in it is gone', s.sheet.innerHTML, '');
      eq('a full-screen document is put away too', s.full.innerHTML + '|' + s.full.open, '|false');
      const h = s.stopNoteHTML();
      ok('the sign-in page shows the sentence', h.includes('Choose a new password first: open the VAN Systems front page and sign in there.'));
      ok('with the way to the front page', /<a href="\/"[^>]*>Open the VAN Systems front page/.test(h));
    }
    { const s = box(); eq('company email not confirmed: the call is a stop', await s.authStopFrom(resp(401, { error: 'Confirm your company email first.', code: 'EMAIL_NOT_CONFIRMED' })), true); eq('its code', s.peek().note.code, 'EMAIL_NOT_CONFIRMED'); }
    { const s = box(); eq('a refusal with no code is not a stop', await s.authStopFrom(resp(401, { error: 'not signed in' })), false); eq('and leaves no note', s.peek().note, null); }
    { const s = box(); eq('a code O2S does not know is not a stop', await s.authStopFrom(resp(401, { error: 'x', code: 'SOMETHING_ELSE' })), false); eq('no note', s.peek().note, null); }
    { const s = box(); eq('a built-in name is not a code', await s.authStopFrom(resp(401, { error: 'x', code: 'constructor' })), false); eq('toString is not a code either', await s.authStopFrom(resp(401, { error: 'x', code: 'toString' })), false); }
    { const s = box(); eq('an answer that is not JSON is not a stop', await s.authStopFrom(resp(401, undefined)), false); eq('an empty answer is not a stop', await s.authStopFrom(resp(401, null)), false); }
    { const s = box(); s.setNote({ code: 'PASSWORD_CHANGE_NEEDED', text: '<img src=x onerror=alert(1)> & "more"' }); const h = s.stopNoteHTML();
      ok('the sentence is shown as text, never as page code', h.includes('&lt;img src=x onerror=alert(1)&gt; &amp; &quot;more&quot;') && !h.includes('<img')); }
    { const s = box(); s.setNote({ code: 'EMAIL_NOT_CONFIRMED', text: '' }); ok('an empty sentence still says something', /This login cannot open O2S yet\./.test(s.stopNoteHTML())); }
    { const s = box(); eq('no note, nothing shown', s.stopNoteHTML(), ''); }
    { const s = box(); s.setNote({ code: 'PASSWORD_CHANGE_NEEDED', text: 'x' }); s.setSession('', null); eq('a sign-out clears the note', s.peek().note, null); eq('and the kept sign-in, as before', s.store.van_token, undefined); }
    { const s = box(); s.setNote({ code: 'PASSWORD_CHANGE_NEEDED', text: 'x' }); s.setSession('newtok', { name: 'B', username: 'b', role: 'COO' }); eq('a real sign-in clears the note', s.peek().note, null); eq('and keeps the new sign-in', s.store.van_token, 'newtok'); eq('with its role', s.state.role, 'COO'); }
  }

  /* ---- sign-in, run for real against a stand-in server ---- */
  const dlSrc = grab('doLogin');
  ok('sign-in can be run', !!SRC && !!dlSrc);
  if (SRC && dlSrc) {
    const run = async (answers) => {
      const store = {}; const shown = []; const asked = [];
      const s = { console, String, JSON, Object, Promise, store, shown, asked, closeModal: () => {}, saveStateReset: () => {}, authHdr: () => ({}),
        ensureState: x => x, buildFromSeed: () => ({}), saveNow: async () => {}, renderLogin: m => { shown.push(m === undefined ? '(the stop note)' : m); },
        $: id => (id === 'lg_user' ? { value: 'Some.One ' } : id === 'lg_pass' ? { value: 'x' } : null),
        localStorage: { setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; }, getItem: k => (k in store ? store[k] : null) },
        fetch: async (url) => { asked.push(url); const a = answers[url]; if (!a) throw new Error('no network'); return { status: a.status, ok: a.status < 400, json: async () => a.body, clone() { return { json: async () => a.body }; } }; } };
      vm.createContext(s);
      vm.runInContext("var _token='', smpForm=null, _rev=0, _rsSeed=true, state={currentUser:null};\n" + SRC + "\n" + dlSrc + "\nfunction peek(){ return { note:_stopNote, token:_token, user:state&&state.currentUser }; }", s);
      await s.doLogin(); return s;
    };
    const okLogin = { status: 200, body: { token: 'T1', user: { name: 'Some One', username: 'some.one', role: 'KAM' } } };
    { const s = await run({ '/api/login': { status: 403, body: { error: 'You must choose a new password before you can sign in.', code: 'PASSWORD_CHANGE_NEEDED' } } });
      eq('new password due at sign-in: the sign-in page shows the stop note', s.shown.join('|'), '(the stop note)'); eq('with the server\'s sentence', s.peek().note && s.peek().note.text, 'You must choose a new password before you can sign in.'); eq('no data is asked for', s.asked.join(','), '/api/login'); }
    { const s = await run({ '/api/login': { status: 401, body: { error: 'Incorrect username or password' } } });
      eq('a wrong password: the server\'s sentence, no stop note', s.shown.join('|'), 'Incorrect username or password'); eq('no note', s.peek().note, null); }
    { const s = await run({ '/api/login': { status: 403, body: { error: 'This account has been switched off. <b>Ask</b> your System Administrator.' } } });
      eq('a refusal with no code is shown as text', s.shown.join('|'), 'This account has been switched off. &lt;b&gt;Ask&lt;/b&gt; your System Administrator.'); }
    { const s = await run({ '/api/login': okLogin, '/api/state': { status: 401, body: { error: 'Confirm your company email first.', code: 'EMAIL_NOT_CONFIRMED' } } });
      eq('sign-in accepted, the first read stopped: the stop note, not "the data did not load"', s.shown.join('|'), '(the stop note)');
      eq('the reason is the server\'s', s.peek().note && s.peek().note.code, 'EMAIL_NOT_CONFIRMED');
      eq('the new sign-in is kept in the browser for the front page', s.store.van_token, 'T1');
      eq('this page is not signed in', s.peek().token + '|' + s.peek().user, '|null'); }
    { const s = await run({ '/api/login': okLogin, '/api/state': { status: 401, body: { error: 'not signed in' } } });
      ok('sign-in accepted, the first read refused for no named reason: signed out as before', /the data did not load/.test(s.shown.join('|')) && s.store.van_token === undefined && s.peek().note === null); }
    { const s = await run({ '/api/login': okLogin });
      ok('sign-in accepted, no network for the data: signed out as before', /the data did not load/.test(s.shown.join('|')) && s.store.van_token === undefined); }
    { const s = await run({});
      ok('no network at all: says so', /Cannot reach the server/.test(s.shown.join('|'))); }
  }

  /* ---- the places that ask ---- */
  const boot = grab('bootState');
  ok('opening O2S: a refused first read asks why', boot.includes('else if(r.status===401){ stopped=await authStopFrom(r); }') && boot.includes("if(status===401){ if(stopped){ stopSession(); } else { _token=''; try{localStorage.removeItem('van_token');}catch(e){} } renderApp(); startSync(); return; }"));
  eq('a refused fresh read and a refused people list and Reload ask why (3 places)', count(html, "if(await authStopFrom(r)) stopSession(); else setSession('',null); renderApp(); return; }"), 3);
  eq('a refused save asks why', count(html, "var _stp=await authStopFrom(r); saveStateShow('bad',_stp?"), 1);
  eq('the 5-second check asks why', count(html, "if(rr.status===401){ if(await authStopFrom(rr)) stopSession(); else setSession('',null); renderApp(); return; }"), 1);
  eq('no place signs out on a refusal without asking why', count(html, "status===401){ setSession('',null); renderApp(); return; }"), 0);
  ok('a refused save still says it was not saved, and on a stop points to the sign-in page', html.includes("saveStateShow('bad',_stp?'<b>Not saved.</b> You were signed out. Do what the sign-in page says, then do this step again.':'<b>Not saved.</b> You were signed out. Sign in again, then do this step again.'); if(_stp) stopSession(); else setSession('',null); renderApp(); return; }"));
  const rl = grab('renderLogin'), dl = grab('doLogin');
  ok('the sign-in page shows its own message first, else the stop note', rl.includes(':stopNoteHTML()}'));
  ok('the sign-in page says where a forgotten password is set again', /Forgot your password\? Open the <a href="\/"[^>]*>VAN Systems front page<\/a>/.test(rl) && /System Administrator/.test(rl) && !/The COO adds accounts and resets passwords/.test(html));
  ok('sign-in refused because a new password is due: the sentence and the way to the front page', dl.includes("if(ej&&STOP_CODES[ej.code]===1){ _stopNote={code:ej.code,text:String(ej.error||'')}; renderLogin(); return; }"));
  ok('any other sign-in refusal shows the server\'s sentence as text, with no old note', dl.includes("_stopNote=null; renderLogin(qsEsc(ej.error || 'Incorrect username or password.')); return; }"));
  ok('sign-in accepted, then the first read is stopped: the reason, not "the data did not load"', dl.includes("else if(sr.status===401 && await authStopFrom(sr)){ stopSession(); renderLogin(); return; }"));
  ok('O2S never chooses the new password itself', !/\/api\/password\/renew/.test(html.slice(0, html.indexOf('/*SYSDOC_DATA_START*/'))));

  /* ---- 3. the server ---- */
  const route = head => { const i = server.indexOf(head); if (i < 0) return ''; const j = server.indexOf('\n});', i); return server.slice(i, j < 0 ? i + 2500 : j); };
  const post = route("app.post('/api/users'"), put = route("app.put('/api/users/:username'");
  ok('the server names its 2 reasons by code', server.includes("code: 'PASSWORD_CHANGE_NEEDED'") && server.includes("code: 'EMAIL_NOT_CONFIRMED'"));
  ok('adding a person: the password meets the rule before the login is written', post.includes('const weak = await pwRule.check(String(b.password), { username, name: b.name });') && post.indexOf('pwRule.check(') < post.indexOf('store.putUser(') && post.indexOf('pwRule.check(') > 0);
  ok('adding a person: the rule\'s sentence goes back with 400', post.includes('if (weak) return res.status(400).json({ error: weak });'));
  ok('adding a person: the login is marked as set by an administrator', post.includes('if (pwState) await pwState.setByAdmin(username);'));
  /* 21 Dec 2026: PLATFORM refuses a rename (Tahir, audit of 17 Dec #6), so PUT writes with store.putUser, not store.renameUser */
  ok('changing a person: a password sent meets the rule before anything is written', put.includes('if (b.password) { const weak = await pwRule.check(String(b.password), { username: newU, name: b.name || ex.name }); if (weak) return res.status(400).json({ error: weak }); }') && put.indexOf('pwRule.check(') < put.indexOf('store.putUser(') && put.indexOf('pwRule.check(') > 0);
  ok('changing a person: a password sent marks the login, a change without one does not', put.includes('if (b.password && pwState) await pwState.setByAdmin(newU);'));

  /* ---- Guide, rules, change log, build ---- */
  const gm = grab('guideMyJob'), gr = grab('guideRules');
  ok('My job: the password note says the rule and where a forgotten one is set again', /It needs 8 or more characters, with at least 2 of letters, numbers and special characters/.test(gm) && /choose <b>Forgot password\?<\/b>, or ask your System Administrator/.test(gm) && !/the COO resets it from People/.test(gm));
  ok('My job: a New on 5 Dec (12-05a) note for every role', /<b>New on 5 Dec \(2026-12-05a\)\.<\/b> From <b>10 Dec 2026<\/b> every login chooses a <b>new password<\/b> once/.test(gm));
  ok('The Rules: Your password and signing in', /<h3>Your password and signing in<\/h3>/.test(gr) && /Everyone chooses a new one once\./.test(gr) && /If O2S will not let you in\./.test(gr) && /If you forget it\./.test(gr));
  ok('the rule has its number, R-061', html.includes("'Your password and signing in':'R-061'") && /(^|\n)R-061\tYour password and signing in(\n|$)/.test(read('apps/o2s/docs/System Documentation/RULES.txt')));
  ok('changelog and build', /ver:'2026-12-05a'/.test(html) && ((/var BUILD_ID='([^']+)'/.exec(html) || [])[1] || '') >= '2026-12-05a');
  ok('the documentation carries D-399', /"id":"D-399"/.test(html.slice(html.indexOf('/*SYSDOC_DATA_START*/'))));

  console.log('\nPasswords and signing in (2026-12-05a, D-399): ' + pass + ' passed, ' + fail + ' failed'); fails.forEach(f => console.log('  FAIL  ' + f));
  process.exitCode = fail ? 1 : 0;
})();

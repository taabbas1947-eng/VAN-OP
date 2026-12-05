/* ============================================================================
   PLATFORM: the one password rule (Tahir, 5 Dec 2026)
   ----------------------------------------------------------------------------
   Tahir's ruling: "Password length first: require at least 8 to 15+ characters
   (or a multi-word passphrase). Block commonly guessed passwords and credentials
   known from data breaches. Should be a combination of words or digits or
   special number, any 2 of them."

   The rule, as built (docs/ACCESS-MODEL.md, rule E7):
     1. 8 or more characters. Longer is better: a phrase of several words is the
        best password, and the spaces in it count as special characters.
     2. At least 2 of these 3 kinds: letters, numbers, special characters.
     3. Not a commonly guessed password: the well-known ones, keyboard and
        number runs, VAN's own words, and the person's own name or username.
     4. Not a password known from a data breach. The server asks the public
        "Pwned Passwords" list. It sends only the first 5 characters of a
        scrambled form (SHA-1) of the password, never the password, never who
        is asking. If that list cannot be reached in 3 seconds the check is
        skipped, so setting a password never depends on an outside service.
        Switch: PW_BREACH_CHECK=off.

   Used wherever the platform sets a password: a person's own change, the reset
   by emailed link, a new login, and a System Administrator setting one.
   It judges NEW passwords only. A password already in use is not known to the
   server (only its hash is), so it is not judged until it is next changed.
   Nothing here logs or stores a password.
   ============================================================================ */
const crypto = require('crypto');

const MIN = 8;
const RULE_TEXT = '8 or more characters, with at least 2 of these 3: letters, numbers, special characters. A phrase of several words is best. Commonly guessed and leaked passwords are refused.';

const MSG = {
  short: 'The password needs 8 or more characters. A phrase of several words is best.',
  kinds: 'The password needs at least 2 of these 3: letters, numbers, special characters (a space counts).',
  common: 'That password is one of the commonly guessed ones. Choose another: a phrase of several words is best.',
  own: 'A password built from your own name, username or the company name is easy to guess. Choose another.',
  breach: 'That password is in a list of passwords leaked in data breaches, so it is one of the first to be tried. Choose another.',
};

/* Words that are a commonly guessed password on their own or with numbers and signs around them
   ("Welcome@123", "pakistan786", "P@ssw0rd!"). Lower case. */
const WORDS = new Set((
  'password passwort passwd pass pwd admin administrator root user username guest login logon signin welcome ' +
  'iloveyou loveyou love lovely letmein monkey dragon master sunshine princess football cricket baseball hockey soccer ' +
  'superman batman spiderman michael jordan jennifer jessica ashley daniel charlie thomas robert andrew george ' +
  'trustno changeme change default test tester testing temp temporary demo sample example hello hi secret secure ' +
  'summer winter spring autumn monday tuesday wednesday thursday friday saturday sunday ' +
  'january february march april may june july august september october november december ' +
  'pakistan pakistani lahore karachi islamabad multan faisalabad peshawar quetta rawalpindi sialkot gujranwala hyderabad ' +
  'allah bismillah mashallah inshallah muhammad mohammad mohammed ahmed ahmad ali khan hussain hassan fatima ayesha ' +
  'computer internet samsung google facebook whatsapp android iphone apple microsoft windows office laptop mobile ' +
  'freedom shadow killer hunter ranger soldier starwars pokemon liverpool chelsea arsenal barcelona madrid ' +
  'money dollar rupee rupees business company office manager boss sales factory plant ' +
  'flower angel baby honey sweet friend friends family mother father brother sister ' +
  'van vgreen vangreen vansystems vanop vanplatform o2s c2m c2l qms crms hrms nigehbaan fertilizer fertiliser fertilizers'
).split(/\s+/));

/* Whole passwords that pass rules 1 and 2 and are still among the first tried. Lower case. */
const EXACT = new Set((
  '1q2w3e4r 1q2w3e4r5t q1w2e3r4 q1w2e3r4t5 1qaz2wsx 1qaz@wsx 1qazxsw2 zaq12wsx zaq1@wsx 2wsx3edc ' +
  'a1b2c3d4 a1b2c3d4e5 1a2b3c4d aa123456 aaa12345 a1234567 a12345678 a123456789 12345678a 123456789a 1234567a ' +
  '123456ab 1234567ab 123456abc 123abc123 abc123abc 1234abcd abcd1234 abc12345 abc123456 ' +
  '123qwe123 qwe12345 1234qwer qwer1234 asdf1234 1234asdf zxcv1234 pass1234 pass@123 pass@1234 ' +
  'trustno1 jordan23 ncc1701d thx1138 1234567890a 0987654321a 11111111a 00000000a 12341234a 123123123a ' +
  'van@2026 van@2025 van@2027 vgreen@2026'
).split(/\s+/));

const ROWS = ['abcdefghijklmnopqrstuvwxyz', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const DIGITS = '01234567890123456789';
const rev = s => s.split('').reverse().join('');
const sameChar = s => s.length > 0 && s.split('').every(c => c === s[0]);
// A keyboard or alphabet run of 3 or more letters: "qwerty", "asdf", "abc", "cba".
function letterRun(s) { return s.length >= 3 && (sameChar(s) || ROWS.some(r => r.includes(s) || rev(r).includes(s))); }
// A number run of 4 or more digits: "1234", "9876", "0000", "12341234".
function digitRun(s) {
  if (s.length < 4) return false;
  if (sameChar(s) || DIGITS.includes(s) || rev(DIGITS).includes(s)) return true;
  const half = s.length / 2;
  return Number.isInteger(half) && s.slice(0, half) === s.slice(half) && (DIGITS.includes(s.slice(0, half)) || sameChar(s.slice(0, half)));
}
// The usual swaps: "P@ssw0rd" reads "password". The digit 1 stands for i or for l, so both are tried.
function unswap(s, one) { return s.replace(/@/g, 'a').replace(/4/g, 'a').replace(/0/g, 'o').replace(/3/g, 'e').replace(/\$/g, 's').replace(/5/g, 's').replace(/7/g, 't').replace(/!/g, 'i').replace(/1/g, one); }

function ownWords(ctx) {
  const out = new Set();
  const add = v => { const w = String(v || '').toLowerCase().replace(/[^a-z]/g, ''); if (w.length >= 3) out.add(w); };
  if (!ctx) return out;
  add(ctx.username);
  String(ctx.username || '').toLowerCase().split(/[^a-z]+/).forEach(add);
  add(ctx.name);
  String(ctx.name || '').toLowerCase().split(/[^a-z]+/).forEach(add);
  String(ctx.email || '').toLowerCase().split('@')[0].split(/[^a-z]+/).forEach(add);
  return out;
}

/* The checks that need no outside service. Returns null when the password passes, or the sentence to show. */
function local(pw, ctx) {
  const p = String(pw == null ? '' : pw);
  if (Array.from(p).length < MIN) return MSG.short;
  const kinds = (/\p{L}/u.test(p) ? 1 : 0) + (/\p{N}/u.test(p) ? 1 : 0) + (/[^\p{L}\p{N}]/u.test(p) ? 1 : 0);
  if (kinds < 2) return MSG.kinds;

  const a = p.toLowerCase();
  if (EXACT.has(a)) return MSG.common;
  if (new Set(Array.from(a)).size < 4) return MSG.common;                       // "aaaa1111", "a1a1a1a1"

  // An app's code with only numbers and signs around it: "O2S@2026!", "c2m12345".
  const noCode = a.replace(/o2s|c2m|c2l|t2p|q2p/g, '');
  if (noCode !== a && !/[a-z]/.test(noCode)) return MSG.common;

  const own = ownWords(ctx);
  const core = a.replace(/^[^a-z]+/, '').replace(/[^a-z]+$/, '');               // signs and numbers around a word fall away
  const readings = [a, core, unswap(core, 'i'), unswap(core, 'l')];
  for (const r of readings) {
    const runs = r.match(/[a-z]+/g);
    if (!runs) continue;
    if (runs.every(w => own.has(w))) return MSG.own;
    if (runs.every(w => WORDS.has(w) || own.has(w) || letterRun(w))) return runs.some(w => own.has(w)) ? MSG.own : MSG.common;
  }
  // Only single letters or one repeated letter, around a number run: "a12345678", "aa123456", "a1b2c3d4".
  const letters = a.match(/[a-z]+/g) || [];
  const digits = (a.match(/[0-9]/g) || []).join('');
  if (letters.length && letters.every(sameChar) && digitRun(digits)) return MSG.common;
  return null;
}

/* Is this password in the public list of leaked passwords?  true = yes, false = no, null = could not ask.
   Only 5 characters of the SHA-1 go out (the "range" method); the answer is a list of endings to compare here. */
async function breached(pw, opts) {
  const o = opts || {};
  const off = String(o.mode !== undefined ? o.mode : (process.env.PW_BREACH_CHECK || '')).toLowerCase() === 'off';
  const f = o.fetch || (typeof fetch === 'function' ? fetch : null);
  if (off || !f) return null;
  const sha = crypto.createHash('sha1').update(String(pw), 'utf8').digest('hex').toUpperCase();
  const head = sha.slice(0, 5), tail = sha.slice(5);
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = ctl ? setTimeout(() => ctl.abort(), o.timeoutMs || 3000) : null;
  try {
    const r = await f((o.url || 'https://api.pwnedpasswords.com/range/') + head, { headers: { 'Add-Padding': 'true', 'User-Agent': 'password-range-check' }, signal: ctl ? ctl.signal : undefined });
    if (!r || !r.ok) return null;
    const text = await r.text();
    for (const line of String(text).split('\n')) {
      const i = line.indexOf(':');
      if (i < 0) continue;
      if (line.slice(0, i).trim().toUpperCase() === tail) return Number(line.slice(i + 1).trim()) > 0;   // padding rows carry a count of 0
    }
    return false;
  } catch (e) { return null; }
  finally { if (timer) clearTimeout(timer); }
}

/* The whole rule. Returns null when the password may be used, or the sentence to show the person. */
async function check(pw, ctx, opts) {
  const bad = local(pw, ctx);
  if (bad) return bad;
  return (await breached(pw, opts)) === true ? MSG.breach : null;
}

module.exports = { check, local, breached, MIN, RULE_TEXT, MSG };

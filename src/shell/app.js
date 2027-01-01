{
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)], app = $('#app');
const {pic, shuffle, pick, fill} = GAME_HELPERS;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const LANG_ORDER = ['en', 'hi']; // add a language: lang/xx.js, a <script> in index.html, and its code here
const QUESTIONS = 5, STARS_PER_STICKER = 10, MEAL_WAIT_S = 20;

/* ---------- limits that fit each age (Indian Academy of Pediatrics, 2022). Grown-ups can change them. ---------- */
const forAge = age => age < 2 ? {rounds: 3, daily: 20, sitMax: 10, scores: false, slow: true}
  : age < 3 ? {rounds: 6, daily: 60, sitMax: 20, scores: false, slow: false}
  : age < 6 ? {rounds: 8, daily: 90, sitMax: 30, scores: true, slow: false}
  : {rounds: 10, daily: 120, sitMax: 40, scores: true, slow: false};
// Break between sittings: 20 minutes for ages 3 to 5, who start the next sitting by themselves; 15 for everyone else
const breakMin = k => k.age >= 3 && k.age < 6 ? 20 : 15;
const LIMIT_V = 2; // raise when forAge changes, so children whose limits no grown-up changed get the new ones
const kidDefaults = age => ({...forAge(age), breaks: true, meal: false, mealStep: 1, autoNext: age >= 3, auto: true, fest: true, v: LIMIT_V});

/* ---------- saved on this device ---------- */
const KEY = 'mynu.v1';
let db;
try { db = JSON.parse(localStorage.getItem(KEY)); } catch {}
db ??= {v: 2, open: false, kids: [], now: null, set: {}};
db.set = {sound: true, voice: true, clips: true, ...db.set};
for (const k of db.kids) { k.set ??= kidDefaults(k.age); k.set.autoNext ??= k.age >= 3; k.set.fest ??= true; if (k.set.auto && (k.set.v || 1) < LIMIT_V) { const f = forAge(k.age); Object.assign(k.set, {rounds: f.rounds, daily: f.daily, sitMax: f.sitMax}); } k.set.v = LIMIT_V; k.sit ??= {done: 0, at: 0, start: 0}; Shop.upgrade(k); Garden.upgrade(k); } // older saves
let saveTimer;
const flushSave = () => { clearTimeout(saveTimer); saveTimer = 0; try { localStorage.setItem(KEY, JSON.stringify(db)); } catch {} };
const save = () => { saveTimer ||= setTimeout(flushSave, 300); };
addEventListener('pagehide', flushSave);
document.addEventListener('visibilitychange', () => document.hidden && flushSave());
const kid = () => db.kids.find(k => k.id === db.now);
const newKid = () => Garden.upgrade(Shop.upgrade({id: Date.now().toString(36), name: '', age: 4, lang: 'en', av: '🐯', stars: 0, flowers: 0, stickers: [], outfit: 'none', scene: 'garden',
  games: {}, today: {d: '', ms: 0}, set: kidDefaults(4), sit: {done: 0, at: 0, start: 0}, spent: 0, owned: [], paid: {}}));
const ks = () => kid()?.set || kidDefaults(4);
const applySettings = () => Voice.set({voice: db.set.voice, sound: db.set.sound && !ks().meal, rate: ks().slow ? 0.8 : 1, pick: db.set.voices || {}, clips: db.set.clips !== false});
applySettings();

/* ---------- words ---------- */
// a language made to fit this phone's region (money, names, numbers), guessed from the phone's settings until a grown-up picks one
let guessed; // until a grown-up picks a region, it follows the phone's time zone (an older guess from the phone's language may have been wrong)
const region = () => db.set.regionPicked && REGIONS[db.set.region] ? db.set.region : (db.set.region = guessed ||= guessRegion(navigator.languages || [navigator.language], Intl.DateTimeFormat().resolvedOptions().timeZone || ''));
const LL = code => localize(LANGS[code] || LANGS.en, region());
const lang = () => LL(kid()?.lang);
const T = () => lang().t, P = () => T().p;
const W = id => lang().words[id] || LANGS.en.words[id] || id;
const ctx = () => { window.NUM_LOCALE = lang().numLocale; window.FOOD = lang().food; return {lang: lang(), t: T(), W, O: id => lang().oblique?.[id] || W(id), kid: kid(), region: REGIONS[region()]}; };
// children from 10 hear praise that suits their age
const up10 = () => kid()?.age >= 10, praiseFor = () => (up10() && T().praiseUp) || T().praise, againFor = () => (up10() && T().againUp) || T().again;
// a line for children from 10 where there is one (up10 in lang/xx-up.js), otherwise the usual line
const T10 = key => (up10() && T().up10?.[key]) || T()[key];
const DEVA = /[\u0900-\u097F]/;
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function sayNames(text, codes) {
  const hindi = /^hi/.test(codes?.[0] || '');
  for (const k of db.kids) { const say = (k.say || '').trim(); if (!k.name || !say || say === k.name || (DEVA.test(say) && !hindi)) continue;
    text = text.replace(new RegExp(`(^|[^\\p{L}\\p{M}])${reEsc(k.name)}(?=$|[^\\p{L}\\p{M}])`, 'gu'), (m, a) => a + say); }
  return text;
}
const speak = (text, then) => Voice.say(sayNames(text, lang().voice), lang().voice, then);
const speakEn = (text, then) => Voice.say(sayNames(text, LL('en').voice), LL('en').voice, then);
// emoji are for the eyes: phone voices read them out by name ("thumbs up sign"), so spoken lines leave them out
const spoken = text => text.replace(/[\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\uFE0F\u20E3]/gu, '').replace(/\s+([,.!?।])/g, '$1').replace(/\s{2,}/g, ' ').trim();
// inside a game Mynu keeps the phone's voice (her recordings are for the garden, the shop, mealtime and rest), so a round is one voice
const speakIn = (text, then) => Voice.say(sayNames(text, lang().voice), lang().voice, then, true);
// an instruction in the child's language, then the English to read or hear
const speakBoth = (text, en, then) => en ? speak(text, () => speakEn(en, then)) : speak(text, then); // say() calls back even when it can't speak

/* ---------- time: counted on every child screen; a sitting ends after its rounds or its minutes ---------- */
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
let counting = false, inRound = false, freePlay = null, lastTick = Date.now();
const minutesToday = k => k.today.d === today() ? Math.round(k.today.ms / 60000) : 0;
const extraToday = k => k.extra?.d === today() ? k.extra.min : 0; // minutes a grown-up added today from the break screen
const dayLeft = k => k.set.daily > 0 ? k.set.daily + extraToday(k) - (k.today.d === today() ? k.today.ms / 60000 : 0) : Infinity;
const sitMax = k => k.sit.max || k.set.sitMax;
const sitLeft = k => k.sit.start ? sitMax(k) - (Date.now() - k.sit.start) / 60000 : sitMax(k);
const dayOver = k => dayLeft(k) <= 0;
// Bedtime, chosen by a grown-up for each child (off unless chosen): from an hour before it until 6 am Mynu is asleep.
// More time from the grown-ups button still works; a round under way finishes first.
const BEDS = [0, 19, 20, 21, 22];
const bedNow = (k, at = Date.now()) => { const b = k.set.bed; if (!b) return false; const h = new Date(at).getHours(); return (h >= b - 1 || h < 6) && !(k.late > Date.now()); };
const hourText = h => { if (kid()?.lang === 'hi') return `${h < 20 ? 'शाम' : 'रात'} ${h % 12 || 12} बजे`; const d = new Date(); d.setHours(h, 0, 0, 0); return d.toLocaleTimeString(lang().voice[0] || 'en-IN', {hour: 'numeric'}); };
// bedtime starts within 10 minutes: the next round is the last, and Mynu says so
const bedNear = k => !bedNow(k) && bedNow(k, Date.now() + 10 * 60000);
function sittingDone(k = kid()) {
  // minutes that ran out while the app was closed: the break counts from when they ran out
  if (k.sit.start && k.sit.done < k.set.rounds && sitLeft(k) <= 0) { k.sit.done = k.set.rounds; k.sit.at = Math.max(k.sit.at, k.sit.start + sitMax(k) * 60000); }
  // after a long enough break, a new sitting may start by itself (a grown-up can switch this off)
  if (k.sit.done && k.set.autoNext && Date.now() - k.sit.at > breakMin(k) * 60000) k.sit = {done: 0, at: 0, start: 0};
  return k.sit.done >= k.set.rounds || (k.sit.start > 0 && sitLeft(k) <= 0);
}
setInterval(() => {
  const now = Date.now(), k = kid();
  if (counting && k && !document.hidden) {
    if (k.today.d !== today()) k.today = {d: today(), ms: 0};
    k.today.ms += Math.min(now - lastTick, 5000); k.sit.start ||= now; save();
    // time is up: end now on any screen except in the middle of a round, which finishes first
    if (!inRound && (dayOver(k) || sittingDone(k) || bedNow(k))) {
      if (sitLeft(k) <= 0 && k.sit.done < k.set.rounds) { k.sit.done = k.set.rounds; k.sit.at = now; } // the break starts now
      if (freePlay) { inRound = true; freePlay(); } else home();
    }
  }
  lastTick = now;
}, 1000);
const endSoon = k => k.sit.done === k.set.rounds - 1 || sitLeft(k) < 4 || bedNear(k) ? T().lastOne : dayLeft(k) < 6 ? T().fewMinutes : '';
// An honest "one last ...": shared by Rhyme time and Story time. lastSoon is true only when the next round is the sitting's last
// (not for the day's "a few minutes"); promiseLast records that Mynu said so (on k.sit, so a new sitting clears it), and
// the next round that counts calls endSit, which ends the sitting there and then.
const lastSoon = () => endSoon(kid()) === T().lastOne;
const promiseLast = () => { kid().sit.last = true; save(); };
const promisedLast = () => !!kid().sit.last;
const endSit = () => { const k = kid(); k.sit.done = k.set.rounds; k.sit.at = Date.now(); save(); };
const lastHelpers = () => ({soon: lastSoon, promise: promiseLast, promised: promisedLast, endSit});

/* ---------- Mynu, a mynah bird ---------- */
const OUTFIT = {
  none: '', cap: '<path d="M78 34q30-26 62 0z" fill="#e53935"/><path d="M128 32q22 0 30 8l-24 2z" fill="#b71c1c"/>',
  scarf: '<path d="M70 96q38 18 76 0l-4 14q-34 14-68 0z" fill="#fb8c00"/><path d="M84 106l-8 26 14-4z" fill="#ef6c00"/>',
  crown: '<path d="M80 34l8-22 12 14 10-18 10 18 12-14 6 22z" fill="#fdd835" stroke="#c49000" stroke-width="2"/>',
  glasses: '<circle cx="132" cy="62" r="11" fill="none" stroke="#1e6fe0" stroke-width="4"/><path d="M121 60h-16" stroke="#1e6fe0" stroke-width="4"/>',
  garland: '<g fill="#ff9800">' + [0, 1, 2, 3, 4, 5, 6].map(i => `<circle cx="${72 + i * 11}" cy="${100 + Math.sin(i / 6 * Math.PI) * 14}" r="6"/>`).join('') + '</g>',
  party: '<path d="M92 30l18-28 18 28z" fill="#8e44ad"/><path d="M99 20l22 0M104 12l12 0" stroke="#fdd835" stroke-width="4"/><circle cx="110" cy="5" r="5" fill="#fdd835"/>',
  bow: '<path d="M96 98l16 9-16 9zM128 98l-16 9 16 9z" fill="#e53935"/><circle cx="112" cy="107" r="5" fill="#b71c1c"/>',
  chhata: '<path d="M10 62q38-44 76 0z" fill="#1e6fe0"/><path d="M10 62q9-7 19 0q9-7 19 0q9-7 19 0q9-7 19 0" fill="#1557b0"/><path d="M48 62v50q0 9 10 9" stroke="#5d4037" stroke-width="4" fill="none" stroke-linecap="round"/>',
  feather: '<path d="M106 26q-8-16 8-24 6 14-8 24z" fill="#f5c518" stroke="#c49000" stroke-width="2"/><path d="M106 26q3-12 8-24" stroke="#c49000" stroke-width="1.5" fill="none"/>',
  goldflower: '<g fill="#f5c518" stroke="#c49000" stroke-width="1.5">' + [0, 1, 2, 3, 4].map(i => `<circle cx="${92 + Math.cos(i * 1.2566) * 9}" cy="${30 + Math.sin(i * 1.2566) * 9}" r="7"/>`).join('') + '</g><circle cx="92" cy="30" r="5" fill="#e53935"/>',
  goldwings: '<path d="M60 110q20-30 50-12-6 34-48 30z" fill="#f5c518" stroke="#c49000" stroke-width="2"/><path d="M70 104l4 4M82 100l4 6M94 100l2 7" stroke="#fff6" stroke-width="3" stroke-linecap="round"/>',
  headphones: '<path d="M74 66q0-46 68-40" stroke="#333" stroke-width="7" fill="none"/><rect x="66" y="58" width="16" height="26" rx="7" fill="#e53935"/>',
  bat: '<g transform="rotate(-28 62 124)"><rect x="55" y="74" width="14" height="56" rx="5" fill="#e8c07a" stroke="#a0763a" stroke-width="2"/><rect x="58" y="128" width="8" height="24" rx="3" fill="#6d4c41"/></g>',
};
const mynu = (cls = '', asleep = false, wear = kid()?.outfit) => `<svg class="mynu ${cls}" viewBox="0 0 200 200" role="img" aria-label="Mynu">
  <ellipse cx="100" cy="188" rx="52" ry="8" fill="#0002"/>
  <path d="M82 158l-6 26M78 184h-12M118 158l6 26M122 184h12" stroke="#f2b705" stroke-width="6" stroke-linecap="round"/>
  <path d="M40 120q-30 20-24 48 22-6 36-26z" fill="#3a2a22"/>
  <ellipse cx="100" cy="118" rx="58" ry="52" fill="#6b4a3a"/>
  <path class="wing" d="M60 110q20-30 50-12-6 34-48 30z" fill="#4e3529"/><path d="M66 124q12 6 24 2" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
  <circle cx="108" cy="66" r="42" fill="#2a1f1b"/>
  <path d="M130 52q20 6 18 26-12 4-22-6z" fill="#ffcf2e"/>
  ${asleep ? '<path d="M126 63q7 6 14 0" stroke="#1a1a1a" stroke-width="3" fill="none" stroke-linecap="round"/>' : '<circle cx="133" cy="62" r="7" fill="#fff"/><circle class="pupil" cx="135" cy="62" r="3.6" fill="#1a1a1a"/>'}
  <path d="M146 66l30 9-30 3q-5-6 0-12z" fill="#ffb000"/><path class="jaw" d="M146 78l26-2-26 8q-3-3 0-6z" fill="#e69500"/>
  <circle cx="122" cy="86" r="7" fill="#ff9e8a" opacity=".55"/>${OUTFIT[wear || 'none'] || ''}</svg>`;
Voice.onTalk(on => $$('.mynu').forEach(m => m.classList.toggle('talk', on)));

/* ---------- moving around ---------- */
let timers = [];
const later = (f, ms) => timers.push(setTimeout(f, ms));
const show = (html, cls = '') => {
  timers.forEach(clearTimeout); timers = []; Voice.hush(); inRound = false; freePlay = null; quiet = ''; holdTip(false); holdTop(-1);
  counting = !!kid() && !/night|grownups|blue|wait/.test(cls); // time counts on every child screen
  const sc = SCENES.find(s => s.id === kid()?.scene) || SCENES[0];
  document.documentElement.style.setProperty('--sky', sc.sky); document.documentElement.style.setProperty('--grass', sc.ground);
  document.body.className = cls + (ks().meal ? ' meal' : '');
  app.innerHTML = html; scrollTo(0, 0);
  // quiet screens, where a new version may go live by itself: home, the child picker, a break, the end of the day
  if (/^<section class="screen home"/.test(html) || html.includes('<div class="kids">')) settle('home'); else if (html.includes('<div class="moon">')) settle('rest');
  $('[data-back]')?.addEventListener('click', home);
};
const bar = (left = '', right = '') => `<div class="bar">${left}${right}</div>`;
const homeBtn = `<button class="round" data-back aria-label="Home">🏠</button>`;
const starCount = () => ks().scores ? `<span class="score" aria-label="${Shop.wallet(kid())} ${T().stars}">⭐ ${Shop.wallet(kid())}</span>` : '';
const leaves = () => `<div class="leaves" aria-hidden="true">${Array.from({length: ks().rounds}, (_, i) => `<i class="${i < (kid()?.sit.done || 0) ? 'on' : ''}"></i>`).join('')}</div>`;

let pinJustSet = false;
function route() {
  if (!db.guideSeen && !db.kids.length) return guide(); // a new phone: the short guide for grown-ups first
  if (db.pinReset) { db.pinResets = [db.pinReset]; delete db.pinReset; } // older phones kept one date
  // the first grown-up on this phone answers a sum written in words, then chooses a PIN (the app stores ask for a grown-up's task here)
  if (!db.pin) return adultCheck(() => { pinJustSet = true; route(); }, null, false, true);
  // no children yet: straight on after choosing the PIN, otherwise the PIN first, so the grown-ups area never opens without it
  if (!db.kids.length) return pinJustSet ? parent(true) : grownUpGate(() => { pinJustSet = true; parent(true); }, () => guide());
  if (!kid()) return who();
  home();
}

/* ---------- password, like Code Bench: checked on this phone, then remembered ---------- */
async function hash(s) { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join(''); }
// Grown-ups: hold for 2 seconds, then the password. Children rarely get past both.
function holdButton(btn, done, ms = 2000, hint = btn.id === 'lock' ? P().holdHint : fill(P().holdHintBtn, {n: ms / 1000})) {
  let t, start; const fillBar = document.createElement('i'); btn.classList.add('hold'); btn.prepend(fillBar);
  const stop = () => { clearInterval(t); t = 0; fillBar.style.transform = 'scaleX(0)'; holdTop(-1); };
  btn.addEventListener('pointerdown', e => { e.preventDefault(); start = Date.now(); clearInterval(t); holdTip(false); holdTop(0);
    t = setInterval(() => { const p = (Date.now() - start) / ms; fillBar.style.transform = `scaleX(${Math.min(p, 1)})`; holdTop(p, ms - (Date.now() - start)); if (p >= 1) { start = 0; stop(); try { navigator.vibrate?.(30); } catch {} Voice.tick(); done(); } }, 40); });
  // a short tap says what to do, so a grown-up isn't left guessing; a small child gets only words they can't read yet
  btn.addEventListener('pointerup', () => { if (t && start && Date.now() - start < ms) holdTip(hint, btn); stop(); });
  for (const ev of ['pointerleave', 'pointercancel']) btn.addEventListener(ev, stop);
  btn.addEventListener('contextmenu', e => e.preventDefault());
  btn.addEventListener('click', e => e.preventDefault());
}
// Grown-ups have their own 4-digit PIN on this phone; it opens the grown-ups area and extra play
const PIN_WAITS = [5, 15, 60, 240]; // minutes the gate waits after each round of 3 wrong PINs
function holdTop(p, left = 0) {
  let el = document.querySelector('.holdtop');
  if (p < 0) { el?.remove(); return; }
  if (!el) { el = document.createElement('div'); el.className = 'holdtop'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<i></i><span></span>'; document.body.append(el); }
  el.firstChild.style.transform = `scaleX(${Math.min(Math.max(p, 0), 1)})`;
  el.lastChild.textContent = `${P().holdKeep} ${Math.max(1, Math.ceil(left / 1000))}`;
}
function holdTip(on, near) {
  document.querySelector('.holdtip')?.remove(); clearTimeout(holdTip.t); if (!on) return;
  const p = document.createElement('p'); p.className = 'holdtip'; p.setAttribute('role', 'status'); p.textContent = on; document.body.append(p);
  // just under the button it is about, never over it
  if (near) { const r = near.getBoundingClientRect(); p.style.top = Math.round(r.bottom + 10) + 'px'; p.style.setProperty('--caret', Math.max(12, Math.round(innerWidth - 10 - (r.left + r.width / 2) - 8)) + 'px'); }
  holdTip.t = setTimeout(() => p.remove(), 6000);
}
document.addEventListener('pointerdown', () => holdTip(false), {capture: true});
const pinOk = async p => !!db.pin && (await hash('pin:' + p.trim())) === db.pin;
function grownUpGate(then, back) {
  if (!db.pin) return setPin(then);
  show(`<form class="screen door">${bar(`<button type="button" class="round" id="no" aria-label="Back">←</button>`)}<h1>${esc(P().gateTitle)}</h1>
    <div class="panel"><label for="pw">${esc(P().pin)}</label><input id="pw" type="password" inputmode="numeric" maxlength="4" autocapitalize="off" autocorrect="off" autocomplete="off">
    <p class="oops" role="alert"></p><button class="big">${esc(P().open)}</button><button type="button" class="quiet" id="forgot">${esc(P().forgotPin)}</button></div></form>`, 'blue');
  $('#no').onclick = back || home;
  $('#forgot').onclick = () => forgotPin(then, back);
  if (db.pinAsk) $('.panel').insertAdjacentHTML('afterbegin', `<p class="bubble soft">${esc(P().resetAsked)}</p>`);
  const waiting = () => (db.pinWait || 0) > Date.now();
  const waitText = () => fill(P().pinWait, {n: Math.max(1, Math.ceil(((db.pinWait || 0) - Date.now()) / 60000))});
  if (waiting()) { $('.oops').textContent = waitText(); $('.panel .big').disabled = true; }
  $('form').onsubmit = async e => { e.preventDefault(); if (waiting()) return;
    if (await pinOk($('#pw').value)) { if (db.pinFails) db.pinFailsSeen = db.pinFails; db.pinMiss = db.pinLocks = db.pinFails = 0; flushSave(); then(); return; }
    // three wrong PINs in a row: the gate waits, longer each time (5, 15, 60, then 240 minutes), so guessing takes days
    db.pinFails = (db.pinFails || 0) + 1; db.pinMiss = (db.pinMiss || 0) + 1;
    if (db.pinMiss >= 3) { const min = PIN_WAITS[Math.min(db.pinLocks || 0, PIN_WAITS.length - 1)]; db.pinMiss = 0; db.pinLocks = (db.pinLocks || 0) + 1; db.pinWait = Date.now() + min * 60000; $('.panel .big').disabled = true; later(() => grownUpGate(then, back), min * 60000 + 500); }
    flushSave(); $('.oops').textContent = waiting() ? waitText() : P().wrong; $('#pw').value = ''; $('#pw').focus(); };
}
const resetAt = () => { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(6, 0, 0, 0); return d.getTime(); };
/* ---------- the guide for grown-ups ---------- */
// Language of the guide before any child exists: Hindi if the phone is set to Hindi, otherwise English; it can be switched
let guideLang = /^hi\b/.test(navigator.language || '') ? 'hi' : 'en';
function guide(back, at = 0) {
  const pp = LL(guideLang).t.p, cards = pp.guide, [icon, title, body] = cards[at], last = at === cards.length - 1, other = guideLang === 'en' ? 'hi' : 'en';
  show(`<section class="screen door guide">${bar(back ? `<button class="round" id="no" aria-label="${esc(pp.back)}">←</button>` : '<span></span>', `<button class="pill" id="gl">${esc(LANGS[other].name)}</button>`)}
    <div class="panel"><p class="gicon">${icon}</p><h1>${esc(title)}</h1><p>${esc(body)}</p>
    ${at === 0 ? `<p class="fine">${esc(pp.region)}</p><div class="row wrap">${REGION_ORDER.map(r => `<button type="button" class="pill${r === region() ? ' on' : ''}" data-region="${r}">${REGIONS[r].flag} ${esc(REGIONS[r].name)}</button>`).join('')}</div>` : ''}
    <p class="dots" aria-hidden="true">${cards.map((_, i) => `<i class="${i === at ? 'on' : ''}"></i>`).join('')}</p>
    <button class="big" id="next">${esc(last ? (back ? pp.done : pp.guideStart) : pp.guideNext)}</button>
    ${!last && !back ? `<button class="quiet" id="skip">${esc(pp.guideSkip)}</button>` : ''}
    ${last && !back ? `<button class="quiet" id="bring">${esc(pp.guideHere)}</button>` : ''}</div></section>`, 'blue');
  const done = () => { db.guideSeen = true; flushSave(); (back || route)(); };
  $('#no')?.addEventListener('click', back);
  $('#gl').onclick = () => { guideLang = other; guide(back, at); };
  $$('[data-region]').forEach(b => b.onclick = () => { db.set.region = b.dataset.region; db.set.regionPicked = true; flushSave(); guide(back, at); });
  $('#next').onclick = () => last ? done() : guide(back, at + 1);
  $('#skip')?.addEventListener('click', done);
  $('#bring')?.addEventListener('click', () => { db.guideSeen = true; flushSave(); moveScreen(() => guide(back, at), LL(guideLang).t.p); });
}

/* ---------- About, for grown-ups: what the game is, why it was made, who made it (words in about.js) ---------- */
// Opened only from the grown-ups area, so its links out of the game stay behind the PIN.
function aboutScreen(back, code = kid()?.lang) {
  const a = ABOUT[code] || ABOUT.en, pp = LL(code).t.p, L = ABOUT.links, out = (href, text) => `<a class="pill" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(text)} ↗</a>`;
  const when = CONFIG.date ? new Date(CONFIG.date + 'T12:00:00').toLocaleDateString(LL(code).voice[0], {day: 'numeric', month: 'long', year: 'numeric'}) : '';
  const mail = `<a href="mailto:${esc(L.mail)}">${esc(L.mail)}</a>`;
  show(`<section class="screen grown about">${bar(`<button class="round" id="no" aria-label="${esc(pp.back)}">←</button>`, '')}<h1>${esc(a.title)}</h1>
    <div class="panel">${mynu('small')}<p>${esc(a.what)}</p></div>
    <div class="panel"><h2>${esc(a.whyHead)}</h2><p>${esc(a.why)}</p></div>
    <div class="panel"><h2>${esc(a.promisesHead)}</h2><ul class="tips">${a.promises.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
    <div class="panel"><h2>${esc(a.meHead)}</h2><p>${esc(a.me)}</p><div class="row wrap">${out(L.me, a.meLink)}</div></div>
    <div class="panel"><h2>${esc(a.builtHead)}</h2><p>${esc(a.built)}</p><div class="row wrap">${out(L.story, a.storyLink)}</div></div>
    <div class="panel"><h2>${esc(a.contactHead)}</h2><p>${esc(a.contact).replace('{mail}', mail)}</p>
      <div class="row wrap"><a class="pill" href="privacy.html">🔐 ${esc(pp.privacy)}</a><a class="pill" href="support.html">❓ ${esc(a.help)}</a></div>
      <p class="fine">${esc(fill(pp.version, {v: CONFIG.version, d: when}))}</p></div></section>`, 'grownups');
  $('#no').onclick = back;
}

/* ---------- moving to another phone: save a file here, open it there ---------- */
// Telling another family: the message in either language, WhatsApp, the phone's share sheet or copy, and a QR code for mynu.in
function shareScreen(back, lc = kid()?.lang === 'hi' ? 'hi' : 'en') {
  const pp = P(), mp = LL(lc).t.p, msg = fill(mp.shareText, {url: Share.URL});
  show(`<section class="screen grown">${bar(`<button class="round" id="out" aria-label="${esc(pp.back)}">←</button>`, '')}<h1>${esc(pp.share)}</h1>
    <div class="panel"><p>${esc(pp.shareIntro)}</p><div class="row wrap">${LANG_ORDER.map(c => `<button type="button" class="pill${c === lc ? ' on' : ''}" data-sl="${c}">${esc(LANGS[c].name)}</button>`).join('')}</div>
      <p class="bubble soft sharemsg" id="msg" lang="${lc}">${esc(msg)}</p>
      <div class="row wrap"><a class="big" id="wa" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener noreferrer">💬 ${esc(pp.shareWa)}</a>
      ${navigator.share ? `<button type="button" class="pill" id="sh">📤 ${esc(pp.shareMore)}</button>` : ''}<button type="button" class="pill" id="cp">📋 ${esc(pp.shareCopy)}</button></div></div>
    <div class="panel"><h2>${esc(pp.shareQr)}</h2><div class="qr">${Share.QR.replace('QR code for mynu.in', esc(pp.shareQrLabel))}</div><p class="fine">${esc(pp.shareQrHelp)}</p></div>
    <div class="panel"><h2>${esc(pp.shareKit)}</h2><p>${esc(pp.shareKitHelp)}</p><a class="pill" href="${esc(Share.URL + 'share/' + (lc === 'hi' ? 'hi/' : ''))}" target="_blank" rel="noopener noreferrer">${esc(pp.shareKitOpen)} ↗</a></div></section>`, 'grownups');
  $('#out').onclick = back;
  $$('[data-sl]').forEach(b => b.onclick = () => shareScreen(back, b.dataset.sl));
  $('#sh')?.addEventListener('click', () => navigator.share({text: msg}).catch(() => {}));
  const pickText = () => { const r = document.createRange(); r.selectNodeContents($('#msg')); const s = getSelection(); s.empty?.(); s.addRange(r); }; // no clipboard: the message is selected to copy by hand
  $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(msg); $('#cp').textContent = '✓ ' + pp.shareCopied; } catch { pickText(); } };
}
function moveScreen(back, pp = P()) {
  flushSave();
  const shares = isIOS || /Android/.test(navigator.userAgent);
  show(`<section class="screen door move">${bar(`<button class="round" id="no" aria-label="${esc(pp.back)}">←</button>`, '')}<h1>${esc(pp.move)}</h1>
    <div class="panel"><p>${esc(pp.moveIntro)}</p></div>
    ${db.kids.length ? `<div class="panel"><h2>${esc(pp.moveFrom)}</h2><button class="big" id="give">${esc(pp.moveSave)}</button><p class="fine">${esc(pp.movePin)}</p><p class="fine" id="sent" role="status"></p></div>` : ''}
    <div class="panel"><h2>${esc(db.kids.length ? pp.moveTo : pp.moveFrom)}</h2><p>${esc(pp.moveSteps)}</p>
      <input type="file" id="pick" accept=".json,application/json" hidden><button class="big" id="open">${esc(pp.moveOpen)}</button><p class="oops" role="alert"></p></div></section>`, 'blue');
  $('#no').onclick = back;
  $('#give')?.addEventListener('click', async () => {
    const file = new File([Move.save(db)], 'mynu-garden.json', {type: 'application/json'});
    if (shares && navigator.canShare?.({files: [file]})) { try { await navigator.share({files: [file]}); $('#sent').textContent = pp.moveShare; return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000); $('#sent').textContent = pp.moveDownload;
  });
  $('#open').onclick = () => $('#pick').click();
  $('#pick').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    let got = {bad: 'other'}; try { if (f.size < 5e6) got = Move.read(await f.text(), GAMES, LANG_ORDER, today()); } catch {}
    e.target.value = '';
    if (got.bad) { $('.oops').textContent = got.bad === 'newer' ? pp.moveNewer : got.bad === 'empty' ? pp.moveEmpty : pp.moveBad; return; }
    got.kids.forEach(Shop.upgrade); const now = Move.merge(db, got, kidDefaults); db.kids.forEach(Garden.upgrade); db.guideSeen = true; flushSave(); applySettings();
    show(`<section class="screen door">${mynu()}<div class="panel"><p class="bubble">${esc(fill(pp.moveDone, {a: now.added.join(', ') || pp.moveNone, u: now.updated.join(', ') || pp.moveNone}))}</p>
      <button class="big" id="go">${esc(pp.done)}</button></div></section>`, 'blue');
    $('#go').onclick = route;
  };
}
function forgotPin(then, back) {
  if (db.pinAsk && Date.now() >= db.pinAsk) return adultCheck(then, back); // asked yesterday or earlier: a grown-up's sum, then the new PIN
  if (db.pinAsk) {
    show(`<div class="screen door">${bar(`<button class="round" id="no" aria-label="Back">←</button>`)}<h1>${esc(P().forgotTitle)}</h1>
      <div class="panel"><p>${esc(P().resetWaiting)}</p><button class="quiet" id="cancel">${esc(P().resetCancel)}</button></div></div>`, 'blue');
    $('#no').onclick = () => grownUpGate(then, back);
    $('#cancel').onclick = () => { delete db.pinAsk; flushSave(); grownUpGate(then, back); };
    return;
  }
  show(`<form class="screen door">${bar(`<button type="button" class="round" id="no" aria-label="Back">←</button>`)}<h1>${esc(P().forgotTitle)}</h1>
    <div class="panel"><p>${esc(P().forgotHelp)}</p><button type="button" class="big" id="hold">${esc(P().holdTen)}</button>
    <label for="cf" hidden>${esc(P().typeReset)}</label><input id="cf" hidden autocapitalize="characters" autocorrect="off" autocomplete="off"><p class="oops" role="alert"></p>
    <button class="big" id="go" hidden>${esc(P().resetPin)}</button></div></form>`, 'blue');
  $('#no').onclick = () => grownUpGate(then, back);
  holdButton($('#hold'), () => { $('#hold').hidden = true; $('#cf').hidden = $('label[for=cf]').hidden = $('#go').hidden = false; $('#cf').focus(); }, 10000);
  $('form').onsubmit = e => { e.preventDefault(); if ($('#cf').value.trim().toUpperCase() !== 'RESET') { $('.oops').textContent = P().typeReset; return; }
    // a forgotten PIN is rarely urgent, and waiting until morning gives a child no reason to try for more play now
    db.pinAsk = resetAt(); flushSave(); forgotPin(then, back); };
}
// An adult-level task before a new PIN, as the app stores ask of a parental gate: a sum written in words, answered in numbers
function adultCheck(then, back, wrong = false, first = false) {
  const r = (lo, n) => lo + Math.floor(Math.random() * n), a = r(12, 8), b = r(3, 7), c = r(11, 29), L = lang(), w = n => (L.numberWords ? L : LANGS.en).numberWords(n);
  show(`<form class="screen door">${bar(`<button type="button" class="round" id="no" aria-label="Back">←</button>`)}<h1>${esc(first ? P().gateTitle : P().forgotTitle)}</h1>
    <div class="panel"><label for="ac">${esc(fill(first ? P().adultFirst : P().adultCheck, {a: w(a), b: w(b), c: w(c)}))}</label><input id="ac" inputmode="numeric" autocomplete="off" autocorrect="off">
    <p class="oops" role="alert">${wrong ? esc(P().adultWrong) : ''}</p><button class="big">${esc(first ? P().guideNext : P().resetPin)}</button></div></form>`, 'blue');
  $('#no').onclick = () => first ? guide() : grownUpGate(then, back);
  $('form').onsubmit = e => { e.preventDefault(); +$('#ac').value.trim() === a * b + c ? setPin(then, !first) : adultCheck(then, back, true, first); };
}
function setPin(then, reset = false) {
  show(`<form class="screen door"><h1>${esc(P().gateTitle)}</h1><div class="panel"><label for="pin">${esc(P().newPin)}</label>
    <input id="pin" type="password" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" autocomplete="off"><p class="fine">${esc(P().pinHelp)}</p>
    <p class="oops" role="alert"></p><button class="big">${esc(P().save)}</button></div></form>`, 'blue');
  $('form').onsubmit = async e => { e.preventDefault(); const v = $('#pin').value.trim();
    if (!/^\d{4}$/.test(v)) { $('.oops').textContent = P().pinHelp; return; }
    if (reset) { db.pinResets = [...(db.pinResets || []), new Date().toLocaleDateString('en-IN')]; delete db.pinAsk; }
    db.pin = await hash('pin:' + v); flushSave(); then(); };
}
const lockBtn = () => `<button class="lock" id="lock" aria-label="${esc(P().lock)}">🔒</button>`;
const wireLock = back => { const b = $('#lock'); if (b) holdButton(b, () => grownUpGate(() => parent(false), back)); };

/* ---------- choosing who plays ---------- */
function who(fromHome) {
  if (db.kids.length === 1) { db.now = db.kids[0].id; save(); return home(); }
  show(`<section class="screen">${bar(fromHome ? homeBtn : '<span></span>', lockBtn())}${mynu()}<h1>${esc(LANGS.en.t.who)}<small>${esc(LANGS.hi.t.who)}</small></h1>
    <div class="kids">${db.kids.map(k => `<button class="kid" data-k="${k.id}"><span>${esc(k.av)}</span><b>${esc(k.name)}</b></button>`).join('')}</div></section>`, 'blue');
  wireLock(who);
  $$('[data-k]').forEach(b => b.onclick = () => { db.now = b.dataset.k; save(); applySettings(); home(); });
}

/* ---------- home ---------- */
// games for older children name the topic of each level: "Level 6 · Squares and cubes"
const topicOf = (g, n) => { const u = T().up, t = g.up && u && (u['topics' + region()]?.[g.id]?.[n] || u.topics?.[g.id]?.[n - 1]); return t ? ' · ' + t : ''; };
const fits = (k, g) => k.age >= g.age[0] && k.age <= g.age[1] && (!g.langs || g.langs.includes(k.lang)); // langs: only for children of those languages (the Hindi ladder)
// a ladder in the child's own language (the Hindi ladder for a Hindi child) comes just before the English ladder
const ownFirst = list => { const own = list.filter(g => g.langs), rest = list.filter(g => !g.langs), i = rest.findIndex(g => g.id === 'english'); if (!own.length || i < 0) return list; rest.splice(i, 0, ...own); return rest; };
function mynuPick(k) { // a different game each day, from the ones that fit
  const all = GAMES.filter(g => fits(k, g)), up = all.filter(g => g.up), fit = k.age >= 11 && up.length ? up : all, d = new Date(); // from 11, one of the games made for their age
  return fit[(d.getDate() + d.getMonth() * 31 + k.id.length) % fit.length];
}
const visitorEm = id => { const e = Garden.visitor(id)?.em; return e && EMOJI_OK(e) ? e : '🦋'; }; // one this phone can't draw shows as a butterfly
const decorOf = k => Shop.ITEMS.filter(i => i.shelf === 'garden' && Shop.owns(k, i.id)).map(i => i.id);
// the first visit on a new day moves the garden on: seeds grow a stage, and a visitor may come (garden.js)
const gardenDay = k => { const fest = k.set.fest !== false && Garden.festival(k).length, moved = Garden.newDay(k, today(), Date.now(), Garden.decorOf(k, decorOf(k)), EMOJI_OK); if (fest || moved) save(); }; // and around a festival, its decoration as a gift
function home() {
  const k = kid(); if (!k) return route();
  gardenDay(k);
  if (dayOver(k)) return dayDone();
  if (bedNow(k)) return dayDone(true);
  if (sittingDone(k)) return rest();
  if (k.set.meal && k.set.mealStep === 3) return talkCards();
  const fit = GAMES.filter(g => fits(k, g)).sort((a, b) => (k.age >= 11 && !!b.up) - (k.age >= 11 && !!a.up)), others = GAMES.filter(g => !fits(k, g)), star = mynuPick(k); // from 11, the games made for their age come first
  // children see the best level they have reached, never a drop; under 6 they see no levels
  const tile = g => `<button class="tile" data-g="${g.id}"><span class="em">${g.icon}</span><b>${esc(T().games[g.id])}</b>${k.set.scores && k.age >= 6 && k.games[g.id] ? `<small>${esc(fill(T().level, {n: k.games[g.id].best || k.games[g.id].lvl}) + topicOf(g, k.games[g.id].best || k.games[g.id].lvl))}</small>` : ''}</button>`;
  const hello = k.name ? fill(T().hello, {name: k.name}) : T().helloNoName, soon = endSoon(k);
  if (soon && bedNear(k) && !k.sit.last) { k.sit.last = true; save(); } // "one last game" before bedtime is said once, and kept
  const me = db.kids.length > 1 ? `<button class="me swap" id="swap" aria-label="${esc(T().who)}">${esc(k.av)}<small>⇄</small></button>` : `<span class="me">${esc(k.av)}</span>`;
  show(`<section class="screen home">${bar(`<span class="row">${me}${starCount()}</span>`, `${leaves()}${lockBtn()}`)}
    <div class="hero">${mynu()}<p class="bubble">${esc(soon || hello)}</p></div>
    ${star ? `<button class="tile pick" data-g="${star.id}"><span class="em">${star.icon}</span><span><small>${esc(T().mynuPick)}</small><b>${esc(T().games[star.id])}</b></span></button>` : ''}
    ${fit.some(g => g !== star) ? `<h2>${esc(T().forYou)}</h2><div class="tiles">${ownFirst(fit.filter(g => g !== star)).map(tile).join('')}</div>` : ''}${wishBar(k)}
    <h2>${esc(T().free)}</h2><div class="tiles">
      <button class="tile" data-f="rangoli"><span class="em">🎨</span><b>${esc(T().rangoli)}</b></button>
      <button class="tile" data-f="music"><span class="em">🎵</span><b>${esc(T().music)}</b></button>
      <button class="tile" data-f="rhymes"><span class="em">👏</span><b>${esc(T().rhymes)}</b></button>
      ${k.age < 7 ? `<button class="tile" data-f="stories"><span class="em">📖</span><b>${esc(T().stories)}</b></button>` : ''}
      <button class="tile" data-f="garden"><span class="em">🌸</span><b>${esc(T().garden)}</b>${k.visitor ? `<i class="badge" aria-hidden="true">${visitorEm(k.visitor)}</i>` : ''}</button>
      ${k.set.scores ? `<button class="tile" data-f="stickers"><span class="em">📒</span><b>${esc(T().stickers)}</b></button>
      <button class="tile" data-f="dress"><span class="em">🎀</span><b>${esc(T().dress)}</b></button>
      <button class="tile" data-f="shop"><span class="em">🛍️</span><b>${esc(T().shop.title)}</b></button>` : ''}
    </div>
    <h2>${esc(T10('allGames'))}</h2><div class="tiles small">${others.map(tile).join('')}</div></section>`);
  // a wish the child has saved enough for is said once, never bought by itself
  const w = wishItem(k), enough = w && Shop.wallet(k) >= w.price && k.wishSaid !== k.wish ? ' ' + fill(T().gard.enough, {thing: itemName(w.id)}) : '';
  if (enough) { k.wishSaid = k.wish; save(); }
  wireLock(); speak((soon ? hello + ' ' + soon : hello) + enough);
  $('#wish')?.addEventListener('click', () => shopItem(k.wish));
  $('#swap')?.addEventListener('click', () => who(true));
  $$('[data-g]').forEach(b => b.onclick = () => playRound(GAMES.find(g => g.id === b.dataset.g)));
  $$('[data-f]').forEach(b => b.onclick = () => ({rangoli, music, rhymes, stories, garden, stickers, dress, shop: () => shop('mynu', true)})[b.dataset.f]());
  $('.hero .mynu').onclick = () => { $('.hero .mynu').classList.add('hop'); later(() => $('.hero .mynu')?.classList.remove('hop'), 700); speak(soon || hello); };
}

/* ---------- one round ---------- */
function playRound(g) {
  const startAt = a => Math.max(1, Math.min(g.levels - 1, g.start(a)));
  const k = kid(), state = k.games[g.id] ??= {lvl: startAt(k.age), plays: 0, best: 0, streak: 0};
  let n = 0, got = 0, lastOk = null;
  // A game with a level check (the English ladder) finds the child's step first, the TaRL way:
  // two right at a step moves up, two misses at a step stops; the child starts at the highest step they managed
  // too little time left for the check: a normal round at the age's step, and the check waits for next time
  const shortOnTime = Math.min(sitLeft(k), dayLeft(k)) < 6;
  const placing = g.check && !state.placed && !shortOnTime, rechecking = placing && state.found > 0, pl = {lvl: 1, pass: {}, fail: {}, best: 0};
  if (g.check && !state.placed && shortOnTime && !state.found) state.lvl = startAt(k.age); // a child who was checked before keeps their practice step
  const needed = L => L === 1 && k.age >= 8 ? 2 : 3;
  // a reading game speaks what is read in its own language's voice (g.read: English for the English ladder, Hindi for the Hindi ladder)
  const speakR = (text, then) => Voice.say(text, LL(g.read || 'en').voice, then), both = (text, r, then) => r ? speak(text, () => speakR(r, then)) : speak(text, then);
  let strong = 0, helped = false; // a right answer after read-along help earns a star but doesn't count towards moving up
  const starsBefore = k.stars, lvlBefore = state.lvl, total = g.id === 'explore' ? 1 : placing ? 16 : QUESTIONS;
  const next = () => {
    if (placing && lastOk !== null) {
      const L = pl.lvl;
      if (lastOk) { pl.pass[L] = (pl.pass[L] || 0) + 1; if (pl.pass[L] >= needed(L)) { pl.best = L; if (L < g.levels) pl.lvl++; else n = total; } }
      else { pl.fail[L] = (pl.fail[L] || 0) + 1; if (pl.fail[L] >= 2) n = total; }
      lastOk = null;
    }
    if (n === total) {
      if (!placing) return roundDone(g, got, total, starsBefore, {lvlBefore, bestBefore: state.best || 0, strong});
      // a re-check never shows a lower step: the child keeps their best, and practice starts where they read now
      const found = Math.max(1, pl.best), prevBest = state.best || 0;
      state.placed = true; state.lvl = found; state.best = Math.max(prevBest, found); state.found = found;
      return roundDone(g, got, n, starsBefore, {placedAt: found, lower: found < prevBest, none: !pl.best}); // none: the child read nothing yet
    }
    n++; helped = false; const easy = !placing && !g.check && !state.plays && n <= 2 && state.lvl > 1;
    ask(freshQ(g, placing ? pl.lvl : easy ? state.lvl - 1 : state.lvl, {...ctx(), placing, n, left: total - n + 1}, state));
  };
  const dotsHtml = () => g.id === 'explore' || placing ? '' : `<div class="dots" aria-hidden="true">${Array.from({length: total}, (_, i) => `<i class="${i < n - 1 ? 'on' : ''}"></i>`).join('')}</div>`;
  const ask = q => {
    const say = q.say || q.text;
    show(`<section class="screen play ${g.id}">${bar(homeBtn + dotsHtml(), `${starCount()}<button class="round" id="again" aria-label="Say it again">🔊</button>`)}
      <div class="ask">${mynu('small')}<p class="bubble">${q.html || esc(q.text)}</p></div>${q.show || ''}${q.story && !placing ? `<button class="pill readme" id="readme" ${q.readNow ? '' : 'hidden'}>🔊 ${esc(q.readToMe || T().eng.readToMe)}</button>` : ''}<div class="aid" id="aid"></div><div class="answers" id="ans"></div></section>`);
    inRound = true; window.__mynuQ = q; // lets the tests see the question
    const intro = placing && n === 1 ? (rechecking ? T().eng.recheckStart : T().eng.checkStart) + ' ' : g.up && n === 1 && !state.plays ? T().up.paper + ' ' : '';
    $('#again').onclick = () => both(say, q.sayEn); $('.ask .mynu').onclick = () => both(say, q.sayEn); $$('.hearit').forEach(b => b.onclick = () => both(say, q.sayEn)); // a big 🔊 in a question that is only heard
    both(intro + say, q.sayEn);
    // read-along: tap any word to read (English, or Hindi in the Hindi ladder) to hear it; "Read to me" reads the whole story or sentence
    // during the level check the child reads alone; in practice, tapping words is fine and "Read to me" appears after a first miss
    if (!placing) $$('.rw').forEach(b => b.onclick = () => { b.classList.add('heard'); helped = true; speakR(b.dataset.w || b.textContent); });
    $('#readme')?.addEventListener('click', () => { helped = true; speakR(q.story); });
    let misses = 0;
    const right = () => { lastOk = !misses; if (!misses && !helped) strong++; if (!misses) { got++; if (ks().scores && (k.age <= g.age[1] || got === 1) && (!placing || got <= 5)) { k.stars++; save(); popStar(); } } Voice.yay(); // a game for younger children gives one star a round; a reading check at most 5
      const praise = misses && up10() ? T().ackUp : praiseFor(); // after a mistake, older children hear a plain "that's the one", not big praise
      if (q.rightEn) speakR(q.right, () => speakIn(pick(praise))); else speakIn([q.right, pick(praise)].filter(Boolean).join('. '));
      later(next, ks().meal ? 2600 : 1900); };
    // a mistake costs nothing: a soft sound, "look again", then help
    const wrong = btn => {
      misses++; Voice.soft(); if (btn) { btn.classList.add('no'); btn.disabled = true; }
      if (misses === 1 && q.aid) $('#aid').innerHTML = q.aid;
      if (misses === 1 && $('#readme')) $('#readme').hidden = false;
      if (misses >= 2 && q.right && q.choices) q.rightEn ? speakIn(T10('hint'), () => speakR(q.right)) : speakIn(T10('hint') + ' ' + q.right); else speakIn(misses === 1 && q.aid && up10() ? T().againTipUp : pick(againFor()));
      return misses;
    };
    if (q.countable) $$('.ct').forEach(b => b.onclick = () => { if (b.classList.contains('done')) return; b.classList.add('done'); Voice.tick(); speakIn(String($$('.ct.done').length)); });
    if (q.kind === 'explore') return explore(q);
    if (q.kind === 'build') return build(q, right, wrong);
    if (q.kind === 'pay') return pay(q, right, wrong);
    $('#ans').style.setProperty('--n', q.cols || Math.min(q.choices.length, 3));
    $('#ans').innerHTML = q.choices.map((c, i) => `<button class="choice ${c.cls || ''}" data-i="${i}" aria-label="${esc(c.label)}">${c.html}</button>`).join('');
    fitAnswers();
    $$('.choice').forEach(b => b.onclick = () => {
      const c = q.choices[b.dataset.i];
      if (c.ok) { b.classList.add('ok'); $$('.choice').forEach(x => x.disabled = true); right(); }
      else if (wrong(b) >= 2) $$('.choice').forEach((x, i) => q.choices[i].ok && x.classList.add('glow'));
    });
  };
  // Touch and hear: every picture talks. When all have been touched, the round is done.
  const explore = q => {
    const seen = new Set();
    $('#ans').style.setProperty('--n', q.items.length > 4 ? 3 : 2);
    $('#ans').innerHTML = q.items.map((it, i) => `<button class="choice" data-i="${i}" aria-label="${esc(it.name)}">${it.html}</button>`).join('');
    const finish = () => { n = total; later(next, 600); };
    $$('.choice').forEach(b => b.onclick = () => {
      const it = q.items[b.dataset.i]; b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle', 'ok'); Voice.pop();
      if (!seen.has(it.id)) { seen.add(it.id); got++; if (ks().scores && seen.size <= (k.age <= g.age[1] ? 3 : 1)) { k.stars++; save(); popStar(); } } // at most 3 stars a round, 1 for older children
      const all = seen.size === q.items.length;
      speakIn(it.say, () => all && finish()); // the callback comes even when nothing can be said
    });
  };
  // Make a word: tap the tiles in order; after two wrong taps the next tile glows
  const build = (q, right, wrong) => {
    let at = 0, slips = 0;
    $('#ans').innerHTML = `<div class="slots">${q.target.map(() => '<i></i>').join('')}</div><div class="tilesrow">${q.tiles.map((t, i) => `<button class="lt" data-i="${i}">${esc(t)}</button>`).join('')}</div>`;
    $$('.lt').forEach(b => b.onclick = () => {
      const t = q.tiles[b.dataset.i];
      if (t === q.target[at]) { $$('.slots i')[at].textContent = t; $$('.slots i')[at].classList.add('on'); b.disabled = true; b.classList.add('used'); at++; slips = 0; Voice.tick(); q.en ? speakR(t) : speakIn(t);
        $$('.lt').forEach(x => x.classList.remove('glow'));
        if (at === q.target.length) { $$('.lt').forEach(x => x.disabled = true); right(); } }
      else { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); wrong(); slips++;
        if (slips >= 2) $$('.lt:not([disabled])').find(x => q.tiles[x.dataset.i] === q.target[at])?.classList.add('glow'); }
    });
  };
  // Rupee shop: tap coins and notes to pay the exact price
  const pay = (q, right, wrong) => {
    let sum = 0, missed = false;
    // India: ₹1, ₹2 and ₹5 are steel coins, ₹10 and ₹20 two-coloured coins, ₹50 and up are notes. Other regions: their own coins and notes
    const R = REGIONS[region()], sym = R.sym, india = region() === 'IN';
    const money = v => !R.coins(v) ? `<button class="note${india ? ' n' + v : ' plain'}" data-v="${v}" aria-label="${v}">${sym}${v}</button>` : `<button class="coin${india && v >= 10 ? ' bi' : ''}" data-v="${v}" aria-label="${v}">${sym}${v}</button>`;
    $('#ans').innerHTML = `<div class="shopitem">${pic(q.item)}<span class="price">${sym}${q.price}</span></div><div class="tray" id="tray" aria-live="polite"></div><p class="total" id="tot">${sym}0 / ${sym}${q.price}</p><div class="wallet">${q.money.map(money).join('')}</div>`;
    const tot = () => $('#tot').textContent = `${sym}${sum} / ${sym}${q.price}`;
    $$('.wallet [data-v]').forEach(c => c.onclick = () => {
      if (sum >= q.price) return;
      const v = +c.dataset.v, b = c.cloneNode(true); $('#tray').append(b); sum += v; Voice.tick(); tot();
      b.onclick = () => { if (sum === q.price) return; b.remove(); sum -= v; tot(); };
      if (sum === q.price) { $$('.wallet [data-v]').forEach(x => x.disabled = true); right(); }
      else if (sum > q.price) { Voice.soft(); if (!missed) { missed = true; wrong(); } speakIn(T().tooMuch); }
      else speakIn(sum === 1 ? T().rupees1 : fill(T().rupees, {n: sum}));
    });
  };
  next();
}
function popStar() {
  if (!ks().scores) return;
  const s = document.createElement('div'); s.className = 'starpop'; s.textContent = '⭐'; document.body.append(s); setTimeout(() => s.remove(), 1100);
  const sc = $('.score'); if (sc) sc.textContent = `⭐ ${Shop.wallet(kid())}`;
}
// Shrinks the text on any answer button whose words don't fit its width, so labels never run into each other on small phones
function fitAnswers() {
  const fit = () => $$('#ans .choice').forEach(b => {
    b.style.fontSize = ''; let px = parseFloat(getComputedStyle(b).fontSize) || 0;
    while (px > 14 && b.scrollWidth > b.clientWidth + 1) { px -= 2; b.style.fontSize = px + 'px'; }
  });
  fit(); requestAnimationFrame(fit); document.fonts?.ready.then(fit);
}
addEventListener('resize', () => $('#ans') && fitAnswers());
// A new question that this child hasn't had lately in this game: each child keeps the last 60 per game
const qKey = q => { const s = JSON.stringify([q.text, q.show, q.right, q.story, q.target, q.price]); let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
function freshQ(g, lvl, c, state) {
  const seen = state.seen ||= [];
  let q, k;
  for (let i = 0; i < 40; i++) { q = g.make(lvl, c); k = qKey(q); if (q.inRow || !seen.includes(k)) break; } // inRow: the next question on the story being read
  seen.push(k); if (seen.length > 60) seen.splice(0, seen.length - 60);
  return q;
}
function roundDone(g, got, total, before, extra = {}) {
  const k = kid(), st = k.games[g.id];
  st.plays++;
  const unplaced = g.check && !st.placed; // a round played while the check waits moves no step and shows no ladder
  if (!extra.placedAt && !unplaced) {
  // Levels move gently: up after two strong rounds in a row, down after a hard one
  const score = g.check ? extra.strong ?? got : got; // English ladder: answers without read-along help
  if (g.id === 'explore') st.lvl = Math.min(g.levels, st.lvl + (st.plays % 3 === 0 ? 1 : 0));
  else if (score >= total && st.plays <= 3 && !g.check && st.lvl < Math.max(1, Math.min(g.levels - 1, g.start(k.age))) + 2) { st.lvl = Math.min(g.levels, st.lvl + 1); st.streak = 0; st.weak = 0; st.quick = true; } // finding the right level quickly
  else if (st.quick && score <= 3) { st.lvl = Math.max(1, st.lvl - 1); st.quick = false; st.streak = 0; } // that quick step was a little too far: back one, quietly
  else if (score >= 4) { st.quick = false; st.streak = (st.streak || 0) + 1; st.weak = 0; if (st.streak >= 2) { st.lvl = Math.min(g.levels, st.lvl + 1); st.streak = 0; } }
  else { st.streak = 0; st.weak = score <= 2 ? (st.weak || 0) + 1 : 0;
    // practice eases down quietly; the English ladder only after two hard rounds in a row
    if (score <= 2 && st.lvl > 1 && (!g.check || st.weak >= 2)) { st.lvl--; st.weak = 0; } }
  st.best = Math.max(st.best || 0, st.lvl);
  }
  k.flowers++; k.sit.done = k.sit.last ? k.set.rounds : k.sit.done + 1; k.sit.at = Date.now(); save();
  const scores = ks().scores;
  const stickerDue = scores && Math.floor(k.stars / STARS_PER_STICKER) > k.stickers.length + (k.packGiven || 0);
  const gifts = scores ? Shop.gifts(k) : []; if (gifts.length) save(); // golden gifts at stars earned ever
  const last = sittingDone(k) || dayOver(k) || bedNow(k) ? ' ' + T().lastGame : '', won = k.stars - before; // stars given this round, which can be fewer than right answers
  // children see only their best step: a climb is news, a quiet step down never shows
  const step = g.stepName && !unplaced && (extra.lower ? T().eng.keepClimbing : extra.placedAt ? fill(extra.none && g.checkFirst ? T().eng.checkFirst : T().eng.checkDone, {l: g.stepName(ctx(), st.best)}) : st.best > (extra.bestBefore ?? st.best) ? fill(T().eng.climbed, {l: g.stepName(ctx(), st.best)}) : '');
  const words = (step ? step + ' ' : '') + (scores && g.id !== 'explore' && !extra.placedAt ? (won === 1 ? T().starsGot1 : won ? fill(T().starsGot, {n: won}) : T10('starsGot0')) + ' ' + T10('roundDone') : T10('roundDone')) + last;
  // the ladder names the steps up to the next one; higher steps are stars, so siblings have less to compare
  const ladder = g.stepName && step ? `<div class="ladder">${Array.from({length: g.levels}, (_, i) => g.levels - i).map(l => `<div class="${l === st.best ? 'on' : l < st.best ? 'past' : ''}">${l === st.best ? '🐦 ' : ''}${l <= st.best + 1 ? esc(g.stepName(ctx(), l)) : '🌟'}</div>`).join('')}</div>` : '';
  show(`<section class="screen done">${bar('<span></span>', leaves())}${mynu('hop')}<p class="bubble">${esc(words)}</p>
    ${scores && won && g.id !== 'explore' && !extra.placedAt ? `<div class="bigstars">${'⭐'.repeat(won)}</div>` : ''}${ladder}
    <div class="garden mini">${flowerRow(Math.min(k.flowers, 12))}</div>
    ${gifts.map(it => `<div class="gift">${mynu('tiny', false, it.id)}<p class="bubble new">🎁 ${esc(giftWords(it))}</p></div>`).join('')}
    <button class="big" id="ok">👍</button></section>`, 'party');
  inRound = true; // the celebration is part of the round: time running out waits for the tap
  Voice.big(); speak([words, ...gifts.map(giftWords)].join(' ')); // no shop reminder here: a round never ends as an advert
  const after = () => afterRound(k);
  $('#ok').onclick = () => stickerDue ? stickerPick(after) : after();
}
// Where a round goes when it ends (a game, a rangoli, a tune or a rhyme): mealtime step 2 is one game, then Mynu waits;
// the end of the sitting goes home (to rest); mealtime step 1 pauses to eat; otherwise home
function afterRound(k) {
  if (ks().meal && ks().mealStep === 2) return mealWait();
  if (sittingDone(k) || dayOver(k)) return home();
  if (ks().meal) return mealPause();
  home();
}
const FLOWERS = ['🌼', '🌷', '🌸', '🌻', '🌺', '🌹', '💐', '🏵️'];
const flowerRow = n => Array.from({length: n}, (_, i) => `<span style="--d:${(i % 7) * 0.08}s">${FLOWERS[i % FLOWERS.length]}</span>`).join('') || '🌱';

/* ---------- rewards the child chooses ---------- */
const giftWords = it => fill(T().shop.gift, {thing: itemName(it.id)}); // no number: siblings have less to compare
function stickerPick(after) {
  const k = kid(), all = Object.values(STICKERS).flat().filter(s => !k.stickers.includes(s)), three = shuffle(all).slice(0, 3);
  if (!three.length) { // the sticker book is full: a free seed instead, chosen at an empty pot
    k.packGiven = (k.packGiven || 0) + 1; k.packets = (k.packets || 0) + 1; save();
    show(`<section class="screen">${mynu('small')}<p class="bubble">${esc(T().gard.packet)}</p><div class="garden huge"><span>🌱</span></div><button class="big" id="ok">👍</button></section>`, 'party');
    speak(T().gard.packet); inRound = true; $('#ok').onclick = after; return;
  }
  show(`<section class="screen">${mynu('small')}<p class="bubble">${esc(T().sticker)}</p><div class="answers" style="--n:3">${three.map(s => `<button class="choice" data-s="${s}"><span class="pic">${s}</span></button>`).join('')}</div></section>`, 'party');
  speak(T().sticker); inRound = true;
  $$('[data-s]').forEach(b => b.onclick = () => { k.stickers.push(b.dataset.s); save(); Voice.big(); b.classList.add('ok'); later(after, 700); });
}
function stickers() {
  const k = kid();
  show(`<section class="screen">${bar(homeBtn, starCount())}<h1>${esc(T().stickers)}</h1>
    ${Object.values(STICKERS).map(set => `<div class="book">${set.map(s => `<span class="${k.stickers.includes(s) ? '' : 'empty'}">${k.stickers.includes(s) ? s : ''}</span>`).join('')}</div>`).join('')}
    <h2>${esc(T().gard.friends)}</h2><div class="book">${Garden.VISITORS.filter(v => k.met.includes(v.id) || (EMOJI_OK(v.em) && (!v.needs || decorOf(k).includes(v.needs)))).map(v => `<span class="${k.met.includes(v.id) ? '' : 'empty'}">${k.met.includes(v.id) ? visitorEm(v.id) : ''}</span>`).join('')}</div>
    <div class="dots next" aria-hidden="true">${Array.from({length: STARS_PER_STICKER}, (_, i) => `<i class="${i < k.stars % STARS_PER_STICKER ? 'on' : ''}"></i>`).join('')}</div></section>`);
  speak(T().stickers);
}
// Mynu's house, drawn up to the step built: floor, walls, door and window, roof, flowers and a flag
const houseSvg = n => `<svg class="house" viewBox="0 0 120 110" role="img" aria-label="${esc(T().shop.items.house)}">
  ${n >= 1 ? '<rect x="14" y="94" width="92" height="10" rx="3" fill="#8d5a3b"/>' : ''}
  ${n >= 2 ? '<rect x="22" y="52" width="76" height="42" fill="#fff1cf" stroke="#c9a46a" stroke-width="2"/>' : ''}
  ${n >= 3 ? '<rect x="50" y="66" width="20" height="28" rx="3" fill="#1e6fe0"/><rect x="30" y="62" width="14" height="14" fill="#aee6f5" stroke="#8d5a3b" stroke-width="2"/><rect x="76" y="62" width="14" height="14" fill="#aee6f5" stroke="#8d5a3b" stroke-width="2"/>' : ''}
  ${n >= 4 ? '<path d="M14 54l46-36 46 36z" fill="#e53935" stroke="#b71c1c" stroke-width="2"/>' : ''}
  ${n >= 5 ? '<path d="M60 18v-14" stroke="#5d4037" stroke-width="3"/><path d="M60 4l16 5-16 5z" fill="#fb8c00"/><g font-size="14"><text x="16" y="94">🌼</text><text x="88" y="94">🌷</text></g>' : ''}
  ${n < 5 ? `<g opacity=".25">${n < 2 ? '<rect x="22" y="52" width="76" height="42" fill="none" stroke="#8d5a3b" stroke-dasharray="4 4"/>' : ''}${n < 4 ? '<path d="M14 54l46-36 46 36z" fill="none" stroke="#8d5a3b" stroke-dasharray="4 4"/>' : ''}</g>` : ''}
</svg>`;
function garden(said = '') {
  const k = kid(), G = T().gard;
  // things bought in the shop stand in the garden; one this phone can't draw (moved from another phone) shows as a flower
  const decor = Shop.ITEMS.filter(i => i.shelf === 'garden' && (i.em || i.svg) && Shop.owns(k, i.id)).map(i => `<span>${i.svg || (EMOJI_OK(i.em) ? i.em : '🌼')}</span>`).join('');
  const words = p => (Garden.seed(p.s).tree ? G.treeStage : G.stage)[Garden.stage(k, p)];
  // festival greetings, said once, with the decoration Mynu brought if it's new
  if (k.set.fest === false) k.festQ = []; // switched off by a grown-up: no greeting waits
  if (k.festQ?.length) { said = [said, ...k.festQ.map(f => G.fest[f.id] + (f.gift ? ' ' + fill(G.festGift, {thing: T().shop.items[f.item]}) : ''))].filter(Boolean).join(' '); k.festQ = []; save(); }
  const v = k.visitor && Garden.visitor(k.visitor);
  const pots = k.pots.map((p, i) => `<button class="pot${p ? '' : ' empty'}" data-pot="${i}" aria-label="${esc(p ? words(p) : G.emptyPot)}">${p ? Garden.look(k, p) : ''}</button>`).join('');
  show(`<section class="screen">${bar(homeBtn, `${starCount()}${shopBtn('seeds')}`)}<h1>${esc(T().garden)}</h1>
    ${v ? `<button class="visitor" id="visitor" aria-label="${esc(G.visitors[v.id])}">${visitorEm(v.id)}</button>` : ''}${k.house ? `<div class="housewrap">${houseSvg(k.house)}</div>` : ''}${decor ? `<div class="garden decor">${decor}</div>` : ''}
    <div class="pots">${pots}</div>${k.basket ? `<p class="vase">🥭 🧺 <b>${k.basket}</b></p>` : ''}${k.vase ? `<p class="vase">${(k.vaseF || []).map(f => Shop.item(f)?.em || '🌼').join('')}🏺 <b>${k.vase}</b></p>` : ''}
    <div class="garden">${flowerRow(Math.min(k.flowers, 120))}</div>${mynu('small')}</section>`);
  speak(said || (v ? G.someone : T().gardenSay)); wireShopBtn();
  $$('.garden span').forEach(f => f.onclick = () => { f.classList.remove('wiggle'); void f.offsetWidth; f.classList.add('wiggle'); Voice.pop(); });
  $('#visitor')?.addEventListener('click', () => {
    const id = Garden.meet(k); save(); Voice.big();
    // the visitor's name in the child's language, then in the other one
    const other = LANG_ORDER.find(c => c !== k.lang && LANGS[c]), name = G.visitors[id];
    const el = $('#visitor'); el.disabled = true; el.classList.add('met'); later(() => el.remove(), 1600);
    speak(fill(G.came, {a: name}), () => other && speak(fill(G.inOther, {lang: G.langName[other] || LANGS[other].name}), () => Voice.say(LANGS[other].t.gard.visitors[id], LANGS[other].voice)));
  });
  $$('[data-pot]').forEach(b => b.onclick = () => {
    const i = +b.dataset.pot, p = k.pots[i];
    if (!p) { // an empty pot: seeds come from the shop, or one free a day for children without stars
      if (k.packets) return seedChoose(); // a free seed from a full sticker book: chosen here, not in the shop
      if (k.set.scores) return shop('seeds', true);
      if (k.freeSeed === today()) return speak(G.tomorrow);
      Garden.plant(k, 'marigold'); k.freeSeed = today(); save(); Voice.pop(); return garden(G.plantedFree);
    }
    if (!Garden.grown(k, p)) { b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle'); return speak(words(p)); }
    const got = Garden.pick(k, i); save(); Voice.big();
    garden(got === 'mango' ? fill(k.basket === 1 ? G.mango1 : G.mangoes, {n: k.basket}) : fill(k.vase === 1 ? G.picked1 : G.picked, {n: k.vase, f: G.flowers[p.s]}));
  });
}
function seedChoose() {
  const k = kid(), G = T().gard, seeds = Shop.ITEMS.filter(i => i.seed && !i.tree && usable(i)); // a free seed is a flower
  show(`<section class="screen">${bar(`<button class="round" id="back" aria-label="${esc(T().shop.back)}">←</button>`, '')}${mynu('small')}<p class="bubble">${esc(G.pickSeed)}</p>
    <div class="answers" style="--n:2">${seeds.map(s => `<button class="choice" data-s="${s.id}" aria-label="${esc(itemName(s.id))}"><span class="pic">${s.em}</span><small>${esc(G.flowers[s.id])}</small></button>`).join('')}</div></section>`);
  speak(G.pickSeed); $('#back').onclick = () => garden();
  $$('[data-s]').forEach(b => b.onclick = () => { if (k.packets && Garden.plant(k, b.dataset.s) >= 0) { k.packets--; save(); Voice.big(); } garden(G.planted); });
}
function dress() {
  const k = kid();
  const draw = () => {
    show(`<section class="screen">${bar(homeBtn, starCount())}<h1>${esc(T().dress)}</h1>${mynu()}
      <div class="row wrap">${[{id: 'none', em: '🐦'}, ...Shop.ITEMS.filter(i => i.shelf === 'mynu' && Shop.owns(k, i.id))].map(o => `<button class="pill${k.outfit === o.id ? ' on' : ''}" data-o="${o.id}" aria-label="${esc(itemName(o.id))}">${o.em && EMOJI_OK(o.em) ? o.em : mynu('tiny', false, o.id)}</button>`).join('')}${shopBtn('mynu')}</div>
      <h2>${esc(T().scenes)}</h2><div class="row wrap">${SCENES.filter(s => Shop.owns(k, s.id)).map(s => `<button class="pill${k.scene === s.id ? ' on' : ''}" data-s="${s.id}" aria-label="${esc(itemName(s.id))}" style="background:linear-gradient(${s.sky} 55%,${s.ground} 55%)">&nbsp;</button>`).join('')}${shopBtn('places')}</div></section>`);
    $$('[data-o]').forEach(b => b.onclick = () => { k.outfit = b.dataset.o; save(); Voice.pop(); draw(); });
    $$('[data-s]').forEach(b => b.onclick = () => { k.scene = b.dataset.s; save(); Voice.pop(); draw(); });
    wireShopBtn();
  };
  draw(); speak(T().dress);
}

/* ---------- Mynu's shop: stars earned in rounds buy things for Mynu, the garden, places and rangoli (rules in shop.js) ---------- */
const itemName = id => T().shop.items[id] || id;
const usable = it => !it.em || it.shelf === 'mynu' || EMOJI_OK(it.em); // never sell a picture this phone can't draw (Mynu's things are drawn, not pictures)
const sceneBg = id => { const sc = SCENES.find(s => s.id === id) || SCENES[0]; return `linear-gradient(${sc.sky} 58%,${sc.ground} 58%)`; };
const shopBtn = shelf => ks().scores ? `<button class="round" data-shop="${shelf}" aria-label="${esc(T().shop.title)}">🛍️</button>` : '';
const wireShopBtn = () => $$('[data-shop]').forEach(b => b.onclick = () => shop(b.dataset.shop, true));
const itemPic = it => it.steps ? houseSvg(Math.min(5, (kid()?.house || 0) + 1)) : it.shelf === 'mynu' ? mynu('tiny', false, it.id) : it.shelf === 'places' ? `<span class="swatch" style="background:${sceneBg(it.id)}"></span>`
  : it.cols ? `<span class="dots3">${Object.values(it.cols).map(c => `<i style="background:${c}"></i>`).join('')}</span>` : `<span class="em">${it.svg || it.em}</span>`;
// a price of 10 or less as that many stars to count; more as a number
const priceTag = it => it.price <= 10 ? `<span class="pstars" aria-label="${it.price} ${esc(T().stars)}">${'⭐'.repeat(Math.min(5, it.price))}${it.price > 5 ? '<br>' + '⭐'.repeat(it.price - 5) : ''}</span>` : `<span class="pnum">⭐ ${it.price}</span>`;
// how many of the price the child has: a jar that fills
const wishItem = k => k.set.scores && k.wish && Shop.item(k.wish) && !Shop.owns(k, k.wish) ? Shop.item(k.wish) : null;
// the thing a child is saving for, on home: how close they are; nothing is bought until they choose
const wishBar = k => { const w = wishItem(k); return w ? `<button class="wishbar" id="wish" aria-label="${esc(T().gard.myWish)}">🌟 ${itemPic(w)}${Shop.wallet(k) >= w.price ? '<b>✅</b>' : jar(k, w)}</button>` : ''; };
const jar = (k, it) => `<span class="jar" aria-hidden="true"><i style="width:${Math.min(100, Math.round(Shop.wallet(k) / it.price * 100))}%"></i></span><small>${esc(fill(T().shop.of, {m: Shop.wallet(k), n: it.price}))}</small>`;
function shop(shelf = 'mynu', talk = false) {
  const k = kid(); if (!k || !k.set.scores) return home();
  const S = T().shop, items = Shop.ITEMS.filter(i => i.shelf === shelf && !i.gift && usable(i) && !(i.pot && k.pots.length >= Garden.MAX_POTS) && !(i.tree && Garden.trees(k) >= 2))
    .sort((a, b) => Shop.owns(k, a.id) - Shop.owns(k, b.id) || a.price - b.price); // things to buy first, cheapest first
  const all = items.length && items.every(i => Shop.owns(k, i.id)); // a shelf where the child has everything says so
  show(`<section class="screen store">${bar(homeBtn, starCount())}<h1>${esc(S.title)}</h1>
    <div class="row wrap shelves">${Shop.SHELVES.map(s => `<button class="pill${s.id === shelf ? ' on' : ''}" data-shelf="${s.id}" aria-label="${esc(S.shelves[s.id])}">${s.em}</button>`).join('')}</div>
    ${all ? `<p class="bubble soft">${esc(S.allHere)}</p>` : ''}    <div class="tiles">${items.map(it => { const have = Shop.owns(k, it.id), can = Shop.wallet(k) >= it.price;
      if (it.seed && !it.tree && k.packets) return `<button class="tile item" data-it="${it.id}">${itemPic(it)}<b>${esc(itemName(it.id))}</b><small>🎁 ${esc(T().gard.free)}</small></button>`; // a free seed waiting
      return `<button class="tile item${have ? ' have' : can ? '' : ' later'}" data-it="${it.id}">${itemPic(it)}<b>${esc(itemName(it.id))}</b>${it.steps && !have ? `<small>${esc(fill(T().gard.houseOf, {s: k.house + 1, n: it.steps}))}</small>` : ''}${have ? `<small>✅ ${esc(S.yoursShort)}</small>` : priceTag(it)}${have || can ? '' : jar(k, it)}</button>`; }).join('')}</div></section>`);
  speak(all ? S.allHere : talk ? S.say : S.shelves[shelf]);
  $$('[data-shelf]').forEach(b => b.onclick = () => { Voice.tick(); shop(b.dataset.shelf); });
  $$('[data-it]').forEach(b => b.onclick = () => shopItem(b.dataset.it));
}
function shopItem(id, said = '') {
  if (Shop.item(id)?.gift && !Shop.owns(kid(), id)) return shop('mynu'); // gifts are given, never sold
  const k = kid(), it = Shop.item(id), S = T().shop, name = itemName(id), have = Shop.owns(k, id), can = Shop.wallet(k) >= it.price, m = Shop.wallet(k);
  const pl = (S.pl || []).includes(id), say = key => S[key + (pl ? 'Pl' : '')] || S[key]; // words for one thing or for several
  // the thing shown where it will be: on Mynu, as the place, in the garden, or as paint
  const preview = it.shelf === 'mynu' ? mynu('', false, id)
    : it.shelf === 'places' ? `<div class="scenecard" style="background:${sceneBg(id)}">${mynu('small')}</div>`
    : it.cols ? `<div class="dots3 large">${Object.values(it.cols).map(c => `<i style="background:${c}"></i>`).join('')}</div>`
    : it.steps ? `<div class="housewrap large">${houseSvg(have ? 5 : k.house + 1)}</div>`
    : it.pot ? `<div class="pots one"><span class="pot empty"></span></div>`
    : it.seed ? `<div class="garden huge seedgrow"><span>🌰</span><small>→</small><span>${it.tree ? '🌳' : it.em}</span></div>`
    : `<div class="garden huge"><span>${it.svg || it.em}</span></div>`;
  const use = {mynu: S.wear, places: S.goThere, garden: S.see, colours: S.paint}[it.shelf];
  const pot = Garden.freePot(k) >= 0, G = T().gard;
  const free = it.seed && !it.tree && k.packets; // a free seed from a full sticker book
  const words = said || (it.tree && Garden.trees(k) >= 2 ? G.treeMax : it.seed && !pot ? G.potsFull : free ? fill(G.packetUse, {thing: name})
    : it.steps && !have ? fill(can ? G.houseCan : G.houseSave, {s: k.house + 1, part: G.houseParts[k.house], n: it.price, m}) // the next step of Mynu's house
    : fill(have ? say('have') : can ? say('costs') : m === 0 ? S.saveFor0 : m === 1 ? S.saveFor1 : say('saveFor'), {thing: name, n: it.price, m}) + (it.seed ? ' ' + (it.tree ? G.treeGrows : G.grows) : it.pot ? ' ' + G.potMore : ''));
  show(`<section class="screen store">${bar(`<button class="round" id="back" aria-label="${esc(S.back)}">←</button>`, starCount())}<div class="preview">${preview}</div><p class="bubble">${esc(words)}</p>
    ${have ? `<button class="big" id="use">${esc(use)}</button>${k.paid[id] ? `<button class="pill" id="giveback">${esc(S.giveBack)}</button>` : ''}`
      : (it.seed && !pot) || (it.tree && Garden.trees(k) >= 2) ? `<button class="big" id="use">${esc(S.see)}</button>`
      : free ? `<div class="row wrap"><button class="big buy" id="buy" disabled>🎁 ${esc(G.free)}</button><button class="pill" id="no">✋ ${esc(S.notNow)}</button></div>`
      : can ? `<div class="row wrap"><button class="big buy" id="buy" disabled>✅ ${it.price <= 10 ? priceTag(it) : '⭐ ' + it.price}</button><button class="pill" id="no">✋ ${esc(S.notNow)}</button></div>`
      : `<div class="item later">${jar(k, it)}</div><button class="pill" id="no">✋ ${esc(S.back)}</button>`}
    ${!have && !it.seed && !it.pot ? `<button class="pill${k.wish === id ? ' on' : ''}" id="wishme">🌟 ${esc(k.wish === id ? G.myWish : G.makeWish)}</button>` : ''}</section>`);
  speak(words);
  const back = () => shop(it.shelf);
  $('#back').onclick = back; $('#no')?.addEventListener('click', back);
  // the buy button works only after a moment, so a double tap on the thing can't buy it
  if ($('#buy')) later(() => { if ($('#buy')) $('#buy').disabled = false; }, 600);
  $('#buy')?.addEventListener('click', () => {
    if (free && Garden.freePot(k) >= 0) { k.packets--; Garden.plant(k, id); save(); Voice.big(); return garden(G.planted); } // a free seed from a packet
    if (!Shop.buy(k, id)) return back();
    if (k.wish === id && (!it.steps || k.house >= it.steps)) k.wish = null; // a wish for the house stays until it's built (buy has counted the step)
    else if (k.wish === id) k.wishSaid = null; // the next step of the house can be said once too
    if (it.seed) { Garden.plant(k, id); save(); Voice.big(); return garden(it.tree ? G.treePlanted : G.planted); }
    if (it.pot) { Garden.addPot(k); save(); Voice.big(); return garden(G.potAdded); }
    if (it.steps) { save(); Voice.big(); return garden(k.house >= it.steps ? G.houseDone : fill(G.houseBuilt, {part: G.houseParts[k.house - 1]})); }
    if (it.shelf === 'mynu') k.outfit = id; else if (it.shelf === 'places') k.scene = id;
    save(); Voice.big();
    shopItem(id, say('yours') + ' ' + {mynu: say('onMynu'), places: S.allAround, garden: say('inGarden'), colours: S.inRangoli}[it.shelf]);
    flyStars(Math.min(it.price, 8));
  });
  $('#use')?.addEventListener('click', () => {
    if (it.shelf === 'mynu') { k.outfit = id; save(); return dress(); }
    if (it.shelf === 'places') { k.scene = id; save(); return dress(); }
    if (it.shelf === 'garden' || it.seed) return garden();
    rangoli();
  });
  // a wish: the one thing a child is saving for, shown on home; tap again to stop wishing for it
  $('#wishme')?.addEventListener('click', () => { k.wish = k.wish === id ? null : id; k.wishSaid = null; save(); Voice.tick(); shopItem(id, k.wish ? G.wishSet : G.wishOff); });
  // swapping back for the stars takes two taps at least a second apart (a quick double tap does nothing), and resets after 4 seconds
  let sureAt = 0;
  $('#giveback')?.addEventListener('click', e => {
    const b = e.currentTarget, now = Date.now();
    if (!sureAt || now - sureAt > 4000) { sureAt = now; b.classList.add('sure'); b.textContent = S.sure; speak(S.sure);
      later(() => { if (Date.now() - sureAt >= 4000 && $('#giveback')) { sureAt = 0; b.classList.remove('sure'); b.textContent = S.giveBack; } }, 4100); return; }
    if (now - sureAt < 1000) return;
    if (Shop.giveBack(k, id)) { save(); Voice.pop(); shopItem(id, say('gaveBack')); }
  });
}
// stars fly from the star count to the thing, so a small child sees where their stars went
function flyStars(n) {
  const from = $('.score')?.getBoundingClientRect(), to = $('.preview')?.getBoundingClientRect();
  if (!from || !to) return;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('div'); s.className = 'starfly'; s.textContent = '⭐';
    s.style.left = from.left + 'px'; s.style.top = from.top + 'px';
    s.style.setProperty('--x', (to.left + to.width / 2 - from.left - 16 + (i % 3 - 1) * 24) + 'px'); s.style.setProperty('--y', (to.top + to.height / 2 - from.top - 16) + 'px');
    s.style.animationDelay = i * 70 + 'ms'; document.body.append(s); setTimeout(() => s.remove(), 1200 + i * 70);
  }
}

/* ---------- free play: rangoli and music. Time counts here too, and a sitting can end here. ---------- */
function rangoli() {
  const cols = Object.values(COLOURS).filter(c => c !== '#222222'), more = ks().scores ? Shop.colours(kid()) : []; let cur = cols[0];
  // a rangoli: rings of petals around a centre, different each time
  const rings = shuffle([6, 8, 12]).slice(0, 2).concat([16]); let svg = '<svg class="rangoli" viewBox="-100 -100 200 200">';
  rings.forEach((n, r) => { const rad = 22 + r * 24; for (let i = 0; i < n; i++) { const a = i * 360 / n;
    svg += `<path class="part" data-r="${r}" transform="rotate(${a})" d="${r % 2 ? `M0 ${-rad + 10}q9 -12 0 -24q-9 12 0 24z` : `M0 ${-rad + 12}a8 12 0 1 0 0.1 0z`}" fill="#fff" stroke="#8a6d5a" stroke-width="1.5"/>`; } });
  svg += '<circle class="part" data-r="c" r="14" fill="#fff" stroke="#8a6d5a" stroke-width="1.5"/></svg>';
  show(`<section class="screen">${bar(homeBtn, `<button class="round" id="newr" aria-label="New">🔄</button>`)}<p class="bubble">${esc(T().rangoliSay)}</p>${svg}
    <div class="palette">${cols.map((c, i) => `<button style="background:${c}" data-c="${c}" class="${i ? '' : 'on'}" aria-label="colour"></button>`).join('')}${more.map(([n, c]) => `<button style="background:${c}" data-c="${c}" data-name="${n}" aria-label="${esc(T().shop.colours[n])}"></button>`).join('')}</div>
    <button class="big" id="fin">👍</button></section>`);
  speak(T().rangoliSay);
  $$('.palette button').forEach(b => b.onclick = () => { cur = b.dataset.c; $$('.palette button').forEach(x => x.classList.toggle('on', x === b)); Voice.tick(); if (b.dataset.name) speak(T().shop.colours[b.dataset.name]); });
  $$('.part').forEach(p => p.addEventListener('click', () => { // tapping one petal fills its whole ring, like real rangoli
    $$(`.part[data-r="${p.dataset.r}"]`).forEach(x => x.setAttribute('fill', cur)); Voice.pop(); }));
  $('#newr').onclick = rangoli; $('#fin').onclick = freeDone; freePlay = sleepyFinish;
}
function music() {
  const sing = T().sing, cols = ['#e53935', '#fb8c00', '#fdd835', '#2e9e4f', '#1e6fe0', '#3949ab', '#8e44ad', '#e53935'];
  show(`<section class="screen">${bar(homeBtn)}<p class="bubble">${esc(T().musicSay)}</p><div class="keys">${sing.map((s, i) => `<button style="background:${cols[i]};--h:${100 - i * 6}%" data-n="${i}">${esc(s)}</button>`).join('')}</div>
    ${mynu('small')}<button class="big" id="fin">👍</button></section>`);
  speak(T().musicSay);
  $$('.keys button').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); Voice.note(+b.dataset.n); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); $('.mynu').classList.add('talk'); later(() => $('.mynu')?.classList.remove('talk'), 300); }));
  $('#fin').onclick = freeDone; freePlay = sleepyFinish;
}
// Time ran out in free play: let the child finish, then end within 2 minutes
const sleepyFinish = () => { $('.bubble').textContent = T().finishUp; speak(spoken(T().finishUp)); $$('#newr').forEach(b => b.remove()); later(home, 120000); };
// Rhyme time (rhymes.js): a rhyme heard, or a few minutes there, is a round and a flower like a finished rangoli; Mynu stays in the corner.
// round() says false when the screen moved on: in mealtime mode it goes where any round goes (afterRound); at the end of the sitting
// the corner stays, so the rhyme can end with Mynu sleepy. onTimeUp is called when the sitting's time runs out.
function rhymes() {
  Rhymes.open({show, bar, homeBtn, mynu, esc, later, home, kid, T, voice: code => LL(code).voice, say: (text, codes, then) => { const t = spoken(text); Voice.say(t, codes, then, !Voice.recorded(t, codes)); }, // Mynu's own voice for the rhymes and her lines here; the phone's for a tapped word
    hum: Voice.hum, clap: Voice.clap, over: () => dayOver(kid()) || sittingDone(kid()) || bedNow(kid()), onTimeUp: f => { freePlay = f; },
    ...lastHelpers(), meal: () => !!ks().meal,
    round: () => { const k = kid(); freeCount(k); if (ks().meal) { afterRound(k); return false; } return true; }});
}
const freeCount = k => { k.flowers++; if (k.sit.done < k.set.rounds) { k.sit.done = k.sit.last ? k.set.rounds : k.sit.done + 1; k.sit.at = Date.now(); } save(); };
// Story time (stories.js): one story is one round, like a rhyme; its end goes where any round goes (afterRound), mealtime too
const stories = () => StoryTime.open({show, bar, homeBtn, leaves, mynu, esc, W, later, home, lang: () => kid()?.lang, voice: () => lang().voice,
  say: (text, then) => Voice.say(spoken(text), lang().voice, then, true), title: () => T().stories, ...lastHelpers(),
  over: () => sittingDone(kid()) || dayOver(kid()) || bedNow(kid()), free: f => { freePlay = f; }, hold: () => { inRound = true; },
  done: () => { const k = kid(); freeCount(k); return !ks().meal && !sittingDone(k) && !dayOver(k); }, after: () => afterRound(kid())});
function freeDone() { const k = kid(); freeCount(k); afterRound(k); }

/* ---------- mealtime: real pauses, never stars for eating, and steps towards meals without the phone ---------- */
function mealPause() {
  show(`<section class="screen calm">${bar('<span></span>', leaves())}<button class="eat" id="eat" aria-label="Mynu" disabled>${mynu('eating')}<span class="roti-bite">🫓</span></button>
    <p class="bubble" id="mp">${esc(T().mealPause)}</p></section>`, 'meal-pause');
  later(() => speak(T().mealPause), 400);
  later(() => { $('#eat').disabled = false; document.body.classList.add('ready'); $('#mp').textContent = T().mealReady; speak(T().mealReady); }, MEAL_WAIT_S * 1000);
  $('#eat').onclick = home;
}
function mealWait() { // step 2: one game before the meal, then Mynu says bye
  kid().sit.done = ks().rounds; kid().sit.at = Date.now(); ks().meal = false; save(); applySettings();
  show(`<section class="screen calm">${bar('<span></span>', lockBtn())}${mynu('eating')}<p class="bubble">${esc(T().mealWait)}</p></section>`, 'meal-pause wait');
  later(() => speak(T().mealWait), 400); wireLock(mealWait);
}
function talkCards() { // step 3: no games, just things to talk about at the table, then Mynu sleeps
  const cards = shuffle(T().talk).slice(0, 4); let i = 0;
  const one = () => {
    if (i === cards.length) { kid().sit.done = ks().rounds; kid().sit.at = Date.now(); save(); return rest(); }
    show(`<section class="screen calm">${bar('<span></span>', lockBtn())}${mynu()}<p class="bubble">${esc(cards[i])}</p><div class="grow"></div><button class="big" id="nx" disabled>👍</button></section>`, 'meal-pause');
    speak(cards[i]); wireLock(talkCards); i++;
    later(() => { $('#nx').disabled = false; }, MEAL_WAIT_S * 1000);
    $('#nx').onclick = one;
  };
  one();
}

/* ---------- endings: Mynu ends the play, not the grown-up ---------- */
// When can this child play again? 'tomorrow', 'grownup' (no next sitting starts by itself) or a time in ms
function opensAt(k) {
  if (dayOver(k) || bedNow(k)) return 'tomorrow';
  if (!k.set.autoNext) return 'grownup';
  const at = k.sit.at + breakMin(k) * 60000; // the next sitting starts by itself after the break
  return dayLeft(k) < 3 || bedNow(k, at) ? 'tomorrow' : at; // a break that ends after the bedtime cut-off ends tomorrow
}
const clockTime = ms => new Date(ms).toLocaleTimeString(lang().voice[0] || 'en-IN', {hour: 'numeric', minute: '2-digit'});
function whenText(k) {
  const at = opensAt(k), t = T(), pp = P();
  if (at === 'tomorrow') return {child: t.playAgainTomorrow, grown: !dayOver(k) && k.set.bed && (bedNow(k) || bedNow(k, k.sit.at + breakMin(k) * 60000)) ? fill(pp.opensBed, {t: hourText(k.set.bed - 1)}) : k.set.daily ? fill(pp.opensTomorrow, {n: k.set.daily + extraToday(k)}) : ''};
  if (at === 'grownup') return {child: t.playAgainGrownup, grown: pp.opensGrownup};
  // rounded to 5 minutes, so it reads as "about" and isn't a clock to watch
  const min = Math.max(0, Math.ceil((at - Date.now()) / 60000)), n = Math.max(5, Math.ceil(min / 5) * 5);
  return {child: min <= 2 ? t.playAgainSoon : fill(t.playAgainIn, {n}), grown: fill(pp.opensAt, {t: clockTime(at)})};
}
const whenHtml = k => { const w = whenText(k); return `<p class="bubble soft when">⏳ ${esc(w.child)}</p>${w.grown ? `<p class="fine grownwhen">${esc(w.grown)}</p>` : ''}<button class="pill" id="unlock">🔓 ${esc(P().unlockBtn)}</button>`; };
// Behind the PIN: more time for this child, today only, noted in the grown-ups area
function unlock(back) {
  const k = kid(); if (!k) return back();
  grownUpGate(() => {
    const pp = P(), over = dayOver(k);
    show(`<section class="screen door">${bar(`<button class="round" id="no" aria-label="${esc(pp.back)}">←</button>`, '')}<h1>${esc(fill(pp.unlockTitle, {name: k.name || k.av}))}</h1>
      <div class="panel"><div class="row wrap"><button class="big" data-more="15">${esc(pp.add15)}</button><button class="big" data-more="30">${esc(pp.add30)}</button>
      ${!over && opensAt(k) !== 'tomorrow' ? `<button class="pill" id="endb">${esc(pp.endBreak)}</button>` : ''}</div><p class="fine">${esc(pp.unlockNote)}</p></div></section>`, 'blue');
    const log = what => { (k.unlocks ||= []).push({at: Date.now(), what}); if (k.unlocks.length > 20) k.unlocks.splice(0, k.unlocks.length - 20); };
    const go = () => { flushSave(); applySettings(); home(); };
    $('#no').onclick = back;
    $$('[data-more]').forEach(b => b.onclick = () => {
      const n = +b.dataset.more;
      // the day's limit grows by n, and a short sitting of n minutes starts now
      if (k.set.daily > 0) k.extra = {d: today(), min: extraToday(k) + n};
      if (bedNow(k)) k.late = Date.now() + n * 60000; // past the bedtime cut-off, for these minutes only
      k.sit = {done: 0, at: 0, start: Date.now(), max: n}; log('+' + n); go();
    });
    $('#endb')?.addEventListener('click', () => { k.sit = {done: 0, at: 0, start: 0}; log('end'); go(); });
  }, back);
}

function rest() {
  const k = kid(); if (k.set.meal) { k.set.meal = false; save(); applySettings(); } // mealtime mode ends with the sitting
  const mission = pick(T().missions);
  // once a minute, quietly: when the break is over, show a silent "Mynu is awake" screen that waits for a tap
  const check = setInterval(() => { if (!$('.calm.resting')) return clearInterval(check); if (!sittingDone(k) && !dayOver(k) && !bedNow(k)) { clearInterval(check); awake(); return; }
    const w = whenText(k); $('.when').textContent = '⏳ ' + w.child; const g = $('.grownwhen'); if (g) g.textContent = w.grown; }, 60000);
  show(`<section class="screen calm">${bar('<span></span>', lockBtn())}<div class="moon">🌙</div>${mynu('', true)}<p class="bubble">${esc(T10('sessionDone'))}</p>
    ${k.set.breaks ? `<p class="bubble soft">${esc(T10('stretch'))}</p>` : ''}<p class="bubble soft mission">🔎 ${esc(mission)}</p>${whenHtml(k)}<div class="grow"></div></section>`.replace('screen calm', 'screen calm resting'), 'night');
  // Mynu's sleepy words first, in her own voice every time; then when play can start again, which has numbers
  Voice.lullaby(); later(() => speak(T10('sessionDone') + (k.set.breaks ? ' ' + T10('stretch') : '') + ' ' + mission, () => speak(whenText(k).child)), 900);
  wireLock(rest); applyUpdate(); holdButton($('#unlock'), () => unlock(rest));
}
function awake() {
  show(`<section class="screen calm">${bar('<span></span>', lockBtn())}<button class="eat" id="wake" aria-label="Mynu">${mynu()}</button><p class="bubble">${esc(T().awake)}</p></section>`, 'blue');
  wireLock(awake); $('#wake').onclick = home; // no sound: the child comes back only if they want to
}
function dayDone(bed = false) {
  // the day ends by pointing towards family, off the screen
  const k = kid(), w = whenText(k), tell = k ? ' ' + (k.vase > 1 ? fill(T().gard.tellVase, {n: k.vase}) : k.vase ? T().gard.tellVase1 : T().gard.tellGarden) : '', bye = bed ? T().bedSoon : T().dayDone;
  if (bed && k.set.meal) { k.set.meal = false; save(); applySettings(); }
  // left on this screen overnight, or opened again later: once bedtime is over (and the day's minutes allow), Mynu wakes quietly
  show(`<section class="screen calm end">${bar('<span></span>', lockBtn())}<div class="moon">🌙</div>${mynu('', true)}<p class="bubble">${esc(bye + tell)}</p>
    ${w.grown ? `<p class="fine grownwhen">${esc(w.grown)}</p>` : ''}<button class="pill" id="unlock">🔓 ${esc(P().unlockBtn)}</button></section>`, 'night');
  if (bed) Voice.lullaby();
  later(() => speak(bye, () => tell && speak(tell)), bed ? 900 : 600); // the goodbye in Mynu's own voice, then the vase, which can have a number
  const back = () => dayDone(bed); wireLock(back); holdButton($('#unlock'), () => unlock(back));
  const end = $('.calm.end'), wake = () => { if (!end.isConnected) { clearInterval(check); document.removeEventListener('visibilitychange', wake); return; } if (!bedNow(k) && !dayOver(k) && new Date().getHours() >= 6) { clearInterval(check); document.removeEventListener('visibilitychange', wake); sittingDone(k) ? rest() : awake(); } };
  const check = setInterval(wake, 60000); document.addEventListener('visibilitychange', wake);
}

/* ---------- grown-ups ---------- */
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone;
const unlockLog = (c, pp) => { const list = (c.unlocks || []).filter(u => new Date(u.at).toDateString() === new Date().toDateString());
  return list.length ? `<p class="fine">🔓 ${esc(fill(pp.unlockLog, {list: list.map(u => `${u.what === 'end' ? pp.endBreak : fill(pp.minPlus, {n: u.what.slice(1)})} (${clockTime(u.at)})`).join(', ')}))}</p>` : ''; };
// Voices: the best one on this phone is picked by itself; a grown-up can choose another and hear it first.
// A tip says how to get a more natural voice, because the voice a phone starts with often sounds robotic.
const isAndroid = /Android/i.test(navigator.userAgent);
// older iPhones have no names for places, so the few that matter here are written out
const PLACES = {en: {IN: 'India', GB: 'United Kingdom', US: 'United States'}, hi: {IN: 'भारत', GB: 'यूनाइटेड किंगडम', US: 'अमेरिका'}};
const placeName = (l, lc = kid()?.lang || 'en') => { const r = (norm2(l).split('-')[1] || '').toUpperCase(); if (!r) return ''; try { return new Intl.DisplayNames([lc], {type: 'region'}).of(r); } catch { return PLACES[lc]?.[r] || r; } };
const norm2 = l => (l || '').replace('_', '-');
// the accent shows on every voice, so a grown-up can tell an Indian voice from an American one
const voiceName = (v, pp) => { const where = placeName(v.lang); return esc(`${v.q >= 3 ? '✨ ' : ''}${v.name}${where && !v.name.includes(where) ? ' · ' + where : ''}${v.local ? '' : ' · ' + pp.voiceOnline}`); };
function voicePanel(pp) {
  Voice.renew();
  const rows = LANG_ORDER.map(code => {
    const L = LL(code), list = Voice.list(L.voice), best = Voice.best(L.voice), cur = (db.set.voices || {})[code], here = list.some(v => v.uri === cur);
    if (!list.length && !best) return `<div class="vrow"><p><b>${esc(L.name)}</b></p><p class="fine">${esc(fill(pp.noVoice, {lang: L.name}))}</p></div>`;
    // the joke voices and old robotic ones are left out, and so are voices that need the internet when one works offline
    const offline = list.some(v => v.fits && v.local), shown = list.filter(v => v.uri === cur || (v.fits && v.q > 0 && (v.local || !offline)));
    const opts = [`<option value="">${esc(fill(pp.voiceAuto, {name: best ? voiceName(best, pp) : '…'}))}</option>`, ...shown.map(v => `<option value="${esc(v.uri)}"${v.uri === cur ? ' selected' : ''}>${esc(voiceName(v, pp))}</option>`)].join('');
    return `<div class="vrow"><label for="v-${code}"><b>${esc(L.name)}</b></label><div class="row"><select id="v-${code}" data-voice="${code}">${opts}</select><button type="button" class="pill" data-test="${code}" aria-label="${esc(pp.test + ': ' + L.name)}">▶</button></div>${cur && !here ? `<p class="fine">${esc(pp.voiceGone)}</p>` : ''}${cur && here && Voice.failed(cur) ? `<p class="fine">${esc(fill(pp.voiceFailed, {name: best ? best.name : '…'}))}</p>` : ''}${code === 'en' && region() !== 'US' ? `<p class="fine">${esc(pp.accentTip)}</p>` : ''}</div>`;
  });
  // a better voice can be downloaded when the best one here is a plain one, or there is none.
  // Android names its voices plainly, so there an offline voice for each language is good enough.
  const accent = code => LL(code).voice[0].toLowerCase(), plain = LANG_ORDER.some(code => { const b = Voice.best(LL(code).voice); return !b || (b.q < 3 && !(isAndroid && b.local && norm2(b.lang).toLowerCase().startsWith(accent(code)))); });
  // the phone's own settings screens are usually in English, so the place is named in English there
  const place = PLACES.en[LL('en').voice[0].split('-')[1]] || 'India', tip = fill(isIOS ? pp.betterIOS : isAndroid ? pp.betterAndroid : pp.betterOther, {place});
  const sparkle = LANG_ORDER.some(code => Voice.list(LL(code).voice).some(v => v.q >= 3));
  return rows.join('') + `<p class="fine">${esc(db.set.voice ? pp.voiceTry + (sparkle ? ' ' + pp.voiceSparkle : '') : pp.voiceOff)}</p><p class="fine">${esc(pp.voiceSame)}</p>${plain ? `<p class="bubble soft">💡 ${esc(pp.betterVoice)} ${esc(tip)}</p>` : `<details><summary>${esc(pp.betterVoice)}</summary><p class="fine">${esc(tip)}</p></details>`}`;
}
function wireVoices(pp) {
  // ▶ beside a language plays the phone's voice; ▶ beside Mynu's recorded voice plays a recording
  const hear = code => (Voice.retry((db.set.voices || {})[code]), Voice.tts(LL(code).t.voicePreview || LL(code).t.helloNoName, LL(code).voice));
  $$('[data-rec]').forEach(b => b.onclick = () => { const L = LL(b.dataset.rec); Voice.say(L.t.voicePreview, L.voice); });
  $$('[data-test]').forEach(b => b.onclick = () => hear(b.dataset.test));
  $$('[data-voice]').forEach(sel => sel.onchange = () => { db.set.voices = {...db.set.voices, [sel.dataset.voice]: sel.value || undefined}; if (!sel.value) delete db.set.voices[sel.dataset.voice]; save(); applySettings(); hear(sel.dataset.voice); });
}
// Putting Mynu on the home screen, told to grown-ups only: Android Chrome gives an Install button; iPhone needs Share, then Add to Home Screen
let installEvt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; const c = document.querySelector('.installcard'); if (c) c.outerHTML = installCard(P()); wireInstall(); });
addEventListener('appinstalled', () => { installEvt = null; db.installed = true; save(); document.querySelector('.installcard')?.remove(); });
const inAppBrowser = () => /FBAN|FBAV|Instagram|Line\/|; wv\)/.test(navigator.userAgent);
function installWay() {
  if (window.NATIVE_APP || standalone || db.installed) return ''; // the iPhone and Android apps are installed already
  if (isIOS) return /CriOS|FxiOS|EdgiOS/.test(navigator.userAgent) ? 'iosOther' : 'ios';
  if (/Android/.test(navigator.userAgent)) return inAppBrowser() ? 'androidApp' : installEvt ? 'button' : 'android';
  return installEvt ? 'button' : '';
}
function installCard(pp) {
  const way = installWay();
  if (!way || (db.installLater || 0) > Date.now()) return '';
  const steps = {ios: pp.installIos, iosOther: pp.installIosOther, android: pp.installAndroid, androidApp: pp.installAndroidApp, button: ''}[way];
  // on iPhone the home-screen Mynu keeps its own garden, apart from Safari's, so a garden that already grew here is saved to a file first
  const played = db.kids.some(c => c.stars || Object.keys(c.games || {}).length);
  const ios = way === 'ios' || way === 'iosOther';
  return `<div class="panel installcard"><p><b>📲 ${esc(pp.installTitle)}</b><br>${esc(ios ? pp.installWhyIos : pp.installWhy)}</p>
    ${ios && played ? `<div class="installfirst"><p class="fine">${esc(pp.installIosMove)}</p><button type="button" class="pill installbtn" id="installmove">${esc(pp.installSaveFirst)}</button></div>` : ''}
    ${steps ? `<ol class="installsteps">${steps.split('|').map(t => `<li>${esc(t)}</li>`).join('')}</ol>` : ''}
    ${ios && !played ? `<p class="fine">${esc(pp.installIosFirst)}</p>` : ''}
    <div class="row wrap">${way === 'button' ? `<button type="button" class="pill installbtn" id="install">${esc(pp.installButton)}</button>` : ''}<button type="button" class="quiet" id="installlater">${esc(pp.installLater)}</button></div></div>`;
}
function wireInstall() {
  $('#install')?.addEventListener('click', async () => { const e = installEvt; if (!e) return; installEvt = null; e.prompt(); try { const c = await e.userChoice; if (c.outcome === 'accepted') { db.installed = true; save(); } } catch {} const c = document.querySelector('.installcard'); if (c) c.outerHTML = installCard(P()); wireInstall(); });
  $('#installmove')?.addEventListener('click', () => moveScreen(() => parent(false)));
  $('#installlater')?.addEventListener('click', () => { db.installLater = Date.now() + 14 * 864e5; save(); document.querySelector('.installcard')?.remove(); });
}
const openSecs = new Set(); let showMore = false; // the grown-ups screen remembers which sections are open while the game is open
function parent(first) {
  const g = db.set, pp = P(), k = kid() || db.kids[0], s = k?.set;
  const opt = (name, val, label, cur) => `<button type="button" class="pill${cur === val ? ' on' : ''}" data-kid="${name}" data-val="${val}">${esc(label)}</button>`;
  const yesno = (name, label, help, scope, cur) => `<label class="sw"><input type="checkbox" data-${scope}flag="${name}"${cur ? ' checked' : ''}><span>${esc(label)}${help ? `<small>${esc(help)}</small>` : ''}</span></label>`;
  const progress = c => GAMES.filter(x => c.games[x.id]).map(x => `<li>${x.icon} ${esc(LL(c.lang).t.games[x.id])}: ${esc(fill(pp.level, {n: c.games[x.id].lvl, m: x.levels}))}${x.stepName ? ' (' + esc(x.stepName({t: LANGS[c.lang].t}, c.games[x.id].lvl)) + ')<br><small>💡 ' + esc(x.tip ? x.tip(LANGS[c.lang].t, c.games[x.id].lvl) : LANGS[c.lang].t.eng.tips[c.games[x.id].lvl - 1]) + '</small> <button type="button" class="pill" data-recheck="' + c.id + '" data-game="' + x.id + '">' + esc(pp.recheck) + '</button>' : ''}, ${c.games[x.id].plays}×</li>`).join('') || `<li>${esc(pp.notYet)}</li>`;

  const dateText = d => new Date(d + 'T12:00:00').toLocaleDateString(lang().voice[0], {day: 'numeric', month: 'long', year: 'numeric'});
  // a section that opens and closes; its title line says what is set now, so a grown-up can read it without opening
  const sec = (id, title, sum, body) => `<details class="sec" data-sec="${id}"${openSecs.has(id) ? ' open' : ''}><summary><b>${esc(title)}</b>${sum ? `<small>${esc(sum)}</small>` : ''}</summary><div class="secbody">${body}</div></details>`;
  const over = s && (s.daily === 0 || (k.age < 6 ? s.daily > 60 : s.daily > 120)); // more than doctors advise
  const dailyMain = [15, 20, 30, 60, 90, 120], dailyMore = [150, 180, 0];
  const onOff = (on, a, b) => on ? a : b;

  show(`<section class="screen grown">${bar(first ? '<span></span>' : `<button class="round" id="out" aria-label="${esc(pp.back)}">←</button>`, `<span class="off" id="off">${esc(offText())}</span>`)}
    <h1>${esc(pp.gateTitle)}</h1>${db.pinAsk ? `<p class="bubble soft">${esc(pp.resetAsked2)} <button class="pill" id="noreset">${esc(pp.resetCancel)}</button></p>` : ''}${db.pinFailsSeen ? `<p class="bubble soft">${esc(fill(pp.pinMisses, {n: db.pinFailsSeen}))}</p>` : ''}${db.pinResets?.length ? `<div class="bubble soft" id="resets"><p>${esc(fill(pp.pinWasReset, {d: db.pinResets.join(', ')}))}</p>${db.pinResets.at(-1) !== new Date().toLocaleDateString('en-IN') ? `<button class="pill" id="wasme">${esc(pp.wasMe)}</button>` : ''}</div>` : ''}
    ${dayOver(k || {set: {daily: 0}, today: {}}) ? `<p class="bubble soft">${esc(pp.limitReached)}</p>` : ''}
    ${first ? `<p class="bubble">${esc(pp.firstRun)}</p>` : ''}
    ${k && !first ? `<div class="row wrap grownacts">${k.sit.done ? `<button type="button" class="pill big2" id="play">${esc(pp.another)}</button><button type="button" class="pill big2" id="end">${esc(pp.endNow)}</button>` : `<button type="button" class="big" id="play">${esc(pp.backToGame)}</button><button type="button" class="quiet" id="end">${esc(pp.endNow)}</button>`}</div>` : ''}
    ${installCard(pp)}
    <div class="panel sharecard${installCard(pp) ? ' small' : ''}"><p><b>💌 ${esc(pp.shareCardTitle)}</b><br><span class="sharetext">${esc(pp.shareCardText)}</span></p><button type="button" class="pill sharebtn" id="share">${esc(pp.shareCardButton)}</button></div>
    <div class="panel"><h2>${esc(pp.kids)}</h2>${db.kids.length > 1 && k ? `<p class="fine">${esc(pp.tapKid)}</p>` : ''}
      ${db.kids.map(c => `<div class="kidcard${c === k ? ' on' : ''}"><div class="kidhead"><button type="button" class="kidpick" data-pick="${c.id}" aria-pressed="${c === k}"><span class="av">${esc(c.av)}</span><span><b>${esc(c.name || '…')}</b><small>${esc(fill(pp.years, {n: c.age}))} · ${esc(LANGS[c.lang].name)}</small>${c === k && db.kids.length > 1 ? `<small class="sel">✓ ${esc(pp.shownBelow)}</small>` : ''}</span></button>
        <button type="button" class="pill edit" data-edit="${c.id}" aria-label="Edit">✏️</button></div>
        <div class="kidfoot"><details><summary>${esc(pp.progressShort)}</summary><p class="fine">${esc(fill(pp.today, {n: minutesToday(c)}))} · ⭐ ${c.stars} · ${esc(fill(pp.toSpend, {n: Shop.wallet(c)}))}</p>${unlockLog(c, pp)}<ul>${progress(c)}</ul></details>${db.kids.length > 1 ? `<button type="button" class="pill play" data-switch="${c.id}">▶ ${esc(fill(pp.switchTo, {name: c.name || c.av}))}</button>` : ''}</div></div>`).join('')}
      <button type="button" class="pill addkid" id="add">＋ ${esc(pp.addKid)}</button></div>
    ${k ? `<h3 class="divider">${esc(fill(pp.settingsFor, {name: k.name || k.av}))}</h3>
    ${sec('play', pp.playPace, [fill(pp.sumRounds, {r: s.rounds}), fill(pp.sumSit, {n: s.sitMax}), (s.daily ? fill(pp.sumDaily, {n: s.daily}) : pp.sumNoLimit) + (over ? ' ⚠️ ' + pp.sumOver : ''), s.autoNext ? pp.sumAuto : '', s.slow ? pp.sumSlow : ''].filter(Boolean).join(' · '), `
      <p class="fine">${s.auto ? esc(fill(pp.ageDefaults, {n: k.age, r: s.rounds, d: s.daily})) : ''}</p>
      ${k.age < 2 ? `<p class="bubble soft">${esc(pp.under2)}</p>` : ''}
      <p class="optlabel">${esc(pp.rounds)}</p><div class="row wrap opts">${[2, 4, 6, 8, 10, 12].map(r => opt('rounds', r, String(r), s.rounds)).join('')}</div><p class="fine">${esc(fill(pp.aboutMin, {n: Math.round(s.rounds * 2.5)}))}</p>
      <p class="optlabel">${esc(pp.longestSit)}</p><div class="row wrap opts">${[10, 15, 20, 30, 40, 60].map(m => opt('sitMax', m, fill(pp.min, {n: m}), s.sitMax)).join('')}</div><p class="fine">${esc(fill(pp.sittingMax, {n: s.sitMax}))}</p>
      <p class="optlabel">${esc(pp.daily)}</p><div class="row wrap opts">${[...dailyMain, ...(showMore || dailyMore.includes(s.daily) ? dailyMore : [])].map(m => opt('daily', m, m ? fill(pp.min, {n: m}) : pp.off, s.daily)).join('')}${showMore || dailyMore.includes(s.daily) ? '' : `<button type="button" class="pill quietpill" id="more">${esc(pp.more)}</button>`}</div>${over ? `<p class="fine">${esc(pp.dailyNote)}</p>` : ''}
      <p class="optlabel">${esc(pp.breaksLabel)}</p>${yesno('breaks', pp.breaks, '', 'kid', s.breaks)}${yesno('autoNext', fill(pp.autoNext, {n: breakMin(k)}), '', 'kid', s.autoNext)}<p class="optlabel">${esc(pp.paceLabel)}</p>${yesno('slow', pp.slower, pp.slowerHelp, 'kid', s.slow)}
      <p class="optlabel"></p><button type="button" class="pill" id="reset">${esc(pp.resetTodayLong)}</button>`)}
    ${sec('meals', pp.mealsBed, [onOff(s.meal, pp.sumMealOn, pp.sumMealOff), s.bed ? fill(pp.sumBed, {t: hourText(s.bed)}) : pp.sumNoBed].join(' · '), `
      ${yesno('meal', pp.mealtime, pp.mealtimeHelp, 'kid', s.meal)}
      ${s.meal ? `<p class="optlabel">${esc(pp.mealStep)}</p><div class="row wrap opts">${[1, 2, 3].map(n => opt('mealStep', n, pp['step' + n], s.mealStep)).join('')}</div><p class="fine">${esc(pp.mealStepHelp)}</p>` : ''}
      <p class="optlabel">🌙 ${esc(pp.bed)}</p><div class="row wrap opts">${BEDS.map(h => `<button type="button" class="pill${(s.bed || 0) === h ? ' on' : ''}" data-bed="${h}">${esc(h ? hourText(h) : pp.bedNone)}</button>`).join('')}</div><p class="fine">${esc(s.bed ? fill(pp.bedNote, {t: hourText(s.bed - 1)}) : pp.bedOff)}</p>`)}
    ${sec('rewards', pp.rewardsFest, [onOff(s.scores, pp.sumStars, pp.sumNoStars), onOff(s.fest !== false, pp.sumFest, pp.sumNoFest)].join(' · '), `
      ${yesno('scores', pp.scores, '', 'kid', s.scores)}${yesno('fest', pp.festivals, pp.festivalsHelp, 'kid', s.fest !== false)}`)}
    <h3 class="divider">${esc(pp.forEveryone)}</h3>
    ${sec('voice', pp.voiceSound, [onOff(g.voice, pp.sumVoice, pp.sumNoVoice), onOff(g.sound, pp.sumSound, pp.sumNoSound)].join(' · '), `
      ${yesno('voice', pp.voice, '', 'all', g.voice)}${yesno('sound', pp.sound, '', 'all', g.sound)}
      ${window.CLIPS ? `<div class="row">${yesno('clips', pp.clips, pp.clipsHelp, 'all', g.clips !== false)}${LANG_ORDER.filter(c => Object.keys(CLIPS[c] || {}).length).map(c => `<button type="button" class="pill" data-rec="${c}" aria-label="${esc(pp.test + ': ' + pp.clips + ', ' + LANGS[c].name)}">▶ ${esc(LANGS[c].name)}</button>`).join('')}</div>` : ''}
      <div id="voices">${voicePanel(pp)}</div>`)}
    ${sec('region', pp.region, `${REGIONS[region()].flag} ${REGIONS[region()].name}`, `<p class="fine">${esc(pp.regionHelp)}</p><div class="row wrap">${REGION_ORDER.map(r => `<button type="button" class="pill${r === region() ? ' on' : ''}" data-region="${r}">${REGIONS[r].flag} ${esc(REGIONS[r].name)}</button>`).join('')}</div>`)}
    ${sec('tips', pp.tips, '', `<ul class="tips">${T().tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`)}
    ${sec('help', pp.helpMore, '', `<div class="row wrap"><button type="button" class="pill" id="guide">📖 ${esc(pp.guideShow)}</button><button type="button" class="pill" id="move">📲 ${esc(pp.move)}</button><a class="pill" href="privacy.html">🔐 ${esc(pp.privacy)}</a><button type="button" class="pill" id="about">ℹ️ ${esc((ABOUT[kid()?.lang] || ABOUT.en).button)}</button></div>
      <p class="fine">${esc(fill(pp.version, {v: CONFIG.version, d: CONFIG.date ? dateText(CONFIG.date) : ''}))}</p>${db.movedFrom ? `<p class="fine">${esc(fill(pp.movedHere, {d: dateText(db.movedFrom)}))}</p>` : ''}`)}
    ${first ? `<button type="button" class="big" id="play">${esc(pp.done)}</button>` : ''}` : ''}</section>`, 'grownups');
  $$('details.sec').forEach(d => d.addEventListener('toggle', () => { d.open ? openSecs.add(d.dataset.sec) : openSecs.delete(d.dataset.sec); }));
  $('#more')?.addEventListener('click', () => { showMore = true; again(); });
  const again = () => { const y = scrollY; parent(first); scrollTo(0, y); };
  $('#out')?.addEventListener('click', route);
  $('#add').onclick = () => editKid(newKid(), true);
  $$('[data-pick]').forEach(b => b.onclick = () => { db.now = b.dataset.pick; save(); applySettings(); again(); });
  $$('[data-edit]').forEach(b => b.onclick = () => editKid(db.kids.find(c => c.id === b.dataset.edit)));
  // a ladder's level check runs again the next time that child opens it
  if (db.pinFailsSeen) { delete db.pinFailsSeen; save(); } // shown once
  $('#wasme')?.addEventListener('click', () => { delete db.pinResets; flushSave(); $('#resets').hidden = true; });
  $('#noreset')?.addEventListener('click', e => { delete db.pinAsk; flushSave(); e.target.parentNode.hidden = true; });
  $$('[data-recheck]').forEach(b => b.onclick = () => { const c = db.kids.find(x => x.id === b.dataset.recheck); c.games[b.dataset.game || 'english'].placed = false; save(); b.disabled = true; b.textContent = '✓'; });
  // only a grown-up switches who is playing, so a child can't move to a sibling's profile to get more time
  $$('[data-switch]').forEach(b => b.onclick = () => { db.now = b.dataset.switch; save(); applySettings(); home(); });
  $$('[data-kid]').forEach(b => b.onclick = () => { s[b.dataset.kid] = +b.dataset.val; s.auto = false; save(); applySettings(); again(); });
  $$('[data-bed]').forEach(b => b.onclick = () => { s.bed = +b.dataset.bed; delete k.late; save(); again(); }); // not a limit that follows the age, so the age limits still do
  $$('[data-kidflag]').forEach(c => c.onchange = () => { s[c.dataset.kidflag] = c.checked; s.auto = false; save(); applySettings(); again(); }); // redrawn, so the section's title line and what it shows follow
  $$('[data-allflag]').forEach(c => c.onchange = () => { g[c.dataset.allflag] = c.checked; save(); applySettings(); again(); });
  wireVoices(pp); Voice.onVoices(() => { const box = $('#voices'); if (box && !box.contains(document.activeElement)) { box.innerHTML = voicePanel(pp); wireVoices(pp); } });
  $('#reset')?.addEventListener('click', () => { k.today = {d: today(), ms: 0}; k.sit = {done: 0, at: 0, start: 0}; save(); again(); });
  $('#play')?.addEventListener('click', () => { if (k) { db.now ??= k.id; kid().sit = {done: 0, at: 0, start: 0}; } if (db.kids.length > 1 && first) db.now = null; save(); route(); });
  $('#end')?.addEventListener('click', () => { kid().sit.done = ks().rounds; kid().sit.at = Date.now(); save(); rest(); });
  $('#off').onclick = offClick;
  $$('[data-region]').forEach(b => b.onclick = () => { db.set.region = b.dataset.region; db.set.regionPicked = true; save(); again(); });
  $('#guide')?.addEventListener('click', () => { guideLang = kid()?.lang === 'hi' ? 'hi' : 'en'; guide(again); });
  $('#move')?.addEventListener('click', () => moveScreen(again));
  $('#share')?.addEventListener('click', () => shareScreen(again)); wireInstall();
  $('#about')?.addEventListener('click', () => aboutScreen(again));
}
const AVATARS = ['🐯', '🐘', '🦚', '🐒', '🐰', '🦁', '🐼', '🐢', '🦋', '🐬'];
function editKid(k, isNew) {
  const pp = P(), ages = [1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
  show(`<form class="screen grown">${bar(`<button type="button" class="round" id="out">←</button>`)}<h1>${esc(isNew ? pp.addKid : k.name || pp.kids)}</h1><div class="panel">
    <label for="nm">${esc(pp.name)}</label><input id="nm" maxlength="16" autocomplete="off" value="${esc(k.name)}">
    <label for="say">${esc(pp.sayAs)}</label><div class="row"><input id="say" maxlength="24" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="${esc(pp.sayAsEg)}" value="${esc(k.say || '')}"><button type="button" class="pill" id="saytry">${esc(pp.sayTry)}</button></div>
    <p class="fine sayhelp" id="sayhelp">${esc(pp.sayAsHelp)}</p>
    <p>${esc(pp.age)}</p><div class="row wrap" id="age">${ages.map(a => `<button type="button" class="pill${a === k.age ? ' on' : ''}" data-a="${a}">${a}</button>`).join('')}</div>
    <p class="bubble soft" id="u2" ${k.age < 2 ? '' : 'hidden'}>${esc(pp.under2)}</p>
    <p>${esc(pp.lang)}</p><div class="row wrap" id="lg">${LANG_ORDER.map(c => `<button type="button" class="pill${c === k.lang ? ' on' : ''}" data-l="${c}">${esc(LANGS[c].name)}</button>`).join('')}</div>
    <p>${esc(pp.avatar)}</p><div class="row wrap" id="av">${AVATARS.map(a => `<button type="button" class="pill emo${a === k.av ? ' on' : ''}" data-v="${a}">${a}</button>`).join('')}</div>
    <button class="big">${esc(pp.save)}</button>${isNew ? '' : `<button type="button" class="quiet" id="rm">${esc(pp.remove)}</button>`}</div></form>`, 'grownups');
  const group = (id, attr, set) => $$(`#${id} button`).forEach(b => b.onclick = () => { $$(`#${id} button`).forEach(x => x.classList.remove('on')); b.classList.add('on'); set(b.dataset[attr]); });
  let age = k.age, lg = k.lang, av = k.av;
  group('age', 'a', v => { age = +v; $('#u2').hidden = age >= 2; }); group('lg', 'l', v => lg = v); group('av', 'v', v => av = v);
  // Hindi letters with an English voice would not be said: say so in place of the help, so it never fails quietly
  const sayCheck = () => { const bad = DEVA.test($('#say').value) && !/^hi/.test(LL(lg).voice[0]); $('#sayhelp').textContent = bad ? pp.sayAsDeva : pp.sayAsHelp; $('#sayhelp').classList.toggle('warn', bad); };
  $('#say').oninput = sayCheck; $$('#lg button').forEach(b => b.addEventListener('click', sayCheck)); sayCheck();
  // hear the greeting with the name as Mynu will say it, in the language picked above
  $('#saytry').onclick = () => { const nm = $('#nm').value.trim(), say = $('#say').value.trim(), codes = LL(lg).voice;
    const use = say && !(DEVA.test(say) && !/^hi/.test(codes[0])) ? say : nm;
    Voice.say(use ? fill(LL(lg).t.hello, {name: use}) : LL(lg).t.helloNoName, codes, null, true); };
  $('#out').onclick = () => parent(!db.kids.length);
  $('form').onsubmit = e => {
    e.preventDefault(); k.name = $('#nm').value.trim(); k.lang = lg; k.av = av; const say = $('#say').value.trim(); if (say) k.say = say; else delete k.say;
    if (age !== k.age || isNew) { k.age = age; if (k.set.auto) k.set = {...kidDefaults(age), ...(k.set.bed && {bed: k.set.bed})}; } // limits follow the age until a grown-up changes them
    if (isNew) { db.kids.push(k); db.now = k.id; }
    flushSave(); applySettings(); parent(false);
  };
  $('#rm')?.addEventListener('click', e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = pp.sureRemove; return; }
    db.kids = db.kids.filter(x => x !== k); if (db.now === k.id) db.now = db.kids[0]?.id || null; flushSave(); parent(!db.kids.length); });
}

/* ---------- offline copy and updates, as in Code Bench ---------- */
let offline = {s: 'none'};
const offText = () => { const pp = lang().t.p; return {saved: pp.saved, saving: fill(pp.saving, {n: Math.floor((offline.part || 0) * 100)}), update: pp.update, na: pp.na, none: pp.checking, failed: pp.unsaved}[offline.s]; };
const showOff = o => { offline = {...offline, ...o}; const e = $('#off'); if (e) { e.textContent = offText(); e.dataset.s = offline.s; } };
// A new version goes live only on a screen where nothing is being played
// Updates go live by themselves only on a quiet screen: the home screen, the child picker, a break or the end of the day.
// Never during a question, a shop visit, the grown-ups area or a meal pause.
let quiet = '';
const settle = kind => { quiet = kind; if (moveReady) return handOver(); autoUpdate(); };
function autoUpdate() { if (quiet && offline.s === 'update' && offline.reg?.waiting) setTimeout(() => { if (quiet) applyUpdate(); }, 300); }
function applyUpdate() { if (offline.s === 'update' && offline.reg?.waiting) { flushSave(); offline.reg.waiting.postMessage('update'); } }
function offClick() { if (offline.s === 'update') applyUpdate(); if (offline.s === 'failed') { showOff({s: 'saving', part: 0}); offline.retry?.(); } }
if (window.NATIVE_APP) offline.s = 'saved'; // the iPhone and Android apps carry every file inside them (see app/native/native.js)
else if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  const sw = navigator.serviceWorker; let had = !!sw.controller;
  sw.addEventListener('message', ({data}) => {
    if (data.t === 'saving' && !['failed', 'saved', 'update'].includes(offline.s)) showOff({s: 'saving', part: data.part});
    if (data.t === 'saved' && offline.s !== 'update') showOff({s: 'saved'});
    if (data.t === 'unsaved' && offline.s !== 'update') showOff({s: 'failed'});
  });
  sw.addEventListener('controllerchange', () => { if (had) { flushSave(); location.reload(); } had = true; });
  let seen;
  offline.retry = () => sw.register('sw.js').then(reg => {
    if (reg.active) reg.active.postMessage('check');
    if (reg === seen) return; seen = reg;
    // a version that finished saving goes live by itself: now if a child is resting, otherwise at the next quiet screen
    const waiting = () => { if (reg.waiting && reg.active) { offline.reg = reg; showOff({s: 'update'}); if (quiet === 'rest') autoUpdate(); } };
    // a version saved last time goes live as the app opens, before anyone starts playing
    if (reg.waiting && reg.active) { offline.reg = reg; offline.s = 'update'; if (!app.querySelector('.play')) applyUpdate(); }
    reg.addEventListener('updatefound', () => { const w = reg.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed') waiting(); if (w.state === 'redundant' && !reg.active) showOff({s: 'failed'}); }); });
  }).catch(() => showOff({s: 'na'}));
  try { offline.retry(); } catch { offline.s = 'na'; }
  // a phone can keep the game open for days: look for a new version when it comes back to the screen, and every hour
  const look = () => { if (navigator.onLine !== false) seen?.update().catch(() => {}); };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { look(); if (quiet) autoUpdate(); } });
  setInterval(look, 60 * 60000);
  navigator.storage?.persist?.().catch(() => {});
} else offline.s = 'na';

// No pinch zoom, double-tap zoom or long-press menus while playing
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('contextmenu', e => { if (!e.target.closest('input')) e.preventDefault(); });

/* ---------- a new address (mynu.in): the old one hands everything over by itself ----------
   On the old address, once the new one answers, the next quiet screen opens the new address with
   every child, the PIN hash and the region in the part of the link after #, which never leaves the phone.
   The new address adds it like a moved file, removes it from the link, and plays on from there. */
const pack = s => { const b = new TextEncoder().encode(s); let x = ''; for (let i = 0; i < b.length; i += 8192) x += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(x).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unpack = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
let moveReady = false;
function handOver() {
  if (!moveReady || !quiet) return;
  flushSave();
  location.replace(CONFIG.home + (db.kids.length ? '#from=' + pack(JSON.stringify({file: Move.save(db), region: db.set.regionPicked ? db.set.region : null})) : ''));
}
if (CONFIG.home && CONFIG.old && location.hostname === CONFIG.old) {
  // the new address is ready when it serves the game; until then nothing changes here
  const ask = () => fetch(CONFIG.home + 'config.js', {cache: 'no-store', mode: 'cors'}).then(r => r.ok ? r.text() : '').then(t => { if (t.includes('window.CONFIG')) { moveReady = true; handOver(); } }).catch(() => {});
  ask(); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !moveReady) ask(); });
}
if (CONFIG.home && location.href.startsWith(CONFIG.home) && location.hash.startsWith('#from=')) {
  const raw = location.hash.slice(6); history.replaceState(null, '', location.pathname + location.search);
  let from = ''; try { from = new URL(document.referrer).hostname; } catch {}
  // only from the old address, or onto a phone with nobody on it yet
  if (from === CONFIG.old || !db.kids.length) try {
    const d = JSON.parse(unpack(raw)), got = Move.read(d.file, GAMES, LANG_ORDER, today());
    // anyone can make such a link, so one that didn't come from the old address brings progress only: no PIN and no play limits
    if (!got.bad && from !== CONFIG.old) { got.pin = null; got.set = null; got.kids.forEach(k => { k.set = {}; }); }
    if (!got.bad) {
      got.kids.forEach(Shop.upgrade); Move.merge(db, got, kidDefaults); db.kids.forEach(Garden.upgrade);
      if (!db.set.regionPicked && REGIONS[d.region]) { db.set.region = d.region; db.set.regionPicked = true; }
      if (got.set && !db.movedFrom) Object.assign(db.set, got.set);
      db.guideSeen = true; db.movedFrom = new Date().toISOString().slice(0, 10); flushSave(); applySettings();
    }
  } catch {}
}

route();
window.__mynu = {db: () => db, route, parent, rest, guide, moveScreen, shareScreen, aboutScreen, shop, shopItem, garden, dress, rangoli, rhymes, stories, stickers, home, dayDone, stickerPick, seedChoose}; // for the tests
}

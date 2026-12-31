// Speaking and sounds. Speech uses the phone's own voices, which work offline on iPhone and Android.
// Sounds are made on the fly with Web Audio, so there are no sound files to download.
{
let voices = [], unlocked = false, ac, opts = {voice: true, sound: true, rate: 1, pick: {}}, changed = () => {};
const load = () => { try { voices = speechSynthesis.getVoices() || []; } catch { voices = []; } };
try { load(); speechSynthesis.addEventListener?.('voiceschanged', () => { load(); changed(); }); } catch {}
const norm = s => (s || '').replace('_', '-').toLowerCase();
const fam = codes => norm(codes[0]).slice(0, 2); // 'en' or 'hi': a grown-up's pick is kept per language
// How natural a voice sounds. iPhones and Macs mark their better voices Enhanced or Premium; Windows and Edge say Natural.
// The joke voices on Apple phones (Bubbles, Zarvox ...) and the old robotic ones (Eddy, Grandma ...) come last.
const ODD = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|junior|ralph|fred|kathy|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)(\b|$)/i;
function quality(v) {
  const id = (v.voiceURI || '') + ' ' + v.name;
  if (ODD.test(v.name)) return 0;
  if (/premium/i.test(id)) return 4;
  if (/enhanced|siri|natural|neural|wavenet/i.test(id)) return 3;
  if (/google/i.test(id)) return 2;
  return 1;
}
// Voices for a language, best first: the accent asked for first (Indian English before British before American,
// or the region's order), then one that works offline, then the most natural, then a gentle-sounding name we know
function ranked(codes) {
  if (!voices.length) load();
  const want = codes.map(norm), f = fam(codes), at = v => { const l = norm(v.lang), i = want.findIndex(c => l === c || (c.length === 2 && l.startsWith(c + '-'))); return i < 0 ? want.length : i; };
  return voices.filter(v => norm(v.lang).slice(0, 2) === f).map(v => ({v, at: at(v), q: quality(v), local: v.localService !== false, nice: /female|lekha|veena|kanya|neel|rishi|isha|sangeeta|google/i.test(v.name)}))
    .sort((a, b) => a.at - b.at || b.local - a.local || b.q - a.q || b.nice - a.nice);
}
// The voice to use: the one a grown-up picked on this phone, if it is still here, or else the best one
function voiceFor(codes, auto) {
  const list = ranked(codes); if (!list.length) return null;
  const picked = !auto && opts.pick[fam(codes)] && list.find(x => x.v.voiceURI === opts.pick[fam(codes)]);
  if (picked) return picked.v;
  return list[0].at < codes.length ? list[0].v : null;
}
// iPhones only allow sound after a touch. The first touch anywhere plays a silent sound and a silent word.
function unlock() {
  if (unlocked) return; unlocked = true;
  try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume?.(); const b = ac.createBuffer(1, 1, 22050), s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(0); } catch {}
  try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch {}
}
addEventListener('pointerdown', unlock, {capture: true});
addEventListener('touchend', unlock, {capture: true});
let gen = 0, talking = () => {};
// Say something. Anything still being said stops first, so taps never pile up.
function say(text, codes, onend, tried) {
  if (!opts.voice || !text || !('speechSynthesis' in window)) { onend?.(); return false; }
  // Some Android phones list no voices at all and still speak: then let the phone choose by language
  const v = tried?.voiceURI ? tried : voiceFor(codes);
  if (!v && voices.length) { onend?.(); return false; }
  const my = ++gen;
  try {
    // Safari drops a new word said straight after cancel(), so wait a moment when something was playing
    const busy = speechSynthesis.speaking || speechSynthesis.pending;
    if (busy) speechSynthesis.cancel();
    const go = () => {
      if (my !== gen) return;
      const u = new SpeechSynthesisUtterance(text);
      // a little higher for a bird; the more natural voices need less, or they sound squeaky
      if (v) u.voice = v; u.lang = v ? v.lang : codes[0]; u.rate = .92 * opts.rate; u.pitch = v && quality(v) >= 3 ? 1.05 : 1.15; u.volume = 1;
      u.onstart = () => talking(true); u.onend = () => { if (my === gen) { talking(false); onend?.(); } };
      u.onerror = e => {
        if (my !== gen) return;
        // a picked voice that needs the internet, or was removed, fails: say it again once with the best voice that works offline
        if (!tried && v && !/interrupted|canceled/.test(e?.error || '')) { const w = voiceFor(codes, true); if (w && w !== v) { gen--; return say(text, codes, onend, w); } }
        talking(false); onend?.();
      };
      speechSynthesis.speak(u);
      speechSynthesis.resume?.(); // Chrome on Android can start paused
    };
    busy ? setTimeout(go, 120) : go();
  } catch { onend?.(); return false; }
  return true;
}
const hush = () => { gen++; try { speechSynthesis.cancel(); } catch {} talking(false); };
function tone(notes, type = 'sine', vol = .12) {
  if (!opts.sound) return;
  try {
    ac ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    let t = ac.currentTime + .01;
    for (const [f, d] of notes) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0008, t + d);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .02); t += d * .7;
    }
  } catch {}
}
// Sargam on a gentle marimba-like tone: Sa Re Ga Ma Pa Dha Ni Sa
const SARGAM = [261.6, 293.7, 329.6, 349.2, 392, 440, 493.9, 523.3];
window.Voice = {
  say, hush, voiceFor, has: codes => !!voiceFor(codes, true), set: o => Object.assign(opts, o), onTalk: f => talking = f,
  // for the grown-ups area: every voice for a language, best first, and a word when the voices on the phone change
  list: codes => ranked(codes).map(x => ({uri: x.v.voiceURI, name: x.v.name, lang: x.v.lang, local: x.local, q: x.q, fits: x.at < codes.length})),
  best: codes => { const v = voiceFor(codes, true); return v && {uri: v.voiceURI, name: v.name, q: quality(v), local: v.localService !== false}; },
  onVoices: f => changed = f,
  yay: () => tone([[523, .22], [659, .22], [784, .38]]),
  big: () => tone([[523, .18], [659, .18], [784, .18], [1047, .5]]),
  soft: () => tone([[262, .28], [233, .32]], 'sine', .06),
  tick: () => tone([[880, .1]], 'triangle', .05),
  pop: () => tone([[660, .08], [990, .12]], 'triangle', .08),
  note: i => tone([[SARGAM[i], .6]], 'triangle', .14),
  lullaby: () => tone([[392, .7], [330, .7], [349, .7], [262, 1.2]], 'sine', .05),
};
}

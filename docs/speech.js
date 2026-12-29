// Speaking and sounds. Speech uses the phone's own voices, which work offline on iPhone and Android.
// Sounds are made on the fly with Web Audio, so there are no sound files to download.
{
let voices = [], unlocked = false, ac, opts = {voice: true, sound: true, rate: 1};
const load = () => { try { voices = speechSynthesis.getVoices() || []; } catch { voices = []; } };
try { load(); speechSynthesis.addEventListener?.('voiceschanged', load); } catch {}
const norm = s => (s || '').replace('_', '-').toLowerCase();
// Best voice for a language: an exact match first, a local (offline) one before a network one
function voiceFor(codes) {
  if (!voices.length) load();
  for (const code of codes) {
    const c = norm(code), list = voices.filter(v => norm(v.lang) === c || (c.length === 2 && norm(v.lang).startsWith(c + '-')));
    if (list.length) return list.find(v => v.localService && /female|lekha|veena|kanya|neel|rishi|google/i.test(v.name)) || list.find(v => v.localService) || list[0];
  }
  return null;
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
function say(text, codes, onend) {
  if (!opts.voice || !text || !('speechSynthesis' in window)) { onend?.(); return false; }
  // Some Android phones list no voices at all and still speak: then let the phone choose by language
  const v = voiceFor(codes);
  if (!v && voices.length) { onend?.(); return false; }
  const my = ++gen;
  try {
    // Safari drops a new word said straight after cancel(), so wait a moment when something was playing
    const busy = speechSynthesis.speaking || speechSynthesis.pending;
    if (busy) speechSynthesis.cancel();
    const go = () => {
      if (my !== gen) return;
      const u = new SpeechSynthesisUtterance(text);
      if (v) u.voice = v; u.lang = v ? v.lang : codes[0]; u.rate = .92 * opts.rate; u.pitch = 1.15; u.volume = 1;
      u.onstart = () => talking(true); u.onend = u.onerror = () => { if (my === gen) { talking(false); onend?.(); } };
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
  say, hush, voiceFor, has: codes => !!voiceFor(codes), set: o => Object.assign(opts, o), onTalk: f => talking = f,
  yay: () => tone([[523, .22], [659, .22], [784, .38]]),
  big: () => tone([[523, .18], [659, .18], [784, .18], [1047, .5]]),
  soft: () => tone([[262, .28], [233, .32]], 'sine', .06),
  tick: () => tone([[880, .1]], 'triangle', .05),
  pop: () => tone([[660, .08], [990, .12]], 'triangle', .08),
  note: i => tone([[SARGAM[i], .6]], 'triangle', .14),
  lullaby: () => tone([[392, .7], [330, .7], [349, .7], [262, 1.2]], 'sine', .05),
};
}

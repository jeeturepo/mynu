// Speaking and sounds. Mynu's fixed lines between games (hello, the garden, the shop, mealtime, rest ...) are recordings saved with the game
// (voice/, made by voice/make.py); everything else uses the phone's own voices. Both work offline on iPhone and Android.
// Sounds are made on the fly with Web Audio, so there are no sound files for them.
{
let voices = [], unlocked = false, ac, opts = {voice: true, sound: true, rate: 1, pick: {}}, changed = () => {};
// iPhones mute web audio (Mynu's recordings and the game's tones) when the silent switch is on, but not the phone's voice.
// Asking for 'playback' makes the recordings sound like the phone's voice always did (Safari 17 and later).
// An older iPhone can't ask, so there Mynu keeps to the phone's voice and the recordings stay unused.
const IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const playback = () => { try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch {} };
const clipsMuted = IOS && !('audioSession' in navigator);
playback();
// the voice each language started with, kept until the game opens again, so Mynu never changes voice in the middle of play;
// and picked voices that failed offline, skipped for the rest of the visit unless a grown-up picks one again
const kept = {}, failed = new Set();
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
  // Indian and British English say "zed" and a clear "t" like Indian schools, so for India they count as one accent and the more natural voice wins
  const want = codes.map(norm), f = fam(codes), one = want[0] === 'en-in' && want[1] === 'en-gb', at = v => { const l = norm(v.lang), i = want.findIndex(c => l === c || (c.length === 2 && l.startsWith(c + '-'))); return i < 0 ? want.length : one && i === 1 ? 0 : i; },
    first = v => norm(v.lang) === want[0];
  return voices.filter(v => norm(v.lang).slice(0, 2) === f).map(v => ({v, at: at(v), q: quality(v), local: v.localService !== false, nice: /female|lekha|veena|kanya|isha|sangeeta|google/i.test(v.name)}))
    .sort((a, b) => a.at - b.at || b.local - a.local || b.q - a.q || first(b.v) - first(a.v) || b.nice - a.nice);
}
// The voice to use: the one a grown-up picked on this phone, if it is still here, or else the best one
function voiceFor(codes, auto) {
  const list = ranked(codes), f = fam(codes); if (!list.length) return null;
  const picked = !auto && opts.pick[f] && !failed.has(opts.pick[f]) && list.find(x => x.v.voiceURI === opts.pick[f]);
  if (picked) return picked.v;
  const best = list.find(x => x.at < codes.length && x.q > 0) || list.find(x => x.at < codes.length);
  if (!best) return null;
  // the same voice for the whole visit, unless it is gone; a newly downloaded voice is used from the next visit
  // phones rebuild their voice list when a voice is added, so a voice is known by its address, not by the object
  const id = v => v.voiceURI || v.name + v.lang, k = f + codes.join(), held = kept[k] && list.find(x => id(x.v) === kept[k]);
  if (held) return held.v;
  kept[k] = id(best.v); return best.v;
}
// iPhones only allow sound after a touch. The first touch anywhere plays a silent sound and a silent word.
function unlock() {
  playback();
  if (unlocked) return; unlocked = true;
  try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume?.(); const b = ac.createBuffer(1, 1, 22050), s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(0); } catch {}
  try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch {}
  for (const lc in CLIPS) pack(lc).catch(() => {}); // the recordings are ready before Mynu's first line
}
addEventListener('pointerdown', unlock, {capture: true});
addEventListener('touchend', unlock, {capture: true});
addEventListener('pointerdown', () => { if (ac && ac.state !== 'running') try { playback(); ac.resume(); } catch {} }, {capture: true});
let gen = 0, talking = () => {};
// ---------- recordings ----------
// A sentence's short name, the same as voice/lines.mjs gives it (FNV-1a)
const clipName = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
const sentences = s => s.trim().replace(/\s+/g, ' ').split(/(?<=[.!?।])\s+/).filter(Boolean);
const CLIPS = window.CLIPS || {}, have = {}; for (const lc in CLIPS) have[lc] = new Set(Object.keys(CLIPS[lc]));
// each language's recordings are one file (voice/en.bin), kept for the visit; a sentence is cut out of it and decoded when needed
const packs = new Map();
const pack = lc => { if (!packs.has(lc)) packs.set(lc, fetch(`voice/${lc}.bin`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).catch(e => { packs.delete(lc); throw e; })); return packs.get(lc); };
const fetchClip = (lc, n) => pack(lc).then(b => { const [at, len] = CLIPS[lc][n]; return b.slice(at, at + len); });
const decode = buf => new Promise((ok, no) => { try { const p = ac.decodeAudioData(buf, ok, no); p?.catch?.(no); } catch (e) { no(e); } });
const playing = new Set(); // every recording that is sounding now, so a new line or a hush stops them all
const stopClips = () => { for (const s of playing) { try { s.onended = null; s.stop(); } catch {} } playing.clear(); };
// Play the recordings of every sentence, one after another. If one can't be played, the phone's voice says the rest.
function playClips(list, lc, codes, onend) {
  const my = ++gen; let i = 0, over = false, wait;
  stopClips(); try { speechSynthesis.cancel(); } catch {}
  playback(); try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume?.(); } catch {}
  const rest = () => { if (over || my !== gen) return; over = true; clearTimeout(wait); tts(list.slice(i).join(' '), codes, onend); };
  const next = () => {
    if (over || my !== gen) return;
    if (i >= list.length) { over = true; talking(false); onend?.(); return; }
    wait = setTimeout(rest, 2500); // a file that takes too long: the phone's voice says the rest
    fetchClip(lc, clipName(list[i])).then(decode).then(buf => {
      if (over || my !== gen) return;
      if (!ac || ac.state !== 'running') throw new Error('no sound yet');
      clearTimeout(wait);
      // played as recorded, also in slow mode: slowing a recording would make Mynu's voice deeper. Slow mode leaves longer gaps instead.
      const s = ac.createBufferSource(); s.buffer = buf; s.connect(ac.destination);
      let done = false; const fin = () => { if (done) return; done = true; clearTimeout(dog); playing.delete(s); i++; if (my === gen) setTimeout(next, i < list.length ? (opts.rate < 1 ? 400 : 160) : 0); };
      const dog = setTimeout(fin, buf.duration * 1000 + 1500);
      s.onended = fin; playing.add(s); talking(true); s.start();
    }).catch(rest);
  };
  next();
  return true;
}
// Say something. Anything still being said stops first, so taps never pile up.
// A recording is used only when every sentence has one, so one line is never said in two voices.
// plain: always the phone's voice, for what Mynu says inside a game, so a round is heard in one voice
function say(text, codes, onend, plain) {
  if (!opts.voice || !text) { onend?.(); return false; }
  const lc = fam(codes), list = sentences(text);
  if (!plain && opts.clips !== false && !clipsMuted && have[lc] && list.length && list.every(x => have[lc].has(clipName(x)))) return playClips(list, lc, codes, onend);
  return tts(text, codes, onend);
}
function tts(text, codes, onend, tried) {
  // whatever was being said is replaced, also when nothing new can be said, so an old line never sounds or calls back late
  stopClips(); gen++;
  const quiet = () => { try { speechSynthesis.cancel(); } catch {} talking(false); onend?.(); return false; };
  if (!opts.voice || !text || !('speechSynthesis' in window)) return quiet();
  // Some Android phones list no voices at all and still speak: then let the phone choose by language
  const v = tried?.voiceURI ? tried : voiceFor(codes);
  if (!v && voices.length) return quiet();
  const my = ++gen;
  try {
    // Safari drops a new word said straight after cancel(), so wait a moment when something was playing
    const busy = speechSynthesis.speaking || speechSynthesis.pending;
    if (busy) speechSynthesis.cancel();
    const go = () => {
      if (my !== gen) return;
      const u = new SpeechSynthesisUtterance(text), online = v && v.localService === false, long = 130 * text.length / opts.rate;
      // a little higher for a bird; the more natural voices need less, or they sound squeaky
      if (v) u.voice = v; u.lang = v ? v.lang : codes[0]; u.rate = .92 * opts.rate; u.pitch = v && quality(v) >= 3 ? 1.05 : 1.15; u.volume = 1;
      let over = false, started = false, dog, wait;
      const stop = () => { over = true; clearTimeout(dog); clearTimeout(wait); };
      const end = () => { if (over) return; stop(); if (my === gen) { talking(false); onend?.(); } };
      // a picked voice that needs the internet and has none: say it again once with the best voice that works offline,
      // and keep to that voice for the rest of the visit, so there are no more gaps
      const fallback = mark => {
        if (tried || !v || my !== gen) return false;
        const w = voiceFor(codes, true); if (!w || w.voiceURI === v.voiceURI) return false;
        if (mark) failed.add(v.voiceURI); stop(); tts(text, codes, onend, w); return true;
      };
      // a voice that never says it has finished must not leave a game waiting: carry on after a generous time
      dog = setTimeout(end, 4000 + long);
      // an online voice that has not started after 4 seconds is taken as having no internet
      // (stopped first, so an error the cancel fires straight away is not taken as the end)
      if (online) wait = setTimeout(() => { if (started || over) return; stop(); try { speechSynthesis.cancel(); } catch {} over = false; fallback(true) || end(); }, 4000);
      u.onstart = () => { if (over || my !== gen) return; started = true; clearTimeout(wait); clearTimeout(dog); dog = setTimeout(end, 2000 + long); talking(true); };
      u.onend = end;
      u.onerror = e => {
        if (over) return;
        const err = e?.error || '';
        if (/interrupted|canceled|not-allowed|audio-busy/.test(err)) return end(); // not the voice's fault
        // no internet, or the voice was removed from the phone
        if (/network|synthesis|unavailable/.test(err) || navigator.onLine === false) { if (fallback(online)) return; }
        end();
      };
      try { speechSynthesis.speak(u); speechSynthesis.resume?.(); } catch { end(); } // Chrome on Android can start paused
    };
    busy ? setTimeout(() => { try { go(); } catch { if (my === gen) onend?.(); } }, 120) : go();
  } catch { onend?.(); return false; }
  return true;
}
const hush = () => { gen++; try { speechSynthesis.cancel(); } catch {} stopClips(); talking(false); };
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
  say, tts, hush, voiceFor, recorded: (text, codes) => { const lc = fam(codes); return !clipsMuted && !!have[lc] && sentences(text).every(x => have[lc].has(clipName(x))); }, has: codes => !!voiceFor(codes, true), set: o => { if (o.pick) for (const f of new Set([...Object.keys(o.pick), ...Object.keys(opts.pick)])) if (o.pick[f] !== opts.pick[f]) failed.delete(o.pick[f]); Object.assign(opts, o); },
  onTalk: f => talking = f,
  // the grown-ups area is a break in play: a newly downloaded voice can start now
  renew: () => { for (const k in kept) delete kept[k]; },
  // a picked voice that failed for want of the internet, and a way for a grown-up to try it again
  failed: uri => failed.has(uri), retry: uri => failed.delete(uri),
  // for the grown-ups area: every voice for a language, best first, and a word when the voices on the phone change
  list: codes => ranked(codes).map(x => ({uri: x.v.voiceURI, name: x.v.name, lang: x.v.lang, local: x.local, q: x.q, fits: x.at < codes.length})),
  best: codes => { const r = ranked(codes), x = r.find(x => x.at < codes.length && x.q > 0) || r[0], v = x?.v; return v && {uri: v.voiceURI, name: v.name, lang: v.lang, q: quality(v), local: v.localService !== false}; },
  onVoices: f => changed = f,
  yay: () => tone([[523, .22], [659, .22], [784, .38]]),
  big: () => tone([[523, .18], [659, .18], [784, .18], [1047, .5]]),
  soft: () => tone([[262, .28], [233, .32]], 'sine', .06),
  tick: () => tone([[880, .1]], 'triangle', .05),
  pop: () => tone([[660, .08], [990, .12]], 'triangle', .08),
  note: i => tone([[SARGAM[i], .6]], 'triangle', .14),
  // rhyme time (rhymes.js): a line's tune, quietly, as [sargam note 0-7, seconds]; and a soft clap
  hum: notes => tone(notes.map(([i, d]) => [SARGAM[i], d]), 'sine', .045),
  clap: () => tone([[1400, .05], [1050, .07]], 'triangle', .06),
  lullaby: () => tone([[392, .7], [330, .7], [349, .7], [262, 1.2]], 'sine', .05),
};
}

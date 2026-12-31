// Checks how the game picks a voice, with made-up voice lists like an iPhone's and an Android phone's.
// node test/voice.mjs
import fs from 'fs';
const code = fs.readFileSync(new URL('../shell/speech.js', import.meta.url), 'utf8');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } };
function phone(list, clips) {
  const said = [], played = [], g = {voices: list.map(v => ({localService: true, ...v, voiceURI: v.voiceURI || v.name}))};
  g.speechSynthesis = {getVoices: () => g.voices, speaking: false, pending: false, cancel() {}, resume() {}, addEventListener(t, f) { g.changed = f; },
    speak(u) { said.push(u); setTimeout(() => (u.voice && !u.voice.localService && g.offline ? u.onerror?.({error: 'network'}) : u.onend?.()), 0); }};
  g.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  g.window = g; g.addEventListener = () => {};
  if (clips) { // recordings: a pretend sound system that plays each file in 10 ms, and files that can be missing
    // each language's file holds sentence i as ten bytes of the value i
    g.CLIPS = Object.fromEntries(Object.entries(clips).map(([lc, names]) => [lc, Object.fromEntries(names.map((n, i) => [n, [i * 10, 10]]))])); g.missing = new Set();
    g.fetch = async url => g.missing.has(url) ? {ok: false, status: 404} : {ok: true, arrayBuffer: async () => { const b = new Uint8Array(500); for (let i = 0; i < 500; i++) b[i] = Math.floor(i / 10); return b.buffer; }};
    g.sounding = new Set(); g.dur = 10;
    g.AudioContext = class { constructor() { this.state = g.asleep ? 'suspended' : 'running'; this.destination = {}; } resume() {} decodeAudioData(b, ok) { ok({duration: g.dur / 1000, id: new Uint8Array(b)[0]}); }
      createBufferSource() { const s = {playbackRate: {value: 1}, connect() {}, start() { played.push(clips.en[s.buffer.id]); g.sounding.add(s); s.t = setTimeout(() => { g.sounding.delete(s); s.onended?.(); }, g.dur); }, stop() { clearTimeout(s.t); g.sounding.delete(s); }}; return s; } };
  }
  new Function(...Object.keys(g), code + '\nreturn window.Voice;').call(g, ...Object.values(g));
  return {V: g.window.Voice, said, played, g};
}
const EN = ['en-IN', 'en-GB', 'en-US', 'en'], HI = ['hi-IN', 'hi'];
// an iPhone with a plain Indian English voice, a downloaded Enhanced one, a Premium American one and the joke voices
const ios = phone([{name: 'Rishi', lang: 'en-IN', voiceURI: 'com.apple.voice.compact.en-IN.Rishi'}, {name: 'Bubbles', lang: 'en-US', voiceURI: 'com.apple.speech.synthesis.voice.Bubbles'},
  {name: 'Zoe (Premium)', lang: 'en-US', voiceURI: 'com.apple.voice.premium.en-US.Zoe'}, {name: 'Isha (Enhanced)', lang: 'en-IN', voiceURI: 'com.apple.voice.enhanced.en-IN.Isha'},
  {name: 'Lekha', lang: 'hi-IN', voiceURI: 'com.apple.voice.compact.hi-IN.Lekha'}, {name: 'Lekha (Enhanced)', lang: 'hi-IN', voiceURI: 'com.apple.voice.enhanced.hi-IN.Lekha'}, {name: 'Grandma (English (US))', lang: 'en-US'}]);
ok(ios.V.voiceFor(EN).name === 'Isha (Enhanced)', 'iPhone: Enhanced Indian English voice first, got ' + ios.V.voiceFor(EN).name);
ok(ios.V.voiceFor(HI).name === 'Lekha (Enhanced)', 'iPhone: Enhanced Hindi voice first');
ok(ios.V.voiceFor(['en-US', 'en-GB', 'en']).name === 'Zoe (Premium)', 'iPhone in the US: Premium American voice');
const L = ios.V.list(EN); ok(L.at(-1).q === 0 || L.slice(-2).every(v => v.q === 0), 'joke and old voices last: ' + L.map(v => v.name).join(', '));
ok(ios.V.best(EN).q === 3, 'best voice marked natural');
// a grown-up's pick wins, per language, and an unknown pick falls back to the best
ios.V.set({pick: {en: 'com.apple.voice.premium.en-US.Zoe'}});
ok(ios.V.voiceFor(EN).name === 'Zoe (Premium)', 'picked voice used');
ok(ios.V.voiceFor(HI).name === 'Lekha (Enhanced)', 'a pick for English leaves Hindi alone');
ios.V.set({pick: {en: 'gone'}}); ok(ios.V.voiceFor(EN).name === 'Isha (Enhanced)', 'a pick no longer on the phone falls back');
await new Promise(r => ios.V.say('Hello', EN, r)); ok(ios.said.at(-1).pitch === 1.05, 'natural voices are raised less');
// an Android phone: an offline voice before one that needs the internet; a picked online voice falls back when offline
const and = phone([{name: 'English (India) network', lang: 'en-IN', voiceURI: 'en-in-x-ene-network', localService: false}, {name: 'English (India)', lang: 'en-IN', voiceURI: 'en-in-x-ena-local'},
  {name: 'Hindi (India)', lang: 'hi_IN', voiceURI: 'hi-in-x-hia-local'}]);
ok(and.V.voiceFor(EN).voiceURI === 'en-in-x-ena-local', 'Android: offline voice first');
ok(and.V.voiceFor(HI).voiceURI === 'hi-in-x-hia-local', 'Android: hi_IN written with an underscore still found');
and.V.set({pick: {en: 'en-in-x-ene-network'}}); and.g.offline = true;
let ended = 0; await new Promise(r => and.V.say('Hello', EN, () => { ended++; r(); }));
ok(and.said.length === 2 && and.said[1].voice.voiceURI === 'en-in-x-ena-local' && ended === 1, 'offline: a picked online voice says it again with the offline voice, once');
// the same voice for the whole visit: a voice downloaded meanwhile is used next time
const k = phone([{name: 'Rishi', lang: 'en-IN'}]); ok(k.V.voiceFor(EN).name === 'Rishi', 'kept: first voice');
k.g.voices = [...k.g.voices.map(v => ({...v})), {name: 'Isha (Enhanced)', lang: 'en-IN', voiceURI: 'enh', localService: true}]; k.g.changed();
ok(k.V.voiceFor(EN).name === 'Rishi', 'kept: no change in the middle of play'); ok(k.V.best(EN).name === 'Isha (Enhanced)', 'grown-ups see the new best voice');
// for India, a natural British voice counts as the same accent and beats a plain Indian one; an American one does not
const gb = phone([{name: 'Rishi', lang: 'en-IN'}, {name: 'Serena (Premium)', lang: 'en-GB', voiceURI: 'com.apple.voice.premium.en-GB.Serena'}, {name: 'Ava (Premium)', lang: 'en-US', voiceURI: 'com.apple.voice.premium.en-US.Ava'}]);
ok(gb.V.voiceFor(EN).name === 'Serena (Premium)', 'India: British Premium before plain Indian');
const us = phone([{name: 'Rishi', lang: 'en-IN'}, {name: 'Ava (Premium)', lang: 'en-US', voiceURI: 'com.apple.voice.premium.en-US.Ava'}]);
ok(us.V.voiceFor(EN).name === 'Rishi', 'India: plain Indian before American Premium');
// a joke voice is never chosen by itself
const joke = phone([{name: 'Bubbles', lang: 'en-US'}, {name: 'Fred', lang: 'en-US'}, {name: 'Samantha', lang: 'en-US'}]);
ok(joke.V.voiceFor(['en-US', 'en']).name === 'Samantha', 'joke voices skipped');
// a picked online voice that failed offline is skipped until the phone is online again
await new Promise(r => and.V.say('Again', EN, r));
ok(and.said.length === 3 && and.said[2].voice.voiceURI === 'en-in-x-ena-local', 'offline: no second try of the failed voice');
// a voice that never says it finished still lets the game carry on
const mute = phone([{name: 'Rishi', lang: 'en-IN'}]); mute.g.speechSynthesis.speak = u => mute.said.push(u);
const t0 = Date.now(); await new Promise(r => mute.V.say('Hi', EN, r)); ok(Date.now() - t0 < 5000, 'watchdog: carries on');
// phones rebuild voice objects when the list changes: the kept voice is still kept
const fresh = phone([{name: 'Rishi', lang: 'en-IN', voiceURI: 'r'}]); fresh.V.voiceFor(EN);
fresh.g.voices = [{name: 'Rishi', lang: 'en-IN', voiceURI: 'r', localService: true}, {name: 'Isha (Enhanced)', lang: 'en-IN', voiceURI: 'enh', localService: true}]; fresh.g.changed();
ok(fresh.V.voiceFor(EN).voiceURI === 'r', 'kept by address when the list is rebuilt');
fresh.V.renew(); ok(fresh.V.voiceFor(EN).voiceURI === 'enh', 'the grown-ups area lets a new voice start');
// a phone whose speak() throws: the game hears "done" once
const thr = phone([{name: 'Rishi', lang: 'en-IN'}]); thr.g.speechSynthesis.speak = () => { throw new Error('x'); };
let n = 0; thr.V.say('Hi', EN, () => n++); await new Promise(r => setTimeout(r, 4300)); ok(n === 1, 'done once when speak throws, got ' + n);
// a late start after the watchdog never leaves Mynu talking
const late = phone([{name: 'Rishi', lang: 'en-IN'}]); let talk = null; late.V.onTalk(t => talk = t); late.g.speechSynthesis.speak = u => late.said.push(u);
await new Promise(r => late.V.say('Hi', EN, r)); late.said[0].onstart(); ok(talk !== true, 'no talking after the watchdog');
// applying settings again keeps a failed online voice skipped; picking it again tries it again
and.V.set({pick: {en: 'en-in-x-ene-network'}}); await new Promise(r => and.V.say('Three', EN, r));
ok(and.said.at(-1).voice.voiceURI === 'en-in-x-ena-local', 'same pick applied again: still skipped');
and.V.set({pick: {}}); and.V.set({pick: {en: 'en-in-x-ene-network'}}); ok(and.V.voiceFor(EN).voiceURI === 'en-in-x-ene-network', 'picked again: tried again');
// an error that is not the voice's fault does not drop a grown-up's pick
const na = phone([{name: 'Net', lang: 'en-IN', voiceURI: 'net', localService: false}, {name: 'Loc', lang: 'en-IN', voiceURI: 'loc'}]); na.V.set({pick: {en: 'net'}});
na.g.speechSynthesis.speak = u => { na.said.push(u); setTimeout(() => u.onerror({error: 'not-allowed'}), 0); };
await new Promise(r => na.V.say('Hi', EN, r)); ok(na.V.voiceFor(EN).voiceURI === 'net' && na.said.length === 1, 'not-allowed keeps the pick');
// an online voice that stays silent: after 4 seconds the offline voice says it, and is used from then on
const sil = phone([{name: 'Net', lang: 'en-IN', voiceURI: 'net', localService: false}, {name: 'Loc', lang: 'en-IN', voiceURI: 'loc'}]); sil.V.set({pick: {en: 'net'}});
sil.g.speechSynthesis.speak = u => { sil.said.push(u); if (u.voice.voiceURI === 'loc') setTimeout(() => u.onend(), 0); };
const t1 = Date.now(); await new Promise(r => sil.V.say('Hi', EN, r));
ok(sil.said.length === 2 && sil.said[1].voice.voiceURI === 'loc' && Date.now() - t1 < 4800, 'silent online voice: offline voice after 4 s');
ok(sil.V.voiceFor(EN).voiceURI === 'loc', 'silent online voice skipped afterwards');
// a cancel that reports an error straight away still gives one "done"
const cx = phone([{name: 'Net', lang: 'en-IN', voiceURI: 'net', localService: false}, {name: 'Loc', lang: 'en-IN', voiceURI: 'loc'}]); cx.V.set({pick: {en: 'net'}});
cx.g.speechSynthesis.speak = u => { cx.said.push(u); if (u.voice.voiceURI === 'loc') setTimeout(() => u.onend(), 0); };
cx.g.speechSynthesis.cancel = () => cx.said.at(-1)?.onerror?.({error: 'canceled'});
let m = 0; cx.V.say('Hi', EN, () => m++); await new Promise(r => setTimeout(r, 4400)); ok(m === 1 && cx.said.at(-1).voice.voiceURI === 'loc', 'immediate cancel error: done once, got ' + m);
ok(cx.V.failed('net') && (cx.V.retry('net'), !cx.V.failed('net')), 'a grown-up can try a failed voice again');
// recordings: a line whose every sentence is recorded plays them in order; anything else uses the phone's voice
const name = t => { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
const rec = phone([{name: 'Rishi', lang: 'en-IN'}], {en: [name('You did it!'), name('A new flower for your garden.'), name('Well done!')]});
await new Promise(r => rec.V.say('You did it! A new flower for your garden.', EN, r));
ok(rec.played.join() === [name('You did it!'), name('A new flower for your garden.')].join() && rec.said.length === 0, 'recorded sentences play in order: ' + rec.played);
await new Promise(r => rec.V.say('Well done! What is 3 plus 4?', EN, r)); ok(rec.said.at(-1)?.text === 'Well done! What is 3 plus 4?', 'a line with an unrecorded sentence is said by the phone, all of it');
ok(rec.V.recorded('Well done!', EN) && !rec.V.recorded('Well done!', HI), 'recordings are per language');
rec.V.set({clips: false}); const before = rec.played.length; await new Promise(r => rec.V.say('Well done!', EN, r)); ok(rec.played.length === before && rec.said.at(-1).text === 'Well done!', 'grown-ups can turn recordings off');
rec.V.set({clips: true});
// a missing file: the phone's voice says the rest, once
const mi = phone([{name: 'Rishi', lang: 'en-IN'}], {en: [name('You did it!'), name('A new flower for your garden.')]});
mi.g.missing.add('voice/en.bin'); let c = 0;
await new Promise(r => mi.V.say('You did it! A new flower for your garden.', EN, () => { c++; r(); })); await new Promise(r => setTimeout(r, 50));
ok(c === 1 && mi.played.length === 0 && mi.said.at(-1)?.text === 'You did it! A new flower for your garden.', 'file missing: the phone says it, done once (' + c + ')');
// before the first touch on an iPhone sound is asleep: the phone's voice is tried instead of silence
const zz = phone([{name: 'Rishi', lang: 'en-IN'}], {en: [name('Well done!')]}); zz.g.asleep = true;
await new Promise(r => zz.V.say('Well done!', EN, r)); ok(zz.played.length === 0 && zz.said.at(-1)?.text === 'Well done!', 'sound asleep: phone voice');
// hush stops a recording and no "done" comes after
const hu = phone([{name: 'Rishi', lang: 'en-IN'}], {en: [name('Yes!'), name('Well done!')]}); let d = 0;
hu.V.say('Yes! Well done!', EN, () => d++); await new Promise(r => setTimeout(r, 5)); hu.V.hush(); await new Promise(r => setTimeout(r, 300)); ok(d === 0 && hu.played.length <= 1, 'hush stops recordings');
// quick taps: a new line stops the recording that is still sounding, so sounds never pile up; hush stops everything
const tap = phone([{name: 'Rishi', lang: 'en-IN'}], {en: [name('Yes!'), name('Well done!'), name('Bye bye!')]}); tap.g.dur = 300;
tap.V.say('Yes!', EN); await new Promise(r => setTimeout(r, 30)); tap.V.say('Well done!', EN); await new Promise(r => setTimeout(r, 30)); tap.V.say('Bye bye!', EN);
await new Promise(r => setTimeout(r, 30)); ok(tap.g.sounding.size === 1, 'one recording at a time, got ' + tap.g.sounding.size);
tap.V.tts('Something else', EN); ok(tap.g.sounding.size === 0, "the phone's voice stops a recording");
tap.V.say('Yes! Well done!', EN); await new Promise(r => setTimeout(r, 30)); tap.V.hush(); ok(tap.g.sounding.size === 0, 'hush stops every recording');
// inside a game the phone's voice is used even for a recorded sentence
const pl = phone([{name: 'Rishi', lang: 'en-IN'}], {en: [name('Well done!')]}); await new Promise(r => pl.V.say('Well done!', EN, r, true)); ok(pl.played.length === 0 && pl.said.at(-1).text === 'Well done!', 'plain: phone voice');
// a line replaced while its file loads, on a phone with no voice for the language, never calls back late
const st = phone([{name: 'Rishi', lang: 'en-IN'}], {hi: [name('हाँ!')]}); const calls = [];
st.V.say('हाँ!', HI, () => calls.push('old')); st.V.say('Hello', EN, () => calls.push('new')); await new Promise(r => setTimeout(r, 3000));
ok(calls.join() === 'new', 'no late callback: ' + calls.join());
// a phone with English only: a Hindi line replaces an English line, recorded or spoken, and the old one never sounds or calls back
const eo = phone([{name: 'Rishi', lang: 'en-IN'}], {en: [name('Bye bye!')]}); const got = [];
eo.V.say('Bye bye!', EN, () => got.push('old')); eo.V.say('नमस्ते', HI, () => got.push('new')); await new Promise(r => setTimeout(r, 100));
ok(got.join() === 'new' && eo.played.length === 0, 'recorded line replaced on an English-only phone: ' + got.join());
const eo2 = phone([{name: 'Rishi', lang: 'en-IN'}]); const got2 = []; eo2.g.speechSynthesis.speak = u => eo2.said.push(u); let cancelled = 0; eo2.g.speechSynthesis.cancel = () => cancelled++;
eo2.V.say('Hello there', EN, () => got2.push('old')); eo2.V.say('नमस्ते', HI, () => got2.push('new')); eo2.said[0].onend?.();
ok(got2.join() === 'new' && cancelled >= 1, 'spoken line replaced on an English-only phone: ' + got2.join());
// a phone that lists no voices still speaks by language
const none = phone([]); ok(none.V.say('Hello', EN) === true && none.said[0].lang === 'en-IN', 'no voices listed: phone chooses by language');
// a phone with English only
const enOnly = phone([{name: 'Samantha', lang: 'en-US'}]); ok(!enOnly.V.has(HI) && enOnly.V.has(EN), 'no Hindi voice is reported');
console.log(fails ? `voice: ${fails} problems` : 'voice: all checks pass');
process.exit(fails ? 1 : 0);

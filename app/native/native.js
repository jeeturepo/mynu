// Runs only inside the iPhone and Android apps. The website never loads this file.
// prepare.mjs bundles it to www/native.js and puts it in index.html straight after config.js,
// so it runs before the game's own files. It fills the gaps between a phone browser and an app's web view,
// without changing the game itself (src/shell stays the same for the website and the apps).
import {Capacitor} from '@capacitor/core';
import {App} from '@capacitor/app';
import {Preferences} from '@capacitor/preferences';
import {Filesystem, Directory, Encoding} from '@capacitor/filesystem';
import {Share} from '@capacitor/share';
import {TextToSpeech} from '@capacitor-community/text-to-speech';

const platform = Capacitor.getPlatform(), android = platform === 'android';
const KEY = 'mynu.v1'; // the key app.js saves everything under
window.NATIVE_APP = platform;

// 1. The app carries every file inside it, so there is no offline copy to download and no service worker:
//    app.js sees NATIVE_APP, skips its offline code and says "Works offline".

// 2. This is not a browser tab, so the "add Mynu to the Home Screen" note is not needed.
try { Object.defineProperty(navigator, 'standalone', {value: true, configurable: true}); } catch {}

// 3. Speech. Android's web view has no speech of its own, so the phone's text-to-speech engine speaks instead,
//    through the same speechSynthesis calls speech.js already makes. iPhone's web view speaks by itself.
if (android) {
  let voices = [], speaking = false, current = null;
  const changed = new Set();
  TextToSpeech.getSupportedVoices().then(r => { voices = r.voices || []; changed.forEach(f => { try { f(); } catch {} }); }, () => {});
  const finish = (u, kind) => {
    if (u._done) return; u._done = true;
    if (current === u) { current = null; speaking = false; }
    try { u[kind]?.({utterance: u}); } catch {}
  };
  class Utterance { constructor(text = '') { Object.assign(this, {text, lang: '', voice: null, rate: 1, pitch: 1, volume: 1, onstart: null, onend: null, onerror: null}); } }
  const synth = {
    get speaking() { return speaking; }, pending: false, paused: false,
    getVoices: () => voices,
    addEventListener: (t, f) => { if (t === 'voiceschanged') changed.add(f); },
    removeEventListener: (t, f) => changed.delete(f),
    speak(u) {
      if (current) finish(current, 'onend');
      if (!String(u.text).trim() || u.volume === 0) { setTimeout(() => finish(u, 'onend')); return; }
      current = u; speaking = true;
      const opts = {text: String(u.text), lang: u.voice?.lang || u.lang || 'en-US', rate: u.rate || 1, pitch: u.pitch || 1, volume: u.volume ?? 1, queueStrategy: 0};
      const i = u.voice ? voices.indexOf(u.voice) : -1;
      if (i >= 0) opts.voice = i;
      try { u.onstart?.({utterance: u}); } catch {}
      TextToSpeech.speak(opts).then(() => finish(u, 'onend'), () => finish(u, 'onerror'));
    },
    cancel() { const u = current; current = null; speaking = false; TextToSpeech.stop().catch(() => {}); if (u) finish(u, 'onend'); },
    pause() {}, resume() {},
  };
  try {
    Object.defineProperty(window, 'speechSynthesis', {value: synth, configurable: true});
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {value: Utterance, configurable: true, writable: true});
  } catch {}
}

// 4. Sending the "Move to another phone" file. Web views can't share or download files,
//    so the file is written to the app's cache and handed to the phone's own share sheet.
navigator.canShare = o => !!(o && (o.files?.length || o.url || o.text));
navigator.share = async ({files = [], title, text, url} = {}) => {
  const paths = [];
  for (const f of files) paths.push((await Filesystem.writeFile({path: f.name, data: await f.text(), directory: Directory.Cache, encoding: Encoding.UTF8})).uri);
  try { await Share.share({title, text, url, files: paths.length ? paths : undefined, dialogTitle: title}); }
  catch (e) { if (/cancel/i.test(e?.message || e?.errorMessage || '')) throw new DOMException('Share canceled', 'AbortError'); throw e; }
};

// 5. Android's back button goes back a screen, the same as the ← or 🏠 at the top. On the first screen it puts the app away.
if (android) App.addListener('backButton', () => {
  const back = document.querySelector('.bar .round, #no, #out');
  if (back) back.click(); else App.minimizeApp();
});

// 6. Words that are about the website change to fit the app.
const APP_WORDS = {
  en: {guide: ['📶', 'Works without internet', 'Everything is inside the app, so it works with no internet at all. New games and fixes arrive as app updates.'],
    moveNewer: 'That file is from a newer version. Update the app on this phone, then try once more.'},
  hi: {guide: ['📶', 'बिना इंटरनेट के चलता है', 'सब कुछ ऐप के अंदर है, इसलिए यह बिना इंटरनेट के भी चलता है। नए खेल और सुधार ऐप अपडेट से आते हैं।'],
    moveNewer: 'यह फ़ाइल नए संस्करण की है। इस फ़ोन पर ऐप अपडेट करें, फिर दोबारा कोशिश करें।'},
};
function appWords() {
  for (const [code, w] of Object.entries(APP_WORDS)) {
    const p = window.LANGS?.[code]?.t?.p; if (!p) continue;
    const i = (p.guide || []).findIndex(c => c[0] === w.guide[0]);
    if (i >= 0) p.guide[i] = w.guide;
    if (p.moveNewer) p.moveNewer = w.moveNewer;
  }
}

// 7. Keeping the garden safe. Everything is saved in the web view's storage as on the website,
//    and also copied to the app's own storage, which the phone doesn't clear to free space.
//    If the web view's copy is ever missing, it is put back before the game starts.
const setItem = Storage.prototype.setItem, removeItem = Storage.prototype.removeItem;
Storage.prototype.setItem = function (k, v) { setItem.call(this, k, v); if (this === localStorage && k === KEY) Preferences.set({key: KEY, value: String(v)}).catch(() => {}); };
Storage.prototype.removeItem = function (k) { removeItem.call(this, k); if (this === localStorage && k === KEY) Preferences.remove({key: KEY}).catch(() => {}); };
const restore = async () => {
  try {
    if (localStorage.getItem(KEY)) return;
    const {value} = await Preferences.get({key: KEY});
    if (value) setItem.call(localStorage, KEY, value);
  } catch {}
};

// The game's own files load next. app.js is held back (prepare.mjs takes its tag out) and starts here,
// after the saved garden is back in place and the words are changed.
const pageReady = new Promise(r => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', r, {once: true}) : r());
Promise.all([restore(), pageReady]).then(() => {
  appWords();
  const s = document.createElement('script');
  s.src = 'app.js';
  document.body.append(s);
});

// Checks the real Android app on an emulator (run by .github/workflows/app.yml after the debug build is installed and opened).
// It talks to the app's web view over Chrome's debugging port and reports each result as a GitHub notice or error.
//   adb forward tcp:9222 localabstract:webview_devtools_remote_PID && node test/device.mjs
const build = process.argv[2] || 'debug';
// GitHub shows only 10 notices per step, so passes are gathered into one notice; each failure is its own error.
const passed = [];
const say = (ok, what) => ok ? passed.push(what) : console.log(`::error title=Android ${build}::FAIL ${what}`);
process.on('exit', () => console.log(`::notice title=Android ${build}::${passed.length} checks passed%0A` + passed.map(p => 'ok ' + p).join('%0A')));
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pages = [];
for (let i = 0; i < 30 && !pages.length; i++) { try { pages = (await (await fetch('http://127.0.0.1:9222/json')).json()).filter(p => p.type === 'page'); } catch {} if (!pages.length) await sleep(1000); }
if (!pages.length) { say(false, 'no web view found'); process.exit(1); }
const ws = new WebSocket(pages[0].webSocketDebuggerUrl);
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let n = 0; const waiting = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); } };
const run = expr => new Promise(r => { const id = ++n; waiting.set(id, r); ws.send(JSON.stringify({id, method: 'Runtime.evaluate', params: {expression: expr, awaitPromise: true, returnByValue: true}})); })
  .then(m => m.result?.exceptionDetails ? {error: m.result.exceptionDetails.exception?.description || m.result.exceptionDetails.text} : m.result?.result?.value);
let failed = 0;
const check = async (what, expr) => { const v = await run(expr); const ok = v === true; if (!ok) failed++; say(ok, what + (ok ? '' : ' -> ' + JSON.stringify(v))); };

await check('page is the bundled game', `location.href.startsWith('https://localhost/')`);
for (let i = 0; i < 20 && (await run('typeof window.__mynu')) !== 'object'; i++) await sleep(500);
await check('game started (app.js ran after native.js)', `typeof window.__mynu === 'object' && !!document.querySelector('#app .screen')`);
await check('NATIVE_APP is android', `window.NATIVE_APP === 'android'`);
await check('speech goes to the phone engine', `!!window.speechSynthesis && typeof SpeechSynthesisUtterance === 'function' && SpeechSynthesisUtterance.toString().includes('voice')`);
await check('the phone speech engine lists voices', `Capacitor.Plugins.TextToSpeech.getSupportedVoices().then(r => r.voices.length > 0 || 'none', e => 'error: ' + (e.message || e))`);
await check('the phone speech engine speaks', `Capacitor.Plugins.TextToSpeech.speak({text: 'Hello', lang: 'en-US'}).then(() => true, e => 'error: ' + (e.message || e))`);
for (let i = 0; i < 20 && !(await run(`speechSynthesis.getVoices().length > 0`)); i++) await sleep(500);
const voices = await run(`speechSynthesis.getVoices().map(v => v.lang).join(' ')`);
say(true, 'voices on this emulator: ' + String(voices).slice(0, 300));
await check('the phone has an English voice', `speechSynthesis.getVoices().some(v => /^en/i.test(v.lang))`);
await check('speaking a word finishes', `new Promise(r => { Voice.set({voice: true}); const t = setTimeout(() => r('no end after 15 s'), 15000); Voice.say('Hello, I am Mynu', ['en-IN', 'en-US', 'en'], () => { clearTimeout(t); r(true); }) || r('say returned false'); })`);
await check('grown-ups area says Works offline', `(__mynu.parent(false), document.querySelector('#off').textContent === LANGS.en.t.p.saved)`);
await check('saving reaches app storage', `(async () => { __mynu.db().set.deviceCheck = 1; dispatchEvent(new Event('pagehide')); await new Promise(r => setTimeout(r, 500)); const P = window.Capacitor.Plugins.Preferences; const v = (await P.get({key: 'mynu.v1'})).value; return !!v && JSON.parse(v).set.deviceCheck === 1; })()`);
await check('privacy page is inside the app', `fetch('privacy.html').then(r => r.ok && r.text()).then(t => !!t && t.includes('collects nothing'))`);
await check('no internet needed: no requests leave the app', `performance.getEntriesByType('resource').every(e => e.name.startsWith('https://localhost/'))`);
ws.close();
process.exit(failed ? 1 : 0);

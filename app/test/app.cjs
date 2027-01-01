// Checks the app's own additions (native/native.js) in a real headless Chromium, with stand-ins for the phone's plugins.
// Needs: npm install @sparticuz/chromium puppeteer-core, in any folder. Run this from that folder:
//   node /path/to/app/prepare.mjs --test && node /path/to/app/test/app.cjs
// (npm test in app/ does both when the two packages are installed there.)
const {createRequire} = require('module'), req = createRequire(process.cwd() + '/');
const chromium = req('@sparticuz/chromium').default || req('@sparticuz/chromium'), puppeteer = req('puppeteer-core');
const http = require('http'), fs = require('fs'), path = require('path');
const www = path.join(__dirname, '../www');
if (!fs.readFileSync(path.join(www, 'native.js'), 'utf8').includes('__calls')) throw new Error('Run node prepare.mjs --test first');

const types = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json'};
const server = http.createServer((q, r) => {
  const f = path.join(www, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  if (!f.startsWith(www) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, {'content-type': types[path.extname(f)] || 'application/octet-stream'}); fs.createReadStream(f).pipe(r);
});
let failed = 0;
const ok = (cond, what) => { console.log((cond ? 'ok   ' : 'FAIL ') + what); if (!cond) failed++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}/index.html`;
  const browser = await puppeteer.launch({executablePath: await chromium.executablePath(), args: chromium.args, headless: true});
  const open = async platform => {
    const ctx = await browser.createBrowserContext(), pg = await ctx.newPage(), errors = [];
    pg.on('pageerror', e => errors.push(e.message));
    await pg.evaluateOnNewDocument(p => { window.__platform = p; if (window.name.startsWith('seed:')) { localStorage.setItem('mynu.v1', window.name.slice(5)); window.name = ''; } }, platform);
    await pg.setUserAgent(platform === 'ios' ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148' : 'Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36; wv');
    await pg.setViewport({width: 390, height: 844, isMobile: true, hasTouch: true});
    await pg.goto(url); await pg.waitForFunction(() => document.querySelector('#app .screen'), {timeout: 15000});
    return {pg, errors};
  };

  // ---------- Android ----------
  const {pg, errors} = await open('android');
  ok(await pg.evaluate(() => typeof route === 'function'), 'android: app.js starts after native.js');
  ok(await pg.evaluate(() => navigator.standalone === true), 'android: the Home Screen note is hidden (standalone)');
  ok(await pg.evaluate(() => (__mynu.parent(false), document.querySelector('#off').textContent === LANGS.en.t.p.saved)), 'android: grown-ups area says Works offline');
  ok(await pg.evaluate(() => !document.querySelector('script[src="sw.js"]') && !navigator.serviceWorker.controller), 'android: no service worker');
  ok(await pg.evaluate(() => LANGS.en.t.p.guide.find(c => c[0] === '📶')[2].includes('inside the app') && LANGS.hi.t.p.guide.find(c => c[0] === '📶')[2].includes('ऐप के अंदर')), 'android: guide card talks about the app, in English and Hindi');
  ok(await pg.evaluate(() => /Update the app/.test(LANGS.en.t.p.moveNewer) && /ऐप अपडेट/.test(LANGS.hi.t.p.moveNewer)), 'android: newer-file message says update the app');

  // speech goes to the phone's text-to-speech engine, with the right voice
  await pg.evaluate(() => { window.__calls = []; Voice.set({voice: true}); Voice.say('Hello', ['en-IN', 'en']); });
  await sleep(200);
  let calls = await pg.evaluate(() => window.__calls);
  const en = calls.find(c => c[0] === 'TTS.speak');
  const tv = await pg.evaluate(() => window.__ttsVoices);
  ok(en && en[1].text === 'Hello' && tv[en[1].voice]?.lang === 'en-IN' && tv[en[1].voice].localService, 'android: English is spoken with the phone\'s own English voice');
  await pg.evaluate(() => { window.__calls = []; window.__ended = 0; Voice.say('नमस्ते', ['hi-IN', 'hi'], () => window.__ended++); });
  await sleep(250);
  calls = await pg.evaluate(() => window.__calls);
  const hi = calls.find(c => c[0] === 'TTS.speak');
  ok(hi && hi[1].lang === 'hi-IN' && tv[hi[1].voice]?.lang === 'hi-IN' && tv[hi[1].voice].localService, 'android: Hindi is spoken with the phone\'s own Hindi voice');
  ok(await pg.evaluate(() => window.__ended === 1), 'android: the game hears when a word has been said (once)');
  await pg.evaluate(() => { window.__calls = []; Voice.say('One long sentence', ['en-IN']); Voice.hush(); });
  ok((await pg.evaluate(() => window.__calls)).some(c => c[0] === 'TTS.stop'), 'android: stopping speech stops the engine');
  await pg.evaluate(() => { window.__calls = []; Voice.say('a', ['en-IN']); });
  await sleep(10);
  await pg.evaluate(() => Voice.say('b', ['en-IN']));
  await sleep(300);
  calls = await pg.evaluate(() => window.__calls.filter(c => c[0] === 'TTS.speak').map(c => c[1].text));
  ok(calls.join() === 'a,b', 'android: a new word replaces the one being said: ' + calls.join());

  // the voice list changes while the app is open: the place passed is still the right voice's
  await pg.evaluate(() => { window.__ttsVoices.unshift({name: 'as-in-x-a-local', lang: 'as-IN', localService: true, default: false, voiceURI: 'as-in-x-a-local'}); window.__calls = []; Voice.say('Hello again', ['en-IN']); });
  await sleep(200);
  const moved = (await pg.evaluate(() => window.__calls)).find(c => c[0] === 'TTS.speak'), tv2 = await pg.evaluate(() => window.__ttsVoices);
  ok(moved && tv2[moved[1].voice]?.voiceURI === 'en-in-x-b-local', 'android: still the right voice after the phone adds one');
  await pg.evaluate(() => window.__ttsVoices.shift());
  await pg.evaluate(() => { window.__calls = []; Voice.say('வணக்கம்', ['ta-IN']); });
  await sleep(150);
  ok(!(await pg.evaluate(() => window.__calls)).some(c => c[0] === 'TTS.speak'), 'android: a language with only an online voice is not spoken');
  ok(await pg.evaluate(() => speechSynthesis.getVoices().every(v => v.localService)), 'android: only voices on the phone are offered');
  ok(await pg.evaluate(() => (__mynu.parent(false), /^1\.0 \(1\) · [0-9a-f]{8}$/.test(window.CONFIG.version))), 'android: grown-ups area shows the app version');
  ok(await pg.evaluate(() => { __mynu.parent(false); const h = document.querySelector('#app').textContent; return !/iPhone|AirDrop/.test(h + LANGS.en.t.p.moveShare + LANGS.hi.t.p.moveShare); }), 'android: grown-ups area and move help name only Android steps');
  ok(await pg.evaluate(() => { const a = document.createElement('a'); a.href = 'data:,x'; a.download = 'x.json'; document.body.append(a); const before = location.href; a.click(); a.remove(); return location.href === before; }), 'android: a failed share never opens a download page');
  ok(await pg.evaluate(() => /couldn't be sent/.test(LANGS.en.t.p.moveDownload)), 'android: a failed share says so');
  ok(await pg.evaluate(() => (__mynu.parent(false), !document.querySelector('.installcard'))), 'android: no "put Mynu on the home screen" card in the app');

  // the move file goes to the share sheet
  await pg.evaluate(() => { window.__calls = []; });
  const shared = await pg.evaluate(async () => { await navigator.share({files: [new File(['{"a":1}'], 'mynu-garden.json', {type: 'application/json'})]}); return window.__calls; });
  const w = shared.find(c => c[0] === 'Filesystem.writeFile'), s = shared.find(c => c[0] === 'Share.share');
  ok(w && w[1].path === 'mynu-garden.json' && w[1].data === '{"a":1}' && s && s[1].files[0] === 'file:///cache/mynu-garden.json', 'android: move file is written and shared');
  ok(await pg.evaluate(() => navigator.canShare({files: [new File([''], 'x')]})), 'android: canShare says yes for files');
  ok(await pg.evaluate(async () => { window.__shareCancel = true; try { await navigator.share({files: [new File(['x'], 'm.json')]}); return false; } catch (e) { return e.name === 'AbortError'; } finally { window.__shareCancel = false; } }), 'android: closing the share sheet is not an error');

  // the garden is copied to the app's own storage and comes back if the web view's copy is gone
  await pg.evaluate(() => { __mynu.db().kids.push({id: 'a1', name: 'Asha', age: 4, lang: 'en', av: '🐯', stars: 3, flowers: 0, stickers: [], games: {}, today: {d: '', ms: 0}}); dispatchEvent(new Event('pagehide')); });
  await sleep(50);
  ok(await pg.evaluate(() => JSON.parse(window.__prefs['mynu.v1']).kids[0].name === 'Asha'), 'android: saving copies to app storage');
  await pg.evaluate(() => localStorage.clear());
  await pg.reload(); await pg.waitForFunction(() => document.querySelector('#app .screen'), {timeout: 15000});
  ok(await pg.evaluate(() => __mynu.db().kids[0]?.name === 'Asha'), 'android: garden comes back after the web view lost it');

  // back button
  const back = await pg.evaluate(() => typeof window.__listeners?.backButton === 'function');
  ok(back, 'android: back button is handled');
  await pg.evaluate(() => { window.__calls = []; document.querySelectorAll('.bar .round, #no, #out').forEach(b => b.remove()); window.__listeners.backButton(); });
  ok((await pg.evaluate(() => window.__calls)).some(c => c[0] === 'App.minimizeApp'), 'android: back on the first screen puts the app away');
  ok(!errors.length, 'android: no script errors ' + errors.join(' | '));

  // ---------- iPhone ----------
  const ios = await open('ios');
  ok(await ios.pg.evaluate(() => typeof route === 'function' && (__mynu.parent(false), document.querySelector('#off').textContent === LANGS.en.t.p.saved) && navigator.standalone === true), 'iphone: app starts, works offline, no Home Screen note');
  ok(await ios.pg.evaluate(() => !String(speechSynthesis.speak).includes('TextToSpeech') && !window.speechSynthesis.getVoices.toString().includes('voices')), 'iphone: uses the web view\'s own speech');
  ok(await ios.pg.evaluate(() => !window.__listeners?.backButton), 'iphone: no back button handler');
  ok(await ios.pg.evaluate(() => { __mynu.parent(false); const h = document.querySelector('#app').textContent; return !/Android|Google/.test(h + LANGS.en.t.p.moveShare + LANGS.hi.t.p.moveShare); }), 'iphone: grown-ups area and move help name no other platform');
  ok(await ios.pg.evaluate(() => !/Android|Google Play/.test(document.documentElement.innerHTML)), 'iphone: game screen names no other platform');
  ok(await ios.pg.evaluate(() => (__mynu.parent(false), !document.querySelector('.installcard'))), 'iphone: no "put Mynu on the home screen" card in the app');
  const priv = fs.readFileSync(path.join(www, 'privacy.html'), 'utf8');
  ok(!/Android|Google Play|App Store|iPhone/.test(priv), 'privacy page names no platform or store');
  // the PIN reset ends with a grown-up's sum written in words
  await ios.pg.evaluate(() => { window.name = 'seed:' + JSON.stringify({v: 2, open: true, pin: 'x', pinAsk: Date.now() - 1000, guideSeen: true, now: 'k', set: {region: 'IN', regionPicked: true},
    kids: [{id: 'k', name: 'A', age: 5, lang: 'en', av: '🐯', stars: 0, flowers: 0, stickers: [], games: {}, today: {d: '', ms: 0}}]}); });
  await ios.pg.reload(); await ios.pg.waitForFunction(() => document.querySelector('#lock'), {timeout: 15000});
  const sum = await ios.pg.evaluate(async () => {
    Math.random = () => 0;
    document.querySelector('#lock').dispatchEvent(new PointerEvent('pointerdown')); await new Promise(r => setTimeout(r, 2300)); document.querySelector('#lock')?.dispatchEvent(new PointerEvent('pointerup'));
    await new Promise(r => setTimeout(r, 200)); document.querySelector('#forgot')?.click(); await new Promise(r => setTimeout(r, 200));
    const q = document.querySelector('label[for=ac]')?.textContent || '';
    document.querySelector('#ac').value = '1'; document.querySelector('form').requestSubmit(); await new Promise(r => setTimeout(r, 100));
    const wrong = document.querySelector('.oops')?.textContent || '', stillAsks = !!document.querySelector('#ac'), newPin = !!document.querySelector('#pin');
    document.querySelector('#ac').value = '47'; document.querySelector('form').requestSubmit(); await new Promise(r => setTimeout(r, 100));
    return {q, wrong, stillAsks, newPin, rightOpens: !!document.querySelector('#pin')};
  });
  ok(/times .* plus /.test(sum.q) && !/\d/.test(sum.q) && sum.stillAsks && !sum.newPin && /isn't right/.test(sum.wrong) && sum.rightOpens, 'pin reset: asks a sum in words, refuses a wrong answer, then lets the right one choose a PIN: ' + sum.q);
  // the grown-ups area never opens without the PIN: with a PIN and no children, the PIN comes first
  await ios.pg.evaluate(() => { window.name = 'seed:' + JSON.stringify({v: 2, open: true, pin: 'x', guideSeen: true, now: null, set: {region: 'IN', regionPicked: true}, kids: []}); });
  await ios.pg.reload(); await ios.pg.waitForFunction(() => document.querySelector('#app .screen'), {timeout: 15000}); await sleep(300);
  ok(await ios.pg.evaluate(() => !!document.querySelector('#pw') && !document.querySelector('#add')), 'gate: with a PIN and no children, the PIN is asked first');
  // a new phone: a grown-up's sum, then the PIN, then straight into the grown-ups area
  await ios.pg.evaluate(() => { window.name = 'seed:' + JSON.stringify({v: 2, open: true, guideSeen: true, now: null, set: {region: 'IN', regionPicked: true}, kids: []}); });
  await ios.pg.reload(); await ios.pg.waitForFunction(() => document.querySelector('#app .screen'), {timeout: 15000}); await sleep(300);
  const first = await ios.pg.evaluate(async () => {
    Math.random = () => 0; if (!document.querySelector('#ac')) return {screen: document.querySelector('#app').innerText.slice(0, 200)}; const q = document.querySelector('label[for=ac]')?.textContent || '', noPinYet = !document.querySelector('#pin');
    document.querySelector('#ac').value = '1'; document.querySelector('form').requestSubmit(); await new Promise(r => setTimeout(r, 150)); // wrong: a new sum, now with the known numbers
    document.querySelector('#ac').value = '47'; document.querySelector('form').requestSubmit(); await new Promise(r => setTimeout(r, 150));
    const askedPin = !!document.querySelector('#pin');
    document.querySelector('#pin').value = '1234'; document.querySelector('form').requestSubmit(); await new Promise(r => setTimeout(r, 400));
    return {q, noPinYet, askedPin, grown: !!document.querySelector('#add'), resets: __mynu.db().pinResets};
  });
  ok(/^For grown-ups/.test(first.q) && first.noPinYet && first.askedPin && first.grown && !first.resets, 'gate: a new phone asks a sum in words, then the PIN, then opens the grown-ups area: ' + (first.q || first.screen));
  ok(!ios.errors.length, 'iphone: no script errors ' + ios.errors.join(' | '));

  // ---------- the website stays as it was ----------
  const site = fs.readFileSync(path.join(__dirname, '../../src/shell/index.html'), 'utf8');
  ok(!site.includes('native.js') && site.includes('<script src="app.js"></script>'), 'website: index.html is unchanged');
  ok(!fs.existsSync(path.join(www, 'sw.js')) && fs.existsSync(path.join(www, 'privacy.html')), 'app: no service worker file, privacy page included');

  await browser.close(); server.close();
  console.log(failed ? `${failed} FAILED` : 'All app checks passed');
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });

// Makes the store screenshots and Google Play's feature graphic from the real game, with a caption above each.
//   node prepare.mjs && node store/shots.cjs OUT_DIR [targets] [lang]
// targets: iphone, iphone63, ipad, duo, duoinner, android, androidtab, feature (default: all). lang: en or hi (default en).
// The engine comes from the folder you run it in:
//   puppeteer-core + @sparticuz/chromium  (Chromium, Android's emoji)     ENGINE=puppeteer (default)
//   playwright with WebKit                (Safari, iPhone's emoji, on a Mac) ENGINE=webkit
// The GitHub workflow runs the iPhone and iPad shots on a Mac with WebKit, so they look as they do on an iPhone.
const {createRequire} = require('module'), req = createRequire(process.cwd() + '/');
const http = require('http'), fs = require('fs'), path = require('path');
const www = path.resolve(process.env.WWW || path.join(__dirname, '../www')), out = path.resolve(process.argv[2] || 'shots');
const pick = (process.argv[3] || 'iphone,ipad,android,androidtab,feature').split(','), LANG = process.argv[4] || 'en';
const ENGINE = process.env.ENGINE || 'puppeteer';
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Each store size: the page size and pixel scale that give the exact pixels the store asks for, the caption band, and the phone's own screen size.
const TARGETS = {
  iphone: {w: 440, h: 956, scale: 3, cap: 210, sw: 336, sh: 690},        // 1320 x 2868, App Store 6.9" iPhone
  iphone63: {w: 402, h: 874, scale: 3, cap: 192, sw: 307, sh: 631},    // 1206 x 2622, App Store 6.3" iPhone (the slot App Store Connect asks for first)
  ipad: {w: 1032, h: 1376, scale: 2, cap: 230, sw: 780, sh: 1080},       // 2064 x 2752, App Store 13" iPad
  duo: {w: 466, h: 678, scale: 3, cap: 150, sw: 322, sh: 470},          // 1398 x 2034, App Store iPhone Duo, closed (outer screen)
  duoinner: {w: 669, h: 951, scale: 3, cap: 190, sw: 500, sh: 712},     // 2007 x 2853, App Store iPhone Duo, open (inner screen)
  android: {w: 432, h: 864, scale: 2.5, cap: 170, sw: 340, sh: 640},     // 1080 x 2160, Google Play phone
  androidtab: {w: 800, h: 1280, scale: 2, cap: 200, sw: 620, sh: 1020},  // 1600 x 2560, Google Play 10" tablet
};
const WORDS = {
  en: ['Learning games from 1½ to 13', 'Mynu says every question out loud', 'An English reading ladder, at the right level', 'Rhymes and stories, read aloud',
    'Geometry and algebra for 9 to 13', 'Learn to read in Hindi too', 'Stars they earn grow a garden', 'Short, calm sittings, then Mynu sleeps',
    'Grown-ups set the limits, behind a PIN'],
  hi: ['1½ से 13 साल तक के सीखने के खेल', 'मैनू हर सवाल बोलकर पूछती है', 'सही स्तर पर अंग्रेज़ी पढ़ने की सीढ़ी', 'कविताएँ और कहानियाँ, पढ़कर सुनाई गईं',
    '9 से 13 के लिए ज्यामिति और बीजगणित', 'हिंदी पढ़ना भी सीखें', 'कमाए सितारों से बगीचा बढ़ता है', 'छोटी, शांत बैठकें, फिर मैनू सो जाती है',
    'सीमाएँ बड़े तय करते हैं, PIN के पीछे'],
};
// The screens, in store order. Each sets up the game inside the phone frame (w is the frame's window).
// age: the child's age for that screen. skip: store sizes that leave it out (Google Play takes 8 screenshots at most).
const SCREENS = [
  {name: '1-home', go: w => w.__mynu.route()},
  {name: '2-count', go: w => w.__mynu.db().kids[0].games.count = {lvl: 3, best: 3, placed: true, found: 3, plays: 5, streak: 0}, tap: '[data-g="count"]'},
  {name: '3-english', go: w => w.__mynu.db().kids[0].games.english = {lvl: 5, best: 5, placed: true, found: 5, plays: 5, streak: 0}, tap: '[data-g="english"]'},
  {name: '4-stories', age: 4, go: w => w.__mynu.stories(), tap: '[data-story]'},
  {name: '5-older', age: 12, go: w => w.__mynu.db().kids[0].games.geometry = {lvl: 4, best: 4, placed: true, found: 4, plays: 5, streak: 0}, tap: '[data-g="geometry"]'},
  {name: '6-hindi', age: 7, go: w => w.__mynu.db().kids[0].games.hindi = {lvl: 3, best: 3, placed: true, found: 3, plays: 5, streak: 0}, tap: '[data-g="hindi"]'},
  {name: '7-garden', skip: ['android', 'androidtab'], go: w => { const k = w.__mynu.db().kids[0]; k.gday = 9; k.pots = [{s: 'rose', d: 8}, {s: 'sunseed', d: 6}, {s: 'marigold', d: 4}, {s: 'hibiscus', d: 2}, {s: 'mango', d: 9}, null]; k.visitor = 'peacock'; k.vase = 6; w.__mynu.garden(); }},
  {name: '8-rest', go: w => { const k = w.__mynu.db().kids[0]; Object.assign(k.set, {rounds: 1, breaks: true}); k.sit = {done: 1, at: Date.now(), start: Date.now()}; w.__mynu.route(); }},
  // the play-time section open and scrolled into view, so the caption's limits show
  {name: '9-grownups', go: w => { w.__mynu.parent(false); const d = w.document.querySelector('details[data-sec="play"]'); if (d) { d.open = true; d.scrollIntoView({block: 'start'}); } }},
];

const types = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json'};
const pages = {};
const server = http.createServer((q, r) => {
  const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (pages[p]) { r.writeHead(200, {'content-type': 'text/html; charset=utf-8'}); return r.end(pages[p]); }
  const f = path.join(www, p.replace(/^\/game/, '').replace(/\/$/, '/index.html'));
  if (!f.startsWith(www) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, {'content-type': types[path.extname(f)] || 'application/octet-stream'}); fs.createReadStream(f).pipe(r);
});

const frame = (t, caption) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
html,body{margin:0;width:${t.w}px;height:${t.h}px;overflow:hidden;font-family:system-ui,-apple-system,Roboto,"Noto Sans","Noto Sans Devanagari",sans-serif}
body{background:linear-gradient(#bfe8ff 0,#d9f2ff 55%,#3aa66a 55.1%,#2f8f5a 100%);display:flex;flex-direction:column;align-items:center}
h1{margin:0;height:${t.cap}px;box-sizing:border-box;padding:0 ${Math.round(t.w * .07)}px;display:flex;align-items:center;justify-content:center;text-align:center;
  color:#1f3a2c;font-size:${Math.round(t.cap * .2)}px;line-height:1.15;font-weight:800;letter-spacing:-.01em;text-wrap:balance}
.phone{width:${t.sw}px;height:${t.sh}px;border-radius:${Math.round(t.sw * .09)}px;border:${Math.round(t.sw * .03)}px solid #21313a;background:#21313a;overflow:hidden;box-shadow:0 18px 40px #0004}
iframe{width:${t.sw}px;height:${t.sh}px;border:0;display:block;border-radius:${Math.round(t.sw * .07)}px}
</style></head><body><h1>${caption}</h1><div class="phone"><iframe src="/game/index.html"></iframe></div></body></html>`;

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  fs.mkdirSync(out, {recursive: true});
  let browser, open;
  if (ENGINE === 'webkit') {
    const {webkit} = req('playwright'); browser = await webkit.launch();
    open = async t => { const ctx = await browser.newContext({viewport: {width: t.w, height: t.h}, deviceScaleFactor: t.scale, isMobile: false, hasTouch: true}); return ctx.newPage(); };
  } else {
    const chromium = req('@sparticuz/chromium').default || req('@sparticuz/chromium'), puppeteer = req('puppeteer-core');
    browser = await puppeteer.launch({executablePath: await chromium.executablePath(), args: chromium.args, headless: true});
    open = async t => { const ctx = await browser.createBrowserContext(), pg = await ctx.newPage(); await pg.setViewport({width: t.w, height: t.h, deviceScaleFactor: t.scale, hasTouch: true}); return pg; };
  }
  const kid = (lang, age = 5) => ({id: 'a', name: lang === 'hi' ? 'आशा' : 'Asha', age, lang, av: '🦚', stars: 86, flowers: 9, stickers: ['s1', 's2', 's3', 's4'], games: {}, today: {d: '', ms: 0}});
  for (const name of pick.filter(n => TARGETS[n])) {
    const t = TARGETS[name];
    for (const [i, s] of SCREENS.entries()) {
      if (s.skip?.includes(name)) continue;
      const lang = s.lang || LANG, pg = await open(t), seed = JSON.stringify({v: 2, open: true, pin: 'x', now: 'a', guideSeen: true, set: {region: 'IN', regionPicked: true, voice: true, sound: true}, kids: [kid(lang, s.age)]});
      pages[`/${name}-${i}.html`] = frame(t, WORDS[LANG][i]);
      await pg.goto(base + '/about-blank-for-seed');
      await pg.evaluate(d => { localStorage.clear(); localStorage.setItem('mynu.v1', d); }, seed);
      await pg.goto(`${base}/${name}-${i}.html`);
      const fr = async () => { for (let n = 0; n < 100; n++) { const f = pg.frames().find(f => f.url().includes('/game/')); if (f && await f.evaluate(() => !!window.__mynu?.db).catch(() => false)) return f; await sleep(100); } throw new Error('game did not start'); };
      const f = await fr();
      await f.evaluate(() => { const k = window.__mynu.db().kids[0]; Object.assign(k.set, {rounds: 4, sitMax: 20, daily: 60, auto: false, breaks: true}); k.sit = {done: 0, at: 0, start: 0}; k.today = {d: '', ms: 0}; });
      // the same questions every time, so each store size shows the same screen (screen 5 gets a drawing)
      await f.evaluate(seed => { let x = seed; Math.random = () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648; }, s.seed || 7);
      await f.evaluate(`(${s.go})(window)`); await sleep(300);
      if (s.tap) { await f.click(s.tap).catch(() => {}); await sleep(900); }
      await sleep(700);
      await pg.screenshot({path: path.join(out, `${name}-${s.name}.png`)});
      await pg.close();
      console.log('made', name, s.name);
    }
  }
  if (pick.includes('feature')) {
    const pg = await open({w: 1024, h: 500, scale: 1});
    pages['/feature.html'] = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;width:1024px;height:500px;overflow:hidden;font-family:system-ui,Roboto,"Noto Sans",sans-serif}
      body{background:linear-gradient(#bfe8ff 0,#d9f2ff 80%,#3aa66a 80.2%,#2f8f5a);display:flex;align-items:center;gap:40px;padding:0 70px;box-sizing:border-box}
      img{width:280px;height:280px;border-radius:62px;box-shadow:0 14px 30px #0003} h1{margin:0;font-size:68px;color:#1f3a2c;line-height:1;white-space:nowrap} p{margin:16px 0 0;font-size:30px;color:#21313a;line-height:1.3}</style></head>
      <body><img src="/game/icon-512.png"><div><h1>Mynu's Garden</h1><p>Learning games for ages 1½ to 13,<br>in English and Hindi</p></div></body></html>`;
    await pg.goto(base + '/feature.html'); await sleep(400);
    await pg.screenshot({path: path.join(out, 'android-feature-graphic.png')}); await pg.close();
    console.log('made feature graphic');
  }
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });

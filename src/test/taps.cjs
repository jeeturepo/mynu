// One tap on buttons in an iPhone-like touch emulation acts the first time, and the lock explains itself. Needs the packages of layout.cjs. node taps.cjs SITE
const chromium = require('@sparticuz/chromium').default || require('@sparticuz/chromium'), puppeteer = require('puppeteer-core');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({executablePath: await chromium.executablePath(), args: chromium.args, headless: true});
  const pg = await b.newPage();
  await pg.emulate({viewport: {width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true}, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'});
  const pin = require('crypto').createHash('sha256').update('pin:1234').digest('hex');
  await pg.evaluateOnNewDocument(seed => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', 1); localStorage.setItem('mynu.v1', seed); } }, JSON.stringify({guideSeen: true, pin, now: 'a', set: {region: 'IN', regionPicked: true},
    kids: [{id: 'a', name: 'Kabir', age: 6, av: '🦊', lang: 'en', stars: 30, flowers: 2, stickers: [], games: {}, today: {}}, {id: 'b', name: 'Meera', age: 4, av: '🐰', lang: 'en', stars: 3, flowers: 0, stickers: [], games: {}, today: {}}]}));
  await pg.goto('file://' + process.argv[2] + '/index.html'); await sleep(1500);
  const tap = async (sel, gap = 900) => { const el = await pg.$(sel); if (!el) return 'missing ' + sel; await el.scrollIntoView(); await sleep(150); const box = await el.boundingBox(); await pg.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); await sleep(gap); return 'ok'; };
  const out = [];
  const screen = () => pg.evaluate(() => (document.querySelector('.screen')?.className || '') + ' | ' + (document.querySelector('h1,.bubble')?.textContent || '').slice(0, 40));
  out.push('start: ' + await screen());
  out.push('tap a game: ' + await tap('[data-g]') + ' -> ' + await screen());
  await pg.evaluate(() => __mynu.parent(false)); await sleep(500);
  out.push('grown-ups: ' + await screen());
  out.push('tap Play as Meera once: ' + await tap('[data-switch="b"]') + ' -> ' + await screen() + ' | now ' + await pg.evaluate(() => __mynu.db().now));
  await pg.evaluate(() => __mynu.parent(false)); await sleep(500);
  // two taps in quick succession on different buttons, like a quick grown-up
  await tap('[data-pick="a"]', 250); out.push('quick second tap after 250 ms: ' + await tap('[data-switch="a"]') + ' -> ' + await screen() + ' | now ' + await pg.evaluate(() => __mynu.db().now));
  await pg.evaluate(() => __mynu.home()); await sleep(400);
  await tap('#lock', 300); out.push('short tap on the lock: note "' + await pg.evaluate(() => document.querySelector('.holdtip')?.textContent || 'none') + '", screen ' + await screen());
  const lk = await (await pg.$('#lock')).boundingBox(); await pg.touchscreen.touchStart(lk.x + 10, lk.y + 10); await sleep(1500); await pg.touchscreen.touchEnd(); await sleep(300);
  out.push('let go at 1.5 s: note ' + await pg.evaluate(() => !!document.querySelector('.holdtip')) + ', screen ' + await screen());
  await pg.touchscreen.touchStart(lk.x + 10, lk.y + 10); await sleep(2300); await pg.touchscreen.touchEnd(); await sleep(400);
  out.push('hold 2 s: PIN box ' + await pg.evaluate(() => !!document.querySelector('#pw')) + ', note gone ' + await pg.evaluate(() => !document.querySelector('.holdtip')));
  console.log(out.join('\n')); await b.close();
})();

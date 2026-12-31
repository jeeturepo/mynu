// The "How to say it" spelling: Mynu says it, the screen keeps the typed name, Hindi letters warn with an English voice. Needs the packages of layout.cjs. node names.cjs SITE
const chromium = require('@sparticuz/chromium').default || require('@sparticuz/chromium'), puppeteer = require('puppeteer-core');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const path = require('path'); const dev = f => 'file://' + path.join(__dirname, 'node_modules/@fontsource/noto-sans-devanagari/files', f);
const FONTS = [400, 600, 700, 800].map(w => `@font-face{font-family:"Noto Sans Devanagari";font-weight:${w};src:url(${dev(`noto-sans-devanagari-devanagari-${w}-normal.woff2`)})}`).join('');
(async () => {
  const b = await puppeteer.launch({executablePath: await chromium.executablePath(), args: chromium.args, headless: true});
  const pin = require('crypto').createHash('sha256').update('pin:1234').digest('hex');
  for (const [w, h, lang, f] of [[390, 844, 'en', 'names-en'], [320, 568, 'hi', 'names-hi-small']]) {
    const pg = await b.newPage(); await pg.setViewport({width: w, height: h, deviceScaleFactor: 2});
    await pg.evaluateOnNewDocument(seed => { localStorage.setItem('mynu.v1', seed); window.__said = []; const real = window.speechSynthesis; }, JSON.stringify({guideSeen: true, pin, now: 'a', set: {region: 'IN', regionPicked: true}, kids: [{id: 'a', name: 'Kiaan', age: 12, av: '🦁', lang, stars: 0, flowers: 0, stickers: [], games: {}, today: {}}]}));
    await pg.goto('file://' + process.argv[2] + '/index.html'); await sleep(800);
    await pg.evaluate(() => { const s = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = u => { window.__said.push(u.text); }; });
    await pg.evaluate(() => { __mynu.parent(false); }); await sleep(300);
    await pg.click('[data-edit="a"]'); await pg.addStyleTag({content: FONTS}); await sleep(600);
    await pg.type('#say', 'कियान'); await sleep(100);
    console.log(lang, 'help with Hindi letters:', await pg.evaluate(() => document.querySelector('#sayhelp').textContent + ' | warn ' + document.querySelector('#sayhelp').classList.contains('warn')));
    if (lang === 'en') { await pg.screenshot({path: '/tmp/names-en-warn.png'}); await pg.evaluate(() => { document.querySelector('#say').value = ''; }); await pg.type('#say', 'Kee-aan'); }
    await pg.click('#saytry'); await sleep(400);
    await pg.screenshot({path: `/tmp/${f}.png`});
    await pg.click('form .big'); await sleep(300);
    await pg.evaluate(() => __mynu.home()); await sleep(1500);
    console.log(lang, 'heard on Hear it and home:', JSON.stringify(await pg.evaluate(() => window.__said)), '| saved:', await pg.evaluate(() => __mynu.db().kids[0].say), '| shown:', await pg.evaluate(() => document.querySelector('.bubble')?.textContent));
    await pg.close();
  }
  await b.close();
})();

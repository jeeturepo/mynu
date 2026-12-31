// Bedtime: from an hour before a child's bedtime until 6 am Mynu is asleep; other times play as usual; off by default.
// Needs the packages of layout.cjs. node bedtime.cjs SITE
const chromium = require('@sparticuz/chromium').default || require('@sparticuz/chromium'), puppeteer = require('puppeteer-core');
const path = require('path'), crypto = require('crypto');
const site = path.resolve(process.argv[2]), pin = crypto.createHash('sha256').update('pin:1234').digest('hex');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let bad = 0;
const kidAt = (bed, lang) => ({id: 'a', name: 'Asha', age: 5, lang, av: '🐯', stars: 0, flowers: 0, stickers: [], outfit: 'none', scene: 'garden', games: {}, today: {d: '', ms: 0},
  set: {rounds: 8, daily: 90, sitMax: 30, scores: true, breaks: true, autoNext: true, auto: true, fest: false, v: 2, ...(bed !== undefined && {bed})}, sit: {done: 0, at: 0, start: 0}, spent: 0, owned: [], paid: {}});
async function screen(browser, hour, bed, lang = 'en') {
  const page = await browser.newPage(); await page.setViewport({width: 375, height: 667});
  await page.evaluateOnNewDocument((hour, db) => {
    const real = Date, d0 = new real(); d0.setHours(Math.floor(hour), Math.round((hour % 1) * 60) || (Number.isInteger(hour) ? 30 : 0), 0, 0); const shift = d0.getTime() - real.now();
    class FakeDate extends real { constructor(...a) { super(...(a.length ? a : [real.now() + shift])); } static now() { return real.now() + shift; } }
    window.Date = FakeDate; localStorage.setItem('mynu.v1', JSON.stringify(db));
  }, hour, {v: 2, open: true, guideSeen: true, pin, now: 'a', set: {regionPicked: true, region: 'IN', clips: false}, kids: [kidAt(bed, lang)]});
  await page.goto('file://' + site + '/index.html'); await sleep(900);
  const out = await page.evaluate(() => ({home: !!document.querySelector('.screen.home'), bubble: document.querySelector('.bubble')?.textContent || '', grown: document.querySelector('.grownwhen')?.textContent || ''}));
  await page.close(); return out;
}
const check = (name, ok, got) => { if (!ok) { bad++; console.log('✗', name, JSON.stringify(got)); } else console.log('✓', name); };
(async () => {
  const browser = await puppeteer.launch({args: chromium.args, executablePath: await chromium.executablePath(), headless: true});
  let s = await screen(browser, 20, undefined); check('no bedtime set: home at 8:30 pm', s.home, s);
  s = await screen(browser, 20, 21); check('bedtime 9 pm: asleep at 8:30 pm', !s.home && /getting ready for bed/.test(s.bubble) && /8\s*pm/i.test(s.grown), s);
  s = await screen(browser, 19, 21); check('bedtime 9 pm: home at 7:30 pm', s.home, s);
  s = await screen(browser, 3, 21); check('bedtime 9 pm: asleep at 3:30 am', !s.home, s);
  s = await screen(browser, 6, 21); check('bedtime 9 pm: home at 6:30 am', s.home, s);
  s = await screen(browser, 21, 22, 'hi'); check('Hindi, bedtime 10 pm: asleep at 9:30 pm', !s.home && /सोने की तैयारी/.test(s.bubble), s);
  s = await screen(browser, 20.9, 22); check('bedtime 10 pm: at 8:54 pm Mynu says one last game', s.home && /last/i.test(s.bubble), s);
  s = await screen(browser, 19.5, 22); check('bedtime 10 pm: at 7:30 pm no warning', s.home && !/last/i.test(s.bubble), s);
  await browser.close();
  console.log(bad ? `bedtime: ${bad} problems` : 'bedtime: all checks pass'); process.exit(bad ? 1 : 0);
})();

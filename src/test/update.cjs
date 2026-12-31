// Updates install by themselves only on quiet screens. node swtest.cjs V1 V2 V3 (built site folders)
const chromium = require('@sparticuz/chromium').default || require('@sparticuz/chromium'), puppeteer = require('puppeteer-core');
const http = require('http'), fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let site = path.resolve(process.argv[2]);
const types = {'.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml'};
const srv = http.createServer((q, r) => {
  let u = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (!u.startsWith('/mynu/')) { r.writeHead(404); return r.end(); }
  let f = path.join(site, u.slice(6) || 'index.html'); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, {'content-type': types[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache'}); r.end(fs.readFileSync(f));
}).listen(8765);
(async () => {
  const b = await puppeteer.launch({executablePath: await chromium.executablePath(), args: chromium.args, headless: true});
  const pg = await b.newPage(); await pg.setViewport({width: 390, height: 844});
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  let loads = 0; pg.on('load', () => loads++);
  const U = 'http://localhost:8765/mynu/';
  const pinHash = require('crypto').createHash('sha256').update('pin:1234').digest('hex');
  await pg.evaluateOnNewDocument(seed => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('mynu.v1', seed); } },
    JSON.stringify({guideSeen: true, pin: pinHash, now: 'a', set: {region: 'IN', regionPicked: true}, kids: [{id: 'a', name: 'Kabir', age: 6, av: '🦊', lang: 'en', stars: 0, flowers: 0, stickers: [], games: {}, today: {}}]}));
  await pg.goto(U);
  await pg.waitForFunction(() => navigator.serviceWorker.controller, {timeout: 20000}); await sleep(1500);
  const ver = () => pg.evaluate(() => CONFIG.version), log = [];
  const v1 = await ver(); log.push('start ' + v1 + ' screen: ' + await pg.evaluate(() => document.querySelector('.screen')?.className + ' / ' + document.querySelector('h1,.bubble')?.textContent));
  // 1) a new version arrives while a question is on screen: nothing happens
  console.log(log[0]); await pg.click('[data-g]'); await sleep(800);
  const inQ = await pg.evaluate(() => !!document.querySelector('.play'));
  site = path.resolve(process.argv[3]); const l0 = loads;
  await pg.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r.update())); await sleep(4000);
  log.push(`question on screen ${inQ}; after new version saved: version ${await ver()}, still in question ${await pg.evaluate(() => !!document.querySelector('.play'))}, reloads ${loads - l0}, update button ${await pg.evaluate(() => !!document.querySelector('.updpill,#upd'))}`);
  // 2) back to the home screen: it goes live
  await pg.evaluate(() => __mynu.home()); await sleep(3000);
  const v2 = await ver(); log.push(`after home: version ${v2} (${v2 !== v1 ? 'updated' : 'NOT updated'}), screen home ${await pg.evaluate(() => !!document.querySelector('.screen.home'))}`);
  // 3) a version that arrives during a break goes live at once
  await pg.evaluate(() => { const k = __mynu.db().kids[0]; k.sit = {done: k.set.rounds, at: Date.now(), start: Date.now() - 60000}; __mynu.rest(); }); await sleep(500);
  site = path.resolve(process.argv[4]);
  await pg.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r.update())); await sleep(5000);
  const v3 = await ver(); log.push(`during a break: version ${v3} (${v3 !== v2 ? 'updated' : 'NOT updated'}), on break screen ${await pg.evaluate(() => !!document.querySelector('.moon'))}`);
  // 4) grown-ups see the date
  await pg.evaluate(() => __mynu.parent(false)); await sleep(500);
  log.push('grown-ups: ' + await pg.evaluate(() => [...document.querySelectorAll('.fine')].map(e => e.textContent).find(t => /Version/.test(t))));
  log.push('page errors: ' + (errs.join(' | ') || 'none'));
  console.log(log.join('\n')); await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });

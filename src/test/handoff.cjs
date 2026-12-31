// The old address hands every child over to the new one by itself, also once it redirects. Needs the packages of layout.cjs.
// python3 build.py --out DIR --home http://127.0.0.1:8766/ --old localhost; node handoff.cjs DIR
const chromium = require('@sparticuz/chromium').default || require('@sparticuz/chromium'), puppeteer = require('puppeteer-core');
const http = require('http'), fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const site = path.resolve(process.argv[2]);
const types = {'.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png'};
const serve = (prefix, ready) => (q, r) => {
  const u = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (!ready() || !u.startsWith(prefix)) { r.writeHead(404, {'access-control-allow-origin': '*'}); return r.end('not here'); }
  const f = path.join(site, u.slice(prefix.length) || 'index.html');
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, {'content-type': types[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache', 'access-control-allow-origin': '*'}); r.end(fs.readFileSync(f));
};
let newReady = false, moved = false;
const s1 = http.createServer((q, r) => { if (moved) { r.writeHead(301, {location: 'http://127.0.0.1:8766' + q.url.replace(/^\/mynu/, '')}); return r.end(); } serve('/mynu/', () => true)(q, r); }).listen(8765), s2 = http.createServer(serve('/', () => newReady)).listen(8766, '127.0.0.1');
(async () => {
  const b = await puppeteer.launch({executablePath: await chromium.executablePath(), args: chromium.args, headless: true});
  const ctx = await b.createBrowserContext(), pg = await ctx.newPage(); await pg.setViewport({width: 390, height: 844});
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const pin = require('crypto').createHash('sha256').update('pin:1234').digest('hex'), log = [];
  await pg.evaluateOnNewDocument(seed => { if (location.port === '8765' && !sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('mynu.v1', seed); } },
    JSON.stringify({guideSeen: true, pin, now: 'a', set: {region: 'GB', regionPicked: true},
      kids: [{id: 'a', name: 'Kabir', age: 6, av: '🦊', lang: 'en', stars: 37, flowers: 4, stickers: ['s1'], games: {}, today: {}, owned: [], pots: []},
             {id: 'b', name: 'Meera', age: 3, av: '🐰', lang: 'hi', stars: 12, flowers: 1, stickers: [], games: {}, today: {}, owned: [], pots: []}]}));
  await pg.goto('http://localhost:8765/mynu/'); await sleep(3000);
  log.push(`1) new address not ready: still at ${new URL(pg.url()).host} on ${await pg.evaluate(() => document.querySelector('.screen')?.className)}`);
  await pg.waitForFunction(() => navigator.serviceWorker.controller, {timeout: 20000}); await sleep(1500);
  newReady = true; moved = true; // like GitHub once the custom domain is set: the old address redirects
  await Promise.all([pg.waitForNavigation({timeout: 15000}).catch(() => {}), pg.goto('http://localhost:8765/mynu/').catch(() => {})]); await sleep(4000);
  log.push('2) old address now redirects; the saved copy opened and handed over');
  const got = await pg.evaluate(() => { const d = __mynu.db(); return {host: location.host, hash: location.hash, screen: document.querySelector('.screen')?.className, kids: d.kids.map(k => `${k.name} ${k.stars}★ ${k.lang}`), pin: d.pin, region: d.set.region, picked: d.set.regionPicked, moved: d.movedFrom}; });
  log.push(`3) after home: at ${got.host}, link part "${got.hash}", screen ${got.screen}; kids ${got.kids.join(', ')}; PIN kept ${got.pin === pin}; region ${got.region} picked ${got.picked}; moved ${got.moved}`);
  await pg.evaluate(() => __mynu.parent(false)); await sleep(400);
  log.push('4) grown-ups: ' + await pg.evaluate(() => [...document.querySelectorAll('.fine')].map(e => e.textContent).filter(t => /Version|moved/.test(t)).join(' | ')));
  // a made-up link from somewhere else onto a phone that already has children is ignored
  const fake = Buffer.from(JSON.stringify({file: JSON.stringify({kind: 'mynu-garden', v: 1, pin: null, kids: [{id: 'zz', name: 'Stranger', age: 6, stars: 999}]})})).toString('base64url');
  const p2 = await ctx.newPage(); await p2.goto('http://127.0.0.1:8766/#from=' + fake); await sleep(1500);
  log.push('5) made-up link: kids ' + await p2.evaluate(() => __mynu.db().kids.map(k => k.name).join(', ')) + `; link part "${await p2.evaluate(() => location.hash)}"`);
  log.push('page errors: ' + (errs.join(' | ') || 'none'));
  console.log(log.join('\n')); await b.close(); s1.close(); s2.close();
})().catch(e => { console.error(e); process.exit(1); });

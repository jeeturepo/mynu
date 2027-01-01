// Needs: npm install @sparticuz/chromium puppeteer-core @fontsource/noto-sans-devanagari (run from the folder that has them). Set REGION to IN, US, GB or AE to pick the region.
// Layout audit in a real headless Chromium: every screen and game, en and hi, at phone sizes.
// node audit.cjs SITE_DIR [quick]
const chromium = require('@sparticuz/chromium').default || require('@sparticuz/chromium'), puppeteer = require('puppeteer-core');
const path = require('path'), fs = require('fs');
const site = path.resolve(process.argv[2]), quick = process.argv[3] === 'quick';
const dev = f => 'file://' + path.join(__dirname, 'node_modules/@fontsource/noto-sans-devanagari/files', f);
const FONTS = [400, 600, 700, 800].map(w => `@font-face{font-family:"Noto Sans Devanagari";font-weight:${w};src:url(${dev(`noto-sans-devanagari-devanagari-${w}-normal.woff2`)})}`).join('');
const VIEWS = quick ? [[320, 568], [568, 320]] : [[320, 568], [375, 667], [390, 844], [430, 932], [568, 320], [667, 375], [932, 430]];
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Runs in the page: list layout problems on the current screen
function check() {
  const out = [], W = innerWidth, seen = new Set();
  const name = el => { let s = el.tagName.toLowerCase(); if (el.id) s += '#' + el.id; if (el.classList.length) s += '.' + [...el.classList].slice(0, 3).join('.'); return s; };
  const where = el => { const p = []; for (let e = el; e && e !== document.body && p.length < 3; e = e.parentElement) p.unshift(name(e)); return p.join('>'); };
  const visible = el => { const shut = el.parentElement?.closest('details:not([open])'); if (shut && !el.closest('summary')) return false; const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const add = (kind, el, extra = '') => { const k = kind + '|' + where(el) + '|' + extra; if (seen.has(k)) return; seen.add(k); out.push({kind, where: where(el), text: (el.innerText || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 50), extra}); };
  if (document.documentElement.scrollWidth > W + 1) add('page scrolls sideways', document.body, `${document.documentElement.scrollWidth} > ${W}`);
  const all = [...document.querySelectorAll('body *')].filter(e => !['SCRIPT', 'STYLE', 'svg'].includes(e.tagName) && !e.closest('svg') && visible(e));
  for (const el of all) {
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    if (cs.position !== 'fixed' && (r.right > W + 1 || r.left < -1) && !el.closest('.confetti,.petals,.balloons')) add('off screen sideways', el, `${Math.round(r.left)}..${Math.round(r.right)} of ${W}`);
    // text that runs outside its own box (the bug in the screenshot)
    let box = el; while (box && getComputedStyle(box).display === 'inline') box = box.parentElement;
    const br = box.getBoundingClientRect();
    for (const n of el.childNodes) if (n.nodeType === 3 && n.textContent.trim()) {
      const rg = document.createRange(); rg.selectNodeContents(n);
      for (const t of rg.getClientRects()) if (t.width && (t.right > br.right + 2 || t.left < br.left - 2)) { add('text runs out of its box', box, `${Math.round(t.width)}px text in ${Math.round(br.width)}px`); break; }
    }
    // content cut off by a box that hides overflow
    if ((cs.overflowX === 'hidden' || cs.overflow === 'hidden') && (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 4) && el.innerText?.trim()) add('content cut off', el, `${el.scrollWidth}x${el.scrollHeight} in ${el.clientWidth}x${el.clientHeight}`);
  }
  // buttons and tiles that sit on top of each other
  const taps = all.filter(e => e.matches('button,.choice,.tile,input,a,[data-k],[data-g]') && !e.closest('.keys'));
  for (let i = 0; i < taps.length; i++) for (let j = i + 1; j < taps.length; j++) {
    const a = taps[i], b = taps[j]; if (a.contains(b) || b.contains(a)) continue;
    const p = a.getBoundingClientRect(), q = b.getBoundingClientRect();
    const ox = Math.min(p.right, q.right) - Math.max(p.left, q.left), oy = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
    if (ox > 4 && oy > 4) add('buttons overlap', a, 'with ' + where(b));
  }
  // tap targets that are too small for small fingers
  for (const b of taps) { const r = b.getBoundingClientRect(); if (b.matches('button,.choice,.tile') && !b.matches('.rw') && (r.width < 36 || r.height < 36) && !b.closest('.palette,.ladder')) add('tap target small', b, `${Math.round(r.width)}x${Math.round(r.height)}`); }
  return out;
}

(async () => {
  const exe = await chromium.executablePath();
  const browser = await puppeteer.launch({executablePath: exe, args: [...chromium.args, '--allow-file-access-from-files'], headless: true, env: {...process.env, FONTCONFIG_PATH: '/etc/fonts', FONTCONFIG_FILE: '/etc/fonts/fonts.conf'}});
  const found = new Map(); let screens = 0;
  const note = (screen, view, list) => { screens++; for (const p of list) { const k = `${p.kind} | ${screen.replace(/ L\d+$/, '')} | ${p.where}`; const v = found.get(k) || {n: 0, views: new Set(), eg: p, screens: new Set()}; v.n++; v.views.add(view); v.screens.add(screen); found.set(k, v); } };
  const runView = async ([w, h]) => {
    const view = `${w}x${h}`, bctx = await browser.createBrowserContext(), pg = await bctx.newPage(); // own storage per size, so sizes checked side by side don't overwrite each other
    await pg.setViewport({width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true});
    pg.on('console', m => m.text().startsWith('NO LOCK') && console.log(view, m.text()));
    pg.on('pageerror', e => note('page error', view, [{kind: 'script error', where: e.message.slice(0, 80), text: '', extra: ''}]));
    // anything the page's security policy (index.html) blocks shows as a problem too
    pg.on('console', m => /Content Security Policy/i.test(m.text()) && note('blocked by the security policy', view, [{kind: 'security policy', where: m.text().slice(0, 120), text: '', extra: ''}]));
    let seed = null;
    await pg.evaluateOnNewDocument(() => { const s = window.name; if (s.startsWith('seed:')) { localStorage.clear(); localStorage.setItem('mynu.v1', s.slice(5)); } });
    const load = async (lang, age, extra = {}) => {
      const kid = (id, name, age, av) => ({id, name, age, lang, av, stars: 140, flowers: 12, stickers: ['s1', 's2'], games: {}, today: {d: '', ms: 0}});
      const data = JSON.stringify(Object.assign({pin: 'x', now: 'a', set: {region: process.env.REGION || 'IN'}, kids: [kid('a', 'Ananya Krishnamurthy', age, '🐯'), kid('b', 'Vihaan', 5, '🦊')]}, extra));
      await pg.goto('about:blank'); await pg.evaluate(d => { window.name = 'seed:' + d; }, data);
      await pg.goto('file://' + site + '/index.html'); await pg.addStyleTag({content: FONTS}); await sleep(150);
      await pg.evaluate(() => { window.name = ''; const db = window.__mynu.db(); db.kids.forEach(k => { Object.assign(k.set, {rounds: 8, sitMax: 999, daily: 0, auto: false, breaks: false}); k.sit = {done: 0, at: 0, start: 0}; }); window.__mynu.route(); });
      await sleep(100);
    };
    const snap = async screen => { await sleep(450); note(screen, view, await pg.evaluate(check)); };
    for (const lang of ['en', 'hi']) {
      for (const age of quick ? [3, 8, 12] : [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]) {
        await load(lang, age); await snap(`${lang} home age ${age}`);
        const games = await pg.$$eval('[data-g]', b => [...new Set(b.map(x => x.dataset.g))]);
        const free = await pg.$$eval('[data-f]', b => [...new Set(b.map(x => x.dataset.f))]);
        if (age === 8 || age === 3) for (const f of free) { await pg.evaluate(() => window.__mynu.route()); await sleep(60); await pg.click(`[data-f="${f}"]`).catch(() => {}); await snap(`${lang} ${f}`); }
        // Story time: every page of every story, its question and its end
        if (free.includes('stories')) for (const id of await pg.evaluate(() => window.STORIES.map(s => s.id))) {
          await pg.evaluate(() => { window.__mynu.db().kids[0].sit = {done: 0, at: 0, start: 0}; window.__mynu.stories(); }); await sleep(60); await pg.click(`[data-story="${id}"]`).catch(() => {});
          for (let p = 1; p <= 6 && await pg.$('#snext'); p++) { await snap(`${lang} story ${id} page ${p}`); await pg.click('#snext').catch(() => {}); }
          await snap(`${lang} story ${id} question`); await pg.click('[data-c]').catch(() => {}); await snap(`${lang} story ${id} end`);
        }
        if (age !== 8 && age !== 3) continue;
        // the shop: every shelf, and every thing as owned, affordable and not yet
        for (const shelf of ['mynu', 'garden', 'places', 'colours']) { await pg.evaluate(s => window.__mynu.shop(s), shelf); await snap(`${lang} shop ${shelf}`); }
        for (const [state, spent] of [['later', 136], ['can', 100]]) for (const id of await pg.evaluate(() => window.Shop.ITEMS.filter(i => !i.gift).map(i => i.id))) {
          await pg.evaluate((id, spent) => { const k = window.__mynu.db().kids[0]; k.spent = spent; k.owned = []; k.paid = {}; window.__mynu.shopItem(id); }, id, spent); await snap(`${lang} shop ${id} ${state}`);
        }
        await pg.evaluate(() => { const k = window.__mynu.db().kids[0]; k.spent = 0; k.stars = 600; k.owned = []; k.paid = {}; for (const i of window.Shop.ITEMS) window.Shop.buy(k, i.id); window.__mynu.shopItem('wheel'); }); await snap(`${lang} shop owned`);
        for (const f of ['garden', 'dress', 'rangoli']) { await pg.evaluate(f => window.__mynu[f](), f); await snap(`${lang} ${f} with everything`); }
        await pg.evaluate(() => window.__mynu.shop('garden')); await snap(`${lang} shop all owned`);
        // the garden between visits: every stage in the pots, a visitor waiting, the vase, a wish on home, the seeds shelf, garden friends
        await pg.evaluate(() => { const k = window.__mynu.db().kids[0]; k.gday = 5; k.pots = [{s: 'rose', d: 5}, {s: 'sunseed', d: 4}, {s: 'marigold', d: 3}, {s: 'hibiscus', d: 1}, null, null]; k.visitor = 'peacock'; k.vase = 12; k.met = ['duck', 'bee']; window.__mynu.garden(); }); await snap(`${lang} garden pots and visitor`);
        await pg.evaluate(() => { const k = window.__mynu.db().kids[0]; k.wish = 'wheel'; k.owned = k.owned.filter(x => x !== 'wheel'); k.spent = 590; window.__mynu.home(); }); await snap(`${lang} home with a wish`);
        await pg.evaluate(() => window.__mynu.shop('seeds')); await snap(`${lang} shop seeds`);
        await pg.evaluate(() => window.__mynu.shopItem('rose')); await snap(`${lang} shop seed`);
        await pg.evaluate(() => { window.__mynu.db().kids[0].pots = Array(6).fill({s: 'rose', d: 0}); window.__mynu.shopItem('rose'); }); await snap(`${lang} shop seed pots full`);
        await pg.evaluate(() => window.__mynu.stickers()); await snap(`${lang} stickers and friends`);
        await pg.evaluate(() => { const k = window.__mynu.db().kids[0]; k.stickers = Object.values(window.STICKERS).flat(); window.__mynu.stickerPick(() => {}); }); await snap(`${lang} seed packet`);
        await pg.evaluate(() => { const k = window.__mynu.db().kids[0]; k.packets = 1; window.__mynu.seedChoose(); }); await snap(`${lang} choose a free seed`);
        // Mynu's house at every step, 12 pots with mango trees, the basket, a festival decoration, the house and pot in the shop
        for (let h = 1; h <= 5; h++) { await pg.evaluate(h => { const k = window.__mynu.db().kids[0]; k.house = h; k.gday = 20; k.pots = Array.from({length: 12}, (_, i) => i < 5 ? {s: 'mango', d: 20 - i * 2} : i < 9 ? {s: 'rose', d: 18} : null); k.basket = 33; k.owned.push('xmastree'); k.festQ = [{id: 'christmas', item: 'xmastree', gift: true}, {id: 'holi', item: 'holi', gift: true}]; k.owned.push('holi'); window.__mynu.garden(); }, h); await snap(`${lang} garden house ${h}`); }
        for (const h of [0, 2, 4, 5]) { await pg.evaluate(h => { const k = window.__mynu.db().kids[0]; k.house = h; k.spent = 0; window.__mynu.shopItem('house'); }, h); await snap(`${lang} shop house ${h}`); }
        await pg.evaluate(() => { window.__mynu.db().kids[0].pots = [null]; window.__mynu.shopItem('pot'); }); await snap(`${lang} shop pot`);
        await pg.evaluate(() => window.__mynu.shopItem('mango')); await snap(`${lang} shop mango`);
        await pg.evaluate(() => { const k = window.__mynu.db().kids[0]; k.vaseF = ['rose', 'hibiscus', 'marigold', 'sunseed', 'rose', 'rose', 'marigold', 'hibiscus']; k.vase = 120; window.__mynu.garden(); }); await snap(`${lang} garden full vase`);
        await pg.evaluate(() => window.__mynu.dayDone()); await snap(`${lang} day done with garden`);
        await pg.evaluate(() => { const k = window.__mynu.db().kids[0]; k.owned = k.owned.filter(x => !['feather', 'goldflower', 'goldwings'].includes(x)); k.stars = 650; window.__mynu.dress(); }); await snap(`${lang} dress before gifts`);
        for (const g of games) {
          const levels = await pg.evaluate(g => window.GAMES.find(x => x.id === g).levels, g);
          for (let L = 1; L <= levels; L++) for (let i = 0; i < (quick ? 1 : 3); i++) {
            await pg.evaluate((g, L) => { const db = window.__mynu.db(), k = db.kids[0]; k.games[g] = {lvl: L, best: L, placed: true, found: L, plays: 5, streak: 0}; k.sit = {done: 0, at: 0, start: 0}; window.__mynu.route(); }, g, L);
            await sleep(40); await pg.click(`[data-g="${g}"]`).catch(() => {}); await snap(`${lang} ${g} L${L}`);
            // games for older children: a first mistake shows a tip, so check the screen with the tip too
            if (await pg.evaluate(g => window.GAMES.find(x => x.id === g).up && !!window.__mynuQ?.aid, g)) { await pg.evaluate(() => { const q = window.__mynuQ, b = [...document.querySelectorAll('#ans .choice')]; b[q.choices.findIndex(c => !c.ok)]?.click(); }); await sleep(60); await snap(`${lang} ${g} L${L} tip`); }
          }
        }
        // a full round to the end screen, on one game
        await load(lang, age);
        
        if (!(await pg.$('[data-g]'))) note(`${lang} before round`, view, [{kind: 'no game tiles after load', where: await pg.evaluate(() => document.body.className + ' ' + (document.querySelector('h1,.bubble')?.textContent || '')), text: '', extra: ''}]);
        else await pg.click('[data-g]'); for (let i = 0; i < 8; i++) {
          const done = await pg.$('#ok'); if (done) break;
          await pg.evaluate(() => { const q = window.__mynuQ; if (!q?.choices) return; const b = [...document.querySelectorAll('#ans .choice')]; b[q.choices.findIndex(c => c.ok)]?.click(); });
          await sleep(1800);
        }
        if (await pg.$('#ok')) await snap(`${lang} round done`);
      }
      // screens for choosing who plays, grown-ups, PIN, night and mealtime
      await load(lang, 8); await pg.evaluate(() => { window.__mynu.db().now = null; window.__mynu.route(); }); await snap(`${lang} who plays`);
      await load(lang, 8, {pin: null}); await snap(`${lang} choose PIN`);
      await load(lang, 8); await pg.evaluate(() => { const l = document.querySelector('#lock'); if (!l) console.log('NO LOCK', document.body.className, document.querySelector('h1,.bubble')?.textContent); l?.dispatchEvent(new PointerEvent('pointerdown')); });
      await sleep(2300); await pg.evaluate(() => document.querySelector('#lock')?.dispatchEvent(new PointerEvent('pointerup'))); await snap(`${lang} PIN gate`);
      await pg.click('#forgot').catch(() => {}); await snap(`${lang} forgot PIN`);
      await load(lang, 8, {pinAsk: Date.now() + 1e7, pinResets: ['29/12/2026', '30/12/2026']}); await pg.evaluate(() => window.parentArea?.());
      await pg.evaluate(() => { const l = document.querySelector('#lock'); if (!l) console.log('NO LOCK', document.body.className, document.querySelector('h1,.bubble')?.textContent); l?.dispatchEvent(new PointerEvent('pointerdown')); }); await sleep(2300);
      await pg.evaluate(() => document.querySelector('#lock')?.dispatchEvent(new PointerEvent('pointerup'))); await snap(`${lang} PIN gate with reset asked`);
      await pg.click('#forgot').catch(() => {}); await snap(`${lang} reset waiting`);
      await load(lang, 8); await pg.evaluate(() => window.__mynu.parent(false)); await snap(`${lang} grown-ups`);
      await pg.evaluate(() => document.querySelectorAll('details').forEach(d => d.open = true)); await new Promise(r => setTimeout(r, 200)); await snap(`${lang} grown-ups, all open`);
      await pg.evaluate(() => { const e = new Event('beforeinstallprompt'); e.prompt = () => {}; e.userChoice = Promise.resolve({outcome: 'dismissed'}); dispatchEvent(e); }); await snap(`${lang} grown-ups with the home-screen card`);
      for (let c = 0; c < 6; c++) { await load(lang, 8); await pg.evaluate((lang, c) => { window.__mynu.guide(null, c); if (lang === 'hi' && document.querySelector('#gl')?.textContent.includes('हिन्दी')) document.querySelector('#gl').click(); }, lang, c); await snap(`${lang} guide card ${c + 1}`); }
      await load(lang, 8); await pg.evaluate(() => window.__mynu.moveScreen(() => {})); await snap(`${lang} move to another phone`);
      await load(lang, 8); await pg.evaluate(lang => window.__mynu.aboutScreen(() => {}, lang), lang); await snap(`${lang} about`);
      await load(lang, 8); await pg.evaluate(() => { const k = window.__mynu.db().kids[0]; Object.assign(k.set, {rounds: 1}); k.sit = {done: 1, at: Date.now(), start: Date.now()}; window.__mynu.route(); }); await snap(`${lang} night or rest`);
    }
    await pg.close();
  };
  const views = [...VIEWS]; await Promise.all([0, 1, 2].map(async () => { while (views.length) await runView(views.shift()); }));
  await browser.close();
  console.log(`${screens} screens checked at ${VIEWS.map(v => v.join('x')).join(', ')}`);
  const rows = [...found.entries()].sort((a, b) => b[1].n - a[1].n);
  console.log(`${rows.length} kinds of problem`);
  for (const [k, v] of rows) console.log(`- ${k} | x${v.n} | views ${[...v.views].join(' ')} | e.g. "${v.eg.text}" ${v.eg.extra} | screens: ${[...v.screens].slice(0, 4).join('; ')}`);
})().catch(e => { console.log('ERR', e.stack); process.exit(1); });

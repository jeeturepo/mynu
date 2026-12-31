// The garden between visits: seeds that grow by the day, a visitor who waits to be met, and a wish to save for.
// Nothing here touches the screen. Nothing is ever lost by staying away: plants never wilt, a visitor waits, there is no count of days in a row.
// Checked by test/garden.mjs.
window.Garden = (() => {
  const POTS = 6, MAX_POTS = 12; // 6 to start; more can be bought in the shop, up to 12
  // Seeds: bought for stars in the shop (shop.js, the seeds shelf), or one free a day for children without stars. A stage a day: seed, sprout, leaves, flower.
  // A mango tree grows over 7 garden days (days the game is opened): seed, sprout, leaves, a young tree, then a mango; it stays and fruits again 2 garden days after picking.
  const STAGES = ['🌰', '🌱', '🌿'], TREE = ['🌰', '🌱', '🌿', '🌳', '🥭'];
  // Visitors: some come to any garden, others only to something the child put there
  const VISITORS = [
    {id: 'butterfly', em: '🦋'}, {id: 'bee', em: '🐝'}, {id: 'ladybird', em: '🐞'}, {id: 'snail', em: '🐌'},
    {id: 'duck', em: '🦆', needs: 'fountain'}, {id: 'frog', em: '🐸', needs: 'fountain'}, {id: 'squirrel', em: '🐿️', needs: 'tree'},
    {id: 'parrot', em: '🦜', needs: ['palm', 'mango']}, {id: 'hedgehog', em: '🦔', needs: 'tent'}, {id: 'owl', em: '🦉', needs: 'lantern'},
    {id: 'peacock', em: '🦚', needs: 'rainbow'}, {id: 'monkey', em: '🐒', needs: 'carousel'}, {id: 'elephant', em: '🐘', needs: 'mela'}, {id: 'camel', em: '🐪', needs: 'wheel'},
    {id: 'cow', em: '🐄', needs: ['paddy', 'wheat']}, {id: 'eagle', em: '🦅', needs: 'kite'},
    {id: 'rabbit', em: '🐇', needs: 'mushroom'}, {id: 'sparrow', em: '🐦', needs: 'sunflower'},
  ];
  const seed = id => Shop.ITEMS.find(s => s.seed && s.id === id);
  const comes = (v, decor) => !v.needs || [].concat(v.needs).some(n => decor.includes(n)); // a visitor needs one of these in the garden
  const visitor = id => VISITORS.find(v => v.id === id);

  function upgrade(k) {
    k.pots = Array.isArray(k.pots) ? k.pots.slice(0, MAX_POTS) : [];
    while (k.pots.length < POTS) k.pots.push(null);
    k.pots = k.pots.map(p => p && seed(p.s) && Number.isInteger(p.d) ? {s: p.s, d: p.d} : null);
    k.gday = Number.isInteger(k.gday) && k.gday >= 0 ? k.gday : 0;
    k.vase = Number.isInteger(k.vase) && k.vase >= 0 ? k.vase : 0;
    k.basket = Number.isInteger(k.basket) && k.basket >= 0 ? k.basket : 0; // mangoes picked
    k.house = Number.isInteger(k.house) && k.house >= 0 ? Math.min(5, k.house) : 0; // steps of Mynu's house built (shop.js)
    k.vaseF = Array.isArray(k.vaseF) ? k.vaseF.filter(id => seed(id)).slice(-8) : []; // the last flowers picked, shown in the vase
    // a seed packet comes in place of a sticker once the sticker book is full; a full book from before counts from now
    k.packets = Number.isInteger(k.packets) && k.packets >= 0 ? k.packets : 0;
    if (!Number.isInteger(k.packGiven)) { const left = Object.values(globalThis.STICKERS || {}).flat().filter(s => !(k.stickers || []).includes(s)).length;
      k.packGiven = left ? 0 : Math.max(0, Math.floor((k.stars || 0) / 10) - (k.stickers || []).length); }
    k.met = Array.isArray(k.met) ? k.met.filter(id => visitor(id)) : [];
    if (k.visitor && !visitor(k.visitor)) k.visitor = null;
    if (k.wish !== undefined && typeof k.wish !== 'string') k.wish = null;
    return k;
  }
  // A new day seen on this phone moves the garden one day on, however long the child was away; the clock going back moves nothing.
  // Returns true when it moved.
  function newDay(k, dateText, now, decor, canDraw = () => true) {
    if (k.gdate === dateText) return false;
    if (k.gat && now < k.gat) { k.gdate = dateText; k.gat = now; return false; } // the clock went back: nothing grows now, and the next real day carries on
    const first = !k.gdate;
    k.gdate = dateText; k.gat = now;
    if (!first) k.gday++; // the first visit starts the count: nothing grows yet, but a visitor may come
    // a new visitor only when nobody is waiting: one who hasn't been met yet stays
    if (!k.visitor) {
      const can = VISITORS.filter(v => comes(v, decor) && canDraw(v.em));
      const fresh = can.filter(v => !k.met.includes(v.id)), from = fresh.length ? fresh : can;
      if (from.length) k.visitor = from[(k.gday * 7 + k.met.length) % from.length].id;
    }
    return !first || !!k.visitor;
  }
  // flowers: 0 seed, 1 sprout, 2 leaves, 3 flower. Mango tree: 0 seed, 1 sprout (days 1-2), 2 leaves (3-4), 3 young tree (5-6), 4 mangoes (7 on)
  const days = (k, pot) => Math.max(0, k.gday - pot.d);
  const stage = (k, pot) => { const d = days(k, pot); return seed(pot.s).tree ? (d >= 7 ? 4 : d >= 5 ? 3 : d >= 3 ? 2 : d >= 1 ? 1 : 0) : Math.min(3, d); };
  const grown = (k, pot) => stage(k, pot) === (seed(pot.s).tree ? 4 : 3);
  const look = (k, pot) => { const st = stage(k, pot); return seed(pot.s).tree ? TREE[st] : st >= 3 ? seed(pot.s).em : STAGES[st]; };
  // what stands in the garden for visitors: things bought, and a mango tree once it is a tree
  const decorOf = (k, owned) => [...owned, ...(k.pots.some(p => p && seed(p.s).tree && stage(k, p) >= 3) ? ['mango'] : [])];
  // Festivals: around each date (a week before to a week after) Mynu greets the child once that year, and puts the festival's
  // decoration in the garden for free if they don't have it yet. Decorations stay in the shop all year, so nobody misses out,
  // and nothing in the shop says "free this week". Grown-ups can turn this off for each child. Dates: India's 2027 holiday list
  // and 2028 calendars; '12-25' means every year. Add more years here.
  const FESTIVALS = [
    {id: 'christmas', item: 'xmastree', dates: ['12-25']}, {id: 'sankranti', item: 'kite', dates: ['01-14']}, {id: 'vaisakhi', item: 'wheat', dates: ['04-14']},
    {id: 'eid', item: 'moon', dates: ['2027-03-10', '2028-02-26']}, {id: 'holi', item: 'holi', dates: ['2027-03-22', '2028-03-11']},
    {id: 'buddha', item: 'fullmoon', dates: ['2027-05-20', '2028-05-08']}, {id: 'onam', item: 'pookalam', dates: ['2027-09-12', '2028-09-01']},
    {id: 'diwali', item: 'diya', dates: ['2027-10-29', '2028-10-17']}, {id: 'gurpurab', item: 'lantern', dates: ['2027-11-14', '2028-11-02']},
  ];
  // returns the festivals greeted now, as {id, item, gift}; they wait in k.festQ until the child opens the garden
  function festival(k, now = new Date()) {
    k.festSeen = k.festSeen && typeof k.festSeen === 'object' ? k.festSeen : {}; k.festQ = Array.isArray(k.festQ) ? k.festQ : [];
    const out = [];
    for (const f of FESTIVALS) for (const d of f.dates) for (const y of d.length === 5 ? [now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1] : [+d.slice(0, 4)]) {
      const at = new Date((d.length === 5 ? `${y}-${d}` : d) + 'T12:00:00');
      if (Math.abs(now - at) > 7.5 * 864e5 || k.festSeen[f.id] === y) continue;
      k.festSeen[f.id] = y;
      const gift = !(k.owned || []).includes(f.item); if (gift) k.owned.push(f.item);
      const g = {id: f.id, item: f.item, gift}; k.festQ.push(g); out.push(g);
    }
    return out;
  }
  const freePot = k => k.pots.findIndex(p => !p);
  function addPot(k) { if (k.pots.length >= MAX_POTS) return false; k.pots.push(null); return true; }
  function plant(k, id) { const i = freePot(k); if (i < 0 || !seed(id)) return -1; k.pots[i] = {s: id, d: k.gday}; return i; }
  // a grown flower is picked into the vase, which frees its pot
  function pick(k, i) {
    const p = k.pots[i]; if (!p || !grown(k, p)) return false;
    if (seed(p.s).tree) { k.basket++; p.d = k.gday - 5; return 'mango'; } // one mango; the tree stays and fruits again 2 garden days later
    k.pots[i] = null; k.vase++; k.vaseF = [...(k.vaseF || []), p.s].slice(-8); return 'flower';
  }
  function meet(k) { const v = k.visitor; if (!v) return null; k.visitor = null; if (!k.met.includes(v)) k.met.push(v); return v; }
  const trees = k => k.pots.filter(p => p && seed(p.s)?.tree).length;
  return {POTS, MAX_POTS, VISITORS, FESTIVALS, seed, visitor, comes, upgrade, newDay, stage, grown, look, decorOf, festival, trees, freePot, addPot, plant, pick, meet};
})();

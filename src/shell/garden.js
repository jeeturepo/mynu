// The garden between visits: seeds that grow by the day, a visitor who waits to be met, and a wish to save for.
// Nothing here touches the screen. Nothing is ever lost by staying away: plants never wilt, a visitor waits, there is no count of days in a row.
// Checked by test/garden.mjs.
window.Garden = (() => {
  const POTS = 6;
  // Seeds: bought for stars in the shop (shop.js, the seeds shelf), or one free a day for children without stars. A stage a day: seed, sprout, leaves, flower.
  const STAGES = ['🌰', '🌱', '🌿'];
  // Visitors: some come to any garden, others only to something the child put there
  const VISITORS = [
    {id: 'butterfly', em: '🦋'}, {id: 'bee', em: '🐝'}, {id: 'ladybird', em: '🐞'}, {id: 'snail', em: '🐌'},
    {id: 'duck', em: '🦆', needs: 'fountain'}, {id: 'frog', em: '🐸', needs: 'fountain'}, {id: 'squirrel', em: '🐿️', needs: 'tree'},
    {id: 'parrot', em: '🦜', needs: 'palm'}, {id: 'hedgehog', em: '🦔', needs: 'tent'}, {id: 'owl', em: '🦉', needs: 'lantern'},
    {id: 'peacock', em: '🦚', needs: 'rainbow'}, {id: 'monkey', em: '🐒', needs: 'carousel'}, {id: 'elephant', em: '🐘', needs: 'mela'}, {id: 'camel', em: '🐪', needs: 'wheel'},
    {id: 'cow', em: '🐄', needs: 'paddy'}, {id: 'eagle', em: '🦅', needs: 'kite'},
    {id: 'rabbit', em: '🐇', needs: 'mushroom'}, {id: 'sparrow', em: '🐦', needs: 'sunflower'},
  ];
  const seed = id => Shop.ITEMS.find(s => s.seed && s.id === id);
  const visitor = id => VISITORS.find(v => v.id === id);

  function upgrade(k) {
    k.pots = Array.isArray(k.pots) ? k.pots.slice(0, POTS) : [];
    while (k.pots.length < POTS) k.pots.push(null);
    k.pots = k.pots.map(p => p && seed(p.s) && Number.isInteger(p.d) ? {s: p.s, d: p.d} : null);
    k.gday = Number.isInteger(k.gday) && k.gday >= 0 ? k.gday : 0;
    k.vase = Number.isInteger(k.vase) && k.vase >= 0 ? k.vase : 0;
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
      const can = VISITORS.filter(v => (!v.needs || decor.includes(v.needs)) && canDraw(v.em));
      const fresh = can.filter(v => !k.met.includes(v.id)), from = fresh.length ? fresh : can;
      if (from.length) k.visitor = from[(k.gday * 7 + k.met.length) % from.length].id;
    }
    return !first || !!k.visitor;
  }
  // 0 seed, 1 sprout, 2 leaves, 3 flower
  const stage = (k, pot) => Math.min(3, Math.max(0, k.gday - pot.d));
  const look = (k, pot) => { const st = stage(k, pot); return st >= 3 ? seed(pot.s).em : STAGES[st]; };
  const freePot = k => k.pots.findIndex(p => !p);
  function plant(k, id) { const i = freePot(k); if (i < 0 || !seed(id)) return -1; k.pots[i] = {s: id, d: k.gday}; return i; }
  // a grown flower is picked into the vase, which frees its pot
  function pick(k, i) { const p = k.pots[i]; if (!p || stage(k, p) < 3) return false; k.pots[i] = null; k.vase++; k.vaseF = [...(k.vaseF || []), p.s].slice(-8); return true; }
  function meet(k) { const v = k.visitor; if (!v) return null; k.visitor = null; if (!k.met.includes(v)) k.met.push(v); return v; }
  return {POTS, VISITORS, seed, visitor, upgrade, newDay, stage, look, freePot, plant, pick, meet};
})();

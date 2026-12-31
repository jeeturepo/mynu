// Moving everything to another phone: what goes in the file, reading a file safely, and adding it to what's on this phone.
// Nothing here touches the screen or the saved data. Checked by test/move.mjs.
window.Move = (() => {
  const KIND = 'mynu-garden', V = 1;
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const int = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi ? x : null;
  const str = (x, max) => typeof x === 'string' ? x.slice(0, max) : '';

  // The file: every child, the grown-up PIN (only as its hash) and the phone's voice settings
  const save = (db, at = Date.now()) => JSON.stringify({kind: KIND, v: V, at, pin: db.pin || null,
    set: {voice: db.set.voice, sound: db.set.sound}, kids: db.kids.map(({sit, ...k}) => k)}); // today's minutes go too, so moving doesn't give a fresh day

  // Anybody could have made the file, so only what the game knows how to use is kept, and every value is checked
  const AGES = [1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
  // only the limits that the grown-ups area offers
  const OFFER = {rounds: [2, 4, 6, 8, 10, 12], sitMax: [10, 15, 20, 30, 40, 60], daily: [15, 30, 60, 90, 120, 150, 180, 0], mealStep: [1, 2, 3], bed: [0, 19, 20, 21, 22]};
  function read(text, games, langs, day = '') {
    let d; try { d = JSON.parse(String(text).replace(/^\uFEFF/, '')); } catch { return {bad: 'other'}; }
    if (!isObj(d) || d.kind !== KIND || !Array.isArray(d.kids)) return {bad: 'other'};
    if (!(d.v <= V)) return {bad: 'newer'};
    const kids = [], ids = new Set();
    for (const k of d.kids.slice(0, 12)) {
      if (!isObj(k) || !/^[a-z0-9]{1,24}$/.test(k.id) || ids.has(k.id)) continue;
      const age = AGES.includes(k.age) ? k.age : null; if (!age) continue;
      const g = {};
      for (const game of games) { const s = isObj(k.games) && k.games[game.id]; if (!isObj(s)) continue;
        const lvl = int(s.lvl, 1, game.levels); if (!lvl) continue;
        g[game.id] = {lvl, best: int(s.best, 0, game.levels) ?? lvl, plays: int(s.plays, 0, 1e6) ?? 0, streak: int(s.streak, 0, 10) ?? 0, weak: int(s.weak, 0, 10) ?? 0,
          ...(typeof s.placed === 'boolean' && {placed: s.placed}), ...(int(s.found, 1, game.levels) && {found: s.found}),
          seen: (Array.isArray(s.seen) ? s.seen : []).filter(x => typeof x === 'string' && x.length < 12).slice(-60)}; }
      const set = isObj(k.set) ? k.set : {}, sets = {};
      for (const key of Object.keys(OFFER)) if (OFFER[key].includes(set[key])) sets[key] = set[key];
      for (const key of ['scores', 'slow', 'breaks', 'meal', 'autoNext', 'auto', 'fest']) if (typeof set[key] === 'boolean') sets[key] = set[key];
      ids.add(k.id);
      kids.push({id: k.id, name: str(k.name, 30), ...(str(k.say, 24).trim() && {say: str(k.say, 24).trim()}), age, lang: langs.includes(k.lang) ? k.lang : langs[0], av: str(k.av, 8) || '🐯',
        stars: int(k.stars, 0, 1e7) ?? 0, flowers: int(k.flowers, 0, 1e7) ?? 0,
        stickers: (Array.isArray(k.stickers) ? k.stickers : []).filter(x => typeof x === 'string' && x.length <= 16).slice(0, 500),
        outfit: str(k.outfit, 24) || 'none', scene: str(k.scene, 24) || 'garden', games: g, set: sets,
        // the shop: stars spent, things owned and what was paid for each (a file from before the shop has none: shop.js gives back what it had)
        spent: int(k.spent, 0, 1e7) ?? 0, owned: (Array.isArray(k.owned) ? k.owned : []).filter(x => typeof x === 'string' && /^[a-z]{1,16}$/.test(x)).slice(0, 300),
        paid: Object.fromEntries(Object.entries(isObj(k.paid) ? k.paid : {}).filter(([id, n]) => /^[a-z]{1,16}$/.test(id) && int(n, 1, 1000)).slice(0, 300)), ...(k.shop === 1 && {shop: 1}),
        // the garden between visits (garden.js): pots, days grown, the vase, visitors met, one waiting, and a wish
        pots: (Array.isArray(k.pots) ? k.pots : []).slice(0, 12).map(p => isObj(p) && /^[a-z0-9]{1,16}$/.test(p.s) && int(p.d, 0, 1e6) !== null ? {s: p.s, d: p.d} : null),
        gday: int(k.gday, 0, 1e6) ?? 0, vase: int(k.vase, 0, 1e6) ?? 0, sown: int(k.sown, 0, 1e7) ?? 0, packets: int(k.packets, 0, 1e4) ?? 0, basket: int(k.basket, 0, 1e6) ?? 0, house: int(k.house, 0, 5) ?? 0, ...(Number.isInteger(k.packGiven) && {packGiven: int(k.packGiven, 0, 1e6) ?? 0}), // no count in an older file: garden.js works it out
        vaseF: (Array.isArray(k.vaseF) ? k.vaseF : []).filter(x => typeof x === 'string' && /^[a-z0-9]{1,16}$/.test(x)).slice(-8),
        met: (Array.isArray(k.met) ? k.met : []).filter(x => typeof x === 'string' && /^[a-z]{1,16}$/.test(x)).slice(0, 100),
        ...(typeof k.visitor === 'string' && /^[a-z]{1,16}$/.test(k.visitor) && {visitor: k.visitor}),
        ...(typeof k.wish === 'string' && /^[a-z0-9]{1,16}$/.test(k.wish) && {wish: k.wish}),
        today: isObj(k.today) && k.today.d === day && day ? {d: day, ms: int(Math.round(k.today.ms), 0, 864e5) ?? 0} : {d: '', ms: 0}});
    }
    if (!kids.length) return {bad: 'empty'};
    const pin = typeof d.pin === 'string' && /^[0-9a-f]{64}$/.test(d.pin) ? d.pin : null;
    if (!pin) for (const k of kids) k.set = {}; // a file without a grown-up PIN brings no play limits: this phone's age limits apply
    return {at: int(d.at, 0, 8.64e15) ?? 0, pin,
      set: isObj(d.set) ? {voice: d.set.voice !== false, sound: d.set.sound !== false} : null, kids};
  }

  // Adds the file to what's here. A child who is on both phones keeps the most of everything: stars, stickers, and the higher level in each game
  function merge(db, got, defaults) {
    const now = {added: [], updated: []};
    for (const t of got.kids) {
      const m = db.kids.find(k => k.id === t.id);
      if (!m) { db.kids.push({...t, set: {...defaults(t.age), ...t.set, auto: !Object.keys(t.set).filter(x => x !== 'bed').length}, sit: {done: 0, at: 0, start: 0}}); now.added.push(t.name || t.av); continue; }
      if (t.today.d && t.today.d === m.today?.d) m.today.ms = Math.max(m.today.ms, t.today.ms); else if (t.today.d) m.today = {...t.today}; // the file's day is today (read() checked), so it replaces an older day
      m.stars = Math.max(m.stars, t.stars); m.flowers = Math.max(m.flowers, t.flowers);
      m.stickers = [...new Set([...m.stickers, ...t.stickers])];
      m.owned = [...new Set([...(m.owned || []), ...(t.owned || [])])]; m.paid = {...t.paid, ...m.paid};
      m.sown = Math.max(m.sown || 0, t.sown || 0);
      m.spent = Math.min(m.stars, m.sown + Object.entries(m.paid).reduce((a, [id, n]) => a + (m.owned.includes(id) ? n : 0), 0)); // everything owned on either phone, paid for once
      m.gday = Math.max(m.gday || 0, t.gday); m.vase = Math.max(m.vase || 0, t.vase); m.packets = Math.max(m.packets || 0, t.packets); m.basket = Math.max(m.basket || 0, t.basket); m.house = Math.max(m.house || 0, t.house);
      if ((t.pots || []).length > (m.pots || []).length) m.pots = [...(m.pots || []), ...Array(t.pots.length - (m.pots || []).length).fill(null)]; // pots bought on either phone
      if (Number.isInteger(t.packGiven)) m.packGiven = Math.max(m.packGiven ?? 0, t.packGiven); if (!(m.vaseF || []).length) m.vaseF = t.vaseF; m.met = [...new Set([...(m.met || []), ...t.met])];
      if (!(m.pots || []).some(Boolean)) m.pots = t.pots; m.visitor ||= t.visitor; m.wish ||= t.wish;
      for (const [id, s] of Object.entries(t.games)) { const a = m.games[id];
        if (!a || s.best > (a.best || 0) || (s.best === (a.best || 0) && s.plays > a.plays)) m.games[id] = {...s, seen: [...new Set([...(a?.seen || []), ...s.seen])].slice(-60)}; }
      now.updated.push(m.name || m.av);
    }
    if (!db.pin && got.pin) { db.pin = got.pin; now.pin = true; }
    if (!db.kids.length) return now;
    db.now ??= db.kids[0].id;
    return now;
  }
  return {save, read, merge, KIND};
})();

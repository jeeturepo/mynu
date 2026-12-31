// Mynu's shop: what a child can buy with the stars they earned, and the rules for spending them.
// Nothing here touches the screen. Stars are never money: there is nothing to buy with real money, ever.
// k.stars = stars earned ever (only goes up), k.spent = stars spent, k.owned = ids of things bought or given,
// k.paid = {id: stars paid}, so a thing can be given back for its stars. Checked by test/shop.mjs.
window.Shop = (() => {
  // One price list for every age, because siblings compare. Something small after one sitting; the biggest in about a day.
  const ITEMS = [
    // Mynu: one thing to wear at a time (drawn in app.js)
    {id: 'party', shelf: 'mynu', price: 8, em: '🥳'}, {id: 'cap', shelf: 'mynu', price: 10, em: '🧢'}, {id: 'bow', shelf: 'mynu', price: 10, em: '🎀'},
    {id: 'scarf', shelf: 'mynu', price: 12, em: '🧣'}, {id: 'glasses', shelf: 'mynu', price: 15, em: '👓'}, {id: 'chhata', shelf: 'mynu', price: 18, em: '☂️'},
    {id: 'bat', shelf: 'mynu', price: 20, em: '🏏'}, {id: 'garland', shelf: 'mynu', price: 22, em: '🌼'}, {id: 'headphones', shelf: 'mynu', price: 25, em: '🎧'}, {id: 'crown', shelf: 'mynu', price: 30, em: '👑'},
    // Golden gifts: given by Mynu at stars earned ever, never sold, so earning keeps meaning something
    {id: 'feather', shelf: 'mynu', price: 0, gift: 100}, {id: 'goldflower', shelf: 'mynu', price: 0, gift: 300}, {id: 'goldwings', shelf: 'mynu', price: 0, gift: 600},
    // Places: sky and ground for every screen
    {id: 'beach', shelf: 'places', price: 15}, {id: 'hills', shelf: 'places', price: 20}, {id: 'desert', shelf: 'places', price: 20},
    {id: 'mustard', shelf: 'places', price: 20}, {id: 'monsoon', shelf: 'places', price: 25}, {id: 'jungle', shelf: 'places', price: 25}, {id: 'snow', shelf: 'places', price: 30}, {id: 'night', shelf: 'places', price: 30},
    // Garden: things that stand in the garden (older emoji only, so older phones can draw them)
    {id: 'sunflower', shelf: 'garden', price: 6, em: '🌻'}, {id: 'mushroom', shelf: 'garden', price: 6, em: '🍄'}, {id: 'palm', shelf: 'garden', price: 10, em: '🌴'},
    {id: 'tree', shelf: 'garden', price: 12, em: '🌳'}, {id: 'lantern', shelf: 'garden', price: 12, em: '🏮'}, {id: 'tent', shelf: 'garden', price: 15, em: '⛺'},
    {id: 'fountain', shelf: 'garden', price: 20, em: '⛲'}, {id: 'carousel', shelf: 'garden', price: 25, em: '🎠'}, {id: 'rainbow', shelf: 'garden', price: 30, em: '🌈'},
    {id: 'wheel', shelf: 'garden', price: 40, em: '🎡'}, {id: 'paddy', shelf: 'garden', price: 8, em: '🌾'}, {id: 'wheat', shelf: 'garden', price: 8, svg: '<svg viewBox="0 0 60 50" class="pic-svg" role="img"><g stroke="#b8860b" stroke-width="2" fill="#e6b422"><path d="M16 48V14" fill="none"/><ellipse cx="12" cy="12" rx="4" ry="2.5" transform="rotate(-30 12 12)"/><ellipse cx="20" cy="12" rx="4" ry="2.5" transform="rotate(30 20 12)"/><ellipse cx="12" cy="20" rx="4" ry="2.5" transform="rotate(-30 12 20)"/><ellipse cx="20" cy="20" rx="4" ry="2.5" transform="rotate(30 20 20)"/><ellipse cx="12" cy="28" rx="4" ry="2.5" transform="rotate(-30 12 28)"/><ellipse cx="20" cy="28" rx="4" ry="2.5" transform="rotate(30 20 28)"/><path d="M30 48V14" fill="none"/><ellipse cx="26" cy="12" rx="4" ry="2.5" transform="rotate(-30 26 12)"/><ellipse cx="34" cy="12" rx="4" ry="2.5" transform="rotate(30 34 12)"/><ellipse cx="26" cy="20" rx="4" ry="2.5" transform="rotate(-30 26 20)"/><ellipse cx="34" cy="20" rx="4" ry="2.5" transform="rotate(30 34 20)"/><ellipse cx="26" cy="28" rx="4" ry="2.5" transform="rotate(-30 26 28)"/><ellipse cx="34" cy="28" rx="4" ry="2.5" transform="rotate(30 34 28)"/><path d="M44 48V14" fill="none"/><ellipse cx="40" cy="12" rx="4" ry="2.5" transform="rotate(-30 40 12)"/><ellipse cx="48" cy="12" rx="4" ry="2.5" transform="rotate(30 48 12)"/><ellipse cx="40" cy="20" rx="4" ry="2.5" transform="rotate(-30 40 20)"/><ellipse cx="48" cy="20" rx="4" ry="2.5" transform="rotate(30 48 20)"/><ellipse cx="40" cy="28" rx="4" ry="2.5" transform="rotate(-30 40 28)"/><ellipse cx="48" cy="28" rx="4" ry="2.5" transform="rotate(30 48 28)"/></g></svg>'}, {id: 'diya', shelf: 'garden', price: 12, em: '🪔'},
    {id: 'kite', shelf: 'garden', price: 14, em: '🪁'}, {id: 'mela', shelf: 'garden', price: 35, em: '🎪'},
    // festival decorations: free around the festival (garden.js), and here all year
    {id: 'xmastree', shelf: 'garden', price: 12, em: '🎄'}, {id: 'moon', shelf: 'garden', price: 12, em: '🌙'}, {id: 'holi', shelf: 'garden', price: 12, svg: '<svg viewBox="0 0 60 50" class="pic-svg" role="img"><path d="M6 30h48q-4 16-24 16T6 30z" fill="#8d5a3b"/><circle cx="18" cy="28" r="9" fill="#e0218a"/><circle cx="30" cy="23" r="10" fill="#fdd835"/><circle cx="42" cy="28" r="9" fill="#2e9e4f"/></svg>'}, // a bowl of gulal
    {id: 'pookalam', shelf: 'garden', price: 12, em: '🏵️'}, {id: 'fullmoon', shelf: 'garden', price: 12, em: '🌕'},
    // Mynu's house: built in 5 steps of 20 stars (k.house counts the steps)
    {id: 'house', shelf: 'garden', price: 20, steps: 5},
    // Colours: three more rangoli colours in each pack; Mynu says each new colour's name
    {id: 'soft', shelf: 'colours', price: 10, cols: {sky: '#7fd3ff', mint: '#9be7c4', peach: '#ffc8a2'}},
    {id: 'festival', shelf: 'colours', price: 12, cols: {rani: '#e0218a', turquoise: '#1fb5ad', lime: '#a4d82b'}},
    // Seeds: planted in a pot in the garden, never owned, so there is always something to save for. They grow a stage a day (garden.js).
    {id: 'marigold', shelf: 'seeds', price: 3, em: '🌼', seed: true}, {id: 'sunseed', shelf: 'seeds', price: 4, em: '🌻', seed: true},
    {id: 'rose', shelf: 'seeds', price: 5, em: '🌹', seed: true}, {id: 'hibiscus', shelf: 'seeds', price: 5, em: '🌺', seed: true},
    {id: 'mango', shelf: 'seeds', price: 15, em: '🥭', seed: true, tree: true}, // grows over 7 garden days, stays, and brings parrots
    {id: 'pot', shelf: 'seeds', price: 20, em: '🪴', pot: true}, // one more pot, up to 12 (garden.js)
    {id: 'special', shelf: 'colours', price: 20, cols: {gold: '#d4a017', silver: '#c0c6cc', maroon: '#8b1a3a'}},
  ];
  const SHELVES = [{id: 'mynu', em: '🐦'}, {id: 'seeds', em: '🌱'}, {id: 'garden', em: '🌳'}, {id: 'places', em: '🏞️'}, {id: 'colours', em: '🎨'}];
  const FREE = ['none', 'garden']; // always theirs: Mynu with nothing on, and the garden place
  // Before the shop, outfits and places came at these stars earned. Whatever a child had reached stays theirs.
  const BEFORE = {cap: 15, scarf: 30, crown: 60, glasses: 100, garland: 150, beach: 25, hills: 50, desert: 80, snow: 120, night: 180};
  const item = id => ITEMS.find(i => i.id === id);
  const wallet = k => Math.max(0, (k.stars || 0) - (k.spent || 0));
  const owns = (k, id) => FREE.includes(id) || (id === 'house' ? (k.house || 0) >= 5 : (k.owned || []).includes(id));

  // Older saves and files: every star a child has stays spendable, and nothing they had is lost
  function upgrade(k) {
    k.spent = Number.isInteger(k.spent) && k.spent >= 0 ? k.spent : 0;
    k.owned = Array.isArray(k.owned) ? k.owned.filter(id => typeof id === 'string') : [];
    k.paid = k.paid && typeof k.paid === 'object' && !Array.isArray(k.paid) ? k.paid : {};
    k.sown = Number.isInteger(k.sown) && k.sown >= 0 ? k.sown : 0; // stars spent on seeds
    if (!k.shop) {
      for (const [id, n] of Object.entries(BEFORE)) if ((k.stars || 0) >= n && !k.owned.includes(id)) k.owned.push(id);
      for (const id of [k.outfit, k.scene]) if (id && item(id) && !k.owned.includes(id)) k.owned.push(id);
      k.shop = 1;
    }
    return k;
  }
  // true when bought: the stars are spent and the thing is theirs
  // Golden gifts reached by stars earned ever: given now, returned so Mynu can say so
  function gifts(k) {
    const got = ITEMS.filter(i => i.gift && (k.stars || 0) >= i.gift && !k.owned.includes(i.id));
    for (const i of got) k.owned.push(i.id);
    return got;
  }
  function buy(k, id) {
    const it = item(id);
    if (!it || it.gift || owns(k, id) || wallet(k) < it.price) return false;
    if (it.pot && (k.pots || []).length >= 12) return false;
    if (it.tree && (k.pots || []).filter(p => p && p.s === id).length >= 2) return false; // two mango trees at most, so pots stay free for flowers
    if (it.seed || it.pot || it.steps) { k.spent += it.price; k.sown = (k.sown || 0) + it.price; if (it.steps) k.house = (k.house || 0) + 1; return true; } // used in the garden, not kept: seeds and pots by the garden, the house step here
    k.spent += it.price; k.owned.push(id); k.paid[id] = it.price;
    return true;
  }
  // A thing that was bought can be given back for all its stars (things that were gifts can't)
  function giveBack(k, id) {
    const n = k.paid[id];
    if (!n || !k.owned.includes(id)) return false;
    k.owned = k.owned.filter(x => x !== id); delete k.paid[id]; k.spent = Math.max(0, k.spent - n);
    if (k.outfit === id) k.outfit = 'none';
    if (k.scene === id) k.scene = 'garden';
    return true;
  }
  // Rangoli colours from the packs a child owns, as [name, colour]
  const colours = k => ITEMS.filter(i => i.cols && owns(k, i.id)).flatMap(i => Object.entries(i.cols));
  return {ITEMS, SHELVES, item, wallet, owns, upgrade, buy, giveBack, colours, gifts};
})();

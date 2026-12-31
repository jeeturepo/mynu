// Mynu's shop: stars carry over from before the shop, buying and giving back keep the count right, moving phones keeps what was bought,
// every thing has a name in every language, and every price can be earned.
// node test/shop.mjs
import fs from 'fs'; import vm from 'vm'; import path from 'path'; import assert from 'assert';
const shell = path.resolve(import.meta.dirname, '../shell');
const win = {}; win.window = win; const box = vm.createContext(win);
for (const f of ['pics.js', 'lang/en.js', 'lang/hi.js', 'games.js', 'english.js', 'shop.js', 'move.js']) vm.runInContext(fs.readFileSync(path.join(shell, f), 'utf8'), box, {filename: f});
const {Shop, Move, GAMES, LANGS, SCENES} = win;
// names and words in every language
const keys = o => JSON.stringify(Object.keys(o).sort());
for (const L of Object.values(LANGS)) {
  for (const key of Object.keys(LANGS.en.t.shop)) if (!key.endsWith('Pl')) assert.ok(key in L.t.shop, `${L.name}: no shop word ${key}`);
  for (const id of L.t.shop.pl) assert.ok(L.t.shop.items[id], `${L.name}: plural ${id} is not a thing`);
  for (const part of ['shelves', 'items', 'colours']) assert.equal(keys(L.t.shop[part]), keys(LANGS.en.t.shop[part]), `${L.name}: shop ${part}`);
  for (const it of Shop.ITEMS) { assert.ok(L.t.shop.items[it.id], `${L.name}: no name for ${it.id}`); for (const c in it.cols || {}) assert.ok(L.t.shop.colours[c], `${L.name}: no name for colour ${c}`); }
  assert.ok(L.t.p.toSpend.includes('{n}'));
}
for (const it of Shop.ITEMS) { assert.ok(Shop.SHELVES.some(s => s.id === it.shelf), it.id); assert.ok(it.gift ? it.price === 0 : it.price >= 1 && it.price <= 40, `${it.id}: price ${it.price}`);
  if (it.shelf === 'places') assert.ok(SCENES.some(s => s.id === it.id), `${it.id}: no place colours`); }
assert.equal(new Set(Shop.ITEMS.map(i => i.id)).size, Shop.ITEMS.length, 'ids repeat');
// a child from before the shop: every star stays to spend, and what they had reached is theirs
const old = Shop.upgrade({stars: 64, outfit: 'crown', scene: 'hills', stickers: []});
assert.equal(Shop.wallet(old), 64); assert.deepEqual([...old.owned].sort(), ['beach', 'cap', 'crown', 'hills', 'scarf']);
assert.ok(Shop.owns(old, 'none') && Shop.owns(old, 'garden') && !Shop.owns(old, 'night'));
Shop.upgrade(old); assert.equal(old.owned.length, 5, 'upgrading twice adds nothing');
// a brand-new child owns only the free things
const fresh = Shop.upgrade({stars: 0}); assert.deepEqual(fresh.owned, []); assert.equal(Shop.wallet(fresh), 0);
// buying
assert.ok(!Shop.buy(fresh, 'cap'), 'no stars, no cap');
fresh.stars = 25; assert.ok(Shop.buy(fresh, 'cap')); assert.equal(Shop.wallet(fresh), 15); assert.ok(!Shop.buy(fresh, 'cap'), 'not twice');
assert.ok(!Shop.buy(fresh, 'crown'), 'not enough'); assert.ok(!Shop.buy(fresh, 'nope'));
// giving back: all the stars come back; gifts can't be given back
fresh.outfit = 'cap'; assert.ok(Shop.giveBack(fresh, 'cap')); assert.equal(Shop.wallet(fresh), 25); assert.equal(fresh.outfit, 'none');
assert.ok(!Shop.giveBack(old, 'crown'), 'a gift from before the shop stays');
// colours
assert.ok(Shop.buy(fresh, 'soft')); assert.deepEqual(Shop.colours(fresh).map(c => c[0]), ['sky', 'mint', 'peach']);
// moving phones keeps what was bought, counts each thing's stars once, and never makes stars negative
const phone = {pin: null, set: {}, now: null, kids: [{...JSON.parse(JSON.stringify(fresh)), id: 'k1', age: 5, name: 'A', games: {}, today: {d: '', ms: 0}, stickers: [], flowers: 0, lang: 'en', av: '🐯'}]};
const got = Move.read(Move.save(phone), GAMES, ['en', 'hi'], '');
assert.equal(got.kids[0].spent, 10); assert.deepEqual(got.kids[0].owned, ['soft']); assert.equal(got.kids[0].paid.soft, 10); assert.equal(got.kids[0].shop, 1);
const other = {pin: null, set: {}, now: null, kids: [Shop.upgrade({id: 'k1', age: 5, name: 'A', stars: 40, spent: 30, owned: ['crown'], paid: {crown: 30}, games: {}, today: {d: '', ms: 0}, stickers: [], flowers: 0, lang: 'en', av: '🐯', shop: 1})]};
got.kids.forEach(Shop.upgrade); Move.merge(other, got, () => ({}));
const m = other.kids[0]; assert.equal(m.stars, 40); assert.equal(m.spent, 40, 'paid for once each, never more than earned'); assert.deepEqual([...m.owned].sort(), ['crown', 'soft']); assert.ok(Shop.wallet(m) >= 0);
// a file from before the shop: its child keeps what their stars had reached
const before = Move.read(JSON.stringify({kind: 'mynu-garden', v: 1, kids: [{id: 'k9', age: 7, stars: 130, outfit: 'glasses'}]}), GAMES, ['en'], '');
before.kids.forEach(Shop.upgrade); assert.ok(Shop.owns(before.kids[0], 'snow') && Shop.owns(before.kids[0], 'glasses')); assert.equal(Shop.wallet(before.kids[0]), 130);
// hostile shop values are dropped
const evil = Move.read(JSON.stringify({kind: 'mynu-garden', v: 1, kids: [{id: 'z1', age: 5, spent: -9, owned: ['<b>', 7, 'cap'], paid: {cap: 1e9, '__proto__': 3}}]}), GAMES, ['en'], '');
assert.equal(evil.kids[0].spent, 0); assert.deepEqual(evil.kids[0].owned, ['cap']); assert.deepEqual(evil.kids[0].paid, {});
// golden gifts: given at stars earned ever, never sold, never given back
{ const g = Shop.upgrade({stars: 320}); assert.deepEqual(Shop.gifts(g).map(i => i.id), ['feather', 'goldflower']); assert.deepEqual(Shop.gifts(g), []); assert.ok(!Shop.buy(g, 'goldwings') && !Shop.giveBack(g, 'feather')); assert.equal(Shop.wallet(g), 320); }
// every price can be earned: one sitting buys something at ages 3 to 5 (4 rounds, about 3 stars each)
assert.ok(Math.min(...Shop.ITEMS.map(i => i.price)) <= 12);
console.log(`shop: all checks pass (${Shop.ITEMS.length} things, ${Shop.ITEMS.reduce((a, i) => a + i.price * (i.steps || (i.pot ? 6 : 1)), 0)} stars for everything, counting the house's steps and 6 pots)`);

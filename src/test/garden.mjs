// The garden between visits: seeds grow a stage per new day and never wilt, the clock going back grows nothing,
// a visitor waits until met, seeds cost stars and keep the count right, and moving phones keeps the garden.
// node test/garden.mjs
import fs from 'fs'; import vm from 'vm'; import path from 'path'; import assert from 'assert';
const shell = path.resolve(import.meta.dirname, '../shell');
const win = {}; win.window = win; const box = vm.createContext(win);
for (const f of ['pics.js', 'lang/en.js', 'lang/hi.js', 'games.js', 'english.js', 'shop.js', 'garden.js', 'move.js']) vm.runInContext(fs.readFileSync(path.join(shell, f), 'utf8'), box, {filename: f});
const {Shop, Garden, Move, GAMES, LANGS} = win;
for (const L of Object.values(LANGS)) {
  const G = L.t.gard; assert.equal(JSON.stringify(Object.keys(G).sort()), JSON.stringify(Object.keys(LANGS.en.t.gard).sort()), `${L.name}: garden words`);
  assert.equal(G.stage.length, 4);
  for (const it of Shop.ITEMS.filter(i => i.seed)) assert.ok(G.flowers[it.id], `${L.name}: no flower name for ${it.id}`);
  for (const v of Garden.VISITORS) assert.ok(G.visitors[v.id], `${L.name}: no name for visitor ${v.id}`);
  for (const v of Garden.VISITORS) for (const n of [].concat(v.needs || [])) assert.ok(Shop.item(n)?.shelf === 'garden' || Shop.item(n)?.tree, `${v.id} needs ${n}, which the shop doesn't sell`);
}
const H = 3600e3, k = Garden.upgrade(Shop.upgrade({stars: 20}));
assert.equal(k.pots.length, 6); Garden.newDay(k, 'd1', 1e12, []); assert.equal(k.gday, 0, 'the first visit only starts the count'); assert.ok(k.visitor, 'but a visitor may come on day one'); Garden.meet(k);
assert.ok(Shop.buy(k, 'marigold')); assert.equal(Garden.plant(k, 'marigold'), 0); assert.equal(Shop.wallet(k), 17); assert.equal(k.sown, 3);
assert.equal(Garden.look(k, k.pots[0]), '🌰'); assert.ok(!Garden.pick(k, 0), 'a seed is not a flower yet');
assert.ok(!Garden.newDay(k, 'd1', 1e12 + H, []), 'same day, no growth');
assert.ok(Garden.newDay(k, 'd2', 1e12 + 24 * H, [])); assert.equal(Garden.look(k, k.pots[0]), '🌱');
assert.ok(k.visitor && !Garden.visitor(k.visitor).needs, 'a visitor that needs nothing bought');

const waiting = k.visitor;
assert.ok(!Garden.newDay(k, 'd0', 1e12, []), 'the clock going back grows nothing');
// a clock set a year ahead, then put right: the garden carries on from the next real day, not a year later
{ const c = Garden.upgrade(Shop.upgrade({stars: 0})); Garden.newDay(c, 'x1', 1e12, []); Garden.newDay(c, 'far', 1e12 + 8760 * H, []); assert.equal(c.gday, 1);
  assert.ok(!Garden.newDay(c, 'x1', 1e12 + H, [])); assert.ok(Garden.newDay(c, 'x2', 1e12 + 25 * H, [])); assert.equal(c.gday, 2, 'grows again the next real day'); }
// away for a week: one day moves on, nothing wilts, the visitor is still waiting
assert.ok(Garden.newDay(k, 'd9', 1e12 + 200 * H, [])); assert.equal(Garden.stage(k, k.pots[0]), 2); assert.equal(k.visitor, waiting, 'a visitor waits until met');
Garden.newDay(k, 'd10', 1e12 + 230 * H, []); assert.equal(Garden.look(k, k.pots[0]), '🌼');
assert.ok(Garden.pick(k, 0)); assert.equal(k.vase, 1); assert.equal(k.pots[0], null);
assert.equal(Garden.meet(k), waiting); assert.ok(k.met.includes(waiting)); assert.equal(k.visitor, null); assert.equal(Garden.meet(k), null);
// a fountain brings water visitors in time
const f = Garden.upgrade(Shop.upgrade({stars: 0})); Garden.newDay(f, 'a', 1, ['fountain']); const seen = new Set();
for (let d = 1; d < 40; d++) { Garden.newDay(f, 'a' + d, 1 + d, ['fountain']); if (f.visitor) seen.add(Garden.meet(f)); }
assert.ok(seen.has('duck') && seen.has('frog'), [...seen].join()); assert.ok(!seen.has('squirrel'), 'no tree, no squirrel');
// pots fill up: six at most
const p = Garden.upgrade(Shop.upgrade({stars: 99})); for (let i = 0; i < 6; i++) assert.equal(Garden.plant(p, 'rose'), i); assert.equal(Garden.plant(p, 'rose'), -1);
assert.ok(!Shop.owns(p, 'rose') && !Shop.giveBack(p, 'rose'), 'seeds are planted, not kept or given back');
// moving phones keeps the garden and the stars spent on seeds
const phone = {pin: null, set: {}, kids: [{...JSON.parse(JSON.stringify(k)), id: 'k1', age: 2, name: 'A', games: {}, today: {d: '', ms: 0}, stickers: [], flowers: 0, lang: 'en', av: '🐯', wish: 'crown'}]};
phone.kids[0].pots[3] = {s: 'sunseed', d: 1};
const got = Move.read(Move.save(phone), GAMES, ['en', 'hi'], '');
const g = got.kids[0]; assert.equal(g.gday, k.gday); assert.equal(g.vase, 1); assert.ok(g.met.includes(waiting)); assert.equal(g.sown, 3); assert.equal(g.wish, 'crown'); assert.deepEqual(g.pots[3], {s: 'sunseed', d: 1});
const there = {pin: null, set: {}, now: null, kids: [Garden.upgrade(Shop.upgrade({id: 'k1', age: 2, name: 'A', stars: 20, games: {}, today: {d: '', ms: 0}, stickers: [], flowers: 0, lang: 'en', av: '🐯', shop: 1}))]};
got.kids.forEach(Shop.upgrade); Move.merge(there, got, () => ({})); there.kids.forEach(Garden.upgrade);
const m = there.kids[0]; assert.equal(m.spent, 3); assert.equal(m.pots[3].s, 'sunseed'); assert.equal(m.vase, 1);
const evil = Move.read(JSON.stringify({kind: 'mynu-garden', v: 1, kids: [{id: 'z1', age: 5, pots: [{s: '<x>', d: 1}, 7, {s: 'rose', d: -1}], gday: -3, visitor: 'dragon<', met: ['ok', 5]}]}), GAMES, ['en'], '');
Garden.upgrade(evil.kids[0]); assert.deepEqual(evil.kids[0].pots, [null, null, null, null, null, null]); assert.equal(evil.kids[0].gday, 0); assert.ok(!evil.kids[0].visitor); assert.deepEqual(evil.kids[0].met, []);
// a full sticker book from before counts from now; the vase keeps the last flowers picked
{ const all = Object.values(win.STICKERS).flat(); const full = Garden.upgrade({stars: 990, stickers: all}); assert.equal(full.packGiven, 99 - all.length); assert.equal(full.packets, 0);
  const part = Garden.upgrade({stars: 990, stickers: all.slice(1)}); assert.equal(part.packGiven, 0, 'a book not yet full still gives stickers');
  const v = Garden.upgrade(Shop.upgrade({stars: 9})); Garden.newDay(v, 'a', 1, []); Garden.plant(v, 'rose'); for (let d = 1; d <= 3; d++) Garden.newDay(v, 'a' + d, 1 + d, []);
  assert.ok(Garden.pick(v, 0)); assert.deepEqual(v.vaseF, ['rose']); }
// a file from before seed packets, with a full sticker book, doesn't bring a flood of packets
{ const all = Object.values(win.STICKERS).flat(); const f = Move.read(JSON.stringify({kind: 'mynu-garden', v: 1, kids: [{id: 'k5', age: 8, stars: 900, stickers: all}]}), GAMES, ['en'], '');
  assert.equal(f.kids[0].packGiven, undefined); Garden.upgrade(f.kids[0]); assert.equal(f.kids[0].packGiven, 90 - all.length); }
// a mango tree: a week to grow, it stays, fruits again 2 days after picking, and brings parrots
{ const t = Garden.upgrade(Shop.upgrade({stars: 100})); Garden.newDay(t, 'm0', 1, []); assert.ok(Shop.buy(t, 'mango')); Garden.plant(t, 'mango');
  const looks = []; for (let d = 1; d <= 7; d++) { Garden.newDay(t, 'm' + d, 1 + d, []); looks.push(Garden.look(t, t.pots[0])); }
  assert.deepEqual(looks, ['🌱', '🌱', '🌿', '🌿', '🌳', '🌳', '🥭']); assert.ok(Garden.decorOf(t, []).includes('mango'));
  assert.equal(Garden.pick(t, 0), 'mango'); assert.equal(t.basket, 1); assert.equal(Garden.look(t, t.pots[0]), '🌳', 'the tree stays');
  Garden.newDay(t, 'm8', 9, []); assert.ok(!Garden.grown(t, t.pots[0])); Garden.newDay(t, 'm9', 10, []); assert.ok(Garden.grown(t, t.pots[0]), 'mangoes again 2 days later');
  assert.ok(Garden.comes(Garden.visitor('parrot'), Garden.decorOf(t, []))); }
// more pots, up to 12
{ const p = Garden.upgrade(Shop.upgrade({stars: 500})); for (let i = 0; i < 6; i++) { assert.ok(Shop.buy(p, 'pot')); Garden.addPot(p); } assert.equal(p.pots.length, 12); assert.ok(!Shop.buy(p, 'pot'), 'no more than 12 pots');
  assert.equal(Shop.wallet(p), 380); assert.equal(Garden.upgrade(p).pots.length, 12, 'pots bought stay'); }
// Mynu's house in 5 steps
{ const h = Garden.upgrade(Shop.upgrade({stars: 120})); for (let i = 1; i <= 5; i++) { assert.ok(!Shop.owns(h, 'house')); assert.ok(Shop.buy(h, 'house')); assert.equal(h.house, i); }
  assert.ok(Shop.owns(h, 'house') && !Shop.buy(h, 'house')); assert.equal(Shop.wallet(h), 20); }
// festivals: a week either side of the date, greeted once a year; the decoration is a gift only if the child hasn't got it
{ const f = Garden.upgrade(Shop.upgrade({stars: 0})), ids = r => r.map(x => x.id + (x.gift ? '+' : ''));
  assert.deepEqual(ids(Garden.festival(f, new Date('2026-12-31T10:00:00'))), ['christmas+']); assert.deepEqual(ids(Garden.festival(f, new Date('2026-12-31T11:00:00'))), [], 'once a year');
  assert.deepEqual(ids(Garden.festival(f, new Date('2027-01-10T10:00:00'))), ['sankranti+']); assert.deepEqual(ids(Garden.festival(f, new Date('2027-06-01T10:00:00'))), [], 'no festival in June');
  assert.deepEqual(ids(Garden.festival(f, new Date('2027-03-16T10:00:00'))), ['eid+', 'holi+'], 'two at once both wait'); assert.equal(f.festQ.length, 4);
  f.owned.push('diya'); assert.deepEqual(ids(Garden.festival(f, new Date('2027-10-25T10:00:00'))), ['diwali'], 'greeted without a gift when already owned');
  assert.deepEqual(ids(Garden.festival(f, new Date('2027-12-22T10:00:00'))), ['christmas'], 'Christmas again next year, no second tree');
  assert.deepEqual(ids(Garden.festival(f, new Date('2027-11-15T10:00:00'))), ['gurpurab+']); assert.deepEqual(ids(Garden.festival(f, new Date('2028-09-03T10:00:00'))), ['onam+']);
  for (const x of Garden.FESTIVALS) assert.ok(Shop.item(x.item)?.price > 0, `${x.item} is in the shop all year`);
  for (const L of Object.values(LANGS)) for (const x of Garden.FESTIVALS) { assert.ok(L.t.gard.fest[x.id], `${L.name}: no greeting for ${x.id}`); assert.ok(L.t.shop.items[x.item]); assert.ok(L.t.p.festivals && L.t.p.festivalsHelp); } }
// two mango trees at most
{ const t = Garden.upgrade(Shop.upgrade({stars: 99})); for (let i = 0; i < 2; i++) { assert.ok(Shop.buy(t, 'mango')); Garden.plant(t, 'mango'); } assert.ok(!Shop.buy(t, 'mango')); assert.equal(Garden.trees(t), 2); assert.equal(Shop.wallet(t), 69); }
console.log('garden: all checks pass');

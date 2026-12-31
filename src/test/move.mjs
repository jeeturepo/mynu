// Moving to another phone: a file round-trips, bad files are refused, and merging keeps the most of everything.
// node test/move.mjs
import fs from 'fs'; import vm from 'vm'; import path from 'path'; import assert from 'assert';
const shell = path.resolve(import.meta.dirname, '../shell');
const win = {}; win.window = win; const box = vm.createContext(win);
for (const f of ['pics.js', 'lang/en.js', 'lang/hi.js', 'games.js', 'english.js', 'move.js']) vm.runInContext(fs.readFileSync(path.join(shell, f), 'utf8'), box, {filename: f});
const {Move, GAMES} = win, langs = ['en', 'hi'], defaults = age => ({rounds: age < 6 ? 4 : 6, daily: 60, sitMax: 20, auto: true});
const kid = (id, name, stars, games) => ({id, name, age: 2.5, lang: 'hi', av: '🦊', stars, flowers: 3, stickers: ['a'], games, set: {rounds: 8, daily: 45, auto: false}, today: {d: 'D', ms: 5}, sit: {done: 1, at: 1, start: 1}});
const phoneA = {pin: 'a'.repeat(64), set: {voice: true, sound: false}, kids: [kid('k1', 'Zoya', 40, {sums: {lvl: 5, best: 6, plays: 20, streak: 1, seen: ['x1']}}), kid('k2', 'Kabir', 5, {})]};
const text = Move.save(phoneA), got = Move.read(text, GAMES, langs, 'D');
assert.equal(got.kids[0].age, 2.5); assert.equal(got.kids[0].set.rounds, 8); assert.equal(got.kids[0].set.daily, undefined, 'a limit the grown-ups area does not offer is dropped'); assert.equal(got.kids[0].today.ms, 5);
assert.deepEqual(Move.read(Move.save({...phoneA, pin: null}), GAMES, langs, 'D').kids[0].set, {}, 'no PIN, no limits');
assert.equal(got.kids.length, 2); assert.equal(got.pin, phoneA.pin); assert.equal(got.kids[0].games.sums.best, 6); 
for (const [bad, why] of [['nonsense', 'other'], ['{"kind":"code-bench-progress","kids":[]}', 'other'], ['{"kind":"mynu-garden","v":9,"kids":[]}', 'newer'], ['{"kind":"mynu-garden","v":1,"kids":[{"id":"BAD!"}]}', 'empty']])
  assert.equal(Move.read(bad, GAMES, langs).bad, why, bad);
// hostile values are dropped
const evil = Move.read(JSON.stringify({kind: 'mynu-garden', v: 1, pin: '<script>', kids: [{id: 'z9', name: 'x'.repeat(500), age: 99}, {id: 'z8', age: 5, lang: 'xx', stars: -4, games: {sums: {lvl: 99}, nope: {lvl: 1}}, __proto__: {}}]}), GAMES, langs);
assert.equal(evil.kids.length, 1); assert.equal(evil.pin, null); assert.equal(evil.kids[0].lang, 'en'); assert.equal(evil.kids[0].stars, 0); assert.deepEqual(Object.keys(evil.kids[0].games), []);
// merging into a phone that already has Zoya with less progress, and no PIN
const phoneB = {pin: null, set: {}, now: null, kids: [{...kid('k1', 'Zoya', 60, {sums: {lvl: 3, best: 3, plays: 4, seen: ['y1']}, clock: {lvl: 2, best: 2, plays: 1}}), stickers: ['b']}]};
const now = Move.merge(phoneB, got, defaults);
assert.deepEqual(now.added, ['Kabir']); assert.deepEqual(now.updated, ['Zoya']); assert.equal(phoneB.pin, phoneA.pin);
const z = phoneB.kids[0]; assert.equal(z.stars, 60); assert.equal(z.games.sums.best, 6); assert.equal(z.games.clock.lvl, 2); assert.deepEqual(z.stickers.sort(), ['a', 'b']);
assert.ok(z.games.sums.seen.includes('y1') && z.games.sums.seen.includes('x1'));
assert.equal(phoneB.kids[1].sit.done, 0); assert.equal(phoneB.now, 'k1');
// a child last seen on this phone yesterday takes today's minutes from the file
const phoneC = {pin: 'b'.repeat(64), set: {}, now: 'k1', kids: [{...kid('k1', 'Zoya', 1, {}), today: {d: 'Y', ms: 9}}]};
Move.merge(phoneC, Move.read(Move.save(phoneA), GAMES, langs, 'D'), defaults); assert.deepEqual(phoneC.kids[0].today, {d: 'D', ms: 5}); assert.equal(phoneC.pin, 'b'.repeat(64));
console.log('move: all checks pass');
// merging keeps visitors met, free-seed counts, the vase, pots bought, the house and the basket from both phones
{ const base = {age: 5, lang: 'en', av: '🐯', stars: 50, flowers: 1, stickers: [], games: {}, set: {}, today: {d: '', ms: 0}, shop: 1};
  const a = {pin: null, set: {}, now: null, kids: [{...base, id: 'g1', met: ['bee'], packGiven: 2, vaseF: [], vase: 0, pots: Array(6).fill(null), house: 1, basket: 0}]};
  const b = {pin: null, set: {}, kids: [{...base, id: 'g1', met: ['duck'], packGiven: 5, vaseF: ['rose'], vase: 3, pots: Array(8).fill(null), house: 3, basket: 4}]};
  const got = Move.read(Move.save(b), GAMES, langs, ''); Move.merge(a, got, defaults);
  const m = a.kids[0]; assert.deepEqual(m.met.sort(), ['bee', 'duck']); assert.equal(m.packGiven, 5); assert.deepEqual(m.vaseF, ['rose']); assert.equal(m.vase, 3);
  assert.equal(m.pots.length, 8); assert.equal(m.house, 3); assert.equal(m.basket, 4); }
console.log('move: garden merge checks pass');

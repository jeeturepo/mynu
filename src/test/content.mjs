// Checks every game, every level, both languages: one right answer, no repeats, no missing words or pictures.
// node test/content.mjs
import fs from 'fs'; import vm from 'vm'; import path from 'path';
const shell = path.resolve(import.meta.dirname, '../shell');
const win = {}; win.window = win; const box = vm.createContext(win);
for (const f of ['pics.js', 'lang/en.js', 'lang/hi.js', 'lang/en-up.js', 'lang/hi-up.js', 'regions.js', 'games.js', 'english.js', 'hindi.js', 'older.js', 'wordpower.js', 'mystery.js', 'shapes.js', 'data.js']) vm.runInContext(fs.readFileSync(path.join(shell, f), 'utf8'), box, {filename: f});
const {GAMES, LANGS, PIC, REGIONS, REGION_ORDER, localize} = win;
let bad = 0; const fail = (m) => { if (bad++ < 40) console.log('✗', m); };
// every word id used anywhere has a picture and an English name; list Hindi gaps
const enKeys = Object.keys(LANGS.en.words);
for (const id of Object.keys(PIC)) if (!LANGS.en.words[id]) fail(`no English word for picture ${id}`);
const hiMissing = Object.keys(PIC).filter(id => !LANGS.hi.words[id]); if (hiMissing.length) console.log('Hindi words missing (English is used):', hiMissing.join(', '));
for (const L of Object.values(LANGS)) {
  for (const [l, w] of L.alphabet) { if (!PIC[w]) fail(`${L.name} letter ${l}: no picture for ${w}`); }
  for (const lvl of L.spell) for (const [id, t] of lvl) { if (!PIC[id]) fail(`${L.name} spell ${id}: no picture`);
    if (L === LANGS.en && t.replace(/ /g, '') !== L.words[id]) fail(`${L.name} spell ${id}: tiles ${t} don't spell ${L.words[id]}`);
    if (L === LANGS.hi && t.replace(/ /g, '') !== L.words[id]) fail(`${L.name} spell ${id}: tiles ${t} don't spell ${L.words[id]}`); }
  if (L.numberWords(99) === undefined || L.numberWords(123456).includes('undefined')) fail(`${L.name} numberWords`);
  for (const key of Object.keys(LANGS.en.t)) if (!(key in L.t)) fail(`${L.name}: missing text ${key}`);
  for (const key of Object.keys(LANGS.en.t.p)) if (!(key in L.t.p)) fail(`${L.name}: missing grown-up text ${key}`);
  for (const key of Object.keys(LANGS.en.t.up)) if (!(key in L.t.up)) fail(`${L.name}: missing older-games text ${key}`);
  for (const key of Object.keys(LANGS.en.t.games)) if (!(key in L.t.games)) fail(`${L.name}: missing game name ${key}`);
}
if (LANGS.hi.numberWords(99) !== 'निन्यानवे' || LANGS.hi.numberWords(45) !== 'पैंतालीस') fail('Hindi number words are out of order');
console.log('en 1,23,456 =', LANGS.en.numberWords(123456), '| hi =', LANGS.hi.numberWords(123456));
console.log('times:', LANGS.en.time(3, 45), '|', LANGS.hi.time(1, 30), '|', LANGS.hi.time(2, 30), '|', LANGS.hi.time(4, 15), '|', LANGS.hi.time(12, 45), '|', LANGS.hi.time(7, 20));
let made = 0;
for (const reg of REGION_ORDER) for (const code of Object.keys(LANGS)) {
  const L = localize(LANGS[code], reg), W = id => L.words[id] || LANGS.en.words[id] || id; win.NUM_LOCALE = L.numLocale; win.FOOD = L.food;
  const tries = reg === 'IN' ? 300 : 120;
  for (const g of GAMES) for (let lvl = 1; lvl <= g.levels; lvl++) for (let i = 0; i < tries; i++) {
    const where = `${reg} ${code} ${g.id} level ${lvl}`;
    let q; try { q = g.make(lvl, {lang: L, t: L.t, W, O: id => L.oblique?.[id] || W(id), region: REGIONS[reg]}); } catch (e) { fail(`${where}: ${e.stack.split('\n').slice(0, 2).join(' ')}`); break; }
    if (reg !== 'IN') { const all = JSON.stringify(q); if (/rupee|रुपय|रुपये|₹|lakh/.test(all) || (REGIONS[reg].food && g.id === 'fractions' && /\broti|रोटी/.test(all.replace(/"roti"|class=\\"roti\\"/g, '')))) { fail(`${where}: India's words left: ${all.slice(0, 160)}`); break; } }
    made++;
    const all = JSON.stringify(q);
    if (/undefined|NaN|null|\{[a-zA-Z]\}/.test(all.replace(/"cls":null/g, ''))) { fail(`${where}: ${all.slice(0, 200)}`); break; }
    if (!q.text) fail(`${where}: no text`);
    if (q.kind === 'explore') { if (new Set(q.items.map(x => x.id)).size !== q.items.length) fail(`${where}: repeated item`); continue; }
    if (q.kind === 'build') { if (!q.target.every(t => q.tiles.includes(t))) fail(`${where}: tiles can't make the word`); continue; }
    if (q.kind === 'pay') { if (!(q.price > 0) || !q.money.length) fail(`${where}: bad price`); continue; }
    const ok = q.choices.filter(c => c.ok);
    if (ok.length !== 1) { fail(`${where}: ${ok.length} right answers: ${q.text} ${q.choices.map(c => c.label).join('|')}`); break; }
    if (new Set(q.choices.map(c => c.html)).size !== q.choices.length) { fail(`${where}: repeated choices ${q.text} ${q.choices.map(c => c.label).join('|')}`); break; }
    if (q.choices.length < 2) { fail(`${where}: only one choice`); break; }
    if (g.id === 'fractions') { // no two fraction choices may be the same amount (4/8 and 1/2)
      const vals = q.choices.map(c => (c.html.match(/<span class="frac"><b>(\d+)<\/b><b>(\d+)<\/b><\/span>/) || []).slice(1).map(Number)).filter(v => v.length === 2).map(([n, d]) => n / d);
      if (new Set(vals.map(v => v.toFixed(9))).size !== vals.length) { fail(`${where}: two choices are the same amount: ${q.choices.map(c => c.label).join('|')}`); break; }
      if (lvl === 3) { const f = q.choices.map(c => (c.html.match(/<b>(\d+)<\/b><b>(\d+)<\/b>/) || []).slice(1).map(Number));
        if (!(f[0][1] === f[1][1] || f[0][0] === f[1][0] || Math.abs(f[0][0] / f[0][1] - f[1][0] / f[1][1]) >= 1 / 6 - 1e-9)) { fail(`${where}: roti amounts too close to compare: ${q.choices.map(c => c.label).join('|')}`); break; } }
    }
    if (g.id === 'find' && lvl < 5 && new Set(q.choices.map(c => c.label)).size !== q.choices.length) { fail(`${where}: two pictures share a name`); break; }
  }
}
console.log(`${made} questions made, ${bad ? bad + ' problems' : 'no problems'}`);
process.exitCode = bad ? 1 : 0;

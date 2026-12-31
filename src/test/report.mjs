// Difficulty and variety report: what each age sees first in each game, and how many different questions each level can make.
// node test/report.mjs [variety]
import fs from 'fs'; import vm from 'vm'; import path from 'path';
const shell = path.resolve(import.meta.dirname, '../shell');
const win = {}; win.window = win; const box = vm.createContext(win);
for (const f of ['pics.js', 'lang/en.js', 'lang/hi.js', 'lang/en-up.js', 'lang/hi-up.js', 'games.js', 'english.js', 'older.js', 'wordpower.js', 'mystery.js', 'shapes.js', 'data.js']) vm.runInContext(fs.readFileSync(path.join(shell, f), 'utf8'), box, {filename: f});
const {GAMES, LANGS} = win, L = LANGS.en, W = id => L.words[id] || id, ctx = {lang: L, t: L.t, W, O: W};
const strip = s => String(s ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const key = q => JSON.stringify([q.text, strip(q.show), q.right, q.target, q.price, (q.choices || []).map(c => c.label).sort(), (q.items || []).map(x => x.id).sort()]);
const desc = q => `${q.text}${q.show ? ' [' + strip(q.show).slice(0, 40) + ']' : ''}${q.kind ? ' {' + q.kind + '}' : ''} -> ${q.right ?? ''}${q.choices ? ' / ' + q.choices.length + ' choices: ' + q.choices.map(c => c.label).join(', ') : ''}${q.price ? ' price ' + q.price : ''}`.slice(0, 190);
if (process.argv[2] === 'variety') {
  console.log('game level: different questions in 3000 tries (and how many tries before the first repeat, on average)');
  for (const g of GAMES) for (let l = 1; l <= g.levels; l++) {
    const seen = new Set(); for (let i = 0; i < 3000; i++) seen.add(key(g.make(l, ctx)));
    let rep = 0; for (let t = 0; t < 40; t++) { const s = new Set(); let n = 0; while (n < 3000) { const k = key(g.make(l, ctx)); n++; if (s.has(k)) break; s.add(k); } rep += n; }
    console.log(`${g.id} L${l}: ${seen.size}${seen.size >= 3000 ? '+' : ''} different, first repeat after ~${Math.round(rep / 40)}`);
  }
} else {
  for (let age = 2; age <= 10; age++) {
    console.log(`\n== Age ${age}`);
    for (const g of GAMES) { if (age < Math.floor(g.age[0]) || age > g.age[1]) continue;
      const l = g.start(age); console.log(`${g.id}: starts at level ${l} of ${g.levels}`);
      for (let i = 0; i < 2; i++) console.log('   ' + desc(g.make(l, ctx))); }
  }
}

// Works out the answer to every question in the games for older children, and checks that exactly the right choice is marked right.
// node test/older.mjs
import fs from 'fs'; import vm from 'vm'; import path from 'path';
const shell = path.resolve(import.meta.dirname, '../shell');
const win = {}; win.window = win; const box = vm.createContext(win);
for (const f of ['pics.js', 'lang/en.js', 'lang/hi.js', 'lang/en-up.js', 'lang/hi-up.js', 'regions.js', 'games.js', 'english.js', 'older.js', 'wordpower.js', 'mystery.js', 'shapes.js', 'data.js']) vm.runInContext(fs.readFileSync(path.join(shell, f), 'utf8'), box, {filename: f});
const {GAMES, LANGS, REGIONS, localize} = win;
let bad = 0, made = 0; const fail = m => { if (bad++ < 30) console.log('✗', m); };
const strip = h => h.replace(/<b>(\d+)<\/b><b>(\d+)<\/b>/g, '$1/$2').replace(/<[^>]+>/g, '').replace(/(\d),(\d)/g, '$1$2').trim();
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
// works out a number, sum or power as written on screen: "2⁵", "1/8", "4.5 × 10⁴", "(8 + 4) × 3", "√144", "∛27", "₹1,100", "45%"
const ev = h => { const s = strip(h).replace(/AED|°[CF]|[₹$£%]/g, '').replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => '**(' + [...m].map(d => d === '⁻' ? '-' : SUP.indexOf(d)).join('') + ')')
  .replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/√(\d+)/g, 'Math.sqrt($1)').replace(/∛(\d+)/g, 'Math.cbrt($1)').replace(/ = \?$/, '');
  try { return Function(`return (${s})`)(); } catch { return NaN; } };
const val = ev;
const close = (a, b) => Math.abs(a - b) < 1e-7 + 1e-9 * Math.abs(b);
const near = close;
const factors = n => { const f = []; for (let i = 1; i <= n; i++) if (n % i === 0) f.push(i); return f; };
const prime = n => factors(n).length === 2, gcd = (a, b) => b ? gcd(b, a % b) : a, lcm = (a, b) => a / gcd(a, b) * b;
const nums = s => (s.replace(/(\d),(\d)/g, '$1$2').match(/\d+(\.\d+)?/g) || []).map(Number);

// Mystery numbers: an expression with letters, worked out for given values ("3x + 2", "x²", "3(x − 4)")
const sn = t => Number(t.replace('−', '-'));
const xv = (h, vars) => { const s = strip(h).replace(/ = \?$/, '').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/([a-z])²/g, '($1)**2')
  .replace(/(\d)\(/g, '$1*(').replace(/(\d|\))([a-z])/g, '$1*$2').replace(/\b([a-z])\b/g, m => `(${vars[m] ?? vars._})`);
  try { return Function(`return (${s})`)(); } catch { return NaN; } };
const same = (a, b) => [2, 5, -3, 7].every(v => close(xv(a, {_: v}), xv(b, {_: v})));
const PH = [[/^(\d+) more than (\w)$/, (k, L, n) => n + +k], [/^(\d+) less than (\w)$/, (k, L, n) => n - k], [/^(\w) (?:taken away|subtracted) from (\d+)$/, (L, k, n) => k - n],
  [/^(\d+) times (\w)$/, (k, L, n) => k * n], [/^(\w) divided by (\d+)$/, (L, k, n) => n / k], [/^(\d+) more than (\d+) times (\w)$/, (k, j, L, n) => j * n + +k],
  [/^(\d+) times the sum of (\w) and (\d+)$/, (j, L, k, n) => j * (n + +k)], [/^(\d+) less than (\d+) times (\w)$/, (k, j, L, n) => j * n - k]];

// Shapes and sizes: the number in a choice like "66°", "84 m²" or "9,750 m"
const gv = h => parseFloat(strip(h).replace(/,/g, ''));
const POLY = {pentagon: 5, hexagon: 6, octagon: 8, nonagon: 9, decagon: 10, '12-sided': 12}, CONVF = {'m cm': 100, 'cm mm': 10, 'km m': 1000, 'kg g': 1000, 'L mL': 1000, 'm mm': 1000};
// for each kind of question: is this choice right?
const judge = (q) => {
  const t = q.text.replace(/\u00a0/g, ' ').replace(/\u2060/g, ''), n = nums(t), sh = q.show || '', e = sh ? ev(sh) : NaN, fs = sh.match(/<b>(\d+)<\/b><b>(\d+)<\/b>/), cells = col => (sh.match(new RegExp(`fill="${col}"`, 'g')) || []).length;
  if (/multiple of \d+\?/.test(t)) return v => v % n[0] === 0;
  if (/factor of \d+\?/.test(t)) return v => n[0] % v === 0;
  if (/remainder when/.test(t)) return v => v === n[0] % n[1];
  if (/divisible by/.test(t)) return v => v % n[0] === 0;
  if (/prime number\?/.test(t)) return v => prime(v);
  if (/How many factors/.test(t)) return v => v === factors(n[0]).length;
  if (/(HCF|GCF).* of \d+, \d+ and \d+/.test(t)) return v => v === gcd(gcd(n[0], n[1]), n[2]);
  if (/LCM.* of \d+, \d+ and \d+/.test(t)) return v => v === lcm(lcm(n[0], n[1]), n[2]);
  if (/HCF|GCF|gift bags/.test(t)) return v => v === gcd(n[0], n[1]);
  if (/LCM|ring together/.test(t)) return v => v === lcm(n[0], n[1]);
  if (/^Which number is [\d ×]+\?$/.test(t)) return v => v === n.reduce((a, b) => a * b, 1);
  if (/prime factori[sz]ation/.test(t)) return (v, h) => { const xs = strip(h).split(' × ').map(Number); return xs.reduce((a, b) => a * b, 1) === n[0] && xs.every(prime); };
  if (/Which is the biggest\?/.test(t)) { const vs = q.choices.map(c => ev(c.html)); return v => v === Math.max(...vs); }
  if (/between which two whole numbers/.test(t)) return (v, h) => { const [a, b] = strip(h).split(' and ').map(Number); const r = Math.sqrt(n[0]); return a < r && r < b && b === a + 1; };
  if (/standard form|scientific notation/.test(t)) return v => close(v, e);
  if (/best value/.test(t)) { const unit = h => { const [m, p] = nums(strip(h)); return p / m; }, best = Math.min(...q.choices.map(c => unit(c.html))); return (v, h) => unit(h) === best; }
  if (/green part/.test(t)) return v => close(v, cells('#3aa66a') / 10);
  if (/blue part/.test(t)) return v => close(v, cells('#1e6fe0') / 100);
  if (/which digit is in the (\w+) place/.test(t)) { const x = n[0], p = t.match(/the (\w+) place/)[1], d = Math.round(x * 100); return v => v === {ones: Math.floor(d / 100) % 10, tenths: Math.floor(d / 10) % 10, hundredths: d % 10}[p]; }
  if (/the (biggest|greatest|largest)\?/.test(t)) { const vs = q.choices.map(c => ev(c.html)); return v => v === Math.max(...vs); }
  if (/the smallest\?/.test(t)) { const vs = q.choices.map(c => ev(c.html)); return v => v === Math.min(...vs); }
  if (/nearest whole number/.test(t)) return v => v === Math.round(n[0]);
  if (/one decimal place|nearest tenth/.test(t)) return v => close(v, Math.round(n[0] * 10) / 10);
  if (/Which decimal is the same as/.test(t)) return v => close(v, fs[1] / fs[2]);
  if (/Which fraction is the same as/.test(t)) return v => close(v, n[0]);
  if (/square is blue/.test(t)) return v => v === cells('#1e6fe0');
  if (/What percent(age)? is \d/.test(t)) return v => close(v, fs[1] / fs[2] * 100);
  if (/% of [\d.,]+\?/.test(t)) return v => close(v, n[0] * n[1] / 100);
  if (/simplest form/.test(t)) return (v, h) => { const [a, b] = strip(h).split(' : ').map(Number); return a * n[1] === b * n[0] && gcd(a, b) === 1; };
  if (/red beads to blue/.test(t)) return v => v === n[2] * n[1] / n[0];
  if (/notebooks cost/.test(t)) return v => v === n[1] / n[0] * n[2];
  if (/in the ratio \d+ : \d+ : \d+/.test(t)) { const who = t.match(/^(.+?), (.+?) and (.+?) share/).slice(1).indexOf(t.match(/does (.+?) get/)[1]); return v => v === n[0] * n[1 + who] / (n[1] + n[2] + n[3]); }
  if (/in the ratio/.test(t)) return v => v === n[0] * n[2] / (n[1] + n[2]);
  if (/% off/.test(t)) return v => v === n[0] * (100 - n[1]) / 100;
  if (/goes up from|comes down from/.test(t)) return v => close(v, Math.abs(n[1] - n[0]) / n[0] * 100);
  if (/price before the discount/.test(t)) return v => close(v, n[1] / (100 - n[0]) * 100);
  if (/profit|loss/.test(t)) return v => close(v, Math.abs(n[1] - n[0]) / n[0] * 100);
  if (/simple interest/.test(t)) return v => v === n[0] * n[1] * n[2] / 100;
  if (/compound interest/.test(t)) { const A = n[0] * (1 + n[1] / 100) ** 2; return v => close(v, /How much interest/.test(t) ? A - n[0] : A); }
  if (/What percent(age)? of \d+ is/.test(t)) return v => close(v, n[1] / n[0] * 100);
  if (/coldest\?/.test(t)) { const vs = q.choices.map(c => ev(c.html)); return v => v === Math.min(...vs); }
  if (/warmest\?/.test(t)) { const vs = q.choices.map(c => ev(c.html)); return v => v === Math.max(...vs); }
  if (/temperature falls by/.test(t)) { const [, a, b] = t.match(/It is (−?\d+)°.*falls by (\d+)/); return v => v === sn(a) - b; }
  if (/temperature rises by/.test(t)) { const [, a, b] = t.match(/It is (−?\d+)°.*rises by (\d+)/); return v => v === sn(a) + +b; }
  if (/degrees warmer/.test(t)) { const [, lo, hi] = t.match(/was (−?\d+)°.*was (−?\d+)°/); return v => v === sn(hi) - sn(lo); }
  if (/^If [a-z] = /.test(t)) { const vars = {}; for (const [, L, x] of t.matchAll(/([a-z]) = (−?\d+)/g)) vars[L] = sn(x); return v => v === xv(sh, vars); }
  if (/^Which expression means/.test(t)) { const ph = t.match(/"(.+)"/)[1]; for (const [re, f] of PH) { const m = ph.match(re); if (m) return (v, h) => [3, 7, 10].every(n => close(xv(h, {_: n}), f(...m.slice(1), n))); } return null; }
  if (/^Simplify|^Multiply out|^Expand/.test(t)) return (v, h) => same(h, sh);
  if (/^Find the value of/.test(t)) { const [l, r] = strip(sh).split(' = '); return v => close(xv(l, {_: v}), xv(r, {_: v})); }
  if (/I think of a number/.test(t)) { const [a, b, n2] = nums(t), add = /then add/.test(t); return v => v * a + (add ? b : -b) === n2; }
  if (/nth term/.test(t)) { const list = strip(sh).replace(', …', '').split(', ').map(sn); return (v, h) => list.every((x, i) => close(xv(h, {_: i + 1}), x)); }
  if (/What kind of angle is (\d+)°/.test(t)) { const a = n[0], k = a < 90 ? 'acute' : a === 90 ? 'right' : a < 180 ? 'obtuse' : 'reflex'; return (v, h) => strip(h).includes(k); }
  if (/Angles on a straight line/.test(t)) return (v, h) => gv(h) === 180 - n[0];
  if (/A triangle has angles of/.test(t)) return (v, h) => gv(h) === 180 - n[0] - n[1];
  if (/Angles a?round a point/.test(t)) return (v, h) => gv(h) === 360 - n[0] - n[1];
  if (/isosceles triangle/.test(t)) return (v, h) => gv(h) === (180 - n[0]) / 2;
  if (/rectangle is .* What is its perimeter/.test(t)) return (v, h) => gv(h) === 2 * (n[0] + n[1]);
  if (/square has sides .* perimeter/.test(t)) return (v, h) => gv(h) === 4 * n[0];
  if (/perimeter of .* How wide/.test(t)) return (v, h) => gv(h) === n[0] / 2 - n[1];
  if (/rectangle is .* What is its area/.test(t)) return (v, h) => gv(h) === n[0] * n[1];
  if (/square has sides .* area/.test(t)) return (v, h) => gv(h) === n[0] * n[0];
  if (/triangle has a base of/.test(t)) return (v, h) => close(gv(h), n[0] * n[1] / 2);
  if (/area of this shape/.test(t)) { const ls = [...sh.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m => parseFloat(m[1])); return (v, h) => gv(h) === ls[0] * ls[1] - ls[2] * (ls[1] - ls[3]); }
  if (/How many (\w+) are there in ([\d.,]+) (\w+)/.test(t)) { const [, sm, x, bg] = t.match(/How many (\w+) are there in ([\d.,]+) (\w+)/); return (v, h) => close(gv(h), parseFloat(x.replace(/,/g, '')) * CONVF[bg + ' ' + sm]); }
  if (/^What is ([\d.,]+) (\w+) \+ ([\d.,]+) (\w+), in/.test(t)) { const [, x, bg, y, sm] = t.match(/^What is ([\d.,]+) (\w+) \+ ([\d.,]+) (\w+), in/); return (v, h) => close(gv(h), parseFloat(x) * CONVF[bg + ' ' + sm] + parseFloat(y)); }
  if (/^What is ([\d.,]+) (\w+) in (\w+)\?/.test(t)) { const [, x, sm, bg] = t.match(/^What is ([\d.,]+) (\w+) in (\w+)\?/); return (v, h) => close(gv(h), parseFloat(x.replace(/,/g, '')) / CONVF[bg + ' ' + sm]); }
  if (/A circle has a (radius|diameter) of/.test(t)) { const r = /diameter/.test(t) ? n[0] / 2 : n[0], pi = /22\/7/.test(t) ? 22 / 7 : 3.14, x = /circumference/.test(t) ? 2 * pi * r : pi * r * r; return (v, h) => Math.abs(gv(h) - x) < 0.006; }
  if (/A box is/.test(t)) return (v, h) => gv(h) === n[0] * n[1] * n[2];
  if (/A cube has edges/.test(t)) return (v, h) => gv(h) === n[0] ** 3;
  if (/inside \(interior\) angles of .* add up to/.test(t)) { const k = POLY[Object.keys(POLY).find(x => t.includes(x))]; return (v, h) => gv(h) === (k - 2) * 180; }
  if (/angles of a regular/.test(t)) { const k = POLY[Object.keys(POLY).find(x => t.includes(x))]; return (v, h) => gv(h) === (k - 2) * 180 / k; }
  if (/short sides of/.test(t)) return (v, h) => gv(h) === Math.hypot(n[0], n[1]);
  if (/longest side of/.test(t)) return (v, h) => gv(h) === Math.sqrt(n[0] ** 2 - n[1] ** 2);
  if (/data-bars=/.test(sh)) { const bars = Object.fromEntries(sh.match(/data-bars="([^"]+)"/)[1].split(';').map(x => x.split(':')).map(([a, b]) => [a, +b])), vs = Object.values(bars);
    if (/got the most/.test(t)) return (v, h) => bars[strip(h)] === Math.max(...vs);
    if (/got the fewest/.test(t)) return (v, h) => bars[strip(h)] === Math.min(...vs);
    if (/How many more children picked/.test(t)) { const [, a, b] = t.match(/picked (\S+) than (\S+)\?/); return v => close(v, bars[a] - bars[b]); }
    if (/How many children picked/.test(t)) { const a = t.match(/picked (\S+)\?/)[1]; return v => close(v, bars[a]); }
    if (/answered altogether/.test(t)) return v => close(v, vs.reduce((x, y) => x + y, 0));
    return null; }
  if (/^What is the (mean|median|mode|range)/.test(t)) { const xs = strip(sh).split(', ').map(Number), s = [...xs].sort((a, b) => a - b), k = t.match(/the (mean|median|mode|range)/)[1];
    const cnt = x => xs.filter(y => y === x).length, f = {mean: xs.reduce((a, b) => a + b, 0) / xs.length, median: s[s.length >> 1], range: s[s.length - 1] - s[0], mode: xs.find(x => cnt(x) === Math.max(...xs.map(cnt)))}[k]; return v => close(v, f); }
  if (/The mean of \d+ test (marks|scores)/.test(t)) { const [cnt, m, ...xs] = n; return v => v === cnt * m - xs.reduce((a, b) => a + b, 0); }
  if (/How likely is it to be red/.test(t)) { const r = +(t.match(/(\d+) red/)?.[1] || 0), b = +(t.match(/(\d+) blue/)?.[1] || 0), k = r === 0 ? 'impossible' : r === r + b ? 'certain' : 2 * r < r + b ? 'unlikely' : 2 * r === r + b ? 'even' : 'likely'; return (v, h) => strip(h).replace('an ', '').startsWith(k === 'even' ? 'even' : k); }
  if (/probability that it is (red|blue)/.test(t)) { const r = +(t.match(/(\d+) red/)?.[1] || 0), b = +(t.match(/(\d+) blue/)?.[1] || 0), y = +(t.match(/(\d+) yellow/)?.[1] || 0), want = /it is red/.test(t) ? r : b; return v => close(v, want / (r + b + y)); }
  if (/toss a coin and roll a die/.test(t)) { if (/How many different/.test(t)) return v => v === 12; return v => close(v, /head and a 6/.test(t) ? 1 / 12 : 3 / 12); }
  if (/toss two coins/.test(t)) return v => close(v, /both land heads/.test(t) ? 1 / 4 : /at least one head/.test(t) ? 3 / 4 : 1 / 2);
  if (/roll a die numbered 1 to 6. What is the probability/.test(t)) { const p = /even/.test(t) ? 3 : /prime/.test(t) ? 3 : /of a 6/.test(t) ? 1 : 6 - n[2]; return v => close(v, p / 6); }
  if (/pie chart shows/.test(t)) { const parts = sh.match(/data-parts="([\d,]+)"/)[1].split(',').map(Number), names = [...sh.matchAll(/<text[^>]*>([^<]+)<\/text>/g)].map(m => m[1]), who = t.match(/chose (\S+)\?/)[1], i = names.indexOf(who); return v => v === n[0] * parts[i] / parts.reduce((a, b) => a + b, 0); }
  if (sh && Number.isFinite(e)) return v => close(v, e);
  return null;
};
for (const g of GAMES.filter(g => g.up && !g.words)) for (const reg of ['IN', 'US']) for (let lvl = 1; lvl <= g.levels; lvl++) for (let i = 0; i < 400; i++) {
  const L = localize(LANGS.en, reg), W = id => L.words[id] || id; win.NUM_LOCALE = L.numLocale;
  const q = g.make(lvl, {lang: L, t: L.t, W, O: W, region: REGIONS[reg]}), where = `${reg} ${g.id} ${lvl}: ${q.text} ${q.show ? strip(q.show) : ''}`; made++;
  const j = judge(q); if (!j) { fail(`${where}: no way to check this question`); break; }
  if (q.choices.length !== 4 && !(q.choices.length === 3 && /digit is in/.test(q.text))) fail(`${where}: ${q.choices.length} choices`);
  const marks = q.choices.map(c => !!j(ev(c.html), c.html));
  if (marks.filter(Boolean).length !== 1) { fail(`${where}: ${marks.filter(Boolean).length} choices are right: ${q.choices.map(c => strip(c.html)).join(' | ')}`); continue; }
  if (!q.choices[marks.indexOf(true)].ok) fail(`${where}: the choice marked right is wrong: ${q.choices.map(c => (c.ok ? '*' : '') + strip(c.html)).join(' | ')}`);
}
// enough different questions at every level that the last 60 a child saw are never needed again,
// and the right answer is not given away by its place among the numbers (always the smallest, biggest or middle)
for (const g of GAMES.filter(g => g.up)) for (let lvl = 1; lvl <= g.levels; lvl++) {
  const L = localize(LANGS.en, 'IN'), keys = new Set(), rank = [0, 0, 0, 0]; let ranked = 0; win.NUM_LOCALE = L.numLocale;
  for (let i = 0; i < 3000; i++) {
    const q = g.make(lvl, {lang: L, t: L.t, W: x => x, O: x => x, region: REGIONS.IN}); keys.add(JSON.stringify([q.text, q.show, q.right]));
    const vs = q.choices.map(c => Number.isFinite(ev(c.html)) ? ev(c.html) : gv(c.html)); if (!/biggest|smallest/.test(q.text) && vs.length === 4 && vs.every(Number.isFinite)) { ranked++; rank[[...vs].sort((a, b) => a - b).indexOf(vs[q.choices.findIndex(c => c.ok)])]++; }
  }
  if (keys.size < 150) fail(`${g.id} level ${lvl}: only ${keys.size} different questions`);
  if (ranked > 300 && Math.max(...rank) / ranked > 0.5) fail(`${g.id} level ${lvl}: the right answer is too often in one place (smallest to biggest: ${rank.map(r => Math.round(r / ranked * 100) + '%').join(' ')})`);
  console.log(`${g.id} L${lvl}: ${keys.size} different questions; right answer smallest..biggest ${ranked ? rank.map(r => Math.round(r / ranked * 100) + '%').join(' ') : '(not numbers)'}`);
}
// every level is a little harder: the numbers in the answers grow (a rough check, shown for a person to read)
console.log(`${made} questions worked out, ${bad ? bad + ' problems' : 'no problems'}`);
process.exitCode = bad ? 1 : 0;

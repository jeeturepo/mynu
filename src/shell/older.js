// Games for older children, about 9 to 13: the topics of classes 5 to 8 (grades 5 to 8, years 6 to 9).
// Each game is added to the list in games.js. The words are in lang/en-up.js and lang/hi-up.js (t.up).
// Questions are made fresh each time, so they don't run out, and each level is a little harder than the last.
// Each level has a topic name (topics in t.up), shown on the game's tile.
{
const {shuffle, pick, fill, priceOf} = GAME_HELPERS;
const rnd = n => Math.floor(Math.random() * n), between = (lo, hi) => lo + rnd(hi - lo + 1);
const num = n => n.toLocaleString(window.NUM_LOCALE || 'en-IN');
const eqn = s => `<div class="eqn">${s}</div>`;
const tip = s => `<p class="tip">💡 ${s}</p>`; // shown after a first mistake: how to work it out, never the answer
const choices = (right, values, fmt = num) => values.map(v => ({html: fmt(v), ok: v === right, label: fmt(v), cls: 'txt'}));
const factors = n => { const f = []; for (let i = 1; i <= n; i++) if (n % i === 0) f.push(i); return f; };
const isPrime = n => n > 1 && factors(n).length === 2;
const gcd = (a, b) => b ? gcd(b, a % b) : a, lcm = (a, b) => a / gcd(a, b) * b;
const sup = n => String(n).replace('-', '⁻').split('').map(d => d === '⁻' ? d : '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('');
const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
// Four choices: the likely mistakes first, placed so the right answer is as often the smallest, the biggest or in between (near() in games.js)
// Three wrong choices from a list, as many bigger as smaller than the right one where the list allows,
// so the right answer is as often the smallest, the biggest or in between
function balanced(right, pool, must) { // the pool in order of preference: likely mistakes first; must (the most likely mistake) is always one of them
  const ws = [...new Set(pool)].filter(v => v !== right && v !== must), lo = ws.filter(v => v < right), hi = ws.filter(v => v > right), m = must !== undefined && must !== right ? [must] : [];
  let up = Math.min(3 - m.length, Math.max(0, rnd(4) - (m.length && must > right ? 1 : 0))), down = 3 - m.length - up;
  if (hi.length < up) { down += up - hi.length; up = hi.length; } if (lo.length < down) { up = Math.min(hi.length, up + down - lo.length); down = lo.length; }
  const out = [...m, ...hi.slice(0, up), ...lo.slice(0, down)];
  for (const v of ws) if (out.length < 3 && !out.includes(v)) out.push(v);
  return shuffle([right, ...out]);
}
// the likely mistakes, then numbers near the right one on both sides, so there is always a choice of where the right one sits
const four = (right, wrongs, spread = 3, min = 0) => {
  const ok = wrongs.filter(v => Number.isInteger(v) && v !== right && v >= min && v < right * 10 + 100), keep = rnd(5) < 3, must = keep ? ok[0] : undefined, ws = shuffle([...new Set(keep ? ok.slice(1) : ok)]); // the likely mistake, most of the time
  for (let t = 1; t < 12; t++) for (const v of [right + t * spread, right - t * spread]) if (v >= min && !ws.includes(v)) ws.push(v);
  return balanced(right, ws, must);
};
const strChoices = (right, list, label = x => x) => shuffle([right, ...shuffle([...new Set(list)].filter(x => x !== right)).slice(0, 3)]).map(x => ({html: x, ok: x === right, label: label(x), cls: 'txt'}));
// a question spoken: × and ÷ said as words
const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const spoken = (s, u) => String(s).replace(/([\d.,]+)([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_, b, e) => ' ' + fill(u.powSay, {b, e: [...e].map(d => d === '⁻' ? u.minusWord + ' ' : SUPS.indexOf(d)).join('')}) + ' ')
  .replace(/√([\d,]+)/g, (_, n) => ' ' + fill(u.rootSay, {n}) + ' ').replace(/∛([\d,]+)/g, (_, n) => ' ' + fill(u.cubeRootSay, {n}) + ' ')
  .replace(/(\d+)\/(\d+)/g, (_, n, d) => fill(u.fracOver, {n, d})).replace(/[×÷+−]/g, m => ` ${u.sayOps[m]} `).replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim();
const weighted = list => { let r = rnd(list.reduce((a, [, w]) => a + w, 0)); for (const [k, w] of list) if ((r -= w) < 0) return k; return list[0][0]; };

/* ---------- Number puzzles ---------- */
// Order: NCERT class 5 to 6 (factors, multiples, divisibility, primes, prime factors, HCF and LCM, brackets), class 7 to 8 (squares, cubes, powers, laws of exponents, standard form)
function opsQ(c, u, hard) { // order of operations: the likely mistake is working left to right, or ignoring the brackets
  for (let t = 0; t < 60; t++) {
    const a = between(2, hard ? 20 : 10), b = between(2, hard ? 12 : 9), d = between(2, 9), e = between(2, 6), f = rnd(hard ? 10 : 6);
    let s, right, slips, first;
    if (f === 0) { s = `${a} + ${b} × ${d}`; first = `${b} × ${d}`; right = a + b * d; slips = [(a + b) * d, a * d + b, a + b + d]; }
    else if (f === 1) { const x = a * d + b; s = `${x} − ${b} × ${d}`; first = `${b} × ${d}`; right = x - b * d; slips = [(x - b) * d, x - b - d, x - d]; if (right < 0) continue; }
    else if (f === 2) { s = `(${a} + ${b}) × ${d}`; first = `${a} + ${b}`; right = (a + b) * d; slips = [a + b * d, a * d + b, (a + b) + d]; }
    else if (f === 3) { s = `${a} + ${b * e} ÷ ${e}`; first = `${b * e} ÷ ${e}`; right = a + b; slips = [(a + b * e) / e, a + b * e, b + e]; }
    else if (f === 4) { s = `${a} × ${b} + ${d} × ${e}`; first = `${a} × ${b}`; right = a * b + d * e; slips = [(a * b + d) * e, a * (b + d) * e, a * b + d + e]; }
    else if (f === 5) { s = `${a} × (${b + d} − ${d})`; first = `${b + d} − ${d}`; right = a * b; slips = [a * (b + d) - d, a * b + d, a + b]; }
    else if (f === 6) { s = `(${a * e} − ${b * e}) ÷ ${e}`; first = `${a * e} − ${b * e}`; right = a - b; slips = [a * e - b, a * e - b * e, a + b]; if (right <= 0) continue; }
    else if (f === 7) { const g = between(1, d - 1); s = `${a} + ${b} × (${d} − ${g})`; first = `${d} − ${g}`; right = a + b * (d - g); slips = [(a + b) * (d - g), a + b * d - g, a + b + d - g]; }
    else if (f === 8) { s = `${a} + ${b}² × ${e}`; first = `${b}²`; right = a + b * b * e; slips = [(a + b * b) * e, a + b * 2 * e, a + (b * e) ** 2]; }
    else { const g = between(2, 4); s = `${a * g} ÷ ${g} × ${e} − ${b}`; first = `${a * g} ÷ ${g}`; right = a * e - b; slips = [a * g / (g * e) - b, a * e + b, a * g / g - b]; if (right < 0) continue; }
    if (slips.includes(right)) continue;
    return {text: u.ops, say: u.ops + ' ' + spoken(s, u), show: eqn(s + ' = ?'), cols: 2, right: fill(u.opsRight, {f: spoken(first, u), r: right}), aid: tip(c.lang.region === 'US' ? u.opsTipUS : u.opsTip),
      choices: choices(right, four(right, [...slips, right + 10, right - 10, right * 2], 6, 0))};
  }
  return opsQ(c, u, false);
}
const numsense = {
  factors(c, u) {
    if (rnd(2)) { // which is a multiple: wrongs near it, but not in the table
      const m = between(3, 12), k = between(3, 12), right = m * k;
      const wrong = shuffle(Array.from({length: 2 * m + 1}, (_, i) => right - m + i).filter(v => v % m && v > 0));
      return {text: fill(u.multipleOf, {m}), cols: 2, right: fill(u.multRight, {x: right, m, k}), aid: tip(fill(u.multTip, {m})), choices: choices(right, balanced(right, wrong))};
    }
    const n = pick([18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 54, 56, 60, 63, 64, 66, 70, 72, 75, 78, 80, 84, 88, 90, 96, 100]);
    const f = pick(factors(n).filter(x => x > 1 && x < n)), wrong = Array.from({length: n / 2 - 1}, (_, i) => i + 2).filter(x => n % x);
    return {text: fill(u.factorOf, {n}), cols: 2, right: fill(u.factorRight, {n, f, q: n / f}), aid: tip(fill(u.factorTip, {n})), choices: choices(f, balanced(f, wrong))};
  },
  divides(c, u, hard) {
    if (rnd(3) === 0) { // what is left over
      const b = between(3, hard ? 15 : 9), q = between(3, hard ? 60 : 15), r = between(1, b - 1), a = b * q + r;
      const pool = [b - r, a % 10, q % b, r + 1, r - 1].filter(v => v >= 0 && v < b), rest = shuffle(Array.from({length: b}, (_, i) => i)), last = b;
      return {text: fill(u.remainder, {a, b}), cols: 2, right: fill(u.remRight, {a, b, q, r}), aid: tip(fill(u.remTip, {a, b})),
        choices: choices(r, balanced(r, [...pool, ...rest, last]))};
    }
    const d = pick(hard ? [6, 8, 11, 12, 9, 4] : [2, 3, 4, 5, 6, 9, 10]), lo = hard ? 1000 : 100, right = d * between(Math.ceil(lo / d), Math.floor((lo * 10 - 1) / d)), set = new Set();
    for (let t = 0; set.size < 3 && t < 400; t++) { // wrong numbers that look as if they might divide
      let v = between(lo, lo * 10 - 1);
      if ([4, 6, 8, 10, 12].includes(d)) v += v % 2; if (d === 9 && rnd(2)) v = 3 * Math.ceil(v / 3); if ((d === 8 || d === 12) && rnd(2)) v = 4 * Math.ceil(v / 4);
      if (v % d && v < lo * 10) set.add(v);
    }
    return {text: fill(u.divides, {d}), cols: 2, right: fill(u.divRight, {x: num(right), d, q: num(right / d)}), aid: tip(u.rules[d]), choices: choices(right, shuffle([right, ...set]))};
  },
  primes(c, u) {
    if (rnd(3)) { // which is prime: odd numbers that look prime, and 1 as a trap
      const p = pick(PRIMES), look = shuffle([1, 9, 15, 21, 25, 27, 33, 35, 39, 45, 49, 51, 55, 57, 63, 65, 69, 77, 81, 85, 87, 91, 93, 95, 99, 111, 117, 119, 121, 133, 143]);
      const wrong = p === 2 ? [1, 9, 15] : look.slice(0, 3);
      return {text: u.prime, cols: 2, right: fill(p === 2 ? u.primeTwo : u.primeRight, {p}), aid: tip(u.primeTip), choices: choices(p, shuffle([p, ...wrong]))};
    }
    const n = between(6, 100), fs = factors(n), right = fs.length;
    if (right < 4) return this.primes(c, u);
    return {text: fill(u.howManyFactors, {n}), cols: 2, right: fill(u.factorsAre, {n, c: right, list: fs.join(', ')}), aid: tip(u.pairsTip),
      choices: choices(right, four(right, [right / 2, right - 1, right + 1, right - 2, fs.filter(x => x > 1 && x < n).length], 2, 1))};
  },
  primeFac(c, u, hard) {
    const n = hard ? between(100, 500) : between(12, 200);
    const pf = []; for (let m = n, p = 2; m > 1;) { if (m % p === 0) { pf.push(p); m /= p; } else p++; }
    if (pf.length < 3 || pf[pf.length - 1] > 13) return this.primeFac(c, u, hard);
    const str = a => a.join(' × '), right = str(pf), wrong = new Set();
    if (rnd(3) === 0) { // which number is 2 × 3 × 5?
      const swap = [...pf]; swap[swap.length - 1] = swap[swap.length - 1] === 2 ? 3 : 2;
      return {text: fill(u.whichNumber, {f: right}), say: fill(u.whichNumber, {f: pf.join(` ${u.times} `)}), cols: 2, right: fill(u.primeFacRight, {n, f: pf.join(` ${u.times} `)}), aid: tip(u.multiplyTip),
        choices: choices(n, four(n, [n * 2, n / pf[0], swap.reduce((x, y) => x * y, 1), pf.reduce((x, y) => x + y, 0), n + pf[0]], pf[0], 2))};
    }
    const i = pf.findIndex((p, j) => pf[j + 1] === p); // two the same joined (2 × 2 → 4): equal to n, but not all prime
    if (i >= 0) wrong.add(str([...pf.slice(0, i), pf[i] * pf[i + 1], ...pf.slice(i + 2)]));
    wrong.add(str(pf.slice(1))); wrong.add(str([...pf, 2].sort((a, b) => a - b))); wrong.add(str(pf.map((p, j) => j === pf.length - 1 ? p + 2 : p)));
    wrong.add(str([pf[0] * pf[1], ...pf.slice(2)])); wrong.add(str([...pf.slice(0, -1), pf[pf.length - 1] === 3 ? 5 : 3]));
    const sorted = [...wrong].map(x => str(x.split(' × ').map(Number).sort((a, b) => a - b))).filter(x => x !== right); // in order, like the right one
    const fine = s => { const xs = s.split(' × ').map(Number); return xs.every(isPrime) && xs.reduce((a, b) => a * b, 1) === n; };
    return {text: fill(c.lang.region === 'US' ? u.primeFacUS : u.primeFac, {n}), cols: 1, right: fill(u.primeFacRight, {n, f: pf.join(` ${u.times} `)}), aid: tip(u.primeFacTip),
      choices: strChoices(right, sorted.filter(s => !fine(s)))};
  },
  hcf(c, u, hard) {
    const US = c.lang.region === 'US', hcfWord = US ? u.gcf : u.hcf, lcmWord = US ? u.lcmUS : u.lcm, story = hard || rnd(3) === 0;
    if (hard && rnd(3) === 0) { // three numbers
      const g = between(2, 6), m = pick([[2, 3, 5], [2, 3, 7], [3, 4, 5], [2, 5, 7], [3, 5, 7], [4, 5, 7]]), [a, b, d] = shuffle(m.map(x => x * g));
      if (rnd(2)) return {text: fill(u.hcf3, {a, b, d, w: hcfWord}), cols: 2, right: fill(u.hcfRight3, {a, b, d, g}), aid: tip(u.hcfTip), choices: choices(g, four(g, [g * 2, 1, Math.min(a, b, d) / 2, g + 1, g * 3], 2, 1))};
      const [p, q, r] = shuffle(pick([[2, 3, 5], [3, 4, 5], [4, 6, 9], [2, 5, 6], [3, 5, 6], [4, 5, 6], [6, 8, 10], [4, 6, 10], [3, 4, 6], [5, 6, 8]])), L = lcm(lcm(p, q), r);
      return {text: fill(u.lcm3, {a: p, b: q, d: r, w: lcmWord}), cols: 2, right: fill(u.lcmRight3, {a: p, b: q, d: r, m: L}), aid: tip(u.lcmTip), choices: choices(L, four(L, [p * q * r, L * 2, L / 2, L + p, p * q], p, Math.max(p, q, r)))};
    }
    if (rnd(2)) {
      const g = between(2, hard ? 15 : 9), [x, y] = shuffle(pick([[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [2, 7], [3, 7], [5, 6], [4, 7], [5, 7], [3, 8], [5, 8]])), a = g * x, b = g * y;
      const wrong = [g * 2, Math.min(a, b) / 2, factors(g).filter(v => v < g).pop() || 1, lcm(a, b), g + 1, Math.abs(a - b) !== g ? Math.abs(a - b) : g * 3];
      return {text: story ? fill(u.hcfStory, {a, b}) : fill(u.hcfQ, {a, b, w: hcfWord}), cols: 2, right: fill(u.hcfRight, {a, b, g}), aid: tip(story ? u.hcfStoryTip : u.hcfTip), choices: choices(g, four(g, wrong, 2, 1))};
    }
    let a, b; do { a = between(2, hard ? 18 : 12); b = between(2, hard ? 18 : 12); } while (a === b || lcm(a, b) > (hard ? 200 : 120) || a % b === 0 || b % a === 0);
    const right = lcm(a, b), wrong = [a * b, right * 2, a + b, right + Math.min(a, b), right - Math.min(a, b), gcd(a, b) > 1 ? gcd(a, b) : right + a + b];
    return {text: story ? fill(u.lcmStory, {a, b}) : fill(u.lcmQ, {a, b, w: lcmWord}), cols: 2, right: fill(u.lcmRight, {a, b, m: right}), aid: tip(u.lcmTip), choices: choices(right, four(right, wrong, Math.min(a, b), Math.max(a, b)))};
  },
  squares(c, u, hard) {
    const k = rnd(hard ? 5 : 4);
    if (k === 0 || (k === 3 && !hard)) { const a = between(11, hard ? 25 : 20), s = a * a;
      return {text: fill(u.square, {a}), show: eqn(`${a}² = ?`), cols: 2, right: fill(u.squareRight, {a, s: num(s)}), aid: tip(fill(u.squareTip, {a})),
        choices: choices(s, four(s, [a * 2, (a + 1) * (a + 1), (a - 1) * (a - 1), s + a, a * 10, s - 10], a, 1))}; }
    if (k === 1) { const a = between(hard ? 13 : 6, hard ? 30 : 20), s = a * a;
      return {text: fill(u.root, {s: num(s)}), show: eqn(`√${num(s)} = ?`), cols: 2, right: fill(u.rootRight, {a, s: num(s)}), aid: tip(fill(u.rootTip, {s: num(s)})),
        choices: choices(a, four(a, [s / 2, s / 4, a + 10, a - 10, a * 2, a % 10 && a % 10 !== 5 ? a - 2 * (a % 10) + 10 : a + 3], 2, 1))}; }
    if (k === 2) { const a = between(hard ? 5 : 3, hard ? 12 : 9), v = a ** 3;
      if (rnd(2)) return {text: fill(u.cube, {a}), show: eqn(`${a}³ = ?`), cols: 2, right: fill(u.cubeRight, {a, v: num(v)}), aid: tip(fill(u.cubeTip, {a})),
        choices: choices(v, four(v, [a * 3, a * a, a ** 2 * 3, (a + 1) ** 3, v - a], a, 1))};
      return {text: fill(u.cubeRoot, {v: num(v)}), show: eqn(`∛${num(v)} = ?`), cols: 2, right: fill(u.cubeRight, {a, v: num(v)}), aid: tip(fill(u.cubeRootTip, {v: num(v)})),
        choices: choices(a, four(a, [Math.round(v / 3), a * 3, a + 1, a - 1, Math.round(Math.sqrt(v))], 2, 1))}; }
    // between which two whole numbers is √n?
    const a = between(2, 14), n = a * a + between(1, 2 * a), pair = (x, y) => fill(u.and, {a: x, b: y});
    return {text: fill(u.rootBetween, {n}), say: spoken(fill(u.rootBetween, {n}), u), show: eqn(`√${n}`), cols: 2, right: spoken(fill(u.rootBetweenRight, {n, a, b: a + 1}), u), aid: tip(u.rootBetweenTip),
      choices: strChoices(pair(a, a + 1), [pair(a - 1, a), pair(a + 1, a + 2), pair(Math.floor(n / 2), Math.floor(n / 2) + 1), pair(a + 2, a + 3)])};
  },
  powers(c, u) {
    if (rnd(3) === 0) { // which is biggest: sometimes the bigger base wins, sometimes the bigger power
      const pair = shuffle(pick([[[2, 5], [5, 2]], [[2, 3], [3, 2]], [[2, 5], [3, 3]], [[2, 7], [5, 3]], [[4, 4], [3, 5]], [[5, 3], [3, 5]], [[2, 6], [7, 2]], [[10, 2], [2, 7]], [[3, 4], [4, 3]], [[2, 8], [6, 3]], [[2, 10], [10, 3]], [[3, 3], [5, 2]]]));
      const [x, y] = pair.map(([b, e]) => b ** e), top = Math.max(x, y), big = pair[x > y ? 0 : 1];
      // two smaller ones too, so there are four to choose from
      const more = shuffle([[2, 4], [3, 3], [4, 2], [5, 2], [2, 6], [3, 2], [6, 2], [9, 2], [2, 3], [7, 2], [2, 2], [3, 1], [2, 1]].filter(([s, t]) => s ** t < top && s ** t !== Math.min(x, y) && !pair.some(([m, n]) => m === s && n === t)));
      const four4 = [...pair, ...more.filter((v, i, a) => a.findIndex(w => w[0] ** w[1] === v[0] ** v[1]) === i).slice(0, 2)];
      return {text: u.biggest, cols: 2, right: fill(u.powRight, {b: big[0], e: big[1], v: num(top)}), aid: tip(u.biggerPowTip),
        choices: shuffle(four4).map(([s, t]) => ({html: `${s}${sup(t)}`, ok: s === big[0] && t === big[1], label: fill(u.power, {b: s, e: t}).replace('?', ''), cls: 'txt'}))};
    }
    if (rnd(3) === 0) { // index form: 2³ × 3²
      const [a, b] = pick([[2, 3], [2, 5], [3, 5], [2, 7], [3, 7], [2, 11]]), m = between(1, 5), n = between(1, 3), v = a ** m * b ** n;
      if (v > 5000) return this.powers(c, u);
      return {text: u.indexValue, show: eqn(`${a}${sup(m)} × ${b}${sup(n)} = ?`), cols: 2, right: fill(u.indexRight, {v: num(v)}), aid: tip(u.indexTip),
        choices: choices(v, four(v, [a * m * b * n, a * m + b * n, a ** m + b ** n, a ** n * b ** m], Math.max(a, b), 1))};
    }
    const b = pick([2, 2, 3, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 20, 1]), e = between(2, b === 2 ? 10 : b === 3 ? 6 : b <= 5 ? 5 : b === 10 ? 6 : b === 1 ? 9 : 3), v = b ** e;
    return {text: fill(u.power, {b, e}), show: eqn(`${b}${sup(e)} = ?`), cols: 2, right: fill(u.powRight, {b, e, v: num(v)}), aid: tip(fill(u.powTip, {x: Array(e).fill(b).join(' × ')})),
      choices: choices(v, four(v, [b * e, b ** (e - 1), b ** (e + 1), e ** b < v * 10 ? e ** b : v * 2, b === 1 ? 9 : v * 2], b, 1))};
  },
  laws(c, u) { // laws of exponents, zero and negative powers, standard form
    const k = rnd(5), b = pick([2, 3, 5, 7, 10, 4, 6]), m = between(2, 6), n = between(2, 5);
    const P = (base, e) => `${base}${sup(e)}`, value = s => { const [, x, e] = s.match(/^(\d+)(.*)$/); return Number(x) ** Number([...e].map(d => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(d)).join('')); };
    const opts = (right, list) => strChoices(right, list.filter(x => value(x) !== value(right))); // never a wrong one that is equal to the right one, like 4² for 2⁴
    if (k === 0) return {text: u.lawWhich, show: eqn(`${P(b, m)} × ${P(b, n)} = ?`), cols: 2, right: fill(u.lawRight, {x: spoken(P(b, m + n), u)}), aid: tip(u.lawMulTip),
      choices: opts(P(b, m + n), [P(b, m * n), P(b * b, m + n), P(b * b, m * n), P(b, m + n + 1), P(b, m + n + 2), P(b * 2, m + n)])};
    if (k === 1) { const M = m + n; return {text: u.lawWhich, show: eqn(`${P(b, M)} ÷ ${P(b, n)} = ?`), cols: 2, right: fill(u.lawRight, {x: spoken(P(b, m), u)}), aid: tip(u.lawDivTip),
      choices: opts(P(b, m), [P(b, M + n), P(b, M % n ? M + 1 : M / n), P(1, m), P(b, m + 1), P(b, m + 2), P(b * 2, m)])}; }
    if (k === 2) return {text: u.lawWhich, show: eqn(`(${P(b, m)})${sup(n)} = ?`), cols: 2, right: fill(u.lawRight, {x: spoken(P(b, m * n), u)}), aid: tip(u.lawPowTip),
      choices: opts(P(b, m * n), [P(b, m + n), P(b * n, m), P(b, m * n + 1), P(b, m * n - 1), P(b, m * n + 2), P(b * 2, m * n)])};
    if (k === 3) { // zero and negative powers
      if (rnd(2)) { const B = between(2, 99); return {text: u.ops, show: eqn(`${B}⁰ = ?`), cols: 2, right: fill(u.zeroRight, {b: B}), aid: tip(u.zeroTip), choices: choices(1, shuffle([1, 0, B, B === 10 ? 100 : 10]))}; }
      const B = pick([2, 3, 4, 5, 10]), E = between(1, 3), v = B ** E, one = x => `1/${num(x)}`;
      if (B * E === v) return this.laws(c, u);
      return {text: u.ops, show: eqn(`${B}${sup(-E)} = ?`), cols: 2, right: fill(u.negRight, {x: spoken(one(v), u)}), aid: tip(u.negTip),
        choices: strChoices(one(v), [`−${num(v)}`, one(B * E), `−${num(B * E)}`, num(v)])};
    }
    // standard form: 45,000 = 4.5 × 10⁴
    const a = between(11, 99), z = between(2, 6), n2 = a * 10 ** z, mant = String(a / 10), e = z + 1, sf = (x, y) => `${x} × 10${sup(y)}`;
    if (a % 10 === 0) return this.laws(c, u);
    return {text: c.lang.region === 'US' ? u.stdFormUS : u.stdForm, show: eqn(num(n2)), cols: 1, right: fill(u.stdRight, {x: spoken(sf(mant, e), u)}), aid: tip(u.stdTip),
      choices: strChoices(sf(mant, e), [sf(mant, e - 1), sf(String(a), z === 1 ? 2 : z - 1), sf(mant, e + 1), sf(String(a / 100), e)])};
  },
};
// level by level: the topics of each level. Most questions are the level's own topic; now and then an earlier one comes back, so it stays fresh
const NS = [[['factors', 1]], [['divides', 1]], [['primes', 3], ['factors', 1]], [['primeFac', 3], ['primes', 1]], [['hcf', 3], ['primeFac', 1]],
  [['ops', 3], ['hcf', 1]], [['squares', 3], ['ops', 1]], [['powers', 3], ['squares', 1]], [['laws', 3], ['powers', 1]],
  [['laws', 2], ['hcfHard', 2], ['opsHard', 2], ['squaresHard', 2], ['dividesHard', 1], ['primeFacHard', 1]]];
GAMES.push({id: 'numsense', icon: '🧩', age: [9, 13], levels: 10, start: a => 1 + [10, 10.5, 11, 11.5, 12, 12.5, 13].filter(x => a >= x).length, up: true,
  make(l, c) {
    const u = c.t.up, k = weighted(NS[l - 1]), hard = k.endsWith('Hard'), name = k.replace('Hard', '');
    return name === 'ops' ? opsQ(c, u, hard) : numsense[name](c, u, hard);
  }});

/* ---------- Decimals and percent ---------- */
// NCERT class 5 (decimals, percent as part of 100), 6 (decimals, ratio, unitary method), 7 (percent, profit and loss, simple interest), 8 (discounts, compound interest)
const dec = x => String(Math.round(x * 1e6) / 1e6);
const fr = (n, d) => `<span class="frac"><b>${n}</b><b>${d}</b></span>`, frLabel = h => h.replace(/<b>(\d+)<\/b><b>(\d+)<\/b>/, '$1/$2').replace(/<[^>]+>/g, '');
const strip = k => `<svg class="pv strip" viewBox="0 0 202 24" aria-hidden="true">${Array.from({length: 10}, (_, i) => `<rect x="${1 + i * 20}" y="1" width="20" height="22" fill="${i < k ? '#3aa66a' : '#fff'}" stroke="#21313a" stroke-width="1.5"/>`).join('')}</svg>`;
const hundred = k => `<svg class="pv grid" viewBox="0 0 102 102" aria-hidden="true">${Array.from({length: 100}, (_, i) => `<rect x="${1 + (i % 10) * 10}" y="${1 + Math.floor(i / 10) * 10}" width="10" height="10" fill="${i < k ? '#1e6fe0' : '#fff'}" stroke="#21313a" stroke-width=".6"/>`).join('')}</svg>`;
const FD = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10], [1, 20], [3, 20], [7, 20], [9, 20], [11, 20], [13, 20], [1, 25], [2, 25], [9, 25], [12, 25],
  [1, 50], [7, 50], [1, 8], [3, 8], [5, 8], [7, 8], [1, 100], [17, 100], [43, 100], [3, 1000], [1, 40], [3, 40]];
// a decimal as shown: 12,345.6 (grouped like other numbers in the region)
const decShow = x => (+dec(x)).toLocaleString(window.NUM_LOCALE || 'en-IN', {maximumFractionDigits: 6});
// the first wrong one is the likely mistake and always shown; with fillIn, numbers next to the right one fill up the four
const decChoices = (right, wrongs, places = 1, fillIn = true) => {
  const r = dec(right), all = wrongs.filter(w => w >= 0 && dec(w) !== r), keep = rnd(5) < 3, first = keep ? all[0] : undefined, ws = shuffle(keep ? all.slice(1) : all);
  if (fillIn || ws.length < 2) for (let t = 1; t < 8; t++) for (const w of [right + t * 10 ** -places, right - t * 10 ** -places]) if (w >= 0) ws.push(w);
  const seen = new Set([r, first === undefined ? r : dec(first)]), uniq = ws.filter(w => !seen.has(dec(w)) && seen.add(dec(w))).map(w => +dec(w));
  return balanced(+r, uniq, first === undefined ? undefined : +dec(first)).map(v => ({html: decShow(v), ok: dec(v) === r, label: decShow(v), cls: 'txt'}));
};
// a price for a thing that suits the region, and a percent of it that comes out in whole money
function priceWithPc(R, x, pcs) {
  let p = priceOf(R, x);
  for (let t = 0; t < 30; t++) { const ok = pcs.filter(d => p * d % 100 === 0 && (d !== 50 || rnd(4) === 0)); if (ok.length) return [p, pick(ok)]; p = t < 10 ? priceOf(R, x) : Math.ceil(p / (t < 20 ? 10 : 20)) * (t < 20 ? 10 : 20); }
  return [100, pick(pcs)];
}
const pcTip = (u, p) => ({1: u.pc1Tip, 25: u.pc25Tip, 50: u.pc50Tip, 75: u.pc75Tip})[p] || (p > 100 ? u.pcOverTip : u.pcOfTip);
const pcChoices = (right, list) => strChoices(right + '%', [...new Set([...list, right + 5, right - 5, right + 15, right * 2])].filter(v => v !== right && v > 0 && v < 200 && Number.isInteger(v)).slice(0, 6).map(v => v + '%'));
const decimals = {
  tenths(c, u) {
    const k = rnd(3);
    if (k === 0) { const t = between(1, 9); return {text: u.decShaded, show: strip(t), cols: 2, right: decShow(t / 10), aid: tip(u.tenthsTip), choices: decChoices(t / 10, [t / 100, t, (10 - t) / 10, t / 1000], 1, false)}; }
    if (k === 1) { const h = between(3, 97); if (h % 10 === 0) return this.tenths(c, u);
      return {text: u.decShadedBlue, show: hundred(h), cols: 2, right: decShow(h / 100), aid: tip(u.hundredthsTip), choices: decChoices(h / 100, [h / 10, h / 1000, (100 - h) / 100, h])}; }
    const ds = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), [a, t, h] = rnd(4) ? ds : [0, ...ds.slice(1)], x = a + t / 10 + h / 100, d = pick(['tenths', 'hundredths', 'ones', 'tenths', 'hundredths']), digit = {ones: a, tenths: t, hundredths: h}[d];
    const extra = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(v => ![a, t, h].includes(v));
    return {text: fill(u.decDigit, {x: dec(x), p: u.places[d]}), show: eqn(dec(x)), cols: 2, right: fill(u.digitRight, {p: u.places[d], v: digit}), aid: tip(u.placeTip),
      choices: strChoices(String(digit), [a, t, h, pick(extra)].filter(v => v !== digit).map(String))};
  },
  compare(c, u) {
    if (rnd(3) === 0) { // × or ÷ by 10, 100, 1000
      const x = between(101, 9999) / 100, times = rnd(2), p = pick(times ? [10, 100, 1000] : [10, 100]), right = times ? x * p : x / p;
      return {text: u.ops, show: eqn(`${dec(x)} ${times ? '×' : '÷'} ${num(p)} = ?`), cols: 2, right: decShow(right), aid: tip(times ? u.times10Tip : u.div10Tip),
        choices: decChoices(right, [times ? right / 10 : right * 10, times ? x / p : x * p, times ? right * 10 : right / 10, times ? right / 100 : right * 100], 2, false)};
    }
    // four decimals with different lengths, close together: the longest is sometimes the biggest, sometimes not
    const w = rnd(4), base = between(12, 88), vals = new Set();
    for (let t = 0; vals.size < 4 && t < 100; t++) {
      const k = base + between(-12, 12), len = rnd(3);
      vals.add(Math.round((len === 0 ? w + Math.round(k / 10) / 10 : len === 1 ? w + k / 100 : w + (k * 10 + between(1, 9)) / 1000) * 1000) / 1000);
    }
    const vs = [...vals], small = rnd(2), right = small ? Math.min(...vs) : Math.max(...vs);
    if (vs.length < 4 || new Set(vs.map(v => dec(v).length)).size < 2) return this.compare(c, u);
    return {text: small ? u.decSmallest : u.decBiggest, cols: 2, right: decShow(right), aid: tip(u.compareTip), choices: shuffle(vs).map(v => ({html: dec(v), ok: v === right, label: dec(v), cls: 'txt'}))};
  },
  add(c, u) {
    if (rnd(3) === 0) { // rounding
      const whole = rnd(2), h = between(1001, 9999), x = h / 100, right = whole ? Math.floor((h + 50) / 100) : Math.floor((h + 5) / 10) / 10;
      if (!whole && h % 10 === 0) return this.add(c, u);
      const down = whole ? Math.floor(h / 100) : Math.floor(h / 10) / 10, upv = whole ? down + 1 : Math.round(down * 10 + 1) / 10;
      return {text: fill(whole ? u.roundWhole : c.lang.region === 'US' ? u.round1US : u.round1, {x: dec(x)}), cols: 2, right: decShow(right), aid: tip(whole ? u.roundWholeTip : u.round1Tip),
        choices: strChoices(dec(right), [down, upv, whole ? Math.floor((h + 5) / 10) / 10 : Math.floor((h + 50) / 100), whole ? right + 10 : right + 1, whole ? right - 1 : right - 0.1, whole ? right + 1 : right + 0.2].map(v => dec(Math.round(v * 10) / 10)).filter((v, i, a) => a.indexOf(v) === i).slice(0, 5))};
    }
    const a = between(10, 99) / 10, b = between(100, 999) / 100, sub = rnd(2) && a > b, right = sub ? a - b : a + b;
    const slip = (sub ? Math.abs(a * 10 - b * 100) : a * 10 + b * 100) / 100; // lining the digits up from the right
    return {text: u.ops, show: eqn(`${dec(a)} ${sub ? '−' : '+'} ${dec(b)} = ?`), cols: 2, right: decShow(right), aid: tip(u.decAddTip), choices: decChoices(right, [slip, right + 0.1, right - 1, right + 1, right - 0.01], 2)};
  },
  fracDec(c, u) {
    const [n, d] = pick(FD), v = n / d;
    if (rnd(4) === 0) { // a decimal times a whole number
      const x = between(11, 99) / 10, m = between(2, 9), right = x * m;
      if (x % 1 === 0) return this.fracDec(c, u);
      return {text: u.ops, show: eqn(`${dec(x)} × ${m} = ?`), cols: 2, right: decShow(right), aid: tip(u.decTimesTip), choices: decChoices(right, [right * 10, right / 10, x + m, Math.floor(x) * m + x % 1], 1)};
    }
    if (rnd(2)) return {text: fill(u.fracToDec, {f: `${n}/${d}`}), say: fill(u.fracToDec, {f: c.fname(n, d, true)}), show: eqn(fr(n, d)), cols: 2, right: fill(u.fdRight, {f: c.fname(n, d), x: dec(v)}), aid: tip(u.fdTip),
      choices: decChoices(v, [+(`0.${n}${d}`), +(`${n}.${d}`), +(d / n).toFixed(2), v * 10, +`0.${n}`], 2)};
    // real mistakes: the digits as top and bottom (0.35 → 3/5), place value (35/10), one over the digits (1/35)
    const digits = dec(v).split('.')[1], ws = [[+digits[0], +digits.slice(1) || 10], [+digits, 10 ** (digits.length - 1)], [1, +digits], [d - n, d], [n, d + 1], [n + 1, d]];
    const list = ws.filter(([p, q]) => p > 0 && q > 1 && p < q * 2 && p * d !== n * q).map(([p, q]) => fr(p, q));
    return {text: fill(u.decToFrac, {x: dec(v)}), show: eqn(dec(v)), cols: 2, right: fill(u.fdRight, {f: c.fname(n, d), x: dec(v)}), aid: tip(u.fdTip), choices: strChoices(fr(n, d), list, frLabel)};
  },
  percent(c, u) {
    if (rnd(2)) { const k = between(3, 97); return {text: u.pcShaded, show: hundred(k), cols: 2, right: k + '%', aid: tip(u.pcTip), choices: pcChoices(k, [100 - k, k + 10, k - 10, Math.round(k / 10), k + 1].filter(v => v < 100))}; }
    const p = pick([10, 50, 25, 20, 75, 1]), N = p === 1 ? 100 * between(2, 30) : p % 25 === 0 ? 4 * between(3, 40) : p === 20 ? 5 * between(3, 40) : 10 * between(2, 50), right = N * p / 100;
    return {text: fill(u.pcOf, {p, n: num(N)}), cols: 2, right: fill(u.pcOfRight, {p, n: num(N), v: num(right)}), aid: tip(pcTip(u, p)), choices: choices(right, four(right, [N / p, N - right, right * 2, right / 2, right + 10, right * 10], 5, 1))};
  },
  pcOf(c, u, hard) {
    const k = rnd(3);
    if (k === 0 && !hard) { const [n, d] = pick(FD.filter(([, d]) => 100 % d === 0)), v = n * 100 / d;
      return {text: fill(u.fracToPc, {f: `${n}/${d}`}), say: fill(u.fracToPc, {f: c.fname(n, d)}), show: eqn(fr(n, d)), cols: 2, right: v + '%', aid: tip(u.fracPcTip),
        choices: pcChoices(v, [+`${n}${d}` <= 100 ? +`${n}${d}` : n, d, 100 - v, v / 10, n * 10, v + 5].filter(x => x <= 100))}; }
    if (k === 1 && !hard) { const a = between(1, 9) / 10, b = pick([between(1, 9) / 10, between(2, 9), between(11, 39) / 10]), right = a * b;
      return {text: u.ops, show: eqn(`${dec(a)} × ${dec(b)} = ?`), cols: 2, right: decShow(right), aid: tip(u.decTimesTip), choices: decChoices(right, [right * 10, right / 10, a + b, right * 100], 2, false)}; }
    const p = hard ? pick([120, 150, 125, 200, 250, 110, 175, 35, 65, 45]) : pick([5, 15, 30, 40, 60, 12, 35, 80, 90, 45, 65, 95]), N = (hard ? 4 : 20) * between(2, hard ? 50 : 25), right = N * p / 100;
    if (right % 1) return this.pcOf(c, u, hard);
    return {text: fill(u.pcOf, {p, n: num(N)}), cols: 2, right: fill(u.pcOfRight, {p, n: num(N), v: num(right)}), aid: tip(pcTip(u, p)),
      choices: choices(right, four(right, [Math.abs(N - right), right + N / 10, right - N / 20, p, right * 10, N + p], 5, 1))};
  },
  ratio(c, u, hard) {
    const k = rnd(hard ? 5 : 4), [n1, n2, n3] = shuffle(c.lang.names).slice(0, 3), R = c.region || REGIONS.IN, money = v => c.lang.sym + num(v);
    if (k === 0) { const [a, b] = pick([[1, 2], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [1, 3], [5, 6], [3, 7], [4, 7], [5, 8], [7, 9]]), m = between(2, 12), x = a * m, y = b * m;
      return {text: fill(u.ratioSimplest, {a: x, b: y}), say: fill(u.ratioSimplestSay, {a: x, b: y}), show: eqn(`${x} : ${y}`), cols: 2, right: fill(u.ratioSimpRight, {x, y, a, b}), aid: tip(u.ratioTip),
        choices: strChoices(`${a} : ${b}`, [`${b} : ${a}`, `${a} : ${b + 1}`, `${a + 1} : ${b + 1}`, `${a + b} : ${b}`])}; }
    if (k === 1) { const n = between(2, 6), each = priceOf(R, 'notebook'), m = n + between(1, 7), p = n * each;
      return {text: fill(u.unitary, {n, p: num(p), m}), cols: 2, right: money(m * each), aid: tip(u.unitaryTip), choices: choices(m * each, four(m * each, [p + (m - n), p * m, m * each + each, m * each - each, p * 2], each, 1), money)}; }
    if (k === 2) { const [a, b] = pick([[2, 3], [3, 4], [3, 5], [4, 5], [5, 4], [3, 2], [2, 5], [5, 3], [4, 7], [7, 4]]), m = between(2, 9), x = a * m, y = b * m;
      return {text: fill(u.ratioBeads, {a, b, x}), cols: 2, right: fill(u.ratioBeadsRight, {y}), aid: tip(u.ratioBeadsTip), choices: choices(y, four(y, [x + (b - a), x + y, b * a, y + b, Math.round(x * a / b)], b, 1))}; }
    if (k === 3) { const [a, b] = pick([[1, 2], [2, 3], [1, 3], [3, 4], [2, 5], [3, 5], [1, 4], [4, 5]]), unit = priceOf(R, 'notebook') * between(2, 6) * (R === REGIONS.IN ? 1 : 5), t = (a + b) * unit;
      return {text: fill(u.share, {n: n1, m: n2, t: num(t), a, b}), cols: 2, right: money(b * unit), aid: tip(u.shareTip), choices: choices(b * unit, four(b * unit, [t / 2, a * unit, t - unit, b * unit + unit, t / b], unit, 1), money)}; }
    // three parts
    const [a, b, d] = pick([[1, 2, 3], [2, 3, 5], [1, 1, 2], [3, 4, 5], [2, 3, 4], [1, 2, 5]]), unit = priceOf(R, 'notebook') * between(2, 5) * (R === REGIONS.IN ? 1 : 5), t = (a + b + d) * unit;
    const who = rnd(3), part = [a, b, d][who], name = [n1, n2, n3][who], right3 = part * unit;
    return {text: fill(u.share3, {n: n1, m: n2, o: n3, t: num(t), a, b, d, w: name}), cols: 2, right: money(right3), aid: tip(u.shareTip), choices: choices(right3, four(right3, [t / 3, t - right3, right3 + unit, t / part, unit], unit, 1), money)};
  },
  change(c, u, hard) { // discounts, percent change, decimal division, what percent
    const R = c.region || REGIONS.IN, money = v => c.lang.sym + num(v), things = ['schoolbag', 'umbrella', 'book', 'toycar', 'cake', 'ball', 'kite'].filter(v => !(R.skip || []).includes(v)), k = rnd(5);
    if (k === 0) { const x = pick(things), [p, d] = priceWithPc(R, x, [10, 20, 25, 30, 40, 50, 15]), right = p - p * d / 100;
      return {text: fill(u.discount, {x: c.O(x), p: num(p), d}), cols: 2, right: money(right), aid: tip(u.discountTip), choices: choices(right, four(right, [p * d / 100, p - d, right + p / 10, right - p / 10, p + p * d / 100], Math.max(1, Math.round(p / 20)), 1), money)}; }
    if (k === 1) { const x = pick(things), [a, d] = priceWithPc(R, x, [10, 20, 25, 50, 5, 40]), up = rnd(2), b = up ? a + a * d / 100 : a - a * d / 100;
      return {text: fill(up ? u.rise : u.fall, {x: c.O(x), a: num(a), b: num(b)}), cols: 2, right: d + '%', aid: tip(u.riseTip), choices: pcChoices(d, [Math.abs(b - a), Math.round(Math.abs(b - a) / b * 100), d + 10, d * 2, d + 5])}; }
    if (k === 2) { const b = pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1.2, 1.5, 2.5, 0.25]), q = rnd(3) ? between(2, 12) : between(11, 99) / 10, a = Math.round(b * q * 1000) / 1000;
      if (dec(a).length > 6) return this.change(c, u, hard);
      return {text: u.ops, show: eqn(`${dec(a)} ÷ ${dec(b)} = ?`), cols: 2, right: decShow(q), aid: tip(u.decDivTip), choices: decChoices(q, [q / 10, q * 10, a * b, q + 1], q % 1 ? 1 : 0)}; }
    if (k === 3 && hard) { const p = pick([120, 150, 200, 250, 110, 130]), N = 10 * between(2, 30), right = N * p / 100;
      return {text: fill(u.pcOf, {p, n: num(N)}), cols: 2, right: fill(u.pcOfRight, {p, n: num(N), v: num(right)}), aid: tip(u.pcOverTip), choices: choices(right, four(right, [right - N, N * (p - 100) / 100, N + p, right * 10], 5, 1))}; }
    const y = pick([20, 25, 40, 50, 60, 80, 200, 300, 400, 120, 250]), p = pick([5, 10, 15, 20, 25, 30, 40, 60, 75, 35]), x = y * p / 100;
    if (x % 1) return this.change(c, u, hard);
    return {text: fill(u.whatPc, {x, y}), cols: 2, right: p + '%', aid: tip(u.whatPcTip), choices: pcChoices(p, [x, Math.round(y / x), p + 5, p * 2, 100 - p].filter(v => v <= 100))};
  },
  money(c, u, hard) { // reverse percent, profit and loss, simple and compound interest, the better buy
    const R = c.region || REGIONS.IN, IN = R === REGIONS.IN, money = v => c.lang.sym + num(v), things = ['schoolbag', 'umbrella', 'book', 'toycar', 'cake', 'ball', 'kite'].filter(v => !(R.skip || []).includes(v));
    const k = rnd(hard ? 5 : 4);
    if (k === 0) { const x = pick(things), [o, d] = priceWithPc(R, x, [10, 20, 25, 50]), p = o - o * d / 100; // the price before a discount
      return {text: fill(u.before, {x: c.O(x), d, p: num(p)}), cols: 2, right: money(o), aid: tip(fill(u.beforeTip, {r: 100 - d})), choices: choices(o, four(o, [p + p * d / 100, p + d, o + o * d / 100, p * 2], Math.max(1, Math.round(o / 20)), 1), money)}; }
    if (k === 1) { const x = pick(things), [a, d] = priceWithPc(R, x, [10, 20, 25, 50, 5, 40]), gain = rnd(2), b = gain ? a + a * d / 100 : a - a * d / 100;
      return {text: fill(gain ? u.profit : u.loss, {x: c.O(x), a: num(a), b: num(b)}), cols: 2, right: d + '%', aid: tip(u.profitTip), choices: pcChoices(d, [Math.abs(b - a), Math.round(Math.abs(b - a) / b * 100), d + 10, d * 2, d + 5])}; }
    if (k === 2) { const P = (IN ? 1000 : 100) * between(2, 20), r = pick([2, 4, 5, 6, 8, 10, 12]), T = between(2, 5), I = P * r * T / 100;
      return {text: fill(u.interest, {p: num(P), r, t: T}), cols: 2, right: money(I), aid: tip(u.interestTip), choices: choices(I, four(I, [P * r / 100, P + I, I * 2, P * r * (T + 1) / 100], P / 100, 1), money)}; }
    if (k === 3) { // the better buy: the lowest price for one
      const each = Math.max(3, priceOf(R, 'notebook')), packs = [];
      for (let t = 0; packs.length < 4 && t < 80; t++) { const m = between(2, 8), e = each + between(-1, 4); if (e > 0 && !packs.some(v => v.unit === e || v.m === m)) packs.push({m, p: m * e, unit: e}); }
      if (packs.length < 4) return this.money(c, u, hard);
      const best = Math.min(...packs.map(v => v.unit)), say = v => fill(u.pack, {n: v.m, p: money(v.p)});
      return {text: u.bestBuy, cols: 2, right: fill(u.bestBuyRight, {x: say(packs.find(v => v.unit === best)), each: money(best)}), aid: tip(u.bestBuyTip),
        choices: shuffle(packs).map(v => ({html: say(v), ok: v.unit === best, label: say(v), cls: 'txt small'}))};
    }
    const r = pick([5, 10, 20, 10]), P = 400 * between(1, IN ? 25 : 5), A = P * (100 + r) ** 2 / 10000, I = A - P, total = rnd(2), right = total ? A : I; // compound interest for 2 years
    const simple = P * r * 2 / 100;
    return {text: fill(total ? u.compound : u.compoundInt, {p: num(P), r}), cols: 2, right: money(right), aid: tip(fill(u.compoundTip, {r})),
      choices: choices(right, four(right, total ? [P + simple, P + P * r / 100, I, A + P * r / 100] : [simple, P * r / 100, A, I + P * r / 100], Math.max(1, P / 100), 1), money)};
  },
};
const DC = [[['tenths', 1]], [['compare', 1]], [['add', 3], ['compare', 1]], [['fracDec', 3], ['add', 1]], [['percent', 3], ['fracDec', 1]],
  [['pcOf', 3], ['percent', 1]], [['ratio', 3], ['pcOf', 1]], [['change', 3], ['ratio', 1]], [['money', 3], ['change', 1]],
  [['moneyHard', 3], ['changeHard', 2], ['ratioHard', 2], ['pcOfHard', 2], ['compare', 1]]];
GAMES.push({id: 'decimals', icon: '💯', age: [9, 13], levels: 10, start: a => 1 + [10, 10.5, 11, 11.5, 12, 12.5, 13].filter(x => a >= x).length, up: true,
  make(l, c) {
    const u = c.t.up, k = weighted(DC[l - 1]), hard = k.endsWith('Hard'), name = k.replace('Hard', '');
    // fraction names: the language's own up to twelfths, then "7 over 20"; in the UK, quarters
    const fname = (n, d, obl) => (d <= 12 && d !== 11 ? ((obl && c.lang.fractionObl) || c.lang.fraction).call(c.lang, n, d) : fill(u.fracOver, {n, d})).replace(/fourth/g, c.lang.region === 'GB' ? 'quarter' : 'fourth');
    const q = decimals[name]({...c, fname}, u, hard);
    // in the UK, "percentage"
    if (c.lang.region === 'GB' && c.lang.voice !== LANGS.hi.voice) q.text = q.text.replace(/What percent\b/, 'What percentage').replace(/By what percent\b/, 'By what percentage').replace(/What is the profit percent\b/, 'What is the percentage profit').replace(/What is the loss percent\b/, 'What is the percentage loss');
    return q;
  }});
}

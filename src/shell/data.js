// Charts and chance, for about 9 to 13: reading bar charts and pie charts, averages (mean, median, mode, range), and probability
// (classes 5 to 8, grades 5 to 8, years 6 to 9). Added to the list in games.js; the words are in lang/en-up.js and lang/hi-up.js (t.up.dt).
{
const {shuffle, pick, fill} = GAME_HELPERS;
const rnd = n => Math.floor(Math.random() * n), between = (lo, hi) => lo + rnd(hi - lo + 1);
const num = n => Number(n.toFixed(2)).toLocaleString(window.NUM_LOCALE || 'en-IN', {maximumFractionDigits: 2});
const tip = s => `<p class="tip">💡 ${s.replace(/ ([+−×÷=]) /g, '\u00a0$1\u00a0')}</p>`;
const weighted = list => { let r = rnd(list.reduce((a, [, w]) => a + w, 0)); for (const [k, w] of list) if ((r -= w) < 0) return k; return list[0][0]; };
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const frac = (a, b) => { const g = gcd(a, b); return b / g === 1 ? String(a / g) : `${a / g}/${b / g}`; }; // in its lowest terms
// three wrong numbers, as many above as below the right one where the list allows
function balanced(right, pool, must) {
  const ws = [...new Set(pool)].filter(v => Number.isInteger(v) && v >= 0 && v !== right && v !== must), lo = ws.filter(v => v < right), hi = ws.filter(v => v > right), m = Number.isInteger(must) && must >= 0 && must !== right ? [must] : [];
  let up = Math.min(3 - m.length, Math.max(0, rnd(4) - (m.length && must > right ? 1 : 0))), down = 3 - m.length - up;
  if (hi.length < up) { down += up - hi.length; up = hi.length; } if (lo.length < down) { up = Math.min(hi.length, up + down - lo.length); down = lo.length; }
  const out = [...m, ...hi.slice(0, up), ...lo.slice(0, down)];
  for (const v of ws) if (out.length < 3 && !out.includes(v)) out.push(v);
  return shuffle([right, ...out]);
}
const four = (right, slips, step = 1, max = Infinity) => { const ok = slips.filter(v => Number.isInteger(v) && v > 0 && v < max && v !== right), keep = rnd(5) < 3, ws = shuffle([...new Set(keep ? ok.slice(1) : ok)]);
  for (let t = 1; t < 12; t++) for (const v of [right + t * step, right - t * step]) if (v > 0 && v < max && !ws.includes(v)) ws.push(v); return balanced(right, ws, keep ? ok[0] : undefined); };
const choices = (right, values, unit = '') => values.map(v => ({html: num(v) + unit, ok: v === right, label: num(v) + unit, cls: 'txt'}));
const strChoices = (right, list) => shuffle([right, ...shuffle([...new Set(list)].filter(x => x !== right)).slice(0, 3)]).map(x => ({html: x, ok: x === right, label: x, cls: 'txt'}));
const listShow = xs => `<div class="eqn">${xs.map(num).join(', ')}</div>`;

/* ---------- drawings ---------- */
const T = (x, y, s, size = 13, anchor = 'middle') => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="#21313a">${s}</text>`;
const svg = (w, h, body) => `<svg class="fig" viewBox="0 0 ${w} ${h}" role="img" aria-hidden="true" font-family="system-ui,sans-serif" font-weight="700">${body}</svg>`;
const FILL = ['#7cc4ff', '#ffb86b', '#9ad77d', '#f3a6c8', '#c7b3ff'];
function barFig(title, names, vals, step) { // a bar chart with a title and a scale: grid lines every step
  const top = Math.ceil(Math.max(...vals) / step) * step, lines = top / step, H = 116, y0 = 150, x0 = 34, bw = 42, gap = (236 - names.length * bw) / names.length;
  let g = ''; for (let v = 0, i = 0; v <= top; v += step, i++) { const y = y0 - v / top * H; g += `<line x1="${x0}" y1="${y}" x2="${x0 + 236}" y2="${y}" stroke="#21313a" stroke-opacity=".18"/>` + (lines > 7 && i % 2 ? '' : T(x0 - 6, y + 5, v, 13, 'end')); }
  const bars = vals.map((v, i) => { const x = x0 + gap / 2 + i * (bw + gap), h = v / top * H; return `<rect x="${x}" y="${y0 - h}" width="${bw}" height="${h}" fill="${FILL[i]}" stroke="#21313a" stroke-width="1.5"/>` + T(x + bw / 2, y0 + 17, names[i], 13); }).join('');
  return svg(280, 172, T(150, 16, title, 14) + g + `<line x1="${x0}" y1="${y0}" x2="${x0 + 236}" y2="${y0}" stroke="#21313a" stroke-width="2"/>` + bars).replace('<svg ', `<svg data-bars="${names.map((n, i) => n + ':' + vals[i]).join(';')}" `);
}
function pieFig(parts, names) { // parts in quarters, eighths or tenths of the whole, each sector named
  const total = parts.reduce((a, b) => a + b, 0), cx = 80, cy = 80, r = 66; let a0 = -90, out = '';
  parts.forEach((p, i) => { const a1 = a0 + p / total * 360, l = a1 - a0 > 180 ? 1 : 0, P = a => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
    const [x0, y0] = P(a0), [x1, y1] = P(a1), m = (a0 + a1) / 2, [tx, ty] = [cx + 40 * Math.cos(m * Math.PI / 180), cy + 40 * Math.sin(m * Math.PI / 180)];
    out += `<path d="M${cx} ${cy} L${x0} ${y0} A${r} ${r} 0 ${l} 1 ${x1} ${y1} Z" fill="${FILL[i]}" stroke="#21313a" stroke-width="1.5"/>`; a0 = a1; });
  for (let k = 0; k < total; k++) { const a = -90 + k * 360 / total; out += `<line x1="${cx}" y1="${cy}" x2="${cx + r * Math.cos(a * Math.PI / 180)}" y2="${cy + r * Math.sin(a * Math.PI / 180)}" stroke="#21313a" stroke-opacity=".25"/>`; } // faint lines at each equal part, so the slices can be counted
  a0 = -90; parts.forEach((p, i) => { const a1 = a0 + p / total * 360, m = (a0 + a1) / 2; const small = p / total <= 1 / 8; out += T(cx + (small ? 47 : 40) * Math.cos(m * Math.PI / 180), cy + (small ? 47 : 40) * Math.sin(m * Math.PI / 180) + 4, names[i], small ? 10 : 13); a0 = a1; }); // a thin slice: smaller, further out
  return svg(160, 160, out).replace('<svg ', `<svg data-parts="${parts.join(',')}" `);
}
const bagFig = cols => svg(250, 12 + Math.ceil(cols.length / 10) * 24, cols.map((c, i) => `<circle cx="${17 + (i % 10) * 24}" cy="${17 + Math.floor(i / 10) * 24}" r="10" fill="${c === 'r' ? '#e8505b' : c === 'b' ? '#3a7be8' : '#f2c230'}" stroke="#21313a" stroke-width="1.2"/>`).join(''));

/* ---------- 1. Bar charts ---------- */
function barQ(c, u, hard) { // what children in a class chose, on one of several topics
  const dt = u.dt, reg = c.lang.region, topic = pick(dt.charts), list = (reg === 'US' && topic.itemsUS) || (reg === 'GB' && topic.itemsGB) || topic.items;
  const names = shuffle(list).slice(0, 4), step = hard ? pick([5, 10]) : pick([1, 2]), vals = names.map(() => step * between(1, 8) + (hard && step === 10 && rnd(2) ? 5 : 0)); // a half step only where it is a whole number
  if (new Set(vals).size < 4) return barQ(c, u, hard);
  const k = rnd(hard ? 4 : 3), [i, j] = shuffle([0, 1, 2, 3]), total = vals.reduce((a, b) => a + b, 0), title = (reg === 'US' && topic.titleUS) || topic.title, show = barFig(title, names, vals, step);
  if (k === 0) { const most = rnd(2), right = names[vals.indexOf(most ? Math.max(...vals) : Math.min(...vals))]; return {text: most ? dt.most : dt.least, show, cols: 2, right: fill(dt.isRight, {x: right}), aid: tip(dt.barTip), choices: strChoices(right, names)}; }
  if (k === 1) { const a = Math.max(vals[i], vals[j]), b = Math.min(vals[i], vals[j]), A = names[vals.indexOf(a)], B = names[vals.indexOf(b)], right = a - b;
    return {text: fill(dt.howMore, {a: A, b: B}), show, cols: 2, right: fill(dt.moreRight, {n: num(right), a: A, b: B}), aid: tip(dt.diffTip), choices: choices(right, four(right, rnd(2) ? [a + b, a, b] : [b, right - step, a + b], step))}; }
  if (k === 2) return {text: fill(dt.howMany, {a: names[i]}), show, cols: 2, right: fill(dt.isRight, {x: num(vals[i])}), aid: tip(dt.readTip), choices: choices(vals[i], four(vals[i], [vals[i] + step, vals[i] - step, vals[i] / step], hard ? 5 : 1))};
  return {text: dt.total, show, cols: 2, right: fill(dt.isRight, {x: num(total)}), aid: tip(dt.totalTip), choices: choices(total, four(total, [total - vals[0], total + step, Math.max(...vals) * 4], step))};
}

/* ---------- 2 and 5. Averages ---------- */
function avgQ(c, u, hard) {
  const dt = u.dt, k = rnd(hard ? 5 : 4), n = hard ? between(5, 7) : between(4, 5);
  if (k === 0) { // the mean: a list whose mean is whole
    for (let t = 0; t < 50; t++) { const xs = Array.from({length: n}, () => between(2, hard ? 40 : 20)), s = xs.reduce((a, b) => a + b, 0); if (s % n) continue; const right = s / n;
      return {text: dt.mean, say: dt.mean + ' ' + xs.join(', '), show: listShow(xs), cols: 2, right: fill(dt.meanRight, {s, n, x: right}), aid: tip(dt.meanTip), choices: choices(right, four(right, [s, s / (n - 1), Math.round(s / (n + 1)), [...xs].sort((a, b) => a - b)[n >> 1]]))}; }
  }
  if (k === 1) { // the median: odd counts, so one middle number; the trap is not putting them in order
    const m = n % 2 ? n : n + 1, xs = Array.from({length: m}, () => between(1, 30)), sorted = [...xs].sort((a, b) => a - b), right = sorted[m >> 1];
    if (xs[m >> 1] === right) return avgQ(c, u, hard);
    return {text: dt.median, say: dt.median + ' ' + xs.join(', '), show: listShow(xs), cols: 2, right: fill(dt.medianRight, {x: right, list: sorted.join(', ')}), aid: tip(dt.medianTip), choices: choices(right, four(right, [xs[m >> 1], sorted[0], sorted[m - 1]]))};
  }
  if (k === 2) { // the mode
    const base = shuffle(Array.from({length: 12}, (_, i) => i + 2)).slice(0, n - 1), mode = base[0], xs = shuffle([...base, mode]), right = mode;
    return {text: dt.mode, say: dt.mode + ' ' + xs.join(', '), show: listShow(xs), cols: 2, right: fill(dt.modeRight, {x: right}), aid: tip(dt.modeTip), choices: choices(right, four(right, [Math.max(...xs), Math.min(...xs), xs.length]))};
  }
  if (k === 3) { // the range
    const xs = Array.from({length: n}, () => between(3, hard ? 60 : 30)), hi = Math.max(...xs), lo = Math.min(...xs), right = hi - lo;
    if (!right) return avgQ(c, u, hard);
    return {text: dt.range, say: dt.range + ' ' + xs.join(', '), show: listShow(xs), cols: 2, right: fill(dt.rangeRight, {x: right, hi, lo}), aid: tip(dt.rangeTip), choices: choices(right, four(right, [hi, hi + lo, xs[xs.length - 1] - xs[0]].map(Math.abs)))};
  }
  // a missing mark from the mean
  const cnt = between(3, 5), mean = between(10, 20), xs = Array.from({length: cnt}, () => between(mean - 6, mean + 6)), last = mean * (cnt + 1) - xs.reduce((a, b) => a + b, 0);
  if (last < 1 || last > 40) return avgQ(c, u, hard);
  return {text: fill(c.lang.region === 'US' ? dt.missingUS : dt.missing, {n: cnt + 1, m: mean, list: xs.join(', ')}), cols: 2, right: fill(dt.missingRight, {x: last, t: mean * (cnt + 1)}), aid: tip(dt.missingTip), choices: choices(last, four(last, [mean, mean * cnt - xs.reduce((a, b) => a + b, 0), Math.round(mean * (cnt + 1) / cnt)]))};
}

/* ---------- 3, 4 and 6. Chance ---------- */
const cnt = (dt, n, col) => `${n} ${dt.cnt[col][n === 1 ? 0 : 1]}`; // 1 blue counter, 2 blue counters
const bag = (r, b, y) => shuffle([...Array(r).fill('r'), ...Array(b).fill('b'), ...Array(y).fill('y')]);
function chanceQ(c, u, hard) {
  const dt = u.dt, us = c.lang.region === 'US', k = hard ? 1 + rnd(3) : rnd(2);
  if (k === 0) { // the words: impossible, unlikely, even chance, likely, certain
    const kind = pick(['impossible', 'unlikely', 'even', 'likely', 'certain']), tot = pick([6, 8, 10, 12]);
    const red = {impossible: 0, unlikely: between(1, tot / 2 - 1), even: tot / 2, likely: between(tot / 2 + 1, tot - 1), certain: tot}[kind];
    const text = fill(!red ? dt.wordQNone : red === tot ? dt.wordQAll : dt.wordQ, {r: cnt(dt, red, 'red'), b: cnt(dt, tot - red, 'blue')});
    return {text, show: bagFig(bag(red, tot - red, 0)), cols: 1, right: dt.wordRights[kind], aid: tip(dt.wordTip), choices: strChoices(dt.words[kind], Object.values(dt.words))};
  }
  if (k === 1) { // a fraction: one colour out of all the counters
    const r = between(1, 7), b = between(1, 8), y = hard ? between(0, 5) : 0, tot = r + b + y, col = pick(['r', 'b']), want = col === 'r' ? r : b;
    const R = frac(want, tot), wrong = [frac(want, tot - want), frac(tot - want, tot), String(want), frac(1, tot)].filter(x => x !== R); // the other colour on the bottom, the other colour on top, the count alone, one out of all
    return {text: fill(y ? dt.fracQ3 : dt.fracQ, {r: cnt(dt, r, 'red'), b: cnt(dt, b, 'blue'), y: cnt(dt, y, 'yellow'), c: col === 'r' ? dt.red : dt.blue}), show: bagFig(bag(r, b, y)), cols: 2, right: R === `${want}/${tot}` ? fill(dt.isRight, {x: R}) : fill(dt.fracRight, {f: R, n: want, t: tot}), aid: tip(us ? dt.fracTipUS : dt.fracTip), choices: strChoices(R, wrong)};
  }
  if (k === 2) { // a die
    const pk = pick(['even', 'over', 'six', 'prime']), over = rnd(3) + 2, n = {even: 3, over: 6 - over, six: 1, prime: 3}[pk], R = frac(n, 6);
    return {text: fill(dt.dice[pk], {k: over}), cols: 2, right: R === `${n}/6` ? fill(dt.isRight, {x: R}) : fill(dt.fracRight, {f: R, n, t: 6}), aid: tip(dt.diceTip), choices: strChoices(R, [frac(n, 6 - n || 1), frac(6 - n, 6), frac(1, 6), frac(n + 1, 6), String(n)].filter(x => x !== R))};
  }
  // two things at once: a coin and a die, or two coins
  const [text, right, wrongs, t, n] = pick([
    [dt.coinDice, '12', ['8', '6', '2', '36'], 12, 12], [dt.headSix, '1/12', ['1/6', '1/2', '1/8', '2/12'], 12, 1], [dt.tailEven, '1/4', ['1/2', '1/3', '3/6', '1/12'], 12, 3],
    [dt.twoHeads, '1/4', ['1/2', '1/3', '2/4'], 4, 1], [dt.oneHead, '3/4', ['1/2', '2/3', '1/4'], 4, 3], [dt.headTail, '1/2', ['1/4', '1/3', '3/4'], 4, 2]]);
  return {text, cols: 2, right: right === '12' ? dt.coinDiceRight : fill(t === 4 ? dt.coinsRight : dt.coinDieRight, {f: right, n, t}), aid: tip(dt.pairTip),
    choices: strChoices(right, wrongs.filter(w => w !== '2/12' && w !== '2/4' && w !== '3/6'))};
}
// a pie chart of a class of a given size
function pieQ(c, u) {
  const dt = u.dt, tot = pick([20, 24, 32, 40, 60, 80, 100]), parts = pick([[2, 1, 1], [4, 2, 1, 1], [2, 1, 1], [3, 1], [5, 3], [1, 1, 2]]), d = parts.reduce((a, b) => a + b, 0);
  if (tot % d) return pieQ(c, u);
  const reg = c.lang.region, names = shuffle((reg === 'US' && dt.sportsUS) || (reg === 'GB' && dt.sportsGB) || dt.sports).slice(0, parts.length), i = rnd(parts.length), right = tot * parts[i] / d;
  return {text: fill(reg === 'US' ? dt.pieQUS : dt.pieQ, {t: tot, s: names[i]}), show: pieFig(parts, names), cols: 2, right: fill(dt.pieRight, {x: right, f: frac(parts[i], d), t: tot, s: names[i]}), aid: tip(reg === 'IN' ? dt.pieTipIN : dt.pieTip), choices: choices(right, four(right, [tot / parts.length, tot - right, right * 2, tot / d, Math.round(tot / 3)].filter(v => v >= tot / d), Number.isInteger(tot / (2 * d)) ? tot / (2 * d) : tot / d, tot) /* never as many as the whole class */)};
}

const KINDS = {bar: barQ, barHard: (c, u) => barQ(c, u, true), avg: avgQ, avgHard: (c, u) => avgQ(c, u, true), chance: chanceQ, chanceHard: (c, u) => chanceQ(c, u, true), pie: pieQ};
const DT = [[['bar', 1]], [['avg', 3], ['bar', 1]], [['chance', 3], ['avg', 1]], [['barHard', 2], ['pie', 2], ['chance', 1]], [['avgHard', 3], ['pie', 1], ['chance', 1]], [['chanceHard', 3], ['avgHard', 1], ['pie', 1], ['barHard', 1]]];
let lastKinds = [];
GAMES.push({id: 'data', icon: '📊', age: [9, 13], levels: 6, start: a => 1 + [10, 10.5, 11.5, 12.5].filter(x => a >= x).length, up: true,
  make(l, c) {
    const mix = DT[l - 1], twice = lastKinds.length === 2 && lastKinds[0] === lastKinds[1] && mix.length > 1 ? lastKinds[0] : null, k = weighted(twice ? mix.filter(([x]) => x !== twice) : mix);
    const q = KINDS[k](c, c.t.up);
    if (q.choices.length !== 4 && q.choices.length !== 5 || new Set(q.choices.map(x => x.label)).size !== q.choices.length) return this.make(l, c);
    lastKinds = [k, ...lastKinds].slice(0, 2);
    const dt = c.t.up.dt, gb = c.lang.region === 'GB', sayF = s => s.replace(/(\d+)\/(\d+)/g, (_, a, b) => (+b <= 12 && +b !== 11 && c.lang.fraction ? c.lang.fraction.call(c.lang, +a, +b) : fill(dt.outOf, {n: a, d: b})).replace(/fourth/g, gb ? 'quarter' : 'fourth')) // 3/8 said as three eighths, 8/15 as 8 out of 15
      .replace(/[×÷+−=]/g, m => ` ${({...c.t.up.sayOps, '=': c.t.up.mx?.equals || '='})[m]} `).replace(/\s+/g, ' ').trim();
    return {...q, say: sayF(q.say || q.text), right: sayF(q.right)};
  }});
}

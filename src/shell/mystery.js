// Mystery numbers, for about 10 to 13: negative numbers, then letters for numbers (classes 6 to 8, grades 6 to 8, years 7 to 9).
// Added to the list in games.js like the other games for older children; the words are in lang/en-up.js and lang/hi-up.js (t.up.mx).
// Questions are made fresh each time and each level is a little harder than the last.
{
const {shuffle, pick, fill} = GAME_HELPERS;
const rnd = n => Math.floor(Math.random() * n), between = (lo, hi) => lo + rnd(hi - lo + 1), nz = (lo, hi) => { let v; do v = between(lo, hi); while (!v); return v; };
const zf = n => (n < 0 ? '−' : '') + Math.abs(n).toLocaleString(window.NUM_LOCALE || 'en-IN'); // −5 with a real minus sign
const par = n => n < 0 ? `(${zf(n)})` : zf(n); // a negative number inside a sum goes in brackets
const eqn = s => `<div class="eqn">${s}</div>`, strip = h => h.replace(/<[^>]+>/g, '');
const tip = s => `<p class="tip">💡 ${s.replace(/ ([+−×÷=]) /g, '\u00a0$1\u00a0').replace(/(\d)([xynpm])\b/g, '$1<i>$2</i>').replace(/\b([xynpm])(?=\b|th\b|वाँ)/g, '<i>$1</i>')}</p>`; // a sum in a tip stays on one line, letters in italics
const it = s => String(s).replace(/\b([a-z])\b/g, '<i>$1</i>').replace(/(\d)([a-z])\b/g, '$1<i>$2</i>'); // letters in italics, as in a textbook
const weighted = list => { let r = rnd(list.reduce((a, [, w]) => a + w, 0)); for (const [k, w] of list) if ((r -= w) < 0) return k; return list[0][0]; };
// three wrong numbers, as many above as below the right one where the list allows, so its place gives nothing away
function balanced(right, pool, must) {
  const ws = [...new Set(pool)].filter(v => Number.isInteger(v) && v !== right && v !== must), lo = ws.filter(v => v < right), hi = ws.filter(v => v > right), m = must !== undefined && must !== right && Number.isInteger(must) ? [must] : [];
  let up = Math.min(3 - m.length, Math.max(0, rnd(4) - (m.length && must > right ? 1 : 0))), down = 3 - m.length - up;
  if (hi.length < up) { down += up - hi.length; up = hi.length; } if (lo.length < down) { up = Math.min(hi.length, up + down - lo.length); down = lo.length; }
  const out = [...m, ...hi.slice(0, up), ...lo.slice(0, down)];
  for (const v of ws) if (out.length < 3 && !out.includes(v)) out.push(v);
  return shuffle([right, ...out]);
}
// the likely mistakes (the first one most of the time), then numbers near the right one on both sides
const four = (right, slips, spread = 1, avoid) => { // avoid: a number never to offer, like the one already on the right of =
  const ok = slips.filter(v => Number.isInteger(v) && v !== right && v !== avoid), keep = rnd(5) < 3, ws = shuffle([...new Set(keep ? ok.slice(1) : ok)]);
  for (let t = 1; t < 12; t++) for (const v of [right + t * spread, right - t * spread]) if (!ws.includes(v) && v !== avoid) ws.push(v);
  return balanced(right, ws, keep ? ok[0] : undefined);
};
const numChoices = (right, values, unit = '') => values.map(v => ({html: zf(v) + unit, ok: v === right, label: zf(v) + unit, cls: 'txt'}));
const exprChoices = (right, wrongs) => shuffle([right, ...shuffle([...new Set(wrongs)].filter(x => x !== right && /[a-z]/.test(x))).slice(0, 3)]).map(x => ({html: `<span class="ex">${it(x)}</span>`, ok: x === right, label: x, cls: 'txt'}));
// said aloud: "−5" as "minus 5" (or "negative 5"), "3x" as "3 x", x² as "x squared", brackets and equals in words
const sayMath = (s, u, us) => { const neg = us ? u.mx.negUS : u.mx.neg;
  return String(s).replace(/\(−(\d+)\)²/g, (_, n) => ` ${fill(u.mx.allSquared, {n: neg + ' ' + n})} `).replace(/\(−(\d+)\)³/g, (_, n) => ` ${fill(u.mx.allCubed, {n: neg + ' ' + n})} `)
  .replace(/\(−(\d+)\)/g, ` ${neg} $1 `)
  // a minus sign straight after a number, a letter standing for a number or a bracket is "take away"; anywhere else it belongs to the number: "minus 5" (or "negative 5")
  .replace(/(\S*)(\s*)−(?=\d|[a-z]\b)/g, (m, p, sp) => /[\d)²³°]$/.test(p) || /^\d*[a-z]$/.test(p) ? m : `${p}${sp} ${neg} `)
  .replace(/([a-z\d])²/g, `$1 ${u.mx.squared}`).replace(/([a-z\d])³/g, `$1 ${u.mx.cubed}`).replace(/(\d)([a-z])/g, '$1 $2').replace(/\(/g, ` ${us ? u.mx.openUS : u.mx.open} `).replace(/\)/g, ` ${us ? u.mx.closeUS : u.mx.close} `)
  .replace(/=/g, ` ${u.mx.equals} `).replace(/[×÷+−]/g, m => ` ${u.sayOps[m]} `).replace(/\s+/g, ' ').trim(); };

/* ---------- 1. Negative numbers: colder and warmer, smallest, a temperature that rises or falls ---------- */
function tempQ(c, u, hard) {
  const us = c.lang.region === 'US', deg = us ? '°F' : '°C', k = rnd(hard ? 5 : 4);
  if (k === 0) { // which is the coldest or warmest: the trap is −2 against −9
    const cold = rnd(2), vs = new Set(); while (vs.size < 4) vs.add(between(-12, 9));
    const list = [...vs], right = cold ? Math.min(...list) : Math.max(...list);
    if (list.filter(v => v < 0).length < 2) return tempQ(c, u, hard);
    return {text: cold ? u.mx.coldest : u.mx.warmest, cols: 2, right: fill(u.mx.tempRight, {t: zf(right) + deg}), say: cold ? u.mx.coldest : u.mx.warmest, aid: tip(u.mx.lineTip), choices: numChoices(right, shuffle(list), deg)};
  }
  if (k === 1) { // the smallest or biggest number
    const small = rnd(2), vs = new Set(); while (vs.size < 4) vs.add(between(hard ? -40 : -15, hard ? 30 : 12));
    const list = [...vs]; if (list.filter(v => v < 0).length < 2) return tempQ(c, u, hard);
    const right = small ? Math.min(...list) : Math.max(...list);
    return {text: small ? u.mx.smallest : c.lang.region === 'GB' ? u.mx.biggestGB : u.mx.biggest, cols: 2, right: fill(u.mx.isRight, {n: zf(right)}), aid: tip(u.mx.numTip), choices: numChoices(right, shuffle(list))};
  }
  if (k === 2 || k === 4) { // falls or rises past zero
    const fall = rnd(2), start = fall ? between(1, hard ? 15 : 8) : between(hard ? -15 : -9, -1), by = between(Math.abs(start) + 1, Math.abs(start) + (hard ? 15 : 8)), right = fall ? start - by : start + by;
    const text = fill(fall ? u.mx.falls : u.mx.rises, {a: zf(start) + deg, b: by});
    return {text, say: sayMath(text, u, us), cols: 2, right: fill(u.mx.tempRight, {t: zf(right) + deg}), aid: tip(u.mx.crossTip),
      choices: numChoices(right, four(right, [-right, fall ? by - start : start - by, fall ? start + by : -(start + by)]), deg)};
  }
  // how many degrees between a cold night and a warm day: the trap is subtracting the sizes
  const lo = between(hard ? -20 : -10, -1), hi = between(1, hard ? 25 : 12), right = hi - lo;
  const text = fill(u.mx.between, {lo: zf(lo) + deg, hi: zf(hi) + deg});
  return {text, say: sayMath(text, u, us), cols: 2, right: fill(u.mx.degRight, {n: right}), aid: tip(u.mx.betweenTip), choices: numChoices(right, four(right, [hi + lo, -right, Math.abs(hi + lo)], 1))};
}

/* ---------- 2 and 3. Adding, subtracting, multiplying and dividing with negative numbers ---------- */
function addQ(c, u, hard) {
  const big = hard ? 30 : 12, a = nz(-big, big), b = nz(-big, big), f = rnd(4), us = c.lang.region === 'US';
  let s, right, slips;
  if (f === 0) { s = `${zf(a)} + ${par(b)}`; right = a + b; slips = [a - b, -(a + b), Math.abs(a) + Math.abs(b)]; }
  else if (f === 1) { s = `${zf(a)} − ${par(b)}`; right = a - b; slips = [a + b, -(a - b), b - a]; }
  else if (f === 2) { const x = -Math.abs(a); s = `${zf(x)} − ${Math.abs(b)}`; right = x - Math.abs(b); slips = [x + Math.abs(b), -right, Math.abs(b) - Math.abs(x)]; }
  else { const x = -Math.abs(a); s = `${zf(x)} + ${Math.abs(b)}`; right = x + Math.abs(b); slips = [x - Math.abs(b), -right, -(Math.abs(x) + Math.abs(b))]; }
  if (b > 0 && f < 2 && (a > 0 || rnd(3))) return addQ(c, u, hard); // always a negative number in it, mostly one to add or take away
  const aid = s.includes('(') ? u.mx.addTip : fill(/ − \d/.test(s) ? u.mx.moveLeft : u.mx.moveRight, {a: zf(-Math.abs(a)), b: Math.abs(b)});
  return {text: u.mx.work, say: u.mx.work + ' ' + sayMath(s, u, us), show: eqn(s + ' = ?'), cols: 2, right: fill(u.mx.isRight, {n: zf(right)}), aid: tip(aid), choices: numChoices(right, four(right, slips))};
}
function mulQ(c, u, hard) {
  const us = c.lang.region === 'US', f = rnd(hard ? 4 : 3), a = nz(-12, 12), b = nz(-12, 12);
  if ((a > 0 && b > 0) || Math.abs(a) === 1 || Math.abs(b) === 1) return mulQ(c, u, hard);
  let s, right, slips;
  if (f === 0) { s = `${zf(a)} × ${par(b)}`; right = a * b; slips = [-right, a + b, -(a + b)]; }
  else if (f === 1) { const p = a * b; s = `${zf(p)} ÷ ${par(b)}`; right = a; slips = [-a, p - b, b]; if (Math.abs(b) === 1) return mulQ(c, u, hard); }
  else if (f === 2) { const e = pick([2, 3]), x = nz(-5, -2); s = `(${zf(x)})${e === 2 ? '²' : '³'}`; right = x ** e; slips = [-right, x * e, -(x * e)]; }
  else { const d = nz(-9, 9), x = a * b; s = `${zf(a)} × ${par(b)} + ${par(d)}`; right = x + d; slips = [-x + d, x - d, a * (b + d)]; }
  return {text: u.mx.work, say: u.mx.work + ' ' + sayMath(s, u, us), show: eqn(s + ' = ?'), cols: 2, right: fill(u.mx.isRight, {n: zf(right)}), aid: tip(f === 2 ? u.mx.powTip : u.mx.mulTip), choices: numChoices(right, four(right, slips, Math.abs(a) > 3 ? 2 : 1))};
}

/* ---------- 4. Letters for numbers: put a number in place of the letter, write an expression ---------- */
const LET = ['x', 'y', 'n', 'p', 'm']; // not a, which a voice reads as the word "a"
function subQ(c, u, hard) {
  const us = c.lang.region === 'US', L = pick(LET), v = hard ? nz(-6, 9) : between(2, 9), k = between(2, 9), d = between(1, 12), f = rnd(hard ? 5 : 3);
  let ex, right, slips;
  if (f === 0) { ex = `${k}${L} + ${d}`; right = k * v + d; slips = [Number(`${k}${Math.abs(v)}`) + d, k + v + d, k * (v + d)]; }
  else if (f === 1) { ex = `${k}${L} − ${d}`; right = k * v - d; slips = [Number(`${k}${Math.abs(v)}`) - d, k * (v - d), k + v - d]; }
  else if (f === 2) { ex = `${d} + ${L} × ${k}`; right = d + v * k; slips = [(d + v) * k, d + v + k, Number(`${d}${v}`)]; }
  else if (f === 3) { ex = `${L}² + ${d}`; right = v * v + d; slips = [2 * v + d, -(v * v) + d, v + d]; }
  else { const w = nz(-5, 5), M = pick(LET.filter(x => x !== L)); ex = `${k}${L} − ${M}`; right = k * v - w; slips = [k * v + w, k * (v - w), k + v - w];
    const text = fill(u.mx.sub2, {a: L, x: zf(v), b: M, y: zf(w)});
    return {text, say: sayMath(text, u, us) + ' ' + sayMath(ex, u, us), show: eqn(`<span class="ex">${it(ex)}</span>`), cols: 2, right: fill(u.mx.isRight, {n: zf(right)}), aid: tip(u.mx.subTip), choices: numChoices(right, four(right, slips, 2))}; }
  const text = fill(u.mx.sub, {a: L, x: zf(v)});
  return {text, say: sayMath(text, u, us) + ' ' + sayMath(ex, u, us), show: eqn(`<span class="ex">${it(ex)}</span>`), cols: 2, right: fill(u.mx.isRight, {n: zf(right)}), aid: tip(u.mx.subTip), choices: numChoices(right, four(right, slips, 2))};
}
// words to an expression: the right one and the likely mix-ups (more than and less than, a times and a plus)
function writeQ(c, u, hard) {
  const L = pick(LET), k = between(2, 12), j = between(2, 9), f = rnd(hard ? 8 : 5);
  const P = u.mx.phrases, [phrase, right, wrongs] = [
    [P.more, `${L} + ${k}`, [`${k}${L}`, `${L} − ${k}`, `${k} − ${L}`]],
    [P.less, `${L} − ${k}`, [`${k} − ${L}`, `${L} + ${k}`, `${k}${L}`]],
    [c.lang.region === 'GB' ? P.fromGB : P.from, `${k} − ${L}`, [`${L} − ${k}`, `${L} + ${k}`, `${k}${L}`]],
    [P.times, `${k}${L}`, [`${L} + ${k}`, `${L} ÷ ${k}`, `${k} − ${L}`]],
    [P.shared, `${L} ÷ ${k}`, [`${k} ÷ ${L}`, `${k}${L}`, `${L} − ${k}`]],
    [P.twiceMore, `${j}${L} + ${k}`, [`${j}(${L} + ${k})`, `${L} + ${j} + ${k}`, `${k}${L} + ${j}`]],
    [P.moreThenTimes, `${j}(${L} + ${k})`, [`${j}${L} + ${k}`, `${L} + ${j}${k}`, `${L} + ${k} + ${j}`]],
    [P.lessThanTimes, `${j}${L} − ${k}`, [`${k} − ${j}${L}`, `${j}(${L} − ${k})`, `${j} − ${k}${L}`]]][f];
  const text = fill(u.mx.write, {p: fill(phrase, {k, j, L})});
  return {text, cols: 2, right: fill(u.mx.exprRight, {e: right}), say: text, aid: tip(c.lang.region === 'GB' ? u.mx.writeTipGB : u.mx.writeTip), choices: exprChoices(right, wrongs)};
}

/* ---------- 5. Simplifying: like terms, then brackets ---------- */
const term = (k, L) => k === 1 ? L : k === -1 ? `−${L}` : `${zf(k)}${L}`;
const join = parts => parts.map((p, i) => i === 0 ? p : p.startsWith('−') ? `− ${p.slice(1)}` : `+ ${p}`).join(' ');
const linear = (k, d, L) => join([k ? term(k, L) : '', d ? zf(d) : ''].filter(Boolean)) || '0'; // kx + d written neatly
function likeQ(c, u, hard) {
  const L = pick(LET), a = between(2, 9), b = hard ? nz(-8, 8) : between(1, 8), d = between(1, 9), e = hard ? nz(-9, 9) : between(1, 9), f = rnd(hard ? 3 : 2);
  let ex, right, wrongs;
  if (f === 0) { ex = join([term(a, L), term(b, L)]); right = linear(a + b, 0, L); wrongs = [`${term(a + b, L)}²`, zf(a + b), linear(a - b, 0, L), linear(a * b, 0, L)]; }
  else if (f === 1) { ex = join([term(a, L), zf(d), term(b, L)]); right = linear(a + b, d, L); wrongs = [linear(a + b + d, 0, L), linear(a + b, -d, L), `${term(a + b, L)}² + ${d}`, linear(a + d, b, L)]; }
  else { ex = join([term(a, L), zf(d), term(b, L), zf(e)]); right = linear(a + b, d + e, L); wrongs = [linear(a - b, d + e, L), linear(a + b, d - e, L), linear(a + b + d + e, 0, L), linear(a + b, -(d + e), L)]; }
  if (wrongs.includes(right) || a + b === 0) return likeQ(c, u, hard);
  return {text: u.mx.simplify, say: u.mx.simplify + ' ' + sayMath(ex, u, c.lang.region === 'US'), show: eqn(`<span class="ex">${it(ex)}</span>`), cols: 2, right: fill(u.mx.exprRight, {e: right}), aid: tip(u.mx.likeTip), choices: exprChoices(right, wrongs)};
}
function expandQ(c, u, hard) {
  const L = pick(LET), k = hard ? nz(-6, 6) : between(2, 7), a = hard ? between(1, 4) : 1, d = nz(-9, 9);
  if (Math.abs(k) === 1) return expandQ(c, u, hard);
  const inside = linear(a, d, L), ex = `${k < 0 ? zf(k) : k}(${inside})`, right = linear(k * a, k * d, L);
  const wrongs = [linear(k * a, d, L), linear(a, k * d, L), linear(k * a, -k * d, L), linear(k + a, k + d, L)];
  if (wrongs.includes(right)) return expandQ(c, u, hard);
  const us = c.lang.region === 'US', text = us ? u.mx.expandUS : u.mx.expand;
  return {text, say: text + ' ' + sayMath(ex, u, us), show: eqn(`<span class="ex">${it(ex)}</span>`), cols: 2, right: fill(u.mx.exprRight, {e: right}), aid: tip(us ? u.mx.expandTipUS : u.mx.expandTip), choices: exprChoices(right, wrongs)};
}

/* ---------- 6 to 8. Equations: one step, two steps, think of a number, letters on both sides ---------- */
const solved = (u, L, v, ex) => fill(u.mx.solvedRight, {L, v: zf(v), check: ex});
// the line said after a right answer has no symbols in it
const sayRight = (q, u, us) => ({...q, right: sayMath(q.right, u, us)});
const sign = n => n < 0 ? `− ${Math.abs(n)}` : `+ ${n}`;
function eqQ(c, u, kind, hard) {
  const us = c.lang.region === 'US', L = pick(LET), x = hard ? nz(-9, 12) : between(2, 12), a = between(2, 9), text = fill(u.mx.find, {L});
  const out = (s, right, slips, check, aid, spread = 1) => ({text, say: text + ' ' + sayMath(s, u, us), show: eqn(`<span class="ex">${it(s)}</span>`), cols: 2, right: check, aid: tip(aid),
    choices: numChoices(right, four(right, slips, spread, Number(strip(s).split(' = ')[1].replace('−', '-'))))});
  if (kind === 1) { const f = rnd(4), b = between(1, 15);
    if (f === 0) return out(`${L} + ${b} = ${zf(x + b)}`, x, [x + 2 * b, b - x, -x], solved(u, L, x, `${zf(x)} + ${b} = ${zf(x + b)}`), fill(u.mx.tipAdd, {L, b}));
    if (f === 1) return out(`${L} − ${b} = ${zf(x - b)}`, x, [x - 2 * b, -x, b - x], solved(u, L, x, `${zf(x)} − ${b} = ${zf(x - b)}`), fill(u.mx.tipTake, {L, b}));
    if (f === 2) return out(`${a}${L} = ${zf(a * x)}`, x, [a * x - a, a * x * a, -x], solved(u, L, x, `${a} × ${par(x)} = ${zf(a * x)}`), fill(u.mx.tipTimes, {L, a}));
    const y = rnd(3) ? between(2, 12) : a * between(1, 3), r = a * y; // the likely slip: dividing instead of multiplying
    return out(`${L} ÷ ${a} = ${y}`, r, [y % a ? r + a : y / a, y + a, r - a, y], solved(u, L, r, `${r} ÷ ${a} = ${y}`), fill(u.mx.tipDiv, {L, a}), a);
  }
  if (kind === 2) { const f = rnd(4), b = a * between(1, 3) + (rnd(3) ? 0 : between(1, a - 1)); // mostly a multiple of a, so the wrong-way slip is a whole number
    if (f === 0) { const r = a * x + b; return out(`${a}${L} + ${b} = ${zf(r)}`, x, [(r + b) / a, r - b, r / a - b], solved(u, L, x, `${a} × ${par(x)} + ${b} = ${zf(r)}`), fill(u.mx.tip2Add, {b, a})); }
    if (f === 1) { const r = a * x - b; return out(`${a}${L} − ${b} = ${zf(r)}`, x, [(r - b) / a, r + b, r / a + b], solved(u, L, x, `${a} × ${par(x)} − ${b} = ${zf(r)}`), fill(u.mx.tip2Take, {b, a})); }
    if (f === 2) { const r = b + a * x; return out(`${b} + ${a}${L} = ${zf(r)}`, x, [(r + b) / a, r - b, r / a - b], solved(u, L, x, `${b} + ${a} × ${par(x)} = ${zf(r)}`), fill(u.mx.tip2Add, {b, a})); }
    const y = between(2, 9), t = between(1, 9), r = a * y;
    return out(`${L} ÷ ${a} + ${t} = ${y + t}`, r, [a * (y + t), y, r + t], solved(u, L, r, `${r} ÷ ${a} + ${t} = ${y + t}`), fill(u.mx.tip2Div, {b: t, a}), a);
  }
  if (rnd(3)) { const p = between(a + 1, a + 6), q = nz(-12, 12), r = (p - a) * x + q, n = p * x + q; // pL + q = aL + r: letters on both sides
    return out(`${p}${L} ${sign(q)} = ${linear(a, r, L)}`, x, [(r + q) / (p - a), (r - q) / (p + a), (r - q) / p], fill(u.mx.solvedBoth, {L, v: zf(x), n: zf(n)}), fill(u.mx.bothTip, {t: `${a}${L}`, L}));
  }
  const d = nz(-6, 6), k = between(2, 6), r = k * (x + d);
  return out(`${k}(${linear(1, d, L)}) = ${zf(r)}`, x, [r - d, r / k, x + d, k * x + d].map(v => v === x + d ? x + 2 * d : v), solved(u, L, x, `${k} × (${zf(x)} ${sign(d)}) = ${k} × ${par(x + d)} = ${zf(r)}`), fill(us ? u.mx.bracketTipUS : u.mx.bracketTip, {k}));
}
// I think of a number: the likely mistake is undoing the steps in the wrong order
function thinkQ(c, u, hard) {
  const x = between(2, hard ? 20 : 12), a = between(2, 6), b = between(1, hard ? 20 : 12), add = rnd(2) || x * a <= b, ans = add ? x * a + b : x * a - b;
  const text = fill(add ? u.mx.thinkAdd : u.mx.thinkTake, {a, b, n: ans});
  return {text, cols: 2, right: fill(u.mx.thinkRight, {x, a, b, n: ans, op: add ? '+' : '−'}), aid: tip(u.mx.thinkTip), choices: numChoices(x, four(x, [add ? ans / a - b : ans / a + b, add ? (ans + b) / a : (ans - b) / a, ans - b, ans + b].map(Math.round)))};
}
// the rule of a sequence: the step goes in front of n, then check the first term
function seqQ(c, u, hard) {
  const step = hard ? nz(-6, 9) : between(2, 9), first = between(-5, 15), rest = first - step, list = [0, 1, 2, 3].map(i => first + i * step);
  if (step === 1 || step === -1 || !rest) return seqQ(c, u, hard);
  const right = linear(step, rest, 'n'), wrongs = [linear(step, first, 'n'), linear(first, step, 'n'), linear(1, step, 'n'), linear(step, -rest, 'n')].filter(w => w !== right);
  return {text: u.mx.nth, say: u.mx.nth + ' ' + list.map(zf).join(', '), show: eqn(list.map(zf).join(', ') + ', …'), cols: 2, right: fill(u.mx.exprRight, {e: right}), aid: tip(u.mx.nthTip), choices: exprChoices(right, wrongs)};
}

const KINDS = {temp: tempQ, tempHard: (c, u) => tempQ(c, u, true), add: addQ, addHard: (c, u) => addQ(c, u, true), mul: mulQ, mulHard: (c, u) => mulQ(c, u, true),
  sub: subQ, subHard: (c, u) => subQ(c, u, true), write: writeQ, writeHard: (c, u) => writeQ(c, u, true), like: likeQ, likeHard: (c, u) => likeQ(c, u, true),
  expand: expandQ, expandHard: (c, u) => expandQ(c, u, true), eq1: (c, u) => eqQ(c, u, 1), eq1Hard: (c, u) => eqQ(c, u, 1, true), eq2: (c, u) => eqQ(c, u, 2), eq2Hard: (c, u) => eqQ(c, u, 2, true),
  both: (c, u) => eqQ(c, u, 3), bothHard: (c, u) => eqQ(c, u, 3, true), think: thinkQ, thinkHard: (c, u) => thinkQ(c, u, true), seq: seqQ, seqHard: (c, u) => seqQ(c, u, true)};
const MX = [[['temp', 1]], [['add', 3], ['temp', 1]], [['mul', 3], ['addHard', 1], ['tempHard', 1]], [['sub', 2], ['write', 2], ['mul', 1]], [['like', 2], ['expand', 2], ['subHard', 1], ['writeHard', 1]],
  [['eq1', 3], ['eq1Hard', 1], ['likeHard', 1], ['think', 1]], [['eq2', 3], ['think', 2], ['eq2Hard', 1], ['expandHard', 1]], [['both', 2], ['bothHard', 1], ['seq', 2], ['seqHard', 1], ['thinkHard', 1], ['tempHard', 1], ['mulHard', 1]]];
let lastText = '', lastKinds = [];
// the letters in the question bubble in italics too (only the letters that stand for numbers)
const itText = t => t.replace(/[&<>]/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;'})[ch]).replace(/\b([xynpm])(?=\b|th\b|वाँ)/g, '<i>$1</i>');
GAMES.push({id: 'mystery', icon: '🔎', age: [10, 13], levels: 8, start: a => 1 + [10.5, 11, 11.5, 12, 13].filter(x => a >= x).length, up: true,
  make(l, c, tries = 0) { const mix = MX[l - 1], twice = lastKinds.length === 2 && lastKinds[0] === lastKinds[1] && mix.length > 1 ? lastKinds[0] : null, k = weighted(twice ? mix.filter(([x]) => x !== twice) : mix); // not the same kind three times running
    const q = sayRight(KINDS[k](c, c.t.up), c.t.up, c.lang.region === 'US');
    if (q.choices.length !== 4 || new Set(q.choices.map(x => x.label)).size !== 4 || (tries < 4 && !q.show && q.text === lastText)) return this.make(l, c, tries + 1); // not the same question twice in a row
    lastText = q.text; lastKinds = [k, ...lastKinds].slice(0, 2); q.html = itText(q.text); return q; }});
}

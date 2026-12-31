// Shapes and sizes, for about 9 to 13: angles, perimeter and area, units, circles and volume, polygons and Pythagoras
// (classes 5 to 8, grades 5 to 8, years 6 to 9). Added to the list in games.js; the words are in lang/en-up.js and lang/hi-up.js (t.up.sh).
// Each question says its numbers in words too, and a drawing shows them; questions are made fresh each time.
{
const {shuffle, pick, fill} = GAME_HELPERS;
const rnd = n => Math.floor(Math.random() * n), between = (lo, hi) => lo + rnd(hi - lo + 1);
const num = n => Number(n.toFixed(2)).toLocaleString(window.NUM_LOCALE || 'en-IN', {maximumFractionDigits: 2});
const tip = s => `<p class="tip">💡 ${s.replace(/ ([+−×÷=]) /g, '\u00a0$1\u00a0')}</p>`;
const weighted = list => { let r = rnd(list.reduce((a, [, w]) => a + w, 0)); for (const [k, w] of list) if ((r -= w) < 0) return k; return list[0][0]; };
const round2 = v => Math.round(v * 100) / 100;
// three wrong numbers, as many above as below the right one where the list allows
function balanced(right, pool, must) {
  const ws = [...new Set(pool.map(round2))].filter(v => v > 0 && v !== right && v !== must), lo = ws.filter(v => v < right), hi = ws.filter(v => v > right), m = must !== undefined && must !== right && must > 0 ? [must] : [];
  let up = Math.min(3 - m.length, Math.max(0, rnd(4) - (m.length && must > right ? 1 : 0))), down = 3 - m.length - up;
  if (hi.length < up) { down += up - hi.length; up = hi.length; } if (lo.length < down) { up = Math.min(hi.length, up + down - lo.length); down = lo.length; }
  const out = [...m, ...hi.slice(0, up), ...lo.slice(0, down)];
  for (const v of ws) if (out.length < 3 && !out.includes(v)) out.push(v);
  return shuffle([right, ...out]);
}
// neighbours step by a tidy amount for this answer: 1, 2, 5, 10, 20, 25, 50 … for whole numbers, never finer than the answer's own
// last place (80 → 70, 90; 1,000 → 750, 1,250); 0.5, 0.25 or 0.1 steps for decimals. Slips that would need rounding, or are far off, are dropped.
const NICE = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000];
const places = v => { for (let d = 0; d < 3; d++) if (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-9) return d; return 3; };
const four = (right, slips, spread, exact) => { // exact: step by spread itself (180° for polygon sums)
  right = round2(right); const d = places(right);
  let step;
  if (exact) step = spread;
  else if (!d) { let tz = 1; while (right % (tz * 10) === 0 && tz < 1000) tz *= 10; const want = Math.max(spread, tz >= 100 ? tz / 4 : tz); step = NICE.find(x => x >= want) || 5000; }
  else { const unit = Number.isInteger(right * 4) ? (Number.isInteger(right * 2) ? 0.5 : 0.25) : d === 1 ? 0.1 : 0.01, want = Math.min(spread, right / 3); step = unit * ([1, 2, 5, 10, 20, 50, 100].find(k => unit * k >= want) || 100); }
  const ok = slips.filter(v => v > 0 && Math.abs(v - round2(v)) < 1e-9 && places(v) <= Math.max(d, 2) && (d || Number.isInteger(v)) && v !== right && v <= right * 12 && v >= right / 12), keep = rnd(5) < 3, ws = shuffle([...new Set(keep ? ok.slice(1) : ok)]);
  for (let t = 1; t < 12; t++) for (const v of [round2(right + t * step), round2(right - t * step)]) if (v > 0 && !ws.includes(v)) ws.push(v);
  return balanced(right, ws, keep ? ok[0] : undefined);
};
const choices = (right, values, unit) => values.map(v => ({html: num(v) + unit.replace(' ', '\u00a0'), ok: v === round2(right), label: num(v) + unit, cls: 'txt'})); // the unit stays with its number
const words = (right, list) => shuffle(list).map(x => ({html: x, ok: x === right, label: x, cls: 'txt'}));

/* ---------- drawings: thin lines, labels in the drawing, no colour needed to read them ---------- */
const svg = (w, h, body) => `<svg class="fig" viewBox="0 0 ${w} ${h}" role="img" aria-hidden="true" font-family="system-ui,sans-serif" font-weight="700">${body}</svg>`;
const T = (x, y, s, size = 15, anchor = 'middle') => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="#21313a">${s}</text>`;
const L = (x1, y1, x2, y2, w = 2.5) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#21313a" stroke-width="${w}" stroke-linecap="round"/>`;
const rad = d => d * Math.PI / 180;
function lineFig(a, label) { // a straight line, a ray from its middle at angle a (from the right), labels on each side
  const cx = 130, cy = 110, r = 90, x = cx + r * Math.cos(rad(a)), y = cy - r * Math.sin(rad(a)), m1 = rad(a / 2), m2 = rad((180 + a) / 2);
  return svg(260, 130, L(20, cy, 240, cy) + L(cx, cy, x, y) + T(cx + 46 * Math.cos(m1), cy - 46 * Math.sin(m1) + 5, label[0]) + T(cx + 46 * Math.cos(m2), cy - 46 * Math.sin(m2) + 5, label[1]));
}
function pointFig(angles, labels) { // rays from a point, the angles between them labelled
  const cx = 110, cy = 80; let s = 0, out = '';
  angles.forEach((a, i) => { const x = cx + 70 * Math.cos(rad(s)), y = cy - 70 * Math.sin(rad(s)); out += L(cx, cy, x, y); const m = rad(s + a / 2); out += T(cx + 40 * Math.cos(m), cy - 40 * Math.sin(m) + 5, labels[i], 14); s += a; });
  return svg(220, 160, out);
}
function triFig(A, B, labels) { // a triangle with base angles A and B, drawn to scale
  const ta = Math.tan(rad(A)), tb = Math.tan(rad(B)), k = Math.min(1, 120 / (200 * ta * tb / (ta + tb))), w = 200 * k, px = w * tb / (ta + tb), py = px * ta; // the same scale across and up, so the angles look right
  const ax = 20 + (200 - w) / 2, ay = 140, bx = ax + w, cx = ax + px, cy = 140 - py;
  const at = (x, y, ang, half) => { const d = Math.min(70, 16 / Math.sin(rad(half)) + 10); return [x + d * Math.cos(rad(ang)), y - d * Math.sin(rad(ang)) + 5]; }; // a label inside its corner, further in when the corner is narrow
  const [l1x, l1y] = at(ax, ay, A / 2, A / 2), [l2x, l2y] = at(bx, ay, 180 - B / 2, B / 2), C = 180 - A - B, dn = 270 + (A - B) / 2, [l3x, l3y] = at(cx, cy, dn, C / 2);
  return svg(240, 160, `<polygon points="${ax},${ay} ${bx},${ay} ${cx},${cy}" fill="none" stroke="#21313a" stroke-width="2.5" stroke-linejoin="round"/>` + T(l1x, l1y, labels[0], 14) + T(l2x, l2y, labels[1], 14) + T(l3x, l3y, labels[2], 14));
}
function rectFig(l, w, unit, wLabel) { const k = Math.min(170 / l, 110 / w), W = Math.max(40, l * k), H = Math.max(30, w * k); // drawn to scale, so a square looks square
  return svg(260, H + 50, `<rect x="20" y="15" width="${W}" height="${H}" fill="none" stroke="#21313a" stroke-width="2.5"/>` + T(20 + W / 2, H + 40, `${num(l)} ${unit}`) + T(28 + W, 20 + H / 2, wLabel || `${num(w)} ${unit}`, 15, 'start'));
}
function triAreaFig(b, h, unit) { // a triangle with its base and its height (dashed), to scale
  const k = Math.min(190 / b, 115 / h), B = b * k, H = Math.max(24, h * k), x0 = 20, y0 = 140, px = x0 + B * 0.65;
  return svg(240, 170, `<polygon points="${x0},${y0} ${x0 + B},${y0} ${px},${y0 - H}" fill="none" stroke="#21313a" stroke-width="2.5" stroke-linejoin="round"/><line x1="${px}" y1="${y0 - H}" x2="${px}" y2="${y0}" stroke="#21313a" stroke-width="1.5" stroke-dasharray="5 4"/><path d="M${px} ${y0 - 12} h12 v12" fill="none" stroke="#21313a" stroke-width="1.5"/>` + T(x0 + B / 2, 162, `${b} ${unit}`, 14) + T(px + 8, y0 - H / 2 + 5, `${h} ${unit}`, 14, 'start'));
}
function lFig(a, b, c, d, unit) { // an L: a wide, b tall, with a c by d piece cut from the top right corner
  const s = 170 / a, W = a * s, H = Math.min(130, b * s), cw = c * s, ch = d * (H / b), x0 = 25, y0 = 12;
  return svg(240, H + 46, `<polygon points="${x0},${y0} ${x0 + W - cw},${y0} ${x0 + W - cw},${y0 + ch} ${x0 + W},${y0 + ch} ${x0 + W},${y0 + H} ${x0},${y0 + H}" fill="none" stroke="#21313a" stroke-width="2.5" stroke-linejoin="round"/>`
    + T(x0 + W / 2, y0 + H + 22, `${a} ${unit}`, 14) + T(x0 - 4, y0 + H / 2, `${b}`, 14, 'end') + T(x0 + W - cw / 2, y0 + ch - 6 > 20 ? y0 + ch - 6 : y0 + ch + 16, `${c}`, 13) + T(x0 + W + 4, y0 + ch + (H - ch) / 2, `${b - d}`, 14, 'start'));
}
const circleFig = (r, unit, d) => svg(200, 150, `<circle cx="100" cy="75" r="62" fill="none" stroke="#21313a" stroke-width="2.5"/>` + (d ? L(38, 75, 162, 75) + T(100, 68, `${num(2 * r)} ${unit}`) : L(100, 75, 162, 75) + `<circle cx="100" cy="75" r="3" fill="#21313a"/>` + T(131, 68, `${num(r)} ${unit}`)));
function boxFig(l, w, h, unit) { // a box drawn to scale, the depth slanted back
  const k = Math.min(130 / l, 90 / h, 110 / w), L0 = l * k, H0 = h * k, D = w * k * 0.5, x0 = 40, y0 = 150;
  return svg(240, 166, `<path d="M${x0} ${y0} h${L0} v${-H0} h${-L0} z M${x0} ${y0 - H0} l${D} ${-D} h${L0} l${-D} ${D} M${x0 + L0} ${y0} l${D} ${-D} v${-H0}" fill="none" stroke="#21313a" stroke-width="2.5" stroke-linejoin="round"/>`
    + T(x0 + L0 / 2, y0 + 15, `${l} ${unit}`, 14) + T(x0 + L0 + D / 2 + 6, y0 - D / 2 + 4, `${w}`, 14, 'start') + T(x0 - 6, y0 - H0 / 2 + 5, `${h}`, 14, 'end'));
}
function rightFig(a, b, labels) { // a is the base, b the upright side, drawn to scale
  const k = Math.min(150 / a, 105 / b), A = a * k, B = b * k, x0 = 64, y0 = 130;
  return svg(240, 152, `<polygon points="${x0},${y0} ${x0 + A},${y0} ${x0},${y0 - B}" fill="none" stroke="#21313a" stroke-width="2.5" stroke-linejoin="round"/><path d="M${x0} ${y0 - 12} h12 v12" fill="none" stroke="#21313a" stroke-width="1.5"/>`
    + T(x0 + A / 2, y0 + 18, labels[0], 14) + T(x0 - 6, y0 - B / 2 + 5, labels[1], 14, 'end') + T(x0 + A / 2 + 8, y0 - B / 2 - 2, labels[2], 15, 'start'));
}

/* ---------- 1 and 2. Angles ---------- */
function angleQ(c, u, hard) {
  const k = hard ? 1 + rnd(4) : rnd(2), sh = u.sh;
  if (k === 0) { // the kind of angle
    const kind = pick(['acute', 'right', 'obtuse', 'reflex', 'acute', 'obtuse', 'reflex']), a = {acute: between(10, 85), right: 90, obtuse: between(95, 175), reflex: between(185, 350)}[kind];
    return {text: fill(sh.kindQ, {a}), cols: 2, right: fill(sh.kindRight, {a, k: sh.kinds[kind]}), aid: tip(sh.kindTip), choices: words(sh.kinds[kind], Object.values(sh.kinds))};
  }
  if (k === 1) { // a straight line
    const a = between(25, 155), x = 180 - a;
    return {text: fill(sh.lineQ, {a}), show: lineFig(x, ['x', `${a}°`]), cols: 2, right: fill(sh.angleRight, {x, why: fill(sh.lineWhy, {a, x})}), aid: tip(sh.lineTip), choices: choices(x, four(x, [360 - a, 90 - a, a], 5), '°')};
  }
  if (k === 2) { // a triangle
    const A = between(30, 80), B = between(30, Math.min(80, 150 - A)), x = 180 - A - B;
    return {text: fill(sh.triQ, {a: A, b: B}), show: triFig(A, B, [`${A}°`, `${B}°`, 'x']), cols: 2, right: fill(sh.angleRight, {x, why: fill(sh.triWhy, {a: A, b: B, x})}), aid: tip(sh.triTip), choices: choices(x, four(x, [360 - A - B, A + B, 180 - A], 5), '°')};
  }
  if (k === 3) { // round a point
    const a = between(60, 140), b = between(60, 140), x = 360 - a - b;
    return {text: fill(c.lang.region === 'US' ? sh.pointQUS : sh.pointQ, {a, b}), show: pointFig([a, b, x], [`${a}°`, `${b}°`, 'x']), cols: 2, right: fill(sh.angleRight, {x, why: fill(sh.pointWhy, {a, b, x})}), aid: tip(c.lang.region === 'US' ? sh.pointTipUS : sh.pointTip), choices: choices(x, four(x, [180 - a - b, a + b, 360 - a], 5), '°')};
  }
  // an isosceles triangle: the two base angles are equal
  const top = between(20, 140) & ~1, x = (180 - top) / 2; // even, so each base angle is whole
  return {text: fill(sh.isoQ, {a: top}), show: triFig(x, x, ['x', 'x', `${top}°`]), cols: 2, right: fill(sh.angleRight, {x, why: fill(sh.isoWhy, {a: top, x})}), aid: tip(sh.isoTip), choices: choices(x, four(x, [180 - top, top, 90 - top / 2 + 10], 5), '°')};
}

/* ---------- 3 to 5. Perimeter and area ---------- */
const UNITS = ['cm', 'm'];
function perimQ(c, u, hard) {
  const sh = u.sh, unit = pick(UNITS), l = between(4, hard ? 30 : 15), w = between(2, l - 1), k = rnd(hard ? 3 : 2);
  if (k === 0) { const p = 2 * (l + w); return {text: fill(sh.perimQ, {l, w, u: unit}), show: rectFig(l, w, unit), cols: 2, right: fill(sh.perimRight, {p, u: unit, l, w}), aid: tip(c.lang.region === 'US' ? sh.perimTipUS : sh.perimTip), choices: choices(p, four(p, [l + w, l * w, 2 * l + w], 2), ' ' + unit)}; }
  if (k === 1) { const s = between(3, 25), p = 4 * s; return {text: fill(sh.squareQ, {s, u: unit}), show: rectFig(s, s, unit), cols: 2, right: fill(sh.sqRight, {p, s, u: unit}), aid: tip(c.lang.region === 'US' ? sh.perimTipUS : sh.perimTip), choices: choices(p, four(p, [s * s, 2 * s, 3 * s], 4), ' ' + unit)}; }
  const p = 2 * (l + w); // the missing side from the perimeter
  return {text: fill(sh.sideQ, {p, l, u: unit}), show: rectFig(l, w, unit, '?'), cols: 2, right: fill(sh.sideRight, {w, u: unit, p, l}), aid: tip(sh.sideTip), choices: choices(w, four(w, [p - l, p / 2, p - 2 * l], 1), ' ' + unit)};
}
function areaQ(c, u, hard) {
  const sh = u.sh, unit = pick(UNITS), k = rnd(hard ? 4 : 2);
  if (k === 0) { const l = between(4, 20), w = between(2, Math.min(15, l - 1)), a = l * w; return {text: fill(sh.areaQ, {l, w, u: unit}), show: rectFig(l, w, unit), cols: 2, right: fill(sh.areaRight, {a, u: unit, l, w}), aid: tip(c.lang.region === 'US' ? sh.areaTipUS : sh.areaTip), choices: choices(a, four(a, [2 * (l + w), l + w, l * (w + 1)], Math.max(2, Math.round(a / 15))), ` ${unit}²`)}; }
  if (k === 1) { const s = between(3, 15), a = s * s; return {text: fill(sh.sqAreaQ, {s, u: unit}), show: rectFig(s, s, unit), cols: 2, right: fill(sh.sqAreaRight, {a, s, u: unit}), aid: tip(c.lang.region === 'US' ? sh.areaTipUS : sh.areaTip), choices: choices(a, four(a, [4 * s, 2 * s, s * (s + 1)], Math.max(2, Math.round(a / 15))), ` ${unit}²`)}; }
  if (k === 2) { const b = 2 * between(2, 12), h = between(3, 15), a = b * h / 2; return {text: fill(sh.triAreaQ, {b, h, u: unit}), show: triAreaFig(b, h, unit),
    cols: 2, right: fill(sh.triAreaRight, {a: num(a), u: unit, b, h}), aid: tip(sh.triAreaTip), choices: choices(a, four(a, [b * h, b + h, (b + h) * 2], Math.max(1, Math.round(a / 12))), ` ${unit}²`)}; }
  // an L shape: two rectangles
  const a = between(8, 16), b = between(6, 12), cc = between(2, a - 3), d = between(2, b - 2), area = a * b - cc * d;
  return {text: fill(sh.lQ, {u: unit}), show: lFig(a, b, cc, d, unit), cols: 2, right: fill(sh.lRight, {x: area, u: unit, big: a * b, cut: cc * d}), aid: tip(sh.lTip), choices: choices(area, four(area, [a * b, 2 * (a + b), a * b + cc * d], 3), ` ${unit}²`)};
}

/* ---------- 6. Units ---------- */
const CONV = [['m', 'cm', 100], ['cm', 'mm', 10], ['km', 'm', 1000], ['kg', 'g', 1000], ['L', 'mL', 1000], ['m', 'mm', 1000]];
function unitQ(c, u, hard) {
  const sh = u.sh, [big, small, f] = pick(CONV), down = rnd(2), k = hard && rnd(2);
  if (k) { // add two amounts in different units
    const x = between(1, 9) + (f === 10 ? pick([0, 0.5, 0.2]) : pick([0, 0.5, 0.25])), y = between(50, 900), r = x * f + y; // whole millimetres
    return {text: fill(sh.addUnits, {x: num(x), b: big, y, s: small}), cols: 2, right: fill(sh.unitRight, {x: num(r), u: small}), aid: tip(fill(sh.unitTip, {b: big, s: small, f: num(f)})), choices: choices(r, four(r, [x + y, x * 10 + y, x * f * 10 + y], f / 10), ' ' + small)};
  }
  const x = down ? between(1, 20) + (f === 10 ? pick([0, 0.5, 0.2, 0.8]) : pick([0, 0.5, 0.25, 0.75])) : between(1, 99) * f / pick([1, 2, 4, 10]), r = down ? x * f : x / f;
  const text = down ? fill(sh.toSmall, {x: num(x), b: big, s: small}) : fill(sh.toBig, {x: num(x), b: big, s: small});
  if (!Number.isInteger(round2(r) * 100)) return unitQ(c, u, hard);
  return {text, cols: 2, right: fill(sh.unitRight, {x: num(r), u: down ? small : big}), aid: tip(fill(sh.unitTip, {b: big, s: small, f: num(f)})), choices: choices(r, four(r, down ? [x * f / 10, x * f * 10, x * (f === 1000 ? 100 : 1000)] : [x / (f / 10), x / (f * 10), x / (f === 1000 ? 100 : 1000)], down ? f / 2 : Math.max(0.25, r / 8)), ' ' + (down ? small : big))};
}

/* ---------- 7. Circles and volume ---------- */
function circleQ(c, u, hard) {
  const sh = u.sh, india = c.lang.region === 'IN', unit = 'cm', area = rnd(2), byD = !area && rnd(3) === 0;
  const r = india ? 7 * between(1, 5) : pick([3, 5, 10, 20, 50]), pi = india ? 22 / 7 : 3.14, piText = india ? '22/7' : '3.14';
  const right = area ? pi * r * r : 2 * pi * r;
  const text = fill(area ? sh.circArea : byD ? sh.circCircD : sh.circCirc, {r: num(r), d: num(2 * r), u: unit, pi: piText});
  return {text, show: circleFig(r, unit, byD), cols: 2, right: fill(sh.circRight, {x: num(right), u: area ? `${unit}²` : unit}), aid: tip(fill(area ? sh.areaCircTip : sh.circTip, {pi: piText})),
    choices: choices(right, four(right, area ? [2 * pi * r, pi * 4 * r * r, 3 * r * r, pi * r * r * 2] : [pi * r, pi * r * r, 4 * pi * r, 6 * r], india ? (area ? 22 : 11) : 10 * pi), area ? ` ${unit}²` : ` ${unit}`)};
}
function volQ(c, u, hard) {
  const sh = u.sh, unit = 'cm', cube = rnd(3) === 0, w0 = between(2, 10), l = cube ? w0 : between(w0 + (w0 < 12 ? 1 : 0), 12), w = w0, h = cube ? l : between(2, 10), v = l * w * h; // the length is the longer side
  return {text: cube ? fill(sh.cubeQ, {s: l, u: unit}) : fill(sh.boxQ, {l, w, h, u: unit}), show: boxFig(l, w, h, unit), cols: 2, right: fill(sh.volRight, {v: num(v), u: unit}), aid: tip(sh.volTip),
    choices: choices(v, four(v, [l * w + w * h + h * l, l + w + h, 2 * (l * w + w * h + h * l), l * w * 2], Math.max(2, Math.round(v / 12))), ` ${unit}³`)};
}

/* ---------- 8. Polygons and Pythagoras ---------- */
function polyQ(c, u, hard) {
  const sh = u.sh, n = pick([5, 6, 8, 9, 10, 12]), names = sh.polyNames, sum = (n - 2) * 180, each = sum / n;
  if (rnd(2)) return {text: fill(sh.polySum, {p: names[n]}), cols: 2, right: fill(sh.polySumRight, {x: num(sum), n, p: names[n]}), aid: tip(sh.polyTip), choices: choices(sum, four(sum, [n * 180, (n - 1) * 180, 360], 180, true), '°')};
  return {text: fill(sh.polyEach, {p: sh.polyBare[n]}), cols: 2, right: fill(sh.polyEachRight, {x: each, s: num(sum), n}), aid: tip(sh.polyEachTip), choices: choices(each, four(each, [360 / n, sum / (n - 1), each + 10], 5), '°')};
}
const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [12, 16, 20], [15, 20, 25]];
function pythQ(c, u, hard) {
  const sh = u.sh, [a, b, h] = pick(TRIPLES), unit = 'cm', side = hard && rnd(2);
  if (side) return {text: fill(sh.pythSide, {h, a, u: unit}), show: rightFig(a, b, [`${a} ${unit}`, '?', `${h} ${unit}`]), cols: 2, right: fill(sh.pythSideRight, {x: b, h, a}), aid: tip(sh.pythSideTip), choices: choices(b, four(b, [h - a, h * h - a * a, h + a], 1), ' ' + unit)};
  return {text: fill(sh.pythQ, {a, b, u: unit}), show: rightFig(a, b, [`${a} ${unit}`, `${b} ${unit}`, '?']), cols: 2, right: fill(sh.pythRight, {x: h, a, b}), aid: tip(sh.pythTip), choices: choices(h, four(h, [a + b, a * a + b * b, a * b / 2], 1), ' ' + unit)};
}

const KINDS = {angle: angleQ, angleHard: (c, u) => angleQ(c, u, true), perim: perimQ, perimHard: (c, u) => perimQ(c, u, true), area: areaQ, areaHard: (c, u) => areaQ(c, u, true),
  unit: unitQ, unitHard: (c, u) => unitQ(c, u, true), circle: circleQ, vol: volQ, poly: polyQ, pyth: pythQ, pythHard: (c, u) => pythQ(c, u, true)};
const SH = [[['angle', 1]], [['angleHard', 3], ['angle', 1]], [['perim', 2], ['unit', 2], ['angleHard', 1]], [['area', 3], ['unit', 1], ['perimHard', 1]], [['areaHard', 3], ['unitHard', 1], ['perim', 1]],
  [['circle', 2], ['vol', 2], ['areaHard', 1]], [['circle', 2], ['vol', 1], ['poly', 2], ['unitHard', 1]], [['poly', 2], ['pyth', 2], ['pythHard', 2], ['circle', 1], ['vol', 1], ['angleHard', 1]]];
let lastKinds = [];
GAMES.push({id: 'geometry', icon: '📐', age: [9, 13], levels: 8, start: a => 1 + [10, 10.5, 11, 11.5, 12, 13].filter(x => a >= x).length, up: true,
  make(l, c) {
    const mix = SH[l - 1], twice = lastKinds.length === 2 && lastKinds[0] === lastKinds[1] && mix.length > 1 ? lastKinds[0] : null, k = weighted(twice ? mix.filter(([x]) => x !== twice) : mix); // not the same kind three times running
    const q = KINDS[k](c, c.t.up);
    if (q.choices.length !== 4 || new Set(q.choices.map(x => x.label)).size !== 4) return this.make(l, c);
    lastKinds = [k, ...lastKinds].slice(0, 2);
    // spoken without symbols
    const sh = c.t.up.sh, us = c.lang.region === 'US', W = us ? {...sh.unitSay, ...sh.unitSayUS} : sh.unitSay;
    const sayU = s => s.replace(/\s*\((acute|right angle|obtuse|reflex)\)/g, '').replace(/(\d)[\s\u00a0]?(cm|m)²/g, (_, d, x) => `${d} ${W['sq' + x]}`).replace(/(\d)[\s\u00a0]?cm³/g, `$1 ${W.cucm}`).replace(/(\d+)°/g, `$1 ${sh.deg}`).replace(/(\d+)²/g, `$1 ${sh.squared}`)
      .replace(/π/g, sh.piSay).replace(/\b(mm|cm|km|kg|mL|m|g|L)\b/g, m => W[m])
      .replace(/22\/7/g, c.t.up.sh.say227).replace(/[×÷+−=]/g, m => ` ${({...c.t.up.sayOps, '=': c.t.up.mx?.equals || '='})[m]} `).replace(/\s+/g, ' ').trim();
    return {...q, text: q.text.replace(/ = /g, '\u00a0=\u00a0').replace(/(\d) (mm|cm|km|kg|mL|m|g|L)\b/g, '$1\u00a0$2'), say: sayU(q.say || q.text), right: sayU(q.right)}; // "π = 22/7" stays on one line
  }});
}

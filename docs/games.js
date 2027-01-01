// The games. Each one makes a question for a level; app.js shows it and checks the answer.
// A question: {text, say?, show?, choices: [{html, ok, label, cls?}], cols?, right?}  or a special kind: explore, build, pay.
// text is shown (older children read it), say is spoken (defaults to text), right is spoken after a right answer.
{
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// fills {x} in a text; a price of 1 takes the singular money word (1 dollar, 1 pound)
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '').replace(/(^|[^\d,.])1 (rupees|dollars|pounds|dirhams)\b/g, (_, a, w) => `${a}1 ${w.slice(0, -1)}`);
const pic = id => `<span class="pic">${PIC[id]}</span>`;
const num = n => n.toLocaleString(window.NUM_LOCALE || 'en-IN'); // 1,23,456 in India, 123,456 elsewhere
// Wrong answers near the right one, all different, never negative
// Wrong answers close to the right one. First it picks whether the right answer is the smallest, middle or biggest number,
// so a child can't win by always taking one of them. The likely mistake (the first extra) is kept, or mirrored to the other side.
function near(right, count, spread = 3, min = 0, extra = []) {
  spread = Math.max(spread, 2);
  const ok = [...new Set(extra)].filter(e => e >= min && e !== right), out = new Set([right]);
  const wrongs = count - 1, up = rnd(wrongs + 1), want = e => e > right ? up : wrongs - up;
  const fits = e => e >= min && e !== right && !out.has(e) && [...out].filter(x => x !== right && (x > right) === (e > right)).length < want(e);
  const add = e => fits(e) && out.add(e);
  if (ok.length) add(fits(ok[0]) ? ok[0] : 2 * right - ok[0]);
  for (const e of shuffle(ok.slice(1))) add(e);
  for (let t = 0; out.size < count && t < 200; t++) add(right + (1 + rnd(spread)) * (rnd(2) ? 1 : -1));
  for (const e of ok) if (out.size < count && e >= min && e !== right) out.add(e);
  for (let v = right + 1; out.size < count && Number.isFinite(v); v++) out.add(v);
  return shuffle([...out]);
}
const numChoices = (right, values, fmt = String) => values.map(v => ({html: fmt(v), ok: v === right, label: String(v), cls: 'txt'}));

// Each thing has a believable price range in rupees; other regions have their own (regions.js)
const PRICE = {pencil: [3, 10], sweet: [2, 5], balloon: [2, 10], lemon: [2, 8], banana: [5, 10], egg: [6, 9],
  notebook: [20, 60], milk: [25, 35], bread: [30, 50], kite: [10, 40], ball: [30, 60], soap: [20, 45],
  book: [60, 200], umbrella: [150, 400], schoolbag: [250, 450], toycar: [80, 200], shoe: [200, 450], bat: [150, 400], cake: [150, 450]};
const priceOf = (R, x, step = 1) => { const [lo, hi] = R.prices ? R.prices[x] : PRICE[x]; const s = R.prices ? 1 : step; return lo + s * rnd(Math.floor((hi - lo) / s) + 1); };

/* ---------- drawings ---------- */
const SHAPES = {
  circle: '<circle cx="50" cy="50" r="40"/>', square: '<rect x="12" y="12" width="76" height="76" rx="4"/>',
  triangle: '<path d="M50 10 92 86H8z"/>', rectangle: '<rect x="4" y="26" width="92" height="48" rx="4"/>',
  star: '<path d="M50 6l12 30 32 2-25 20 9 32-28-18-28 18 9-32L6 38l32-2z"/>',
  heart: '<path d="M50 88S8 62 8 34a20 20 0 0 1 42-8 20 20 0 0 1 42 8c0 28-42 54-42 54z"/>',
  oval: '<ellipse cx="50" cy="50" rx="44" ry="28"/>', diamond: '<path d="M50 6 88 50 50 94 12 50z"/>',
};
const SIDES = {triangle: 3, square: 4, rectangle: 4, diamond: 4, circle: 0, oval: 0};
const shape = (s, c) => `<svg class="shape" viewBox="0 0 100 100" aria-hidden="true"><g fill="${c}" stroke="#0003" stroke-width="3">${SHAPES[s]}</g></svg>`;
const poly = (n, turn = 0) => { const pts = Array.from({length: n}, (_, i) => { const a = -Math.PI / 2 + turn + i * 2 * Math.PI / n; return `${50 + 42 * Math.cos(a)},${50 + 42 * Math.sin(a)}`; });
  return `<svg class="shape" viewBox="0 0 100 100" aria-hidden="true"><polygon points="${pts.join(' ')}" fill="#4fb3a9" stroke="#0003" stroke-width="3"/></svg>`; };
const balloon = c => `<svg class="balloon" viewBox="0 0 60 90" aria-hidden="true"><path d="M30 62q-2 10 4 26" stroke="#555" fill="none" stroke-width="1.5"/><ellipse cx="30" cy="30" rx="24" ry="29" fill="${c}" stroke="#0002" stroke-width="2"/><path d="M26 58h8l-4 6z" fill="${c}"/><ellipse cx="21" cy="19" rx="5" ry="8" fill="#fff6"/></svg>`;
// A roti cut into d pieces with n coloured with ghee
function roti(n, d) {
  const pz = window.FOOD === 'pizza', base = pz ? '#f6d27a' : '#e8c27d', edge = pz ? '#c9822e' : '#b98a3e', part = pz ? '#e0533a' : '#f0a020', dot = pz ? '#b5371f' : '#a87332';
  let s = `<svg class="roti" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="${base}" stroke="${edge}" stroke-width="${pz ? 5 : 3}"/>`;
  for (let i = 0; i < d; i++) {
    const a1 = -Math.PI / 2 + i * 2 * Math.PI / d, a2 = a1 + 2 * Math.PI / d, x1 = 50 + 46 * Math.cos(a1), y1 = 50 + 46 * Math.sin(a1), x2 = 50 + 46 * Math.cos(a2), y2 = 50 + 46 * Math.sin(a2);
    if (i < n) s += d === 1 ? `<circle cx="50" cy="50" r="46" fill="${part}"/>` : `<path d="M50 50L${x1} ${y1}A46 46 0 0 1 ${x2} ${y2}z" fill="${part}"/>`;
    if (d > 1) s += `<path d="M50 50L${x1} ${y1}" stroke="#8a5a20" stroke-width="2.5"/>`;
  }
  return s + `<circle cx="34" cy="38" r="3" fill="${dot}" opacity=".5"/><circle cx="62" cy="66" r="4" fill="${dot}" opacity=".5"/><circle cx="66" cy="34" r="2.5" fill="${dot}" opacity=".5"/></svg>`;
}
const frac = (n, d) => `<span class="frac"><b>${n}</b><b>${d}</b></span>`;
function clockFace(h, m) {
  const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
  let ticks = '';
  for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; ticks += `<text x="${50 + 36 * Math.sin(a)}" y="${54 + -36 * Math.cos(a)}" text-anchor="middle" font-size="11" font-weight="700" fill="#21313a">${i}</text>`; }
  return `<svg class="clock" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="#fff" stroke="#ff7a59" stroke-width="5"/>${ticks}
    <line x1="50" y1="50" x2="50" y2="26" stroke="#21313a" stroke-width="5" stroke-linecap="round" transform="rotate(${ha} 50 50)"/>
    <line x1="50" y1="50" x2="50" y2="14" stroke="#1e6fe0" stroke-width="3" stroke-linecap="round" transform="rotate(${ma} 50 50)"/><circle cx="50" cy="50" r="4" fill="#21313a"/></svg>`;
}
const hhmm = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
// Place-value blocks: hundreds as flats, tens as rods, ones as cubes
const blocks = n => `<div class="blocks">${'<i class="flat"></i>'.repeat(Math.floor(n / 100))}${'<i class="rod"></i>'.repeat(Math.floor(n / 10) % 10)}${'<i class="cube"></i>'.repeat(n % 10)}</div>`;
const group = (id, n) => `<span class="grp">${pic(id).repeat(n)}</span>`;
const dots = (r, c) => `<div class="array" style="--c:${c}">${'<i></i>'.repeat(r * c)}</div>`;

/* ---------- the games ---------- */
const byAge = (age, cuts) => { let l = 1; for (const c of cuts) if (age >= c) l++; return l; };
const COUNTABLE = ['mango', 'banana', 'diya', 'kite', 'star', 'ball', 'duck', 'elephant', 'flower', 'apple', 'fish', 'egg', 'balloon'].filter(PIC_OK);
// Always the plural: "How many mangoes?" even for one, so the question doesn't give the answer away
const countQ = (c, id) => c.lang.count?.[id] || fill(c.t.count, {x: c.lang.plural?.[id] || c.W(id)});

window.GAMES = [
{id: 'explore', icon: '👆', age: [1.5, 4], levels: 3, start: a => byAge(a, [2.5, 3.5]),
  make(l, c) {
    const cat = pick(l === 1 ? ['animal', 'vehicle'] : l === 2 ? ['animal', 'food', 'vehicle'] : ['animal', 'food', 'vehicle', 'thing', 'body']);
    const items = shuffle(CATS[cat]).slice(0, l === 1 ? 4 : 6);
    return {kind: 'explore', text: c.t.explore, items: items.map(id => ({id, html: pic(id), say: (cat === 'animal' && c.lang.sounds?.[id]) || c.W(id), name: c.W(id)}))};
  }},
{id: 'find', icon: '🐘', age: [1.5, 5], levels: 5, start: a => byAge(a, [2.5, 3, 4]),
  make(l, c) {
    if (l === 5) { // which one is an animal / a fruit / ...
      const cats = shuffle(['animal', 'food', 'vehicle', 'body']).slice(0, 4), want = cats[0];
      const ids = cats.map(k => pick(CATS[k]));
      return {text: fill(c.t.findCat, {c: c.lang.cats[want]}), cols: 2, right: c.W(ids[0]),
        choices: shuffle(ids.map((id, i) => ({html: pic(id), ok: i === 0, label: c.W(id)})))};
    }
    const n = [2, 3, 4, 6][l - 1], cat = pick(['animal', 'food', 'vehicle', 'thing', ...(l > 2 ? ['body'] : [])]);
    // the same Hindi word can name two pictures (like a watch and a clock), so keep names apart
    const seen = new Set(), ids = shuffle(CATS[cat]).filter(id => !seen.has(c.W(id)) && seen.add(c.W(id))).slice(0, n);
    return {text: fill(c.t.find, {x: c.W(ids[0])}), cols: n === 4 ? 2 : Math.min(n, 3), right: c.W(ids[0]),
      choices: shuffle(ids.map((id, i) => ({html: pic(id), ok: i === 0, label: c.W(id)})))};
  }},
{id: 'colours', icon: '🎈', age: [2, 5], levels: 5, start: a => byAge(a, [2.5, 3.5, 4.5]),
  make(l, c) {
    if (l === 5) {
      const [id, col] = pick(Object.entries(COLOUR_OF)), others = shuffle(Object.keys(COLOURS).filter(k => k !== col)).slice(0, 2);
      return {text: fill(c.t.colourOf, {x: c.O(id)}), show: `<div class="show one">${pic(id)}</div>`, cols: 3, right: c.lang.colours[col],
        choices: shuffle([col, ...others].map(k => ({html: `<span class="swatch" style="background:${COLOURS[k]}"></span><small>${c.lang.colours[k]}</small>`, ok: k === col, label: c.lang.colours[k]})))};
    }
    const pool = l === 1 ? ['red', 'blue', 'yellow', 'green'] : l === 2 ? ['red', 'blue', 'yellow', 'green', 'orange'] : l === 3 ? ['red', 'blue', 'yellow', 'green', 'orange', 'pink', 'purple'] : Object.keys(COLOURS);
    const cols = shuffle(pool).slice(0, [2, 3, 4, 5][l - 1]);
    return {text: fill(c.t.colour, {c: c.lang.colours[cols[0]]}), cols: Math.min(cols.length, 3), right: c.lang.colours[cols[0]], cls: 'balloons',
      choices: shuffle(cols.map((k, i) => ({html: balloon(COLOURS[k]), ok: i === 0, label: c.lang.colours[k]})))};
  }},
{id: 'shapes', icon: '🔺', age: [2.5, 7], levels: 5, start: a => byAge(a, [3.5, 4.5, 5.5, 6.5]),
  make(l, c) {
    if (l >= 4) {
      const n = pick(l === 4 ? [3, 4, 5, 6] : [3, 4, 5, 6, 7, 8]), turn = () => rnd(6) * Math.PI / 9; // turned, so children count sides rather than match outlines
      if (l === 5 && rnd(2)) { // count the sides of one shape
        return {text: c.t.howManySides, show: `<div class="show one">${poly(n, turn())}</div>`, cols: 3, right: String(n), choices: numChoices(n, near(n, 3, 1, 3, [n + 1, n - 1, n + 2]).filter(x => x <= 10))};
      }
      const others = shuffle([3, 4, 5, 6, 7, 8].filter(x => x !== n && (l === 5 || Math.abs(x - n) <= 2))).slice(0, l === 5 ? 3 : 2);
      return {text: fill(c.t.sides, {n}), cols: others.length === 3 ? 2 : 3, right: String(n), choices: shuffle([n, ...others].map(k => ({html: poly(k, turn()), ok: k === n, label: String(k)})))};
    }
    const pool = l === 1 ? ['circle', 'square', 'triangle'] : l === 2 ? ['circle', 'square', 'triangle', 'star', 'heart'] : Object.keys(SHAPES);
    const s = shuffle(pool).slice(0, l + 1), colours = shuffle(Object.values(COLOURS).filter(x => x !== '#ffffff'));
    return {text: fill(c.t.shape, {s: c.lang.shapes[s[0]]}), cols: s.length === 4 ? 2 : s.length, right: c.lang.shapes[s[0]],
      choices: shuffle(s.map((k, i) => ({html: shape(k, colours[i]), ok: i === 0, label: c.lang.shapes[k]})))};
  }},
{id: 'count', icon: '🪔', age: [2.5, 7], levels: 6, start: a => byAge(a, [3.5, 4.5, 5.5, 6, 7]),
  make(l, c) {
    const id = pick(COUNTABLE);
    if (l === 5) { // which group has more
      const a = 3 + rnd(13), b = rnd(2) ? a + 1 + rnd(2) : Math.max(1, a - 1 - rnd(2)); // close numbers, so the child has to count
      return {text: c.t.more, cols: 2, right: String(Math.max(a, b)),
        choices: [a, b].map(v => ({html: group(id, v), ok: v === Math.max(a, b), label: String(v), cls: 'grp-choice'}))};
    }
    if (l === 6) { // tens and ones
      const n = 11 + rnd(89);
      return {text: c.t.tens, show: blocks(n), cols: 3, right: String(n), choices: numChoices(n, near(n, 3, 10, 1, [n + 10, n - 10]))};
    }
    const max = [3, 5, 10, 15][l - 1], n = 1 + rnd(max);
    return {text: countQ(c, id), show: `<div class="show count">${Array.from({length: n}, () => `<button class="ct">${PIC[id]}</button>`).join('')}</div>`,
      cols: 3, right: String(n), countable: true, choices: numChoices(n, near(n, l === 1 ? 2 : 3, 2, 1).sort((a, b) => a - b))};
  }},
{id: 'letters', icon: '🔤', age: [3, 6], levels: 4, start: a => byAge(a, [4, 5, 6]),
  make(l, c) {
    // Pairs marked weak (a picture a child might name differently) are only used where the letter is shown with its word
    const all = c.lang.alphabet.filter(p => PIC_OK(p[1])), clear = all.filter(p => !p[2]);
    const abc = l <= 3 ? clear : all, [letter, word] = pick(abc), show = x => c.lang.caseMatch ? x.toUpperCase() + ' ' + x : x;
    const others = n => shuffle(abc.filter(p => p[0] !== letter && p[1] !== word)).slice(0, n);
    const ls = c.lang.letterSay(letter, c.W(word));
    if (l <= 2) return {text: fill(c.t.letterPic, {l: show(letter)}), say: fill(c.t.letterPic, {l: letter}),
      show: `<div class="letter">${show(letter)}</div>`, cols: l + 1, right: ls,
      choices: shuffle([[letter, word], ...others(l)].map(([, w]) => ({html: pic(w), ok: w === word, label: c.W(w)})))};
    if (l === 3) return {text: fill(c.t.picLetter, {x: c.W(word)}), show: `<div class="show one">${pic(word)}</div>`, cols: 3, right: ls,
      choices: shuffle([[letter], ...others(2)].map(([x]) => ({html: show(x), ok: x === letter, label: x, cls: 'txt'})))};
    if (c.lang.caseMatch) {
      const pool = [...new Set([...all.map(p => p[0]), ...(c.lang.caseOnly || [])])], L = pick(pool);
      return {text: fill(c.t.caseMatch, {L: L.toUpperCase()}), say: fill(c.t.caseMatch, {L}), show: `<div class="letter">${L.toUpperCase()}</div>`, cols: 4, right: L,
        choices: shuffle([L, ...shuffle(pool.filter(x => x !== L)).slice(0, 3)]).map(x => ({html: x, ok: x === L, label: x, cls: 'txt'}))};
    }
    return {text: fill(c.t.hearLetter, {l: '🔊'}), say: fill(c.t.hearLetter, {l: ls}), cols: 4, right: ls,
      choices: shuffle([[letter], ...others(3)].map(([x]) => ({html: x, ok: x === letter, label: x, cls: 'txt'})))};
  }},
{id: 'patterns', icon: '🔁', age: [3, 11], levels: 7, start: a => byAge(a, [4, 5, 6, 7, 8, 10.5]),
  make(l, c) {
    if (l === 7) { // growing by one more each time, or doubling
      const kind = rnd(4), seq = [];
      if (kind === 0) { const d0 = 1 + rnd(5), inc = 1 + rnd(2); seq.push(1 + rnd(100)); for (let i = 1; i < 5; i++) seq.push(seq[i - 1] + d0 + inc * (i - 1)); } // gaps grow: +3, +4, +5
      else if (kind === 1) { const m = pick([2, 2, 3]); seq.push(1 + rnd(m === 2 ? 12 : 4)); for (let i = 1; i < 5; i++) seq.push(seq[i - 1] * m); } // doubling or tripling
      else if (kind === 2) { seq.push(pick([3, 5, 7, 1, 9]) * 16); for (let i = 1; i < 5; i++) seq.push(seq[i - 1] / 2); } // halving
      else { const a = 2 + rnd(9), b = 1 + rnd(9); seq.push(10 + rnd(60)); for (let i = 1; i < 6; i++) seq.push(seq[i - 1] + (i % 2 ? a : -b)); } // up a, down b
      const right = seq.pop(), last = seq[seq.length - 1], sameGap = last + (last - seq[seq.length - 2]);
      return {text: c.t.next, show: `<div class="seq">${seq.map(v => `<b>${num(v)}</b>`).join('')}<b class="q">?</b></div>`, cols: 3, right: String(right),
        choices: numChoices(right, near(right, 3, 2, 0, [sameGap, right + 1, right - 1, right + 2, right - 2]), num)};
    }
    if (l >= 4) { // number patterns
      const step = l === 4 ? pick([1, 2]) : l === 5 ? pick([2, 5, 10]) : pick([3, 4, 6, 25, 50, 100]), down = l >= 5 && rnd(l === 5 ? 4 : 2) === 0;
      const start = down ? step * (6 + rnd(l === 4 ? 6 : 15)) : l === 4 ? 1 + rnd(40) : step * rnd(20) + (rnd(3) ? 0 : 1 + rnd(step - 1 || 1));
      const seq = Array.from({length: 5}, (_, i) => down ? start - i * step : start + i * step), right = seq.pop();
      return {text: c.t.next, show: `<div class="seq">${seq.map(v => `<b>${num(v)}</b>`).join('')}<b class="q">?</b></div>`, cols: 3, right: String(right),
        choices: numChoices(right, near(right, 3, step, 0, [right + step, right - step, right + 1]), num)};
    }
    const sets = [['🔴', '🔵', '🟡', '🟢'], ['🥭', '🍌', '🍎', '🍇'], ['🐘', '🐒', '🦚', '🐄'], ['🪔', '🪁', '⭐', '🌸'], ['🔺', '🟦', '🟣', '⭐'], ['🍎', '⭐', '🌸', '🐟']]
      .filter(set => set.every(EMOJI_OK)); // a set with a picture this phone can't draw is left out
    const [a, b, d] = shuffle(pick(sets)), unit = l === 1 ? [a, b] : l === 2 ? pick([[a, a, b], [a, b, b]]) : [a, b, d];
    const len = unit.length * 2 + rnd(unit.length), seq = Array.from({length: len}, (_, i) => unit[i % unit.length]), right = unit[len % unit.length];
    const opts = [...new Set([right, ...shuffle([a, b, d])])].slice(0, l === 1 ? 2 : 3);
    return {text: c.t.next, show: `<div class="seq em">${seq.map(x => `<b>${x}</b>`).join('')}<b class="q">?</b></div>`, cols: opts.length,
      choices: shuffle(opts.map(x => ({html: `<span class="pic">${x}</span>`, ok: x === right, label: ''})))};
  }},
{id: 'sums', icon: '➕', age: [4.5, 10], levels: 9, start: a => byAge(a, [5, 6, 7, 7, 8, 9, 9, 10.5]),
  make(l, c) {
    const id = pick(['mango', 'diya', 'kite', 'ball', 'star', 'duck'].filter(PIC_OK));
    if (l <= 3) {
      const sub = l === 3 && rnd(2), max = l === 1 ? 5 : 10;
      let a = 1 + rnd(max - 1), b = 1 + rnd(max - a); if (sub) { a = 2 + rnd(9); b = 1 + rnd(a - 1); }
      const right = sub ? a - b : a + b;
      // sometimes a little story with a child's name: "Zoya has 3 mangoes and gets 2 more."
      const story = l >= 2 && !sub && a >= 2 && b >= 2 && rnd(3) === 0 && PIC_OK('mango') ? fill(c.t.story, {n: pick(c.lang.names), a, b}) : '';
      if (story) return {text: story, show: `<div class="sum">${group('mango', a)}<b>+</b>${group('mango', b)}</div>`, cols: 3, right: String(right), choices: numChoices(right, near(right, 3, 2, 0))};
      return {text: `${a} ${sub ? '−' : '+'} ${b} = ?`, say: fill(sub ? c.t.minus : c.t.plus, {a, b}),
        show: sub ? `<div class="sum">${group(id, a - b)}<span class="gone">${group(id, b)}</span></div>` : `<div class="sum">${group(id, a)}<b>+</b>${group(id, b)}</div>`,
        cols: 3, right: String(right), choices: numChoices(right, near(right, 3, 2, 0))};
    }
    if (l === 9 && rnd(2)) { // a two-step story in rupees: buy two things, how much is left
      const R = c.region || REGIONS.IN, n = pick(c.lang.names), [x, y] = shuffle(['book', 'pencil', 'kite', 'ball', 'notebook', 'toycar', 'cake'].filter(PIC_OK));
      const p = x && priceOf(R, x, 5), q = y && priceOf(R, y, 5), have = R.haves.find(v => v > p + q);
      if (x && y && have) { const right = have - p - q;
        return {text: fill(c.t.leftOver, {n, have, p, q, x: c.O(x), y: c.O(y)}), cols: 3, right: String(right), choices: numChoices(right, near(right, 3, 5, 0, [have - p, right + 10, right - 10]))}; }
    }
    let a, b, sub = rnd(2), missing = l === 7;
    if (l === 4) { a = 2 + rnd(18); b = 1 + rnd(sub ? a - 1 : 20 - a); } // within 20
    else if (l === 5) { // two digits and one digit, crossing the ten: 27 + 5, 43 − 7
      a = 10 * (1 + rnd(8)) + 1 + rnd(sub ? 8 : 9); b = sub ? a % 10 + 1 + rnd(9 - a % 10) : 10 - a % 10 + rnd(a % 10);
      if (b < 1 || b > 9) b = sub ? Math.min(9, a % 10 + 1) : Math.max(1, 10 - a % 10);
    } else if (l >= 8) { // three digits, with carrying
      if (sub) { a = 200 + rnd(799); b = 101 + rnd(a - 150); } else { a = 100 + rnd(600); b = 100 + rnd(899 - a); }
    } else if (sub) { a = 30 + rnd(69); b = 11 + rnd(a - 11); } // two digits, with carrying
    else { a = 20 + rnd(60); b = 11 + rnd(99 - a - 11); }
    const right = sub ? a - b : a + b;
    // after a mistake, show the numbers as blocks of tens and ones
    const aid = `<div class="sum">${blocks(a)}<b>${sub ? '−' : '+'}</b>${blocks(b)}</div>`, aidMissing = `<div class="sum">${blocks(a)}<b>→</b>${blocks(right)}</div>`;
    if (missing || (l === 9 && rnd(2))) return {text: `${a} ${sub ? '−' : '+'} ▢ = ${right}`, say: c.t.missing, aid: l < 8 ? aidMissing : '', cols: 3, right: String(b), choices: numChoices(b, near(b, 3, 3, 0, [b + 10, b - 10, b + 100]))};
    return {text: `${a} ${sub ? '−' : '+'} ${b} = ?`, say: fill(sub ? c.t.minus : c.t.plus, {a, b}), aid, cols: 3, right: String(right),
      aid: l < 8 ? aid : '', choices: numChoices(right, near(right, 3, 3, 0, l >= 8 ? [right + 100, right - 100, right + 10, right - 10] : l === 4 ? [right + 1, right - 1, right + 2, right - 2] : [right + 10, right - 10, right + 1, right - 1]))};
  }},
{id: 'words', icon: '🔠', age: [5, 9], levels: 4, start: a => byAge(a, [6, 7, 8]),
  make(l, c) {
    if (l === 4 ? rnd(3) : l === 3 && rnd(3) === 0) { // spell a word you hear: nothing on screen to copy
      const [w, tiles] = pick(c.lang.dictation), parts = tiles.split(' '), pool = [...new Set(c.lang.dictation.flatMap(([, t]) => t.split(' ')))];
      const base = x => x.replace(/\u093C/g, '').replace(/\u0949/g, '\u094B'), extra = shuffle(pool.filter(x => !parts.some(p => base(p) === base(x)))).slice(0, 3);
      return {kind: 'build', text: c.t.wordListen, say: c.lang.spellSay(w), show: '<div class="show one">👂</div>', target: parts, tiles: shuffle([...parts, ...extra]), right: w};
    }
    const list = c.lang.spell[l - 1].filter(([id]) => PIC_OK(id)), [id, tiles] = pick(list), parts = tiles.split(' ');
    // extra tiles come from words of the same level, so a child who hasn't met matras yet doesn't see them
    const extra = shuffle([...new Set(list.flatMap(([, t]) => t.split(' ')))].filter(x => !parts.includes(x))).slice(0, l === 1 ? 1 : l === 4 ? 3 : 2);
    return {kind: 'build', text: fill(c.t.word, {x: c.W(id)}), say: c.lang.spellSay(c.W(id)), show: `<div class="show one">${pic(id)}</div>`,
      target: parts, tiles: shuffle([...parts, ...extra]), right: c.W(id)};
  }},
{id: 'shop', icon: '🪙', age: [5, 10], levels: 6, start: a => byAge(a, [6, 7, 8, 9, 10.5]),
  make(l, c) {
    const R0 = c.region || REGIONS.IN, has = x => PIC_OK(x) && !(R0.skip || []).includes(x);
    const small = ['pencil', 'sweet', 'balloon', 'lemon', 'banana', 'egg'].filter(has), mid = ['notebook', 'milk', 'bread', 'kite', 'ball', 'soap'].filter(has),
      big = ['book', 'umbrella', 'schoolbag', 'toycar', 'shoe', 'bat', 'cake'].filter(has);
    const R = c.region || REGIONS.IN, price = (x, step) => priceOf(R, x, step);
    if (l <= 3) {
      const x = pick([small, mid, big][l - 1]), p = Math.min(price(x, l === 3 ? 5 : 1), R.caps[l - 1]), money = R.wallets[l - 1];
      return {kind: 'pay', text: fill(c.t.pay, {x: c.O(x), p}), item: x, price: p, money, right: c.t.paid};
    }
    if (l === 4) {
      const x = pick(mid.concat(big)), p = Math.min(price(x, 5), R.notes[R.notes.length - 1] - 1), g = R.notes.find(v => v > p);
      return {text: fill(c.t.change, {x: c.O(x), p, g}), show: `<div class="show one">${pic(x)}<span class="price">${c.lang.sym}${p}</span></div>`, cols: 3, right: fill(c.t.rupees, {n: g - p}),
        choices: numChoices(g - p, near(g - p, 3, 10, 1, [g - p + 10, g - p - 5]), v => c.lang.sym + v)};
    }
    if (l === 6) { // two things, paid with one note: the change
      let [x, y] = shuffle(mid.concat(big)), p = price(x, 5), q = price(y, 5), top = R.notes[R.notes.length - 1];
      for (let i = 0; p + q >= top && i < 20; i++) { [x, y] = shuffle(mid.concat(big)); p = price(x, 5); q = price(y, 5); } // the biggest note must pay for both
      if (p + q >= top) { [x, y] = shuffle(mid); p = price(x); q = price(y); }
      const g = R.notes.find(v => v > p + q && v >= R.notes[2]) || R.notes.find(v => v > p + q);
      return {text: fill(c.t.twoChange, {x: c.O(x), y: c.O(y), p, q, g}), show: `<div class="show one">${pic(x)}<span class="price">${c.lang.sym}${p}</span>${pic(y)}<span class="price">${c.lang.sym}${q}</span></div>`,
        cols: 3, right: fill(c.t.rupees, {n: g - p - q}), choices: numChoices(g - p - q, near(g - p - q, 3, 10, 1, [g - p, g - p - q + 10, g - p - q - 10]), v => c.lang.sym + v)};
    }
    const [x, y] = shuffle(mid.concat(rnd(2) ? small : big)), p = price(x), q = price(y);
    return {text: fill(c.t.twoItems, {x: c.O(x), y: c.O(y), p, q}), show: `<div class="show one">${pic(x)}<span class="price">${c.lang.sym}${p}</span>${pic(y)}<span class="price">${c.lang.sym}${q}</span></div>`,
      cols: 3, right: fill(c.t.rupees, {n: p + q}), choices: numChoices(p + q, near(p + q, 3, 10, 2, [p + q + 10, p + q - 10]), v => c.lang.sym + v)};
  }},
{id: 'tables', icon: '✖️', age: [7, 13], levels: 8, start: a => byAge(a, [7.5, 8, 9, 9.5, 10, 10]),
  make(l, c) {
    if (l === 8) { // two digits times one digit: 23 × 4
      const a = 11 + rnd(39), b = 2 + rnd(8), right = a * b;
      return {text: `${a} × ${b} = ?`, say: fill(c.t.times, {a, b}), cols: 3, right: String(right), choices: numChoices(right, near(right, 3, b, 0, [right + 10, right - 10, right + b]))};
    }
    const tabs = [[2, 10], [2, 5, 10], [3, 4], [2, 3, 4, 5, 10], [6, 7, 8, 9], [2, 3, 4, 5, 6, 7, 8, 9, 10], [3, 4, 6, 7, 8, 9, 11, 12]][l - 1];
    const a = pick(tabs), b = 1 + rnd(l === 7 ? 12 : 10);
    if (l === 7 && rnd(3)) { // missing number: ▢ × 7 = 42, or a division
      if (rnd(2)) return {text: `▢ × ${a} = ${a * b}`, say: c.t.missing, cols: 3, right: String(b), choices: numChoices(b, near(b, 3, 1, 1, [b + 1, b - 1, b + 2]))};
      return {text: `${a * b} ÷ ${a} = ?`, say: fill(c.t.divide, {a: a * b, b: a}), cols: 3, right: String(b), choices: numChoices(b, near(b, 3, 1, 1, [b + 1, b - 1]))};
    }
    if (l === 6 && rnd(2)) { // division
      return {text: `${a * b} ÷ ${a} = ?`, say: fill(c.t.divide, {a: a * b, b: a}), cols: 3, right: String(b), choices: numChoices(b, near(b, 3, 2, 1))};
    }
    return {text: `${a} × ${b} = ?`, say: fill(c.t.times, {a, b}), show: l <= 3 ? dots(b, a) : '', aid: l > 3 ? dots(b, a) : '', cols: 3, right: String(a * b),
      choices: numChoices(a * b, near(a * b, 3, a, 0, [a + b, a * (b + 1), a * (b - 1), a * b + 1]))};
  }},
{id: 'bignum', icon: '🔢', age: [6, 13], levels: 6, start: a => byAge(a, [7, 8, 8.5, 9.5, 10.5]),
  make(l, c) {
    if (l <= 2) {
      const n = l === 1 ? 10 + rnd(90) : 100 + rnd(400);
      const swap = Number(String(n).split('').reverse().join(''));
      return {text: c.t.blocks, show: blocks(n), cols: 3, right: c.lang.numberWords(n),
        choices: numChoices(n, near(n, 3, 10, 1, [swap, n + (l === 1 ? 10 : 100), n - 10]), num)};
    }
    const digits = l === 3 ? 4 : l === 4 ? 5 : 6, lo = 10 ** (digits - 1), make = () => lo + rnd(9 * lo);
    if (l === 3) {
      const a = make(); let b = a + (rnd(2) ? 1 : -1) * (10 ** rnd(3)) * (1 + rnd(9)); if (b === a || b < lo) b = a + 100;
      return {text: c.t.bigger, cols: 2, right: num(Math.max(a, b)), choices: [a, b].map(v => ({html: num(v), ok: v === Math.max(a, b), label: String(v), cls: 'txt'}))};
    }
    const n = make();
    if (l === 4 || rnd(2)) {
      const d = String(n).split(''), i = rnd(d.length - 1), j = i + 1, sw = [...d]; [sw[i], sw[j]] = [sw[j], sw[i]];
      const wrong = near(n, 3, 10, lo, [Number(sw.join('')), n + 10 ** (digits - 2), n - 10 ** (digits - 2), n + 10 ** (digits - 3), n - 10 ** (digits - 3)]).filter(v => v !== n);
      const w = c.lang.numberWords(n);
      return {text: fill(c.t.read, {w}), cols: n >= 10000 ? 1 : 3, right: w, choices: shuffle([n, ...new Set(wrong)].slice(0, 3)).map(v => ({html: num(v), ok: v === n, label: num(v), cls: 'txt'}))};
    }
    // ask about a digit that appears only once, so there is one right answer
    const s = String(n), once = [...s].map((_, p) => p).filter(p => s.split(s[s.length - 1 - p]).length === 2);
    if (!once.length) return this.make(l, c);
    const pos = pick(once), d = s[s.length - 1 - pos];
    const others = shuffle(c.lang.places.slice(0, s.length).filter((_, i) => i !== pos)).slice(0, 2);
    return {text: fill(c.t.place, {n: num(n), d}), say: fill(c.t.place, {n: c.lang.numberWords(n), d}), cols: 3, right: c.lang.places[pos],
      show: `<div class="letter num">${num(n)}</div>`,
      choices: shuffle([c.lang.places[pos], ...others]).map(p => ({html: p, ok: p === c.lang.places[pos], label: p, cls: 'txt small'}))};
  }},
{id: 'fractions', icon: '🫓', age: [7, 13], levels: 5, start: a => byAge(a, [8, 9, 9.5, 10.5]),
  make(l, c) {
    const fr = (n, d) => ({html: frac(n, d), label: c.lang.fraction(n, d), cls: 'txt'});
    // Two wrong fractions: proper, different from each other, not equal to the right one, with a denominator we can say
    const others = (n, d, cands) => { const seen = new Set(); return shuffle(cands).filter(([a, b]) => a >= 1 && a < b && b <= 12 && b !== 11 && a * d !== n * b && !seen.has(a / b) && seen.add(a / b)).slice(0, 2); }; // different values too, so 1/2 and 2/4 never both show
    if (l <= 2) {
      const d = l === 1 ? pick([2, 3, 4, 6, 8]) : pick([3, 4, 5, 6, 8, 10, 12]), n = l === 1 ? 1 : 1 + rnd(d - 1);
      const wrong = others(n, d, [[n, d + 1], [d - n, d], [n, d - 1], [n + 1, d], [n, d + 2], [Math.max(1, n - 1), d]]);
      return {text: c.t.part, show: roti(n, d), cols: 3, right: c.lang.fraction(n, d), choices: shuffle([[n, d], ...wrong].map(([a, b]) => ({...fr(a, b), ok: a === n && b === d})))};
    }
    if (l === 3) {
      // two different amounts of roti, never equal ones (4/8 and 1/2 would leave no right answer)
      const dd = () => pick([2, 3, 4, 5, 6, 8, 10, 12]), part = () => { const d = dd(); return [1 + rnd(d - 1), d]; };
      // and a pair a child can compare: same bottom number, same top number, or at least a sixth of a roti apart
      const fair = (a, b) => a[0] * b[1] !== b[0] * a[1] && (a[1] === b[1] || a[0] === b[0] || Math.abs(a[0] / a[1] - b[0] / b[1]) >= 1 / 6 - 1e-9);
      let a = part(), b = part(); while (!fair(a, b)) b = part();
      const bigA = a[0] / a[1] > b[0] / b[1];
      return {text: c.t.bigFrac, cols: 2, right: c.lang.fraction(...(bigA ? a : b)),
        choices: [a, b].map((f, i) => ({html: roti(f[0], f[1]) + frac(f[0], f[1]), ok: i === 0 ? bigA : !bigA, label: c.lang.fraction(f[0], f[1]), cls: 'fr-choice'}))};
    }
    if (l === 5 && rnd(2)) { // a fraction of a number: 3/4 of 12 rotis
      const [n, d] = pick([[1, 2], [1, 3], [1, 4], [2, 3], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [3, 8], [5, 8], [3, 10], [7, 10]]), N = d * (1 + rnd(10)), right = N / d * n;
      return {text: fill(c.t.fracOf, {f: `${n}/${d}`, n: N}), say: fill(c.t.fracOf, {f: c.lang.fraction(n, d), n: N}), cols: 3, right: String(right),
        choices: numChoices(right, near(right, 3, 1, 1, [N / d, N - right, right + n, right - n].filter(v => v !== right)))};
    }
    const base = l === 5 ? [[1, 2], [1, 3], [1, 4], [2, 3], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6]] : [[1, 2], [1, 3], [1, 4], [2, 3], [3, 4], [1, 5], [2, 5], [1, 6]];
    const [n, d] = pick(base), ks = [2, 3, 4].filter(k => d * k <= 12), k = pick(l === 5 && ks.length > 1 ? ks.slice(1) : ks);
    const wrong = others(n, d, [[n + 1, d * k], [n * k, d * k + 1], [n, d * k], [n * k + 1, d * k], [n * k - 1, d * k], [n, d + 1]]);
    return {text: fill(c.t.same, {f: `${n}/${d}`}), say: fill(c.t.same, {f: (c.lang.fractionObl || c.lang.fraction).call(c.lang, n, d)}), show: roti(n, d), cols: 3, right: c.lang.fraction(n * k, d * k),
      choices: shuffle([[n * k, d * k], ...wrong].map(([a, b]) => ({...fr(a, b), ok: a * d === n * b})))};
  }},
{id: 'clock', icon: '⏰', age: [6, 10], levels: 5, start: a => byAge(a, [7, 8, 9, 10.5]),
  make(l, c) {
    if (l === 5) { // what time will it be later?
      const h = 1 + rnd(12), m = 5 * rnd(12), add = pick([15, 20, 30, 45, 60, 90]), t = (h % 12) * 60 + m + add, h2 = Math.floor(t / 60) % 12 || 12, m2 = t % 60;
      const opts = new Map([[hhmm(h2, m2), [h2, m2]]]), shift = [[0, 5], [0, -5], [1, 0], [0, 10], [-1, 0], [0, -10]];
      for (const [dh, dm] of shuffle(shift)) { if (opts.size >= 3) break; const tt = ((h2 % 12) * 60 + m2 + dh * 60 + dm + 720) % 720, hh = Math.floor(tt / 60) || 12, mm = tt % 60; opts.set(hhmm(hh, mm), [hh, mm]); }
      return {text: add === 60 ? c.t.laterHour : add === 90 ? c.t.laterHalf : fill(c.t.later, {m: add}), show: clockFace(h, m), cols: 3, right: c.lang.time(h2, m2),
        choices: shuffle([...opts.keys()]).map(k => ({html: k, ok: k === hhmm(h2, m2), label: c.lang.time(...opts.get(k)), cls: 'txt'}))};
    }
    const h = 1 + rnd(12), m = [() => 0, () => pick([0, 30]), () => pick([0, 15, 30, 45]), () => 5 * rnd(12)][l - 1]();
    const opts = new Map([[hhmm(h, m), [h, m]]]);
    while (opts.size < 3) { const hh = rnd(3) ? 1 + rnd(12) : h, mm = l === 1 ? 0 : l === 2 ? pick([0, 30]) : l === 3 ? pick([0, 15, 30, 45]) : 5 * rnd(12); opts.set(hhmm(hh, mm), [hh, mm]); }
    return {text: c.t.clock, show: clockFace(h, m), cols: 3, right: c.lang.time(h, m),
      choices: shuffle([...opts.keys()]).map(k => ({html: k, ok: k === hhmm(h, m), label: c.lang.time(...opts.get(k)), cls: 'txt'}))};
  }},
];
window.GAME_HELPERS = {pic, shuffle, pick, fill, roti, clockFace, shape, near, priceOf};
}

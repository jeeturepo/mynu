// Checks the Hindi ladder (hindi.js): every step, many rounds, in English and Hindi instructions, in practice and in the level check.
// One right answer, distinct choices, the right one in varied places, a picture for every word, and enough different questions per step.
// Also: sound-alikes never offered together, girls and boys with agreeing verbs, every story's three questions, and no listening without a Hindi voice.
// node test/hindi.mjs
import fs from 'fs'; import vm from 'vm'; import path from 'path'; import assert from 'assert';
const shell = path.resolve(import.meta.dirname, '../shell');
const win = {}; win.window = win; const box = vm.createContext(win);
for (const f of ['pics.js', 'lang/en.js', 'lang/hi.js', 'regions.js', 'games.js', 'english.js', 'hindi.js', 'move.js']) vm.runInContext(fs.readFileSync(path.join(shell, f), 'utf8'), box, {filename: f});
const {GAMES, LANGS, PIC, HINDI, REGIONS, Move} = win;
let bad = 0; const fail = m => { if (bad++ < 40) console.log('✗', m); };
const g = GAMES.find(x => x.id === 'hindi');
assert.ok(g, 'the Hindi ladder is in GAMES');
assert.equal(g.levels, 4); assert.equal(g.check, true); assert.equal(g.checkFirst, true); assert.deepEqual([...g.age], [5, 10]); assert.deepEqual([...g.langs], ['hi']); assert.equal(g.read, 'hi');
for (const code of ['en', 'hi']) { const t = LANGS[code].t;
  if (!t.games.hindi) fail(`${code}: no game name`);
  if (t.hin.steps.length !== 4 || t.hin.tips.length !== 4) fail(`${code}: four steps and four tips`);
  if (!t.eng.checkFirst?.includes('{l}') || !t.hin.readStory || !t.hin.readToMe || !t.hin.hearAgain) fail(`${code}: the check's first-step line, the story and Read to me`);
  for (let l = 1; l <= 4; l++) { if (!g.stepName({t}, l)) fail(`${code}: no step name ${l}`); if (!g.tip(t, l)) fail(`${code}: no tip ${l}`); } }

// Starting steps by age: Stories (the top step) only after the level check
const startAt = a => Math.max(1, Math.min(g.levels - 1, g.start(a)));
assert.deepEqual([5, 6, 7, 8, 9, 10].map(startAt), [1, 1, 2, 2, 3, 3]);

// Every word has a picture, and the word is the one the rest of the game uses for that picture
const hiW = LANGS.hi.words;
for (const e of HINDI.WORDS.flat()) { if (!PIC[e[0]]) fail(`no picture for ${e[0]}`); if (hiW[e[0]] && hiW[e[0]] !== HINDI.word(e)) fail(`${e[0]}: ${HINDI.word(e)} is ${hiW[e[0]]} elsewhere`); }
for (const e of HINDI.WORDS[0]) if (/[\u093E-\u094C\u0902\u0901]/.test(e[1])) fail(`${e[1]} has a matra but is in the first list`);
// The second list has matras and short words; the third, a joined letter (्) or four aksharas
if (HINDI.WORDS.length !== 3) fail('three word lists');
for (const e of HINDI.WORDS[1]) if (!/[\u093E-\u094C\u0902\u0901\u0906-\u0914]/.test(e[1]) || e[1].includes('\u094D') || e[1].split(' ').length > 3) fail(`${e[1]} belongs in another list`);
for (const e of HINDI.WORDS[2]) if (!e[1].includes('\u094D') && e[1].split(' ').length < 4) fail(`${e[1]} has no joined letter and is short`);
const allWords = HINDI.WORDS.flat(), pics = allWords.map(e => PIC[e[0]]), names = allWords.map(HINDI.word);
if (new Set(pics).size !== pics.length) fail('two words share a picture');
if (new Set(names).size !== names.length) fail('a word is listed twice');
for (const [id] of [...HINDI.ANIMAL, ...HINDI.PEOPLE, ...HINDI.WHO, ...HINDI.ON.things, ...HINDI.ON.places, ...HINDI.SIZE]) if (!PIC[id]) fail(`no picture for ${id}`);
if (LANGS.hi.words.girl !== 'लड़की' || LANGS.en.words.girl !== 'girl') fail('the girl\'s word');
for (const id of Object.keys(HINDI.MANY)) if (!PIC[id]) fail(`no picture for ${id}`);
for (const grp of HINDI.ALIKE) if (new Set(grp).size !== grp.length) fail(`look-alikes repeat: ${grp}`);
for (const w of ['पैर', 'चोर', 'डर', 'लात']) if (HINDI.ALIKE.flat().includes(w)) fail(`look-alikes: ${w} is left in`);
for (const w of ['शेर', 'ज़ोर', 'हर']) if (!HINDI.ALIKE.flat().includes(w)) fail(`look-alikes: ${w} is missing`);
if (JSON.stringify([HINDI.WORDS, HINDI.ON, HINDI.MANY, LANGS.hi.words.duck]).normalize('NFD').includes('ख\u093C')) fail('बतख is written with a nukta, unlike primers');

const POST = /(^| )(में|पर|को|से|तक|ने|साथ|बाहर|अंदर|पास|किनारे|नीचे|ऊपर|लिए)( |$)/;
// Stories: ten, each 4 to 6 short sentences with 3 questions, three different answers each; girls and boys equally
if (HINDI.STORIES.length !== 10) fail(`${HINDI.STORIES.length} stories`);
for (const st of HINDI.STORIES) {
  const n = st.t.split('।').filter(x => x.trim()).length;
  if (n < 4 || n > 6) fail(`${st.n}: ${n} sentences`);
  if (st.q.length !== 3) fail(`${st.n}: ${st.q.length} questions`);
  for (const [q, ...a] of st.q) if (a.length !== 3 || new Set(a).size !== 3 || !q.endsWith('?')) fail(`${st.n}: ${q} ${a}`);
  // the choices look alike, so the right one can't be picked without reading: as many words (within one, and the right one never the odd one out),
  // and a postposition (में, पर, के साथ ...) in all of them or in none
  for (const [q, ...a] of st.q) {
    const words = a.map(x => x.split(' ').length), post = a.map(x => POST.test(x));
    if (Math.max(...words) - Math.min(...words) > 1 || (new Set(words).size > 1 && words.filter(n => n === words[0]).length < 2)) fail(`${st.n}: ${q} the right answer looks different: ${a.join(' | ')}`);
    if (new Set(post).size > 1) fail(`${st.n}: ${q} a postposition in some choices only: ${a.join(' | ')}`);
    // exactly one answer from the text: the right one is in the story, the others aren't
    if (!st.t.includes(a[0]) || a.slice(1).some(x => st.t.includes(x))) fail(`${st.n}: ${q} the text doesn't give exactly one of ${a.join(' | ')}`);
  }
  // the nukta the same way throughout (ख़ुश, ख़रीदना, as in आख़िर and काग़ज़)
  for (const w of ['खुश', 'खरीद', 'कागज', 'आखिर', 'बाजार', 'जोर', 'सफेद', 'बर्फ ']) if (JSON.stringify(st).includes(w)) fail(`${st.n}: ${w} without its nukta`);
}
if (HINDI.STORIES.some((st, i) => !!st.girl === (i % 2 === 1))) fail('girls and boys don\'t take turns');
const girls = HINDI.STORIES.filter(st => st.girl).length;
if (girls !== 5) fail(`${girls} of 10 stories are about a girl`);
if (new Set(HINDI.STORIES.map(st => st.n)).size !== 10) fail('two stories share a title');

const picOf = html => [...html.matchAll(/class="pic[^"]*">([^<]*)</g)].map(m => m[1]);
const known = new Set(Object.values(PIC));
const stats = {};
for (const code of ['en', 'hi']) for (const placing of [false, true]) {
  const L = LANGS[code], c = {lang: L, t: L.t, W: id => L.words[id] || id, region: REGIONS.IN, placing};
  for (let lvl = 1; lvl <= 4; lvl++) {
    const key = `${code} ${placing ? 'check' : 'practice'} step ${lvl}`, seen = new Set(), at = [0, 0, 0, 0], asked = new Set(), kinds = new Set();
    let last = [], prev = {}, asked3 = [];
    for (let i = 0; i < 3000; i++) {
      const q = g.make(lvl, {...c, n: i % 5 + 1, left: 5 - i % 5}), where = `${key}: ${q.text}`; // rounds of 5, as app.js asks them
      if (q.step !== lvl) fail(`${where}: step ${q.step}`);
      const all = JSON.stringify(q);
      if (/undefined|NaN|null|\{[a-zA-Z]\}/.test(all)) { fail(`${where}: ${all.slice(0, 200)}`); break; }
      if (!q.text || !q.rightEn || !q.right) fail(`${where}: no text or right answer`);
      seen.add(JSON.stringify([q.text, q.show, q.right, q.sayEn, q.target]));
      for (const p of picOf(all.replace(/\\"/g, '"'))) if (!known.has(p)) fail(`${where}: a picture the game doesn't have: ${p}`);
      if (q.kind === 'build') {
        if (placing) fail(`${where}: building a word during the check`);
        if (q.target.join('') !== q.right || q.sayEn !== q.right) fail(`${where}: tiles ${q.target} don't make ${q.right}`);
        const left = [...q.tiles]; for (const t of q.target) { const j = left.indexOf(t); if (j < 0) { fail(`${where}: tiles can't make ${q.right}`); break; } left.splice(j, 1); }
        if (left.length !== 2 || left.some(x => q.target.includes(x)) || new Set(left).size !== left.length) fail(`${where}: extra tiles ${left}`);
        continue;
      }
      const ok = q.choices.map((x, j) => x.ok ? j : -1).filter(j => j >= 0);
      if (ok.length !== 1) { fail(`${where}: ${ok.length} right answers ${q.choices.map(x => x.label).join('|')}`); continue; }
      if (q.choices.length < 3) fail(`${where}: only ${q.choices.length} choices`);
      if (new Set(q.choices.map(x => x.html)).size !== q.choices.length) fail(`${where}: repeated choices ${q.choices.map(x => x.label).join('|')}`);
      if (new Set(q.choices.map(x => x.label)).size !== q.choices.length) fail(`${where}: two choices share a name ${q.choices.map(x => x.label).join('|')}`);
      at[ok[0]]++;
      // a heard letter or word is the right choice's own text; a picture-and-word choice shows that word's picture
      const heard = q.sayEn && (!q.show || q.show.includes('hearit'));
      if (heard && q.choices[ok[0]].label !== q.sayEn) fail(`${where}: heard ${q.sayEn}, right is ${q.choices[ok[0]].label}`);
      if (lvl === 1 && heard !== !!q.show?.includes('hearit')) fail(`${where}: a heard letter needs the big 🔊`);
      // sound-alikes (ए/ऐ, के/कै, ...) are never offered together
      const labels = q.choices.map(x => x.label);
      if (lvl === 1) for (const a of labels) for (const b of labels) if (a !== b && HINDI.plain(a) === HINDI.plain(b)) fail(`${where}: ${a} and ${b} sound alike`);
      if (lvl === 1 && code === 'en') for (const pair of HINDI.APART_NEW) if (pair.every(x => labels.includes(x))) fail(`${where}: ${pair} together for a child new to Hindi`);
      if (lvl === 3) kinds.add(q.choices[0].cls || 'pic');
      if (lvl === 3 && placing && !/ पर है।| के नीचे है।|(बड़ा|बड़ी|छोटा|छोटी) है।/.test(q.right)) fail(`${where}: the check asks a one-word sentence: ${q.right}`);
      if (lvl === 3 && /^लड़(का|की) /.test(q.right)) { const girl = q.right.startsWith('लड़की'); kinds.add(girl ? 'girl' : 'boy');
        if (!(girl ? / \S+ती है।$/ : / \S+ता है।$/).test(q.right)) fail(`${where}: the verb doesn't agree: ${q.right}`);
        if (!q.choices.every(x => x.html.includes(PIC[girl ? 'girl' : 'boy']))) fail(`${where}: the picture isn't the ${girl ? 'girl' : 'boy'}`); }
      if (lvl === 4) {
        const st = HINDI.STORIES.find(x => x.t === q.story), qq = st?.q.find(x => q.choices.every(c => x.slice(1).includes(c.label)));
        if (!st || !qq || qq[1] !== q.right) { fail(`${where}: the story's right answer is not ${q.right}`); continue; }
        if (q.choices.length !== 3) fail(`${where}: ${q.choices.length} choices`);
        asked.add(st.n + '|' + qq[0]);
        if (!placing && q.sayEn !== qq[0]) fail(`${where}: the question isn't read out in practice`);
        if (placing && q.sayEn) fail(`${where}: the question is read out during the check`);
        // practice: questions 1 to 3 of a round on one story, 4 and 5 on the next; in the story's order. The check: a new story each time.
        const n = i % 5 + 1, same = !placing && n !== 1 && n !== 4, qi = st.q.indexOf(qq);
        if (same ? st.n !== prev.st || qi <= prev.qi : last.includes(st.n)) fail(`${where}: ${st.n} question ${qi + 1} after ${prev.st} ${prev.qi + 1} (question ${n} of the round)`);
        if (!placing && n === 3 && new Set(asked3).size !== 2) fail(`${where}: three questions on a story`);
        if (!same) last = [...last, st.n].slice(-4);
        prev = {st: st.n, qi}; asked3 = n === 1 ? [qi] : [...asked3, qi];
        if (placing && q.inRow) fail(`${where}: the check asks in a row`);
        if (!placing && !q.inRow) fail(`${where}: practice asks in a row`);
        if (!q.show.includes('class="rw"') || q.story !== st.t) fail(`${where}: a story needs read-along and Read to me`);
      }
      if (lvl === 2 && q.show && q.choices[ok[0]].label !== q.right) fail(`${where}: the word ${q.right} and its picture ${q.choices[ok[0]].label}`);
      if (lvl === 3 && (q.story !== q.right || !q.show.includes('class="rw"'))) fail(`${where}: a sentence needs read-along and Read to me`);
      if (lvl >= 3 && !q.show.includes('<p class="read" lang="hi">')) fail(`${where}: the Hindi to read is marked lang="hi"`);
      if (lvl === 3 && q.sayEn) fail(`${where}: the sentence is read by the child, not spoken`);
    }
    const n = at.reduce((a, b) => a + b, 0), used = at.filter(x => x > n * 0.15).length;
    if (used < 3) fail(`${key}: the right answer sits in too few places ${at}`);
    if (seen.size < (lvl === 4 ? 30 : 40)) fail(`${key}: only ${seen.size} different questions`);
    if (lvl === 4 && asked.size !== 30) fail(`${key}: ${asked.size} of the 30 story questions asked`);
    if (lvl === 3 && !placing && !(kinds.has('girl') && kinds.has('boy'))) fail(`${key}: girls and boys both`);
    stats[key] = seen.size;
  }
}
// No Hindi voice on the phone: nothing that can only be heard (letters by sound, look-alike words, building a heard word)
for (const code of ['en', 'hi']) { const L = LANGS[code], c = {lang: L, t: L.t, W: id => L.words[id] || id, region: REGIONS.IN, placing: false, canHear: false};
  for (let i = 0; i < 2000; i++) for (const lvl of [1, 2]) { const q = g.make(lvl, c);
    if (q.kind === 'build' || (q.sayEn && (!q.show || q.show.includes('hearit')))) { fail(`${code} no voice step ${lvl}: ${q.text}`); break; } } }
// A child new to Hindi (English speaker) is never offered त and ट, द and ड, ध and ढ together; a Hindi child may be
{ const L = LANGS.hi, tog = kid => { let n = 0; for (let i = 0; i < 6000; i++) { const q = g.make(1, {lang: L, t: L.t, region: REGIONS.IN, placing: false, kid});
    const ls = q.choices.map(x => x.label); if (HINDI.APART_NEW.some(p => p.every(x => ls.includes(x)))) n++; } return n; };
  if (tog({lang: 'en'})) fail('a child new to Hindi got त/ट, द/ड or ध/ढ together');
  if (!tog({lang: 'hi'})) fail('a Hindi child never gets त/ट, द/ड or ध/ढ together'); }
// Building a word never offers a tile that differs from the word's own only by ि/ी, ु/ू, ख/ख़ or another sound-alike
{ const L = LANGS.hi, c = {lang: L, t: L.t, region: REGIONS.IN, placing: false};
  for (let i = 0; i < 20000; i++) { const q = g.make(2, c); if (q.kind !== 'build') continue; const extra = q.tiles.filter(t => !q.target.includes(t));
    for (const x of extra) if (q.target.some(t => HINDI.plain(t) === HINDI.plain(x))) { fail(`build ${q.right}: extra tile ${x}`); break; } } }

console.log('different questions per step:', Object.entries(stats).map(([k, v]) => `${k}: ${v}`).join(', '));

// Moving to another phone keeps the Hindi ladder's step, and refuses a step it doesn't have
const kid = games => ({id: 'h1', name: 'Asha', age: 6, lang: 'hi', av: '🦊', stars: 3, flowers: 1, stickers: [], games, set: {}, today: {d: '', ms: 0}});
const moved = Move.read(Move.save({pin: null, set: {}, kids: [kid({hindi: {lvl: 4, best: 4, plays: 4, placed: true, found: 3, seen: ['ab']}})]}), GAMES, ['en', 'hi'], '');
assert.deepEqual({...moved.kids[0].games.hindi}, {lvl: 4, best: 4, plays: 4, streak: 0, weak: 0, placed: true, found: 3, seen: ['ab']});
assert.equal(Move.read(Move.save({pin: null, set: {}, kids: [kid({hindi: {lvl: 5}})]}), GAMES, ['en', 'hi'], '').kids[0].games.hindi, undefined);

// app.js: For you only for Hindi children, the Hindi voice for what is read, and the grown-ups' step, tip and re-check for any ladder
const app = fs.readFileSync(path.join(shell, 'app.js'), 'utf8');
for (const [re, what] of [[/!g\.langs \|\| g\.langs\.includes\(k\.lang\)/, 'fits by language'], [/LL\(g\.read \|\| 'en'\)\.voice/, 'the reading voice'],
  [/x\.tip \?/, 'each ladder\'s tip'], [/c\.games\[b\.dataset\.game/, 'each ladder\'s re-check'], [/none: !pl\.best/, 'a check where nothing was read'],
  [/extra\.none && g\.checkFirst \? T\(\)\.eng\.checkFirst/, 'the first-step line (only for ladders that ask for it, so the English ladder is unchanged)'],
  [/ownFirst\(fit/, 'the child\'s own ladder before the English ladder'], [/\.hearit'\)\.forEach/, 'the big 🔊'], [/q\.readToMe \|\|/, 'the ladder\'s Read to me']]) if (!re.test(app)) fail(`app.js: ${what}`);
const css = fs.readFileSync(path.join(shell, 'style.css'), 'utf8');
if (!/\.read\[lang=hi\]\{[^}]*Noto Sans Devanagari[^}]*font-size:clamp\(24px,7\.5vw,32px\);font-weight:600/.test(css) || !/\.read\[lang=hi\] \.rw\{min-height:44px/.test(css)) fail('style.css: the Hindi reading size');
if (GAMES.find(x => x.id === 'english').checkFirst) fail('the English ladder is unchanged');
if (!/<script src="hindi.js">/.test(fs.readFileSync(path.join(shell, 'index.html'), 'utf8'))) fail('index.html: hindi.js');
console.log(bad ? `hindi: ${bad} problems` : 'hindi: all checks pass');
process.exit(bad ? 1 : 0);

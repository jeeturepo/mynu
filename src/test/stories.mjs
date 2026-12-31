// Checks Story time (shell/stories.js): every story has 5 or 6 pages in every language, the same number in each,
// a picture for every page, every picture in pics.js or a plain emoji, one right answer at the end, and nothing spoken has an emoji.
// node test/stories.mjs
import fs from 'fs'; import vm from 'vm'; import path from 'path';
const shell = path.resolve(import.meta.dirname, '../shell');
const win = {}; win.window = win; const box = vm.createContext(win);
for (const f of ['pics.js', 'lang/en.js', 'lang/hi.js', 'stories.js']) vm.runInContext(fs.readFileSync(path.join(shell, f), 'utf8'), box, {filename: f});
const {STORIES, StoryTime, PIC, LANGS} = win, {EXTRA, DRAWN, SAY, sentences} = StoryTime;
let bad = 0; const fail = m => { if (bad++ < 40) console.log('✗', m); };
const LANG = Object.keys(SAY), EMOJI = /\p{Extended_Pictographic}/u;
// one plain emoji: a single picture character, perhaps with the sign that asks for its colour form; no joins, skin tones or flags
const plain = s => /^\p{Extended_Pictographic}\u{FE0F}?$/u.test(s);
const spoken = (where, s) => { if (typeof s !== 'string' || !s.trim()) return fail(`${where}: no text`); if (EMOJI.test(s)) fail(`${where}: spoken text has an emoji: ${s}`); };
for (const id of Object.keys(EXTRA)) {
  // also: a pics.js picture given a story's own name, which must be the same picture
  if (PIC[id] && !(EXTRA[id].also && PIC[id] === EXTRA[id].em)) fail(`picture ${id} is in both pics.js and stories.js`);
  if (EXTRA[id].also && !PIC[id]) fail(`picture ${id} says it is also in pics.js, but it is not`);
  for (const e of [EXTRA[id].em, ...(EXTRA[id].alt ? [EXTRA[id].alt] : [])]) if (!plain(e)) fail(`picture ${id} is not a plain emoji: ${e}`);
  for (const lc of LANG) spoken(`picture ${id} ${lc}`, EXTRA[id][lc]);
}
const known = id => !!PIC[id] || !!EXTRA[id];
const nameOf = (id, lc) => EXTRA[id]?.[lc] || LANGS[lc].words[id];
for (const lc of LANG) { if (!LANGS[lc]) fail(`no language file for ${lc}`); if (!LANGS[lc].t.stories) fail(`${lc}: no name for the Stories tile`); spoken(`${lc} tile`, LANGS[lc].t.stories);
  for (const [k, s] of Object.entries(SAY[lc])) spoken(`${lc} ${k}`, s);
  for (const k of Object.keys(SAY.en)) if (!(k in SAY[lc])) fail(`${lc}: missing ${k}`); }
const ids = new Set(), titles = new Set();
if (STORIES.length !== 8) fail(`${STORIES.length} stories, not 8`);
for (const s of STORIES) {
  if (ids.has(s.id)) fail(`two stories called ${s.id}`); ids.add(s.id);
  const n = s.pics.length;
  if (n < 5 || n > 6) fail(`${s.id}: ${n} pages of pictures, not 5 or 6`);
  for (const lc of LANG) {
    const L = s[lc]; if (!L) { fail(`${s.id}: no ${lc}`); continue; }
    if (L.pages.length < 5 || L.pages.length > 6) fail(`${s.id} ${lc}: ${L.pages.length} pages, not 5 or 6`);
    if (L.pages.length !== n) fail(`${s.id} ${lc}: ${L.pages.length} pages but ${n} pages of pictures`);
    if (L.pages.length !== s[LANG[0]].pages.length) fail(`${s.id}: ${lc} has ${L.pages.length} pages, ${LANG[0]} has ${s[LANG[0]].pages.length}`);
    if (titles.has(L.title)) fail(`two stories called ${L.title}`); titles.add(L.title);
    spoken(`${s.id} ${lc} title`, L.title); spoken(`${s.id} ${lc} question`, L.ask); spoken(`${s.id} ${lc} answer`, L.answer);
    L.pages.forEach((p, i) => { spoken(`${s.id} ${lc} page ${i + 1}`, p); const k = sentences(p).length; if (k < 1 || k > 2) fail(`${s.id} ${lc} page ${i + 1}: ${k} sentences, not 1 or 2`);
      if (p.length > 90) fail(`${s.id} ${lc} page ${i + 1}: ${p.length} letters, too long for a small child`); });
    for (const id of [...s.pics.flat(), ...s.cover, ...s.choices.map(c => c.pic)]) if (known(id)) spoken(`${s.id} picture ${id} ${lc}`, nameOf(id, lc));
  }
  for (const id of [...s.pics.flat(), ...s.cover, ...s.choices.map(c => c.pic)]) if (!known(id)) fail(`${s.id}: picture ${id} is not in pics.js or stories.js`);
  s.pics.forEach((p, i) => { if (!p.length || p.length > 5) fail(`${s.id} page ${i + 1}: ${p.length} pictures, not 1 to 5`); });
  // the question: 2 or 3 picture choices, all different, exactly one right
  const c = s.choices;
  if (c.length < 2 || c.length > 3) fail(`${s.id}: ${c.length} choices, not 2 or 3`);
  if (c.filter(x => x.ok).length !== 1) fail(`${s.id}: ${c.filter(x => x.ok).length} right answers, not 1`);
  if (new Set(c.map(x => x.pic)).size !== c.length) fail(`${s.id}: the same picture twice in the choices`);
}
console.log(bad ? `stories: ${bad} problems` : `stories: all checks pass (${STORIES.length} stories, ${STORIES.reduce((a, s) => a + s.pics.length, 0)} pages, in ${LANG.join(' and ')})`);
process.exit(bad ? 1 : 0);

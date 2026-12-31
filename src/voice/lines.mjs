// Lists Mynu's fixed lines: the sentences in SAY below that never change, in each region's wording,
// plus the animal lines in Touch and hear. Sentences with a {gap}, a number or a child's name are left to the phone's voice.
// node voice/lines.mjs  → prints JSON {en: [...], hi: [...]}
import fs from 'fs'; import vm from 'vm';
const shell = new URL('../shell/', import.meta.url);
const win = {}; win.window = win; const box = vm.createContext(win);
for (const f of ['lang/en.js', 'lang/hi.js', 'regions.js']) vm.runInContext(fs.readFileSync(new URL(f, shell), 'utf8'), box, {filename: f});
const {LANGS, REGIONS, localize} = win;
// Mynu's own words: greetings, praise, kind words after a miss, the garden, the shop, mealtime and the rest screens
export const SAY = ['helloNoName', 'voicePreview', 'praise', 'again', 'hint', 'roundDone', 'sessionDone', 'mealPause', 'gardenSay', 'explore', 'next', 'lastOne', 'fewMinutes',
  'mealReady', 'mealWait', 'talk', 'missions', 'finishUp', 'lastGame', 'awake', 'eng.checkStart', 'eng.recheckStart', 'eng.keepClimbing', 'tooMuch', 'paid', 'starsGot0',
  'sticker', 'newThing', 'shop.say', 'shop.yours', 'shop.yoursPl', 'shop.onMynu', 'shop.onMynuPl', 'shop.allAround', 'shop.inGarden', 'shop.inGardenPl', 'shop.inRangoli',
  'shop.allHere', 'shop.sure', 'shop.gaveBack', 'gard.fest', 'gard.packet', 'gard.pickSeed', 'gard.tellVase1', 'gard.tellGarden', 'gard.emptyPot', 'gard.grows', 'gard.potsFull',
  'gard.planted', 'gard.plantedFree', 'gard.tomorrow', 'gard.stage', 'gard.someone', 'gard.wishSet', 'gard.wishOff', 'gard.houseDone', 'rangoliSay', 'musicSay', 'stretch', 'dayDone',
  'playAgainSoon', 'playAgainTomorrow', 'playAgainGrownup'];
export const sentences = s => s.trim().replace(/\s+/g, ' ').split(/(?<=[.!?।])\s+/).filter(Boolean);
const keep = s => !/[{}0-9₹$£]/.test(s) && !/\p{Extended_Pictographic}/u.test(s) && /\p{L}{2}/u.test(s);
// the same short name for a sentence as speech.js gives it (FNV-1a), so the game finds its recording
export const clipName = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
const at = (o, path) => path.split('.').reduce((x, k) => x?.[k], o);
function add(x, out) {
  if (typeof x === 'string') { for (const s of sentences(x)) if (keep(s)) out.add(s); }
  else if (Array.isArray(x)) x.forEach(y => add(y, out));
  else if (x && typeof x === 'object') Object.values(x).forEach(y => add(y, out));
}
export function lines() {
  const res = {};
  for (const code of Object.keys(LANGS)) {
    const out = new Set();
    for (const r of Object.keys(REGIONS)) { const L = localize(LANGS[code], r); for (const p of SAY) { if (at(LANGS.en.t, p) === undefined) throw new Error('no text ' + p); add(at(L.t, p), out); } add(L.sounds, out); }
    res[code] = [...out];
  }
  return res;
}
if (import.meta.url === `file://${process.argv[1]}`) { const l = lines(); console.log(JSON.stringify(Object.fromEntries(Object.entries(l).map(([c, a]) => [c, a.map(s => [clipName(s), s])])), null, 1)); for (const c in l) console.error(c, l[c].length, 'sentences,', l[c].join(' ').length, 'characters'); }

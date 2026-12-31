// Checks the rhymes in Rhyme time (shell/rhymes.js): each has a language and a note saying where it comes from (traditional or
// original to Mynu), 4 to 8 lines, no empty words, and a tune of notes the sargam synth in speech.js can play.
// node test/rhymes.mjs
import fs from 'fs'; import vm from 'vm'; import path from 'path';
const shell = path.resolve(import.meta.dirname, '../shell');
const win = {}; win.window = win; const box = vm.createContext(win);
for (const f of ['lang/en.js', 'lang/hi.js', 'rhymes.js']) vm.runInContext(fs.readFileSync(path.join(shell, f), 'utf8'), box, {filename: f});
const {Rhymes, LANGS} = win;
let bad = 0; const fail = m => { bad++; console.log('✗', m); };
const R = Rhymes.RHYMES, ids = new Set();
if (R.length !== 8) fail(`8 rhymes expected, found ${R.length}`);
for (const code of ['en', 'hi']) if (R.filter(r => r.lang === code).length !== 4) fail(`4 rhymes in ${code} expected`);
// the synth's notes: speech.js run with a pretend sound system that writes down every note's pitch
const code = fs.readFileSync(path.join(shell, 'speech.js'), 'utf8'), heard = [];
const g = {speechSynthesis: {getVoices: () => [], cancel() {}, addEventListener() {}}, addEventListener() {}, fetch: async () => ({ok: false}),
  AudioContext: class { constructor() { this.state = 'running'; this.currentTime = 0; this.destination = {}; } resume() {}
    createOscillator() { const o = {frequency: {}, connect: () => ({connect() {}}), start() {}, stop() {}}; heard.push(o); return o; }
    createGain() { const r = () => {}; return {gain: {setValueAtTime: r, linearRampToValueAtTime: r, exponentialRampToValueAtTime: r}, connect: x => x}; } }};
g.window = g;
const Voice = new Function(...Object.keys(g), code + '\nreturn window.Voice;').call(g, ...Object.values(g));
if (typeof Voice.hum !== 'function' || typeof Voice.clap !== 'function') fail('speech.js has no Voice.hum or Voice.clap');
for (const r of R) {
  const n = r.id || '(no id)';
  if (!r.id || ids.has(r.id)) fail(`${n}: missing or repeated id`); ids.add(r.id);
  if (!['en', 'hi'].includes(r.lang)) fail(`${n}: language ${r.lang}`);
  if (!/^(traditional: .{10,}|original to Mynu.*)$/.test(r.source || '')) fail(`${n}: source note must start "traditional: ..." with its origin, or "original to Mynu"`);
  if (!r.title?.trim()) fail(`${n}: no title`);
  if (!Array.isArray(r.lines) || r.lines.length < 4 || r.lines.length > 8) fail(`${n}: ${r.lines?.length} lines, 4 to 8 wanted`);
  for (const [i, l] of (r.lines || []).entries()) {
    const w = Rhymes.words(l);
    if (!w.length) fail(`${n} line ${i + 1}: empty`);
    for (const x of w) if (!Rhymes.bare(x)) fail(`${n} line ${i + 1}: "${x}" is not a word`);
    if (w.length > 8) fail(`${n} line ${i + 1}: too long for a big line (${w.length} words)`);
    const hindi = /[\u0900-\u097F]/.test(l), latin = /[A-Za-z]/.test(l);
    if (r.lang === 'hi' ? !hindi || latin : hindi || !latin) fail(`${n} line ${i + 1}: not written in ${r.lang}`);
  }
  if (!Array.isArray(r.tune) || !r.tune.length) { fail(`${n}: no tune`); continue; }
  if (r.tune.length !== r.lines.length) fail(`${n}: ${r.tune.length} tune phrases for ${r.lines.length} lines`);
  for (const [i, ph] of r.tune.entries()) {
    if (!Array.isArray(ph) || !ph.length) { fail(`${n} tune ${i + 1}: empty`); continue; }
    for (const nt of ph) if (!Array.isArray(nt) || nt.length !== 2 || !Number.isInteger(nt[0]) || nt[0] < 0 || nt[0] > 7 || !(nt[1] >= .15 && nt[1] <= 1.2)) fail(`${n} tune ${i + 1}: bad note ${JSON.stringify(nt)}`);
    if (Rhymes.tuneMs(ph) > 3500) fail(`${n} tune ${i + 1}: longer than 3.5 seconds (${Rhymes.tuneMs(ph)} ms)`);
    const before = heard.length; Voice.hum(ph);
    const got = heard.slice(before);
    if (got.length !== ph.length || got.some(o => !(o.frequency.value >= 200 && o.frequency.value <= 600))) fail(`${n} tune ${i + 1}: the synth did not play every note`);
  }
}
// the sound setting silences the tune and the clap (mealtime mode turns the sound setting off)
Voice.set({sound: false}); const before = heard.length; Voice.hum(R[0].tune[0]); Voice.clap();
if (heard.length !== before) fail('the tune or the clap plays with sound off');
// a child sees their own language first
for (const c of ['en', 'hi']) { const o = Rhymes.order(c); if (o.slice(0, 4).some(r => r.lang !== c) || o.length !== R.length) fail(`order for ${c}`); }
// every word the corner shows is in both languages
for (const L of Object.values(LANGS)) for (const key of ['rhymes', 'rhymesSay', 'rhymeEnd', 'rhymeLast', 'rhymeGrownup', 'rhymeSleepy', 'rhymeAgain', 'rhymeNext', 'rhymeClap']) if (!L.t[key]?.trim()) fail(`${L.name}: no text ${key}`);
// what Mynu says in the corner names no emoji (phone voices read them out by name)
const emoji = /\p{Extended_Pictographic}/u;
for (const L of Object.values(LANGS)) for (const key of ['rhymesSay', 'rhymeEnd', 'rhymeLast', 'rhymeGrownup', 'rhymeSleepy']) if (emoji.test(L.t[key] || '')) fail(`${L.name}: ${key} has an emoji, which the voice would read out`);
for (const r of R) for (const l of [r.title, ...r.lines]) if (emoji.test(l)) fail(`${r.id}: "${l}" has an emoji`);
const size = fs.statSync(path.join(shell, 'rhymes.js')).size;
console.log(R.map(r => `${r.lang} ${r.title} (${r.lines.length} lines): ${r.source}`).join('\n'));
console.log(`rhymes.js is ${(size / 1000).toFixed(1)} KB`);
if (size > 300000) fail('rhymes.js is over 300 KB');
console.log(bad ? `${bad} problem(s)` : 'All rhymes fine.');
process.exit(bad ? 1 : 0);

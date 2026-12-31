// Checks Mynu's recordings: every fixed line has its file, no file is left over, and the game finds them by the same name.
// node test/clips.mjs   (after a change to Mynu's words, run python3 voice/make.py MODEL_DIR first)
import fs from 'fs'; import vm from 'vm';
import {lines, clipName, sentences} from '../voice/lines.mjs';
let bad = 0; const fail = m => { if (bad++ < 30) console.log('✗', m); };
const dir = new URL('../voice/rec/', import.meta.url), ship = new URL('../shell/voice/', import.meta.url), want = lines();
const w = {}; w.window = w; vm.createContext(w); vm.runInContext(fs.readFileSync(new URL('clips.js', ship), 'utf8'), w);
let bytes = 0, n = 0;
for (const [lc, list] of Object.entries(want)) {
  const files = new Set(fs.readdirSync(new URL(lc + '/', dir)).map(f => f.replace('.mp3', '')));
  for (const s of list) { const name = clipName(s); n++; if (!files.has(name)) fail(`${lc}: no recording for "${s}" (run voice/make.py)`); if (!w.CLIPS[lc][name]) fail(`${lc}: "${s}" not in clips.js`); }
  const names = new Set(list.map(clipName));
  for (const f of files) { if (!names.has(f)) fail(`${lc}: ${f}.mp3 is no longer used`); }
  // the file phones get holds each recording exactly
  const bin = fs.readFileSync(new URL(lc + '.bin', ship)); bytes += bin.length;
  for (const [name, [at, len]] of Object.entries(w.CLIPS[lc])) if (!fs.readFileSync(new URL(`${lc}/${name}.mp3`, dir)).equals(bin.subarray(at, at + len))) fail(`${lc}: ${name} differs in ${lc}.bin`);
}
// speech.js names sentences the same way
const code = fs.readFileSync(new URL('../shell/speech.js', import.meta.url), 'utf8');
const theirs = new Function(code.match(/const clipName = [^\n]+/)[0] + '\n' + code.match(/const sentences = [^\n]+/)[0] + '\nreturn {clipName, sentences};')();
for (const s of ['Yes!', 'तुमने कर दिखाया! तुम्हारे बगीचे में एक नया फूल खिला!', "That's right!  Well done!"]) {
  if (theirs.clipName(s) !== clipName(s)) fail('names differ for ' + s);
  if (JSON.stringify(theirs.sentences(s)) !== JSON.stringify(sentences(s))) fail('sentences differ for ' + s);
}
console.log(bad ? `clips: ${bad} problems` : `clips: all checks pass (${n} recordings, ${(bytes / 1e6).toFixed(2)} MB)`);
process.exit(bad ? 1 : 0);

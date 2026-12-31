// Checks the About screen's words (shell/about.js): every language has every line, the links are the expected ones,
// and nothing the developer asked to keep out for now (employer, job title, other roles) has crept in.
// node test/about.mjs
import fs from 'fs'; import vm from 'vm'; import path from 'path';
const shell = path.resolve(import.meta.dirname, '../shell');
const win = {}; win.window = win; vm.runInContext(fs.readFileSync(path.join(shell, 'about.js'), 'utf8'), vm.createContext(win));
const {ABOUT} = win; let bad = 0; const fail = m => { bad++; console.log('✗', m); };
const langs = Object.keys(ABOUT).filter(k => k !== 'links');
for (const code of ['en', 'hi']) if (!langs.includes(code)) fail(`no About words for ${code}`);
for (const code of langs) {
  const a = ABOUT[code];
  for (const [key, v] of Object.entries(ABOUT.en)) {
    if (!(key in a)) { fail(`${code}: missing ${key}`); continue; }
    if (Array.isArray(v) !== Array.isArray(a[key])) fail(`${code}: ${key} should be ${Array.isArray(v) ? 'a list' : 'text'}`);
    if (Array.isArray(v) && v.length !== a[key].length) fail(`${code}: ${key} has ${a[key].length} lines, English has ${v.length}`);
    for (const s of [a[key]].flat()) {
      if (typeof s !== 'string' || !s.trim()) fail(`${code}: ${key} is empty`);
      const holes = (s.match(/\{\w+\}/g) || []).filter(h => !(key === 'contact' && h === '{mail}'));
      if (holes.length) fail(`${code}: ${key} has an unfilled ${holes.join(', ')}`);
      if (/credit acceptance|\bCTO\b|chief|pratham|\bboard\b|amazon/i.test(s)) fail(`${code}: ${key} names something kept out for now: ${s.slice(0, 80)}`);
    }
  }
  if (!a.contact.includes('{mail}')) fail(`${code}: contact line has no {mail}`);
}
const L = ABOUT.links;
if (L.me !== 'https://jeetu.in') fail('link to the developer is not https://jeetu.in');
if (!/^https:\/\/github\.com\/jeeturepo\/mynu\/blob\/main\/HOW-IT-WAS-BUILT\.md$/.test(L.story)) fail('story link should point at HOW-IT-WAS-BUILT.md on main');
if (!fs.existsSync(path.resolve(shell, '../../HOW-IT-WAS-BUILT.md'))) fail('HOW-IT-WAS-BUILT.md is missing from the repo');
if (L.mail !== 'mynu@jeetu.in') fail('contact email should match the privacy page');
if (!fs.readFileSync(path.join(shell, 'privacy.html'), 'utf8').includes(L.mail)) fail('privacy page has a different contact email');
if (!fs.readFileSync(path.join(shell, 'index.html'), 'utf8').includes('<script src="about.js"></script>')) fail('index.html does not load about.js');
const app = fs.readFileSync(path.join(shell, 'app.js'), 'utf8');
if (!/function aboutScreen/.test(app) || !/id="about"/.test(app)) fail('app.js has no About screen or button');
console.log(bad ? `${bad} problem(s)` : `About: ${langs.length} languages, all lines and links fine`);
process.exit(bad ? 1 : 0);

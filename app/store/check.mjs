// Checks the store texts in listing.md against each store's length limits. Run: node store/check.mjs
import {readFileSync} from 'node:fs';
const md = readFileSync(new URL('./listing.md', import.meta.url), 'utf8');
const row = name => md.split('\n').find(l => l.startsWith('| ' + name))?.split('|')[2]?.trim() || '';
const desc = md.split('```')[1].trim(), whatsnew = md.split('```')[3].trim();
const checks = [['App name', "Mynu's Garden", 30], ['App Store subtitle', row('App Store subtitle'), 30], ['App Store promotional text', row('App Store promotional text'), 170],
  ['Google Play short description', row('Google Play short description'), 80], ['App Store keywords', row('App Store keywords'), 100], ['Description', desc, 4000], ["What's new", whatsnew, 4000]];
let bad = 0;
for (const [n, t, max] of checks) { const len = [...t].length, ok = len > 0 && len <= max; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${n}: ${len} of ${max}`); }
process.exit(bad ? 1 : 0);

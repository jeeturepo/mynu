// Builds the game into app/www for the iPhone and Android apps.
// Run from app/: node prepare.mjs (then npx cap sync), or npm run sync, which does both.
//   node prepare.mjs --test    the same, with stand-ins for the phone's plugins, for test/app.cjs
// The game itself comes from ../src/shell through src/build.py, exactly as for the website.
// This only adds native.js (see native/native.js) and takes out what the app doesn't use.
import {execFileSync} from 'node:child_process';
import {readFileSync, writeFileSync, rmSync, existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {build} from 'esbuild';

const here = path.dirname(fileURLToPath(import.meta.url)), www = path.join(here, 'www');
const test = process.argv.includes('--test');
execFileSync('python3', [path.join(here, '../src/build.py'), '--out', www], {stdio: 'inherit'});

// The app carries every file, so there is no service worker and no offline download.
for (const f of ['sw.js', '.nojekyll', 'manifest.webmanifest']) rmSync(path.join(www, f), {force: true});

const stub = path.join(here, 'test/stubs');
await build({
  entryPoints: [path.join(here, 'native/native.js')], outfile: path.join(www, 'native.js'),
  bundle: true, format: 'iife', target: ['es2020', 'safari15', 'chrome90'], legalComments: 'none',
  alias: test ? Object.fromEntries(['core', 'app', 'preferences', 'filesystem', 'share'].map(p => ['@capacitor/' + p, path.join(stub, p + '.js')])
    .concat([['@capacitor-community/text-to-speech', path.join(stub, 'tts.js')]])) : {},
});

const index = path.join(www, 'index.html');
let html = readFileSync(index, 'utf8');
const swap = (from, to) => { if (!html.includes(from)) throw new Error('index.html has no ' + from); html = html.replace(from, to); };
swap('<script src="config.js"></script>', '<script src="config.js"></script>\n<script src="native.js"></script>');
swap('<script src="app.js"></script>', '<!-- app.js starts from native.js once the saved garden is back -->');
swap('<link rel="manifest" href="manifest.webmanifest">\n', '');
writeFileSync(index, html);
if (!existsSync(path.join(www, 'privacy.html'))) throw new Error('privacy.html is missing from src/shell');
if (/DEVELOPER_NAME|SUPPORT_EMAIL/.test(readFileSync(path.join(www, 'privacy.html'), 'utf8'))) console.warn('WARNING: privacy.html still has DEVELOPER_NAME or SUPPORT_EMAIL. Fill them in before a store upload.');
console.log(`Prepared ${www}${test ? ' with test stand-ins' : ''}`);

// Saves every file on the phone, so the game opens with no connection (same approach as Code Bench).
// Files are stored under their content hash: a new version downloads only what changed,
// and a download that was cut off carries on where it stopped. build.py fills in FILES.
const FILES = {"app.js": ["e98deccb9e07", 51711], "config.js": ["cf1a94831c10", 62], "english.js": ["688afe39a9db", 16788], "games.js": ["3ae0be53481a", 24650], "icon-180.png": ["4fe38b53d26a", 13862], "icon-192.png": ["3234b05673e9", 14329], "icon-512.png": ["04ea430e63b6", 25403], "icon-maskable-512.png": ["5ab207cfe3b3", 23060], "index.html": ["1ae05e91e691", 1113], "lang/en.js": ["cfd81bdd9091", 18958], "lang/hi.js": ["7a1a34dc96c2", 34468], "manifest.webmanifest": ["93d63333247a", 463], "pics.js": ["bfc948624190", 6727], "speech.js": ["6e6f8b4f6ce7", 4252], "style.css": ["bdd7d310031a", 16567]};
const STORE = 'mynu-files', scope = self.registration.scope;
const key = rel => new URL(rel + '?h=' + FILES[rel][0], scope).href;
const tell = async m => (await clients.matchAll({includeUncontrolled: true})).forEach(c => c.postMessage(m));
const digest = async buf => [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 12);
async function save(progress, lanes = 3) {
  const store = await caches.open(STORE), todo = Object.keys(FILES), total = Object.values(FILES).reduce((a, f) => a + f[1], 0) || 1;
  let done = 0, failed = false;
  const one = async () => {
    for (let rel; !failed && (rel = todo.shift());) {
      if (!await store.match(key(rel))) {
        // The hash in the address avoids an old copy from a cache on the way.
        const r = await fetch(new URL(rel + '?v=' + FILES[rel][0], scope), {cache: 'no-cache'});
        if (!r.ok) throw new Error(rel + ' ' + r.status);
        const buf = await r.arrayBuffer();
        // Never keep a file from another version. Failing here means trying again later.
        if (await digest(buf) !== FILES[rel][0]) throw new Error(rel + ' is not the expected version');
        await store.put(key(rel), new Response(buf, {headers: {'content-type': r.headers.get('content-type') || 'application/octet-stream'}}));
      }
      done += FILES[rel][1];
      if (!failed) progress(done / total);
    }
  };
  try { await Promise.all(Array.from({length: lanes}, one)); } catch (e) { failed = true; throw e; }
}
const part = p => tell({t: 'saving', part: p});
self.addEventListener('install', e => e.waitUntil(save(part)));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const store = await caches.open(STORE), keep = new Set(Object.keys(FILES).map(key));
  for (const r of await store.keys()) if (!keep.has(r.url)) await store.delete(r);
  await clients.claim();
  tell({t: 'saved'});
})()));
self.addEventListener('message', e => {
  if (e.data === 'update') self.skipWaiting();
  // The phone may have cleared some files. Fetch any that are missing.
  if (e.data === 'check') e.waitUntil(save(part).then(() => tell({t: 'saved'}), () => tell({t: 'unsaved'})));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), base = new URL(scope);
  if (e.request.method !== 'GET' || u.origin !== base.origin || !u.pathname.startsWith(base.pathname)) return;
  const rel = decodeURIComponent(u.pathname.slice(base.pathname.length)) || 'index.html';
  if (!FILES[rel]) return;
  e.respondWith((async () => (await (await caches.open(STORE)).match(key(rel))) || fetch(e.request))());
});

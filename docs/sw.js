// Saves every file on the phone, so the game opens with no connection (same approach as Code Bench).
// Files are stored under their content hash: a new version downloads only what changed,
// and a download that was cut off carries on where it stopped. build.py fills in FILES.
const FILES = {"about.js": ["37364392bda2", 7080], "app.js": ["4bd3248592ac", 100522], "config.js": ["3fe5ec17d38b", 142], "data.js": ["3ae425517c0d", 15889], "english.js": ["00a683d49c4d", 22928], "games.js": ["860b3bd3f66d", 33106], "garden.js": ["bf849e44abdd", 8173], "icon-180.png": ["4fe38b53d26a", 13862], "icon-192.png": ["3234b05673e9", 14329], "icon-512.png": ["04ea430e63b6", 25403], "icon-maskable-512.png": ["5ab207cfe3b3", 23060], "index.html": ["43dfb1da491a", 1888], "lang/en-up.js": ["7fcc25ac9e7d", 36511], "lang/en.js": ["aed7a5e6f1ae", 35775], "lang/hi-up.js": ["54b1410b62a3", 68343], "lang/hi.js": ["f37c66775fd1", 66872], "manifest.webmanifest": ["93d63333247a", 463], "move.js": ["dd839ecb6caf", 7676], "mystery.js": ["e142cee08f88", 21252], "older.js": ["d854c9377500", 40835], "pics.js": ["c138c2d4d9d4", 6639], "privacy.html": ["422e68ebe1d6", 6317], "regions.js": ["a96a3731801d", 7980], "shapes.js": ["80b69f5cd42b", 20902], "shop.js": ["6d288f3252e3", 9338], "speech.js": ["e4a874bc35f2", 14881], "style.css": ["0bb73c1be427", 30155], "support.html": ["09899cb47f9a", 2522], "voice/clips.js": ["d27ffea57e31", 5735], "voice/en.bin": ["865aeb291f9b", 664197], "voice/hi.bin": ["c0ee5e5edf91", 776784], "wordpower.js": ["0b27ae53719d", 55031]};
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

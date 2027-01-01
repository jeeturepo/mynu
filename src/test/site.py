"""Checks the website-only files (src/site/) in a built copy: the link preview WhatsApp and other apps show, the parents'
pages, hreflang, robots.txt and sitemap.xml, and that none of it reaches the phones' offline copy.
Run: python3 build.py --out /tmp/site --site && python3 test/site.py /tmp/site"""
import json, re, struct, sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlparse
site, HOME = Path(sys.argv[1]), 'https://mynu.in/'
problems = []
def bad(*a): problems.append(' '.join(map(str, a)))

class Page(HTMLParser):
    def __init__(self):
        super().__init__(); self.meta, self.links, self.alts, self.scripts, self.hrefs, self.imgs, self.lang, self.title, self._t = {}, {}, {}, [], [], [], None, '', False
    def handle_starttag(self, tag, a):
        a = dict(a)
        if tag == 'html': self.lang = a.get('lang')
        if tag == 'meta' and (a.get('property') or a.get('name')): self.meta.setdefault(a.get('property') or a.get('name'), a.get('content', ''))
        if tag == 'link' and a.get('rel') == 'alternate' and a.get('hreflang'): self.alts[a['hreflang']] = a['href']
        elif tag == 'link': self.links[a.get('rel')] = a.get('href')
        if tag == 'script': self.scripts.append(a.get('src'))
        if tag == 'a' and a.get('href'): self.hrefs.append(a['href'])
        if tag == 'img': self.imgs.append(a.get('src'))
        if tag == 'title': self._t = True
    def handle_endtag(self, tag):
        if tag == 'title': self._t = False
    def handle_data(self, d):
        if self._t: self.title += d

def jpeg_size(b):
    i = 2
    while i < len(b):
        if b[i] != 0xFF: return None
        m, n = b[i + 1], struct.unpack('>H', b[i + 2:i + 4])[0]
        if m in (0xC0, 0xC1, 0xC2): h, w = struct.unpack('>HH', b[i + 5:i + 9]); return w, h
        i += 2 + n

def file_for(url):
    """The built file a mynu.in address serves, as GitHub Pages does (a folder serves its index.html)."""
    u = urlparse(url)
    if u.scheme != 'https' or u.netloc != 'mynu.in': return None
    p = site / u.path.lstrip('/')
    return p / 'index.html' if u.path.endswith('/') else p

BANNED = [r'\bWHO\b', 'World Health', 'recommended by', 'approved by', 'endorsed', 'Credit Acceptance', r'<script[^>]+src=["\']?https?:', 'analytics.js', 'gtag', 'googletagmanager']
pages = {HOME: 'index.html', HOME + 'parents/': 'parents/index.html', HOME + 'parents/hi/': 'parents/hi/index.html',
         HOME + 'share/': 'share/index.html', HOME + 'share/hi/': 'share/hi/index.html'}
parsed = {}
for url, rel in pages.items():
    f = site / rel
    if not f.exists(): bad(rel, 'is missing'); continue
    html = f.read_text(); p = Page(); p.feed(html); parsed[url] = p
    for w in BANNED:
        if re.search(w, html): bad(rel, 'has', w)
    m = p.meta
    for k in ('description', 'og:type', 'og:site_name', 'og:title', 'og:description', 'og:url', 'og:image', 'og:image:width', 'og:image:height', 'og:image:alt', 'twitter:card'):
        if not m.get(k): bad(rel, 'has no', k)
    if 'noindex' in m.get('robots', ''): bad(rel, 'asks search engines not to list it')
    if p.links.get('canonical') != url or m.get('og:url') != url: bad(rel, 'canonical/og:url should be', url)
    if not 20 <= len(p.title.strip()) <= 75: bad(rel, 'title length', len(p.title.strip()), p.title)
    if not 70 <= len(m.get('description', '')) <= 220: bad(rel, 'description length', len(m.get('description', '')))
    if len(m.get('og:title', '')) > 70: bad(rel, 'og:title is long for WhatsApp', len(m['og:title']))
    if len(m.get('og:description', '')) > 160: bad(rel, 'og:description is long', len(m['og:description']))
    if m.get('twitter:card') != 'summary_large_image': bad(rel, 'twitter:card')
    img = file_for(m.get('og:image', ''))
    if not img or not img.exists(): bad(rel, 'og:image is not a built https://mynu.in/ file:', m.get('og:image')); continue
    b = img.read_bytes(); size = jpeg_size(b)
    if size != (1200, 630) or (m['og:image:width'], m['og:image:height']) != ('1200', '630'): bad(rel, 'og:image should be 1200x630, is', size)
    if len(b) > 300_000: bad(rel, 'og:image is over 300 KB (WhatsApp may skip it):', len(b))
    for src in p.scripts:
        if src and urlparse(src).scheme: bad(rel, 'loads a script from elsewhere:', src)
    if rel.startswith('parents/') and p.scripts: bad(rel, 'parents pages should have no scripts')
    if rel.startswith('share/') and [x for x in p.scripts if x not in ('share.js', '../share.js')]: bad(rel, 'share pages load only share.js:', p.scripts)
    for h in p.hrefs + p.imgs:   # every link on the site's own pages goes somewhere that exists
        if h.startswith(('mailto:', 'https://', 'http://')): continue
        t = urlparse(urljoin(url, h))
        if not file_for(f'https://mynu.in{t.path}').exists(): bad(rel, 'link to nowhere:', h)

# hreflang: each parents page names both languages and x-default, and both pages agree
for sec in ('parents', 'share'):
    a, b = parsed.get(HOME + sec + '/'), parsed.get(HOME + sec + '/hi/')
    want = {'en': HOME + sec + '/', 'hi': HOME + sec + '/hi/', 'x-default': HOME + sec + '/'}
    for p, name in ((a, sec), (b, sec + '/hi')):
        if p and p.alts != want: bad(name, 'hreflang', p.alts)
    if a and a.lang != 'en': bad(sec, 'lang', a.lang)
    if b and b.lang != 'hi': bad(sec + '/hi: lang', b.lang)
    if b and not re.search('[\u0900-\u097F]', b.meta.get('og:title', '')): bad(sec + '/hi: og:title is not in Hindi')
# the share pages: videos load only when played, and every wa.me link carries only the plain address
for rel in ('share/index.html', 'share/hi/index.html'):
    h = (site / rel).read_text() if (site / rel).exists() else ''
    for v in re.findall(r'<video[^>]*>', h):
        if 'preload="none"' not in v: bad(rel, 'a video loads before it is played:', v)
    for w in re.findall(r'href="(https://wa\.me/[^"]*)"', h):
        from urllib.parse import unquote
        t = unquote(w.split('text=', 1)[1]) if 'text=' in w else ''
        if 'mynu.in' not in t or re.search(r'utm_|\?ref=|fbclid', t): bad(rel, 'WhatsApp link without a plain mynu.in address:', t[:60])
    for v in re.findall(r'<source src="([^"]+)"', h):
        if not (site / Path(rel).parent / v).resolve().exists(): bad(rel, 'video file missing:', v)
    for img in re.findall(r'<img [^>]*>', h):
        if 'icon-192' not in img and 'loading="lazy"' not in img: bad(rel, 'picture not lazy-loaded:', img[:80])

robots = (site / 'robots.txt').read_text() if (site / 'robots.txt').exists() else ''
if 'Sitemap: https://mynu.in/sitemap.xml' not in robots or re.search(r'Disallow:\s*/\s*$', robots, re.M): bad('robots.txt', robots)
sm = (site / 'sitemap.xml').read_text() if (site / 'sitemap.xml').exists() else ''
locs = re.findall(r'<loc>(.*?)</loc>', sm)
if set(pages) - set(locs): bad('sitemap.xml misses', set(pages) - set(locs))
for u in locs + re.findall(r'href="(.*?)"', sm):
    f = file_for(u)
    if not f or not f.exists(): bad('sitemap.xml names a page that is not built:', u)

# none of the website-only files reach the phones' offline copy (sw.js), so the game's download stays the same
files = json.loads(re.search(r'const FILES = (\{.*?\});', (site / 'sw.js').read_text()).group(1))
for f in files:
    if f.startswith(('parents/', 'share/')) or f in ('robots.txt', 'sitemap.xml'): bad('sw.js saves a website-only file for offline:', f)
for f in ('share/mynu-status-pictures.zip', 'share/flyers/flyer-hi-a4.pdf', 'share/status/en-1-home.png', 'share/share.js'):
    if not (site / f).exists(): bad('missing', f)
if 'index.html' not in files: bad('sw.js no longer saves index.html')

print('\n'.join(problems) or f'Site check passed: {len(pages)} pages, previews, hreflang, robots.txt, sitemap.xml, nothing extra for offline')
sys.exit(1 if problems else 0)

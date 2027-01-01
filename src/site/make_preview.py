"""Makes the two 1200x630 link preview pictures for mynu.in (the picture WhatsApp, Facebook, X, iMessage and Telegram show
with a link): share/mynu-preview.jpg (English, with a Hindi line) and share/mynu-preview-hi.jpg (Hindi).
Run: python3 make_preview.py SHOTS_DIR ../shell/icon-512.png share
SHOTS_DIR holds the phone store screenshots android-1-home.png and android-6-hindi.png (1080x2160, made by app/store/shots.cjs).
Needs Pillow with raqm (for Hindi letters) and the Noto Sans and Noto Sans Devanagari fonts (Ubuntu: fonts-noto-core)."""
import re, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter
shots, icon_path, out = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
W, H = 1200, 630
SKY, GROUND, INK, SUB, GREEN_DARK = (191, 232, 255), (58, 166, 106), (29, 43, 51), (52, 70, 80), (31, 107, 69)
NS = '/usr/share/fonts/truetype/noto/'
def font(name, size): return ImageFont.truetype(NS + name, size, layout_engine=ImageFont.Layout.RAQM)
def phone(name, h, angle):
    im = Image.open(shots / name).convert('RGBA').crop((90, 426, 990, 2076))
    im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
    mask = Image.new('L', im.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, im.width - 1, im.height - 1), radius=round(h * .06), fill=255)
    im.putalpha(mask)
    return im.rotate(angle, resample=Image.BICUBIC, expand=True)
DEV = re.compile(r'([\u0900-\u097F][\u0900-\u097F\s]*[\u0900-\u097F]|[\u0900-\u097F])')
def runs(text, size, bold=True):
    """Splits text into Devanagari and Latin runs, each with its own Noto font (neither font has the other's letters)."""
    lat, dev = font('NotoSans-Bold.ttf' if bold else 'NotoSans-Regular.ttf', size), font('NotoSansDevanagari-Bold.ttf', size)
    return [(p, dev if DEV.fullmatch(p) else lat) for p in DEV.split(text) if p]
def width(d, text, size): return sum(d.textlength(p, font=f) for p, f in runs(text, size))
def draw(d, x, base, text, size, fill):
    for p, f in runs(text, size): d.text((x, base), p, font=f, fill=fill, anchor='ls'); x += d.textlength(p, font=f)
def centred(d, base, text, size, fill):
    w = width(d, text, size); draw(d, (W - w) / 2, base, text, size, fill); return w
def make(lang, fname):
    img = Image.new('RGBA', (W, H), SKY)
    d = ImageDraw.Draw(img)
    d.ellipse((-200, 530, W + 200, 1000), fill=GROUND)  # the garden's hill
    left, right = ('android-1-home.png', 'android-6-hindi.png')
    for name, x, ang in ((left, -140, 7), (right, W - 210, -7)):
        p = phone(name, 580, ang)
        sh = Image.new('RGBA', p.size, (0, 0, 0, 0)); sh.putalpha(p.getchannel('A').point(lambda a: a * 0.22)); sh = sh.filter(ImageFilter.GaussianBlur(10))
        img.alpha_composite(sh, (x + 6, 70 + 10)); img.alpha_composite(p, (x, 70))
    d = ImageDraw.Draw(img)
    ic = Image.open(icon_path).convert('RGBA').resize((150, 150), Image.LANCZOS)
    m = Image.new('L', (150, 150), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, 149, 149), radius=34, fill=255); ic.putalpha(m)
    img.alpha_composite(ic, ((W - 150) // 2, 44))
    if lang == 'en':
        title, tsize, lines = "Mynu's Garden", 78, [("Free games for ages 1½ to 13", 38), ("बच्चों के लिए मुफ़्त सीखने वाले खेल", 36)]
        chips = ["English + हिंदी", "Works offline", "No ads"]
    else:
        title, tsize, lines = 'मैनू का बगीचा', 76, [('डेढ़ से 13 साल के बच्चों के लिए मुफ़्त खेल', 36), ('Free games in Hindi and English', 32)]
        chips = ['हिंदी + English', 'बिना इंटरनेट भी', 'बिना विज्ञापन']
    # every line stays inside the centre square (x 300 to 900) that some apps crop the picture to
    for t, z in [(title, tsize)] + lines: assert width(d, t, z) <= 590, (t, width(d, t, z))
    base = 280
    centred(d, base, title, tsize, INK); base += 60
    for t, z in lines: centred(d, base, t, z, SUB); base += 52
    ws = [width(d, c, 27) + 30 for c in chips]; gap = 8; x = (W - sum(ws) - gap * (len(ws) - 1)) / 2; y = base - 6
    assert sum(ws) + gap * 2 <= 596, sum(ws)
    for c, w in zip(chips, ws):
        d.rounded_rectangle((x, y, x + w, y + 50), radius=25, fill=(255, 253, 247), outline=(58, 166, 106), width=3)
        draw(d, x + 15, y + 35, c, 27, GREEN_DARK); x += w + gap
    centred(d, 604, 'mynu.in', 34, (255, 255, 255))
    img.convert('RGB').save(out / fname, quality=86, optimize=True, progressive=True)
    print(fname, (out / fname).stat().st_size // 1024, 'KB')
make('en', 'mynu-preview.jpg'); make('hi', 'mynu-preview-hi.jpg')

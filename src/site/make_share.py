"""Writes mynu.in/share/ (English) and mynu.in/share/hi/ (Hindi) from the WhatsApp launch kit's messages.
Run: python3 make_share.py MESSAGES_MD   (the kit's messages.md: sections 1 to 3 are the forwards, section 5 the Status captions)
The Status pictures and flyers are already in share/ (see the file names below). The four promo videos are in share/videos/
with a .jpg poster each (a frame from 26 s, 540 px wide); --no-videos leaves the video card out. Section 4 (the developer's own
first message) is left out on purpose: it is written in his voice."""
import html, re, sys, urllib.parse
from pathlib import Path
here = Path(__file__).parent
md = Path(sys.argv[1]).read_text()
WITH_VIDEOS = '--no-videos' not in sys.argv  # the video card (the four re-cut promo videos and their posters are in share/videos/)
secs = {m.group(1): m.group(2) for m in re.finditer(r'^## (\d)\. [^\n]*\n(.*?)(?=^## \d\.|\Z)', md, re.M | re.S)}
def msgs(sec):
    out = {}
    for m in re.finditer(r'^### ([^\n]+)\n(.*?)(?=^### |^---|\Z)', secs[sec], re.M | re.S):
        out[m.group(1).strip()] = m.group(2).strip()
    return out
parents, school, society = msgs('1'), msgs('2'), msgs('3')
caps = dict(re.findall(r'^- (Picture \d \((?:English|Hindi)\)): (.+)$', secs['5'], re.M))
assert len(parents) == 6 and len(school) == 3 and len(society) == 3 and len(caps) == 4, (parents.keys(), school.keys(), caps)
for t in list(parents.values()) + list(school.values()) + list(society.values()) + list(caps.values()):
    assert 'https://mynu.in' in t and not re.search(r'WHO|doctor recommended|utm_', t), t
e = html.escape
wa = lambda t: 'https://wa.me/?text=' + urllib.parse.quote(t, safe='')
VTEXT = {'english': "Mynu's Garden, a free learning game for children: https://mynu.in/", 'hindi': 'मैनू का बगीचा, बच्चों के लिए मुफ़्त सीखने वाला खेल: https://mynu.in/'}
VIDEOS = [('hindi', 'mynu-promo-hindi-30s'), ('hindi', 'mynu-promo-hindi-30s-male-voice'), ('english', 'mynu-promo-english-30s'), ('english', 'mynu-promo-english-30s-male-voice')]
ALT = {'en': ["Status picture: Mynu's Garden home screen, phone time that teaches maths and reading", 'Status picture: the Rupee shop game', 'Status picture: reading a Hindi story', 'Status picture: reading English, one step at a time', 'Status picture: stars grow a garden', 'Status picture: playtime ends by itself, Mynu asleep'],
       'hi': ['स्टेटस तस्वीर: मैनू के बगीचे की होम स्क्रीन', 'स्टेटस तस्वीर: रुपयों की दुकान वाला खेल', 'स्टेटस तस्वीर: हिंदी कहानी पढ़ना', 'स्टेटस तस्वीर: अंग्रेज़ी पढ़ना', 'स्टेटस तस्वीर: तारों से बगीचा', 'स्टेटस तस्वीर: खेल अपने आप रुकता है, मैनू सो रही है']}
STATUS = ['1-home', '2-rupeeshop', '3-hindi-L4', '4-english-L4', '5-garden', '6-rest']
FLYERS = [('en', 'flyer-en'), ('hi', 'flyer-hi'), ('en-hi', 'flyer-en-hi')]

W = {
 'en': dict(title="Share Mynu's Garden: free videos, WhatsApp Status pictures and flyers",
   desc="Free 30-second videos, WhatsApp Status pictures, printable flyers and ready messages in English and Hindi, to tell other families about Mynu's Garden.",
   ogt="Share Mynu's Garden with other families", ogd="30-second videos, WhatsApp Status pictures, flyers and ready messages, in English and Hindi. Free to share.",
   back='← The game', other='हिंदी में पढ़ें', h1="Share Mynu's Garden", sub='Status pictures, flyers and messages, free to share', subv='Videos, Status pictures, flyers and messages, free to share',
   intro='Everything here is free to download and pass on. It all points to mynu.in and nothing else: no tracking links, no sign-up. Please share where tips are welcome, once per group.',
   parents="For parents: what Mynu teaches", vh='30-second videos', vp='Tap ▶ to watch. Send shares the video to WhatsApp; on some phones it sends the link instead.',
   vnames={'mynu-promo-hindi-30s': ('Hindi', "woman's voice"), 'mynu-promo-hindi-30s-male-voice': ('Hindi', "man's voice"), 'mynu-promo-english-30s': ('English', "woman's voice"), 'mynu-promo-english-30s-male-voice': ('English', "man's voice")},
   send='Send', save='Download', sending='Preparing…', again='Ready: tap Send again', saved='Saved: attach it in WhatsApp', failed="Couldn't load: tap Download", 
   sh='WhatsApp Status pictures', sp='Six pictures in each language, made for WhatsApp Status. Post them in order on the same day, with a caption on the first and the last.',
   seten='English set', sethi='Hindi set', capfirst='Caption for picture 1', showset={'hi': 'Show the Hindi set (6 pictures) · हिंदी', 'en': ''}, caplast='Caption for picture 6', all='Download all 12 (zip, 3 MB)',
   pnames=['Home screen', 'Rupee shop', 'Reading Hindi', 'Reading English', 'The garden', 'Time to rest'],
   fh='Printable flyers', fp='For a school notice board, a clinic, a society office or a class. Each has a QR code for mynu.in.',
   falt='Flyer in %s, with a QR code for mynu.in', fnames={'en': 'English', 'hi': 'Hindi', 'en-hi': 'English and Hindi (two pages)'}, a4='A4 PDF', letter='US Letter PDF',
   mh='Messages to forward', mp='Written as a tip from one parent to others. Copy one, or send it straight to WhatsApp and pick the group.',
   g1='Parent groups (family, friends, office)', g2='School class groups', g2note='Class groups often have strict rules. Post only where such tips are welcome, or ask the class representative to post it.', g3='Apartment and society groups',
   langs=[('English', 'English'), ('Hindi', 'हिंदी'), ('Hinglish', 'Hinglish')], short='short', long='long', copy='Copy', copied='Copied', wa='Send on WhatsApp',
   foot='Questions or ideas? Write to', privacy='Privacy', help='Help'),
 'hi': dict(title='मैनू का बगीचा शेयर करें: वीडियो, WhatsApp स्टेटस की तस्वीरें और पर्चे',
   desc='मैनू का बगीचा दूसरे परिवारों तक पहुँचाने के लिए मुफ़्त वीडियो, WhatsApp स्टेटस की तस्वीरें, प्रिंट करने के लिए पर्चे और तैयार संदेश, हिंदी और अंग्रेज़ी में।',
   ogt='मैनू का बगीचा दूसरे परिवारों से शेयर करें', ogd='30 सेकंड के वीडियो, WhatsApp स्टेटस की तस्वीरें, पर्चे और तैयार संदेश, हिंदी और अंग्रेज़ी में। मुफ़्त।',
   back='← खेल पर जाएँ', other='Read in English', h1='मैनू का बगीचा शेयर करें', sub='स्टेटस की तस्वीरें, पर्चे और संदेश, सब मुफ़्त', subv='वीडियो, स्टेटस की तस्वीरें, पर्चे और संदेश, सब मुफ़्त',
   intro='यहाँ की हर चीज़ मुफ़्त है, डाउनलोड करें और आगे भेजें। सब कुछ सिर्फ़ mynu.in पर ले जाता है: कोई ट्रैकिंग लिंक नहीं, कोई साइन-अप नहीं। जहाँ ऐसी बातें पसंद की जाती हों, वहीं भेजें, हर ग्रुप में एक बार।',
   parents='अभिभावकों के लिए: मैनू क्या सिखाती है', vh='30 सेकंड के वीडियो', vp='देखने के लिए ▶ दबाएँ। "भेजें" से वीडियो WhatsApp पर जाता है; कुछ फ़ोन पर सिर्फ़ लिंक जाता है।',
   vnames={'mynu-promo-hindi-30s': ('हिंदी', 'महिला की आवाज़'), 'mynu-promo-hindi-30s-male-voice': ('हिंदी', 'पुरुष की आवाज़'), 'mynu-promo-english-30s': ('अंग्रेज़ी', 'महिला की आवाज़'), 'mynu-promo-english-30s-male-voice': ('अंग्रेज़ी', 'पुरुष की आवाज़')},
   send='भेजें', save='डाउनलोड', sending='तैयार हो रहा है…', again='तैयार है: "भेजें" फिर दबाएँ', saved='सेव हो गया: WhatsApp में जोड़ें', failed='लोड नहीं हुआ: डाउनलोड दबाएँ', 
   sh='WhatsApp स्टेटस की तस्वीरें', sp='हर भाषा में छह तस्वीरें, WhatsApp स्टेटस के लिए। इन्हें एक ही दिन, क्रम से लगाएँ, पहली और आख़िरी तस्वीर पर कैप्शन के साथ।',
   seten='अंग्रेज़ी वाली तस्वीरें', sethi='हिंदी वाली तस्वीरें', capfirst='पहली तस्वीर का कैप्शन', showset={'en': 'अंग्रेज़ी वाली 6 तस्वीरें दिखाएँ', 'hi': ''}, caplast='छठी तस्वीर का कैप्शन', all='सभी 12 डाउनलोड करें (zip, 3 MB)',
   pnames=['होम स्क्रीन', 'रुपयों की दुकान', 'हिंदी पढ़ना', 'अंग्रेज़ी पढ़ना', 'बगीचा', 'आराम का समय'],
   fh='प्रिंट करने के लिए पर्चे', fp='स्कूल के नोटिस बोर्ड, क्लिनिक, सोसाइटी ऑफ़िस या कक्षा के लिए। हर पर्चे पर mynu.in का QR कोड है।',
   falt='पर्चा: %s, mynu.in के QR कोड के साथ', fnames={'en': 'अंग्रेज़ी', 'hi': 'हिंदी', 'en-hi': 'अंग्रेज़ी और हिंदी (दो पन्ने)'}, a4='A4 PDF', letter='US Letter PDF',
   mh='फ़ॉरवर्ड करने के लिए संदेश', mp='एक अभिभावक की ओर से दूसरों को सलाह की तरह लिखे गए हैं। कोई संदेश कॉपी करें, या सीधे WhatsApp पर भेजकर ग्रुप चुनें।',
   g1='अभिभावकों के ग्रुप (परिवार, दोस्त, ऑफ़िस)', g2='स्कूल की कक्षा के ग्रुप', g2note='कक्षा के ग्रुप में अक्सर सख़्त नियम होते हैं। वहीं भेजें जहाँ ऐसी बातें पसंद की जाती हों, या क्लास रिप्रेज़ेंटेटिव से भेजने को कहें।', g3='अपार्टमेंट और सोसाइटी के ग्रुप',
   langs=[('Hindi', 'हिंदी'), ('Hinglish', 'Hinglish'), ('English', 'English')], short='छोटा', long='लंबा', copy='कॉपी करें', copied='कॉपी हो गया', wa='WhatsApp पर भेजें',
   foot='कोई सवाल या सुझाव? लिखें', privacy='निजता नीति', help='मदद (अंग्रेज़ी में)'),
}
STYLE = '''<style>
:root{color-scheme:light}
*{box-sizing:border-box}
body{margin:0;background:#bfe8ff;color:#21313a;font:17px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans","Noto Sans Devanagari",sans-serif;
  padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
main{max-width:880px;margin:0 auto;padding:12px 18px 40px}
a{color:#1f6b45}
nav{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:52px}
nav a{font-weight:700;padding:12px 4px}
.hero{text-align:center;padding:6px 0 0}
.hero img{width:80px;height:80px;border-radius:18px;box-shadow:0 3px 0 rgba(0,0,0,.1)}
h1{font-size:30px;line-height:1.2;margin:8px 0 4px}
h1 span{display:block;font-size:20px;font-weight:700;color:#1f6b45;margin-top:4px}
.lead{max-width:36em;margin:10px auto}
.jump{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;list-style:none;padding:0;margin:12px 0 4px}
.jump a{display:inline-block;background:#fffdf7;border:2px solid #3aa66a;border-radius:999px;padding:10px 14px;font-weight:700;text-decoration:none;font-size:15px}
.card{background:#fffdf7;border-radius:20px;padding:6px 18px 16px;margin:16px 0;box-shadow:0 3px 0 rgba(0,0,0,.08)}
h2{font-size:22px;line-height:1.25;margin:16px 0 6px;color:#1f6b45}
h3{font-size:18px;margin:16px 0 6px}
.grid{display:flex;flex-wrap:wrap;gap:14px;margin:8px 0}
.grid>figure{flex:1 1 150px;max-width:calc(50% - 7px)}
@media (min-width:640px){.grid>figure{max-width:calc(33.3% - 10px)}.grid.v>figure{max-width:calc(25% - 11px)}}
figure{margin:0;background:#eef8f1;border-radius:16px;padding:8px;display:flex;flex-direction:column;gap:8px}
figure img,video{display:block;width:100%;height:auto;border-radius:10px;background:#d6ecdc}
video{aspect-ratio:9/16}
figcaption{font-weight:700;font-size:15px;line-height:1.3}
figcaption small{display:block;font-weight:400;color:#4d5d66}
.btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:auto}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 14px;border-radius:999px;font-weight:800;font-size:15px;text-decoration:none;border:2px solid #3aa66a;background:#fffdf7;color:#1f6b45;cursor:pointer;font-family:inherit}
.btn.go{background:#3aa66a;color:#fff;border-color:#3aa66a}
.btn:focus-visible,a:focus-visible{outline:3px solid #1d2b33;outline-offset:2px}
.msg{white-space:pre-wrap;font:inherit;font-size:16px;background:#f4f8f2;border-left:4px solid #3aa66a;border-radius:10px;padding:10px 12px;margin:6px 0 8px}
details{border-top:2px dashed #d9ead9;padding:6px 0}
summary{font-weight:700;cursor:pointer;display:block;padding:10px 0;list-style:none}
summary::-webkit-details-marker{display:none}
summary::after{content:"▸";float:right;padding-left:12px;color:#3aa66a;font-size:20px;line-height:1.2}
details[open]>summary::after{content:"▾"}
.grid figure .btns .btn{flex:1 1 100%}
.note{background:#eef8f1;border-radius:14px;padding:8px 12px;margin:8px 0;font-size:16px}
footer{text-align:center;font-size:15px;color:#4d5d66;margin-top:22px}
footer a{display:inline-block;padding:10px 6px}
</style>'''
def page(L):
    t = W[L]; en = L == 'en'; up = '../' if en else '../../'; base = '' if en else '../'
    canon = 'https://mynu.in/share/' + ('' if en else 'hi/')
    n = [0]
    def msgblock(label, text, open_=False, lang=''):
        n[0] += 1; i = f'm{n[0]}'
        la = f' lang="{lang}"' if lang else ''
        return f'''<details{' open' if open_ else ''}><summary>{e(label)}</summary>
<pre class="msg" id="{i}"{la}>{e(text)}</pre>
<div class="btns"><a class="btn" href="#{i}" data-copy="{i}" data-done="{e(t['copied'])}">{e(t['copy'])}</a><a class="btn go" href="{e(wa(text))}" target="_blank" rel="noopener noreferrer">{e(t['wa'])}</a></div></details>'''
    vids = sorted(VIDEOS, key=lambda v: (v[0] != ('english' if en else 'hindi')))
    vhtml = '\n'.join(f'''<figure><figcaption>{e(t['vnames'][f][0])}<small>{e(t['vnames'][f][1])} · {'30 s' if en else '30 सेकंड'} · 2.3 MB</small></figcaption>
<video controls preload="none" playsinline poster="{base}videos/{f}.jpg" aria-label="{e(' · '.join(t['vnames'][f]))}"><source src="{base}videos/{f}.mp4" type="video/mp4"></video>
<div class="btns"><a class="btn go" href="{e(wa(VTEXT[lang]))}" data-file="{base}videos/{f}.mp4" data-failed="{e(t['failed'])}" data-text="{e(VTEXT[lang])}" data-again="{e(t['again'])}" data-sending="{e(t['sending'])}" data-saved="{e(t['saved'])}" target="_blank" rel="noopener noreferrer">{e(t['send'])}</a><a class="btn" href="{base}videos/{f}.mp4" download>{e(t['save'])}</a></div></figure>''' for lang, f in vids)
    def sset(lc, folded=False):
        head = t['seten'] if lc == 'en' else t['sethi']; key = 'English' if lc == 'en' else 'Hindi'
        capt = {0: caps[f'Picture 1 ({key})'], 5: caps[f'Picture 6 ({key})']}
        figs = '\n'.join(f'''<figure><a href="{base}status/{lc}-{s}.png"><img src="{base}status/small/{lc}-{s}.jpg" width="360" height="640" loading="lazy" alt="{e(ALT[lc][k])}"></a>
<figcaption>{k + 1}. {e(t['pnames'][k])}</figcaption>
<div class="btns"><a class="btn go" href="{base}status/{lc}-{s}.png" data-file="{base}status/{lc}-{s}.png" data-text="{e(capt.get(k, ''))}" data-again="{e(t['again'])}" data-sending="{e(t['sending'])}" data-saved="{e(t['saved'])}" download>{e(t['send'])}</a><a class="btn" href="{base}status/{lc}-{s}.png" download>{e(t['save'])}</a></div></figure>''' for k, s in enumerate(STATUS))
        c1, c6 = caps[f'Picture 1 ({key})'], caps[f'Picture 6 ({key})']
        body = f'''<div class="grid">{figs}</div>
{msgblock(t['capfirst'], c1, False, lc)}
{msgblock(t['caplast'], c6, False, lc)}'''
        if folded: return f'<details class="set"><summary>{e(t["showset"][lc])}</summary>{body}</details>'
        return f'<h3>{e(head)}</h3>' + body
    sets = [sset('en'), sset('hi', True)] if en else [sset('hi'), sset('en', True)]
    fl = sorted(FLYERS, key=lambda x: {'en': 0, 'hi': 1, 'en-hi': 2}[x[0]] if en else {'hi': 0, 'en': 1, 'en-hi': 2}[x[0]])
    fhtml = '\n'.join(f'''<figure><a href="{base}flyers/{f}-a4.pdf"><img src="{base}flyers/small/{f}-a4.jpg" width="331" height="468" loading="lazy" alt="{e(t['falt'] % t['fnames'][lc])}"></a>
<figcaption>{e(t['fnames'][lc])}</figcaption>
<div class="btns"><a class="btn go" href="{base}flyers/{f}-a4.pdf" download>{e(t['a4'])}</a><a class="btn" href="{base}flyers/{f}-letter.pdf" download>{e(t['letter'])}</a></div></figure>''' for lc, f in fl)
    def group(title, d, note=''):
        parts = []
        for key, shown in t['langs']:
            for k, v in sorted(d.items(), key=lambda kv: 'long' in kv[0]):
                if k.split(',')[0].strip() == key:
                    size = k.split(',')[1].strip() if ',' in k else ''
                    parts.append((size != 'long', msgblock(shown + (' · ' + (t['short'] if size == 'short' else t['long']) if size else ''), v, False, 'hi' if key == 'Hindi' else 'en')))
        if parts: parts[0] = (parts[0][0], parts[0][1].replace('<details>', '<details open>', 1))  # the first message starts open
        if len(parts) > 1 and not parts[0][0]: parts[0], parts[1] = parts[1], parts[0]; parts[0] = (True, parts[0][1].replace('<details>', '<details open>', 1)); parts[1] = (False, parts[1][1].replace('<details open>', '<details>', 1))  # a short one first
        return f'<h3>{e(title)}</h3>' + (f'<p class="note">{e(note)}</p>' if note else '') + '\n'.join(p for _, p in parts)
    vcard = f'''<div class="card" id="videos">
<h2>{e(t['vh'])}</h2>
<p>{e(t['vp'])}</p>
<div class="grid v">
{vhtml}
</div>
</div>
''' if WITH_VIDEOS else ''
    return f'''<!DOCTYPE html>
<html lang="{L}">
<head>
<meta charset="utf-8">
<title>{e(t['title'])}</title>
<meta name="description" content="{e(t['desc'])}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; img-src 'self'; media-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'">
<meta name="theme-color" content="#3aa66a">
<link rel="canonical" href="{canon}">
<link rel="alternate" hreflang="en" href="https://mynu.in/share/">
<link rel="alternate" hreflang="hi" href="https://mynu.in/share/hi/">
<link rel="alternate" hreflang="x-default" href="https://mynu.in/share/">
<link rel="icon" href="{up}icon-192.png">
<link rel="apple-touch-icon" href="{up}icon-180.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="{e("Mynu's Garden" if en else 'मैनू का बगीचा')}">
<meta property="og:title" content="{e(t['ogt'])}">
<meta property="og:description" content="{e(t['ogd'])}">
<meta property="og:url" content="{canon}">
<meta property="og:image" content="https://mynu.in/share/mynu-preview{'' if en else '-hi'}.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{e("Mynu the mynah bird and two phone screens from Mynu's Garden" if en else 'मैना चिड़िया मैनू और मैनू के बगीचे की दो फ़ोन स्क्रीन')}">
<meta property="og:locale" content="{'en_IN' if en else 'hi_IN'}">
<meta property="og:locale:alternate" content="{'hi_IN' if en else 'en_IN'}">
<meta name="twitter:card" content="summary_large_image">
{STYLE}
</head>
<body>
<main>
<nav><a href="{up}">{e(t['back'])}</a><a href="{'hi/' if en else '../'}" hreflang="{'hi' if en else 'en'}" lang="{'hi' if en else 'en'}">{e(t['other'])}</a></nav>
<div class="hero">
<img src="{up}icon-192.png" alt="" width="80" height="80">
<h1>{e(t['h1'])} <span>{e(t['subv'] if WITH_VIDEOS else t['sub'])}</span></h1>
<p class="lead">{e(t['intro'])}</p>
<ul class="jump">{f'<li><a href="#videos">{e(t["vh"])}</a></li>' if WITH_VIDEOS else ''}<li><a href="#status">{e(t['sh'])}</a></li><li><a href="#flyers">{e(t['fh'])}</a></li><li><a href="#messages">{e(t['mh'])}</a></li></ul>
</div>

{vcard}
<div class="card" id="status">
<h2>{e(t['sh'])}</h2>
<p>{e(t['sp'])}</p>
<p><a class="btn" href="{base}mynu-status-pictures.zip" download>{e(t['all'])}</a></p>
{sets[0]}
{sets[1]}
</div>

<div class="card" id="flyers">
<h2>{e(t['fh'])}</h2>
<p>{e(t['fp'])}</p>
<div class="grid">
{fhtml}
</div>
</div>

<div class="card" id="messages">
<h2>{e(t['mh'])}</h2>
<p>{e(t['mp'])}</p>
{group(t['g1'], parents)}
{group(t['g2'], school, t['g2note'])}
{group(t['g3'], society)}
</div>

<footer>
<p><a href="{up}parents/{'' if en else 'hi/'}">{e(t['parents'])}</a></p>
<p>{e(t['foot'])} <!--email_off--><a href="mailto:mynu@jeetu.in">mynu@jeetu.in</a><!--/email_off--></p>
<p><a href="{up}privacy.html">{e(t['privacy'])}</a> · <a href="{up}support.html">{e(t['help'])}</a></p>
</footer>
</main>
<script src="{base}share.js"></script>
</body>
</html>
'''
(here / 'share' / 'index.html').write_text(page('en'))
(here / 'share' / 'hi').mkdir(exist_ok=True)
(here / 'share' / 'hi' / 'index.html').write_text(page('hi'))
print('wrote share/index.html and share/hi/index.html')

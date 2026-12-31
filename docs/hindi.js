// Hindi ladder (हिंदी की सीढ़ी): reading in Hindi, taught at the right level, the same way as the English ladder (english.js).
// A short check finds the child's step first: Letters (अक्षर), Words (शब्द), Sentences (वाक्य), Stories (कहानी). The climbing rules are app.js's, as for English.
// The Hindi on screen is always Hindi and is spoken with the Hindi voice (read: 'hi'); the instructions follow the child's language.
// In "For you" from age 5 for children whose language is Hindi; other children find it under More games (langs).
{
const {pic, shuffle, pick, fill} = GAME_HELPERS;
const rnd = n => Math.floor(Math.random() * n);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const HI = () => LANGS.hi;
// Every word of a sentence is a button: tap it to hear it (read-along, in practice only; app.js turns it off during the check)
const readable = text => `<p class="read" lang="hi">${text.split(/(\s+)/).map(w => /\s/.test(w) ? w : `<button class="rw" data-w="${esc(w.replace(/[।,.!?]/g, ''))}">${esc(w)}</button>`).join('')}</p>`;
const opt = (html, ok, label, cls = 'txt') => ({html, ok, label, cls});
// The child's own language is Hindi (in the game, ctx() gives the child; the tests give the language)
const native = c => (c.kid ? c.kid.lang : c.lang?.name === HI().name ? 'hi' : 'en') === 'hi';
// Questions that are only heard need a Hindi voice on the phone; without one, only questions that are read are asked
const canHear = c => c.canHear ?? (typeof Voice === 'undefined' || !Voice.has || Voice.has(HI().voice));
// A big 🔊 fills the middle of a question that is only heard; tapping it says it again (app.js)
const hearBig = c => `<div class="show one"><button class="hearit" aria-label="${esc(c.t.hin.hearAgain)}">🔊</button></div>`;

// Words that a picture shows clearly: [picture id, aksharas]. The word is the aksharas joined, and matches lang/hi.js.
// Three lists: without matras, with matras, then with a joined letter (ल्ल, त्त, र्स ...) or four aksharas. Left out: जल and फल (their pictures are the same as पानी and सेब), मटर (no picture on older phones),
// मगर (also means "but"), गुलाब (a फूल too), टोपी and घड़ी for watch (two pictures share the word).
const WORDS = [
  [['house', 'घ र'], ['tap', 'न ल'], ['bus', 'ब स'], ['pen', 'क ल म'], ['lotus', 'क म ल'], ['duck', 'ब त ख'], ['cup', 'क प']],
  [['mango', 'आ म'], ['peacock', 'मो र'], ['cow', 'गा य'], ['fish', 'म छ ली'], ['banana', 'के ला'], ['book', 'कि ता ब'],
   ['water', 'पा नी'], ['elephant', 'हा थी'], ['bear', 'भा लू'], ['parrot', 'तो ता'], ['lion', 'शे र'], ['horse', 'घो ड़ा'], ['goat', 'ब क री'],
   ['frog', 'में ढ क'], ['butterfly', 'ति त ली'], ['apple', 'से ब'], ['grapes', 'अं गू र'],
   ['carrot', 'गा ज र'], ['potato', 'आ लू'], ['boat', 'ना व'], ['car', 'का र'], ['kite', 'प तं ग'], ['ball', 'गें द'],
   ['umbrella', 'छा ता'], ['drum', 'ढो ल'], ['tree', 'पे ड़'], ['flower', 'फू ल'], ['sun', 'सू र ज'], ['moon', 'चाँ द'], ['star', 'ता रा'],
   ['clock', 'घ ड़ी'], ['shoe', 'जू ता'], ['milk', 'दू ध'], ['egg', 'अं डा'], ['bell', 'घं टी'], ['key', 'चा बी'],
   ['nose', 'ना क'], ['ear', 'का न'], ['hand', 'हा थ'], ['tooth', 'दाँ त'], ['monkey', 'बं द र'], ['camel', 'ऊँ ट'],
   ['soap', 'सा बु न'], ['boy', 'ल ड़ का'], ['roti', 'रो टी'], ['eye', 'आँ ख']],
  [['cat', 'बि ल्ली'], ['chair', 'कु र्सी'], ['dog', 'कु त्ता'], ['owl', 'उ ल्लू'], ['hen', 'मु र्गी'], ['balloon', 'गु ब्बा रा'],
   ['pigeon', 'क बू त र'], ['coconut', 'ना रि य ल'], ['tomato', 'ट मा ट र'], ['rabbit', 'ख र गो श']],
];
const word = ([, t]) => t.replace(/ /g, '');
const ALL = () => WORDS.flat().filter(([id]) => PIC_OK(id));
// Written words that look and sound alike, for "listen, then find the word". Never two that a phone's voice says the same way.
const ALIKE = [['कल', 'कम', 'नल', 'जल'], ['घर', 'पर', 'कर', 'हर'], ['बस', 'रस', 'बल', 'बन'], ['आम', 'नाम', 'काम', 'दाम'], ['मोर', 'ज़ोर', 'शोर', 'ओर'],
  ['गाय', 'चाय', 'गाल', 'गाना'], ['पानी', 'रानी', 'नानी', 'पान'], ['केला', 'मेला', 'ठेला', 'खेल'], ['दूध', 'दूर', 'धूप', 'सूप'], ['नाक', 'नाव', 'नाच', 'नाम'],
  ['हाथ', 'साथ', 'हाथी', 'रात'], ['सब', 'अब', 'जब', 'तब'], ['पल', 'फल', 'हल', 'दल'], ['मन', 'बन', 'तन', 'धन'], ['कमल', 'कलम', 'कमर', 'कमरा'],
  ['बाल', 'लाल', 'गाल', 'डाल'], ['पेड़', 'पेट', 'शेर', 'पेन'], ['सात', 'बात', 'रात', 'भात'], ['खाना', 'गाना', 'नाना', 'दाना'], ['माला', 'ताला', 'काला', 'जाला']];
// Letters a child can't tell apart by sound from a phone's voice, or that sound the same, are never offered together.
// For a child whose language isn't Hindi, the dental and retroflex त/ट, द/ड, ध/ढ are kept apart too.
const APART = [['अ', 'आ'], ['इ', 'ई'], ['उ', 'ऊ'], ['ए', 'ऐ'], ['ओ', 'औ'], ['श', 'स'], ['ब', 'व']], APART_NEW = [['त', 'ट'], ['द', 'ड'], ['ध', 'ढ']];
const apart = (a, b, c) => [...APART, ...(native(c) ? [] : APART_NEW)].some(p => p.includes(a) && p.includes(b));
// n wrong choices, none of them a sound-alike of the answer or of each other
const spread = (l, pool, alike, n = 2) => { const out = [l]; for (const x of shuffle(pool)) if (out.length <= n && !out.some(y => y === x || alike(x, y))) out.push(x); return out.slice(1); };
const others = (l, pool, c, n = 2) => spread(l, pool, (a, b) => apart(a, b, c), n);
// Matras on a consonant: का कि की कु कू के कै को कौ कं. Short and long i and u, e and ai, o and au sound alike from a phone's voice, so they are kept apart.
const CONS = ['क', 'ग', 'ज', 'त', 'द', 'न', 'प', 'ब', 'म', 'र', 'ल', 'स'], MATRA = ['ा', 'ि', 'ी', 'ु', 'ू', 'े', 'ै', 'ो', 'ौ', 'ं'];
const MATRA_APART = [['ि', 'ी'], ['ु', 'ू'], ['े', 'ै'], ['ो', 'ौ']];
// Building a word: an extra tile never differs from the word's own tiles only by a sound-alike (बि/बी, बु/बू, ख/ख़, के/कै ...)
const plain = t => t.normalize('NFD').replace(/\u093C/g, '').replace(/ी/g, 'ि').replace(/ू/g, 'ु').replace(/ै/g, 'े').replace(/ौ/g, 'ो')
  .replace(/ई/g, 'इ').replace(/ऊ/g, 'उ').replace(/ऐ/g, 'ए').replace(/औ/g, 'ओ');
// Sentences whose animal decides the picture
const ANIMAL = [['cow', 'गाय घास खाती है।'], ['fish', 'मछली पानी में तैरती है।'], ['dog', 'कुत्ता भौंकता है।'], ['cat', 'बिल्ली दूध पीती है।'],
  ['monkey', 'बंदर पेड़ पर चढ़ता है।'], ['peacock', 'मोर नाचता है।'], ['hen', 'मुर्गी अंडा देती है।'], ['frog', 'मेंढक कूदता है।'],
  ['elephant', 'हाथी की सूँड लंबी होती है।'], ['horse', 'घोड़ा तेज़ दौड़ता है।'], ['rabbit', 'खरगोश गाजर खाता है।'], ['camel', 'ऊँट रेगिस्तान में चलता है।'],
  ['owl', 'उल्लू रात में जागता है।'], ['butterfly', 'तितली फूल पर बैठती है।'], ['parrot', 'तोता मिट्ठू-मिट्ठू बोलता है।']];
// Sentences about a boy or a girl, where the thing they have decides the picture: [id, what they do, without the verb's ending].
// The verb agrees: लड़का पतंग उड़ाता है, लड़की पतंग उड़ाती है.
const PEOPLE = [['kite', 'पतंग उड़ा'], ['ball', 'गेंद से खेल'], ['book', 'किताब पढ़'], ['banana', 'केला खा'], ['milk', 'दूध पी'],
  ['bicycle', 'साइकिल चला'], ['drum', 'ढोल बजा'], ['apple', 'सेब खा'], ['bell', 'घंटी बजा']];
const WHO = [['boy', 'लड़का', 'ता'], ['girl', 'लड़की', 'ती']];
const person = () => { const w = WHO.filter(([id]) => PIC_OK(id)); return w.length ? pick(w) : WHO[0]; }; // a phone that can't draw 👧 shows the boy
const doing = ([, who, end], act) => `${who} ${act}${end} है।`;
// On or under: drawn as a stack, with no words in the pictures, so पर or के नीचे decides
const ON = {things: [['cat', 'बिल्ली'], ['dog', 'कुत्ता'], ['hen', 'मुर्गी'], ['ball', 'गेंद'], ['book', 'किताब'], ['frog', 'मेंढक'], ['duck', 'बतख']],
  places: [['bed', 'बिस्तर'], ['chair', 'कुर्सी'], ['box', 'डिब्बे'], ['tree', 'पेड़']]}; // डिब्बे: डिब्बा before पर and के नीचे
// Counting: the plural that follows a number
const MANY = {mango: 'आम', banana: 'केले', ball: 'गेंदें', kite: 'पतंगें', star: 'तारे', apple: 'सेब', egg: 'अंडे', flower: 'फूल', fish: 'मछलियाँ', balloon: 'गुब्बारे', duck: 'बतखें'};
const NUM = ['', '', 'दो', 'तीन', 'चार', 'पाँच'];
// Big or small: [id, word, feminine]
// Stories (कहानी) from everyday life across India, written in Hindi: {n: title, t: the story, q: [question, right answer, two wrong ones]}.
// Girls (girl: true) and boys in turn, doing the same kinds of things (a girl plays cricket, a boy shares his lunch, a father cooks).
// Each question asks about something the story says, and its three choices look alike (as many words, a postposition in all or none), so only reading finds the right one.
const STORIES = [
  {n: 'सिमरन का गुब्बारा', girl: true, t: 'आज रविवार है। सिमरन अपनी नानी के साथ बाज़ार जाती है। नानी हरी सब्ज़ियाँ और आलू ख़रीदती हैं। सिमरन के लिए वे एक लाल गुब्बारा भी लेती हैं। सिमरन बहुत ख़ुश होती है।',
    q: [['सिमरन किसके साथ बाज़ार जाती है?', 'नानी के साथ', 'पापा के साथ', 'दोस्त के साथ'], ['आज कौन-सा दिन है?', 'रविवार', 'सोमवार', 'शुक्रवार'], ['गुब्बारा किस रंग का है?', 'लाल', 'नीला', 'पीला']]},
  {n: 'अर्जुन की नाव', t: 'बाहर ज़ोर से बारिश हो रही है। अर्जुन काग़ज़ की नाव बनाता है। वह नाव को पानी में छोड़ता है। नाव तैरती हुई दूर चली जाती है। अर्जुन ख़ुश होकर ताली बजाता है।',
    q: [['अर्जुन क्या बनाता है?', 'काग़ज़ की नाव', 'काग़ज़ की पतंग', 'मिट्टी का घर'], ['अर्जुन नाव को कहाँ छोड़ता है?', 'पानी में', 'छत पर', 'बस्ते में'], ['आख़िर में अर्जुन क्या करता है?', 'ताली बजाता है', 'खाना खाता है', 'सो जाता है']]},
  {n: 'मीनाक्षी की रंगोली', girl: true, t: 'सुबह-सुबह मीनाक्षी जल्दी उठती है। वह माँ के साथ दरवाज़े के बाहर रंगोली बनाती है। मीनाक्षी उसमें सफ़ेद और पीला रंग भरती है। रंगोली के बीच में एक बड़ा फूल है। पड़ोस की दादी कहती हैं कि रंगोली बहुत सुंदर है।',
    q: [['मीनाक्षी रंगोली कहाँ बनाती है?', 'दरवाज़े के बाहर', 'खिड़की के पास', 'घर के अंदर'], ['मीनाक्षी कौन-से रंग भरती है?', 'सफ़ेद और पीला', 'लाल और नीला', 'हरा और काला'], ['रंगोली के बीच में क्या है?', 'एक बड़ा फूल', 'एक बड़ा मोर', 'एक बड़ा दीया']]},
  {n: 'इमरान का पराठा', t: 'इमरान के डिब्बे में आज आलू के पराठे हैं। उसका दोस्त रोहन अपना डिब्बा घर पर भूल गया है। इमरान अपना एक पराठा रोहन को देता है। दोनों साथ बैठकर खाते हैं। रोहन इमरान को शुक्रिया कहता है।',
    q: [['इमरान के डिब्बे में क्या है?', 'आलू के पराठे', 'दाल और चावल', 'इडली और चटनी'], ['रोहन अपना डिब्बा कहाँ भूल गया है?', 'घर पर', 'बस में', 'पार्क में'], ['इमरान रोहन को क्या देता है?', 'एक पराठा', 'एक पेंसिल', 'एक किताब']]},
  {n: 'हरप्रीत की गेंद', girl: true, t: 'हरप्रीत अपने दोस्तों के साथ गली में क्रिकेट खेलती है। वह गेंद को ज़ोर से मारती है। गेंद उड़कर एक पेड़ पर अटक जाती है। सब दोस्त ऊपर देखते हैं। हरप्रीत के पापा एक लंबे डंडे से गेंद उतार देते हैं।',
    q: [['हरप्रीत कहाँ क्रिकेट खेलती है?', 'गली में', 'छत पर', 'स्कूल में'], ['गेंद कहाँ अटक जाती है?', 'पेड़ पर', 'खिड़की में', 'छत पर'], ['गेंद कौन उतारता है?', 'हरप्रीत के पापा', 'हरप्रीत की दीदी', 'हरप्रीत का दोस्त']]},
  {n: 'जोसेफ़ समुद्र के किनारे', t: 'जोसेफ़ अपने दादा जी के साथ समुद्र के किनारे जाता है। वहाँ बहुत सारी नावें हैं। दादा जी उसके लिए एक नारियल लाते हैं। जोसेफ़ मीठा नारियल पानी पीता है। फिर वह रेत में एक घर बनाता है।',
    q: [['जोसेफ़ कहाँ जाता है?', 'समुद्र के किनारे', 'नदी के किनारे', 'झील के किनारे'], ['जोसेफ़ क्या पीता है?', 'नारियल पानी', 'नींबू पानी', 'ठंडा दूध'], ['जोसेफ़ रेत में क्या बनाता है?', 'एक घर', 'एक नाव', 'एक पेड़']]},
  {n: 'डोलमा और बर्फ़', girl: true, t: 'डोलमा पहाड़ों में रहती है। सर्दियों में वहाँ बहुत ठंड होती है। डोलमा लाल टोपी और गरम स्वेटर पहनती है। पापा उसके लिए गरम-गरम मोमो बनाते हैं। फिर डोलमा बाहर जाकर बर्फ़ का एक छोटा पुतला बनाती है।',
    q: [['डोलमा कहाँ रहती है?', 'पहाड़ों में', 'समुद्र के किनारे', 'रेगिस्तान में'], ['डोलमा की टोपी किस रंग की है?', 'लाल', 'हरी', 'काली'], ['पापा डोलमा के लिए क्या बनाते हैं?', 'मोमो', 'खीर', 'हलवा']]},
  {n: 'वेंकट का बीज', t: 'वेंकट एक गमले में बीज बोता है। वह गमले को खिड़की के पास धूप में रखता है। हर सुबह वह उसमें थोड़ा पानी डालता है। एक हफ़्ते बाद दो छोटी हरी पत्तियाँ निकलती हैं। वेंकट दौड़कर अपनी दीदी को पत्तियाँ दिखाता है।',
    q: [['वेंकट बीज कहाँ बोता है?', 'गमले में', 'डिब्बे में', 'बस्ते में'], ['वेंकट हर सुबह क्या करता है?', 'पानी डालता है', 'गाना गाता है', 'पतंग उड़ाता है'], ['वेंकट पत्तियाँ किसे दिखाता है?', 'अपनी दीदी को', 'अपने दादा को', 'अपनी टीचर को']]},
  {n: 'गौरी और बछड़ा', girl: true, t: 'गौरी गर्मी की छुट्टियों में गाँव जाती है। वहाँ उसके दादा जी की एक गाय है। गाय के साथ एक छोटा बछड़ा भी है। गौरी बछड़े को हरी घास खिलाती है। बछड़ा उसका हाथ चाटता है, तो गौरी हँस पड़ती है।',
    q: [['गौरी छुट्टियों में कहाँ जाती है?', 'गाँव', 'शहर', 'बाज़ार'], ['गाय किसकी है?', 'दादा जी की', 'नाना जी की', 'चाचा जी की'], ['गौरी बछड़े को क्या खिलाती है?', 'हरी घास', 'गरम रोटी', 'पका केला']]},
  {n: 'बिरसा मेले में', t: 'बिरसा अपने पापा के साथ मेले में जाता है। मेले में एक बहुत बड़ा झूला है। बिरसा झूले पर बैठकर ऊपर तक जाता है। फिर पापा उसके लिए एक बाँसुरी ख़रीदते हैं। घर लौटकर बिरसा बाँसुरी बजाता है।',
    q: [['बिरसा किसके साथ मेले में जाता है?', 'पापा के साथ', 'नानी के साथ', 'दोस्तों के साथ'], ['मेले में बिरसा किस पर बैठता है?', 'झूले पर', 'हाथी पर', 'घोड़े पर'], ['पापा क्या ख़रीदते हैं?', 'एक बाँसुरी', 'एक ढोल', 'एक गुब्बारा']]},
];
let row = [], lastN = 0; // in practice, the questions still to ask on the story being read, and the last question's place in its round
const recent = []; // stories read lately, so the same story doesn't come back close together
const freshStory = () => { const fresh = STORIES.filter(s => !recent.includes(s)), s = pick(fresh.length ? fresh : STORIES); recent.push(s); if (recent.length > 5) recent.shift(); return s; };
const SIZE = [['elephant', 'हाथी'], ['dog', 'कुत्ता'], ['cat', 'बिल्ली', 1], ['ball', 'गेंद', 1], ['tree', 'पेड़'], ['house', 'घर'], ['fish', 'मछली', 1]];

const levels = {
  // 1 Letters: hear a letter and find it, the first sound of a picture, then matras
  1(c) {
    const abc = HI().alphabet.filter(p => !p[2] && PIC_OK(p[1])), letters = HI().alphabet.map(p => p[0]).filter(l => l.length === 1);
    const kind = canHear(c) ? rnd(4) : 0; // with no Hindi voice, only the picture's first letter (the picture says what to find)
    if (kind === 0) {
      const [l, id] = pick(abc), w = HI().words[id];
      return {text: c.t.hin.firstSound, sayEn: w, show: `<div class="show one">${pic(id)}</div>`, cols: 3, right: HI().letterSay(l, w), rightEn: true,
        choices: shuffle([l, ...others(l, abc.map(p => p[0]), c)]).map(x => opt(x, x === l, x))};
    }
    if (kind === 1) {
      const l = pick(letters);
      return {text: c.t.hin.hearLetter, sayEn: l, show: hearBig(c), cols: 3, right: l, rightEn: true, choices: shuffle([l, ...others(l, letters, c)]).map(x => opt(x, x === l, x))};
    }
    const k = pick(CONS), m = pick(MATRA), s = k + m;
    const rest = spread(m, MATRA, (a, b) => MATRA_APART.some(p => p.includes(a) && p.includes(b))).map(x => k + x);
    return {text: c.t.hin.hearLetter, sayEn: s, show: hearBig(c), cols: 3, right: s, rightEn: true, choices: shuffle([s, ...rest]).map(x => opt(x, x === s, x))};
  },
  // 2 Words: read a word and find its picture, hear a word and find it among look-alikes, or build it from akshara tiles
  2(c) {
    const list = WORDS[pick([0, 0, 1, 1, 2])].filter(([id]) => PIC_OK(id)); // joined letters and long words less often
    const hear = canHear(c);
    if (!c.placing && hear && rnd(4) === 0) {
      const e = pick(ALL()), t = e[1].split(' '), pool = [...new Set(ALL().flatMap(x => x[1].split(' ')))].filter(x => !t.some(y => plain(y) === plain(x)));
      return {kind: 'build', en: true, text: c.t.hin.build, sayEn: word(e), show: `<div class="show one">${pic(e[0])}</div>`, target: t, tiles: shuffle([...t, ...shuffle(pool).slice(0, 2)]), right: word(e), rightEn: true};
    }
    if (!hear || rnd(3)) {
      // three pictures that are all different, with different words
      const picks = []; for (const e of shuffle(list.length >= 3 ? list : ALL())) if (picks.length < 3 && !picks.some(p => PIC[p[0]] === PIC[e[0]] || word(p) === word(e))) picks.push(e);
      const [e] = picks;
      return {text: c.t.hin.readPick, show: `<div class="eword">${readable(word(e))}</div>`, cols: 3, right: word(e), rightEn: true,
        choices: shuffle(picks).map(x => ({html: pic(x[0]), ok: x === e, label: word(x)}))};
    }
    const g = pick(ALIKE), [w, ...rest] = shuffle(g);
    return {text: c.t.hin.hearPick, sayEn: w, cols: 2, right: w, rightEn: true, choices: shuffle([w, ...rest.slice(0, 3)]).map(x => opt(esc(x), x === w, x))};
  },
  // 3 Sentences: read a short sentence and find the picture that matches it. "Read to me" appears after a first miss (story).
  3(c) {
    // during the check only sentences that need two words read (on or under, big or small), so reading one word never places a child at Sentences
    const kind = c.placing ? 2 + rnd(2) : rnd(5);
    if (kind === 0) {
      const all = shuffle(ANIMAL.filter(([id]) => PIC_OK(id))).slice(0, 3), [[, s]] = all;
      return {text: c.t.hin.readSentence, show: readable(s), story: s, readToMe: c.t.hin.readToMe, cols: 3, right: s, rightEn: true, choices: shuffle(all.map(([id], i) => ({html: pic(id), ok: i === 0, label: HI().words[id]})))};
    }
    if (kind === 1 && PIC_OK('boy')) {
      const p = person(), all = shuffle(PEOPLE.filter(([id]) => PIC_OK(id))).slice(0, 3), s = doing(p, all[0][1]);
      return {text: c.t.hin.readSentence, show: readable(s), story: s, readToMe: c.t.hin.readToMe, cols: 3, right: s, rightEn: true,
        choices: shuffle(all.map(([id], i) => ({html: `<span class="grp">${pic(p[0])}${pic(id)}</span>`, ok: i === 0, label: HI().words[id], cls: 'grp-choice'})))};
    }
    if (kind === 2) {
      const things = shuffle(ON.things.filter(([id]) => PIC_OK(id))), [b] = shuffle(ON.places.filter(([id]) => PIC_OK(id))), [a, a2] = things, under = rnd(2);
      const s = `${a[1]} ${b[1]} ${under ? 'के नीचे' : 'पर'} है।`;
      const stack = (x, below) => `<span class="stack">${below ? `<i>${PIC[b[0]]}</i><i>${PIC[x]}</i>` : `<i>${PIC[x]}</i><i>${PIC[b[0]]}</i>`}</span>`;
      return {text: c.t.hin.readSentence, show: readable(s), story: s, readToMe: c.t.hin.readToMe, cols: 3, right: s, rightEn: true,
        choices: shuffle([[a, under], [a, !under], [a2, under]].map(([x, u], i) => ({html: stack(x[0], u), ok: i === 0, label: `${x[1]} ${u ? 'नीचे' : 'ऊपर'}`, cls: 'pairs'})))};
    }
    if (kind === 3) {
      const adj = (x, b) => x[2] ? (b ? 'बड़ी' : 'छोटी') : (b ? 'बड़ा' : 'छोटा');
      const [a, a2] = shuffle(SIZE.filter(([id]) => PIC_OK(id))), big = rnd(2), s = `${a[1]} ${adj(a, big)} है।`;
      const size = (id, b) => `<span class="pic ${b ? 'huge' : 'tiny'}">${PIC[id]}</span>`;
      return {text: c.t.hin.readSentence, show: readable(s), story: s, readToMe: c.t.hin.readToMe, cols: 3, right: s, rightEn: true,
        choices: shuffle([[a, big], [a, !big], [a2, big]].map(([x, b], i) => ({html: size(x[0], b), ok: i === 0, label: `${x[1]} ${adj(x, b)}`})))};
    }
    const id = pick(Object.keys(MANY).filter(PIC_OK)), n = 2 + rnd(4), s = rnd(2) ? `${NUM[n]} ${MANY[id]} हैं।` : `${pick(HI().names)} के पास ${NUM[n]} ${MANY[id]} हैं।`;
    const ns = shuffle([n, ...shuffle([2, 3, 4, 5].filter(x => x !== n)).slice(0, 2)]);
    return {text: c.t.hin.readSentence, show: readable(s), story: s, readToMe: c.t.hin.readToMe, cols: 3, right: s, rightEn: true,
      choices: ns.map(x => ({html: `<span class="grp">${pic(id).repeat(x)}</span>`, ok: x === n, label: String(x), cls: 'grp-choice'}))};
  },
  // 4 Stories: read a short story (or have it read aloud after a first miss), then answer a question about what happened in it.
  // In practice a story's questions come in a row, in the story's order (read once, answer three, as in class): in a round of 5, questions 1 to 3
  // are on one story, 4 and 5 on two of the next story's three. app.js gives the question's place in the round (c.n) and how many are left (c.left).
  // The check asks one question a story.
  4(c) {
    if (!(c.n > lastN)) row = []; // a new round (or one left half-way) never carries on an old story
    lastN = c.n || 0;
    if (c.placing || !row.length) {
      const st = freshStory(), n = c.placing ? 1 : Math.min(3, c.left ?? 3);
      row = shuffle([0, 1, 2]).slice(0, n).sort().map(i => [st, st.q[i]]);
    }
    const [st, [q, right, ...wrong]] = row.shift(); if (c.placing) row = [];
    return {text: c.t.hin.readStory, story: st.t, readToMe: c.t.hin.readToMe, show: `<div class="story">${readable(st.t)}</div><div class="eq">${readable(q)}</div>`, sayEn: c.placing ? '' : q, cols: 1, right, rightEn: true,
      inRow: !c.placing, // app.js asks it as it comes, even if seen lately: the story's next question
      choices: shuffle([right, ...wrong]).map(x => opt(esc(x), x === right, x, 'txt wide'))};
  },
};

// Starts by age (Stories only after the level check, as app.js caps the start one below the top step); checkFirst: a check where nothing was read says so kindly
GAMES.push({id: 'hindi', icon: 'अ', age: [5, 10], langs: ['hi'], read: 'hi', levels: 4, check: true, checkFirst: true, start: a => a < 7 ? 1 : a < 9 ? 2 : 3,
  make: (l, c) => ({...levels[l](c), step: l}), stepName: (c, l) => c.t.hin.steps[l - 1], tip: (t, l) => t.hin.tips[l - 1]});
// The instructions live in lang/*.js under t.hin
window.HINDI = {readable, WORDS, ALIKE, ANIMAL, PEOPLE, WHO, ON, MANY, SIZE, CONS, MATRA, APART, APART_NEW, MATRA_APART, STORIES, plain, word};
}

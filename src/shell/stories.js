// Story time: picture stories for ages 2 to 6, read aloud by Mynu in the child's language.
// Each story is written in every language on its own (natural Hindi, not word for word), with the same number of pages.
// A page's picture is made from the game's pictures (pics.js) or the few plain emoji in EXTRA below.
// One story is one round of the sitting, like rangoli (app.js counts it). node test/stories.mjs checks the stories.
// Near the end of the sitting Mynu says "one last story" once, and keeps it: that story's end ends the sitting. Past the end,
// Read it again and Another story go where any round goes. A touched word or picture is said, then the reading carries on.
{
// Pictures that pics.js doesn't have, with their names (also: a pics.js picture with a story's own name; alt: the picture for
// phones that can't draw em). Only emoji that older phones draw; the game leaves out any a phone can't.
const EXTRA = {
  girl: {em: '👧', en: 'girl', hi: 'लड़की', also: true}, dadi: {em: '👵', en: 'Dadi', hi: 'दादी'}, papa: {em: '👨', en: 'Papa', hi: 'पापा'},
  abbu: {em: '👨', en: 'Abbu', hi: 'अब्बू'}, amma: {em: '👩', en: 'Amma', hi: 'अम्मा'},
  door: {em: '🚪', en: 'door', hi: 'दरवाज़ा'}, cloud: {em: '☁️', en: 'cloud', hi: 'बादल'}, rain: {em: '🌧️', en: 'rain', hi: 'बारिश'},
  bowl: {em: '🥣', en: 'bowl', hi: 'कटोरी'}, slipper: {em: '🩴', alt: '👡', en: 'slipper', hi: 'चप्पल'}, hay: {em: '🌾', en: 'hay', hi: 'घास'},
  wind: {em: '🌬️', en: 'wind', hi: 'हवा'}, village: {em: '🏡', en: 'village', hi: 'गाँव'}, map: {em: '🗺️', en: 'map', hi: 'नक्शा'},
  song: {em: '🎶', en: 'song', hi: 'लोरी'}, hills: {em: '⛰️', en: 'hills', hi: 'पहाड़'},
  // the same picture as pics.js's drop, named for the rain story (pics.js calls it a dew drop)
  drop: {em: '💧', en: 'raindrop', hi: 'बूँद', also: true},
};
// Drawn stand-ins for pictures a story can't do without, on phones too old to draw them
const DRAWN = {
  kite: '<svg viewBox="0 0 100 100" class="drawn"><path d="M50 6l30 34-30 40-30-40z" fill="#fdd835" stroke="#c49000" stroke-width="3"/><path d="M50 6v74M20 40h60" stroke="#c49000" stroke-width="2"/><path d="M50 80q-8 6 0 10t0 10" stroke="#e53935" stroke-width="3" fill="none"/></svg>',
  roti: '<svg viewBox="0 0 100 100" class="drawn"><circle cx="50" cy="50" r="40" fill="#f3d39b" stroke="#c99a52" stroke-width="3"/><g fill="#a8702e" opacity=".55"><circle cx="36" cy="38" r="5"/><circle cx="62" cy="34" r="4"/><circle cx="58" cy="62" r="6"/><circle cx="34" cy="64" r="3"/></g></svg>',
  mango: '<svg viewBox="0 0 100 100" class="drawn"><path d="M50 22q34 0 34 36t-34 34q-30 0-30-30t30-40z" fill="#fbb024" stroke="#d17d00" stroke-width="3"/><path d="M50 22q10-14 24-12-6 14-24 12z" fill="#2e9e4f"/></svg>',
};
// Mynu's words around the stories
const SAY = {
  en: {pick: 'Which story shall we read?', again: 'Read it again', another: 'Another story', yes: 'Yes!', nice: 'Nice try!',
    more: 'Shall we read it again, or pick another story?', sleepy: "Mynu is getting sleepy. Let's finish this story.", last: 'One last story, then Mynu goes to sleep.',
    next: 'Next page', prev: 'Page back', hear: 'Read this page', hearAsk: 'Hear the question', home: 'Home'},
  hi: {pick: 'आज कौन-सी कहानी पढ़ें?', again: 'फिर से पढ़ें', another: 'दूसरी कहानी', yes: 'हाँ, बिल्कुल!', nice: 'अच्छी कोशिश!',
    more: 'फिर से पढ़ें, या कोई और कहानी चुनें?', sleepy: 'मैनू को नींद आ रही है। चलो, यह कहानी पूरी कर लेते हैं।', last: 'बस एक आखिरी कहानी, फिर मैनू सो जाएगी।',
    next: 'अगला पन्ना', prev: 'पिछला पन्ना', hear: 'यह पन्ना सुनो', hearAsk: 'सवाल सुनो', home: 'घर'},
};
// pics: one list of pictures per page. ask: the question at the end, with one right choice.
const STORIES = [
  {id: 'milk', cover: ['cat', 'milk'],
    pics: [['cat', 'door'], ['bicycle', 'milk'], ['girl', 'milk'], ['cat'], ['girl', 'bowl', 'cat'], ['cat', 'sun']],
    choices: [{pic: 'milk', ok: true}, {pic: 'mango'}, {pic: 'ball'}],
    en: {title: 'Mishti Waits for Milk', pages: [
      'Mishti is a little cat. Every morning, she sits by the door.',
      'Ting ting! The milkman comes on his bicycle.',
      'Pooja takes the milk inside. Mishti waits and waits.',
      'Meow, meow, says Mishti. Is there some milk for me?',
      'Pooja pours a little milk in a bowl. Here you are, Mishti!',
      'Lap, lap, lap. Mishti drinks it all up, then purrs in the sun.'],
      ask: 'What did Mishti drink?', answer: 'Mishti drank milk from her bowl.'},
    hi: {title: 'मिष्टी का दूध', pages: [
      'मिष्टी एक छोटी-सी बिल्ली है। हर सुबह वह दरवाज़े के पास बैठ जाती है।',
      'टिन-टिन! दूधवाले भैया साइकिल पर आते हैं।',
      'पूजा दूध अंदर ले जाती है। मिष्टी इंतज़ार करती रहती है।',
      'म्याऊँ, म्याऊँ, मिष्टी कहती है। क्या मेरे लिए भी दूध है?',
      'पूजा एक कटोरी में थोड़ा दूध डालती है। लो मिष्टी, यह तुम्हारे लिए!',
      'चप, चप, चप! मिष्टी सारा दूध पी जाती है, फिर धूप में घुर्र-घुर्र करती है।'],
      ask: 'मिष्टी ने क्या पिया?', answer: 'मिष्टी ने अपनी कटोरी से दूध पिया।'}},
  {id: 'rain', cover: ['rain', 'umbrella'],
    pics: [['sun', 'boy', 'tree'], ['cloud', 'wind'], ['rain', 'drop'], ['peacock', 'frog'], ['boy', 'amma', 'boat'], ['house', 'amma', 'boy']],
    choices: [{pic: 'boat', ok: true}, {pic: 'car'}, {pic: 'shoe'}],
    en: {title: 'The First Rain', pages: [
      'It is very hot. Kabir and the trees are waiting for rain.',
      'Big grey clouds come. A cool wind blows.',
      'Pitter patter! The first drops fall on Kabir’s nose.',
      'The peacock dances. The frogs sing, croak, croak!',
      'Kabir and Amma make a paper boat. It sails in a puddle.',
      'Then they go inside for hot pakoras. What a happy rainy day!'],
      ask: 'What did Kabir and Amma make?', answer: 'Kabir and Amma made a paper boat.'},
    hi: {title: 'पहली बारिश', pages: [
      'बहुत गर्मी है। कबीर और पेड़ बारिश की राह देख रहे हैं।',
      'बड़े-बड़े काले बादल आते हैं। ठंडी हवा चलने लगती है।',
      'टिप, टिप, टिप! पहली बूँदें कबीर की नाक पर गिरती हैं।',
      'मोर नाचने लगता है। मेंढक गाते हैं, टर्र-टर्र!',
      'कबीर और अम्मा काग़ज़ की नाव बनाते हैं। नाव पानी में तैरने लगती है।',
      'फिर दोनों अंदर जाकर गरम पकौड़े खाते हैं। बारिश का दिन कितना अच्छा है!'],
      ask: 'कबीर और अम्मा ने क्या बनाया?', answer: 'कबीर और अम्मा ने काग़ज़ की नाव बनाई।'}},
  {id: 'roti', cover: ['dadi', 'roti'],
    pics: [['dadi', 'boy'], ['hand', 'bowl'], ['boy', 'roti'], ['roti', 'map'], ['roti', 'balloon'], ['dadi', 'boy', 'roti']],
    choices: [{pic: 'roti', ok: true}, {pic: 'cake'}, {pic: 'icecream'}],
    en: {title: 'Rotis with Dadi', pages: [
      'Arjun’s Dadi is making rotis. Arjun wants to help.',
      'Dadi gives him a little ball of dough. It is soft and squishy.',
      'Arjun rolls it flat. Roll, roll, roll!',
      'His roti looks like a map! Dadi smiles and says it is perfect.',
      'Dadi puts it on the hot tawa. It puffs up like a balloon!',
      'Arjun and Dadi eat the rotis together, with a little ghee.'],
      ask: 'What did Arjun make with Dadi?', answer: 'Arjun made a roti with Dadi.'},
    hi: {title: 'दादी के साथ रोटियाँ', pages: [
      'अर्जुन की दादी रोटियाँ बना रही हैं। अर्जुन भी हाथ बँटाना चाहता है।',
      'दादी उसे आटे की एक छोटी-सी लोई देती हैं। लोई नरम-नरम है।',
      'अर्जुन उसे बेलता है। गोल-गोल, गोल-गोल!',
      'उसकी रोटी तो नक्शे जैसी बनी है! दादी हँसकर कहती हैं, बहुत बढ़िया।',
      'दादी उसे गरम तवे पर डालती हैं। रोटी गुब्बारे जैसी फूल जाती है!',
      'अर्जुन और दादी घी लगाकर साथ-साथ रोटियाँ खाते हैं।'],
      ask: 'अर्जुन ने दादी के साथ क्या बनाया?', answer: 'अर्जुन ने दादी के साथ रोटी बनाई।'}},
  {id: 'slipper', cover: ['slipper', 'dog'],
    pics: [['girl', 'slipper', 'slipper'], ['girl', 'slipper'], ['bed', 'box'], ['tree', 'flower'], ['dog', 'slipper'], ['girl', 'dog']],
    choices: [{pic: 'dog', ok: true}, {pic: 'cat'}, {pic: 'cow'}],
    en: {title: 'Zoya’s Lost Slipper', pages: [
      'Zoya has new red slippers. She loves them.',
      'One morning, one slipper is not there! Where can it be?',
      'Zoya looks under the bed. Only a box is there.',
      'She looks in the garden, near the flowers. No slipper.',
      'Then Moti the dog comes, wagging his tail. He has the slipper!',
      'Thank you, Moti! Zoya gives him a big hug.'],
      ask: 'Who had the slipper?', answer: 'Moti the dog had the slipper.'},
    hi: {title: 'ज़ोया की चप्पल', pages: [
      'ज़ोया की नई लाल चप्पलें हैं। उसे वे बहुत पसंद हैं।',
      'एक सुबह, एक चप्पल नहीं मिल रही! कहाँ गई होगी?',
      'ज़ोया बिस्तर के नीचे देखती है। वहाँ बस एक डिब्बा है।',
      'फिर वह बगीचे में, फूलों के पास देखती है। चप्पल वहाँ भी नहीं है।',
      'तभी मोती कुत्ता पूँछ हिलाता हुआ आता है। चप्पल उसके मुँह में है!',
      'शुक्रिया, मोती! ज़ोया उसे प्यार से गले लगा लेती है।'],
      ask: 'चप्पल किसके पास थी?', answer: 'चप्पल मोती कुत्ते के पास थी।'}},
  {id: 'kite', cover: ['kite', 'sun'],
    pics: [['sun', 'girl', 'papa'], ['kite'], ['papa', 'wind', 'kite'], ['kite', 'bird'], ['kite', 'kite', 'kite'], ['girl', 'papa', 'kite']],
    choices: [{pic: 'kite', ok: true}, {pic: 'umbrella'}, {pic: 'book'}],
    en: {title: 'Kavya’s Kite', pages: [
      'It is Makar Sankranti! Kavya and Papa go up to the roof.',
      'Kavya has a yellow kite with a long tail.',
      'Papa holds the string, and whoosh! The wind lifts the kite up.',
      'Up, up it goes, past the birds, into the blue sky.',
      'Now the sky is full of kites, red, green and orange.',
      'Then Kavya and Papa share sweet til laddoos. What a happy day!'],
      ask: 'What did Kavya fly?', answer: 'Kavya flew a yellow kite.'},
    hi: {title: 'काव्या की पतंग', pages: [
      'आज मकर संक्रांति है! काव्या और पापा छत पर जाते हैं।',
      'काव्या के पास लंबी पूँछ वाली एक पीली पतंग है।',
      'पापा डोर पकड़ते हैं, और सर्र! हवा पतंग को ऊपर उठा लेती है।',
      'पतंग ऊँची, और ऊँची उड़ती जाती है, चिड़ियों से भी ऊपर, नीले आसमान में।',
      'अब आसमान रंग-बिरंगी पतंगों से भर गया है, लाल, हरी और नारंगी।',
      'फिर काव्या और पापा मिलकर तिल के लड्डू खाते हैं। कितना प्यारा दिन है!'],
      ask: 'काव्या ने क्या उड़ाया?', answer: 'काव्या ने पीली पतंग उड़ाई।'}},
  {id: 'goat', cover: ['goat', 'hills'],
    pics: [['hills', 'boy', 'goat'], ['moon', 'goat'], ['goat', 'sun'], ['boy', 'hay', 'goat'], ['goat', 'butterfly'], ['goat', 'goat', 'boy']],
    choices: [{pic: 'goat', ok: true}, {pic: 'horse'}, {pic: 'rabbit'}],
    en: {title: 'A New Baby Goat', pages: [
      'Tenzin lives in the hills. His goat is called Bholi.',
      'One night, Bholi has a baby. A tiny baby goat!',
      'In the morning, the baby goat stands up. Wobble, wobble!',
      'Tenzin brings soft hay. Maa, maa, says the baby goat.',
      'Tenzin names her Chhutki. Chhutki jumps and hops all day.',
      'Bholi, Chhutki and Tenzin sit together in the warm sun.'],
      ask: 'Who had a baby one night?', answer: 'Bholi the goat had a baby, Chhutki!'},
    hi: {title: 'नन्ही बकरी', pages: [
      'तेनज़िन पहाड़ों में रहता है। उसकी बकरी का नाम भोली है।',
      'एक रात भोली ने एक बच्चे को जन्म दिया। नन्ही-सी बकरी!',
      'सुबह नन्ही बकरी उठकर खड़ी होती है। डगमग, डगमग!',
      'तेनज़िन नरम घास लाता है। नन्ही बकरी कहती है, में-में!',
      'तेनज़िन उसका नाम छुटकी रखता है। छुटकी दिन भर उछलती-कूदती है।',
      'भोली, छुटकी और तेनज़िन गुनगुनी धूप में साथ-साथ बैठते हैं।'],
      ask: 'एक रात किसका बच्चा हुआ?', answer: 'बकरी भोली का! उसका नाम छुटकी है।'}},
  {id: 'night', cover: ['moon', 'village'],
    pics: [['moon', 'village'], ['cow', 'hen'], ['owl', 'tree'], ['star', 'moon', 'star'], ['papa', 'song', 'girl'], ['girl', 'bed', 'moon']],
    choices: [{pic: 'owl', ok: true}, {pic: 'cow'}, {pic: 'hen'}],
    en: {title: 'Goodnight, Village', pages: [
      'The sun has gone down. Night comes to Lakshmi’s village.',
      'The cow rests in her shed. The hens are fast asleep.',
      'Hoo, hoo, says the owl in the neem tree. Goodnight!',
      'Lakshmi looks up. The sky is full of twinkling stars.',
      'Papa sings a soft song. Lakshmi’s eyes feel heavy.',
      'Goodnight, moon, goodnight, village. Lakshmi falls asleep.'],
      ask: 'Who said hoo, hoo from the tree?', answer: 'The owl said hoo, hoo. Goodnight!'},
    hi: {title: 'गाँव की रात', pages: [
      'सूरज ढल गया है। लक्ष्मी के गाँव में रात हो गई है।',
      'गाय अपने बाड़े में आराम कर रही है। मुर्गियाँ सो गई हैं।',
      'नीम के पेड़ पर उल्लू कहता है, हू-हू! शुभ रात्रि!',
      'लक्ष्मी ऊपर देखती है। आसमान टिमटिमाते तारों से भरा है।',
      'पापा धीरे-धीरे लोरी गाते हैं। लक्ष्मी की आँखें भारी होने लगती हैं।',
      'शुभ रात्रि चाँद, शुभ रात्रि गाँव। लक्ष्मी सो जाती है।'],
      ask: 'पेड़ पर बैठकर हू-हू किसने कहा?', answer: 'उल्लू ने हू-हू करके शुभ रात्रि कहा।'}},
  {id: 'mango', cover: ['mango', 'tree'],
    pics: [['boy', 'tree', 'mango'], ['abbu', 'mango', 'mango', 'mango', 'mango'], ['girl', 'boy'], ['mango', 'mango', 'mango', 'mango'], ['girl', 'boy', 'boy', 'abbu'], ['mango', 'girl', 'boy']],
    choices: [{pic: 'mango', ok: true}, {pic: 'banana'}, {pic: 'ball'}],
    en: {title: 'Mangoes for Everyone', pages: [
      'Farhan’s mango tree is full of ripe mangoes.',
      'Abbu picks four mangoes, yellow and sweet.',
      'Farhan’s friends Ritu and Joseph come to play.',
      'Four mangoes and three friends. What shall they do?',
      'One for Ritu, one for Joseph, one for Farhan, and one for Abbu!',
      'Juicy mango on every face. Sharing makes it sweeter!'],
      ask: 'What did Farhan share with his friends?', answer: 'Farhan shared his mangoes.'},
    hi: {title: 'सबके लिए आम', pages: [
      'फ़रहान का आम का पेड़ पके हुए आमों से लदा है।',
      'अब्बू चार आम तोड़ते हैं, पीले और मीठे।',
      'फ़रहान के दोस्त रितु और जोसेफ़ खेलने आते हैं।',
      'आम चार हैं और दोस्त तीन। अब क्या करें?',
      'एक रितु का, एक जोसेफ़ का, एक फ़रहान का, और एक अब्बू का!',
      'सबके मुँह पर आम का रस लगा है। मिल-बाँटकर खाने में और भी मज़ा है!'],
      ask: 'फ़रहान ने दोस्तों के साथ क्या बाँटा?', answer: 'फ़रहान ने अपने आम बाँटे।'}},
];

const sentences = s => s.trim().replace(/\s+/g, ' ').split(/(?<=[.!?।])\s+/).filter(Boolean);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const CSS = `
.stories .tile .em{display:flex;gap:2px;justify-content:center;font-size:clamp(34px,10vw,46px)}
.stories .tile .em .drawn{width:1em;height:1em}
.storytime{gap:10px}
.storytime .sbody{display:flex;flex-direction:column;align-items:center;gap:10px;width:100%;flex:1}
.storytime .spic{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:4px;width:100%;min-height:min(36vh,210px);background:#fff6;border-radius:28px;padding:8px}
.storytime .sp{font-size:clamp(44px,calc(min(80vw,36vh) / (var(--n) + .5)),130px);line-height:1.1;min-width:52px;min-height:52px;padding:2px 4px;border-radius:20px}
.storytime .sp .drawn{width:1em;height:1em;display:block}
.storytime .sp.wiggle{animation:wob .4s}
.storytime .sside{display:flex;flex-direction:column;align-items:center;gap:10px;width:100%}
.storytime .sread{display:flex;align-items:flex-end;gap:6px;width:100%}
.storytime .sread .mynu{width:64px}
.stext{flex:1;background:var(--card);border-radius:22px;padding:10px 14px;box-shadow:0 4px 0 #0001;margin:0;text-align:center;font-size:clamp(20px,6vw,27px);line-height:1.55}
.stext:lang(en){font-family:"Andika","Comic Sans MS",system-ui,sans-serif}
.stext:lang(hi){font-size:clamp(21px,6.3vw,29px);line-height:1.75;font-weight:600}
.stext .st-s{border-radius:10px;transition:background .25s;-webkit-box-decoration-break:clone;box-decoration-break:clone;padding:0 2px}
.stext[lang=hi] .st-s{padding:0}
.stext .st-s.on{background:#ffe08a}
.stext .st-w{cursor:pointer;border-radius:6px;padding:8px 3px;margin:0 -3px} /* a taller tap area; the text stays where it is */
.stext .st-w.heard{background:#cfe7ff}
.stitle{font-size:clamp(18px,5vw,22px);font-weight:800;text-align:center;margin:0}
.snav{display:flex;align-items:center;justify-content:space-between;width:100%;gap:12px}
.snav .round{width:60px;height:60px}
.snav .big{min-width:132px;font-size:34px;line-height:1;padding:10px 30px}
.snav .gone{visibility:hidden}
#snext.glow{animation:glow 1.4s infinite}
.send{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;width:100%}
.send .big{font-size:20px;padding:12px 22px}
@media (max-height:620px){.storytime .spic{min-height:min(32vh,190px)}}
@media (orientation:landscape) and (max-height:520px){.storytime{padding-bottom:4px}
  .storytime .sbody{flex-direction:row;align-items:stretch}
  .storytime .spic{flex:1 1 42%;min-height:0}
  .storytime .sp{font-size:clamp(40px,calc(min(40vw,56vh) / (var(--n) + .4)),110px)}
  .storytime .sside{flex:1 1 58%;justify-content:space-between}
  .storytime .sread .mynu{display:none}
  .stext{font-size:clamp(18px,4.6vh,24px)}
  .stext:lang(hi){font-size:clamp(19px,5vh,26px)}
  .storytime .answers .choice{min-height:0;height:min(26vh,84px);flex-direction:row;gap:8px}.storytime .answers .choice .pic{font-size:min(15vh,48px)}.storytime .ask .bubble{font-size:18px}.send{gap:8px}.send .big{padding:8px 18px}
}`;
let styled = false;
const style = () => { if (styled || typeof document === 'undefined') return; styled = true; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); };

// env comes from app.js: its screen and voice helpers, and how a story counts as a round
function open(env) {
  style();
  const lc = () => SAY[env.lang()] && STORIES[0][env.lang()] ? env.lang() : 'en', S = () => SAY[lc()], esc = env.esc;
  const name = id => EXTRA[id] ? EXTRA[id][lc()] || EXTRA[id].en : env.W(id);
  const em = id => { const x = EXTRA[id]; return x ? (x.alt && !EMOJI_OK(x.em) ? x.alt : x.em) : PIC[id]; };
  const ok = id => !!em(id) && EMOJI_OK(em(id));
  const picHtml = id => ok(id) ? esc(em(id)) : DRAWN[id] || '';
  const say = env.say; // app.js leaves out emoji (spoken())

  function shelf() {
    // near the end of the sitting: "one last story", said once and kept (the next story's end ends the sitting)
    const soon = env.soon() || env.promised(); if (soon) env.promise();
    const words = soon ? S().pick + ' ' + S().last : S().pick;
    env.show(`<section class="screen stories">${env.bar(env.homeBtn, env.leaves())}<h1>${esc(env.title())}</h1>
      <div class="hero">${env.mynu('small')}<p class="bubble">${esc(words)}</p></div>
      <div class="tiles">${STORIES.map(s => `<button class="tile" data-story="${s.id}"><span class="em">${s.cover.map(picHtml).join('')}</span><b>${esc(s[lc()].title)}</b></button>`).join('')}</div></section>`);
    say(words);
    document.querySelector('.hero .mynu').onclick = () => say(words);
    document.querySelectorAll('[data-story]').forEach(b => b.onclick = () => read(STORIES.find(s => s.id === b.dataset.story)));
  }

  function read(story) {
    const L = story[lc()], n = L.pages.length; let at = 0, tok = 0;
    env.show(`<section class="screen storytime">${env.bar(env.homeBtn + `<span class="dots" aria-hidden="true">${L.pages.map(() => '<i></i>').join('')}</span>`, `<button class="round" id="shear" aria-label="${esc(S().hear)}">🔊</button>`)}
      <p class="stitle">${esc(L.title)}</p><div class="sbody"><div class="spic" id="spic"></div>
      <div class="sside"><div class="sread">${env.mynu('small')}<p class="stext" id="stext" lang="${lc()}"></p></div>
      <div class="snav"><button class="round" id="sprev" aria-label="${esc(S().prev)}">←</button><button class="big" id="snext" aria-label="${esc(S().next)}">→</button></div></div></div></section>`);
    const $ = q => document.querySelector(q);
    // Mynu reads the page, one sentence at a time, the sentence she is saying lit up
    // (from: the sentence to start at); when the page has been read, → glows
    const aloud = (first = '', from = 0) => {
      const my = ++tok, sents = [...document.querySelectorAll('#stext .st-s')];
      const one = i => { if (my !== tok) return; sents.forEach((s, j) => s.classList.toggle('on', j === i)); if (i < sents.length) say(sents[i].dataset.say, () => one(i + 1)); else $('#snext')?.classList.add('glow'); };
      first ? say(first, () => one(from)) : one(from);
    };
    // a word or a picture touched: say it, then carry on reading from that sentence (from the start for a picture)
    const sayThen = (text, from) => { hush(); const my = tok; say(text, () => env.later(() => my === tok && aloud('', from), 500)); };
    const hush = () => { tok++; document.querySelectorAll('#stext .st-s.on').forEach(s => s.classList.remove('on')); };
    const page = (i, first) => {
      at = i; $('#snext').classList.remove('glow');
      const pics = story.pics[i].filter(id => picHtml(id));
      $('#spic').style.setProperty('--n', Math.max(1, pics.length));
      $('#spic').innerHTML = pics.map(id => `<button class="sp" data-pic="${id}" aria-label="${esc(name(id))}">${picHtml(id)}</button>`).join('');
      $('#stext').innerHTML = sentences(L.pages[i]).map(s => `<span class="st-s" data-say="${esc(s)}">${s.split(' ').map(w => `<span class="st-w">${esc(w)}</span>`).join(' ')}</span>`).join(' ');
      document.querySelectorAll('.bar .dots i').forEach((d, j) => d.classList.toggle('on', j <= i));
      $('#sprev').classList.toggle('gone', i === 0); $('#sprev').disabled = i === 0;
      // tap a word to hear it, the picture to hear its name
      const sents = [...document.querySelectorAll('#stext .st-s')];
      document.querySelectorAll('#stext .st-w').forEach(w => w.onclick = () => { w.classList.remove('heard'); void w.offsetWidth; w.classList.add('heard');
        sayThen(w.textContent.replace(/[^\p{L}\p{M}\p{N}'’-]/gu, ''), Math.max(0, sents.indexOf(w.closest('.st-s')))); });
      document.querySelectorAll('#spic .sp').forEach(p => p.onclick = () => { p.classList.remove('wiggle'); void p.offsetWidth; p.classList.add('wiggle'); Voice.pop(); sayThen(name(p.dataset.pic), 0); });
      aloud(first);
    };
    $('#snext').onclick = () => { Voice.tick(); at + 1 < n ? page(at + 1) : ask(story); };
    $('#sprev').onclick = () => { if (at > 0) { Voice.tick(); page(at - 1); } };
    $('#shear').onclick = () => aloud(); $('.sread .mynu').onclick = () => aloud();
    // time ran out: Mynu lets the child finish this story, then goes to sleep within 3 minutes
    env.free(() => { const t = $('.stitle'); if (t) t.textContent = S().sleepy; hush(); say(S().sleepy, () => aloud()); env.later(env.home, 180000); });
    page(0, L.title);
  }

  // one gentle question, never a test: right or not, Mynu says what happened in the story
  function ask(story) {
    const L = story[lc()], choices = shuffle(story.choices);
    let goOn = env.done(); // counts the story as a round
    if (env.promised()) { env.endSit(); goOn = false; } // Mynu said "one last story": this was it (at mealtime too)
    env.show(`<section class="screen storytime">${env.bar(env.homeBtn, `<button class="round" id="sqhear" aria-label="${esc(S().hearAsk)}">🔊</button>`)}<div class="ask">${env.mynu('small')}<p class="bubble" id="sq">${esc(L.ask)}</p></div>
      <div class="answers" style="--n:${choices.length}">${choices.map((c, i) => `<button class="choice" data-c="${i}" aria-label="${esc(name(c.pic))}">${picHtml(c.pic) ? `<span class="pic">${picHtml(c.pic)}</span>` : ''}<small>${esc(name(c.pic))}</small></button>`).join('')}</div>
      <div class="send" id="send"></div></section>`);
    env.hold(); // the end of a story is part of its round: time running out waits for the tap
    say(L.ask);
    document.querySelector('.ask .mynu').onclick = document.querySelector('#sqhear').onclick = () => say(document.querySelector('#sq').textContent);
    document.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
      const c = choices[+b.dataset.c], right = choices.findIndex(x => x.ok);
      document.querySelectorAll('[data-c]').forEach(x => { x.disabled = true; if (+x.dataset.c !== right && x !== b) x.style.opacity = '.45'; });
      document.querySelector(`[data-c="${right}"]`).classList.add('ok');
      c.ok ? Voice.yay() : Voice.pop();
      const words = (c.ok ? S().yes : S().nice) + ' ' + L.answer;
      document.querySelector('#sq').textContent = words;
      const send = document.querySelector('#send');
      if (goOn) {
        send.innerHTML = `<button class="big" id="sagain">🔁 ${esc(S().again)}</button><button class="big" id="smore">📖 ${esc(S().another)}</button>`;
        // past the sitting's end (the round waits for a tap), no new story starts: go where any round goes
        document.querySelector('#sagain').onclick = () => env.over() ? env.after() : read(story);
        document.querySelector('#smore').onclick = () => env.over() ? env.after() : shelf();
        const soon = env.soon(); if (soon) env.promise();
        say(words + ' ' + (soon ? S().last : S().more));
      } else {
        // the sitting is over, or it is mealtime: carry on as after a game
        send.innerHTML = '<button class="big" id="sok">👍</button>'; document.querySelector('#sok').onclick = env.after;
        say(words);
      }
    });
  }
  shelf();
}
window.STORIES = STORIES;
window.StoryTime = {open, EXTRA, DRAWN, SAY, sentences};
}

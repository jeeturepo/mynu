// Word power: English for older children, about 9 to 13 (NCERT English classes 5 to 8, US grades 5 to 8, UK years 6 to 9).
// Grammar, vocabulary, word building, punctuation, idioms, voice and reported speech, and reading.
// The English to read is always English; the instructions follow the child's language (t.up.wp in lang/xx-up.js).
{
const {shuffle, pick, fill} = GAME_HELPERS;
const rnd = n => Math.floor(Math.random() * n);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
// every word of a sentence is a button: tap it to hear it (read-along, as in the English ladder)
const readable = text => `<p class="read">${esc(text).split(/(\s+)/).map(w => /\s/.test(w) || w === '___' ? w : `<button class="rw" data-w="${w.replace(/[^A-Za-z'-]/g, '')}">${w}</button>`).join('')}</p>`;
const tip = s => `<p class="tip">💡 ${s}</p>`;
const opts = (right, wrongs, cls = 'txt eng') => { const seen = new Set([right.toLowerCase()]), ws = shuffle(wrongs).filter(w => !seen.has(w.toLowerCase()) && seen.add(w.toLowerCase())); // never two that look the same, like He and he
  return shuffle([right, ...ws.slice(0, 3)]).map(x => ({html: esc(x), ok: x === right, label: x, cls})); };
const LINE = 'txt eng line'; // a sentence as a choice: a lower, left-aligned row, so four fit on a small phone
const wrap = (q, u) => ({cols: 2, rightEn: true, ...q});

/* ---------- 1. Parts of speech: N noun, V verb, A adjective, D adverb, P pronoun, R preposition, C conjunction ---------- */
const POS = [
  'The tall|A girl|N quickly|D climbed|V the old|A tree|N.', 'My grandmother|N tells|V wonderful|A stories|N after|R dinner|N.',
  'We|P walked|V slowly|D to|R the busy|A market|N.', 'The hungry|A puppy|N chewed|V my|P new|A shoe|N.',
  'Arjun|N and|C Meera|N painted|V a bright|A rainbow|N.', 'She|P sang|V sweetly|D at|R the school|N festival|N.',
  'The train|N arrived|V late|D because|C it|P rained|V heavily|D.', 'They|P played|V cricket|N in|R the dusty|A lane|N.',
  'A small|A boat|N floated|V gently|D on|R the calm|A lake|N.', 'He|P carefully|D wrapped|V the gift|N in|R shiny|A paper|N.',
  'The clever|A crow|N dropped|V pebbles|N into|R the pot|N.', 'Our|P teacher|N explained|V the difficult|A sum|N patiently|D.',
  'The kite|N flew|V high|D above|R the green|A fields|N.', 'I|P wanted|V a mango|N but|C the shop|N was closed.',
  'The brave|A firefighter|N rescued|V the frightened|A kitten|N.', 'Zoya|N quietly|D opened|V the creaky|A door|N.',
  'The children|N laughed|V loudly|D at|R the funny|A clown|N.', 'Grandpa|N reads|V the newspaper|N every|A morning|N.',
  'The river|N flows|V swiftly|D under|R the wooden|A bridge|N.', 'We|P waited|V patiently|D for|R the yellow|A bus|N.',
  'The baby|N slept|V peacefully|D in|R her|P cot|N.', 'Dev|N kicked|V the ball|N over|R the high|A wall|N.',
  'The farmer|N planted|V rice|N during|R the rainy|A season|N.', 'You|P must|V speak|V softly|D in|R the library|N.',
  'The lazy|A cat|N stretched|V lazily|D on|R the warm|A mat|N.', 'Fatima|N wrote|V a long|A letter|N to|R her|P cousin|N.',
  'The old|A man|N walked|V slowly|D with|R a heavy|A bag|N.', 'Kabir|N runs|V fast|D, but|C Ravi|N runs|V faster|D.',
  'The golden|A sun|N rose|V behind|R the hills|N.', 'They|P built|V a tall|A sandcastle|N near|R the sea|N.',
  'The noisy|A parrots|N ate|V ripe|A guavas|N.', 'Ananya|N sometimes|D forgets|V her|P umbrella|N.',
  'The doctor|N gently|D checked|V the sick|A child|N.', 'We|P celebrated|V Diwali|N with|R our|P neighbours|N.',
  'The elephant|N sprayed|V cool|A water|N on|R its|P back|N.', 'He|P finished|V his|P homework|N before|C he|P played|V.',
  'A strong|A wind|N shook|V the tiny|A hut|N.', 'Lakshmi|N proudly|D showed|V her|P prize|N.',
  'The shopkeeper|N counted|V the coins|N twice|D.', 'Tenzin|N climbed|V the steep|A mountain|N slowly|D.',
  'The bees|N buzzed|V busily|D around|R the flowers|N.', 'The children|N decorated|V a small|A tree|N for|R Christmas|N.', 'We|P shared|V sweet|A sevaiyan|N with|R friends|N on|R Eid|N.', 'Ishaan|N or|C Joel|N will|V carry|V the heavy|A box|N.',
  'My|P little|A brother|N hid|V under|R the bed|N.', 'The chef|N cooked|V delicious|A biryani|N for|R the guests|N.',
  'The stars|N twinkled|V brightly|D in|R the dark|A sky|N.', 'Meenakshi|N always|D waters|V the plants|N.',
  'The thirsty|A camel|N drank|V water|N from|R the well|N.', 'She|P smiled|V and|C waved|V at|R the crowd|N.',
  'The postman|N delivered|V a parcel|N yesterday|D.', 'Gurpreet|N bravely|D answered|V the hard|A question|N.',
];
const POSSESSIVE = ['my', 'our', 'her', 'his', 'its', 'their', 'your', 'every'];
const parsePos = s => s.split(' ').map(t => { const [w0, tag] = t.split('|'), w = w0.replace(/[.,]$/, ''); return {w, tag: tag && !POSSESSIVE.includes(w.toLowerCase()) ? tag.replace(/[.,]$/, '') : null}; }).filter(x => x.w);
const plain = s => s.replace(/\|[A-Z]/g, '');
function posQ(c, u) {
  const s = pick(POS), ws = parsePos(s), tags = [...new Set(ws.filter(x => x.tag).map(x => x.tag))].filter(t => ws.filter(x => x.tag === t).length === 1); // a kind of word that appears once, so one answer is right
  const t = pick(tags.filter(t => ws.filter(x => x.tag && x.tag !== t).length >= 3));
  if (!t) return posQ(c, u);
  const right = ws.find(x => x.tag === t).w, wrongs = shuffle(ws.filter(x => x.tag && x.tag !== t).map(x => x.w));
  return wrap({text: fill(u.wp.posQ, {p: u.wp.pos[t]}), show: readable(plain(s)), right, aid: tip(u.wp.posTip[t]), choices: opts(right, wrongs)});
}

/* ---------- 2. Words that mean the same, or the opposite ---------- */
// word, a word that means the same, the opposite
// word, a word that means the same, the opposite, two words that mean neither
const SYN = [['enormous', 'huge', 'tiny', 'noisy', 'gentle'], ['brave', 'courageous', 'cowardly', 'clumsy', 'hungry'], ['ancient', 'very old', 'modern', 'very loud', 'very wet'],
  ['rapid', 'fast', 'slow', 'cold', 'bitter'], ['joyful', 'happy', 'sad', 'busy', 'heavy'], ['difficult', 'hard', 'easy', 'round', 'yellow'], ['silent', 'quiet', 'noisy', 'sharp', 'tall'],
  ['generous', 'giving', 'selfish', 'sleepy', 'early'], ['begin', 'start', 'finish', 'climb', 'borrow'], ['wealthy', 'rich', 'poor', 'thin', 'late'], ['damp', 'wet', 'dry', 'bright', 'loud'],
  ['weary', 'tired', 'fresh', 'sweet', 'clever'], ['assist', 'help', 'hinder', 'paint', 'whisper'], ['purchase', 'buy', 'sell', 'carry', 'mend'], ['accurate', 'correct', 'wrong', 'heavy', 'gentle'],
  ['vanish', 'disappear', 'appear', 'arrive', 'cook'], ['fragile', 'delicate', 'sturdy', 'sticky', 'spicy'], ['timid', 'shy', 'bold', 'wet', 'empty'], ['victory', 'win', 'defeat', 'journey', 'shadow'],
  ['peculiar', 'strange', 'ordinary', 'cheap', 'tidy'], ['permit', 'allow', 'forbid', 'repair', 'invite'], ['scarce', 'rare', 'plentiful', 'proud', 'soft'], ['humble', 'modest', 'proud', 'hungry', 'cold'],
  ['shallow', 'not deep', 'deep', 'not wide', 'not tall'], ['expand', 'grow larger', 'shrink', 'fall down', 'go faster'], ['cautious', 'careful', 'careless', 'cheerful', 'curious'],
  ['furious', 'very angry', 'calm', 'very tired', 'very hungry'], ['ascend', 'go up', 'descend', 'go out', 'go away'], ['tidy', 'neat', 'messy', 'tiny', 'noisy'], ['polite', 'courteous', 'rude', 'curious', 'clumsy'],
  ['vacant', 'empty', 'full', 'bright', 'quiet'], ['genuine', 'real', 'fake', 'cheap', 'heavy'], ['loyal', 'faithful', 'disloyal', 'careful', 'cheerful'], ['seldom', 'rarely', 'often', 'quickly', 'loudly'],
  ['unite', 'join', 'separate', 'shout', 'borrow'], ['brief', 'short', 'long', 'bright', 'sour'], ['reveal', 'show', 'hide', 'throw', 'climb'], ['accept', 'receive', 'refuse', 'paint', 'listen'],
  ['arrive', 'reach', 'depart', 'wait', 'jump'], ['construct', 'build', 'destroy', 'borrow', 'whisper'], ['dull', 'boring', 'exciting', 'heavy', 'salty'], ['famous', 'well-known', 'unknown', 'well-fed', 'unkind'],
  ['gather', 'collect', 'scatter', 'cook', 'sleep'], ['inferior', 'worse', 'superior', 'older', 'faster'], ['narrow', 'thin', 'wide', 'loud', 'sweet'], ['obey', 'follow', 'disobey', 'forget', 'invent'],
  ['quarrel', 'argue', 'agree', 'travel', 'sneeze'], ['remember', 'recall', 'forget', 'repeat', 'return'], ['simple', 'plain', 'complicated', 'sticky', 'smooth'], ['triumph', 'success', 'failure', 'surprise', 'silence'],
  ['abundant', 'plentiful', 'scarce', 'polite', 'hollow'], ['wicked', 'evil', 'good', 'tall', 'quick'], ['admire', 'respect', 'despise', 'measure', 'deliver'], ['conceal', 'hide', 'display', 'carry', 'freeze'],
  ['eager', 'keen', 'unwilling', 'tired', 'sorry'], ['feeble', 'weak', 'strong', 'shiny', 'early'], ['gigantic', 'enormous', 'tiny', 'ancient', 'noisy'], ['gloomy', 'dark', 'bright', 'damp', 'heavy'],
  ['industrious', 'hard-working', 'lazy', 'well-dressed', 'short-tempered'], ['transparent', 'see-through', 'opaque', 'sky-blue', 'soft'], ['frequent', 'happening often', 'rare', 'happening slowly', 'loud'],
  ['tranquil', 'peaceful', 'noisy', 'dusty', 'fearful'], ['conclude', 'end', 'begin', 'shout', 'move'], ['absent', 'away', 'present', 'angry', 'asleep'], ['maximum', 'greatest', 'minimum', 'nearest', 'newest'],
  ['vital', 'very important', 'unimportant', 'very old', 'very small'], ['hostile', 'unfriendly', 'friendly', 'unwell', 'unlucky'], ['prohibit', 'ban', 'allow', 'build', 'spend'],
  ['decline', 'refuse', 'accept', 'repair', 'collect'], ['spacious', 'roomy', 'cramped', 'rainy', 'sleepy'], ['dense', 'thick', 'sparse', 'sweet', 'bright'], ['inquisitive', 'curious', 'uninterested', 'angry', 'quiet']];
const HARD = ['inquisitive', 'industrious', 'tranquil', 'dense', 'spacious', 'decline', 'prohibit', 'hostile', 'vital', 'abundant', 'peculiar', 'scarce', 'humble', 'fragile', 'conceal', 'admire', 'feeble', 'transparent', 'inferior', 'conclude', 'triumph', 'eager', 'wicked', 'loyal', 'genuine', 'seldom', 'permit', 'cautious', 'ascend'];
function synQ(c, u, hard) {
  const [w, syn, ant, d1, d2] = pick(hard ? SYN : SYN.filter(x => !HARD.includes(x[0]))), same = rnd(2), right = same ? syn : ant;
  // the opposite is offered as a trap when the same is asked, and the other way round
  return wrap({text: fill(same ? u.wp.same : u.wp.opposite, {w}), sayEn: w, show: `<div class="eword">${readable(w)}</div>`, right, aid: tip(same ? u.wp.sameTip : u.wp.oppTip),
    choices: opts(right, [same ? ant : syn, d1, d2])});
}

/* ---------- 3. Grammar: verb forms, agreement, articles, prepositions ---------- */
// base, past, past participle, -s, -ing
const VERBS = [['write', 'wrote', 'written', 'writes', 'writing', 'a letter'], ['eat', 'ate', 'eaten', 'eats', 'eating', 'a mango'], ['go', 'went', 'gone', 'goes', 'going', 'to the market'],
  ['take', 'took', 'taken', 'takes', 'taking', 'the bus'], ['see', 'saw', 'seen', 'sees', 'seeing', 'the sunrise'], ['give', 'gave', 'given', 'gives', 'giving', 'food to the birds'],
  ['drink', 'drank', 'drunk', 'drinks', 'drinking', 'some milk'], ['sing', 'sang', 'sung', 'sings', 'singing', 'a song'], ['swim', 'swam', 'swum', 'swims', 'swimming', 'in the river'],
  ['begin', 'began', 'begun', 'begins', 'beginning', 'the lesson'], ['choose', 'chose', 'chosen', 'chooses', 'choosing', 'a book'],
  ['speak', 'spoke', 'spoken', 'speaks', 'speaking', 'to the teacher'], ['ride', 'rode', 'ridden', 'rides', 'riding', 'a bicycle'], ['fly', 'flew', 'flown', 'flies', 'flying', 'a kite'],
  ['draw', 'drew', 'drawn', 'draws', 'drawing', 'a map'], ['throw', 'threw', 'thrown', 'throws', 'throwing', 'the ball'], ['grow', 'grew', 'grown', 'grows', 'growing', 'tomatoes'],
  ['buy', 'bought', 'bought', 'buys', 'buying', 'some bread'], ['catch', 'caught', 'caught', 'catches', 'catching', 'the ball'],
  ['bring', 'brought', 'brought', 'brings', 'bringing', 'lunch'], ['make', 'made', 'made', 'makes', 'making', 'a card'], ['read', 'read', 'read', 'reads', 'reading', 'a story'],
  ['wear', 'wore', 'worn', 'wears', 'wearing', 'a cap'], ['build', 'built', 'built', 'builds', 'building', 'a model'],
  ['sell', 'sold', 'sold', 'sells', 'selling', 'vegetables'], ['tell', 'told', 'told', 'tells', 'telling', 'a joke']];
const ONE = ['Riya', 'He', 'She', 'My friend', 'The boy', 'Our neighbour', 'Kabir', 'Grandma'], MANY = ['They', 'We', 'The children', 'My cousins', 'Zoya and Dev', 'You'];
const mid = S => ['He', 'She', 'They', 'We', 'You'].includes(S) || /^(My|Our|The) /.test(S) ? S[0].toLowerCase() + S.slice(1) : S; // after 'Every day,'
const GAPS = [ // fixed sentences: the right word first, then the tip that fits
  ['I have ___ umbrella.', 'an', 'a', 'many', 'much', 'an'], ['She is ___ honest girl.', 'an', 'a', 'any', 'many', 'an'], ['He saw ___ eagle in the sky.', 'an', 'a', 'many', 'much', 'an'],
  ['We need ___ university degree for this job.', 'a', 'an', 'much', 'many', 'an'], ['___ sun rises in the east.', 'The', 'A', 'An', 'Some', 'the'], ['This is ___ one-way street.', 'a', 'an', 'some', 'many', 'an'],
  ['The book is ___ the table.', 'on', 'of', 'into', 'from', 'place'], ['We will meet ___ Monday.', 'on', 'in', 'at', 'to', 'days'], ["The film starts ___ six o'clock.", 'at', 'on', 'in', 'from', 'days'],
  ['My birthday is ___ May.', 'in', 'on', 'at', 'to', 'days'], ['He jumped ___ the swimming pool.', 'into', 'of', 'since', 'among', 'place'], ['She has lived here ___ 2019.', 'since', 'for', 'from', 'at', 'since'],
  ['They have waited ___ two hours.', 'for', 'since', 'from', 'by', 'since'], ['The cat hid ___ the sofa.', 'under', 'of', 'between', 'into', 'place'], ['Divide the sweets ___ the two children.', 'between', 'among', 'with', 'into', 'among'],
  ['Divide the sweets ___ all the children.', 'among', 'between', 'with', 'by', 'among'], ['This is the ___ mango in the basket.', 'biggest', 'bigger', 'more bigger', 'most big', 'er'], ['My bag is ___ than yours.', 'heavier', 'heaviest', 'more heavy', 'heavy', 'er'],
  ['Of the three sisters, Asha is the ___.', 'tallest', 'taller', 'tall', 'most tall', 'er'], ['This puzzle is ___ than the last one.', 'more difficult', 'difficulter', 'most difficult', 'difficult', 'er'],
  ['She sings ___ than her brother.', 'better', 'best', 'more good', 'good', 'er'], ['That was the ___ day of my life!', 'best', 'better', 'goodest', 'most good', 'er'],
  ['Neither Ravi nor his friends ___ late.', 'were', 'was', 'is', 'be', 'near'], ['Each of the boys ___ a bicycle.', 'has', 'have', 'are having', 'having', 'agree'],
  ['The team ___ practising every evening.', 'is', 'am', 'be', 'been', 'single'], ['Mathematics ___ my favourite subject.', 'is', 'are', 'were', 'be', 'single'],
  ['Either Meena or Arjun ___ the prize.', 'will win', 'win', 'winning', 'have won', 'near'], ['I ___ my homework already.', 'have finished', 'has finished', 'finished already', 'am finish', 'tense'],
  ['If it rains, we ___ indoors.', 'will play', 'played', 'would played', 'playing', 'tense'], ['While I was reading, the lights ___ out.', 'went', 'go', 'goes', 'gone', 'tense'],
  ['They ___ football when it started to rain.', 'were playing', 'was playing', 'are play', 'plays', 'tense'], ['By next year, she ___ in this school for five years.', 'will have studied', 'studies', 'studied', 'has study', 'tense'],
  ['The keys ___ on the shelf.', 'are', 'is', 'was', 'be', 'agree'], ['Who ___ this lovely picture?', 'painted', 'paint', 'painting', 'have paint', 'tense'], ['___ you ever been to Mumbai?', 'Have', 'Has', 'Did', 'Are', 'tense'],
  ['This is the girl ___ won the race.', 'who', 'which', 'whom', 'whose', 'who'], ['This is the pen ___ I lost.', 'which', 'who', 'whom', 'whose', 'who'], ['That is the boy ___ bag is red.', 'whose', 'who', 'which', 'whom', 'who'],
  ['Riya and ___ went to the park.', 'I', 'me', 'my', 'mine', 'me'], ['The teacher gave the books to Dev and ___.', 'me', 'I', 'my', 'mine', 'me'], ['This bag is ___.', 'mine', 'my', 'me', 'I', 'me'],
  ['The dog wagged ___ tail.', 'its', "it's", 'it', 'their', 'its'], ['We enjoyed ___ at the fair.', 'ourselves', 'ourself', 'us', 'we', 'me'], ['How ___ sugar do you need?', 'much', 'many', 'few', 'a few', 'much'],
  ['How ___ apples are in the box?', 'many', 'much', 'little', 'a little', 'much'], ['There are ___ people at the beach today.', 'few', 'little', 'much', 'less', 'much'],
];
const HARDGAP = ['tense', 'who', 'agree', 'near', 'single', 'since', 'among', 'its', 'me'];
function grammarQ(c, u, l) {
  const k = l >= 7 ? (rnd(3) ? 0 : 3) : rnd(4);
  if (k === 0) { const [s, right, a, b, d, t] = pick(l >= 7 ? GAPS.filter(g => HARDGAP.includes(g[5])) : GAPS); return wrap({text: u.wp.gap, show: readable(s), right: s.replace('___', right), aid: tip(u.wp.gapTips[t]), choices: opts(right, [a, b, d])}); }
  const [base, past, pp, third, ing, obj] = pick(VERBS);
  if (k === 1) { // every day: agreement
    const many = rnd(2), S = pick(many ? MANY : ONE), right = many ? base : third, s = `Every day, ${mid(S)} ___ ${obj}.`;
    return wrap({text: u.wp.gap, show: readable(s), right: s.replace('___', right), aid: tip(u.wp.agreeTip), choices: opts(right, [many ? third : base, ing, 'to ' + base, base.replace(/e$/, '') + 'ed'])});
  }
  if (k === 2) { const S = pick([...ONE, ...MANY]), s = `Yesterday, ${mid(S)} ___ ${obj}.`; // the past
    return wrap({text: u.wp.gap, show: readable(s), right: s.replace('___', past), aid: tip(u.wp.pastTip), choices: opts(past, [pp, base, third, ing, base.replace(/e$/, '') + 'ed'].filter(x => x !== past))});
  }
  const many = rnd(2), S = pick(many ? MANY : ONE), have = many ? 'have' : 'has', s = `${S} ${have} just ___ ${obj}.`; // the present perfect
  return wrap({text: u.wp.gap, show: readable(s), right: s.replace('___', pp), aid: tip(u.wp.ppTip), choices: opts(pp, [past === pp ? base : past, ing, third, base.replace(/e$/, '') + 'ed'].filter(x => x !== pp))});
}

/* ---------- 4. Building words: prefixes, suffixes, plurals, words that sound the same ---------- */
const NOT = [['happy', 'unhappy'], ['kind', 'unkind'], ['agree', 'disagree'], ['honest', 'dishonest'], ['possible', 'impossible'], ['patient', 'impatient'], ['legal', 'illegal'],
  ['regular', 'irregular'], ['correct', 'incorrect'], ['visible', 'invisible'], ['appear', 'disappear'], ['tidy', 'untidy'], ['polite', 'impolite'], ['responsible', 'irresponsible'],
  ['obey', 'disobey'], ['safe', 'unsafe'], ['perfect', 'imperfect'], ['complete', 'incomplete'], ['fair', 'unfair'], ['loyal', 'disloyal'], ['mature', 'immature'], ['able', 'unable']];
const PREFIX = ['un', 'dis', 'im', 'in', 'il', 'ir'], REAL = ['disable', 'inpatient', 'unable', 'income', 'dislike', 'unlike']; // real words are never offered as wrong ones
const SUFFIX = [['full of care', 'careful', ['careless', 'caring', 'cared']], ['without hope', 'hopeless', ['hopeful', 'hoping', 'hoped']], ['full of colour', 'colourful', ['colourless', 'colouring', 'coloured']],
  ['in a quiet way', 'quietly', ['quietness', 'quieter', 'quieten']], ['the state of being kind', 'kindness', ['kindly', 'kinder', 'kindest']], ['able to be washed', 'washable', ['washing', 'washer', 'washed']],
  ['without fear', 'fearless', ['fearful', 'feared', 'fearing']], ['a person who teaches', 'teacher', ['teaching', 'teachable', 'taught']], ['full of joy', 'joyful', ['joyless', 'enjoyment', 'enjoy']],
  ['the state of being happy', 'happiness', ['happily', 'happier', 'unhappy']], ['in a careful way', 'carefully', ['careful', 'careless', 'carefulness']], ['a person who paints', 'painter', ['painting', 'painted', 'paintable']],
  ['without a home', 'homeless', ['homely', 'homeward', 'homemade']], ['full of beauty', 'beautiful', ['beautify', 'beauty', 'beautician']], ['the act of moving', 'movement', ['movable', 'mover', 'moved']]];
const PLURAL = [['child', 'children', ['childs', 'childrens', 'childes']], ['mouse', 'mice', ['mouses', 'mices', 'meese']], ['tooth', 'teeth', ['tooths', 'teeths', 'toothes']], ['leaf', 'leaves', ['leafs', 'leafes', 'leavs']],
  ['knife', 'knives', ['knifes', 'knifs', 'knivs']], ['box', 'boxes', ['boxs', 'boxies', 'boxen']], ['baby', 'babies', ['babys', 'babyes', 'babis']], ['sheep', 'sheep', ['sheeps', 'sheepes', 'shoop']],
  ['man', 'men', ['mans', 'mens', 'manes']], ['woman', 'women', ['womans', 'womens', 'womanes']], ['foot', 'feet', ['foots', 'feets', 'footes']], ['city', 'cities', ['citys', 'cityes', 'citis']],
  ['potato', 'potatoes', ['potatos', 'potatoies', 'potatoe']], ['wolf', 'wolves', ['wolfs', 'wolfes', 'wolvs']], ['goose', 'geese', ['gooses', 'geeses', 'goosen']], ['person', 'people', ['persones', 'personnes', 'peeple']],
  ['half', 'halves', ['halfs', 'halfes', 'halvs']], ['story', 'stories', ['storys', 'storyes', 'storis']], ['bus', 'buses', ['buss', 'busies', 'bus']], ['glass', 'glasses', ['glasss', 'glassies', 'glass']],
  ['fish', 'fish', ['fishs', 'fishies', 'fishen']], ['ox', 'oxen', ['oxes', 'oxs', 'oxies']], ['cactus', 'cacti', ['cactuss', 'cactis', 'cactusies']], ['watch', 'watches', ['watchs', 'watchies', 'watch']]];
const SOUND = [['___ going to the zoo tomorrow.', "They're", ['There', 'Their', 'Then']], ['Put the books over ___.', 'there', ["they're", 'their', 'three']], ['The children packed ___ bags.', 'their', ['there', "they're", 'them']],
  ['The tea is ___ hot to drink.', 'too', ['to', 'two', 'toe']], ['I bought ___ pencils.', 'two', ['to', 'too', 'tow']], ['We went ___ the temple.', 'to', ['too', 'two', 'toe']],
  ["___ going to love this game!", "You're", ['Your', 'Yours', 'Yore']], ['Is this ___ bag?', 'your', ["you're", 'yore', 'you']], ["___ raining again.", "It's", ['Its', 'Is', 'It']],
  ['Can you ___ the music?', 'hear', ['here', 'hair', 'hare']], ['Come ___ and sit with me.', 'here', ['hear', 'hair', 'hare']], ['Please ___ your name on the paper.', 'write', ['right', 'rite', 'white']],
  ['Turn ___ at the corner.', 'right', ['write', 'rite', 'ride']], ['The ___ is sunny today.', 'weather', ['whether', 'wither', 'feather']], ['I wonder ___ she will come.', 'whether', ['weather', 'wither', 'whither']],
  ['Can I have a ___ of cake?', 'piece', ['peace', 'peas', 'place']], ['The world needs ___.', 'peace', ['piece', 'peas', 'pace']], ['Press the ___ to stop the bicycle.', 'brake', ['break', 'bake', 'brick']],
  ['Be careful not to ___ the glass.', 'break', ['brake', 'brick', 'bake']], ['He ___ the ball to me.', 'threw', ['through', 'three', 'throw']], ['We walked ___ the forest.', 'through', ['threw', 'though', 'thought']],
  ['Mix the ___ with water to make dough.', 'flour', ['flower', 'floor', 'four']], ['She picked a red ___.', 'flower', ['flour', 'floor', 'flow']], ['I ___ the answer!', 'knew', ['new', 'no', 'now']],
  ['I got a ___ bicycle for my birthday.', 'new', ['knew', 'know', 'now']], ['We could ___ the ship from the beach.', 'see', ['sea', 'say', 'sew']], ['The fish live in the ___.', 'sea', ['see', 'say', 'sew']],
  ['Children are not ___ to swim alone.', 'allowed', ['aloud', 'allow', 'loud']], ['Read the poem ___.', 'aloud', ['allowed', 'allow', 'allowing']], ['The cat licked ___ paw.', 'its', ["it's", 'is', 'it']],
  ['I ate ___ bananas for breakfast.', 'eight', ['ate', 'eat', 'height']], ['The wind ___ the leaves away.', 'blew', ['blue', 'blow', 'glue']], ['She wore a ___ dress.', 'blue', ['blew', 'blow', 'glue']],
];
function buildQ(c, u) {
  const k = rnd(4);
  if (k === 0) { const [w, right] = pick(NOT), root = right.replace(/^(un|dis|im|in|il|ir)/, ''); const wrongs = PREFIX.map(p => p + root).filter(x => x !== right && !REAL.includes(x));
    return wrap({text: fill(u.wp.notWord, {w}), sayEn: w, right, aid: tip(u.wp.prefixTip), choices: opts(right, wrongs)}); }
  if (k === 1) { const [m, right, w] = pick(SUFFIX); return wrap({text: fill(u.wp.meansWord, {m}), sayEn: m, right, aid: tip(u.wp.suffixTip), choices: opts(right, w)}); }
  if (k === 2) { const [w, right, ws] = pick(PLURAL); return wrap({text: fill(u.wp.plural, {w}), sayEn: w, right, aid: tip(u.wp.pluralTip), choices: opts(right, ws)}); }
  const [s, right, ws] = pick(SOUND); return wrap({text: u.wp.gap, show: readable(s), right: s.replace('___', right), aid: tip(u.wp.soundTip), choices: opts(right, ws)});
}

/* ---------- 5. Punctuation, capital letters, joining words ---------- */
const CORRECT = ['Riya lives in Pune.', 'Where is my blue pencil?', 'What a beautiful garden this is!', 'Kabir, Dev and Asha went to the fair.', "It's time for lunch.",
  'We visited Delhi in December.', 'Can you help me, please?', 'My friend Joel speaks three languages.', "The cat's bowl is empty.", 'On Sunday, we went to the beach.',
  'Mr Sharma teaches us science.', 'Have you read this book?', 'The Ganga flows past the old city of Varanasi.', 'Wow, that was a great catch!', 'I like mangoes, bananas and grapes.',
  "Zoya's brother is a doctor.", 'In April, the days get hot.', 'Do you know the way to the station?', 'Meena and I play badminton.', 'We will meet at the library on Friday.',
  'Grandpa grew up in a village near Jaipur.', 'Are you coming to the match on Saturday?', 'Our school trip to Mysore is in January.', 'Please close the door when you leave.',
  'Arjun, can you pass me the salt?', "The children's drawings are on the wall.", 'What time does the train to Chennai leave?', 'Lakshmi and her sister live in Kochi.',
  'Last Tuesday, it rained all afternoon.', 'How many legs does a spider have?', 'My cousin Imran plays the tabla.', 'In June, the monsoon reaches Kerala.',
  'We bought apples, pears and plums at the market.', "Dev's kite got stuck in a tree.", 'Hurry up, or we will miss the bus!', 'Mrs Rao read us a story about Akbar and Birbal.',
  'Did you see the rainbow after the storm?', 'The Taj Mahal is in Agra.', 'On Wednesday, Kabir visited his aunt in Lucknow.', 'Which book did you borrow from the library?'];
const NAMES = ['riya', 'pune', 'kabir', 'dev', 'asha', 'delhi', 'december', 'joel', 'sunday', 'sharma', 'ganga', 'varanasi', 'zoya', 'april', 'meena', 'friday', 'i', 'jaipur', 'saturday', 'mysore', 'january', 'arjun', 'chennai', 'lakshmi', 'kochi', 'tuesday', 'imran', 'june', 'kerala', 'rao', 'akbar', 'birbal', 'taj', 'mahal', 'agra', 'wednesday', 'lucknow', 'grandpa']
// a mistake made in a correct sentence: a small first letter, the wrong end mark, a lost apostrophe or comma, a name with a small letter
const spoil = s => { const f = [];
  f.push(s[0].toLowerCase() + s.slice(1));
  const end = s.slice(-1); f.push(s.slice(0, -1) + (end === '?' ? '.' : end === '.' ? ',' : '?'));
  if (/'/.test(s)) f.push(s.replace("'", ''));
  if (/^\w+, \w+ and |, \w+, \w+ and |^(Arjun|Wow), /.test(s)) f.push(s.replace(', ', ' ')); // only a comma that is needed
  const name = s.split(' ').slice(1).find(w => /^[A-Z]/.test(w)); if (name) f.push(s.replace(' ' + name, ' ' + name.toLowerCase()));
  f.push(s.slice(0, -1)); // no mark at the end
  const w = s.split(' '); if (/[a-z]$/i.test(w[0])) f.push([w[0] + ',', ...w.slice(1)].join(' ')); // a comma where none belongs
  return [...new Set(f.filter(x => x !== s))]; };
const JOIN = [['I wanted to play outside, ___ it was raining.', 'but', ['and', 'so', 'because']], ['She was hungry, ___ she ate a roti.', 'so', ['but', 'or', 'although']],
  ['We stayed at home ___ it was very hot.', 'because', ['but', 'or', 'so']], ['Would you like tea ___ coffee?', 'or', ['and', 'but', 'so']], ['He ran fast, ___ he missed the bus.', 'but', ['so', 'because', 'or']],
  ['___ it was late, we kept working.', 'Although', ['Because', 'So', 'Unless']], ['You will not pass ___ you practise.', 'unless', ['because', 'and', 'so']], ['Wait here ___ I come back.', 'until', ['but', 'or', 'so']],
  ['I like apples ___ oranges.', 'and', ['but', 'so', 'because']], ['She smiled ___ she saw her friend.', 'when', ['but', 'or', 'unless']], ['Take an umbrella ___ you will get wet.', 'or', ['and', 'but', 'because']],
  ['The shop was closed, ___ we went home.', 'so', ['because', 'or', 'although']], ['He is tired ___ he played all day.', 'because', ['so', 'or', 'unless']], ['___ you finish early, you can go out.', 'If', ['But', 'So', 'Although']], ['I will call you ___ I reach home.', 'when', ['but', 'or', 'although']],
  ['She is good at maths ___ science.', 'and', ['but', 'so', 'unless']], ['The road was wet ___ it had rained all night.', 'because', ['so', 'but', 'or']], ['He studied hard, ___ he passed the test.', 'so', ['but', 'because', 'or']],
  ['___ he was tired, he helped his mother.', 'Although', ['Because', 'So', 'If']], ['Hurry up, ___ you will be late.', 'or', ['and', 'because', 'so']], ['I can come ___ my parents agree.', 'if', ['but', 'or', 'so']],
  ['We waited ___ the rain stopped.', 'until', ['but', 'or', 'so']], ['The soup was hot, ___ I waited for it to cool.', 'so', ['because', 'or', 'unless']], ['Asha likes reading, ___ her brother likes cricket.', 'but', ['because', 'so', 'unless']]];
function punctQ(c, u) {
  const k = rnd(3);
  if (k === 0) { const s = pick(CORRECT); return wrap({text: u.wp.correctSentence, right: s, cols: 1, aid: tip(u.wp.punctTip), choices: opts(s, spoil(s), LINE)}); }
  if (k === 1) { const s = pick(CORRECT.filter(x => x.split(' ').length >= 5 && x.split(' ').slice(1).some(w => /^[A-Z]/.test(w) && NAMES.includes(w.replace(/[^A-Za-z]/g, '').toLowerCase())))), low = s.replace(/[A-Z]/g, ch => ch.toLowerCase());
    const words = low.replace(/[^a-z' ]/g, '').split(' '), caps = s.replace(/[^A-Za-z' ]/g, '').split(' ').map((w, i) => /^[A-Z]/.test(w) && i > 0 ? words[i] : null).filter(Boolean), right = pick(caps);
    const others = words.slice(1).filter(w => !caps.includes(w) && w.length > 1);
    if (!right || others.length < 3) return punctQ(c, u);
    return wrap({text: u.wp.capital, show: readable(low), right: right[0].toUpperCase() + right.slice(1), aid: tip(u.wp.capitalTip), choices: opts(right, shuffle(others))}); }
  const [s, right, ws] = pick(JOIN); return wrap({text: u.wp.gap, show: readable(s), right: s.replace('___', right), aid: tip(u.wp.joinTip), choices: opts(right, ws)});
}

/* ---------- 6. Idioms, and one word for many ---------- */
const IDIOMS = [['a piece of cake', 'very easy'], ['break the ice', 'start a friendly talk'], ['once in a blue moon', 'very rarely', 'rare'], ['under the weather', 'a little ill'],
  ['hit the books', 'study hard', 'study'], ['let the cat out of the bag', 'tell a secret by mistake'], ['cost an arm and a leg', 'be very expensive'], ['the apple of my eye', 'someone very dear'],
  ['in hot water', 'in trouble'], ['on cloud nine', 'very happy'], ['all ears', 'listening carefully'], ['bite off more than you can chew', 'take on too much'],
  ['cry over spilt milk', 'be sad about what cannot be changed'], ['a blessing in disguise', 'a good thing that first seemed bad'], ['call it a day', 'stop working for now', 'stop'],
  ['keep an eye on', 'watch carefully'], ['see eye to eye', 'agree', 'peace'], ['when pigs fly', 'never', 'rare'], ['hold your horses', 'wait a moment'], ['break a leg', 'good luck', 'luck'],
  ['face the music', 'accept the result of your actions'], ['miss the boat', 'lose a chance'], ['through thick and thin', 'in good times and bad'], ['a drop in the ocean', 'a very small amount'],
  ['get cold feet', 'become nervous'], ['in the same boat', 'in the same situation'], ['turn over a new leaf', 'start behaving better'], ['beat about the bush', 'avoid saying something directly'],
  ['by heart', 'from memory'], ['lend a hand', 'help'], ['a storm in a teacup', 'a lot of fuss about something small'], ['keep your fingers crossed', 'hope for good luck', 'luck'], ['the ball is in your court', 'it is your turn to decide'],
  ['a white lie', 'a small lie told to be kind'], ['make ends meet', 'manage with the money you have'], ['once bitten, twice shy', 'careful after a bad experience'], ['rain cats and dogs', 'rain very heavily'],
  ['the last straw', 'the last of many problems, which is too much'], ['throw in the towel', 'give up', 'stop'], ['a wild goose chase', 'a search that is hopeless'], ['burn the midnight oil', 'work or study late at night', 'study'],
  ['red-letter day', 'a very special day'], ['add fuel to the fire', 'make a bad situation worse'], ['a fish out of water', 'someone who feels out of place'], ['put all your eggs in one basket', 'risk everything on one plan'],
  ['bury the hatchet', 'make peace after a quarrel', 'peace'], ['actions speak louder than words', 'what you do matters more than what you say']];
const ONEWORD = [['a person who writes books', 'author', ['editor', 'reader', 'printer']], ['a place where books are kept to read or borrow', 'library', ['museum', 'bakery', 'factory']],
  ['a person who looks after sick animals', 'vet', ['pilot', 'chef', 'tailor']], ['a group of stars that makes a shape in the night sky', 'constellation', ['planet', 'comet', 'moon']], ['a person who flies a plane', 'pilot', ['sailor', 'driver', 'engineer']],
  ['a word that means the opposite', 'antonym', ['synonym', 'pronoun', 'adverb']], ['a period of ten years', 'decade', ['century', 'fortnight', 'month']], ['a period of a hundred years', 'century', ['decade', 'year', 'leap year']],
  ['a period of two weeks', 'fortnight', ['decade', 'weekend', 'semester']], ['an animal that eats only plants', 'herbivore', ['carnivore', 'omnivore', 'predator']], ['an animal that eats only meat', 'carnivore', ['herbivore', 'omnivore', 'vegetarian']],
  ['a person who sees something happen', 'witness', ['judge', 'lawyer', 'audience']], ['a place where planes take off and land', 'airport', ['harbour', 'station', 'garage']], ['a person who designs buildings', 'architect', ['plumber', 'carpenter', 'mechanic']],
  ['the people who watch a show', 'audience', ['crew', 'cast', 'team']], ['a place where fruit trees are grown', 'orchard', ['quarry', 'jungle', 'meadow']], ['a book of maps', 'atlas', ['dictionary', 'diary', 'novel']],
  ['a book of words and their meanings', 'dictionary', ['atlas', 'encyclopedia', 'magazine']], ['someone who travels on foot', 'pedestrian', ['passenger', 'cyclist', 'pilot']], ['a story that is not true', 'fiction', ['biography', 'history', 'report']],
  ['the story of a person\'s life written by someone else', 'biography', ['autobiography', 'novel', 'poem']], ['the story of a person\'s life written by that person', 'autobiography', ['biography', 'fable', 'atlas']],
  ['a person who does not eat meat', 'vegetarian', ['carnivore', 'cook', 'farmer']], ['a place where wild animals are kept for people to see', 'zoo', ['farm', 'forest', 'stable']],
  ['a person who works without being paid', 'volunteer', ['employee', 'manager', 'customer']], ['a sound that comes back to you', 'echo', ['whisper', 'shout', 'rhyme']], ['a person who repairs taps and pipes', 'plumber', ['carpenter', 'tailor', 'potter']], ['a person who makes things out of wood', 'carpenter', ['plumber', 'blacksmith', 'weaver']],
  ['a place where films are shown', 'cinema', ['library', 'stadium', 'studio']], ['a large group of fish swimming together', 'shoal', ['herd', 'flock', 'swarm']], ['a group of sheep', 'flock', ['pride', 'pack', 'shoal']],
  ['a group of bees', 'swarm', ['flock', 'herd', 'pride']], ['a group of lions', 'pride', ['pack', 'herd', 'swarm']], ['a place where bread and cakes are made', 'bakery', ['dairy', 'pharmacy', 'factory']],
  ['a medicine shop', 'pharmacy', ['bakery', 'boutique', 'dairy']], ['a person who collects stamps', 'philatelist', ['geologist', 'botanist', 'florist']], ['a person who studies plants', 'botanist', ['zoologist', 'geologist', 'florist']],
  ['a person who sells flowers', 'florist', ['botanist', 'grocer', 'gardener']], ['something that can be seen through', 'transparent', ['opaque', 'invisible', 'visible']], ['a person who is learning a trade', 'apprentice', ['expert', 'manager', 'retiree']],
  ['the line where the sky seems to meet the land', 'horizon', ['equator', 'border', 'coastline']], ['a game in which nobody wins', 'draw', ['victory', 'defeat', 'match']]];
function idiomQ(c, u) {
  if (rnd(2)) { const [p, m, fam] = pick(IDIOMS); return wrap({text: u.wp.idiom, show: `<div class="eq up">${readable('"' + p + '"')}</div>`, sayEn: p, right: m, cols: 1, aid: tip(u.wp.idiomTip), choices: opts(m, shuffle(IDIOMS.filter(x => x[1] !== m && (!fam || x[2] !== fam))).map(x => x[1]), LINE)}); }
  const [d, right, ws] = pick(ONEWORD); return wrap({text: u.wp.oneWord, show: `<div class="eq up">${readable(d)}</div>`, sayEn: d, right, aid: tip(u.wp.oneWordTip), choices: opts(right, ws)});
}

/* ---------- 7. Active and passive, reported speech, tenses ---------- */
const VOICE = [['The cat chased the mouse.', 'The mouse was chased by the cat.', ['The cat was chased by the mouse.', 'The mouse chased the cat.', 'The mouse is chased by the cat.']],
  ['Riya wrote a poem.', 'A poem was written by Riya.', ['Riya was written by a poem.', 'A poem is written by Riya.', 'A poem wrote Riya.']],
  ['The farmer grows wheat.', 'Wheat is grown by the farmer.', ['Wheat was grown by the farmer.', 'The farmer is grown by wheat.', 'Wheat grows the farmer.']],
  ['The children cleaned the classroom.', 'The classroom was cleaned by the children.', ['The children were cleaned by the classroom.', 'The classroom is cleaned by the children.', 'The classroom cleaned the children.']],
  ['A bee stung Dev.', 'Dev was stung by a bee.', ['A bee was stung by Dev.', 'Dev is stung by a bee.', 'Dev stung a bee.']],
  ['The chef cooks the rice.', 'The rice is cooked by the chef.', ['The rice was cooked by the chef.', 'The chef is cooked by the rice.', 'The rice cooks the chef.']],
  ['Our team won the match.', 'The match was won by our team.', ['Our team was won by the match.', 'The match is won by our team.', 'The match won our team.']],
  ['The storm damaged the roof.', 'The roof was damaged by the storm.', ['The storm was damaged by the roof.', 'The roof is damaged by the storm.', 'The roof damaged the storm.']],
  ['Grandma knits a sweater.', 'A sweater is knitted by Grandma.', ['Grandma is knitted by a sweater.', 'A sweater was knitted by Grandma.', 'A sweater knits Grandma.']],
  ['The police caught the thief.', 'The thief was caught by the police.', ['The police were caught by the thief.', 'The thief is caught by the police.', 'The thief caught the police.']],
  ['Zoya painted the wall.', 'The wall was painted by Zoya.', ['Zoya was painted by the wall.', 'The wall is painted by Zoya.', 'The wall painted Zoya.']],
  ['The teacher checks our homework.', 'Our homework is checked by the teacher.', ['Our homework was checked by the teacher.', 'The teacher is checked by our homework.', 'Our homework checks the teacher.']]];
const SAID = [['"I am tired," said Asha.', 'Asha said that she was tired.', ['Asha said that I am tired.', 'Asha told that she was tired.', 'Asha said that I was tired.']],
  ['"I like football," said Kabir.', 'Kabir said that he liked football.', ['Kabir said that I like football.', 'Kabir told that he liked football.', 'Kabir said that I liked football.']],
  ['"We are going to the park," said the children.', 'The children said that they were going to the park.', ['The children said that we are going to the park.', 'The children told that they were going to the park.', 'The children said that we were going to the park.']],
  ['"I can swim," said Dev.', 'Dev said that he could swim.', ['Dev said that I can swim.', 'Dev said that he can swam.', 'Dev said that he could swam.']],
  ['"I will help you," Meera told me.', 'Meera told me that she would help me.', ['Meera told me that I will help you.', 'Meera told me that she will help you.', 'Meera told me that she would help you.']],
  ['"It is raining," said Ravi.', 'Ravi said that it was raining.', ['Ravi said that it is rained.', 'Ravi said it raining.', 'Ravi says that it was rain.']],
  ['"I have finished my work," said Fatima.', 'Fatima said that she had finished her work.', ['Fatima said that I have finished my work.', 'Fatima said that she has finished my work.', 'Fatima said that she finished my work.']],
  ['"We live in Chennai," said Arjun and Lakshmi.', 'Arjun and Lakshmi said that they lived in Chennai.', ['Arjun and Lakshmi said that we live in Chennai.', 'Arjun and Lakshmi told that they lived in Chennai.', 'Arjun and Lakshmi said that we lived in Chennai.']]];
const TENSES = ['simple present', 'simple past', 'simple future', 'present continuous', 'past continuous', 'present perfect'], TENSES_PROG = ['simple present', 'simple past', 'simple future', 'present progressive', 'past progressive', 'present perfect'];
function tenseSentence(t) {
  const [base, past, pp, third, ing, obj] = pick(t === 3 || t === 4 ? VERBS.filter(v => v[0] !== 'see') : VERBS), many = rnd(2), S = pick(many ? MANY : ONE);
  const be = {now: many ? 'are' : (S === 'I' ? 'am' : 'is'), then: many ? 'were' : 'was'};
  return {0: `${S} ${many ? base : third} ${obj} every day.`, 1: `${S} ${past} ${obj} yesterday.`, 2: `${S} will ${base} ${obj} tomorrow.`,
    3: `${S} ${be.now} ${ing} ${obj} now.`, 4: `${S} ${be.then} ${ing} ${obj} when I arrived.`, 5: `${S} ${many ? 'have' : 'has'} ${pp} ${obj}.`}[t];
}
function voiceQ(c, u) {
  const k = rnd(3);
  if (k === 0) { const [a, p, w] = pick(VOICE); return wrap({text: u.wp.passive, show: `<div class="eq up">${readable(a)}</div>`, right: p, cols: 1, aid: tip(u.wp.passiveTip), choices: opts(p, w, LINE)}); }
  if (k === 1) { const [d, r, w] = pick(SAID); return wrap({text: u.wp.reported, show: `<div class="eq up">${readable(d)}</div>`, right: r, cols: 1, aid: tip(u.wp.reportedTip), choices: opts(r, w, LINE)}); }
  const t = rnd(6), s = tenseSentence(t), names = c.lang.region === 'US' || c.lang.region === 'GB' ? TENSES_PROG : TENSES;
  return wrap({text: u.wp.tense, show: `<div class="eq up">${readable(s)}</div>`, right: names[t], aid: tip(u.wp.tenseTip), choices: opts(names[t], shuffle(names.filter((x, i) => i !== t)), LINE)});
}

/* ---------- 8. Reading: longer passages, with questions about details, meaning and why ---------- */
// the right answer first
const PASSAGES = [
  {t: 'Every monsoon, the village pond fills up and frogs begin to croak all night. Aarav used to find the noise annoying. Then his teacher explained that frogs eat mosquitoes, and that a pond full of frogs means fewer mosquito bites. Now Aarav falls asleep to the croaking and smiles.',
   q: [['Why did Aarav change his mind about the frogs?', 'He learnt that frogs eat mosquitoes.', 'The frogs stopped croaking.', 'He moved away from the pond.', 'His teacher gave him earplugs.'], ['In this passage, "annoying" means', 'making him a little angry', 'making him sleepy', 'very quiet', 'pleasant to hear'], ['When does the pond fill up?', 'every monsoon', 'every winter', 'once a month', 'every morning']]},
  {t: 'Honeybees cannot see the colour red, but they can see ultraviolet light, which people cannot. Many flowers have ultraviolet patterns on their petals that act like landing strips, guiding the bees to the nectar. A flower that looks plain to us may look striped to a bee.',
   q: [['What do the ultraviolet patterns do?', 'They guide bees to the nectar.', 'They keep bees away.', 'They make the flower red.', 'They help flowers grow taller.'], ['Which colour can honeybees not see?', 'red', 'blue', 'yellow', 'white'], ['What is the main idea of the passage?', 'Bees see flowers differently from people.', 'Red flowers have the most nectar.', 'People can see ultraviolet light.', 'Flowers grow best in sunlight.']]},
  {t: 'Meenakshi had practised her speech for weeks. On the day of the competition, her hands shook as she walked on stage. She looked at the audience, found her grandmother smiling in the third row, and took a deep breath. Her voice was steady from the first word to the last.',
   q: [['What helped Meenakshi feel calmer?', 'seeing her grandmother smile', 'reading from a paper', 'closing her eyes', 'the audience clapping first'], ['How did Meenakshi feel when she walked on stage?', 'nervous', 'bored', 'angry', 'sleepy'], ['Where was her grandmother sitting?', 'in the third row', 'on the stage', 'at the back', 'outside the hall']]},
  {t: 'The camel is well suited to life in the desert. It can go for days without drinking, and when it does find water, it can drink more than a hundred litres in about ten minutes. Its wide feet stop it from sinking into the sand, and long eyelashes protect its eyes from blowing grit.',
   q: [['Why does a camel have wide feet?', 'so it does not sink into the sand', 'so it can run faster', 'to dig for water', 'to keep its eyes clean'], ['What protects its eyes?', 'long eyelashes', 'wide feet', 'its hump', 'thick fur'], ['"Well suited" means', 'able to live well there', 'wearing nice clothes', 'very tired', 'often lost']]},
  {t: 'Tenzin found a wallet on the bus. Inside was some money, a library card and a photo of a little girl. His friend said, "Finders keepers!" But Tenzin thought about how worried the owner must be. He handed the wallet to the conductor and wrote his phone number on a note, just in case.',
   q: [['Why did Tenzin hand in the wallet?', 'He thought about how worried the owner must be.', 'His friend told him to.', 'The wallet was empty.', 'He wanted a reward.'], ['What did his friend think he should do?', 'keep the wallet', 'throw it away', 'go to the police', 'call the girl'], ['What kind of person is Tenzin, from this story?', 'honest', 'careless', 'lazy', 'unkind']]},
  {t: 'Long before clocks, people used the sun to tell the time. A sundial is a flat plate with a raised pointer called a gnomon. As the sun moves across the sky, the gnomon\'s shadow moves around the plate, pointing to the hour. Sundials are of no use at night or on cloudy days.',
   q: [['What does the shadow on a sundial point to?', 'the hour', 'the date', 'the weather', 'the season'], ['When can a sundial not be used?', 'at night', 'in summer', 'at noon', 'in the morning'], ['Why would a sundial be less useful in the rainy season?', 'There would be many cloudy days.', 'Rain would wash the numbers away.', 'The plate would get too hot.', 'The sun moves faster then.'], ['What is a gnomon?', 'the raised pointer that casts the shadow', 'the flat plate', 'a kind of clock', 'the number on the dial']]},
  {t: 'Riya wanted to grow tomatoes on the balcony. Her first plants wilted within a week. She read that tomatoes need at least six hours of sunlight, and her balcony faced north and was shady. She moved the pots to the sunny terrace, and a month later she picked her first red tomato.',
   q: [['Why did the first plants wilt?', 'They did not get enough sunlight.', 'They got too much water.', 'Insects ate them.', 'The pots were too big.'], ['What did Riya do to solve the problem?', 'moved the pots to a sunny place', 'bought new seeds', 'watered them less', 'covered the plants'], ['"Wilted" means', 'became weak and drooped', 'grew taller', 'turned red', 'made seeds']]},
  {t: 'Octopuses are clever animals. In aquariums, some have learnt to open jars to reach the food inside. An octopus has no bones, so it can squeeze through any gap bigger than its beak. One octopus was seen escaping from its tank at night, visiting the next tank for a snack, and returning before morning.',
   q: [['How can an octopus squeeze through small gaps?', 'It has no bones.', 'It is very small.', 'It can break glass.', 'It sleeps a lot.'], ['What does the story of the escaping octopus show?', 'Octopuses can be very clever.', 'Octopuses are always hungry at night.', 'Aquariums are dangerous.', 'Octopuses dislike other animals.'], ['What have some octopuses learnt to open?', 'jars', 'doors', 'books', 'boxes of toys']]},
  {t: 'The school library had a rule: one book at a time. Ishaan read so fast that he finished his book in a day and had to wait until the next week to borrow another. He asked the librarian if he could help shelve books during lunch. She agreed, and soon he could borrow two books a week as a helper.',
   q: [['Why did Ishaan want to borrow more books?', 'He read very fast.', 'He lost his book.', 'His teacher asked him to.', 'He wanted to sell them.'], ['How did Ishaan solve his problem?', 'He offered to help in the library.', 'He bought his own books.', 'He read slower.', 'He borrowed from a friend.'], ['What does "shelve books" mean here?', 'put books back on the shelves', 'throw books away', 'write books', 'cover books with paper']]},
  {t: 'Mangroves are trees that grow in salty water along coasts. Their tangled roots hold the mud together, protecting the land from waves and storms. They also give shelter to young fish and crabs. In the Sundarbans, the largest mangrove forest in the world, tigers swim between the islands.',
   q: [['How do mangrove roots protect the land?', 'They hold the mud together.', 'They make the water less salty.', 'They frighten away the fish.', 'They grow very tall.'], ['Where is the largest mangrove forest?', 'the Sundarbans', 'the Himalayas', 'the Thar desert', 'the Western Ghats'], ['Which animal swims between the islands there?', 'tigers', 'elephants', 'camels', 'monkeys'], ['What would most likely happen to the coast if the mangroves were cut down?', 'Waves and storms would wear away more land.', 'The water would become less salty.', 'More tigers would come to live there.', 'The fish would grow bigger.']]},
  {t: 'At the start of the race, Joel slipped and fell. By the time he got up, everyone was far ahead. He thought about giving up, but he remembered his coach saying, "Finish what you start." He ran his hardest. He came fifth, but the crowd cheered loudest for him.',
   q: [['Why did the crowd cheer loudest for Joel?', 'He kept going after falling.', 'He won the race.', 'He was the fastest runner.', 'He was the coach\'s son.'], ['What had his coach told him?', 'Finish what you start.', 'Always come first.', 'Never run fast.', 'Rest when you are tired.'], ['In which place did Joel finish?', 'fifth', 'first', 'last', 'second'], ['What lesson does the story teach?', 'Keep trying even when things go wrong.', 'Only winners get cheered.', 'Running races is dangerous.', 'Always do what the crowd says.']]},
  {t: 'Before refrigerators, people in hot places kept water cool in clay pots called matkas. Clay has tiny holes, so a little water seeps through and evaporates from the outside. Evaporation takes heat away, so the water inside stays cool, even on a summer afternoon.',
   q: [['Why does water in a matka stay cool?', 'Water evaporating from the outside takes heat away.', 'Clay is always cold.', 'The pot is kept in a fridge.', 'Ice is added every day.'], ['What does "seeps through" mean?', 'slowly passes through', 'freezes', 'boils', 'stays inside'], ['What is a matka made of?', 'clay', 'steel', 'plastic', 'glass']]},
  {t: 'Every Saturday, Gurpreet and her father visit the old people\'s home near their house. She reads the newspaper aloud to Mr Das, whose eyes are weak, and he tells her stories about the city when it had trams. Gurpreet says she learns more history on Saturdays than in school all week.',
   q: [['Why does Gurpreet read the newspaper to Mr Das?', 'His eyes are weak.', 'He cannot speak English.', 'He is too busy.', 'He is her teacher.'], ['What does Mr Das tell her about?', 'the city long ago', 'his school', 'cricket matches', 'cooking'], ['What does Gurpreet mean when she says she learns more history on Saturdays?', 'Mr Das\'s stories teach her about the past.', 'She has history class on Saturdays.', 'She reads history books at the home.', 'She dislikes school.']]},
  {t: 'Volcanoes can be destructive, but they also help. Ash from old eruptions breaks down into rich soil, which is why farms often surround volcanoes. In some countries, the heat under the ground near volcanoes is used to make electricity without burning fuel.',
   q: [['How can volcanoes help farmers?', 'Old ash turns into rich soil.', 'They water the fields.', 'They scare away birds.', 'They make the weather cooler.'], ['What can the heat under the ground be used for?', 'making electricity', 'cooking rice', 'melting ice', 'drying clothes'], ['The passage mainly shows that volcanoes', 'can be harmful and useful', 'are always dangerous', 'only exist in one country', 'never erupt']]},
];
// deeper questions: what a word means, or what you work out from the whole passage
const WHY = /main idea|mainly|story of .* show|mean when|kind of person|feel|lesson|most likely|less useful|change his mind/, DEEP = new RegExp(WHY.source + '|mean|"');
let lastP = [];
function readQ(c, u, l) {
  const fresh = PASSAGES.filter(p => !lastP.includes(p)), p = pick(fresh.length ? fresh : PASSAGES); lastP = [p, ...lastP].slice(0, 5);
  const deep = p.q.filter(x => DEEP.test(x[0])), [q, right, ...w] = pick(l >= 8 || (l === 7 && rnd(2)) ? (deep.length ? deep : p.q) : p.q);
  return wrap({text: u.wp.read, story: p.t, readNow: true, show: `<div class="story long">${readable(p.t)}</div><div class="eq up">${readable(q)}</div>`, sayEn: q, right, cols: 1, aid: tip(WHY.test(q) ? u.wp.readTipWhy : u.wp.readTip), choices: opts(right, w, LINE)});
}

const KINDS = {posQ, synQ, synHard: (c, u) => synQ(c, u, true), grammarQ, buildQ, punctQ, idiomQ, voiceQ, readQ};
const WP = [[['punctQ', 4], ['posQ', 1]], [['posQ', 4], ['punctQ', 1]], [['buildQ', 4], ['posQ', 1]], [['synQ', 4], ['buildQ', 1], ['readQ', 1]], [['grammarQ', 4], ['synQ', 1], ['readQ', 1]],
  [['idiomQ', 4], ['grammarQ', 1], ['readQ', 1]], [['readQ', 3], ['idiomQ', 1], ['synHard', 1], ['grammarQ', 1]], [['voiceQ', 3], ['readQ', 2], ['idiomQ', 1], ['synHard', 1]]];
const weighted = list => { let r = rnd(list.reduce((a, [, w]) => a + w, 0)); for (const [k, w] of list) if ((r -= w) < 0) return k; return list[0][0]; };
// US spelling and usage, for children in the US
const US = [[/\bcolour/g, 'color'], [/\bColour/g, 'Color'], [/favourite/g, 'favorite'], [/neighbour/g, 'neighbor'], [/practising/g, 'practicing'], [/practise/g, 'practice'], [/\bmaths\b/g, 'math'],
  [/\bMr\b(?!\.)/g, 'Mr.'], [/\bMrs\b(?!\.)/g, 'Mrs.'], [/learnt/g, 'learned'], [/litres/g, 'liters'], [/harbour/g, 'harbor'], [/theatre/g, 'theater'], [/spilt/g, 'spilled'], [/beat about the bush/g, 'beat around the bush'], [/a storm in a teacup/g, 'a tempest in a teapot'], [/a drop in the ocean/g, 'a drop in the bucket'], [/\bspelt\b/g, 'spelled'], [/\bmrs\b(?!\.)/g, 'mrs.'], [/\bmr\b(?!\.)/g, 'mr.'], [/\bMaths/g, 'Math'], [/a place where films are shown/g, 'a place where movies are shown'], [/The film starts/g, 'The movie starts'], [/Divide the sweets/g, 'Divide the candy']];
const toUS = x => typeof x === 'string' ? US.reduce((s, [a, b]) => s.replace(a, b), x) : Array.isArray(x) ? x.map(toUS) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, toUS(v)])) : x;
GAMES.push({id: 'wordpower', icon: '📖', age: [9, 13], levels: 8, start: a => 1 + [10, 11, 11.5, 12, 13].filter(x => a >= x).length, up: true, words: true,
  make(l, c) { const q = KINDS[weighted(WP[l - 1])](c, c.t.up, l); if (c.lang.region !== 'IN' && q.aid) q.aid = q.aid.replace(', V3', ''); return c.lang.region === 'US' ? toUS(q) : q; }});
}

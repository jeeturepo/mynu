// English ladder: reading in English, taught at the right level (the TaRL way).
// A short check finds the child's step first: Letters, Words, Sentences, Stories, then Word fun.
// Each round is pitched at that step, and the child moves up as they get it right.
// The English on screen is always English; the instructions follow the child's language.
{
const {pic, shuffle, pick, fill} = GAME_HELPERS;
const rnd = n => Math.floor(Math.random() * n);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const EN = () => LANGS.en.words;
const word = id => EN()[id] || id;
// Every word of a sentence or story is a button: tap it to hear it (read-along)
const readable = text => `<p class="read">${text.split(/(\s+)/).map(w => /\s/.test(w) ? w : `<button class="rw" data-w="${esc(w.replace(/[^A-Za-z'-]/g, ''))}">${esc(w)}</button>`).join('')}</p>`;
const opt = (html, ok, label, cls = 'txt eng') => ({html, ok, label, cls});

// Simple words that a picture shows clearly, short first
const WORDS = [['cat', 'dog', 'sun', 'bus', 'hen', 'cup', 'pig', 'bed', 'box', 'fox', 'hat', 'cow', 'egg'],
  ['fish', 'duck', 'milk', 'kite', 'ship', 'star', 'tree', 'cake', 'drum', 'bell', 'lion', 'goat', 'frog', 'nose', 'ball', 'book', 'shoe']];
const SIGHT = ['the', 'is', 'I', 'can', 'see', 'my', 'go', 'it', 'in', 'on', 'and', 'we', 'like', 'big', 'look', 'to', 'you', 'up', 'no', 'yes', 'am', 'at', 'here'];
const ON = {things: ['cat', 'dog', 'hen', 'duck', 'ball', 'book', 'frog'], places: ['bed', 'chair', 'box', 'tree', 'boat', 'bus']};
const NAMES = ['Aarav', 'Ananya', 'Kabir', 'Zoya', 'Gurpreet', 'Lakshmi', 'Joel', 'Fatima', 'Ravi', 'Meenakshi', 'Tenzin', 'Ishaan'];
const COUNT = {mango: 'mangoes', ball: 'balls', star: 'stars', duck: 'ducks', kite: 'kites', apple: 'apples', egg: 'eggs', flower: 'flowers'};
// Short stories from everyday Indian life. The right answer is listed first; choices are shuffled.
const STORIES = [
  {t: 'Tenzin has a little brown puppy. Every morning they walk to the park. The puppy runs after a yellow ball. Then they go home and drink water.', q: [['What colour is the ball?', 'yellow', 'brown', 'red'], ['Where do they walk?', 'to the park', 'to school', 'to the shop']]},
  {t: 'Priya and her father make paper boats. They put the boats in the rain water. Priya\'s boat is green. It floats far away.', q: [['What do they make?', 'paper boats', 'kites', 'rotis'], ['What colour is Priya\'s boat?', 'green', 'blue', 'white']]},
  {t: 'Arjun\'s grandmother tells him a story at bedtime. It is about a clever crow. Arjun closes his eyes and falls asleep.', q: [['Who tells the story?', 'his grandmother', 'his teacher', 'his sister'], ['What is the story about?', 'a clever crow', 'a big lion', 'a fast car']]},
  {t: 'Sana goes to the shop with five rupees. She buys two toffees. One is for her and one is for her brother Imran.', q: [['What does Sana buy?', 'two toffees', 'a balloon', 'a pencil'], ['Who gets the other toffee?', 'her brother', 'her friend', 'her mother']]},
  {t: 'On Sunday, Rohan washes the car with his mother. They use a bucket of water and soap. The car is very clean and shiny.', q: [['What do they wash?', 'the car', 'the dog', 'the floor'], ['When do they wash it?', 'on Sunday', 'on Monday', 'at night']]},
  {t: 'Nisha plants a sunflower seed in a small pot. She keeps the pot near the window. After many days, a tall yellow flower grows.', q: [['Where is the pot?', 'near the window', 'under the bed', 'in the car'], ['What colour is the flower?', 'yellow', 'red', 'blue']]},
  {t: 'The school bus is late today. The children wait at the gate. Dev reads his book while he waits. At last the bus comes.', q: [['What does Dev do while he waits?', 'reads his book', 'eats a mango', 'plays cricket'], ['Where do the children wait?', 'at the gate', 'in the park', 'on the roof']]},
  {t: 'Aisha draws a picture of her family. She draws her mother, her father and her baby sister. She gives the picture to her teacher.', q: [['Who does Aisha draw?', 'her family', 'her school', 'her cat'], ['Who gets the picture?', 'her teacher', 'her mother', 'her sister']]},
  {t: 'It is very hot in the afternoon. Vikram sits under a big tree. A cool wind blows. He eats a slice of watermelon.', q: [['Where does Vikram sit?', 'under a big tree', 'on the roof', 'in the bus'], ['What does he eat?', 'watermelon', 'a roti', 'rice']]},
  {t: 'Maya lost her pencil at school. Her friend Lucy has two pencils. Lucy gives one to Maya. Maya says thank you.', q: [['What did Maya lose?', 'her pencil', 'her bag', 'her shoe'], ['Who gives Maya a pencil?', 'Lucy', 'her teacher', 'her brother']]},
  {t: 'Ravi has a red kite. He goes up to the roof. The wind is strong. The kite flies high.', q: [['What colour is the kite?', 'red', 'blue', 'green'], ['Where does Ravi go?', 'the roof', 'the school', 'the shop']]},
  {t: 'Meera helps her mother in the kitchen. They make hot rotis. Meera puts ghee on each roti. Then they eat together.', q: [['What do they make?', 'rotis', 'cake', 'ice cream'], ['Who helps in the kitchen?', 'Meera', 'Ravi', 'the cat']]},
  {t: 'It is raining. Zoya takes her blue umbrella. She jumps in a puddle. Splash! Her shoes get wet.', q: [['What colour is the umbrella?', 'blue', 'red', 'green'], ['What gets wet?', 'her shoes', 'her book', 'her hat']]},
  {t: 'Kabir goes to the market with his grandfather. They buy mangoes and bananas. Kabir carries the bag. It is heavy!', q: [['What do they buy?', 'mangoes and bananas', 'milk and bread', 'toys'], ['Who carries the bag?', 'Kabir', 'his grandfather', 'the shopkeeper']]},
  {t: 'A little monkey sits in a tree. It sees a red ball on the ground. The monkey jumps down and plays with it. What fun!', q: [['Where does the monkey sit?', 'in a tree', 'in a car', 'on a bed'], ['What does the monkey see?', 'a red ball', 'a banana', 'a kite']]},
  {t: 'Today is Diwali. Ananya lights a diya. Her brother makes a rangoli at the door. The house looks bright and happy.', q: [['Who makes the rangoli?', 'her brother', 'her mother', 'her friend'], ['Where is the rangoli?', 'at the door', 'on the roof', 'in the car']]},
  {t: 'Gurpreet plays cricket with his friends. He hits the ball very hard. The ball goes over the wall! Everyone laughs.', q: [['What game do they play?', 'cricket', 'football', 'kho-kho'], ['Where does the ball go?', 'over the wall', 'into the river', 'under the bed']]},
  {t: 'Fatima has a pet cat. The cat is white and soft. It sleeps on her bed. At night it says meow.', q: [['What colour is the cat?', 'white', 'black', 'brown'], ['Where does the cat sleep?', 'on her bed', 'in a tree', 'in the kitchen']]},
  {t: 'The school bus comes at eight. Tenzin runs to the gate with his bag. He waves goodbye to his mother. He is happy to see his friends.', q: [['When does the bus come?', 'at eight', 'at ten', 'at night'], ['Who does Tenzin wave to?', 'his mother', 'his teacher', 'the driver']]},
  {t: 'Lakshmi and her grandmother plant seeds in a pot. They give the seeds water every day. Soon there are green leaves!', q: [['Who plants seeds with Lakshmi?', 'her grandmother', 'her teacher', 'her friend'], ['Where do they plant the seeds?', 'in a pot', 'in a box', 'in a bag']]},
  {t: 'Joel goes to the beach. He builds a big sand castle. A wave comes and washes it away. Joel builds it again!', q: [['What does Joel build?', 'a sand castle', 'a kite', 'a boat'], ['What washes it away?', 'a wave', 'the rain', 'a dog']]},
  {t: 'Ishaan visits his aunt in the village. A cow and a calf live there. Ishaan gives the calf some grass. The calf licks his hand!', q: [['Who does Ishaan visit?', 'his aunt', 'his teacher', 'his friend'], ['What does Ishaan give the calf?', 'grass', 'a ball', 'milk']]},
];
// Longer stories for the top step, each with a question that needs the reason, not just a word from the story
const LONG = [
  {t: 'It is the day of the school sports race. Aarav ties his shoes tight. The race starts and he runs fast. Then he sees his friend Joel fall down. Aarav stops and helps Joel get up. They finish the race together, last of all. The teacher says they are the kindest runners.', q: [['Why does Aarav stop running?', 'his friend falls down', 'he is tired', 'his shoe is open'], ['How do they finish the race?', 'together', 'first', 'they do not finish']]},
  {t: 'Zoya wants to make a card for her grandfather. She has paper but no colours. Her brother gives her his old crayons. Zoya draws a big yellow sun and a green tree. She writes Happy Birthday at the top. Her grandfather keeps the card on his table.', q: [['Why does Zoya make a card?', 'for her grandfather\'s birthday', 'for school', 'to sell it'], ['Who gives her the crayons?', 'her brother', 'her grandfather', 'her teacher']]},
  {t: 'Rani wants to buy a gift for her friend. She has saved twenty rupees. The toy she likes costs thirty rupees. So she makes a card with her own drawing instead. Her friend loves it.', q: [['Why does Rani make a card?', 'the toy costs too much', 'she likes drawing', 'her friend asked'], ['How much has Rani saved?', 'twenty rupees', 'thirty rupees', 'ten rupees']]},
  {t: 'The class is going on a picnic. Sam forgets his lunch box at home. His friends share their food with him. Sam eats a roti from Neha and an apple from Om. He says thank you to both.', q: [['Why do the friends share their food?', 'Sam forgot his lunch', 'Sam is sad', 'it is his birthday'], ['What does Om give Sam?', 'an apple', 'a roti', 'a sweet']]},
  {t: 'Ayaan wakes up early because it is his first day at a new school. He feels a little scared. His teacher smiles and shows him his seat. A girl called Mira asks him to play. By lunch, Ayaan is happy.', q: [['Why does Ayaan feel scared?', 'it is a new school', 'he is late', 'he lost his bag'], ['Who asks Ayaan to play?', 'Mira', 'his teacher', 'his brother']]},
  {t: 'Grandpa\'s glasses are missing. Everyone looks under the bed and behind the sofa. Little Diya laughs and points. The glasses are on Grandpa\'s head! Grandpa laughs too.', q: [['Why does Diya laugh?', 'the glasses are on his head', 'Grandpa tells a joke', 'the cat jumps'], ['Where does everyone look?', 'under the bed', 'in the car', 'in the garden']]},
  {t: 'In summer the water tank on the roof gets very hot. Kabir\'s mother fills a clay pot with water. The water in the pot stays cool. Kabir drinks a big glass after playing outside. He puts a little water in a bowl for the birds too.', q: [['Why does Kabir\'s mother use a clay pot?', 'it keeps the water cool', 'it is pretty', 'the tank is broken'], ['What does Kabir do for the birds?', 'puts water in a bowl', 'gives them rice', 'makes a nest']]},
  {t: 'Meenakshi\'s class is planting trees near the school gate. Each child gets one small plant. Meenakshi names her plant Chotu. Every morning she gives Chotu some water. One day she sees a tiny new leaf. She runs to tell her teacher.', q: [['Why does Meenakshi run to her teacher?', 'to tell her about the new leaf', 'she is late', 'it is raining'], ['What is the plant\'s name?', 'Chotu', 'Meenakshi', 'Gate']]},
];
const SILLY = [['The bird is in the sky.', true], ['The fish swims in the water.', true], ['We sleep on a bed.', true], ['The cow eats grass.', true], ['We wear shoes on our feet.', true],
  ['A dog has four legs.', true], ['We drink water when we are thirsty.', true], ['The sun is hot.', true], ['Babies drink milk.', true], ['A car has wheels.', true],
  ['We brush our teeth.', true], ['Birds build nests.', true], ['Rain falls from the clouds.', true], ['A chair has legs.', true], ['We read books.', true],
  ['A cat can fly a plane.', false], ['We wear our shoes on our heads.', false], ['The moon is in the kitchen.', false], ['A fish lives in a tree.', false], ['We cook rice in a shoe.', false],
  ['A cow says quack.', false], ['Snow is very hot.', false], ['We sleep on the roof of a bus.', false], ['The table is eating a banana.', false], ['A mango can sing.', false],
  ['The cow is on the tree.', false], ['The fish is riding a bike.', false], ['We eat shoes for lunch.', false], ['The elephant is in my pocket.', false], ['Ice is very hot.', false]];
const recent = []; // stories asked lately, so a child at the top steps doesn't see repeats
const freshStory = list => { const fresh = list.filter(s => !recent.includes(s)); const s = pick(fresh.length ? fresh : list); recent.push(s); if (recent.length > 8) recent.shift(); return s; };
const OPPOSITE = [['big', 'small'], ['hot', 'cold'], ['up', 'down'], ['day', 'night'], ['happy', 'sad'], ['fast', 'slow'], ['old', 'new'], ['full', 'empty'], ['wet', 'dry'], ['open', 'closed'], ['tall', 'short'], ['in', 'out'], ['light', 'heavy'], ['clean', 'dirty'], ['loud', 'quiet'], ['early', 'late'], ['hard', 'soft'], ['near', 'far'], ['push', 'pull'], ['first', 'last']];
const RHYME = [['cat', 'hat', 'bat', 'mat'], ['dog', 'log', 'frog'], ['sun', 'bun', 'run', 'fun'], ['cake', 'lake', 'make'], ['tree', 'bee', 'three', 'see'],
  ['ball', 'wall', 'tall'], ['star', 'car', 'jar'], ['pen', 'hen', 'ten'], ['fish', 'dish', 'wish'], ['bed', 'red', 'head'], ['king', 'ring', 'sing'], ['boat', 'goat', 'coat'],
  ['rain', 'train', 'pain'], ['moon', 'spoon', 'soon'], ['night', 'light', 'kite'], ['bear', 'chair', 'pear'], ['shop', 'top', 'mop'], ['duck', 'truck', 'luck']];
const GAP = [['We drink water from a ___.', 'glass', 'shoe', 'kite'], ['Fish live in ___.', 'water', 'trees', 'beds'], ['A bird can ___.', 'fly', 'read', 'cook'],
  ['I wear shoes on my ___.', 'feet', 'hands', 'nose'], ['We see with our ___.', 'eyes', 'ears', 'toes'], ['Cows give us ___.', 'milk', 'bread', 'shoes'],
  ['At night the sky is ___.', 'dark', 'green', 'hot'], ['A train runs on ___.', 'tracks', 'water', 'clouds'], ['Hens lay ___.', 'eggs', 'milk', 'rice'],
  ['We fly kites when it is ___.', 'windy', 'sleepy', 'hungry'], ['We go to school to ___.', 'learn', 'sleep', 'swim'], ['Ice is very ___.', 'cold', 'hot', 'loud'],
  ['We use a spoon to eat ___.', 'rice', 'shoes', 'books'], ['The sun is in the ___.', 'sky', 'box', 'river'], ['We read a ___.', 'book', 'spoon', 'chair'],
  ['A cat says ___.', 'meow', 'moo', 'quack'], ['We sleep at ___.', 'night', 'noon', 'school'], ['I brush my ___ every morning.', 'teeth', 'shoes', 'books'],
  ['The baby is ___, so she cries.', 'hungry', 'happy', 'tall'], ['We wear a coat when it is ___.', 'cold', 'hot', 'sunny'], ['A ship sails on the ___.', 'sea', 'road', 'sky']];

const levels = {
  // 1 Letters: the first sound of a picture, a letter from its name, capital and small
  1(c) {
    // c and k sound the same at the start of a word, so they are never offered together
    const abc = LANGS.en.alphabet.filter(p => !p[2] && PIC_OK(p[1])), [l, w] = pick(abc), same = {c: 'k', k: 'c'}[l];
    const others = shuffle(abc.filter(p => p[0] !== l && p[0] !== same)).slice(0, 2).map(p => p[0]);
    const kind = rnd(3);
    if (kind === 0) return {text: fill(c.t.picLetter, {x: word(w)}), sayEn: word(w), show: `<div class="show one">${pic(w)}</div>`, cols: 3, right: LANGS.en.letterSay(l, word(w)), rightEn: true,
      choices: shuffle([l, ...others]).map(x => opt(x.toUpperCase() + ' ' + x, x === l, x))};
    if (kind === 1) return {text: c.t.eng.hearLetter, sayEn: l.toUpperCase(), cols: 3, right: l.toUpperCase(), rightEn: true,
      choices: shuffle([l, ...others]).map(x => opt(x.toUpperCase(), x === l, x))};
    return {text: fill(c.t.caseMatch, {L: l.toUpperCase()}), show: `<div class="letter">${l.toUpperCase()}</div>`, cols: 3, right: l.toUpperCase(), rightEn: true,
      choices: shuffle([l, ...others]).map(x => opt(x, x === l, x))};
  },
  // 2 Words: read a word and find its picture, or hear a word and find it written
  2(c) {
    const list = (rnd(2) ? WORDS[0] : WORDS[1]).filter(PIC_OK);
    if (!c.placing && rnd(4) === 0) { // build the word from letter tiles
      const id = pick(WORDS[0].filter(PIC_OK)), t = word(id).split(''), extra = shuffle('abcdefghijklmnoprstuw'.split('').filter(x => !t.includes(x))).slice(0, 2);
      return {kind: 'build', en: true, text: fill(c.t.word, {x: word(id)}), sayEn: word(id), show: `<div class="show one">${pic(id)}</div>`, target: t, tiles: shuffle([...t, ...extra]), right: word(id), rightEn: true};
    }
    if (rnd(3)) {
      const [id, ...rest] = shuffle(list).slice(0, 3);
      return {text: c.t.eng.readPick, show: `<div class="eword">${readable(word(id))}</div>`, cols: 3, right: word(id), rightEn: true,
        choices: shuffle([id, ...rest]).map(x => ({html: pic(x), ok: x === id, label: word(x)}))};
    }
    // sight words, or a word with look-alikes (cat, cap, cut)
    const pool = rnd(2) ? SIGHT : list.map(word), w = pick(pool);
    const near = shuffle(pool.filter(x => x !== w && (x[0] === w[0] || x.length === w.length))).concat(shuffle(pool.filter(x => x !== w))).filter((x, i, a) => a.indexOf(x) === i).slice(0, 3);
    return {text: c.t.eng.hearPick, sayEn: w, cols: 2, right: w, rightEn: true, choices: shuffle([w, ...near]).map(x => opt(esc(x), x === w, x))};
  },
  // 3 Sentences: read a sentence, find the picture that matches it
  3(c) {
    const kind = rnd(3);
    if (kind === 0) {
      const ids = shuffle(WORDS[0].concat(WORDS[1]).filter(x => PIC_OK(x) && !['milk', 'sun'].includes(x))).slice(0, 3), w0 = word(ids[0]), s = `I see ${/^[aeiou]/.test(w0) ? 'an' : 'a'} ${w0}.`;
      return {text: c.t.eng.readSentence, show: readable(s), sayEn: '', cols: 3, right: s, rightEn: true, choices: shuffle(ids.map((x, i) => ({html: pic(x), ok: i === 0, label: word(x)})))};
    }
    if (kind === 1) {
      // on or under: drawn as a stack, with no words in the pictures, so the small word decides
      const things = shuffle(ON.things.filter(PIC_OK)), places = shuffle(ON.places.filter(PIC_OK)), [a, a2] = things, [b] = places, under = rnd(2);
      const s = `The ${word(a)} is ${under ? 'under' : 'on'} the ${word(b)}.`;
      const stack = (x, y, below) => `<span class="stack">${below ? `<i>${PIC[y]}</i><i>${PIC[x]}</i>` : `<i>${PIC[x]}</i><i>${PIC[y]}</i>`}</span>`;
      return {text: c.t.eng.readSentence, show: readable(s), cols: 3, right: s, rightEn: true,
        choices: shuffle([[a, under], [a, !under], [a2, under]].map(([x, u], i) => ({html: stack(x, b, u), ok: i === 0, label: `${word(x)} ${u ? 'under' : 'on'}`, cls: 'pairs'})))};
    }
    if (rnd(3) === 0) { // big or small
      const [a, a2] = shuffle(['elephant', 'dog', 'cat', 'ball', 'tree', 'house', 'fish', 'duck'].filter(PIC_OK)), big = rnd(2), s = `The ${word(a)} is ${big ? 'big' : 'small'}.`;
      const size = (x, b) => `<span class="pic ${b ? 'huge' : 'tiny'}">${PIC[x]}</span>`;
      return {text: c.t.eng.readSentence, show: readable(s), cols: 3, right: s, rightEn: true,
        choices: shuffle([[a, big], [a, !big], [a2, big]].map(([x, b], i) => ({html: size(x, b), ok: i === 0, label: `${word(x)} ${b ? 'big' : 'small'}`})))};
    }
    const id = pick(Object.keys(COUNT).filter(PIC_OK)), n = 2 + rnd(4), name = pick(NAMES), s = `${name} has ${['', '', 'two', 'three', 'four', 'five'][n]} ${COUNT[id]}.`;
    const ns = shuffle([n, ...shuffle([2, 3, 4, 5].filter(x => x !== n)).slice(0, 2)]);
    return {text: c.t.eng.readSentence, show: readable(s), cols: 3, right: s, rightEn: true,
      choices: ns.map(x => ({html: `<span class="grp">${pic(id).repeat(x)}</span>`, ok: x === n, label: String(x), cls: 'grp-choice'}))};
  },
  // 4 Stories: read a short story (or have it read aloud), then answer a question about it
  4(c) {
    if (!c.placing && rnd(4) === 0) return levels[5](c, true); // a little word fun now and then
    const L = c.lang.region ? localize(LANGS.en, c.lang.region).swapText : s => s, st0 = freshStory(STORIES), st = {t: L(st0.t), q: st0.q.map(x => x.map(L))}, [q, right, ...wrong] = pick(st.q);
    return {text: c.t.eng.readStory, story: st.t, show: `<div class="story">${readable(st.t)}</div><p class="eq">${readable(q)}</p>`, sayEn: c.placing ? '' : q, cols: 1, right, rightEn: true,
      choices: shuffle([right, ...wrong]).map(x => opt(esc(x), x === right, x, 'txt eng wide'))};
  },
  // 5 Word fun: opposites, rhymes and the missing word
  5(c, short) {
    if (!short && rnd(5) === 0) { // longer stories with a "why" question for the strongest readers
      const L = c.lang.region ? localize(LANGS.en, c.lang.region).swapText : s => s, st0 = freshStory(LONG), st = {t: L(st0.t), q: st0.q.map(x => x.map(L))}, [q, right, ...wrong] = pick(st.q);
      return {text: c.t.eng.readStory, story: st.t, show: `<div class="story">${readable(st.t)}</div><p class="eq">${readable(q)}</p>`, sayEn: c.placing ? '' : q, cols: 1, right, rightEn: true,
        choices: shuffle([right, ...wrong]).map(x => opt(esc(x), x === right, x, 'txt eng wide'))};
    }
    if (!c.placing && rnd(4) === 0) { // silly or sensible? (two choices, so not in the level check)
      const [s, ok] = pick(SILLY);
      return {text: c.t.eng.silly, show: readable(s), cols: 2, right: s, rightEn: true,
        choices: [{html: '✅', ok, label: 'sensible'}, {html: '😂', ok: !ok, label: 'silly'}]};
    }
    const kind = rnd(3);
    if (kind === 0) {
      // size words are kept apart, so "tall" never has "small" as a wrong answer that could also fit
      // words that can be opposites of each other's pairs are never offered together: big/tall/short/small, loud/quiet/soft/hard
      const NEAR = [['big', 'small', 'tall', 'short'], ['loud', 'quiet', 'soft', 'hard'], ['light', 'heavy', 'dark'], ['old', 'new', 'young']], [a, b] = shuffle(pick(OPPOSITE));
      const wrong = shuffle(OPPOSITE.flat().filter(x => x !== a && x !== b && !NEAR.some(g => g.includes(a) && g.includes(x)))).slice(0, 2);
      return {text: fill(c.t.eng.opposite, {w: a}), sayEn: a, cols: 3, right: `${a}, ${b}`, rightEn: true, choices: shuffle([b, ...wrong]).map(x => opt(esc(x), x === b, x))};
    }
    if (kind === 1) {
      const g = pick(RHYME), [a, b] = shuffle(g), wrong = shuffle(RHYME.filter(x => x !== g).flat()).slice(0, 2);
      return {text: fill(c.t.eng.rhyme, {w: a}), sayEn: a, cols: 3, right: `${a}, ${b}`, rightEn: true, choices: shuffle([b, ...wrong]).map(x => opt(esc(x), x === b, x))};
    }
    const [s, right, ...wrong] = pick(GAP);
    return {text: c.t.eng.gap, show: readable(s), sayEn: c.placing ? '' : s.replace('___', 'blank'), cols: 3, right: s.replace('___', right), rightEn: true,
      choices: shuffle([right, ...wrong]).map(x => opt(esc(x), x === right, x))};
  },
};

GAMES.push({id: 'english', icon: '📚', age: [5, 10], levels: 5, check: true, start: a => a < 6 ? 1 : a < 7 ? 2 : a < 9 ? 3 : 4,
  make: (l, c) => ({...levels[l](c), step: l}), stepName: (c, l) => c.t.eng.steps[l - 1]});
// Hindi and English instructions for these games live in lang/*.js under t.eng
window.ENGLISH = {readable, STORIES, LONG, RHYME, OPPOSITE, GAP, SIGHT, SILLY};
}

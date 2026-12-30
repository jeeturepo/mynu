// English. To add a language, copy this file, translate every value, keep every key,
// add it to index.html and to LANG_ORDER in app.js. Run `node test/content.mjs` to check nothing is missing.
(window.LANGS ??= {}).en = {
  name: 'English', voice: ['en-IN', 'en-GB', 'en-US', 'en'],
  // Words: one name per picture. pl = plural, used in "How many ...?"
  words: {
    elephant: 'elephant', tiger: 'tiger', peacock: 'peacock', cow: 'cow', monkey: 'monkey', camel: 'camel',
    parrot: 'parrot', dog: 'dog', cat: 'cat', lion: 'lion', horse: 'horse', fish: 'fish', duck: 'duck',
    goat: 'goat', rabbit: 'rabbit', owl: 'owl', bear: 'bear', buffalo: 'buffalo', hen: 'hen', frog: 'frog',
    butterfly: 'butterfly', pigeon: 'pigeon', pig: 'pig', fox: 'fox', zebra: 'zebra', bird: 'bird',
    mango: 'mango', banana: 'banana', apple: 'apple', grapes: 'grapes', watermelon: 'watermelon', coconut: 'coconut',
    orange: 'orange', pineapple: 'pineapple', lemon: 'lemon', tomato: 'tomato', carrot: 'carrot', corn: 'corn',
    brinjal: 'brinjal', potato: 'potato', onion: 'onion', peas: 'peas', chilli: 'chilli',
    auto: 'auto rickshaw', bus: 'bus', train: 'train', bicycle: 'bicycle', car: 'car', boat: 'boat',
    plane: 'aeroplane', tractor: 'tractor', scooter: 'scooter', truck: 'truck', ship: 'ship', jeep: 'jeep', van: 'van',
    ball: 'ball', kite: 'kite', diya: 'diya', umbrella: 'umbrella', drum: 'drum', book: 'book', cup: 'cup',
    spoon: 'spoon', house: 'house', tree: 'tree', flower: 'flower', sun: 'sun', moon: 'moon', star: 'star',
    clock: 'clock', shoe: 'shoe', schoolbag: 'school bag', roti: 'roti', rice: 'rice', milk: 'milk', egg: 'egg',
    tap: 'tap', lotus: 'lotus', bell: 'bell', glasses: 'glasses', brick: 'brick', wool: 'wool', yoyo: 'yo-yo',
    bow: 'bow and arrow', tooth: 'tooth', box: 'box', bag: 'bag', bed: 'bed', hat: 'hat', insect: 'insect',
    queen: 'queen', watch: 'watch', nest: 'nest', rainbow: 'rainbow', igloo: 'igloo', umbrella2: 'umbrella',
    eye: 'eye', ear: 'ear', nose: 'nose', hand: 'hand', foot: 'foot', mouth: 'mouth', boy: 'boy', woman: 'woman',
    forest: 'forest', drop: 'dew drop', one: 'one', pencil: 'pencil', sweet: 'toffee', balloon: 'balloon',
    notebook: 'notebook', bread: 'bread', toycar: 'toy car', fruit: 'fruit', cake: 'cake', ring: 'ring',
    rose: 'rose', chair: 'chair', bird2: 'bird', drum2: 'drum', bell2: 'bell', gift: 'gift', map: 'map', web: 'web',
    pen: 'pen', key: 'key', leaf: 'leaf', crocodile: 'crocodile', icecream: 'ice cream', violin: 'violin', tools: 'tools',
    flag: 'flag', triangle: 'triangle', crayons: 'crayons', bangle: 'bangle', shirt: 'shirt', cap: 'cap',
    bat: 'cricket bat', bottle: 'bottle', top: 'top', soap: 'soap', toothbrush: 'toothbrush', comb: 'comb', water: 'water', building: 'building',
  },
  plural: {
    mango: 'mangoes', banana: 'bananas', diya: 'diyas', kite: 'kites', star: 'stars', ball: 'balls', duck: 'ducks',
    elephant: 'elephants', flower: 'flowers', apple: 'apples', fish: 'fish', egg: 'eggs', balloon: 'balloons',
  },
  colours: { red: 'red', blue: 'blue', yellow: 'yellow', green: 'green', orange: 'orange', pink: 'pink',
    purple: 'purple', white: 'white', black: 'black', brown: 'brown' },
  shapes: { circle: 'circle', square: 'square', triangle: 'triangle', rectangle: 'rectangle', star: 'star',
    heart: 'heart', oval: 'oval', diamond: 'diamond' },
  cats: { animal: 'an animal', food: 'a fruit or vegetable', vehicle: 'something you can ride', body: 'a part of the body' },
  // Sounds animals make. Animals without a sound get a short fact instead.
  sounds: {
    cow: 'The cow says moo!', dog: 'The dog says woof woof!', cat: 'The cat says meow!', duck: 'The duck says quack quack!',
    lion: 'The lion says roar!', hen: 'The hen says cluck cluck!', goat: 'The goat says maa maa!', horse: 'The horse says neigh!',
    frog: 'The frog says ribbit!', owl: 'The owl says hoo hoo!', elephant: 'The elephant has a long trunk!',
    peacock: 'The peacock dances in the rain!', parrot: 'The parrot can talk!', monkey: 'The monkey loves to climb!',
    camel: 'The camel walks in the desert!', tiger: 'The tiger has stripes!', fish: 'The fish swims in water!',
    rabbit: 'The rabbit hops, hop hop!', bear: 'The bear says grrr!', buffalo: 'The buffalo loves the water!',
    butterfly: 'The butterfly flies from flower to flower!', pigeon: 'The pigeon says coo coo!',
  },
  // Letters game: each letter with a word that starts with its sound.
  alphabet: [
    ['a', 'apple'], ['b', 'banana'], ['c', 'cat'], ['d', 'dog'], ['e', 'egg'], ['f', 'fish'], ['g', 'goat'], ['h', 'house'],
    ['i', 'icecream'], ['j', 'jeep', 'weak'], ['k', 'kite'], ['l', 'lion'], ['m', 'mango'], ['n', 'nose'], ['o', 'orange'], ['p', 'parrot'],
    ['q', 'queen', 'weak'], ['r', 'rainbow'], ['s', 'sun'], ['t', 'tiger'], ['u', 'umbrella'], ['v', 'violin'], ['w', 'watch'], ['y', 'yoyo'],
    ['z', 'zebra'],
  ],
  letterSay: (l, w) => `${l.toUpperCase()}, for ${w}`,
  caseMatch: true, // has capital and small letters
  caseOnly: ['x'], // letters with no good picture word: used only in the capital/small game
  // Make a word: picture id and the tiles that spell it, from short to long.
  spell: [
    [['cat', 'c a t'], ['dog', 'd o g'], ['sun', 's u n'], ['bus', 'b u s'], ['hen', 'h e n'], ['cup', 'c u p'],
     ['pig', 'p i g'], ['bed', 'b e d'], ['box', 'b o x'], ['fox', 'f o x'], ['van', 'v a n'], ['hat', 'h a t']],
    [['fish', 'f i s h'], ['duck', 'd u c k'], ['milk', 'm i l k'], ['kite', 'k i t e'], ['ship', 's h i p'],
     ['star', 's t a r'], ['tree', 't r e e'], ['cake', 'c a k e'], ['drum', 'd r u m'], ['bell', 'b e l l'],
     ['lion', 'l i o n'], ['goat', 'g o a t'], ['frog', 'f r o g'], ['nose', 'n o s e']],
    [['mango', 'm a n g o'], ['tiger', 't i g e r'], ['horse', 'h o r s e'], ['train', 't r a i n'],
     ['apple', 'a p p l e'], ['house', 'h o u s e'], ['clock', 'c l o c k'], ['chair', 'c h a i r'], ['lemon', 'l e m o n'],
     ['onion', 'o n i o n'], ['zebra', 'z e b r a']],
  ],
  spellSay: w => `Make the word ${w}.`,
  names: ['Aarav', 'Ananya', 'Kabir', 'Zoya', 'Gurpreet', 'Lakshmi', 'Joel', 'Fatima', 'Ravi', 'Meenakshi', 'Tenzin', 'Ishaan'],
  // Number words in the Indian system (lakh, crore)
  numberWords(n) {
    const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
      'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
    const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
    const two = x => x < 20 ? ones[x] : tens[Math.floor(x / 10)] + (x % 10 ? '-' + ones[x % 10] : '');
    const three = x => (x >= 100 ? ones[Math.floor(x / 100)] + ' hundred' + (x % 100 ? ' ' : '') : '') + (x % 100 ? two(x % 100) : '');
    if (n === 0) return 'zero';
    const parts = [], cr = Math.floor(n / 1e7), lk = Math.floor(n / 1e5) % 100, th = Math.floor(n / 1000) % 100, rest = n % 1000;
    if (cr) parts.push(three(cr) + ' crore');
    if (lk) parts.push(two(lk) + ' lakh');
    if (th) parts.push(two(th) + ' thousand');
    if (rest) parts.push(three(rest));
    return parts.join(' ');
  },
  places: ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'lakhs', 'ten lakhs'],
  fraction(n, d) {
    const ord = {2: 'half', 3: 'third', 4: 'fourth', 5: 'fifth', 6: 'sixth', 7: 'seventh', 8: 'eighth', 9: 'ninth', 10: 'tenth', 12: 'twelfth'};
    const num = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'][n];
    let w = ord[d];
    if (n !== 1) w = d === 2 ? 'halves' : w + 's';
    return d === 2 && n === 1 ? 'one half' : `${num} ${w}`;
  },
  time(h, m) {
    const hr = x => ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'][x % 12];
    if (m === 0) return `${hr(h)} o'clock`;
    if (m === 30) return `half past ${hr(h)}`;
    if (m === 15) return `quarter past ${hr(h)}`;
    if (m === 45) return `quarter to ${hr(h + 1)}`;
    if (m < 30) return `${this.numberWords(m)} past ${hr(h)}`;
    return `${this.numberWords(60 - m)} to ${hr(h + 1)}`;
  },
  t: {
    appName: "Mynu's Garden",
    who: 'Who is playing?',
    hello: 'Hi {name}! What shall we play?', helloNoName: 'Hi! What shall we play?',
    praise: ['Yes!', 'You found it!', "That's right!", 'Well done!', 'You looked carefully!', 'You got it!'],
    again: ["Let's look again.", 'Try another one.', 'Not that one. Look again.'],
    hint: 'Look, here it is.',
    roundDone: 'You did it! A new flower for your garden.',
    sessionDone: 'Mynu is sleepy now. Playtime is over. Bye bye!',
    mealPause: 'Mynu is chewing slowly. Yum! What is on your plate? Tell your grown-up.',
    garden: 'Your garden', gardenSay: 'Look at your garden!',
    games: {
      explore: 'Touch and hear', find: 'Where is it?', colours: 'Balloon colours', shapes: 'Shapes', count: 'Counting',
      letters: 'Letters', patterns: 'What comes next?', sums: 'Add and take away', words: 'Make a word', shop: 'Rupee shop',
      english: 'English ladder',       tables: 'Times tables', bignum: 'Big numbers', fractions: 'Share the roti', clock: 'Tell the time',
    },
    explore: 'Touch a picture.',
    find: 'Where is the {x}?', findCat: 'Which one is {c}?',
    colour: 'Pop the {c} balloon.', colourOf: 'What colour is the {x}?',
    shape: 'Find the {s}.', sides: 'Which shape has {n} sides?',
    count: 'How many {x}?', more: 'Which side has more?', tens: 'How many in all?',
    letterPic: 'Which picture starts with {l}?', picLetter: 'What does {x} start with?', caseMatch: 'Find the small letter for {L}.',
    hearLetter: 'Which letter makes this sound? {l}.',
    next: 'What comes next?',
    plus: 'What is {a} plus {b}?', minus: 'What is {a} take away {b}?', missing: 'What number goes in the box?',
    story: '{n} has {a} mangoes and gets {b} more. How many mangoes now?',
    lastOne: 'One last game, then Mynu goes to sleep.', fewMinutes: 'Just a little more play today, then Mynu goes to sleep.',
    mealReady: 'Tap Mynu when you are ready.', mealWait: "Now it's time to eat. Mynu is eating too. Bye bye!",
    talk: ['What is on your plate? Tell your grown-up.', 'Can you find something yellow in your food?', 'How many rotis are on the plate? Count them together.',
      'Is your food hot or cold?', 'Which food is your favourite? Why?', 'Can you find something green to eat?', 'Take a small bite and tell your grown-up how it tastes.'],
    missions: ['Can you find three red things at home?', 'Count the spoons in the kitchen.', 'Find something round, like a ball or a roti.',
      'Can you hop like a frog five times?', 'Tell your grown-up the name of one animal you saw today.', 'Look out of the window. What colour is the sky?',
      'Find something that starts with the same sound as your name.', 'Help put out the plates for the next meal.'],
    finishUp: 'Mynu is getting sleepy. Finish what you are making, then tap the 👍.', lastGame: 'That was the last game for now.', awake: 'Mynu is awake! Tap Mynu to play.',
    eng: {steps: ['Letters', 'Words', 'Sentences', 'Stories', 'Word fun'],
      checkStart: "Let's read together! Let's see where we start climbing.", recheckStart: "Let's read a few together, just for fun!",
      checkDone: "Great reading! We'll start climbing at {l}.", keepClimbing: "Lovely reading! Let's keep climbing.", climbed: 'You climbed up to {l}!',
      silly: 'Read it. Is it sensible or silly?',
      tips: ['Point to a letter at home, on a packet or a sign, and ask its sound.', 'Write three small words on paper and ask them to read them to you.',
        'Ask them to read one sentence aloud from a book or a newspaper headline.', 'Ask them to read a short story aloud to you, then tell it back in their own words.',
        'Ask them why something happened in a story you read together.'],
      hearLetter: 'Listen. Which letter is it?', readPick: 'Read the word. Which picture is it?', hearPick: 'Listen, then find the word.',
      readSentence: 'Read the sentence. Which picture matches?', readStory: 'Read the story, then answer.', readToMe: 'Read to me',
      opposite: 'What is the opposite of {w}?', rhyme: 'Which word rhymes with {w}?', gap: 'Read it. Which word fits?'},
    word: 'Make the word {x}.',
    pay: 'The {x} costs {p} rupees. Pay for it.', tooMuch: "That's too much. Tap a coin to take it back.", paid: 'Paid!',
    change: 'The {x} costs {p} rupees. You give {g} rupees. How much do you get back?',
    twoItems: 'The {x} costs {p} rupees and the {y} costs {q} rupees. How much for both?',
    times: 'What is {a} times {b}?', divide: 'What is {a} divided by {b}?',
    blocks: 'What number is this?', bigger: 'Which number is bigger?', read: 'Find {w}.', place: 'In {n}, what place is the {d} in?',
    part: 'What part of the roti is coloured?', bigFrac: 'Which is more roti?', same: 'Which is the same as {f}?',
    clock: 'What time is it?',
    stars: 'stars', starsGot: 'You got {n} stars!', starsGot1: 'You got 1 star!', starsGot0: 'You tried so hard! Mynu is proud of you.', sticker: 'Pick a sticker for your book!', stickers: 'Sticker book',
    newThing: 'Something new for Mynu!', dress: 'Dress up Mynu', scenes: 'Places', locked: 'Collect {n} stars',
    free: 'Free play', rangoli: 'Rangoli', rangoliSay: 'Pick a colour, then touch the rangoli.', music: 'Music',
    musicSay: 'Touch the keys to sing: sa re ga ma pa dha ni sa!',
    stretch: 'Time for a little break! Look out of the window, stretch up high, and wiggle your fingers.',
    dayDone: 'That is all the play for today. See you tomorrow!', forYou: 'For you', allGames: 'More games', level: 'Level {n}',
    mynuPick: "Mynu's pick", sing: ['sa', 're', 'ga', 'ma', 'pa', 'dha', 'ni', 'sa'],
    rupees: '{n} rupees', rupees1: 'one rupee',
    p: {
      gateTitle: 'For grown-ups', gateHold: 'Hold the button to open', gatePw: 'Password', open: 'Open', wrong: "That's not it. Try again.",
      lock: 'Grown-ups', back: 'Back', done: 'Done',
      kids: 'Children', addKid: 'Add a child', name: 'Name (optional)', age: 'Age', years: '{n} years', lang: 'Language',
      avatar: 'Picture', save: 'Save', remove: 'Remove', sureRemove: 'Tap again to remove their garden and progress',
      playTime: 'Play time', rounds: 'Rounds in one sitting', aboutMin: 'about {n} minutes', askMore: 'Ask for the password to play more',
      mealtime: 'Mealtime mode', mealtimeHelp: 'Slower and calmer. After every round Mynu pauses to eat and waits for a tap. No sound effects.',
      sound: 'Sound effects', voice: 'Spoken words', speed: 'Voice speed', slow: 'Slow', normal: 'Normal', test: 'Test voice',
      noVoice: 'This device has no {lang} voice. Pictures and text still work.',
      voiceHelp: 'Android: Settings, then Text-to-speech, then install the voice. iPhone and iPad: Settings, Accessibility, Spoken Content, Voices.',
      progress: 'What they practised', level: 'level {n} of {m}', notYet: 'Not played yet',
      offline: 'Offline', saved: 'Works offline', saving: 'Saving for offline {n}%', update: 'New version ready. Tap to update.',
      unsaved: 'Not saved for offline yet. Tap to try again.', na: 'Online only here', checking: 'Checking offline copy',
      tips: 'Tips for grown-ups', moreTime: 'Play more', moreHelp: 'Starts one more short sitting.',
      showAll: 'Show games for all ages', firstRun: 'Add the first child to start.',
      endNow: 'End playtime now',
      another: 'Start another sitting', sittingMax: 'A sitting also ends after {n} minutes.', autoNext: 'A new sitting can start by itself after a 30 minute break',
      mealStep: 'Mealtime step', step1: '1. Play with pauses', step2: '2. One game before the meal', step3: '3. Talk cards, no games',
      mealStepHelp: 'Move one step every week or two. The aim is meals without the phone.', perKid: 'These settings are for {name}.',
      under2: 'Doctors advise no screens under 2. If you use Mynu, hold the phone together, name the pictures and make the sounds with your child.',
      iphone: "On iPhone, add Mynu to the Home Screen (Share, then Add to Home Screen) so your child's garden and stickers are kept.",
      ageDefaults: 'Set for age {n}: {r} rounds, {d} minutes a day.',
      updateShort: 'Update', version: 'Version {v}', limitReached: "Today's play time is used up. Start another sitting only if you really mean to.",
      pin: 'Grown-up PIN', newPin: 'Choose a 4-digit grown-up PIN for this phone', pinHelp: 'Four numbers. Keep it from the children; it opens the settings and the play limits.', forgotPin: 'Forgot the PIN?', forgotTitle: 'Reset the grown-up PIN', forgotHelp: 'A new PIN can be chosen on this phone after 6 am tomorrow. Children, stars and progress stay. To ask for it, hold the button for 10 seconds, then type RESET.', resetWaiting: 'A new PIN can be chosen here after 6 am tomorrow. Until then the PIN you have still works.', resetCancel: 'Cancel the reset', resetAsked: 'Someone asked to reset the PIN on this phone. If that was not you, cancel it in the grown-ups area.', resetAsked2: 'Someone asked to reset the PIN. A new one can be chosen after 6 am.', wasMe: 'Yes, that was me', holdTen: 'Hold for 10 seconds', typeReset: 'Type RESET to choose a new PIN', resetPin: 'Choose a new PIN',
      pinWasReset: 'The grown-up PIN was reset on: {d}. If that was not you, a child may have done it: check the limits and choose a new PIN.',
      recheck: 'Check the reading step again',
      switchTo: 'Play as {name}',
      breaks: 'Short break after each sitting', daily: 'Play time each day', off: 'No limit', min: '{n} min',
      today: 'Played today: {n} minutes', voiceCheck: 'Voice check', heard: 'If you heard a voice, speech works on this phone.',
      scores: 'Show stars and rewards', resetToday: 'Reset today',
    },
    tips: [
      'Doctors in India (Indian Academy of Pediatrics, 2022) advise no screens under age 2, at most 1 hour a day from 2 to 5 in sittings of 20 to 30 minutes, and under 2 hours a day from 5 to 10. They also advise no screens during meals and for an hour before sleep.',
      'If a screen is part of mealtime today, try to make it a little smaller each week: play only before the meal, then just one round, then talk about the game instead of playing it.',
      'Play together when you can. Say the names out loud, point, and ask "What else is red in our kitchen?" Talking together teaches more than the game does.',
      'Mynu ends each sitting with a rest screen. Let it be the end. A calm "All done, now let us eat" works better than taking the phone away suddenly.',
      'Stars are just for fun. There are no scores to beat, no streaks and nothing to buy. Mistakes are fine: Mynu just says "look again".',
      'For children under 2, this is best as a picture book you hold together, not something they use alone.',
    ],
  },
};

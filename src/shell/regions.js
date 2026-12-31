// Regions: money, prices, names, the number system and a few everyday words, for each place the game is played.
// A language file is written for India; localize() makes the same language fit another region. Checked by test/content.mjs.
// Add a region: copy one below, check every price and name with someone who lives there, then run the check.
window.REGIONS = {
  IN: {name: 'India', flag: '🇮🇳', sym: '₹', numbers: 'indian',
    money: {en: ['rupee', 'rupees', 'Rupee'], hi: ['रुपया', 'रुपये', 'रुपयों']},
    // the shop's wallets by level, the notes used to pay at levels 4 and 6, and the highest price at levels 1 to 3
    wallets: [[1, 2, 5], [1, 2, 5, 10, 20], [5, 10, 20, 50, 100, 200]], notes: [20, 50, 100, 200, 500], caps: [10, 60, 200], haves: [100, 200, 500, 1000],
    coins: v => v < 50, food: null, names: null},
  US: {name: 'United States', flag: '🇺🇸', sym: '$', numbers: 'intl',
    money: {en: ['dollar', 'dollars', 'Dollar'], hi: ['डॉलर', 'डॉलर', 'डॉलरों']},
    wallets: [[1, 5], [1, 5, 10], [1, 5, 10, 20, 50]], notes: [5, 10, 20, 50, 100], caps: [5, 20, 80], haves: [20, 50, 100],
    // whole-dollar prices that a child might see in a shop, for each thing
    prices: {pencil: [1, 2], sweet: [1, 2], balloon: [1, 3], lemon: [1, 2], banana: [1, 2], egg: [1, 2], notebook: [2, 6], milk: [3, 5], bread: [3, 6], kite: [8, 20], ball: [5, 15], soap: [2, 6], book: [8, 25], umbrella: [10, 30], schoolbag: [20, 60], toycar: [8, 30], shoe: [25, 80], bat: [20, 60], cake: [15, 40]}, coins: v => v < 1,
    food: {en: ['pizza', 'pizzas'], hi: ['पिज़्ज़ा', 'पिज़्ज़े']}, skip: ['bat'], words: {en: {sweet: 'candy', schoolbag: 'backpack'}},
    names: ['Emma', 'Liam', 'Noah', 'Ava', 'Mia', 'Mateo', 'Aaliyah', 'Ethan', 'Sofia', 'Jayden', 'Amara', 'Lucas', 'Priya', 'Leo']},
  GB: {name: 'United Kingdom', flag: '🇬🇧', sym: '£', numbers: 'intl',
    money: {en: ['pound', 'pounds', 'Pound'], hi: ['पाउंड', 'पाउंड', 'पाउंडों']},
    wallets: [[1, 2], [1, 2, 5, 10], [1, 2, 5, 10, 20, 50]], notes: [5, 10, 20, 50], caps: [5, 20, 50], haves: [20, 50, 100],
    prices: {pencil: [1, 2], sweet: [1, 2], balloon: [1, 3], lemon: [1, 2], banana: [1, 2], egg: [1, 2], notebook: [1, 4], milk: [1, 2], bread: [1, 3], kite: [5, 15], ball: [3, 10], soap: [1, 3], book: [5, 15], umbrella: [8, 20], schoolbag: [15, 40], toycar: [5, 20], shoe: [20, 45], bat: [15, 40], cake: [10, 30]}, coins: v => v <= 2,
    food: {en: ['pizza', 'pizzas'], hi: ['पिज़्ज़ा', 'पिज़्ज़े']},
    names: ['Olivia', 'Jack', 'Amelia', 'Harry', 'Isla', 'George', 'Freya', 'Arthur', 'Aisha', 'Mohammed', 'Poppy', 'Alfie', 'Ravi', 'Grace']},
  AE: {name: 'UAE', flag: '🇦🇪', sym: 'AED ', numbers: 'intl',
    money: {en: ['dirham', 'dirhams', 'Dirham'], hi: ['दिरहम', 'दिरहम', 'दिरहमों']},
    wallets: [[1, 5], [1, 5, 10, 20], [5, 10, 20, 50, 100]], notes: [10, 20, 50, 100, 200, 500], caps: [8, 40, 150], haves: [50, 100, 200],
    prices: {pencil: [1, 3], sweet: [1, 3], balloon: [1, 5], lemon: [1, 2], banana: [1, 3], egg: [1, 2], notebook: [5, 15], milk: [6, 12], bread: [4, 10], kite: [10, 30], ball: [15, 40], soap: [5, 15], book: [20, 60], umbrella: [25, 70], schoolbag: [60, 150], toycar: [30, 100], shoe: [60, 150], bat: [50, 150], cake: [40, 120]}, coins: v => v < 5,
    food: null,
    names: ['Omar', 'Fatima', 'Ahmed', 'Mariam', 'Zayed', 'Noor', 'Ali', 'Layla', 'Yousef', 'Hessa', 'Arjun', 'Ananya', 'Joel', 'Sara']},
};
window.REGION_ORDER = ['IN', 'US', 'GB', 'AE'];

// A first guess from the phone's settings, with no internet and nothing sent anywhere. The time zone comes first: many phones
// in India are set to "English (US)", so the language tag alone picked the US. The language tag only helps when the zone says nothing.
window.guessRegion = (langs = [], zone = '') => {
  if (/Kolkata|Calcutta/.test(zone)) return 'IN';
  if (/Dubai/.test(zone)) return 'AE';
  if (/London|Belfast|Jersey|Guernsey|Isle_of_Man/.test(zone)) return 'GB';
  if (/^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Indiana|Kentucky|North_Dakota|Juneau|Sitka|Nome|Adak|Menominee|Metlakatla|Yakutat)|^Pacific\/Honolulu|^US\//.test(zone)) return 'US';
  if (zone) return 'IN'; // another time zone: India's content is the reference until a grown-up picks
  for (const l of langs) { const r = String(l).split('-')[1]?.toUpperCase(); if (r === 'UK') return 'GB'; if (REGIONS[r]) return r; }
  return 'IN';
};

// The language, made to fit a region. Texts are written with India's words (rupees, roti), and those words are swapped.
window.localize = (() => {
  const cache = new Map();
  const intl = {
    numberWords(n) {
      const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
        'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
      const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
      const two = x => x < 20 ? ones[x] : tens[Math.floor(x / 10)] + (x % 10 ? '-' + ones[x % 10] : '');
      const and = this.uk ? ' and ' : ' ', three = x => (x >= 100 ? ones[Math.floor(x / 100)] + ' hundred' + (x % 100 ? and : '') : '') + (x % 100 ? two(x % 100) : '');
      if (n === 0) return 'zero';
      const parts = [], m = Math.floor(n / 1e6), th = Math.floor(n / 1000) % 1000, rest = n % 1000;
      if (m) parts.push(three(m) + ' million');
      if (th) parts.push(three(th) + ' thousand');
      // in the UK: "three hundred and nineteen thousand, two hundred and fifty-six"; "six thousand and eighteen"
      if (rest) parts.push((this.uk && parts.length && rest < 100 ? 'and ' : '') + three(rest));
      return parts.join(this.uk ? ', ' : ' ').replace(/, and /g, ' and ');
    },
    places: ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions'],
  };
  const swap = (x, f) => typeof x === 'string' ? f(x) : Array.isArray(x) ? x.map(y => swap(y, f)) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, swap(v, f)])) : x;
  return (L, code) => {
    const key = L.voice + code; if (cache.has(key)) return cache.get(key);
    const R = REGIONS[code] || REGIONS.IN, lc = /^hi/.test(L.voice) ? 'hi' : 'en', [one, many, cap] = R.money[lc], food = R.food?.[lc];
    let f = s => s;
    if (code !== 'IN') f = lc === 'en'
      ? s => s.replace(/\bRupee\b/g, cap).replace(/\brupees\b/g, many).replace(/\brupee\b/g, one).replace(/₹/g, R.sym)
          .replace(/\brotis\b/g, food ? food[1] : 'rotis').replace(/\broti\b/g, food ? food[0] : 'roti')
      : s => s.replace(/रुपयों/g, cap).replace(/रुपये/g, many).replace(/रुपया/g, one).replace(/₹/g, R.sym)
          .replace(/कितनी रोटियाँ/g, food ? 'कितने ' + food[0] : 'कितनी रोटियाँ') // पिज़्ज़ा is masculine: कितने पिज़्ज़ा
          .replace(/रोटियाँ/g, food ? food[1] : 'रोटियाँ').replace(/रोटी/g, food ? food[0] : 'रोटी');
    // Hindi keeps lakhs everywhere; English uses millions outside India
    const nums = R.numbers === 'intl' && lc === 'en' ? {...intl, uk: code === 'GB'} : {};
    const out = {...L, ...nums, words: {...L.words, ...R.words?.[lc]}, t: swap(L.t, f), names: lc === 'en' && R.names ? R.names : L.names, region: code, sym: R.sym, money: R.money[lc],
      voice: lc === 'en' ? {US: ['en-US', 'en-GB', 'en'], GB: ['en-GB', 'en-US', 'en'], AE: ['en-GB', 'en-IN', 'en-US', 'en']}[code] || L.voice : L.voice,
      numLocale: R.numbers === 'intl' && lc === 'en' ? 'en-US' : 'en-IN', food: food ? 'pizza' : 'roti', swapText: f};
    cache.set(key, out); return out;
  };
})();

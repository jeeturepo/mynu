// Pictures: every word id used by the games, drawn with the device's own emoji (works offline, nothing to download).
// Names for each id live in lang/*.js.
window.PIC = {
  elephant: '🐘', tiger: '🐅', peacock: '🦚', cow: '🐄', monkey: '🐒', camel: '🐪', parrot: '🦜', dog: '🐕', cat: '🐈',
  lion: '🦁', horse: '🐎', fish: '🐟', duck: '🦆', goat: '🐐', rabbit: '🐇', owl: '🦉', bear: '🐻', buffalo: '🐃', hen: '🐔',
  frog: '🐸', butterfly: '🦋', pigeon: '🕊️', pig: '🐖', fox: '🦊', zebra: '🦓', bird: '🐦',
  mango: '🥭', banana: '🍌', apple: '🍎', grapes: '🍇', watermelon: '🍉', coconut: '🥥', orange: '🍊', pineapple: '🍍',
  lemon: '🍋', tomato: '🍅', carrot: '🥕', corn: '🌽', brinjal: '🍆', potato: '🥔', onion: '🧅', chilli: '🌶️',
  pen: '🖊️', crocodile: '🐊', icecream: '🍦', violin: '🎻', tools: '🔧', flag: '🇮🇳', triangle: '🔺',
  auto: '🛺', bus: '🚌', train: '🚆', bicycle: '🚲', car: '🚗', boat: '⛵', plane: '✈️', tractor: '🚜', scooter: '🛵',
  truck: '🚚', ship: '🚢', jeep: '🚙', van: '🚐',
  ball: '⚽', kite: '🪁', diya: '🪔', umbrella: '☂️', drum: '🥁', book: '📖', cup: '☕', spoon: '🥄', house: '🏠', tree: '🌳',
  flower: '🌸', sun: '☀️', moon: '🌙', star: '⭐', clock: '⏰', shoe: '👟', schoolbag: '🎒', roti: '🫓', rice: '🍚', milk: '🥛',
  egg: '🥚', tap: '🚰', lotus: '🪷', bell: '🔔', glasses: '👓', brick: '🧱', wool: '🧶', yoyo: '🪀', bow: '🏹', tooth: '🦷',
  box: '📦', bag: '👜', bed: '🛏️', hat: '👒', insect: '🐛', queen: '👸', watch: '⌚', nest: '🪺', rainbow: '🌈',
  eye: '👁️', ear: '👂', nose: '👃', hand: '✋', foot: '🦶', mouth: '👄', boy: '👦', woman: '👩', forest: '🌲🌳🌲', drop: '💧',
  one: '1️⃣', pencil: '✏️', sweet: '🍬', balloon: '🎈', notebook: '📒', bread: '🍞', toycar: '🏎️', fruit: '🍎', cake: '🎂',
  rose: '🌹', chair: '🪑', key: '🔑', leaf: '🍃', crayons: '🖍️', bangle: '💍', shirt: '👕', cap: '🧢', bat: '🏏',
  bottle: '🍼', top: '🪀', gift: '🎁', soap: '🧼', toothbrush: '🪥', comb: '🪮', water: '💧', building: '🏢',
};
// Groups for "Touch and hear" and "Where is it?"
window.CATS = {
  animal: ['elephant', 'tiger', 'peacock', 'cow', 'monkey', 'camel', 'parrot', 'dog', 'cat', 'lion', 'horse', 'fish', 'duck',
    'goat', 'rabbit', 'owl', 'bear', 'buffalo', 'hen', 'frog', 'butterfly', 'pigeon'],
  food: ['mango', 'banana', 'apple', 'grapes', 'watermelon', 'coconut', 'orange', 'pineapple', 'lemon', 'tomato', 'carrot',
    'corn', 'brinjal', 'potato', 'onion', 'chilli'],
  vehicle: ['auto', 'bus', 'train', 'bicycle', 'car', 'boat', 'plane', 'tractor', 'scooter', 'truck', 'ship'],
  thing: ['ball', 'kite', 'diya', 'umbrella', 'drum', 'book', 'cup', 'spoon', 'house', 'tree', 'flower', 'sun', 'moon', 'star',
    'clock', 'shoe', 'schoolbag', 'bell'],
  body: ['eye', 'ear', 'nose', 'hand', 'foot', 'mouth', 'tooth'],
};
window.COLOURS = {red: '#e53935', blue: '#1e6fe0', yellow: '#fdd835', green: '#2e9e4f', orange: '#fb8c00', pink: '#f06fa6',
  purple: '#8e44ad', white: '#ffffff', black: '#222222', brown: '#8d5a3b'};
// Things with a clear colour, for "What colour is the ...?"
window.COLOUR_OF = {banana: 'yellow', tomato: 'red', carrot: 'orange', leaf: 'green', milk: 'white',
  apple: 'red', lemon: 'yellow', grapes: 'purple', brinjal: 'purple', chilli: 'red'};
// Stickers a child can choose for their book. Each set is a page.
window.STICKERS = {
  animals: ['🐘', '🐅', '🦚', '🐒', '🐪', '🦜', '🦁', '🐢', '🦓', '🦒', '🐬', '🦋', '🐞', '🦉', '🐿️', '🦔'],
  festivals: ['🪔', '🪁', '🎆', '🥁', '🎊', '🌙', '🎄', '🪷', '🎉', '🎈', '🧁', '⛪', '🌼', '🎇', '🛕', '🕌'],
  travel: ['🛺', '🚂', '🚌', '🚲', '⛵', '✈️', '🚀', '🚜', '🏔️', '🏖️', '🏝️', '🌋', '🚁', '🛶', '🚤', '🗺️'],
  nature: ['🌳', '🌴', '🌵', '🌻', '🌈', '⭐', '🌙', '☀️', '⛅', '❄️', '🌊', '🍄', '🌾', '🍁', '🌺', '🪨'],
};
// Things Mynu can wear, chosen by the child once they have enough stars. Pure fun, nothing to buy.
window.OUTFITS = [
  {id: 'none', stars: 0}, {id: 'cap', stars: 15}, {id: 'scarf', stars: 30}, {id: 'crown', stars: 60},
  {id: 'glasses', stars: 100}, {id: 'garland', stars: 150},
];
window.SCENES = [
  {id: 'garden', stars: 0, sky: '#bfe8ff', ground: '#3aa66a'}, {id: 'beach', stars: 25, sky: '#aee6f5', ground: '#f2d49b'},
  {id: 'hills', stars: 50, sky: '#cfe3ff', ground: '#5b9e5a'}, {id: 'desert', stars: 80, sky: '#ffe2b3', ground: '#e3b46b'},
  {id: 'snow', stars: 120, sky: '#dcecff', ground: '#f4f8ff'}, {id: 'night', stars: 180, sky: '#27305e', ground: '#2d5244'},
];

// A phone that can't draw a picture shows an empty box. Draw each one once, compare with a character that no phone has,
// and leave out the ones that look the same. Results are kept per phone, so this runs only after the system changes.
{
  let draw = null, box, blank, bad = new Set(), cacheKey = 'mynu.pics.' + (globalThis.navigator?.userAgent.length || 0);
  try { bad = new Set(JSON.parse(localStorage.getItem(cacheKey)) || []); } catch {}
  const seen = new Set(bad);
  try {
    const c = document.createElement('canvas'); c.width = c.height = 24; const g = c.getContext('2d', {willReadFrequently: true});
    if (g?.getImageData) {
      draw = s => { g.clearRect(0, 0, 24, 24); g.font = '20px sans-serif'; g.textBaseline = 'top'; g.fillText(s, 0, 0); return g.getImageData(0, 0, 24, 24).data.join(); };
      box = draw('\u{2FFFE}'); blank = draw(''); // a character that no font has: the phone's empty box
      if (draw('🙂') === box) draw = null; // the check itself doesn't work here; trust the phone
    }
  } catch { draw = null; }
  // true when every picture in the text can be drawn on this phone
  window.EMOJI_OK = s => {
    if (bad.has(s)) return false;
    if (!draw || seen.has(s)) return true;
    seen.add(s);
    const ok = [...s.matchAll(/\p{Extended_Pictographic}[\u{FE0F}\u{200D}\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}]*|[\u{1F1E6}-\u{1F1FF}]{2}/gu)].every(m => { const d = draw(m[0]); return d !== box && d !== blank; });
    if (!ok) { bad.add(s); try { localStorage.setItem(cacheKey, JSON.stringify([...bad])); } catch {} }
    return ok;
  };
}
window.PIC_OK = id => !!PIC[id] && EMOJI_OK(PIC[id]);
for (const k in CATS) CATS[k] = CATS[k].filter(PIC_OK);
for (const k in COLOUR_OF) if (!PIC_OK(k)) delete COLOUR_OF[k];
for (const k in STICKERS) STICKERS[k] = STICKERS[k].filter(EMOJI_OK);

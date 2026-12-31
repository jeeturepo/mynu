# Mynu's Garden

A learning game for children aged 1.5 to 13, in English and Hindi, for phones. Anyone with the link can play; a grown-up PIN on each phone guards the settings. It fits India, the US, the UK and the UAE: money, prices, names and how numbers are written follow the region chosen in the grown-ups area. Mynu the mynah bird hosts 17 short games (pictures, colours, shapes, counting, letters, patterns, sums, words, a rupee shop, times tables, big numbers, fractions on a roti, telling the time, an English reading ladder taught at the right level, and for 9 to 13 number puzzles and decimals and percent) plus rangoli, music, Rhyme time (traditional and new rhymes in both languages), a garden, a sticker book and Mynu's shop, where children spend the stars they earn on things for Mynu, the garden, places and rangoli colours. No internet is needed after the first visit. Design and reviews: see DESIGN.md and review-log.md in the project.

## Put it on a phone

1. Open https://mynu.in/ in Safari (iPhone) or Chrome (Android).
2. iPhone: tap Share, then Add to Home Screen. Android: tap the menu, then Add to Home screen or Install app.
3. Open it from the new icon **while still online**. A short guide explains the game; then set a 4-digit grown-up PIN and add each child. Moving from another phone? Use "Started on another phone?" on the guide's last card. Wait for "Works offline" in the grown-ups area. On iPhone, Safari and the Home Screen app keep separate copies, so step 3 matters.

Names, stars and progress are kept on that phone only. Deleting the icon deletes them.

## Grown-ups

Hold the 🔒 for 2 seconds, then the PIN. Each child has their own limits, set from their age until you change them: rounds and minutes per sitting, minutes per day, breaks, stars, slow voice, mealtime mode and its step. Mynu's own words between games (hello, the end of a round, the garden, the shop, mealtime, the rest screens, festivals) are recordings in one natural voice for both languages, made with Kokoro, an open voice model (Apache-2.0 licence), about 1.4 MB in all. Inside a game, and anything with a name or a number, she uses the phone's voice, so a round is heard in one voice. Grown-ups can switch the recordings off. For the phone's voice the game picks the most natural one on the phone by itself; grown-ups can choose another for English and for Hindi and hear it first, and a tip there explains how to download a better free voice on iPhone or Android. Children can switch to another child's profile by tapping their picture on the home screen; grown-ups can also use "Play as". If the PIN is forgotten, tap "Forgot the PIN?", hold the button for 10 seconds and type RESET; a new PIN can be chosen there after 6 am the next day, after answering a sum written in words. Children and progress stay, and the grown-ups area lists every reset. To move everything to another phone, tap "Move to another phone" in the grown-ups area, save the file, and open it on the other phone. The guide can be opened again from there too.

## Change it

| Folder | What it holds |
| --- | --- |
| `shell/` | The game: `games.js` (14 games), `english.js` (the English ladder), `rhymes.js` (Rhyme time: 8 short rhymes, 4 English and 4 Hindi, said by Mynu line by line in her recorded voice with a soft sargam tune and a clap button; free play for ages 2 to 6, counted like Rangoli), `stories.js` (Story time: 8 picture stories in English and Hindi that Mynu reads aloud, for ages up to 6; one story is one round), `older.js` and `wordpower.js` (games for 9 to 13; their words in `lang/en-up.js` and `lang/hi-up.js`), `move.js` (moving to another phone), `about.js` (the About screen's words, for grown-ups), `regions.js` (money, names and numbers by region), `shop.js` (what the shop sells and the rules for spending stars), `garden.js` (seeds that grow a stage a day, garden visitors, a wish), `app.js` (screens, limits, rewards), `lang/en.js` and `lang/hi.js` (every word), `pics.js`, `speech.js`, `sw.js` (offline) |
| `../app/` | The iPhone and Android apps, built from this same `shell/` (see app/README.md) |
| `voice/` | Mynu's recorded lines: `lines.mjs` (which sentences), `make.py` (records them with Kokoro), `rec/` (one mp3 per sentence). The game gets `shell/voice/en.bin`, `hi.bin` and `clips.js` |
| `../docs/` | The built site that GitHub Pages serves (Pages: branch main, folder /docs). Never edit it by hand |

- Rebuild after any change: `python3 build.py`
- Check every game and level in both languages: `node test/content.mjs`
- Check moving to another phone: `node test/move.mjs`
- Check the About screen's words and links: `node test/about.mjs`
- Check Mynu's recordings are complete: `node test/clips.mjs`
- Re-record Mynu's lines after changing her words: `python3 voice/make.py MODEL_DIR`, then rebuild (see the top of `voice/make.py`)
- Check how a voice is chosen and how recordings play (made-up voice lists and sound): `node test/voice.mjs`
- Check Rhyme time's rhymes (language, where each comes from, 4 to 8 lines, tunes the synth can play): `node test/rhymes.mjs`
- Check the shop (prices, carrying stars over, giving back, moving phones): `node test/shop.mjs`
- Check every answer in the games for older children, and how varied each level is: `node test/older.mjs`
- Check Story time (pages in both languages, pictures, one right answer, no emoji in spoken text): `node test/stories.mjs`
- Check the garden between visits (seeds growing a stage a day, visitors, the vase, moving phones): `node test/garden.mjs`
- See what each age sees first, and how varied each level is: `node test/report.mjs` and `node test/report.mjs variety`
- Check every screen at phone sizes in a real browser: `node test/layout.cjs ../docs` (see the first line of that file for what it needs)
- Add a region: copy one in `shell/regions.js` (money, coins and notes, a price for each thing, names), check it with someone who lives there, add it to `REGION_ORDER`, then run the check.
- Add a language: copy `shell/lang/en.js`, translate every value, add it to `index.html` and `LANG_ORDER` in `app.js`, then run the check.

When a new version is published, each phone downloads it the next time the game opens online and shows "✨ Update" at the top. Tap it to switch; it also switches by itself the next time the game opens or Mynu goes to sleep. Progress is kept.

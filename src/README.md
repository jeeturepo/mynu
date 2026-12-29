# Mynu's Garden

A learning game for children aged 1.5 to 10, in English and Hindi, for phones. Mynu the mynah bird hosts 14 short games (pictures, colours, shapes, counting, letters, patterns, sums, words, a rupee shop, times tables, big numbers, fractions on a roti, telling the time) plus rangoli, music, a garden and a sticker book. No internet is needed after the first visit. Design and reviews: see DESIGN.md and review-log.md in the project.

## Put it on a phone

1. Open https://jeeturepo.github.io/mynu/ in Safari (iPhone) or Chrome (Android).
2. iPhone: tap Share, then Add to Home Screen. Android: tap the menu, then Add to Home screen or Install app.
3. Open it from the new icon **while still online**, enter the password, set a 4-digit grown-up PIN, and add each child. Wait for "Works offline" in the grown-ups area. On iPhone, Safari and the Home Screen app keep separate copies, so step 3 matters.

Names, stars and progress are kept on that phone only. Deleting the icon deletes them.

## Grown-ups

Hold the 🔒 for 2 seconds, then the PIN. Each child has their own limits, set from their age until you change them: rounds and minutes per sitting, minutes per day, breaks, stars, slow voice, mealtime mode and its step. Use "Play as" to switch which child is playing. If the PIN is forgotten, the site password lets you set a new one.

## Change it

| Folder | What it holds |
| --- | --- |
| `shell/` | The game: `games.js` (all 14 games), `app.js` (screens, limits, rewards), `lang/en.js` and `lang/hi.js` (every word), `pics.js`, `speech.js`, `sw.js` (offline) |
| `../docs/` | The built site that GitHub Pages serves (Pages: branch main, folder /docs). Never edit it by hand |

- Rebuild after any change: `python3 build.py`
- Change the password: `python3 build.py --password newword`. It keeps casual visitors out. It isn't real security, because this repository can be read by anyone who can see it. Phones that are already open stay open.
- Check every game and level in both languages: `node test/content.mjs`
- Add a language: copy `shell/lang/en.js`, translate every value, add it to `index.html` and `LANG_ORDER` in `app.js`, then run the check.

When a new version is published, each phone downloads it the next time the game opens online and shows "✨ Update" at the top. Tap it to switch; it also switches by itself the next time the game opens or Mynu goes to sleep. Progress is kept.

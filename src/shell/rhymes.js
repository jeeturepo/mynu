// Rhyme time: a calm rhyme corner for ages 2 to 6, in free play (added 31 Dec 2026).
//
// Design notes
// - A "Rhymes" tile in the free-play row on the home screen, for every child, like Rangoli and Music.
// - 8 short rhymes, 4 in English and 4 in Hindi, 4 to 8 lines each. A child sees the rhymes in their own language first.
//   Only traditional rhymes in the public domain, or new ones written for Mynu: each rhyme says which, and where it comes from.
//   No film songs or modern poems. No audio files: Mynu says each line with the phone's voice (English rhymes in the English
//   voice, Hindi rhymes in the Hindi voice), and a quiet tune on the game's sargam synth (speech.js) hums the line's melody
//   after it is said. The sound setting and mealtime mode silence the tune and the clap, as they do every other sound.
// - Playing: Mynu bobs, the current line is shown large and its words light up while it is said (line by line, because phones
//   don't say reliably when each word starts). Tap any word to hear it; the rhyme then carries on. In the top bar, away from
//   the clap: 🏠 goes home, ⏭️ goes to the next rhyme and 🔁 says it again (both glow when a rhyme ends). The big 👏 sits alone
//   in its row and claps along (a soft clap and a pulse). Spoken lines name no emoji: phone voices read them out as names.
// - It counts like the rest of free play: a rhyme heard to the end, or 3 minutes in the corner, is one round of the sitting and
//   a flower (app.js's round hook, the same as Rangoli's 👍). In mealtime mode it ends like any round: step 2 ("one game, then
//   Mynu will wait") goes to Mynu waiting, step 1 to the eating pause; Mynu doesn't bob, and after a rhyme she asks the child to
//   sing it with their grown-up. Near the end of the sitting Mynu says "one last rhyme" once, and keeps it: the next rhyme that counts ends the sitting.
//   When the sitting's rounds or minutes run out, the rhyme being said finishes, Mynu says she is sleepy and goes home,
//   where she falls asleep. The corner never runs on past the end of a sitting.
// - No stars: free play gives flowers, not stars.
// Everything app.js lends this file comes in env (see rhymes() in app.js); timers go through env.later, so leaving the screen stops them.
{
// A tune is one phrase per line: [sargam note, seconds], where 0..7 are sa re ga ma pa dha ni sa (speech.js SARGAM)
const TW = {a: [[0, .4], [0, .4], [4, .4], [4, .4], [5, .4], [5, .4], [4, .8]], b: [[3, .4], [3, .4], [2, .4], [2, .4], [1, .4], [1, .4], [0, .8]],
  c: [[4, .4], [4, .4], [3, .4], [3, .4], [2, .4], [2, .4], [1, .8]]};
const RHYMES = [
  // Traditional: "The Star" by Jane Taylor, in Rhymes for the Nursery (1806), first verse. Tune: the French "Ah ! vous dirai-je, maman" (1761), traditional.
  {id: 'twinkle', lang: 'en', source: 'traditional: Jane Taylor, "The Star", 1806; French tune, 1761', title: 'Twinkle, Twinkle, Little Star',
    lines: ['Twinkle, twinkle, little star,', 'How I wonder what you are!', 'Up above the world so high,', 'Like a diamond in the sky.', 'Twinkle, twinkle, little star,', 'How I wonder what you are!'],
    tune: [TW.a, TW.b, TW.c, TW.c, TW.a, TW.b]},
  // Traditional English nursery rhyme, first printed in Tommy Thumb's Pretty Song Book (about 1744). Same traditional tune as Twinkle.
  {id: 'baabaa', lang: 'en', source: "traditional: English nursery rhyme, Tommy Thumb's Pretty Song Book, about 1744", title: 'Baa, Baa, Black Sheep',
    lines: ['Baa, baa, black sheep,', 'Have you any wool?', 'Yes sir, yes sir,', 'Three bags full.', 'One for the master,', 'And one for the dame,', 'And one for the little boy', 'Who lives down the lane.'],
    tune: [[[0, .4], [0, .4], [4, .4], [4, .4]], [[5, .3], [6, .3], [7, .3], [5, .3], [4, .8]], [[3, .4], [3, .4], [2, .4], [2, .4]], [[1, .4], [1, .4], [0, .8]],
      [[4, .4], [4, .3], [4, .3], [3, .4], [3, .4]], [[2, .4], [2, .3], [2, .3], [1, .8]], [[4, .3], [4, .3], [4, .3], [3, .3], [3, .3], [3, .3]], [[2, .4], [2, .3], [2, .3], [1, .4], [0, .8]]]},
  // Traditional English nursery rhyme, first printed in Tommy Thumb's Pretty Song Book (about 1744). Simple tune written for Mynu.
  {id: 'hickory', lang: 'en', source: "traditional: English nursery rhyme, Tommy Thumb's Pretty Song Book, about 1744; tune original to Mynu", title: 'Hickory Dickory Dock',
    lines: ['Hickory, dickory, dock,', 'The mouse ran up the clock.', 'The clock struck one,', 'The mouse ran down,', 'Hickory, dickory, dock.'],
    tune: [[[2, .3], [3, .3], [4, .3], [4, .6]], [[0, .3], [1, .3], [2, .3], [3, .3], [4, .3], [5, .6]], [[7, .5], [7, .5], [4, .8]], [[5, .3], [4, .3], [2, .3], [0, .6]], [[2, .3], [3, .3], [4, .3], [0, .8]]]},
  // Traditional English rhyme, known since the 1600s (John Aubrey noted a form of it); this wording is the common 19th-century one.
  // Tune: the traditional children's chant (pa ga pa pa ga).
  {id: 'rain', lang: 'en', source: 'traditional: English rhyme from the 1600s, 19th-century wording; traditional chant tune', title: 'Rain, Rain, Go Away',
    lines: ['Rain, rain, go away,', 'Come again another day,', 'Little children want to play,', 'Rain, rain, go away.'],
    tune: [[[4, .5], [2, .5], [4, .3], [4, .3], [2, .6]], [[4, .3], [4, .3], [2, .3], [2, .3], [4, .3], [4, .3], [2, .6]], [[4, .3], [4, .3], [5, .3], [5, .3], [4, .3], [4, .3], [2, .6]], [[4, .5], [2, .5], [4, .3], [4, .3], [2, .8]]]},
  // Traditional Hindi folk rhyme (बालगीत), passed on by word of mouth; author unknown. The four traditional lines, then a closing
  // line that many schools sing, so a toddler's rhyme doesn't end on the fish dying. Tune original to Mynu.
  {id: 'machhli', lang: 'hi', source: 'traditional: Hindi folk rhyme, author unknown, oral tradition; closing line added for Mynu, as many schools sing it; tune original to Mynu', title: 'मछली जल की रानी है',
    lines: ['मछली जल की रानी है,', 'जीवन उसका पानी है।', 'हाथ लगाओ, डर जाएगी,', 'बाहर निकालो, मर जाएगी,', 'पानी में डालो, तैर जाएगी।'],
    tune: [[[0, .3], [2, .3], [4, .3], [4, .3], [5, .3], [4, .6]], [[4, .3], [3, .3], [2, .3], [2, .3], [1, .3], [0, .6]], [[2, .3], [2, .3], [4, .3], [4, .3], [5, .3], [4, .6]], [[4, .3], [3, .3], [2, .3], [1, .3], [1, .6]],
      [[2, .3], [2, .3], [4, .3], [3, .3], [1, .3], [0, .8]]]},
  // Original to Mynu's Garden (written for the game, Dec 2026): Mynu the mynah herself. Tune original to Mynu.
  {id: 'maina', lang: 'hi', source: 'original to Mynu (Dec 2026); tune original', title: 'मैना रानी',
    lines: ['मैना रानी, मैना रानी,', 'पीती है वो ठंडा पानी।', 'डाली पर बैठी गाना गाए,', 'सबको मीठी बात सुनाए।', 'दाना चुगकर फुर्र उड़ जाए,', 'शाम हुई तो वापस आए।'],
    tune: [[[4, .4], [4, .4], [2, .4], [4, .4], [4, .4], [2, .6]], [[3, .3], [3, .3], [2, .3], [1, .3], [0, .6]], [[2, .3], [3, .3], [4, .3], [5, .3], [4, .6]], [[4, .3], [3, .3], [2, .3], [1, .3], [0, .6]],
      [[0, .3], [2, .3], [4, .3], [7, .6]], [[5, .3], [4, .3], [2, .3], [1, .3], [0, .8]]]},
  // Original to Mynu's Garden (written for the game, Dec 2026): a counting rhyme. Tune original to Mynu.
  {id: 'ginti', lang: 'hi', source: 'original to Mynu (Dec 2026); tune original', title: 'एक, दो, तीन, चार',
    lines: ['एक, दो, तीन, चार,', 'आओ गिनें हम बार-बार।', 'पाँच, छह, सात, आठ,', 'याद करें हम अपना पाठ।', 'नौ और दस,', 'गिनती पूरी, बस!'],
    tune: [[[0, .4], [1, .4], [2, .4], [3, .6]], [[4, .3], [4, .3], [3, .3], [2, .3], [1, .6]], [[4, .4], [5, .4], [6, .4], [7, .6]], [[7, .3], [5, .3], [4, .3], [2, .3], [1, .6]], [[2, .4], [1, .6]], [[2, .3], [1, .3], [0, .8]]]},
  // Original to Mynu's Garden (written for the game, Dec 2026): monsoon rain, frogs, peacocks and paper boats. Tune original to Mynu.
  {id: 'barish', lang: 'hi', source: 'original to Mynu (Dec 2026); tune original', title: 'छम-छम बारिश',
    lines: ['छम-छम-छम बारिश आई,', 'ठंडी-ठंडी हवा भी लाई।', 'मेंढक गाए टर्र-टर्र गाना,', 'मोर दिखाए नाच सुहाना।', 'काग़ज़ की हम नाव चलाएँ,', 'छप-छप पानी में मुस्काएँ।'],
    tune: [[[4, .3], [4, .3], [4, .3], [5, .3], [4, .3], [2, .6]], [[3, .3], [3, .3], [2, .3], [2, .3], [1, .6]], [[2, .3], [2, .3], [4, .3], [4, .3], [5, .3], [4, .6]], [[4, .3], [3, .3], [2, .3], [1, .3], [0, .6]],
      [[0, .3], [2, .3], [4, .3], [5, .3], [7, .6]], [[5, .3], [4, .3], [2, .3], [1, .3], [0, .8]]]},
];
const ROUND_MS = 3 * 60000; // a few minutes in the corner count as a round, even without a whole rhyme
const words = line => line.split(/\s+/).filter(Boolean);
const bare = w => w.replace(/[^\p{L}\p{M}\p{N}'’-]/gu, ''); // a word as it is said on its own, without commas and full stops
const order = code => [...RHYMES.filter(r => r.lang === code), ...RHYMES.filter(r => r.lang !== code)]; // the child's language first
// how long a hummed phrase lasts: the synth starts each note when the one before is 70% through
const tuneMs = notes => notes.length ? (notes.slice(0, -1).reduce((s, n) => s + n[1] * .7, 0) + notes.at(-1)[1]) * 1000 : 0;
const CSS = `.rhymes .rstage{display:flex;justify-content:center;width:100%}
.rhymes .mynu.bob{animation:rbob 1.1s ease-in-out infinite}
@keyframes rbob{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-9px) rotate(-3deg)}}
.rhymes .rtitle{font-size:clamp(18px,5vw,22px);font-weight:700;text-align:center;margin:0;opacity:.8}
.rhymes .rline{min-height:3.2em;display:flex;flex-wrap:wrap;justify-content:center;align-content:center;gap:4px 10px;background:var(--card);border-radius:24px;padding:14px 16px;width:100%;box-shadow:0 4px 0 #0001;transition:transform .15s}
.rhymes .rword{font-size:clamp(26px,7.5vw,42px);font-weight:750;line-height:1.25;color:#6b7c85;padding:2px 6px;min-width:44px;min-height:44px;border-radius:12px;transition:background .25s,color .25s}
.rhymes .rword.lit{color:var(--ink);background:#fff3a6}
.rhymes .rnext{min-height:1.4em;font-size:clamp(16px,4.5vw,20px);color:#4f5f68;text-align:center;margin:0}
.rhymes .rdots{display:flex;gap:6px}.rhymes .rdots i{width:10px;height:10px;border-radius:50%;background:#0002}.rhymes .rdots i.on{background:var(--grass)}
.rhymes .rclap{font-size:54px;width:112px;height:112px;border-radius:50%;background:var(--sun);box-shadow:0 6px 0 #c99a1f;display:grid;place-items:center}
.rhymes .rclap:active{transform:translateY(3px);box-shadow:0 3px 0 #c99a1f}
.rhymes .rclap.pulse,.rhymes .rline.pulse{animation:rpulse .35s ease-out}
@keyframes rpulse{0%{transform:scale(1)}40%{transform:scale(1.08)}100%{transform:scale(1)}}
.rhymes .round.glow{animation:glow 1.4s infinite}
.meal .rhymes .mynu.bob{animation:none}
@media (max-height:620px){.rhymes .mynu{width:min(26vw,110px)}.rhymes .rclap{width:92px;height:92px;font-size:44px}.rhymes .rline{padding:10px 12px;min-height:0}.rhymes .rword{min-height:44px}}
@media (orientation:landscape) and (max-height:520px){.rhymes{display:grid;grid-template-columns:1fr auto;column-gap:12px;align-content:start;padding-bottom:12px}.rhymes>.bar{grid-column:1/-1}.rhymes .rstage{display:none}.rhymes>.rtitle,.rhymes>.rline,.rhymes>.rnext,.rhymes>.rdots{grid-column:1}.rhymes>.rdots{justify-self:center}.rhymes>.row{grid-column:2;grid-row:2/6;align-self:center}.rhymes .rword{font-size:clamp(22px,7vh,32px);min-height:44px}.rhymes .rline{padding:6px 10px;min-height:0}.rhymes .rclap{width:96px;height:96px;font-size:46px}.rhymes .rtitle{margin:0}}`;
function open(env, at = 0, since = Date.now()) { // since: when the corner's 3 minutes started (kept through ⏭️)
  const k = env.kid(), list = order(k?.lang === 'hi' ? 'hi' : 'en'), r = list[(at % list.length + list.length) % list.length], T = env.T(), voice = env.voice(r.lang);
  if (!document.getElementById('rhyme-css')) { const s = document.createElement('style'); s.id = 'rhyme-css'; s.textContent = CSS; document.head.appendChild(s); }
  env.show(`<section class="screen rhymes">${env.bar(env.homeBtn, `<span><button class="round" id="rnx" aria-label="${env.esc(T.rhymeNext)}">⏭️</button><button class="round" id="rre" aria-label="${env.esc(T.rhymeAgain)}">🔁</button></span>`)}
    <div class="rstage">${env.mynu()}</div><p class="rtitle">${env.esc(r.title)}</p>
    <div class="rline" id="rl" lang="${r.lang}"></div><p class="rnext" id="rn" lang="${r.lang}"></p>
    <div class="rdots">${r.lines.map(() => '<i></i>').join('')}</div>
    <div class="row"><button class="rclap" id="rcl" aria-label="${env.esc(T.rhymeClap)}">👏</button></div></section>`);
  const root = document.querySelector('.rhymes'), $ = q => root.querySelector(q), live = () => root.isConnected;
  let run = 0, playing = false, started = false, ending = false, asleep = false;
  const sayIn = (text, then) => env.say(text, voice, then), sayKid = (text, then) => env.say(text, env.voice(k?.lang === 'hi' ? 'hi' : 'en'), then);
  const bob = on => $('.mynu')?.classList.toggle('bob', on && !env.meal()); // no bobbing at mealtime: calm
  const draw = (i, lit) => {
    $('#rl').innerHTML = words(r.lines[i]).map((w, j) => `<button class="rword${lit ? ' lit' : ''}" data-w="${j}">${env.esc(w)}</button>`).join('');
    $('#rn').textContent = r.lines[i + 1] || '';
    root.querySelectorAll('.rdots i').forEach((d, j) => d.classList.toggle('on', j <= i && lit));
    $('#rl').querySelectorAll('.rword').forEach(b => b.onclick = () => tapWord(i, b));
  };
  // one round of the sitting: false when the screen has moved on (Mynu stopped to eat)
  const count = () => { since = Date.now(); return env.round() && live(); };
  // time is up: the rhyme being said finishes first, then Mynu says she is sleepy and goes home, where she falls asleep
  const sleepy = () => { if (asleep || !live()) return; asleep = ending = true; playing = false; bob(false); root.querySelectorAll('#rre,#rnx').forEach(b => b.remove());
    $('#rl').innerHTML = `<span class="rword lit">${env.esc(T.rhymeSleepy)}</span>`; $('#rn').textContent = '';
    sayKid(T.rhymeSleepy, () => env.later(env.home, 1200)); env.later(env.home, 20000); };
  const glow = on => root.querySelectorAll('#rre,#rnx').forEach(b => b.classList.toggle('glow', on));
  const finished = () => {
    playing = false; bob(false);
    // mealtime: first a nudge towards singing at the table without the phone, then the round ends like any game's (Mynu eats or waits)
    // 🔁 and ⏭️ go, so a tap can't skip the round or the meal pause
    if (env.meal()) { root.querySelectorAll('#rre,#rnx').forEach(b => b.remove()); let once = false; const on = () => { if (once || !live()) return; once = true; if (env.promised()) env.endSit(); if (count() && (ending || env.over())) sleepy(); }; // a promised last rhyme is kept at mealtime too
      env.later(() => live() && sayKid(T.rhymeGrownup, () => env.later(on, 900)), 500); env.later(on, 8000); return; }
    if (!count()) return;
    if (env.promised()) { env.endSit(); return sleepy(); } // Mynu said "one last rhyme": this was it
    if (ending || env.over()) return sleepy();
    glow(true); // what to do next shows, not only said; near the end of the sitting, a warning (said once) that the next is the last
    const s = env.soon(); if (s) env.promise();
    env.later(() => { if (!playing && !ending && live()) sayKid(s ? T.rhymeLast : T.rhymeEnd); }, 700);
  };
  const step = (my, i) => {
    if (my !== run || !live()) return;
    if (i >= r.lines.length) return finished();
    draw(i, true); const t0 = Date.now(), least = 450 * words(r.lines[i]).length; // a line stays up long enough to read, even with no voice
    sayIn(r.lines[i], () => {
      if (my !== run || !live()) return;
      const wait = Math.max(0, least - (Date.now() - t0)), tune = r.tune[i % r.tune.length];
      env.later(() => { if (my !== run) return; env.hum(tune); env.later(() => step(my, i + 1), tuneMs(tune) + 250); }, wait);
    });
  };
  const play = () => { const my = ++run; playing = started = true; glow(false); bob(true); draw(0, false);
    env.hum(r.tune[0]); env.later(() => my === run && sayIn(r.title, () => env.later(() => step(my, 0), 300)), tuneMs(r.tune[0]) + 200); }; // the tune first, then the title
  // a tapped word is said on its own; a rhyme that was playing carries on from that line
  const tapWord = (i, b) => {
    const was = playing || !started, my = ++run; playing = false; started = true; bob(false);
    $('#rl').querySelectorAll('.rword').forEach(x => x.classList.toggle('lit', x === b));
    sayIn(bare(b.textContent) || b.textContent, () => env.later(() => { if (my !== run || asleep || !live()) return; was ? (playing = true, bob(true), step(++run, i)) : draw(i, false); }, 600));
  };
  $('#rre').onclick = () => { if (!ending) play(); };
  $('#rnx').onclick = () => { if (!ending) open(env, at + 1, since); };
  $('#rcl').addEventListener('pointerdown', e => { e.preventDefault(); env.clap();
    for (const el of [$('#rcl'), $('#rl')]) { el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse'); } });
  // a few minutes here without a whole rhyme also count as a round
  const tick = () => { if (!live() || ending) return; if (Date.now() - since >= ROUND_MS && !playing) { if (!count()) return; if (env.promised()) { env.endSit(); return sleepy(); } if (env.over()) return sleepy(); } env.later(tick, 5000); };
  env.later(tick, 5000);
  // the sitting's time ran out (app.js calls this once): finish the rhyme being said, or stop now
  env.onTimeUp(() => { if (asleep) return; ending = true; root.querySelectorAll('#rre,#rnx').forEach(b => b.remove()); if (!playing) sleepy(); else env.later(sleepy, 60000); });
  draw(0, false);
  if (env.over()) return sleepy();
  const last = env.soon() || env.promised(); if (last) env.promise(); // the last rhyme is promised once, and kept
  env.later(() => sayKid(last ? T.rhymesSay + ' ' + T.rhymeLast : T.rhymesSay, () => env.later(() => live() && !started && !ending && play(), 300)), 300);
}
window.Rhymes = {RHYMES, open, order, words, bare, tuneMs};
}

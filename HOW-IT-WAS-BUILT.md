# How Mynu's Garden was built

Mynu's Garden went from an idea to a reviewed, offline learning game on a phone in under two and a half hours, and to a game with 15 games, two languages, four regions, a star shop, a growing garden, recorded voice lines, iPhone and Android apps and its own domain in a little over two days. One person decided what to build. Many AI agents built, tested and reviewed it, working side by side on Claude Duet, where you talk to Claude the way you'd text a colleague and it splits the work into threads.

This page tells that story as it happened, from the project's own history: the chat, each thread's notes, the review log and this repository's commits. Times are UTC; in India, where Jeetu was, clocks were five and a half hours ahead.

## Why

Jeetu Mirchandani built it over a holiday in India in December 2026. In many families, a phone with videos is what gets a young child through a busy meal, and that's understandable. The idea was that if a phone is going to be in a small child's hands anyway, it could teach, stop by itself, and help a family move, step by step, towards meals without it. That brief, in a few lines, was where the work started.

## The shape of the work

```
            Jeetu (decides, approves, does the steps only a person can do)
                                   │  short chat messages
                                   ▼
                     Coordinator: the channel's Claude
          (reads every message, starts threads, routes follow-ups,
           keeps memory, reports back in a line or two)
                                   │
   ┌──────────────┬───────────────┼───────────────┬───────────────┬──────────────┐
   ▼              ▼               ▼               ▼               ▼              ▼
 Game build     Star shop       Native apps     Voice           Ages 11–13     Security review,
 (owns main,    and reasons     (iPhone and     (better phone   (harder        go-to-market plan,
 merges and     to come back    Android)        voices, then    maths and      this write-up
 deploys)                                       recordings)     English)
   │              │               │               │               │
   └──── each thread works on its own branch, with its own reviewer agents ──────┘
```

- **The coordinator** is the Claude that Jeetu talks to in the project's channel. It never writes game code. It turns each message into work: a new thread for a new piece, or a note to the thread that already owns it. It reports back in a line or two, and only asks Jeetu for what only Jeetu can decide or do.
- **Thread agents** each own one piece of work for as long as it takes. A thread reads its brief, keeps working notes in a shared folder so a later session can carry on, and reports at each stop.
- **Reviewer agents** are Claude agents that a thread starts and gives a role, the design, the code and a headless play-through. They answer "SIGN-OFF" or "NOT YET" with must-fix, should-fix and nice-to-have lists, and the thread loops until they sign off. They are simulations of experts, not experts.

## What each thread did

| Thread | What it built | Reviewers |
| --- | --- | --- |
| Game build | The game itself, the offline copy and automatic updates, the parents' guide, moving to another phone, regions, break screens, play limits, and later the move to mynu.in. It owned the main branch: it merged every other thread's branch, re-ran the tests and deployed. | Early-years educator, child psychologist |
| Star shop and come-back reasons | Mynu's shop (stars buy things for Mynu, the garden, places and colours), a garden that grows a stage a day, garden visitors, golden gifts, festival decorations for 9 festivals, Mynu's house. Four branches, shipped one by one. | Game designer, educator, psychologist |
| Native apps | iPhone and Android apps with Capacitor, a privacy page and a help page, store listings and screenshots, and a CI workflow that builds Android, runs it on an emulator and builds for the iPhone simulator. | Independent App Store reviewer, independent Google Play reviewer |
| Voice | Picking the most natural voice on each phone with a picker for grown-ups, then 225 recorded lines for Mynu's own words, made with Kokoro, an open voice model. | Educator, psychologist |
| Ages 11 to 13 | Number puzzles, decimals and percent, and English word power for older children. | Educator (or English teacher), psychologist, game designer |
| Security review | A review of the game, the apps, the supply chain and mynu.in as a principal security engineer would, with fixes on its own branch and the settings only Jeetu could change. | (It was the reviewer) |
| Go-to-market plan | A plan as an editable document: markets, channels, pricing for a free kids' app with no ads, a 90-day plan and risks. | |
| About and this write-up | The About screen in the game and this page. | Child psychologist |

## Timeline

All dates are 2026.

**29 December**

- 08:42: Jeetu describes the game in the channel and asks for an early-years educator and a child psychologist to review everything until both sign off. Messages in the next ten minutes add: several games are fine, ages up to 10, India first, mostly iPhones and Android phones, and children may play for days, so they mustn't get bored.
- 08:54: a first look is ready to try: Mynu hosts four games, with a setup for grown-ups. About 12 minutes after the first message.
- 08:57: Jeetu's feedback: not engaging enough; add voice and scores; let children explore more.
- 10:06: 14 games plus rangoli and music are built and play through in tests. Both reviewers said "not yet" in round 1, with must-fix lists covering wrong Hindi grammar, pictures that show as empty boxes on budget Android phones, no daily limit by default, and time not counted on some screens.
- 10:35: a draft is live on GitHub Pages.
- 11:03: the reviewed version is live. The educator signed off in round 3; the psychologist signed off once a last fix went in exactly as they wrote it.
- 11:10: the game moves to its own public repository, this one.

**30 December**

- 10:59: an English reading ladder taught at the right level (a short check, then Letters, Words, Sentences, Stories), and the site password removed so anyone with the link can play. Three review rounds.
- 11:20: Jeetu spots answers spilling out of their buttons on a phone. The thread finds the cause (a style for the clock picture was shrinking the whole screen) and builds a layout check that opens every screen at 7 phone sizes in a real browser engine.
- 13:04: harder starts from age 6, far fewer repeats, a six-card guide for parents, and moving to another phone. The final layout check covered 7,192 screens with no problems.
- 13:13 to 13:26: Jeetu asks for a game designer's review, a way to spend stars and reasons to come back, smaller and faster deploys, and why the work isn't running in parallel. The coordinator explains why it had kept one thread (every feature touched the same few files) and proposes a branch per feature with one thread merging and deploying. Jeetu agrees, and the work splits.
- 13:53: regions for India, the US, the UK and the UAE: money, prices, names and how numbers are written.
- 15:10 and 15:25: Mynu's shop, then the garden between visits, each from its own branch and signed off by all three reviewers.

**31 December**

- 05:10: the break screen says when play opens again; grown-ups can add time with the PIN. The region guess now goes by the phone's time zone rather than its language, which had sent Indian phones set to US English to the US.
- 05:40 and 05:50: the rest of the game designer's ideas: golden gifts, free seeds, festival decorations, a mango tree, Mynu's house.
- 08:54 to 09:04: Jeetu asks about a better voice, about iPhone and Android apps, and for older children up to 13. Three new threads start within ten minutes, working at the same time as the game build thread.
- 09:14: more lenient default play limits. Jeetu asked for them; the psychologist set the exact numbers.
- 09:34: updates install by themselves on quiet screens, never mid-question, and the version shows its date.
- 09:42: a go-to-market plan starts in its own thread and is ready at 09:47.
- 09:51: more natural phone voices and a voice picker.
- 10:08: the apps are ready for the stores. The App Store and Google Play reviewer agents both signed off after three rounds, and the CI builds pass.
- 10:26: the game moves to mynu.in, with every phone handing its children, stars and garden over to the new address by itself.
- 10:47: the security review reports no critical problems in the code, seven code fixes on their own branch, and three GitHub settings for Jeetu.
- 10:57: Mynu's 225 recorded lines are live, in one voice for both languages.

By then this repository had 48 commits on main and 9 feature branches, about 340 KB of game code and words, and the channel had about 60 short messages from Jeetu in the channel.

## How the work was kept safe to change fast

- **A branch per feature, one owner of main.** Threads never pushed to main or deployed. They rebased on main before handing over, and the game build thread merged, re-ran everything and deployed. When two branches touched the same file, the merging thread resolved it.
- **Small, frequent deploys.** After Jeetu asked for faster deploys in smaller pieces, each piece went live as soon as it was reviewed and tested, with a one-line note in the chat. On 31 December alone, main got 34 commits.
- **Tests anyone can run.** `node test/content.mjs` makes every game at every level in both languages and all four regions (over 100,000 questions) and checks there is one right answer, no repeats and no missing words or pictures. Other tests cover moving phones, the shop, the garden, voice choice, recordings, updates and the hand-over to mynu.in. See [src/README.md](src/README.md).
- **Phone screens checked in a browser.** `test/layout.cjs` opens every screen, game and level at phone and tablet sizes in headless Chromium and flags anything cut off, overlapping or too small to tap. Runs of 1,400 to 7,200 screens were normal before a merge.
- **A test before a claim.** A reviewer's finding usually came back with a test that failed first: a moved phone giving a child a fresh day, a garden frozen by a clock set ahead and back, a merge that dropped garden friends.
- **Simulated reviewers with real authority over the loop.** Most pieces went through two or three rounds. Reviewers asked for things the builders hadn't thought of: honest wording when a child got zero stars, no star counts in gift messages, festival gifts never announced in advance, Vaisakhi being about wheat, not rice. The full log is kept with the project.
- **Notes that outlive a session.** Each thread kept working notes (what was decided and why, what's left) so that a fresh session could pick up the work cold.

## What Jeetu decided, and what agents did

Jeetu decided what the game is for and who it's for, which experts should review it, that it should be open to anyone with a link rather than behind a password, that it should have a repository of its own, that features should run in parallel and ship in smaller pieces, that default play limits should be more lenient, that the region should follow the time zone rather than an IP lookup, which voice Mynu should have, to package it as apps, the public contact, and to buy mynu.in. Jeetu also did the steps that only a person can: making the repository public, turning on GitHub Pages, buying the domain and adding its DNS records, the Pages domain and HTTPS settings, and trying the game on a real phone.

Agents wrote all of the code, words, pictures (as emoji and drawn SVG) and recordings; ran the reviews and fixed what reviewers found; wrote and ran the tests; merged, built and deployed; prepared the store listings and screenshots; and wrote the plans and reviews. They asked before anything went public, and left accounts, sign-ins, payments and store submissions to Jeetu.

## Honest limits

- **The reviewers are AI.** An AI agent playing an early-years educator or a child psychologist found real problems, but it isn't a substitute for a real teacher, psychologist or children trying the game. No real-world study of learning or screen time has been done.
- **Some checks need a real phone.** The agents worked in cloud machines with no phones. Left for a person: whether pictures draw on an older Android phone and an older iPhone, whether Mynu still speaks on an iPhone with the silent switch on, and whether a Hindi question is spoken in airplane mode on Android.
- **The agents couldn't see the live site.** Their browsers couldn't open github.io or mynu.in, so a deploy was confirmed through GitHub's deployment status, and Jeetu confirmed that the pages loaded.
- **Some settings were out of reach.** The agents couldn't create a public repository, turn on GitHub Pages or change Pages settings, so those steps went to Jeetu as short instructions.
- **Some tools were blocked.** One voice model's usual download site was blocked, so the model came from the project's GitHub releases instead. The Android SDK couldn't be downloaded either, so the Android build runs in GitHub Actions.
- **Some content has an end date.** Festival dates are set for 2027 and 2028 only.

## Doing something similar

- Write the purpose and who it's for in a few lines, and name the reviewers you want. The review loop is what made the result careful.
- Ask for a first version early, try it on your own phone, and say plainly what's wrong.
- Once features start touching the same files, give each its own branch and let one thread own merging and deploying.
- Ask for small deploys, each with a line in the chat when it goes live.
- Keep for yourself the decisions about what the product is, and the steps that need your accounts.

The game's design notes and the full review log are kept with the project. The code, tests and history are all in this repository.

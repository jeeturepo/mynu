# Store listing for Mynu's Garden

Everything to paste into App Store Connect and Google Play Console, with the answers to each store's forms.
Character counts are checked by `node store/check.mjs`. Screenshots: `store/shots.cjs` (see the end).

Developer: **Jeetu Mirchandani**. Public support email: **mynu@jeetu.in** (both stores show it). Both are on the privacy page and the
help page, which are live at https://mynu.in/privacy.html and https://mynu.in/support.html.

---

## Words for both stores

**App name:** Mynu's Garden
**Name on the phone's home screen:** Mynu

### Short lines

| Field | Text |
| --- | --- |
| App Store subtitle (30) | Learning games, ages 1½ to 13 |
| App Store promotional text (170) | 22 calm learning games, rhymes and stories for ages 1½ to 13, in English and Hindi. No ads, no purchases, no tracking, and no internet needed. |
| Google Play short description (80) | Calm learning games for ages 1½ to 13 in English and Hindi. No ads, no tracking. |
| App Store keywords (100) | toddler,preschool,kids,learning,phonics,counting,hindi,english,reading,maths,rhymes,stories,algebra |

### Description (both stores; up to 4,000 characters)

```
Mynu the mynah bird hosts 22 short learning games, plus rhymes and stories, for children from 1½ to 13, in English or Hindi. Mynu says every question out loud, so children who can't read yet can play on their own.

GAMES THAT GROW WITH YOUR CHILD
Each game starts at your child's age, gets harder when they do well and easier when it's hard. New questions keep coming, so they rarely see the same one twice.
• Touch and hear, Where is it? and Balloon colours for the youngest
• Shapes, Letters, Counting and What comes next?
• Add and take away, Times tables, Big numbers, Share the roti (fractions) and Tell the time
• Make a word, and the English and Hindi reading ladders, which first find your child's level, from letters to short stories
• Rupee shop for learning about money
• For 9 to 13: Number puzzles, Decimals and percent, Word power, Mystery numbers (negative numbers and algebra), Measure up (geometry) and Charts and chance
• Rhyme time and Story time for ages 2 to 6, read aloud by Mynu
• Free play: rangoli, music and a garden of their own

REWARDS THAT DON'T PUSH
Stars earned in the games buy things in Mynu's shop: hats for Mynu, seeds that grow a day at a time, and places to visit. Stars can never be bought, and nothing in the app costs money. Mynu's golden gifts come with time, not speed.

SHORT, CALM SITTINGS
Each sitting is a few rounds of five questions. Then Mynu falls asleep, and the game rests. A grown-up can also set a bedtime: Mynu goes to sleep an hour before it and wakes at 6 am. Play limits and breaks are already set for each age, and a grown-up can change them for each child. For children under 2, the game sets a short limit and asks a grown-up to play along. Mealtime mode has slower rounds with pauses, and steps a family can use to cut back screen time at meals.

MADE FOR FAMILIES
• Grown-up settings sit behind a 4-digit PIN that you choose
• A profile for each child, each with their own limits and progress
• English or Hindi for each child; money, names and numbers fit India, the US, the UK or the UAE
• Move everything to a new phone with one file
• Tell another family about Mynu with a ready message or a QR code, from the grown-ups area

PRIVATE BY DESIGN
No ads. No in-app purchases. No accounts. No tracking or analytics. Mynu's Garden never sends anything about your child anywhere, and it works with no internet at all.
```

(The App Store version must not mention Android or Google Play, and this text doesn't. Keep it that way in both.)

### What's new (first version)

```
The first version of Mynu's Garden: 22 learning games for ages 1½ to 13, rhymes and stories, in English and Hindi, with Mynu's shop and garden, and play limits for each child.
```

### Links

| Field | Address |
| --- | --- |
| Privacy policy | https://mynu.in/privacy.html |
| Support (App Store, required) | https://mynu.in/support.html |
| Marketing (App Store, optional) | Leave empty |

---

## Apple App Store Connect

### App information
- **Category:** Primary **Education**, secondary **Kids**. Choosing Kids puts the app in the Kids Category, where guidelines 1.3 and 5.1.4 apply for good.
- **Kids age band:** pick one: **5 and Under**, 6–8 or 9–11. I suggest **5 and Under**, because the game is built to be heard rather than read and its youngest games are for toddlers. 6–8 also fits. The games now reach 13, so 9–11 would fit the oldest players, but most of the game is for younger children.
- **Content rights:** "No, it does not contain, show, or access third-party content."
- **Price:** Free. No in-app purchases.

### Age rating questionnaire (the 2025 form)
Answer **None** or **No** to everything, except:
- **Parental Controls: Yes.** The grown-ups area sets rounds, minutes per sitting and per day, breaks and mealtime mode, behind a PIN.

| Question | Answer |
| --- | --- |
| Age Assurance | No |
| Unrestricted Web Access | No |
| User-Generated Content | No |
| Social Media | No |
| Messaging and Chat | No |
| Shared Location | No |
| Advertising | No |
| Profanity or crude humour, horror, alcohol/tobacco/drugs, dating | None |
| Medical or treatment information; health or wellness topics | None |
| Sexual content, nudity, suggestive themes | None |
| Cartoon, fantasy or realistic violence; weapons | None |
| Gambling, simulated gambling, contests, loot boxes | None / No |

Only four answers here can raise a kids' app to 13+: **Contests: Frequent**, **Medical or Treatment Information: Infrequent**, **Simulated Gambling: Infrequent** and **Social Media: Yes**. Keep all four at None or No:
- **Contests: None.** Apple's wording mentions trivia quizzes, but a contest means players competing with one another. Mynu has no scores against other children and no leaderboard. (Even **Infrequent** still gives 4+; only **Frequent** gives 13+.)
- **Medical or Treatment Information: None.** The doctors' screen-time advice in the grown-ups area is guidance for parents on play limits, not diagnosis or treatment.
- **Simulated Gambling: None.** The pretend shop and the rupee coin game have no betting and no chance.
- **Social Media: No.** "Tell another family" sends one fixed message through WhatsApp or the share sheet, grown-ups only; there's no feed, likes or posts in the app.

Expected rating: **4+**. Stars are earned by answering questions and spent in a pretend shop; there's no chance element, no ranking against others, and nothing to buy, so they aren't contests or loot boxes.

### App privacy ("nutrition label")
- **Do you or your third-party partners collect data from this app?** **No, we do not collect data from this app.** The label then reads **Data Not Collected**.
- Privacy policy URL: as above. Choices URL: leave empty.

### Export compliance
The app's Info.plist already says it uses no non-exempt encryption (`ITSAppUsesNonExemptEncryption` = NO), so App Store Connect won't ask.

### App Review information
- **Sign-in required:** No.
- **Contact:** Jeetu Mirchandani, your phone number, and an email (only Apple sees these).
- **Notes for the reviewer** (paste):

```
Mynu's Garden is a learning game for children aged 1½ to 13. No account or sign-in. It collects no data and makes no network requests; all games and pictures are bundled in the app and work offline. Mynu's fixed lines (hello, the garden, the shop, rest) are recordings bundled in the app; questions are read aloud by the device's built-in text-to-speech voices; if a language has no voice installed, the grown-ups area shows how to add one (Settings > Accessibility > Spoken Content > Voices).

Parental gate: on first launch a short guide is followed by a sum written in words (for example "twelve times seven, plus twenty-six", answered in numbers), and then the grown-up chooses a 4-digit PIN. With a PIN set and no child added, the PIN is asked before the grown-ups area opens. The grown-ups area opens only by holding the lock icon (top right) for 2 seconds and then typing that PIN. Everything that leaves the game (the share sheet for "Move to another phone", the "Tell another family" message, the privacy policy, play-time limits and all settings) is inside that area. The only links that leave the app are inside the grown-ups area: a mailto link to the developer (privacy page, help page and About screen); on the About screen, links to the developer's profile (jeetu.in, which opens his LinkedIn page) and to the project's write-up on GitHub, which open in the phone's browser; and on "Tell another family", a WhatsApp link (wa.me) and the phone's share sheet that send a fixed message with only the game's address (mynu.in), never anything about a child, and only when the grown-up sends it, plus a link that opens the game's sharing page (mynu.in/share/, pictures and flyers for parents) in the phone's browser. There are no ads and no purchases. The game's code also holds a website-only step that moves visitors from the site's old address to mynu.in; it never runs in the app. A forgotten PIN can only be replaced after holding a button for 10 seconds, typing RESET, waiting until 6 am the next day and answering a sum written in words.

"Mynu's shop" sells pretend items for stars the child earns by answering questions. Stars can't be bought. The "rupee shop" game teaches coin counting with pictures of money; nothing is sold.

App features: Mynu's bundled recordings and the phone's text-to-speech read every question aloud (for children who can't read yet), with Hindi and English voices; progress is kept in the app's own storage per child; the iOS share sheet sends a progress file to another phone; play limits per child put the game to sleep after each sitting.

To try it: open the app, tap Next through the short guide, tap "Let's set up", answer the sum, choose any PIN (for example 1234), add a child, then tap Done to play. To see the grown-ups area again, hold the lock icon for 2 seconds and type the PIN.
```

### Screenshots
App Store Connect's first iPhone slot is **iPhone with Dynamic Island, medium display** (6.3"), and it refuses the 6.9" size. Fill that slot first; the 6.9" slot is optional.
- **iPhone 6.3"** (1206 × 2622): `iphone63-1-home.png` … `iphone63-9-grownups.png`
- **iPhone 6.9"** (1320 × 2868, optional): `iphone-1-home.png` … `iphone-9-grownups.png`
- **iPad 13"** (2064 × 2752, needed because the app runs on iPad): `ipad-1-home.png` … `ipad-9-grownups.png`
- **iPhone Duo** (optional until April 2027; adds the "made for iPhone Duo" badge): closed screen 1398 × 2034 `duo-1-home.png` …, open screen 2007 × 2853 `duoinner-1-home.png` …
The GitHub run "Apps" makes every set with Safari's engine and keeps them on the `store-screenshots` branch (also artifact **mynu-app-store-screenshots**), so emoji and fonts look as on an iPhone. Upload them in this order.

---

## Google Play Console

### Create app
- App name: Mynu's Garden. Default language: English (United Kingdom) or English (India) if offered. **Game**, **Free**.
- The declarations on this page (developer programme policies, US export laws, Play App Signing) are yours to accept.

### App content (Policy > App content)
| Form | Answer |
| --- | --- |
| Privacy policy | https://mynu.in/privacy.html |
| App access | All functionality is available without special access. Add this note: "No login. On first open, choose any 4-digit PIN (for example 1234) when asked; the grown-ups area opens by holding the lock icon for 2 seconds and typing the PIN." |
| Ads | No, my app does not contain ads |
| Content rating | Category **Game** (or "All other app types" if it's not offered). Answer **No** to every question: violence, fear, sexuality, language, controlled substances, crude humour, gambling, user interaction, sharing location, digital purchases, unrestricted internet. Expected: IARC 3+, PEGI 3, ESRB Everyone. |
| Target audience | Ages **5 and under**, **6–8**, **9–12** and **13–15**, since the oldest games are for 13. With children and 13-year-olds together, Play treats it as a mixed audience; with no ads, SDKs or data collected, the extra rules (a neutral age screen before ads or data collection) have nothing to apply to. Answer the form as an app for children and 13- to 15-year-olds together (not "only children"). The Families policy still applies in full. |
| Appeals to children | Yes |
| Data safety | "Does your app collect or share any of the required user data types?" **No**. The form then skips encryption and deletion questions. Data safety section shows "No data collected" and "No data shared with third parties". |
| Advertising ID | No, my app does not use advertising ID. (It doesn't declare the AD_ID permission and has no ads or analytics SDK.) |
| Data safety badge | Tick "My app follows the Play Families Policy" if the form offers it. |
| Data safety and backup | The app's data is left out of Android's cloud backup (`res/xml/data_extraction_rules.xml`), so nothing leaves the phone except by the parent's own share. |
| Government app | No |
| Financial features | My app doesn't provide any financial features |
| Health | My app doesn't have any health features |
| News app | No |
| Teacher Approved | Optional: opt in under Target audience. Google doesn't promise to include it. |

### Store listing
- App icon: `icon-512.png` from `src/shell` (512 × 512).
- Feature graphic: `android-feature-graphic.png` (1024 × 500).
- Phone screenshots (1080 × 2160): the eight `android-*.png` files (Play takes eight; the garden one is left out).
- 10-inch tablet screenshots (1600 × 2560): the eight `androidtab-*.png` files. (Use the same set for 7-inch.)
- Category: **Educational** (Games), tags such as Educational, Kids, Puzzle.
- Contact email: mynu@jeetu.in. Website: leave empty, or https://mynu.in/privacy.html.

### Testing before release
Personal developer accounts created after 13 November 2023 must run a **closed test with at least 12 testers, opted in for 14 days in a row**, before Google allows a production release. Family and friends with Android phones can be testers; add their Google account emails (or a Google Group) to the closed testing track.

---

## Rules checked (31 Dec 2026)
- Apple App Review Guidelines 1.3 (Kids Category), 2.3 (metadata), 4.2 (minimum functionality), 5.1.1 (privacy policy), 5.1.4 (kids): https://developer.apple.com/app-store/review/guidelines/
- Apple Kids apps and parental gates: https://developer.apple.com/app-store/kids-apps/
- Apple age ratings (4+, 9+, 13+, 16+, 18+ and the questionnaire): https://developer.apple.com/help/app-store-connect/reference/age-ratings
- Google Play Families policy: https://support.google.com/googleplay/android-developer/answer/9893335
- Google Play testing for new personal accounts: https://support.google.com/googleplay/android-developer/answer/14151465

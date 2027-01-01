# Mynu's Garden as an iPhone and Android app

The same game as the website, wrapped as a real app with [Capacitor](https://capacitorjs.com) 9. Every file is inside the app,
so it works with no internet from the first open. The game's own code stays in `src/shell`; this folder only adds what an app needs.

| What | Where |
| --- | --- |
| Builds the game into `www/` and adds `native.js` | `prepare.mjs` |
| The app-only additions (phone speech on Android, share sheet, back button, app storage, two lines of wording) | `native/native.js` |
| Android Studio project | `android/` |
| Xcode project | `ios/` |
| App icon and launch screen sources (made from `src/shell/icon-*.png`) | `assets/` |
| Store texts, form answers, screenshots script | `store/` |
| Checks | `test/app.cjs` (in a browser, with stand-ins for the phone), `test/device.mjs` (on an Android emulator, in GitHub Actions) |

App ID (both stores): `io.github.jeeturepo.mynu`. Change it before the first upload if you want another (in `capacitor.config.json`,
`android/app/build.gradle` and Xcode's Signing settings); it can't change after.

## Every change to the game

1. Change and test the game in `src/` as usual.
2. `cd app && npm ci` (first time), then `npm run sync`. This rebuilds `www/` from `src/shell` and copies it into both projects.
3. Raise the version: Android `versionCode` (+1 each upload) and `versionName` in `android/app/build.gradle`; iPhone **Version** and **Build** in Xcode (App target › General).
4. Build and upload as below.

Website updates don't reach the apps. The apps change only when a new version goes through the stores.
Families moving from the website to the app use **Move to another phone** in the grown-ups area: save the file in the browser, open it in the app.

## Android

GitHub builds it on every push to `main` or `feature/native-app` (Actions › **Apps**). Download the **mynu-android** artifact:

- `app-debug.apk`: install it on an Android phone to try it (the phone will ask to allow installs from your browser or Files).
- `app-release.aab`: the bundle for Google Play. It's signed only if the four upload-key secrets below are set.

The same run opens the app on an Android emulator and checks it (speech, saving, works offline). Results show as notices on the run.

### Upload key (once)

Google Play signs the app for users (Play App Signing). You sign each upload with your own **upload key**. On your computer, with Java installed:

```
keytool -genkeypair -v -keystore mynu-upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
```

Keep `mynu-upload.jks` and its password safe and out of the repo. Then either:

- **Let GitHub sign it:** in the repo, Settings › Secrets and variables › Actions, add `MYNU_KEYSTORE_B64` (the output of `base64 -i mynu-upload.jks`), `MYNU_KEYSTORE_PASSWORD`, `MYNU_KEY_ALIAS` (`upload`) and `MYNU_KEY_PASSWORD`. The next run's `.aab` is signed.
- **Or sign on your computer:** `jarsigner -keystore mynu-upload.jks app-release.aab upload`.

### Google Play Console

1. Create the developer account (one-time $25) at play.google.com/console and finish the identity check. These steps, the terms and the declarations are yours.
2. **Create app**: Mynu's Garden, Game, Free.
3. **Policy › App content**: fill each form from `store/listing.md` (privacy policy, app access, ads, content rating, target audience, data safety and the rest).
4. **Grow › Store listing**: texts, icon, feature graphic and screenshots from `store/listing.md`.
5. **Test › Closed testing**: create a track, add at least 12 testers' Google accounts, upload the signed `.aab`, roll it out, and send testers the opt-in link. New personal accounts need 12 testers opted in for 14 days in a row before **Apply for production** unlocks.
6. **Production**: create a release with the same `.aab` (or a newer one) and send it for review.

## iPhone and iPad

You need a Mac with Xcode 26 or later, and Node 24 or later (nodejs.org).

### Build and try it on your iPhone

```
git clone https://github.com/jeeturepo/mynu && cd mynu/app
npm ci
npm run ios
```

`npm run ios` rebuilds the game, copies it into the Xcode project and opens Xcode. Every Xcode build also does this first (the "Bring the game up to date" step, `ios/App/sync-game.sh`), so after a `git pull` you can build straight from Xcode. The grown-ups area shows the app's version and then the game's code, for example "Version 1.0 (1) · 6ccd7a35"; the game's code is the same one the website shows. Then:

1. In Xcode, click **App** at the top of the left list, then the **App** target › **Signing & Capabilities**. Tick **Automatically manage signing** and pick your **Team** (your Apple developer account). Xcode makes the certificates and profiles.
2. To try it on your own iPhone: plug it in, pick it at the top of the window and press ▶. The first time, the iPhone asks you to turn on Developer Mode (Settings › Privacy & Security).

### Upload to the App Store

1. In App Store Connect (appstoreconnect.apple.com), **Apps › + › New App**: iOS, name Mynu's Garden, primary language English, bundle ID `io.github.jeeturepo.mynu` (it appears in the list once Xcode has registered it; if not, add it under Certificates, IDs & Profiles › Identifiers), SKU `mynu-1`.
2. In Xcode, choose **Any iOS Device (arm64)** at the top, then **Product › Archive**. When the Organizer opens, choose **Distribute App › App Store Connect › Upload** and keep the defaults.
3. The build appears in App Store Connect after processing (usually 10–30 minutes). Under **TestFlight** you can install it on your own iPhone first.
4. Fill in the app's page from `store/listing.md`: App Information (categories, Kids age band, age rating, content rights), Pricing (Free), App Privacy (Data Not Collected), and the version page (screenshots, texts, support and privacy links, build, review notes).
5. **Add for Review**, then **Submit to App Review**. Accepting agreements and submitting are yours.

### Or let Xcode Cloud build and upload it

Xcode Cloud can do step 2 for you on Apple's Macs. `ios/App/ci_scripts/ci_post_clone.sh` installs Node, runs `npm ci` and copies the game in, because the game copy and the Swift packages aren't in git.

1. In Xcode, open `ios/App/App.xcodeproj`, then **Product › Xcode Cloud › Create Workflow** and pick the **App** product.
2. Let Xcode Cloud reach the `jeeturepo/mynu` repository on GitHub when it asks (that grant is yours).
3. In the workflow, set the start condition to **Branch changes** on `main` (or start builds by hand), the action to **Archive › iOS**, and the post-action to **TestFlight (Internal Testing)**. Xcode Cloud signs the app and numbers each build by itself.
4. Each build shows up under **TestFlight** in App Store Connect. From there you pick it on the version page and submit as in steps 4 and 5.

The App Store screenshots come from the same GitHub run (artifact **mynu-app-store-screenshots**: iPhone 6.9" and iPad 13").

## Checks

```
cd app && npm ci
npm i --no-save @sparticuz/chromium puppeteer-core
npm test                      # 25 checks of native.js with stand-ins for the phone
node store/check.mjs          # store texts fit the stores' limits
node store/shots.cjs OUT_DIR  # screenshots (Chromium; ENGINE=webkit with playwright for iPhone)
```

The game's own checks (`node test/content.mjs` and the rest, from `src/`) cover the game itself, and `src/test/layout.cjs app/www quick` checks every screen of the app build.

# Runs on the emulator in GitHub Actions: installs each build, opens it, checks it with device.mjs, saves a screenshot.
# debug = the test build; releaseCheck = the shrunk release build Google Play gets, signed with the debug key so it can be installed.
set -e
mkdir -p app/test/out
STATUS=0
for B in debug releaseCheck; do
  echo "::notice title=Android app::checking the $B build"
  adb uninstall io.github.jeeturepo.mynu >/dev/null 2>&1 || true
  adb install -r app/android/app/build/outputs/apk/$B/app-$B.apk
  adb shell am start -W -n io.github.jeeturepo.mynu/.MainActivity
  sleep 20
  PID=$(adb shell pidof io.github.jeeturepo.mynu | tr -d '\r')
  adb forward --remove-all || true
  adb forward tcp:9222 localabstract:webview_devtools_remote_$PID
  node app/test/device.mjs "$B" || STATUS=1
  adb exec-out screencap -p > app/test/out/android-emulator-$B.png || true
done
adb logcat -d | grep -iE "Capacitor/Console|Uncaught|TextToSpeech" | tail -40 | sed 's/^/::notice title=logcat::/' || true
exit $STATUS

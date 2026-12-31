# Runs on the emulator in GitHub Actions: installs the debug app, opens it, checks it with device.mjs, saves a screenshot.
set -e
adb install -r app/android/app/build/outputs/apk/debug/app-debug.apk
adb shell am start -W -n io.github.jeeturepo.mynu/.MainActivity
sleep 20
PID=$(adb shell pidof io.github.jeeturepo.mynu | tr -d '\r')
adb forward tcp:9222 localabstract:webview_devtools_remote_$PID
mkdir -p app/test/out
STATUS=0; node app/test/device.mjs || STATUS=$?
adb exec-out screencap -p > app/test/out/android-emulator.png || true
adb logcat -d | grep -iE "Capacitor/Console|Uncaught|TextToSpeech" | tail -40 | sed 's/^/::notice title=logcat::/' || true
exit $STATUS

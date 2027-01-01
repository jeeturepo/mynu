#!/bin/sh
# Xcode runs this first in every build of the App target: it rebuilds the game from src/shell into app/www
# and copies it into the app, so each build has the same game as the checked-out code (the copy in App/public isn't in git).
# It needs Node 24 or later, and `npm ci` run once in app/.
set -e
# Xcode starts scripts with a short PATH, so the usual places Node is installed are added after it
for d in "$HOME"/.nvm/versions/node/*/bin "$HOME/.volta/bin" /opt/homebrew/bin /usr/local/bin; do [ -d "$d" ] && PATH="$PATH:$d"; done
export PATH
cd "$SRCROOT/../.."   # the app folder
if ! command -v node >/dev/null 2>&1; then
  echo "error: Xcode can't find Node, so the game inside the app can't be brought up to date. Install Node 24 from nodejs.org, then build again."; exit 1
fi
if [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 24 ]; then
  echo "error: Xcode found Node $(node -v), and the app needs Node 24 or later. Install it from nodejs.org, then build again."; exit 1
fi
if [ ! -d node_modules/@capacitor/cli ]; then
  echo "error: Run 'npm ci' once in the app folder, then build again."; exit 1
fi
node prepare.mjs
npx cap copy ios
echo "note: Game inside the app is version $(sed -n 's/.*"version": "\([a-z0-9]*\)".*/\1/p' www/config.js)"

#!/bin/sh
# Xcode Cloud runs this right after it checks out the code, before Xcode resolves the Swift packages.
# The app's Swift packages live in app/node_modules and the game is built from src/shell, so both need Node.
set -e
if ! command -v node >/dev/null 2>&1 || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 24 ]; then
  HOMEBREW_NO_AUTO_UPDATE=1 HOMEBREW_NO_INSTALL_CLEANUP=1 brew install node
fi
cd "${CI_PRIMARY_REPOSITORY_PATH:-$(dirname "$0")/../../../..}/app"
npm ci
node prepare.mjs
npx cap copy ios
echo "Game inside the app is version $(sed -n 's/.*"version": "\([a-z0-9]*\)".*/\1/p' www/config.js)"

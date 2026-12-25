#!/bin/bash
# Builds a signed APK (for sideloading) and a signed AAB (for Google Play).
# Usage: KEYSTORE=/path/release.p12 KEY_ALIAS=stillwater KEY_PASS=... ./build.sh
set -e
cd "$(dirname "$0")"
: "${KEYSTORE:?set KEYSTORE to your .p12 keystore}"; : "${KEY_ALIAS:?}"; : "${KEY_PASS:?}"
V=$(python3 -c "import json;print(json.load(open('app.json'))['versionName'])")
mkdir -p out
APP_CONFIG=app.json python3 android/build.py out/app.apk app android/icon.png
cp out/app.apk.unsigned out/windless-$V.apk
jarsigner -keystore "$KEYSTORE" -storepass "$KEY_PASS" -sigalg SHA256withRSA -digestalg SHA-256 out/windless-$V.apk "$KEY_ALIAS" >/dev/null
jarsigner -verify out/windless-$V.apk | head -1
android/make_aab.sh out/app.apk.unsigned out/windless-$V.aab "$KEYSTORE" "$KEY_ALIAS" "$KEY_PASS"
echo "Built out/windless-$V.apk and out/windless-$V.aab"

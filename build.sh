#!/bin/bash
# Builds a signed APK (for sideloading) and a signed AAB (for Google Play).
# Usage: KEYSTORE=/path/release.p12 KEY_ALIAS=stillwater KEY_PASS=... ./build.sh
set -e
cd "$(dirname "$0")"
: "${KEYSTORE:?set KEYSTORE to your .p12 keystore}"; : "${KEY_ALIAS:?}"; : "${KEY_PASS:?}"
V=$(python3 -c "import json;print(json.load(open('app.json'))['versionName'])")
mkdir -p out
APP_CONFIG=app.json python3 android/typecheck.py | tee /dev/stderr | grep -q "typecheck OK"
APP_CONFIG=app.json python3 android/build.py out/app.apk app android/icon.png
android/make_aab.sh out/app.apk.unsigned out/windless-$V.aab "$KEYSTORE" "$KEY_ALIAS" "$KEY_PASS"
# Sideload APK: built from the bundle the same way Google Play does (aligned, APK Signature Scheme v2/v3).
# Apps targeting Android 11+ will not install with v1 (jar) signing alone.
rm -f out/windless-$V.apks
java -jar "${BUNDLETOOL:-/home/claude/tools/bundletool.jar}" build-apks --bundle=out/windless-$V.aab --output=out/windless-$V.apks --mode=universal \
  --aapt2="${AAPT2:-/home/claude/tools/bt/linux/aapt2}" --ks="$KEYSTORE" --ks-pass=pass:"$KEY_PASS" --ks-key-alias="$KEY_ALIAS" --key-pass=pass:"$KEY_PASS"
unzip -p out/windless-$V.apks universal.apk > out/windless-$V.apk && rm out/windless-$V.apks
echo "Built out/windless-$V.apk (sideload) and out/windless-$V.aab (Google Play)"

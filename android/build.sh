#!/usr/bin/env bash
# Builds the Festkassa Android app (android/) with the plain Android build tools – no Gradle needed.
# Used by .github/workflows/android.yml. Output: android/build/festkassa.apk
#
# Environment:
#   ANDROID_HOME / ANDROID_SDK_ROOT  Android SDK (preinstalled on GitHub runners)
#   VERSION_CODE, VERSION_NAME       app version
#   KEYSTORE_B64, KEYSTORE_PASS      optional signing key (base64 of a .jks). Without it a new key is
#                                    generated – then updates need the old app to be uninstalled first.
set -euo pipefail
cd "$(dirname "$0")"

SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
[ -d "$SDK" ] || { echo "Android SDK not found"; exit 1; }
BT="$(ls -d "$SDK"/build-tools/* | sort -V | tail -1)"
PLATFORM="$(ls -d "$SDK"/platforms/android-* | sort -V | tail -1)"
JAR="$PLATFORM/android.jar"
VERSION_CODE="${VERSION_CODE:-1}"
VERSION_NAME="${VERSION_NAME:-1.0.$VERSION_CODE}"
echo "build-tools: $BT"
echo "platform:    $PLATFORM"
echo "version:     $VERSION_NAME ($VERSION_CODE)"

rm -rf build && mkdir -p build/gen build/classes build/dex

echo "== resources"
"$BT/aapt2" compile --dir res -o build/res.zip
"$BT/aapt2" link -o build/app.unsigned.apk -I "$JAR" --manifest AndroidManifest.xml --java build/gen \
  --min-sdk-version 21 --target-sdk-version 28 --version-code "$VERSION_CODE" --version-name "$VERSION_NAME" \
  build/res.zip

echo "== java"
javac -encoding UTF-8 -source 8 -target 8 -nowarn -Xlint:-options -bootclasspath "$JAR" -classpath "$JAR" \
  -d build/classes $(find src build/gen -name '*.java')

echo "== dex"
"$BT/d8" --release --min-api 21 --lib "$JAR" --output build/dex $(find build/classes -name '*.class')
cp build/app.unsigned.apk build/app.apk
(cd build/dex && zip -q ../app.apk classes.dex)
"$BT/zipalign" -f -p 4 build/app.apk build/app.aligned.apk

echo "== sign"
PASS="${KEYSTORE_PASS:-festkassa}"
if [ -n "${KEYSTORE_B64:-}" ]; then
  echo "$KEYSTORE_B64" | base64 -d > build/key.jks
else
  echo "(no signing key configured – generating a new one)"
  keytool -genkeypair -keystore build/key.jks -storepass "$PASS" -keypass "$PASS" -alias festkassa \
    -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Festkassa" >/dev/null
fi
ALIAS="$(keytool -list -keystore build/key.jks -storepass "$PASS" | awk -F, '/PrivateKeyEntry/{print $1; exit}')"
"$BT/apksigner" sign --ks build/key.jks --ks-pass "pass:$PASS" --ks-key-alias "$ALIAS" --key-pass "pass:$PASS" \
  --out build/festkassa.apk build/app.aligned.apk
"$BT/apksigner" verify --print-certs build/festkassa.apk | head -3
rm -f build/key.jks
ls -la build/festkassa.apk

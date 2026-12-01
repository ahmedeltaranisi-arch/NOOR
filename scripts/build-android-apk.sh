#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ANDROID_DIR="$REPO_ROOT/android"
RELEASES_DIR="$REPO_ROOT/releases"
KEYSTORE_DIR="$ANDROID_DIR/keystore"
KEYSTORE_FILE="$KEYSTORE_DIR/noor-release.jks"

WEB_URL="${NOOR_WEB_URL:-https://noor-eltaranisi.vercel.app}"

echo "============================================================"
echo "  نور | NOOR — Android Signed APK & Play Bundle Builder"
echo "  Target Web URL: $WEB_URL"
echo "============================================================"

if ! command -v java >/dev/null 2>&1; then
  echo "Error: Java (JDK 17+) is required to build the Android APK." >&2
  exit 1
fi

mkdir -p "$KEYSTORE_DIR" "$RELEASES_DIR"

# 1. Decode keystore from CI secret if provided, or generate a local signing key
if [[ -n "${ANDROID_KEYSTORE_BASE64:-}" ]]; then
  echo "-> Restoring release keystore from ANDROID_KEYSTORE_BASE64..."
  echo "$ANDROID_KEYSTORE_BASE64" | base64 --decode > "$KEYSTORE_FILE"
elif [[ ! -f "$KEYSTORE_FILE" ]]; then
  echo "-> Generating RSA-2048 release signing keystore..."
  keytool -genkeypair -v \
    -keystore "$KEYSTORE_FILE" \
    -keyalg RSA \
    -keysize 2048 \
    -validity 10000 \
    -alias "${ANDROID_KEY_ALIAS:-noor}" \
    -storepass "${ANDROID_KEYSTORE_PASSWORD:-noor123456}" \
    -keypass "${ANDROID_KEY_PASSWORD:-noor123456}" \
    -dname "CN=NOOR Islamic Platform, OU=Mobile, O=NOOR, L=Cairo, ST=Cairo, C=EG"
fi

export ANDROID_KEYSTORE_PATH="keystore/noor-release.jks"
export ANDROID_KEYSTORE_PASSWORD="${ANDROID_KEYSTORE_PASSWORD:-noor123456}"
export ANDROID_KEY_ALIAS="${ANDROID_KEY_ALIAS:-noor}"
export ANDROID_KEY_PASSWORD="${ANDROID_KEY_PASSWORD:-noor123456}"

# 2. Resolve Gradle runner
cd "$ANDROID_DIR"
if [[ -x "./gradlew" ]]; then
  GRADLE_CMD="./gradlew"
elif command -v gradle >/dev/null 2>&1; then
  GRADLE_CMD="gradle"
else
  echo "Error: Neither ./gradlew nor 'gradle' was found in PATH." >&2
  exit 1
fi

echo "-> Building signed Release APK and Android App Bundle (AAB)..."
"$GRADLE_CMD" assembleRelease bundleRelease \
  -PNOOR_WEB_URL="$WEB_URL" \
  --no-daemon

APK_SRC="$ANDROID_DIR/app/build/outputs/apk/release/app-release.apk"
AAB_SRC="$ANDROID_DIR/app/build/outputs/bundle/release/app-release.aab"

APK_OUT="$RELEASES_DIR/NOOR-v1.0.0.apk"
AAB_OUT="$RELEASES_DIR/NOOR-v1.0.0.aab"

cp "$APK_SRC" "$APK_OUT"
cp "$AAB_SRC" "$AAB_OUT"

echo ""
echo "Build succeeded!"
echo "  Signed APK : $APK_OUT ($(du -h "$APK_OUT" | cut -f1))"
echo "  Signed AAB : $AAB_OUT ($(du -h "$AAB_OUT" | cut -f1))"

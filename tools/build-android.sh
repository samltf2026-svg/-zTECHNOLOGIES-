#!/bin/bash
# Build the 0.8 Android APK + AAB (build 14+).
# Packaging rules learned from the Galaxy A17 "App not installed" failure:
#  - resources.arsc MUST stay STORED (uncompressed) exactly as aapt2/link
#    emits it. The old repack deflated every entry, which deviates from
#    normal APK packaging and can be rejected / misread on modern Android.
#  - zipalign (incl. -P 16 page alignment for 16 KB-page devices) BEFORE
#    signing, never after.
#  - Sign with v1+v2+v3 so the APK verifies from API 24 up (minSdk 24)
#    through current Android; verify with --min-sdk-version of the manifest.
# Toolchain: bt/jar pair is auto-picked (36 > 35 > 34) so compileSdk in the
# APK badging matches the manifest targetSdk on the build machine.
set -euo pipefail
cd "$(dirname "$0")/.."
sdk=${ANDROID_HOME:-$HOME/android-sdk}
out=${1:-./build-os08}
bt=""; jar=""
for pair in "36.0.0 android-36" "35.0.0 android-35" "34.0.0 android-35" "34.0.0 android-34"; do
  read -r btv plat <<< "$pair"
  if [[ -x $sdk/build-tools/$btv/aapt2 && -f $sdk/platforms/$plat/android.jar ]]; then
    bt=$sdk/build-tools/$btv; jar=$sdk/platforms/$plat/android.jar; break
  fi
done
[[ -n $bt && -n $jar ]] || { echo "No matching Android build-tools/platform pair found under $sdk" >&2; exit 1; }
echo "build-tools: $bt"
echo "android.jar: $jar"
bundletool=${BUNDLETOOL_JAR:?Set BUNDLETOOL_JAR to the Android bundletool JAR}
a=tools/os06-android
version=${OS_VERSION:-0.8}
mkdir -p "$out/local/assets/apps" "$out/local/assets/ai" "$out/classes" "$out/dex" "$out/base"
cp os/workspace/{index.html,style.css,app.js,sw.js,manifest.webmanifest,icon-180.png,icon-192.png,icon-512.png} "$out/local/assets/"
cp -r os/workspace/apps/* "$out/local/assets/apps/"
cp -r os/workspace/ai/* "$out/local/assets/ai/"
mkdir -p "$out/local/assets/desktop/store-media" "$out/local/assets/workspace" "$out/local/assets/code" "$out/local/assets/creators" "$out/local/assets/install"
cp os/desktop/desktop.html "$out/local/assets/desktop/"
cp os/desktop/manifest.webmanifest os/desktop/sw.js os/desktop/icon-180.png os/desktop/icon-192.png os/desktop/icon-512.png "$out/local/assets/desktop/"
cp os/desktop/store-media/*.jpg "$out/local/assets/desktop/store-media/"
cp os/workspace/{index.html,style.css,app.js,sw.js,manifest.webmanifest,icon-180.png,icon-192.png,icon-512.png} "$out/local/assets/workspace/"
cp -r os/workspace/apps "$out/local/assets/workspace/apps"
cp -r os/workspace/ai "$out/local/assets/workspace/ai"
cp -r os/code/. "$out/local/assets/code/"
cp -r os/creators/. "$out/local/assets/creators/"
cp os/install/{index.html,install.js,manifest.webmanifest,sw.js,icon-180.png,icon-192.png,icon-512.png} "$out/local/assets/install/"
"$bt/aapt2" compile --dir "$a/res" -o "$out/res.zip"
javac --release 8 -classpath "$jar" -d "$out/classes" "$a/src/app/ztechnologies/os/MainActivity.java"
"$bt/d8" --min-api 24 --lib "$jar" --output "$out/dex" $(find "$out/classes" -name '*.class')
for format in apk proto; do
  extra=(); if [[ $format == proto ]]; then extra+=(--proto-format); fi
  "$bt/aapt2" link "${extra[@]}" --manifest "$a/AndroidManifest.xml" -I "$jar" -A "$out/local/assets" -o "$out/res-$format.apk" "$out/res.zip"
done
python3 - "$out" <<'PY'
import sys, zipfile
from pathlib import Path
out = Path(sys.argv[1])
# Repack PRESERVING each entry's compression method from aapt2 output.
# resources.arsc in particular must remain STORED (method 0): aapt2 emits
# it stored so Android can mmap it straight from the APK. Deflating it
# (the old behaviour) makes a non-standard APK that modern PackageManager
# builds can reject. classes.dex is added DEFLATED, as in normal APKs.
for inp, dst, proto in [('res-apk.apk', 'unsigned.apk', False), ('res-proto.apk', 'base.zip', True)]:
    with zipfile.ZipFile(out / inp) as src, zipfile.ZipFile(out / dst, 'w') as z:
        for info in src.infolist():
            if info.is_dir():
                continue
            arc = 'manifest/' + info.filename if proto and info.filename == 'AndroidManifest.xml' else info.filename
            zi = zipfile.ZipInfo(arc, date_time=info.date_time)
            zi.compress_type = info.compress_type
            zi.external_attr = 0o644 << 16
            z.writestr(zi, src.read(info.filename))
        dex = out / 'dex/classes.dex'
        zi = zipfile.ZipInfo('dex/classes.dex' if proto else 'classes.dex', date_time=(2027, 1, 2, 0, 0, 0))
        zi.compress_type = zipfile.ZIP_DEFLATED
        zi.external_attr = 0o644 << 16
        z.writestr(zi, dex.read_bytes())
PY
java -jar "$bundletool" build-bundle --modules="$out/base.zip" --output="$out/technologies-os-${version}-android.aab"
java -jar "$bundletool" validate --bundle="$out/technologies-os-${version}-android.aab"
# -P 16 page-aligns stored entries (resources.arsc, any .so) for 16 KB-page
# devices; harmless on 4 KB-page devices. Fall back to plain 4-byte align
# on old build-tools without -P.
"$bt/zipalign" -f -P 16 4 "$out/unsigned.apk" "$out/aligned.apk" 2>/dev/null || "$bt/zipalign" -f 4 "$out/unsigned.apk" "$out/aligned.apk"
if [[ -n ${ANDROID_PREVIEW_KEYSTORE:-} ]]; then
  : "${ANDROID_PREVIEW_KEY_ALIAS:?Set preview key alias}"
  "$bt/apksigner" sign --ks "$ANDROID_PREVIEW_KEYSTORE" --ks-key-alias "$ANDROID_PREVIEW_KEY_ALIAS" --ks-pass env:ANDROID_PREVIEW_KEY_PASSWORD \
    --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true --v4-signing-enabled false \
    --out "$out/technologies-os-${version}-android.apk" "$out/aligned.apk"
  "$bt/apksigner" verify --verbose --print-certs --min-sdk-version 24 -v "$out/technologies-os-${version}-android.apk" 2>/dev/null \
    || "$bt/apksigner" verify --verbose --print-certs --min-sdk-version 24 "$out/technologies-os-${version}-android.apk"
  "$bt/aapt" dump badging "$out/technologies-os-${version}-android.apk" | grep -E '^(package|sdkVersion|targetSdkVersion|application-label):'
fi

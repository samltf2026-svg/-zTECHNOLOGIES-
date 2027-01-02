#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
sdk=${ANDROID_HOME:-$HOME/android-sdk}
bt=$sdk/build-tools/34.0.0
jar=$sdk/platforms/android-35/android.jar
bundletool=${BUNDLETOOL_JAR:?Set BUNDLETOOL_JAR to the Android bundletool JAR}
a=tools/os06-android
version=${OS_VERSION:-0.8}
out=${1:-./build-os08}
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
"$bt/d8" --min-api 26 --lib "$jar" --output "$out/dex" $(find "$out/classes" -name '*.class')
for format in apk proto; do
  extra=(); if [[ $format == proto ]]; then extra+=(--proto-format); fi
  "$bt/aapt2" link "${extra[@]}" --manifest "$a/AndroidManifest.xml" -I "$jar" -A "$out/local/assets" -o "$out/res-$format.apk" "$out/res.zip"
done
python3 - "$out" <<'PY'
import sys,zipfile
from pathlib import Path
out=Path(sys.argv[1])
for inp,dst,proto in [('res-apk.apk','unsigned.apk',False),('res-proto.apk','base.zip',True)]:
 with zipfile.ZipFile(out/inp) as src,zipfile.ZipFile(out/dst,'w',compression=zipfile.ZIP_DEFLATED) as z:
  for name in src.namelist():
   if not name.endswith('/'):
    z.writestr('manifest/'+name if proto and name=='AndroidManifest.xml' else name, src.read(name))
  z.write(out/'dex/classes.dex','dex/classes.dex' if proto else 'classes.dex')
PY
java -jar "$bundletool" build-bundle --modules="$out/base.zip" --output="$out/technologies-os-${version}-android.aab"
java -jar "$bundletool" validate --bundle="$out/technologies-os-${version}-android.aab"
"$bt/zipalign" -f 4 "$out/unsigned.apk" "$out/aligned.apk"
if [[ -n ${ANDROID_PREVIEW_KEYSTORE:-} ]]; then
  : "${ANDROID_PREVIEW_KEY_ALIAS:?Set preview key alias}"
  "$bt/apksigner" sign --ks "$ANDROID_PREVIEW_KEYSTORE" --ks-key-alias "$ANDROID_PREVIEW_KEY_ALIAS" --ks-pass env:ANDROID_PREVIEW_KEY_PASSWORD --out "$out/technologies-os-${version}-android.apk" "$out/aligned.apk"
  "$bt/apksigner" verify --min-sdk-version 26 "$out/technologies-os-${version}-android.apk"
  "$bt/aapt" dump badging "$out/technologies-os-${version}-android.apk" | grep -E '^(package|sdkVersion|targetSdkVersion|application-label):'
fi

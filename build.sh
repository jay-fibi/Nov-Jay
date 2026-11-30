#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
SDK=${ANDROID_HOME:-$HOME/Library/Android/sdk}; B="$SDK/build-tools/36.0.0"; J="$SDK/platforms/android-36.1/android.jar"; export JAVA_HOME=${JAVA_HOME:-$(/usr/libexec/java_home -v 17)}; export PATH="$JAVA_HOME/bin:$PATH"
mkdir -p build/classes build/dex
"$B/aapt2" link -I "$J" --manifest AndroidManifest.xml -A assets -o build/base.apk
javac --release 8 -classpath "$J" -d build/classes src/game/ludolink/Main.java
"$B/d8" --lib "$J" --min-api 26 --output build/dex build/classes/game/ludolink/*.class
(cd build/dex && zip -q ../base.apk classes.dex)
"$B/zipalign" -f 4 build/base.apk build/aligned.apk
"$B/apksigner" sign --ks "$HOME/.android/debug.keystore" --ks-pass pass:android --out build/LudoLink.apk build/aligned.apk
"$B/apksigner" verify --verbose build/LudoLink.apk

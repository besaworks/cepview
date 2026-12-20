#!/bin/sh
set -eu
export ANDROID_HOME="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Android/Sdk}}"
tools="$ANDROID_HOME/cmdline-tools/latest/bin"
image='system-images;android-35;google_apis;x86_64'
"$tools/sdkmanager" --sdk_root="$ANDROID_HOME" platform-tools emulator 'build-tools;35.0.0' "$image"
mkdir -p "$ANDROID_AVD_HOME"
printf 'no\n' | "$tools/avdmanager" create avd -n CepView35 -k "$image" -d pixel_6 -p "$ANDROID_AVD_HOME/CepView35.avd"
test -s "$ANDROID_AVD_HOME/CepView35.ini"
"$ANDROID_HOME/emulator/emulator" -list-avds
"$ANDROID_HOME/emulator/emulator" -accel-check

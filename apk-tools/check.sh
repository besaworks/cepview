#!/bin/bash
# Build an offline test APK with the SDK already on the GitHub runner.
set -euo pipefail
work=$(mktemp -d)
cd "$work"
bin="$ANDROID_HOME/build-tools/35.0.0"
platform="$ANDROID_HOME/platforms/android-35/android.jar"
cat >AndroidManifest.xml <<'XML'
<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="dev.cepview.check">
  <uses-sdk android:minSdkVersion="26" android:targetSdkVersion="35"/>
  <application android:label="CepView Test" android:theme="@android:style/Theme.Material.NoActionBar">
    <activity android:name=".Check" android:exported="true">
      <intent-filter>
        <action android:name="android.intent.action.MAIN"/>
        <category android:name="android.intent.category.LAUNCHER"/>
      </intent-filter>
    </activity>
  </application>
</manifest>
XML
cat >Check.java <<'JAVA'
package dev.cepview.check;
public class Check extends android.app.Activity {
 public void onCreate(android.os.Bundle saved) {
  super.onCreate(saved);
  android.view.View screen = new android.view.View(this);
  screen.setBackgroundColor(0xffaa1100);
  screen.setOnClickListener(v -> v.setBackgroundColor(0xff00aa11));
  setContentView(screen);
 }
}
JAVA
javac -source 8 -target 8 -classpath "$platform" -d . Check.java
"$bin/d8" --lib "$platform" --min-api 26 dev/cepview/check/Check.class
"$bin/aapt2" link -I "$platform" --manifest AndroidManifest.xml -o test.apk
zip -q test.apk classes.dex
"$bin/zipalign" -f 4 test.apk aligned.apk
keytool -genkeypair -keystore test.jks -storepass testpass -keypass testpass -alias check -keyalg RSA -dname CN=CepView -validity 1
"$bin/apksigner" sign --ks test.jks --ks-pass pass:testpass --out "$RUNNER_TEMP/check.apk" aligned.apk

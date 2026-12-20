@echo off
setlocal
if not defined ANDROID_HOME set "ANDROID_HOME=%ANDROID_SDK_ROOT%"
if not defined ANDROID_HOME set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"
if not defined JAVA_HOME if exist "%ProgramFiles%\Android\Android Studio\jbr\bin\java.exe" set "JAVA_HOME=%ProgramFiles%\Android\Android Studio\jbr"
set "TOOLS=%ANDROID_HOME%\cmdline-tools\latest\bin"
if not exist "%TOOLS%\sdkmanager.bat" (
 echo Install Android SDK Command-line Tools ^(latest^) in Android Studio SDK Manager.
 echo Missing: %TOOLS%\sdkmanager.bat
 goto failed
)
call "%TOOLS%\sdkmanager.bat" --sdk_root="%ANDROID_HOME%" "platform-tools" "emulator" "build-tools;35.0.0" "system-images;android-35;google_apis;x86_64"
if errorlevel 1 goto failed
"%ANDROID_HOME%\emulator\emulator.exe" -list-avds | findstr /x "CepView35" >nul
if errorlevel 1 (
 echo no| call "%TOOLS%\avdmanager.bat" create avd -n CepView35 -k "system-images;android-35;google_apis;x86_64" -d pixel_6
 if errorlevel 1 goto failed
)
"%ANDROID_HOME%\emulator\emulator.exe" -accel-check
if errorlevel 1 goto failed
echo Setup complete. Start CepView.exe
pause
exit /b 0
:failed
echo Setup failed. See APK.md and the messages above.
pause
exit /b 1

# 🔧 Android Build Fix Guide

## Problem
The student app won't build because you have **Java 21** installed, but React Native 0.72.6 requires **Java 17 or lower**.

## Solution: Install Java 17

### Step 1: Install Java 17 using Homebrew

```bash
brew install openjdk@17
```

### Step 2: Verify Java 17 is installed

```bash
/usr/libexec/java_home -V
```

You should see both Java 21 and Java 17 listed.

### Step 3: Set Java 17 as default for this project

Add this to your shell profile (`~/.zshrc` or `~/.bash_profile`):

```bash
# React Native - Use Java 17
export JAVA_HOME=$(/usr/libexec/java_home -v 17)
```

**OR** use it temporarily in your current terminal session:

```bash
export JAVA_HOME=$(/usr/libexec/java_home -v 17)
java -version  # Should show Java 17
```

### Step 4: Clean and rebuild

```bash
cd /Users/paragmasteh/Downloads/MAP/mobile
rm -rf android/build android/app/build
npx react-native run-android
```

## Quick Setup Script

Run this script to set up Java 17 and build the app:

```bash
#!/bin/bash
# Install Java 17
brew install openjdk@17

# Set Java 17 for this session
export JAVA_HOME=$(/usr/libexec/java_home -v 17)

# Verify
echo "Java version:"
java -version

# Clean and build
cd /Users/paragmasteh/Downloads/MAP/mobile
rm -rf android/build android/app/build
npx react-native run-android
```

## Alternative: Use Android Studio

If the above doesn't work:

1. Open Android Studio
2. Go to **File > Project Structure > SDK Location**
3. Set JDK location to Java 17
4. Open the `android` folder in Android Studio
5. Click **Run** → **Run 'app'** with your device selected

## Troubleshooting

### If `brew install openjdk@17` fails:
```bash
brew tap homebrew/cask-versions
brew install --cask temurin17
```

### If you still get errors:
```bash
# Remove Gradle cache
rm -rf ~/.gradle/caches

# Try with verbose logging
cd android
./gradlew assembleDebug --stacktrace
```

---

**Once Java 17 is installed, you'll be able to build and test the student app on your Android phone!**


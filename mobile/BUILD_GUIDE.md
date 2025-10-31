# 🔨 Building MAP HMS Mobile App

## Build Commands

### Student App

**Option 1: Build and Install (Recommended)**
```powershell
npm run android:student
```

**Option 2: Build Only (without installing)**
```powershell
npm run android:student:build
```

**Option 3: Manual Gradle Build**
```powershell
cd android
.\gradlew.bat assembleStudentDebug
.\gradlew.bat installStudentDebug
adb shell am start -n com.mapmars.hmsstudent/.MainActivity
cd ..
```

### Staff App

**Option 1: Build and Install**
```powershell
npm run android:staff
```

**Option 2: Build Only**
```powershell
npm run android:staff:build
```

**Option 3: Manual Gradle Build**
```powershell
cd android
.\gradlew.bat assembleStaffDebug
.\gradlew.bat installStaffDebug
adb shell am start -n com.mapmars.hmsstaff/.MainActivity
cd ..
```

## APK Location

After building, APKs will be located at:
- **Student:** `android/app/build/outputs/apk/student/debug/app-student-debug.apk`
- **Staff:** `android/app/build/outputs/apk/staff/debug/app-staff-debug.apk`

## Troubleshooting

### Build Fails
1. Clean the build:
   ```powershell
   cd android
   .\gradlew.bat clean
   cd ..
   ```

2. Reinstall dependencies:
   ```powershell
   .\clean-and-setup.ps1
   ```

### Metro Bundler Not Running
Make sure Metro is running before building:
```powershell
npm start
```

Then in a new terminal:
```powershell
npm run android:student
```






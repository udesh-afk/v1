# MAP HMS Mobile App - Setup Verification Script (Windows PowerShell)
# This script verifies that everything is in place for testing

Write-Host "🔍 MAP HMS Mobile App - Setup Verification" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

$errors = @()
$warnings = @()
$success = @()

# Check 1: Node.js version
Write-Host "📦 Checking Node.js..." -ForegroundColor Yellow
$nodeVersion = node --version 2>$null
if ($nodeVersion) {
    $majorVersion = ($nodeVersion -replace 'v', '').Split('.')[0]
    if ([int]$majorVersion -ge 20) {
        Write-Host "   ✅ Node.js $nodeVersion (Required: >=20)" -ForegroundColor Green
        $success += "Node.js version: $nodeVersion"
    } else {
        Write-Host "   ❌ Node.js $nodeVersion (Required: >=20)" -ForegroundColor Red
        $errors += "Node.js version $nodeVersion is too old. Required: >=20"
    }
} else {
    Write-Host "   ❌ Node.js not found" -ForegroundColor Red
    $errors += "Node.js is not installed"
}

# Check 2: npm
Write-Host ""
Write-Host "📦 Checking npm..." -ForegroundColor Yellow
$npmVersion = npm --version 2>$null
if ($npmVersion) {
    Write-Host "   ✅ npm $npmVersion" -ForegroundColor Green
    $success += "npm version: $npmVersion"
} else {
    Write-Host "   ❌ npm not found" -ForegroundColor Red
    $errors += "npm is not installed"
}

# Check 3: React Native CLI
Write-Host ""
Write-Host "⚛️  Checking React Native..." -ForegroundColor Yellow
$rnVersion = npx react-native --version 2>$null
if ($rnVersion) {
    Write-Host "   ✅ React Native $rnVersion" -ForegroundColor Green
    $success += "React Native version: $rnVersion"
} else {
    Write-Host "   ⚠️  React Native CLI not found (will use npx)" -ForegroundColor Yellow
    $warnings += "React Native CLI not globally installed (optional)"
}

# Check 4: Dependencies
Write-Host ""
Write-Host "📚 Checking dependencies..." -ForegroundColor Yellow
if (Test-Path "node_modules") {
    if (Test-Path "node_modules/react-native") {
        Write-Host "   ✅ node_modules exists" -ForegroundColor Green
        $success += "Dependencies installed"
    } else {
        Write-Host "   ⚠️  node_modules exists but React Native not found" -ForegroundColor Yellow
        $warnings += "Dependencies may be incomplete. Run: npm install"
    }
} else {
    Write-Host "   ❌ node_modules not found" -ForegroundColor Red
    $errors += "Dependencies not installed. Run: npm install"
}

# Check 5: Android setup
Write-Host ""
Write-Host "🤖 Checking Android setup..." -ForegroundColor Yellow
if (Test-Path "android") {
    Write-Host "   ✅ android directory exists" -ForegroundColor Green
    $success += "Android directory exists"
    
    # Check Gradle
    if (Test-Path "android/gradlew.bat") {
        Write-Host "   ✅ Gradle wrapper exists" -ForegroundColor Green
        $success += "Gradle wrapper available"
    } else {
        Write-Host "   ⚠️  Gradle wrapper not found" -ForegroundColor Yellow
        $warnings += "Gradle wrapper missing"
    }
} else {
    Write-Host "   ❌ android directory not found" -ForegroundColor Red
    $errors += "Android directory missing"
}

# Check 6: Android SDK (ADB)
Write-Host ""
Write-Host "📱 Checking Android SDK..." -ForegroundColor Yellow
$adbVersion = adb version 2>$null
if ($adbVersion) {
    Write-Host "   ✅ Android Debug Bridge (ADB) available" -ForegroundColor Green
    $success += "ADB available"
    
    # Check for connected devices
    $devices = adb devices 2>$null
    if ($devices -match "device$") {
        Write-Host "   ✅ Android device/emulator connected" -ForegroundColor Green
        $success += "Device connected"
    } else {
        Write-Host "   ⚠️  No Android device/emulator connected" -ForegroundColor Yellow
        $warnings += "No Android device connected (required for testing)"
    }
} else {
    Write-Host "   ⚠️  ADB not found (Android SDK may not be installed)" -ForegroundColor Yellow
    $warnings += "Android SDK/ADB not found"
}

# Check 7: Maestro
Write-Host ""
Write-Host "🎭 Checking Maestro..." -ForegroundColor Yellow
$maestroVersion = maestro --version 2>$null
if ($maestroVersion) {
    Write-Host "   ✅ Maestro $maestroVersion" -ForegroundColor Green
    $success += "Maestro installed: $maestroVersion"
} else {
    Write-Host "   ⚠️  Maestro not found" -ForegroundColor Yellow
    $warnings += "Maestro not installed. Install from: https://maestro.mobile.dev"
}

# Check 8: Maestro test files
Write-Host ""
Write-Host "📋 Checking Maestro test files..." -ForegroundColor Yellow
if (Test-Path "maestro") {
    $testFiles = Get-ChildItem "maestro/*.yaml" -ErrorAction SilentlyContinue
    if ($testFiles) {
        Write-Host "   ✅ Found $($testFiles.Count) Maestro test file(s)" -ForegroundColor Green
        $success += "Maestro test files: $($testFiles.Count)"
        foreach ($file in $testFiles) {
            Write-Host "      - $($file.Name)" -ForegroundColor Gray
        }
    } else {
        Write-Host "   ⚠️  No Maestro test files found" -ForegroundColor Yellow
        $warnings += "No Maestro test files in maestro/ directory"
    }
} else {
    Write-Host "   ⚠️  maestro directory not found" -ForegroundColor Yellow
    $warnings += "maestro/ directory not found"
}

# Check 9: Key source files
Write-Host ""
Write-Host "📄 Checking key source files..." -ForegroundColor Yellow
$keyFiles = @(
    "App.tsx",
    "index.js",
    "src/navigation/RootNavigator.tsx",
    "src/config/app.config.ts",
    "package.json"
)

foreach ($file in $keyFiles) {
    if (Test-Path $file) {
        Write-Host "   ✅ $file" -ForegroundColor Green
    } else {
        Write-Host "   ❌ $file not found" -ForegroundColor Red
        $errors += "Missing file: $file"
    }
}

# Summary
Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "📊 VERIFICATION SUMMARY" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

if ($success.Count -gt 0) {
    Write-Host "✅ Success: $($success.Count) check(s) passed" -ForegroundColor Green
}

if ($warnings.Count -gt 0) {
    Write-Host ""
    Write-Host "⚠️  Warnings: $($warnings.Count)" -ForegroundColor Yellow
    foreach ($warning in $warnings) {
        Write-Host "   - $warning" -ForegroundColor Yellow
    }
}

if ($errors.Count -gt 0) {
    Write-Host ""
    Write-Host "❌ Errors: $($errors.Count)" -ForegroundColor Red
    foreach ($error in $errors) {
        Write-Host "   - $error" -ForegroundColor Red
    }
    Write-Host ""
    exit 1
}

Write-Host ""
if ($errors.Count -eq 0) {
    Write-Host "All critical checks passed! Ready for testing." -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "   1. Start Metro: npm start" -ForegroundColor White
    Write-Host "   2. Build app: npm run android:student" -ForegroundColor White
    Write-Host "   3. Run Maestro tests: maestro test maestro/student-app-smoke-test.yaml" -ForegroundColor White
    Write-Host ""
} else {
    Write-Host "Please fix the errors above before testing." -ForegroundColor Yellow
    Write-Host ""
}
exit 0


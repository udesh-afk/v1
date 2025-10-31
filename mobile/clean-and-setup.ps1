# MAP HMS Mobile App - Clean and Setup Script (Windows PowerShell)
# This script cleans the project and reinstalls dependencies

Write-Host "🧹 MAP HMS Mobile App - Clean and Setup" -ForegroundColor Cyan
Write-Host "===========================================" -ForegroundColor Cyan
Write-Host ""

# Navigate to mobile directory
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptPath

Write-Host "📁 Current directory: $(Get-Location)" -ForegroundColor Yellow
Write-Host ""

# Step 1: Remove node_modules
Write-Host "🗑️  Step 1: Removing node_modules..." -ForegroundColor Yellow
if (Test-Path "node_modules") {
    Remove-Item -Recurse -Force "node_modules"
    Write-Host "   ✅ node_modules removed" -ForegroundColor Green
} else {
    Write-Host "   ℹ️  node_modules doesn't exist" -ForegroundColor Gray
}

# Step 2: Remove lock files
Write-Host ""
Write-Host "🗑️  Step 2: Removing lock files..." -ForegroundColor Yellow
if (Test-Path "package-lock.json") {
    Remove-Item -Force "package-lock.json"
    Write-Host "   ✅ package-lock.json removed" -ForegroundColor Green
}
if (Test-Path "yarn.lock") {
    Remove-Item -Force "yarn.lock"
    Write-Host "   ✅ yarn.lock removed" -ForegroundColor Green
}

# Step 3: Clean npm cache
Write-Host ""
Write-Host "🧹 Step 3: Cleaning npm cache..." -ForegroundColor Yellow
npm cache clean --force
Write-Host "   ✅ npm cache cleaned" -ForegroundColor Green

# Step 4: Clean Android build
Write-Host ""
Write-Host "🧹 Step 4: Cleaning Android build..." -ForegroundColor Yellow
if (Test-Path "android") {
    Push-Location "android"
    if (Test-Path "gradlew.bat") {
        & ".\gradlew.bat" clean
        Write-Host "   ✅ Android build cleaned" -ForegroundColor Green
    }
    Pop-Location
} else {
    Write-Host "   ℹ️  android directory doesn't exist" -ForegroundColor Gray
}

# Step 5: Install dependencies
Write-Host ""
Write-Host "📦 Step 5: Installing dependencies..." -ForegroundColor Yellow
Write-Host "   This may take a few minutes..." -ForegroundColor Gray
npm install
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✅ Dependencies installed successfully" -ForegroundColor Green
} else {
    Write-Host "   ❌ Failed to install dependencies" -ForegroundColor Red
    exit 1
}

# Step 6: Verify installation
Write-Host ""
Write-Host "✅ Step 6: Verifying installation..." -ForegroundColor Yellow
$reactNativeVersion = npx react-native --version 2>$null
if ($reactNativeVersion) {
    Write-Host "   ✅ React Native: $reactNativeVersion" -ForegroundColor Green
} else {
    Write-Host "   ⚠️  Could not verify React Native version" -ForegroundColor Yellow
}

# Summary
Write-Host ""
Write-Host "🎉 Setup Complete!" -ForegroundColor Green
Write-Host "===========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "📋 Next steps:" -ForegroundColor Cyan
Write-Host "   1. Start Metro bundler: npm start" -ForegroundColor White
Write-Host "   2. Build Student app: npm run android:student" -ForegroundColor White
Write-Host "   3. Build Staff app: npm run android:staff" -ForegroundColor White
Write-Host ""
Write-Host "🧪 For Maestro testing:" -ForegroundColor Cyan
Write-Host "   1. Install Maestro (if not installed)" -ForegroundColor White
Write-Host "   2. Connect Android device/emulator" -ForegroundColor White
Write-Host "   3. Run: maestro test maestro/student-app-smoke-test.yaml" -ForegroundColor White
Write-Host ""



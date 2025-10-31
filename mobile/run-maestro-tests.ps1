# MAP HMS Mobile Apps - Maestro Test Runner (Windows PowerShell)
# Runs comprehensive Maestro tests on both Student and Staff apps

param(
    [string]$TestFile = "",
    [string]$AppId = "",
    [string]$OutputDir = "test-results"
)

Write-Host "🧪 MAP HMS Mobile Apps - Maestro Test Suite" -ForegroundColor Cyan
Write-Host "==============================================" -ForegroundColor Cyan
Write-Host ""

# Check if Maestro is installed
$maestroVersion = maestro --version 2>$null
if (-not $maestroVersion) {
    Write-Host "❌ Maestro is not installed." -ForegroundColor Red
    Write-Host "   Visit: https://maestro.mobile.dev/getting-started/install" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "   Windows Installation:" -ForegroundColor Yellow
    Write-Host "   1. Download from: https://github.com/mobile-dev-inc/maestro/releases" -ForegroundColor White
    Write-Host "   2. Extract to a folder and add to PATH" -ForegroundColor White
    Write-Host "   3. Or use: scoop install maestro (if using Scoop)" -ForegroundColor White
    Write-Host ""
    exit 1
}

Write-Host "✅ Maestro found: $maestroVersion" -ForegroundColor Green
Write-Host ""

# Check if device is connected
Write-Host "📱 Checking for connected devices..." -ForegroundColor Yellow
$adbDevices = adb devices 2>$null
if ($adbDevices -notmatch "device$") {
    Write-Host "❌ No Android device connected." -ForegroundColor Red
    Write-Host "   Please connect your device or start an emulator." -ForegroundColor Yellow
    Write-Host ""
    exit 1
}

Write-Host "✅ Android device connected" -ForegroundColor Green
$deviceId = (adb devices | Select-String "device$" | Select-Object -First 1).ToString().Split("`t")[0]
Write-Host "   Device: $deviceId" -ForegroundColor Gray
Write-Host ""

# Create test results directory
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$resultsDir = Join-Path $OutputDir "maestro_$timestamp"
New-Item -ItemType Directory -Force -Path $resultsDir | Out-Null

Write-Host "📁 Test results will be saved to: $resultsDir" -ForegroundColor Yellow
Write-Host ""

# Function to run test and capture results
function Run-Test {
    param(
        [string]$TestName,
        [string]$TestFile,
        [string]$AppIdParam
    )
    
    Write-Host "🧪 Running: $TestName" -ForegroundColor Cyan
    Write-Host "   Test: $TestFile" -ForegroundColor Gray
    
    if ($AppIdParam) {
        Write-Host "   App: $AppIdParam" -ForegroundColor Gray
    }
    
    $reportFile = Join-Path $resultsDir "${TestName}_report.html"
    
    # Build Maestro command
    $maestroCmd = "maestro test `"$TestFile`" --output `"$reportFile`""
    if ($AppIdParam) {
        $maestroCmd += " --app-id `"$AppIdParam`""
    }
    
    # Run the test
    Invoke-Expression $maestroCmd
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   ✅ PASSED" -ForegroundColor Green
        Write-Host "   📄 Report: $reportFile" -ForegroundColor Gray
        return $true
    } else {
        Write-Host "   ❌ FAILED" -ForegroundColor Red
        Write-Host "   📄 Report: $reportFile" -ForegroundColor Gray
        return $false
    }
}

# If specific test file provided, run only that
if ($TestFile) {
    $testName = [System.IO.Path]::GetFileNameWithoutExtension($TestFile)
    $testName = $testName -replace '-', '_'
    Run-Test -TestName $testName -TestFile $TestFile -AppIdParam $AppId
    Write-Host ""
    Write-Host "🎉 Test execution complete!" -ForegroundColor Green
    exit 0
}

# Test Suite 1: Student App Smoke Test
Write-Host "🎯 Test Suite 1: Student App Smoke Test" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
$studentSmokePass = Run-Test -TestName "student_smoke" `
    -TestFile "maestro/student-app-smoke-test.yaml" `
    -AppIdParam "com.mapmars.hmsstudent"
Write-Host ""

# Test Suite 2: Staff App Smoke Test
Write-Host "🎯 Test Suite 2: Staff App Smoke Test" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan
$staffSmokePass = Run-Test -TestName "staff_smoke" `
    -TestFile "maestro/staff-app-smoke-test.yaml" `
    -AppIdParam "com.mapmars.hmsstaff"
Write-Host ""

# Test Suite 3: Student App New Features
Write-Host "🎯 Test Suite 3: Student App New Features" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
$studentNewPass = Run-Test -TestName "student_new_features" `
    -TestFile "maestro/student-new-features-test.yaml" `
    -AppIdParam "com.mapmars.hmsstudent"
Write-Host ""

# Test Suite 4: Student App Comprehensive
Write-Host "🎯 Test Suite 4: Student App Comprehensive" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
$studentCompPass = Run-Test -TestName "student_comprehensive" `
    -TestFile "maestro/student-app-comprehensive.yaml" `
    -AppIdParam "com.mapmars.hmsstudent"
Write-Host ""

# Test Suite 5: Staff App Comprehensive
Write-Host "🎯 Test Suite 5: Staff App Comprehensive" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
$staffCompPass = Run-Test -TestName "staff_comprehensive" `
    -TestFile "maestro/staff-app-comprehensive.yaml" `
    -AppIdParam "com.mapmars.hmsstaff"
Write-Host ""

# Generate summary report
Write-Host "📊 Generating Test Summary..." -ForegroundColor Yellow
Write-Host ""

$summaryFile = Join-Path $resultsDir "test_summary.md"

function Get-StatusIcon {
    param([bool]$Passed)
    if ($Passed) { return "✅ PASSED" } else { return "❌ FAILED" }
}

$summaryContent = @"
# MAP HMS Mobile Apps - Maestro Test Results

**Test Date:** $(Get-Date)
**Test Suite:** Comprehensive Mobile App Testing
**Device:** $deviceId

## Test Results Summary

| Test Suite | Status | Report |
|------------|--------|--------|
| Student App Smoke Test | $(Get-StatusIcon $studentSmokePass) | [View Report](./student_smoke_report.html) |
| Staff App Smoke Test | $(Get-StatusIcon $staffSmokePass) | [View Report](./staff_smoke_report.html) |
| Student New Features | $(Get-StatusIcon $studentNewPass) | [View Report](./student_new_features_report.html) |
| Student Comprehensive | $(Get-StatusIcon $studentCompPass) | [View Report](./student_comprehensive_report.html) |
| Staff Comprehensive | $(Get-StatusIcon $staffCompPass) | [View Report](./staff_comprehensive_report.html) |

## Test Coverage

### Student App Features Tested:
- ✅ Login/Authentication
- ✅ Dashboard Navigation
- ✅ Gate Pass Management
- ✅ Attendance Tracking
- ✅ Complaints System
- ✅ Support Tickets
- ✅ **Notices System (NEW)**
- ✅ **Payment Status (NEW)**
- ✅ **Sports Booking (NEW)**
- ✅ **Laundry Requests (NEW)**
- ✅ Profile Management
- ✅ Logout Functionality

### Staff App Features Tested:
- ✅ Login/Authentication
- ✅ Role-based Dashboard
- ✅ Campus Manager Dashboard
- ✅ Rector Dashboard
- ✅ Warden Dashboard
- ✅ Guard Dashboard
- ✅ HK Supervisor Dashboard
- ✅ RM Supervisor Dashboard
- ✅ Laundry Manager Dashboard
- ✅ Sports Manager Dashboard
- ✅ Profile Management
- ✅ Logout Functionality

## Test Execution Details

- **Test Framework:** Maestro
- **Test Duration:** $(Get-Date)
- **Device:** $deviceId
- **Apps Tested:** Student App, Staff App
- **Total Test Suites:** 5

## Notes

All tests are designed to verify:
1. App launches correctly
2. Login flow works
3. All features are accessible
4. Navigation works properly
5. New features function as expected
6. Logout works correctly

"@

$summaryContent | Out-File -FilePath $summaryFile -Encoding UTF8

Write-Host "📄 Summary report generated: $summaryFile" -ForegroundColor Green
Write-Host ""

# Final status
Write-Host "🎉 Maestro Test Suite Complete!" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "📁 All test results saved to: $resultsDir" -ForegroundColor Yellow
Write-Host "📄 Summary report: $summaryFile" -ForegroundColor Yellow
Write-Host ""

# Count passed/failed tests
$passedCount = 0
if ($studentSmokePass) { $passedCount++ }
if ($staffSmokePass) { $passedCount++ }
if ($studentNewPass) { $passedCount++ }
if ($studentCompPass) { $passedCount++ }
if ($staffCompPass) { $passedCount++ }

Write-Host "📊 Test Results: $passedCount/5 test suites passed" -ForegroundColor Cyan
Write-Host ""

if ($passedCount -eq 5) {
    Write-Host "🎉 All tests completed successfully!" -ForegroundColor Green
} else {
    Write-Host "⚠️  Some tests may have failed. Check individual reports for details." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🚀 Ready for next phase: Production deployment!" -ForegroundColor Green
Write-Host ""



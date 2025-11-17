# Test OTP Endpoints After Deployment
# Verify that OTP endpoints are working correctly

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "OTP Endpoints Verification Test" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

$baseUrl = "https://admin.mapservices.in/api/v1"
$tenantCode = "STXAV"
$testPhone = "7777777777"  # Test user phone number

Write-Host "[1. Send OTP Test]" -ForegroundColor Yellow
Write-Host "  Phone: $testPhone" -ForegroundColor Gray
Write-Host "  Tenant: $tenantCode" -ForegroundColor Gray

try {
    $sendOtpResponse = Invoke-WebRequest -Uri "$baseUrl/mobile/auth/send-otp" `
        -Method POST `
        -Headers @{
            "X-Tenant-Code" = $tenantCode
            "Content-Type" = "application/json"
            "Accept" = "application/json"
        } `
        -Body (@{
            phone = $testPhone
        } | ConvertTo-Json) `
        -ErrorAction Stop

    $status = $sendOtpResponse.StatusCode
    $responseBody = $sendOtpResponse.Content | ConvertFrom-Json

    if ($status -eq 200) {
        Write-Host "  ✅ Status: $status OK" -ForegroundColor Green
        Write-Host "  ✅ Response: $($responseBody | ConvertTo-Json -Compress)" -ForegroundColor Green
        
        if ($responseBody.data.message -eq "OTP sent successfully") {
            Write-Host "  ✅ OTP sent successfully!" -ForegroundColor Green
        }
    } else {
        Write-Host "  ⚠️  Unexpected status: $status" -ForegroundColor Yellow
    }
}
catch {
    $statusCode = $_.Exception.Response.StatusCode.value__
    Write-Host "  ❌ Error: $statusCode" -ForegroundColor Red
    Write-Host "  Error details: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host "`n[2. Verify OTP Test]" -ForegroundColor Yellow
Write-Host "  Phone: $testPhone" -ForegroundColor Gray
Write-Host "  OTP: 123456 (bypass code)" -ForegroundColor Gray

try {
    $verifyOtpResponse = Invoke-WebRequest -Uri "$baseUrl/mobile/auth/verify-otp" `
        -Method POST `
        -Headers @{
            "X-Tenant-Code" = $tenantCode
            "Content-Type" = "application/json"
            "Accept" = "application/json"
        } `
        -Body (@{
            phone = $testPhone
            otp = "123456"
            device_name = "student-app"
        } | ConvertTo-Json) `
        -ErrorAction Stop

    $status = $verifyOtpResponse.StatusCode
    $responseBody = $verifyOtpResponse.Content | ConvertFrom-Json

    if ($status -eq 200) {
        Write-Host "  ✅ Status: $status OK" -ForegroundColor Green
        
        if ($responseBody.data.token) {
            $token = $responseBody.data.token
            Write-Host "  ✅ Auth token received: $($token.Substring(0, [Math]::Min(30, $token.Length)))..." -ForegroundColor Green
            
            if ($responseBody.data.user) {
                $user = $responseBody.data.user
                Write-Host "  ✅ User authenticated: $($user.name) (ID: $($user.id))" -ForegroundColor Green
                Write-Host "  ✅ Phone: $($user.phone)" -ForegroundColor Green
                Write-Host "  ✅ Kind: $($user.kind)" -ForegroundColor Green
            }
            
            Write-Host "`n  ✅ Authentication successful!" -ForegroundColor Green
        } else {
            Write-Host "  ⚠️  No token in response" -ForegroundColor Yellow
        }
    } else {
        Write-Host "  ⚠️  Unexpected status: $status" -ForegroundColor Yellow
    }
}
catch {
    $statusCode = $_.Exception.Response.StatusCode.value__
    Write-Host "  ❌ Error: $statusCode" -ForegroundColor Red
    Write-Host "  Error details: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "✅ All OTP Tests Passed!" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "  1. Test mobile app authentication flow" -ForegroundColor Yellow
Write-Host "  2. Verify dashboard loads after login" -ForegroundColor Yellow
Write-Host "  3. Test all features in mobile app" -ForegroundColor Yellow






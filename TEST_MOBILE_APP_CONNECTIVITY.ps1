# Test Mobile App API Connectivity
# This script tests all the endpoints the mobile app uses

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Mobile App API Connectivity Test" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

$baseUrl = "https://admin.mapservices.in/api/v1"
$tenantCode = "STXAV"
$testPhone = "9999999999"
$testOtp = "123456"

# Test endpoints in order of app flow
$tests = @(
    @{
        Name = "1. Tenant List"
        Method = "GET"
        Url = "$baseUrl/tenants"
        Headers = @{ "Accept" = "application/json" }
        ExpectedStatus = 200
        Description = "Fetch available tenants"
    },
    @{
        Name = "2. Send OTP"
        Method = "POST"
        Url = "$baseUrl/mobile/auth/send-otp"
        Headers = @{
            "X-Tenant-Code" = $tenantCode
            "Content-Type" = "application/json"
            "Accept" = "application/json"
        }
        Body = @{ phone = $testPhone } | ConvertTo-Json
        ExpectedStatus = 200
        Description = "Send OTP to phone number"
    },
    @{
        Name = "3. Verify OTP"
        Method = "POST"
        Url = "$baseUrl/mobile/auth/verify-otp"
        Headers = @{
            "X-Tenant-Code" = $tenantCode
            "Content-Type" = "application/json"
            "Accept" = "application/json"
        }
        Body = @{
            phone = $testPhone
            otp = $testOtp
            device_name = "student-app"
        } | ConvertTo-Json
        ExpectedStatus = 200
        Description = "Verify OTP and get auth token"
        SaveToken = $true
    },
    @{
        Name = "4. Dashboard"
        Method = "GET"
        Url = "$baseUrl/dashboard"
        Headers = @{
            "X-Tenant-Code" = $tenantCode
            "Accept" = "application/json"
        }
        ExpectedStatus = 200
        Description = "Fetch dashboard data"
        RequiresAuth = $true
    },
    @{
        Name = "5. Profile (auth/me)"
        Method = "GET"
        Url = "$baseUrl/auth/me"
        Headers = @{
            "X-Tenant-Code" = $tenantCode
            "Accept" = "application/json"
        }
        ExpectedStatus = 200
        Description = "Fetch user profile"
        RequiresAuth = $true
    },
    @{
        Name = "6. Gate Passes"
        Method = "GET"
        Url = "$baseUrl/gate-passes?limit=1"
        Headers = @{
            "X-Tenant-Code" = $tenantCode
            "Accept" = "application/json"
        }
        ExpectedStatus = 200
        Description = "Fetch recent gate passes"
        RequiresAuth = $true
    },
    @{
        Name = "7. Notices"
        Method = "GET"
        Url = "$baseUrl/notices?limit=3"
        Headers = @{
            "X-Tenant-Code" = $tenantCode
            "Accept" = "application/json"
        }
        ExpectedStatus = 200
        Description = "Fetch latest notices"
        RequiresAuth = $true
    },
    @{
        Name = "8. Attendance"
        Method = "GET"
        Url = "$baseUrl/attendance"
        Headers = @{
            "X-Tenant-Code" = $tenantCode
            "Accept" = "application/json"
        }
        ExpectedStatus = 200
        Description = "Fetch attendance data"
        RequiresAuth = $true
    }
)

$global:authToken = $null
$results = @()

foreach ($test in $tests) {
    Write-Host "`n[$($test.Name)]" -ForegroundColor Yellow
    Write-Host "  $($test.Description)" -ForegroundColor Gray
    Write-Host "  URL: $($test.Url)" -ForegroundColor Gray
    
    # Add auth token if required and available
    $headers = $test.Headers.Clone()
    if ($test.RequiresAuth -and $global:authToken) {
        $headers["Authorization"] = "Bearer $global:authToken"
    }
    
    try {
        $params = @{
            Uri = $test.Url
            Method = $test.Method
            Headers = $headers
            ErrorAction = "Stop"
        }
        
        if ($test.Body) {
            $params["Body"] = $test.Body
            $params["ContentType"] = "application/json"
        }
        
        $response = Invoke-WebRequest @params
        
        $status = $response.StatusCode
        $statusColor = if ($status -eq $test.ExpectedStatus) { "Green" } else { "Yellow" }
        
        Write-Host "  Status: $status" -ForegroundColor $statusColor
        
        # Parse response
        $responseBody = $response.Content | ConvertFrom-Json
        
        # Save auth token if this is verify OTP test
        if ($test.SaveToken -and $responseBody.data.token) {
            $global:authToken = $responseBody.data.token
            Write-Host "  ✅ Auth token saved" -ForegroundColor Green
        }
        
        if ($status -eq $test.ExpectedStatus) {
            Write-Host "  ✅ PASS" -ForegroundColor Green
            $results += @{
                Test = $test.Name
                Status = "✅ PASS"
                Code = $status
            }
        } else {
            Write-Host "  ⚠️  UNEXPECTED STATUS (expected $($test.ExpectedStatus))" -ForegroundColor Yellow
            $results += @{
                Test = $test.Name
                Status = "⚠️  UNEXPECTED ($status)"
                Code = $status
            }
        }
        
        # Show response preview
        if ($responseBody) {
            $preview = ($responseBody | ConvertTo-Json -Depth 2).Substring(0, [Math]::Min(200, ($responseBody | ConvertTo-Json -Depth 2).Length))
            Write-Host "  Response: $preview..." -ForegroundColor DarkGray
        }
    }
    catch {
        $statusCode = $_.Exception.Response.StatusCode.value__
        $statusDescription = $_.Exception.Response.StatusDescription
        
        if ($statusCode -eq 401 -and -not $test.RequiresAuth) {
            Write-Host "  ⚠️  401 Unauthorized (expected if no auth token)" -ForegroundColor Yellow
            $results += @{ Test = $test.Name; Status = "⚠️  401 (expected)"; Code = 401 }
        }
        elseif ($statusCode -eq 404) {
            Write-Host "  ❌ 404 Not Found" -ForegroundColor Red
            $results += @{ Test = $test.Name; Status = "❌ NOT FOUND"; Code = 404 }
        }
        elseif ($statusCode -eq 500) {
            Write-Host "  ⚠️  500 Server Error" -ForegroundColor Yellow
            $results += @{ Test = $test.Name; Status = "⚠️  SERVER ERROR"; Code = 500 }
        }
        else {
            Write-Host "  ❌ Error: $statusCode $statusDescription" -ForegroundColor Red
            $results += @{ Test = $test.Name; Status = "❌ ERROR ($statusCode)"; Code = $statusCode }
        }
        
        # If this is verify OTP and we got an error, we can't continue with auth tests
        if ($test.SaveToken -and $statusCode -ne 200) {
            Write-Host "  ⚠️  Cannot continue auth tests without token" -ForegroundColor Yellow
        }
    }
}

# Summary
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Test Summary" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

$passed = ($results | Where-Object { $_.Status -like "✅*" }).Count
$failed = ($results | Where-Object { $_.Status -like "❌*" }).Count
$warnings = ($results | Where-Object { $_.Status -like "⚠️*" }).Count

foreach ($result in $results) {
    $color = if ($result.Status -like "✅*") { "Green" } elseif ($result.Status -like "❌*") { "Red" } else { "Yellow" }
    Write-Host "$($result.Status) - $($result.Test)" -ForegroundColor $color
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Summary:" -ForegroundColor Cyan
Write-Host "  ✅ Passed: $passed" -ForegroundColor Green
Write-Host "  ❌ Failed: $failed" -ForegroundColor Red
Write-Host "  ⚠️  Warnings: $warnings" -ForegroundColor Yellow
Write-Host "========================================`n" -ForegroundColor Cyan

if ($failed -eq 0 -and $passed -gt 0) {
    Write-Host "✅ All critical tests passed! Mobile app should work." -ForegroundColor Green
    Write-Host "`nNext Steps:" -ForegroundColor Cyan
    Write-Host "  1. Rebuild mobile app: cd mobile; npm run android:student" -ForegroundColor Yellow
    Write-Host "  2. Test login flow in the app" -ForegroundColor Yellow
    Write-Host "  3. Verify dashboard loads correctly" -ForegroundColor Yellow
}
elseif ($failed -gt 0) {
    Write-Host "❌ Some tests failed. Check the errors above." -ForegroundColor Red
    Write-Host "`nTroubleshooting:" -ForegroundColor Cyan
    Write-Host "  1. Verify routes are registered: php artisan route:list" -ForegroundColor Yellow
    Write-Host "  2. Check server logs for errors" -ForegroundColor Yellow
    Write-Host "  3. Verify tenant code is correct: $tenantCode" -ForegroundColor Yellow
}







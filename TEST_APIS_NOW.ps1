# PowerShell Script to Test APIs After Deployment
# Run this to verify APIs are working!

Write-Host "`n🧪 Testing APIs After Deployment...`n" -ForegroundColor Cyan

$baseUrl = "https://admin.mapservices.in/api/v1"
$tenantCode = "KTC"

# Test 1: Tenant List
Write-Host "Test 1: Tenant List Endpoint" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/tenants" -Method Get -ContentType "application/json"
    Write-Host "✅ SUCCESS!" -ForegroundColor Green
    Write-Host "Tenants found: $($response.tenants.Count)" -ForegroundColor Cyan
    
    foreach ($tenant in $response.tenants) {
        Write-Host "  - $($tenant.name) ($($tenant.code)): $($tenant.apiUrl) -ForegroundColor White
        if ($tenant.apiUrl -eq $baseUrl) {
            Write-Host "    ✅ API URL is correct!" -ForegroundColor Green
        } else {
            Write-Host "    ⚠️  API URL mismatch!" -ForegroundColor Yellow
        }
    }
} catch {
    Write-Host "❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        Write-Host "Status: $($_.Exception.Response.StatusCode)" -ForegroundColor Red
    }
}
Write-Host ""

# Test 2: Dashboard Endpoint (without auth - should return 401/400, NOT 404)
Write-Host "Test 2: Dashboard Endpoint (without auth)" -ForegroundColor Yellow
try {
    $headers = @{
        "Content-Type" = "application/json"
        "X-Tenant-Code" = $tenantCode
    }
    $response = Invoke-WebRequest -Uri "$baseUrl/dashboard" -Method Get -Headers $headers -ErrorAction Stop
    Write-Host "⚠️  Unexpected: Got status $($response.StatusCode)" -ForegroundColor Yellow
} catch {
    $statusCode = $_.Exception.Response.StatusCode.value__
    if ($statusCode -eq 401 -or $statusCode -eq 400) {
        Write-Host "✅ SUCCESS! Got $statusCode (Unauthorized/Missing auth) - Routes are working!" -ForegroundColor Green
        Write-Host "   (404 would mean routes don't exist, so this is good!)" -ForegroundColor Cyan
    } elseif ($statusCode -eq 404) {
        Write-Host "❌ FAILED! Got 404 - Routes are NOT registered!" -ForegroundColor Red
        Write-Host "   Ask colleague to check route cache!" -ForegroundColor Yellow
    } else {
        Write-Host "⚠️  Got status $statusCode" -ForegroundColor Yellow
    }
}
Write-Host ""

# Test 3: Authentication - Send OTP
Write-Host "Test 3: Send OTP" -ForegroundColor Yellow
$testPhone = "9999999999"
try {
    $headers = @{
        "Content-Type" = "application/json"
        "X-Tenant-Code" = $tenantCode
    }
    $body = @{
        phone = $testPhone
    } | ConvertTo-Json
    
    $response = Invoke-RestMethod -Uri "$baseUrl/mobile/auth/send-otp" -Method Post -Headers $headers -Body $body
    if ($response.success) {
        Write-Host "✅ SUCCESS! OTP sent" -ForegroundColor Green
        Write-Host "   Message: $($response.message)" -ForegroundColor Cyan
        
        # Test 4: Verify OTP
        Write-Host "`nTest 4: Verify OTP" -ForegroundColor Yellow
        $verifyBody = @{
            phone = $testPhone
            otp = "123456"
            device_name = "test-device"
        } | ConvertTo-Json
        
        $verifyResponse = Invoke-RestMethod -Uri "$baseUrl/mobile/auth/verify-otp" -Method Post -Headers $headers -Body $verifyBody
        if ($verifyResponse.success -and $verifyResponse.data.token) {
            Write-Host "✅ SUCCESS! OTP verified" -ForegroundColor Green
            $token = $verifyResponse.data.token
            Write-Host "   Token received: $($token.Substring(0, 20))..." -ForegroundColor Cyan
            
            # Test 5: Dashboard with Token
            Write-Host "`nTest 5: Dashboard Endpoint (with token)" -ForegroundColor Yellow
            $authHeaders = @{
                "Authorization" = "Bearer $token"
                "Content-Type" = "application/json"
                "X-Tenant-Code" = $tenantCode
            }
            
            try {
                $dashboardResponse = Invoke-RestMethod -Uri "$baseUrl/dashboard" -Method Get -Headers $authHeaders
                Write-Host "✅ SUCCESS! Dashboard data retrieved" -ForegroundColor Green
                Write-Host "   Response keys: $($dashboardResponse.data.PSObject.Properties.Name -join ', ')" -ForegroundColor Cyan
            } catch {
                $statusCode = $_.Exception.Response.StatusCode.value__
                if ($statusCode -eq 404) {
                    Write-Host "❌ FAILED! Got 404 - Routes are NOT registered!" -ForegroundColor Red
                } else {
                    Write-Host "⚠️  Got status $statusCode" -ForegroundColor Yellow
                }
            }
        } else {
            Write-Host "❌ FAILED! OTP verification failed" -ForegroundColor Red
        }
    } else {
        Write-Host "❌ FAILED! OTP send failed" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ FAILED: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $statusCode = $_.Exception.Response.StatusCode.value__
        Write-Host "Status: $statusCode" -ForegroundColor Red
    }
}
Write-Host ""

# Summary
Write-Host "`n📊 Test Summary" -ForegroundColor Cyan
Write-Host "================`n" -ForegroundColor Cyan
Write-Host "SUCCESS: If you see 'Routes are working!' - APIs are deployed correctly!" -ForegroundColor Green
Write-Host "FAILED: If you see 'Routes are NOT registered!' - Ask colleague to check route cache" -ForegroundColor Red
Write-Host ""

Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "1. If APIs work - Test mobile app (no rebuild needed if already installed) -ForegroundColor White
Write-Host "2. If APIs dont work - Ask colleague to verify deployment -ForegroundColor White
Write-Host ""


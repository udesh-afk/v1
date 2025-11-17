# Test API Routes - Verify /api/v1/ endpoints (without /mobile/ prefix)
# These are the routes the mobile app actually uses

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Testing Mobile App API Routes" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

$baseUrl = "https://admin.mapservices.in/api/v1"
$tenantCode = "STXAV"

# Test endpoints (without /mobile/ prefix)
$endpoints = @(
    @{ Method = "GET"; Path = "/dashboard"; Name = "Dashboard" },
    @{ Method = "GET"; Path = "/auth/me"; Name = "Profile (auth/me)" },
    @{ Method = "GET"; Path = "/gate-passes"; Name = "Gate Passes" },
    @{ Method = "GET"; Path = "/attendance"; Name = "Attendance" },
    @{ Method = "GET"; Path = "/notices"; Name = "Notices" }
)

$headers = @{
    "X-Tenant-Code" = $tenantCode
    "Accept" = "application/json"
}

$results = @()

foreach ($endpoint in $endpoints) {
    $url = "$baseUrl$($endpoint.Path)"
    Write-Host "Testing: $($endpoint.Name)" -ForegroundColor Yellow
    Write-Host "  URL: $url" -ForegroundColor Gray
    
    try {
        $response = Invoke-WebRequest -Uri $url -Method $endpoint.Method -Headers $headers -ErrorAction Stop
        
        $status = $response.StatusCode
        $statusColor = if ($status -eq 401) { "Green" } elseif ($status -eq 200) { "Green" } else { "Yellow" }
        
        Write-Host "  Status: $status" -ForegroundColor $statusColor
        
        if ($status -eq 401) {
            Write-Host "  ✅ Route EXISTS (401 = needs auth token)" -ForegroundColor Green
            $results += @{ Endpoint = $endpoint.Name; Status = "✅ WORKING (401)"; Code = $status }
        } elseif ($status -eq 200) {
            Write-Host "  ✅ Route EXISTS and working!" -ForegroundColor Green
            $results += @{ Endpoint = $endpoint.Name; Status = "✅ WORKING (200)"; Code = $status }
        } else {
            Write-Host "  ⚠️  Unexpected status: $status" -ForegroundColor Yellow
            $results += @{ Endpoint = $endpoint.Name; Status = "⚠️  UNEXPECTED ($status)"; Code = $status }
        }
    }
    catch {
        $statusCode = $_.Exception.Response.StatusCode.value__
        $statusDescription = $_.Exception.Response.StatusDescription
        
        if ($statusCode -eq 404) {
            Write-Host "  ❌ Route NOT FOUND (404)" -ForegroundColor Red
            $results += @{ Endpoint = $endpoint.Name; Status = "❌ NOT FOUND (404)"; Code = 404 }
        }
        elseif ($statusCode -eq 401) {
            Write-Host "  ✅ Route EXISTS (401 = needs auth token)" -ForegroundColor Green
            $results += @{ Endpoint = $endpoint.Name; Status = "✅ WORKING (401)"; Code = 401 }
        }
        elseif ($statusCode -eq 500) {
            Write-Host "  ⚠️  Server Error (500) - Route exists but has error" -ForegroundColor Yellow
            $results += @{ Endpoint = $endpoint.Name; Status = "⚠️  SERVER ERROR (500)"; Code = 500 }
        }
        else {
            Write-Host "  ❌ Error: $statusCode $statusDescription" -ForegroundColor Red
            $results += @{ Endpoint = $endpoint.Name; Status = "❌ ERROR ($statusCode)"; Code = $statusCode }
        }
    }
    
    Write-Host ""
}

# Summary
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Test Summary" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

$working = ($results | Where-Object { $_.Code -eq 401 -or $_.Code -eq 200 }).Count
$notFound = ($results | Where-Object { $_.Code -eq 404 }).Count
$errors = ($results | Where-Object { $_.Code -eq 500 }).Count

foreach ($result in $results) {
    Write-Host "$($result.Status) - $($result.Endpoint)" -ForegroundColor $(if ($result.Code -eq 401 -or $result.Code -eq 200) { "Green" } elseif ($result.Code -eq 404) { "Red" } else { "Yellow" })
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Summary:" -ForegroundColor Cyan
Write-Host "  ✅ Working (401/200): $working" -ForegroundColor Green
Write-Host "  ❌ Not Found (404): $notFound" -ForegroundColor Red
Write-Host "  ⚠️  Server Errors (500): $errors" -ForegroundColor Yellow
Write-Host "========================================`n" -ForegroundColor Cyan

if ($notFound -gt 0) {
    Write-Host "⚠️  Some routes are returning 404!" -ForegroundColor Yellow
    Write-Host "   Your colleague needs to:" -ForegroundColor Yellow
    Write-Host "   1. Run: php artisan route:clear" -ForegroundColor Yellow
    Write-Host "   2. Run: php artisan route:cache" -ForegroundColor Yellow
    Write-Host "   3. Restart Docker container" -ForegroundColor Yellow
    Write-Host "   4. Verify routes: php artisan route:list --path=api/v1" -ForegroundColor Yellow
}
elseif ($working -eq $results.Count) {
    Write-Host "✅ All routes are working! Mobile app can use these endpoints." -ForegroundColor Green
}








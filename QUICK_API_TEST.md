# 🧪 Quick API Test - No Rebuild Needed!

## ✅ Test APIs Directly (PowerShell)

Run these commands one by one to test if APIs are working:

### Test 1: Tenant List

```powershell
Invoke-RestMethod -Uri "https://admin.mapservices.in/api/v1/tenants" -Method Get
```

**Expected**: JSON with tenants, all should have `apiUrl: "https://admin.mapservices.in/api/v1"`

### Test 2: Dashboard (Most Important!)

```powershell
$headers = @{
    "Content-Type" = "application/json"
    "X-Tenant-Code" = "KTC"
}
try {
    Invoke-WebRequest -Uri "https://admin.mapservices.in/api/v1/dashboard" -Method Get -Headers $headers
} catch {
    $status = $_.Exception.Response.StatusCode.value__
    if ($status -eq 401 -or $status -eq 400) {
        Write-Host "SUCCESS! Routes are working! (Got $status - expected without auth)" -ForegroundColor Green
    } elseif ($status -eq 404) {
        Write-Host "FAILED! Routes NOT registered! (Got 404)" -ForegroundColor Red
    }
}
```

**Expected**: 
- ✅ Status 401 or 400 = Routes are working!
- ❌ Status 404 = Routes NOT registered!

### Test 3: Authentication

```powershell
$headers = @{
    "Content-Type" = "application/json"
    "X-Tenant-Code" = "KTC"
}
$body = @{ phone = "9999999999" } | ConvertTo-Json
Invoke-RestMethod -Uri "https://admin.mapservices.in/api/v1/mobile/auth/send-otp" -Method Post -Headers $headers -Body $body
```

**Expected**: `{"success": true, "message": "..."}`

## 📱 Test Mobile App (No Rebuild Needed!)

If APIs work, test the mobile app:

1. **Launch app** (if already installed)
2. **Clear app data** (Settings → Apps → MAP HMS Student → Clear Data)
3. **Login** with test credentials
4. **Check dashboard** loads (no 404 errors)
5. **Check console logs** (React Native Debugger or Chrome DevTools)

## ✅ Success Indicators

**APIs are working if**:
- ✅ Tenant list returns correct API URLs
- ✅ Dashboard returns 401/400 (not 404)
- ✅ Authentication works
- ✅ Mobile app can login
- ✅ Mobile app dashboard loads

## 🐛 If Tests Fail

**If you get 404 errors**:
- Ask colleague to verify route cache was cleared
- Ask colleague to run: `php artisan route:list --path=api/v1`

**If authentication fails**:
- Check tenant code is correct
- Check phone number exists in database

---

**Start with Test 2 (Dashboard)** - that's the most important test! 🚀


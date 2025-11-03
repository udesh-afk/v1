# Tenant Setup Guide - Manual Testing

## Issue: "No Tenants Available"

The app needs to connect to the backend API to fetch tenant list. For physical devices, you need to:

1. **Start the backend API server**
2. **Use the correct API URL** (not localhost)
3. **Ensure tenants exist in the database**

---

## Quick Fix: Two Options

### Option 1: Start Backend & Use Physical Device IP (Recommended)

#### Step 1: Find Your Computer's Local IP Address

**macOS/Linux:**
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
# Look for something like: inet 192.168.1.100
```

**Windows:**
```bash
ipconfig
# Look for IPv4 Address under your network adapter
```

#### Step 2: Start Backend API Server

```bash
cd api
php artisan serve --host=0.0.0.0 --port=8000
```

This makes the server accessible from your network.

#### Step 3: Update Mobile App Configuration

The app currently uses `localhost:8000` which only works on emulator. For physical device, you need to use your computer's IP.

**Temporary fix** - Update `mobile/src/config/app.config.ts`:

```typescript
development: {
  API_BASE_DOMAIN: '192.168.1.100:8000',  // Replace with YOUR computer's IP
  API_PROTOCOL: 'http' as const,
},
```

**Or** set environment variable before building:
```bash
export API_HOST=192.168.1.100
export API_PORT=8000
```

#### Step 4: Ensure Tenants Exist in Backend

```bash
cd api
php artisan tinker

# Check if tenants exist
\App\Models\Tenant::all();

# Create a test tenant if none exist
\App\Models\Tenant::create([
    'name' => 'Test College',
    'code' => 'TEST',
    'domain' => 'test-college',
]);
```

---

### Option 2: Bypass Tenant Selection (Quick Testing)

If you just want to test quickly without setting up backend:

1. **Modify TenantSelectionScreen** to add a test tenant button
2. **Or** use the `setDefaultTestTenant` function

**Quick Code Fix:**

Add this to `mobile/src/screens/auth/TenantSelectionScreen.tsx` in the empty state:

```typescript
if (tenants.length === 0) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>No Tenants Available</Text>
        <Text style={styles.emptyMessage}>
          No institutions are currently available. Please contact support.
        </Text>
        
        {/* ADD THIS BUTTON FOR TESTING */}
        <TouchableOpacity 
          style={styles.testButton} 
          onPress={() => {
            const testTenant = {
              id: '1',
              code: 'TEST',
              name: 'Test College',
              domain: 'test-college',
              apiUrl: 'http://YOUR_IP:8000/v1'  // Replace with your IP
            };
            handleTenantSelect(testTenant);
          }}
        >
          <Text style={styles.testButtonText}>Use Test Tenant (Dev Only)</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.retryButton} onPress={loadTenants}>
          <Text style={styles.retryButtonText}>Refresh</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
```

---

## Detailed Setup Instructions

### 1. Check Backend is Running

```bash
# Test if backend is accessible
curl http://localhost:8000/api/v1/tenants
```

Should return JSON with tenant list.

### 2. Check Network Connection

Make sure your phone and computer are on the **same WiFi network**.

### 3. Test Backend from Phone

Open browser on phone and go to:
```
http://YOUR_COMPUTER_IP:8000/api/v1/tenants
```

Should return JSON. If it doesn't:
- Check firewall settings
- Ensure backend is running with `--host=0.0.0.0`
- Check WiFi network connectivity

### 4. Update App Config

Update `mobile/src/config/app.config.ts`:

```typescript
development: {
  API_BASE_DOMAIN: 'YOUR_COMPUTER_IP:8000',  // e.g., '192.168.1.100:8000'
  API_PROTOCOL: 'http' as const,
},
```

### 5. Rebuild App

```bash
cd mobile
npm run android
# or
npx react-native run-android
```

---

## Quick Test Tenant Setup

If you just need to test quickly:

1. Start backend:
   ```bash
   cd api
   php artisan serve --host=0.0.0.0 --port=8000
   ```

2. Create test tenant:
   ```bash
   php artisan tinker
   ```
   ```php
   $tenant = \App\Models\Tenant::firstOrCreate(
       ['code' => 'TEST'],
       [
           'name' => 'Test College',
           'domain' => 'test-college'
       ]
   );
   ```

3. Update app config with your computer's IP

4. Restart app

---

## Troubleshooting

### "Connection refused"
- Backend not running or wrong IP
- Check `php artisan serve --host=0.0.0.0`

### "Network error"
- Phone and computer not on same WiFi
- Firewall blocking connection

### "No tenants available" but backend works
- Check tenant exists in database
- Check API endpoint returns tenants: `/api/v1/tenants`

### Still not working
- Use Option 2 (bypass tenant selection)
- Or manually set tenant in app code for testing

---

**Need Help?** Check backend logs:
```bash
cd api
tail -f storage/logs/laravel.log
```


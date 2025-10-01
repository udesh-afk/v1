# Guard Mobile MVP - Demo Guide

## Overview
Minimal React Native app for Guard gate operations: OUT/IN recording, visitor management, and out-pass viewing.

## Prerequisites
- Node.js 18+
- React Native development environment set up
- Backend API running (Laravel Gate endpoints)
- Android/iOS emulator or physical device

## Setup

### 1. Install Dependencies
```bash
cd mobile
npm install
```

### 2. Configure App
Copy the sample config and update with your values:
```bash
cp app.config.sample.json app.config.json
```

Edit `app.config.json`:
```json
{
  "API_BASE": "http://10.0.2.2:8000",      // For Android emulator
  "DEVICE_UUID": "GUARD-DEMO-UUID-0001",   // Your device UUID
  "HOSTEL_ID": 1                            // Target hostel ID
}
```

**Note:** For iOS simulator, use `http://localhost:8000`

### 3. Register Device (Backend)
Before using the app, register your device UUID with the backend:

```bash
# Login as Campus Manager
curl -X POST http://localhost:8000/api/v1/gate/devices/register \
  -H "Authorization: Bearer YOUR_CM_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "hostel_id": 1,
    "device_uuid": "GUARD-DEMO-UUID-0001",
    "name": "Guard Demo Tablet"
  }'
```

### 4. Demo Credentials
Login as Guard user (from demo seeder):
- Phone: (from your seeder)
- Password: (from your seeder)

## Running the App

### Android
```bash
npm run android
```

### iOS
```bash
npm run ios
```

### Development Server
```bash
npm start
```

## Testing

Run all tests:
```bash
npm test
```

Run specific test suites:
```bash
npm test -- gate-store.test.ts
npm test -- gate-screens.smoke.test.ts
```

## Demo Flows

### Flow 1: Record Student OUT
1. Open app → tap **"Record OUT"**
2. Enter student UID (e.g., `STU123456`)
3. Select method:
   - **Manual**: No additional verification
   - **OTP**: Enter 6-digit OTP code
4. (Optional) Add note for manual entries
5. Tap **"Record OUT"**
6. ✅ Success toast shows verification status and out-pass ID (if found)
7. ❌ If no out-pass: "Out-Pass Required" error (unless manual override)

### Flow 2: Record Student IN
1. From home → tap **"Record IN"**
2. Enter student UID
3. Select method (Manual/OTP)
4. Tap **"Record IN"**
5. ✅ Success shows late minutes (e.g., "Late by 12 minutes" or "On time")

### Flow 3: View Today's Out-Passes
1. From home → tap **"View Today's Out-Passes"**
2. See list of approved out-passes with:
   - Out-Pass ID
   - Student ID
   - Valid time window
3. Pull to refresh

### Flow 4: Manage Visitors
1. From home → tap **"View Today's Visitors"**
2. See pre-registered visitors (if any)
3. For each visitor:
   - **Allow**: Enabled only during visiting hours (16:00-19:00)
   - **Deny**: Always enabled
4. Tap Allow within hours → Success
5. Tap Allow outside hours → "Outside Visiting Hours" error (422 E_VISIT_WINDOW)

## Feature Flag Testing

### Device Enforcement (OFF by default)
1. **Flag OFF** (default): App works without device UUID header checks
2. **Flag ON**: Backend requires device UUID
   ```php
   // In Laravel .env or config
   GATE_DEVICE_ENFORCEMENT=true
   ```
3. With flag ON:
   - Unregistered device → 403 "Device not enrolled"
   - Registered device → Normal operation
   - Device UUID sent in `X-Device-UUID` header automatically

### Heartbeat
- App sends heartbeat every 5 minutes automatically
- Updates device's `last_seen_at` timestamp
- Check backend logs for heartbeat activity

## Troubleshooting

### "Device not enrolled" (403)
- Ensure device is registered via `/api/v1/gate/devices/register`
- Check `DEVICE_UUID` in `app.config.json` matches registered UUID
- Verify feature flag is OFF for testing without device

### "Outside visiting hours" on Allow
- Visitors can only be allowed between 16:00-19:00 (default)
- Check hostel's `visiting_start` and `visiting_end` times
- Deny action works anytime

### Network Errors
- Verify API_BASE points to correct backend URL
- Android emulator: use `10.0.2.2` for localhost
- iOS simulator: use `localhost` or `127.0.0.1`
- Ensure backend is running: `cd api && php artisan serve`

### "Out-Pass Required" Error
- Student needs an approved out-pass with `requested_at` within window (now - 60 mins)
- Use **Manual** method to override (sets verified=false)
- Check backend: `OutPass::where('student_id', X)->where('status', 'approved')`

## Architecture Notes

### State Management
- **Zustand** store (`src/store/gate.ts`)
- Offline queue for retry when connection drops
- NetInfo listener for online/offline detection

### API Layer
- **Axios** client with interceptors
- Automatic `Authorization` and `X-Device-UUID` headers
- Typed request/response interfaces

### Offline Support
- Actions queued when offline
- Auto-retry when connection restored
- In-memory queue (not persisted in this MVP)

## Next Steps
- [ ] Add camera/QR scanner for student_uid input
- [ ] Persist offline queue to AsyncStorage
- [ ] Add proper auth flow (login screen)
- [ ] Role-based navigation (Guard vs Student vs Warden)
- [ ] Push notifications for visitor arrivals
- [ ] Image capture for visitor verification

## API Endpoints Used

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/v1/gate/outpasses/today` | GET | List approved out-passes |
| `/api/v1/gate/out` | POST | Record student OUT |
| `/api/v1/gate/in` | POST | Record student IN |
| `/api/v1/gate/visitors/today` | GET | List pre-registered visitors |
| `/api/v1/gate/visitors/{id}/allow` | POST | Allow visitor entry |
| `/api/v1/gate/visitors/{id}/deny` | POST | Deny visitor entry |
| `/api/v1/gate/devices/heartbeat` | POST | Device heartbeat ping |

## Support
For issues or questions, check:
- Backend API logs: `api/storage/logs/laravel.log`
- Mobile logs: `npx react-native log-android` or `npx react-native log-ios`
- Test output: `npm test -- --verbose`

---

## Using Demo Data (v1.2)

The project includes comprehensive demo data for testing all Guard app flows.

### Quick Start with Demo Data

1. **Reset Database with Demo Data**
   ```bash
   cd ..  # From mobile/ to project root
   make demo
   ```

2. **Get Demo Credentials**
   ```bash
   make print-creds
   ```

3. **Configure Guard App**
   ```bash
   cd mobile
   cp app.config.sample.json app.config.json
   ```

   Update `app.config.json`:
   ```json
   {
     "API_BASE": "http://10.0.2.2:8000/api/v1",  // Android emulator
     "DEVICE_UUID": "DEMO-TABLET-01",             // Pre-registered device
     "HOSTEL_ID": 1                                // Hostel 1 (Boys)
   }
   ```

4. **Login as Guard**
   - Phone: `+919900000008`
   - Password: `demo123`
   - Device: `DEMO-TABLET-01` (already registered)

### Demo Data Included

**DEMO-COLLEGE Tenant:**
- **Students:** 150 total (75 per hostel)
- **Out-Passes:** 40 approved for today, 15 for tomorrow
- **Gate Entries:** 30 OUT entries, 15 IN entries (today)
- **Visitors:** 15 pre-registered (5 allowed, 3 pending, 7 denied)
- **Gate Devices:** 2 tablets (DEMO-TABLET-01 for H1, DEMO-TABLET-02 for H2)

**Sample Student IDs for Testing:**
- `STD-DEMO-0001` (Arjun Kumar) - Hostel H1, has approved out-pass
- `STD-DEMO-0002` (Rahul Sharma) - Hostel H1, no out-pass
- `STD-DEMO-0076` (Priya Patel) - Hostel H2, has approved out-pass

**Pre-registered Visitors:**
- 5 visitors in "pending" status (can test Allow/Deny)
- 5 already "allowed" (entry logged)
- 5 "denied" (rejected)

### Test Scenarios with Demo Data

**Scenario 1: Record OUT with Valid Out-Pass**
```bash
# Student: STD-DEMO-0001 has approved out-pass
1. Login as Guard (+919900000008)
2. Tap "Record OUT"
3. Enter student_uid: STD-DEMO-0001
4. Select method: Manual
5. Result: ✅ Success with out-pass verification
```

**Scenario 2: Record OUT without Out-Pass (Manual Override)**
```bash
# Student: STD-DEMO-0002 has NO out-pass
1. Tap "Record OUT"
2. Enter student_uid: STD-DEMO-0002
3. Select method: Manual (allows override)
4. Add note: "Emergency exit - parent arrived"
5. Result: ✅ Success (verified=false, note logged)
```

**Scenario 3: Record IN with Late Return Check**
```bash
# Student already OUT, returning late
1. Tap "Record IN"
2. Enter student_uid: STD-DEMO-0001
3. Result: Shows late minutes if past curfew (22:30)
```

**Scenario 4: Allow Visitor (Within Hours)**
```bash
# Pre-registered visitor (pending)
1. Tap "View Today's Visitors"
2. Find visitor in pending status
3. Tap "Allow" (works only 16:00-19:00)
4. Result: ✅ Visitor allowed, entry time logged
```

**Scenario 5: Offline Mode Testing**
```bash
1. Enable airplane mode on device
2. Record OUT for student → Queued locally
3. Record IN for student → Queued locally
4. Disable airplane mode
5. App auto-syncs queued entries
6. Check backend gate_entries table for synced records
```

### Device Configuration

**Pre-registered Devices in Demo:**

| Device UUID | Hostel | Name | Last Heartbeat | Status |
|-------------|--------|------|----------------|--------|
| DEMO-TABLET-01 | H1 (Boys) | Main Gate Tablet 1 | 5 mins ago | Active |
| DEMO-TABLET-02 | H2 (Girls) | Main Gate Tablet 2 | 3 hours ago | Stale |

**To Use:**
- Set `DEVICE_UUID: "DEMO-TABLET-01"` in app.config.json
- Login as Guard
- App automatically sends heartbeat every 5 minutes
- No additional device registration needed

### API Testing with Demo Data

**Login:**
```bash
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phone": "+919900000008", "password": "demo123"}'
```

**List Today's Out-Passes:**
```bash
curl -X GET http://localhost:8000/api/v1/gate/outpasses/today \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Record OUT:**
```bash
curl -X POST http://localhost:8000/api/v1/gate/out \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "student_uid": "STD-DEMO-0001",
    "method": "manual",
    "note": "Test exit"
  }'
```

### Reset Demo Data

```bash
# Full reset (drops DB and recreates with demo data)
cd ..  # Project root
make demo

# Or manually
cd api
php artisan hms:demo:reset --fresh
```

### Documentation

For detailed demo scenarios and guides:
- **Demo Guide:** `docs/demo/DemoGuide_v1.2.md`
- **Demo Credentials:** `docs/demo/DemoCredentials_v1.2.md`
- **Demo Scenarios:** `docs/demo/DemoScenarios_v1.2.md`
- **Readiness Report:** `docs/review/ReadinessReport_v1.2.md`


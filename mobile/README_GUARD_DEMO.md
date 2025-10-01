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


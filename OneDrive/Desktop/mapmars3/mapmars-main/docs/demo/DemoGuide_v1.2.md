# DemoGuide_v1.2.md

**Version:** 1.2  
**Date:** October 1, 2025  
**Target:** MAP-HMS v1.0

## Prerequisites

- Docker & Docker Compose
- PHP 8.2+, Composer
- Node.js 18+, npm
- Git

## Quick Start

```bash
# Clone repo (if not already)
git clone <repo-url> MAP
cd MAP

# First-time setup
make setup

# Start services
make up

# Load demo data with fresh DB
make demo

# Print credentials
make print-creds
```

## Access Points

### Web Panels

1. **Admin Panel** (Super Admin only)
   - URL: http://localhost:8000/admin
   - Login: super@demo.map.ac.in / demo123
   - Features: System-wide settings, user management, all modules

2. **Campus Manager Panel**
   - URL: http://localhost:8000/campus-manager
   - Login: campus@demo.map.ac.in / demo123
   - Features: Onboarding, imports, room management, out-pass exports, dashboards

### Mobile App (React Native)

```bash
cd mobile
npm install
npm start

# For iOS
npx react-native run-ios

# For Android
npx react-native run-android
```

**Login as Guard:**
- Phone: +919900000008
- Password: demo123
- Device UUID: DEMO-TABLET-01 (for H1) or DEMO-TABLET-02 (for H2)

### API Direct Testing

See `api_spec_v_1_1.md` for full endpoint documentation.

**Base URL:** http://localhost:8000/api/v1

**Example: Login**
```bash
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phone": "+919900000008", "password": "demo123"}'
```

**Example: List Today's Out-Passes (Guard)**
```bash
# First, get token from login response
export TOKEN="<your-token>"

curl -X GET http://localhost:8000/api/v1/gate/outpasses/today \
  -H "Authorization: Bearer $TOKEN"
```

## Demo Tours by Role

### Tour 1: Campus Manager

**Objective:** Onboard a new hostel, import students, allocate rooms

1. Login to Campus Manager panel
2. Navigate to **Onboarding** → Create new hostel wizard
3. Go to **Imports** → Students
   - Download sample CSV template
   - Upload students CSV (dry-run)
   - Review validation results
   - Commit import
4. Go to **Imports** → Room Allotments
   - Upload room allotments CSV
   - Commit
5. Navigate to **Rooms** → View inventory
6. Navigate to **Dashboards** → View occupancy, pending approvals

### Tour 2: Rector

**Objective:** Review and approve out-pass requests

1. Login to Rector account (web or mobile)
2. View pending out-pass requests
3. Review student details, reason, dates
4. Approve or reject with optional note
5. View history and analytics

**Web:** http://localhost:8000/campus-manager (Rector has limited view)  
**Mobile:** Use Rector credentials in mobile app

### Tour 3: Warden

**Objective:** Mark attendance for today's session

**Mobile App:**
1. Login as Warden H1 or H2
2. Navigate to **Attendance** tab
3. View today's session (auto-created)
4. Select a room
5. Mark students as Present/Absent
   - Leave marks are auto-filled from approved out-passes
6. Submit room
7. View partially marked rooms
8. Review Unmarked students

**Expected Data:**
- Session open time: 21:30 (curfew - 1h)
- Close time: 00:30 (curfew + 2h)
- 8 rooms have data: 5 fully marked, 3 partially marked

### Tour 4: Guard (Gate Operations)

**Objective:** Process student exits and entries, manage visitors

**Mobile Guard App:**
1. Login as Guard
2. Register device (if first time)
   - Device UUID: DEMO-TABLET-01
   - Device Name: Main Gate Tablet 1
3. Navigate to **Gate** tab
4. **Out-Pass Verification:**
   - Scan QR code or search by name/ID
   - View approved out-pass details
   - Record OUT entry
5. **Student Return:**
   - Scan student QR
   - Record IN entry
   - System checks for late return
6. **Visitor Management:**
   - View today's pre-registered visitors
   - Allow or deny visitor entry
   - Log entry time
7. **Offline Mode:**
   - Disable network
   - Record OUT/IN entries (queued locally)
   - Re-enable network
   - Sync queued entries

**API Endpoints:**
- POST /api/v1/gate/devices/register
- POST /api/v1/gate/devices/heartbeat
- GET /api/v1/gate/outpasses/today
- POST /api/v1/gate/out
- POST /api/v1/gate/in
- GET /api/v1/gate/visitors/today
- POST /api/v1/gate/visitors/{id}/allow

### Tour 5: HK/RM Supervisor (Checklists)

**Objective:** Complete daily checklist, submit for review

**Mobile App:**
1. Login as HK Supervisor or RM Supervisor
2. Navigate to **Checklists** tab
3. View today's checklist instance
4. Mark each item:
   - Add comment
   - Attach photo (if required)
   - Mark as done
5. Submit checklist for manager review
6. (As Campus Manager/Warden) Approve or send back with notes

**Expected Data:**
- 3 templates: Warden Morning, HK Daily, RM Daily
- Mix of pending/submitted/approved instances

### Tour 6: Laundry Manager

**Objective:** Manage laundry cycles and requests

**Mobile App:**
1. Login as Laundry Manager
2. View active cycle (Week 1)
3. View laundry requests
4. Update request status:
   - Requested → Processing
   - Processing → Ready
   - Ready → Completed (on handover)
5. Verify bag ID and weight

**Expected Data:**
- 1 active cycle (pickup today, delivery in 2 days)
- 8 requests in various statuses

### Tour 7: Sports Manager

**Objective:** Create events, manage equipment loans

**Mobile App:**
1. Login as Sports Manager
2. View upcoming events
3. Create new sports event:
   - Name, type, dates
   - Max participants
   - Registration deadline
4. View enrollments
5. Manage equipment loans:
   - Issue equipment to student
   - Record due date
   - Mark as returned

**Expected Data:**
- 1 upcoming cricket tournament (7 days from now)
- 10 students enrolled
- 5 active equipment loans

## Demo Scenarios

See `DemoScenarios_v1.2.md` for detailed end-to-end scenarios with expected outcomes.

## Troubleshooting

### Database Connection Error
```bash
# Check Docker services
docker compose ps

# Restart services
docker compose down
docker compose up -d

# Re-run migrations
cd api && php artisan migrate:fresh --seed
```

### Mobile App Not Connecting
- Check API base URL in mobile/.env or app.config.json
- Ensure API server is running: `make api`
- Use local IP instead of localhost for physical devices

### "Device not registered" error
- Login as Guard
- Use POST /api/v1/gate/devices/register with unique UUID
- Check device appears in gate_devices table

### Tests Failing
```bash
# Run specific test suite
cd api
vendor/bin/pest tests/Feature/Gate

# With coverage
vendor/bin/pest --coverage

# Parallel execution
vendor/bin/pest --parallel
```

## Reset Demo Data

```bash
# Full reset (drops and recreates DB)
make demo

# Or manually
cd api
php artisan hms:demo:reset --fresh
```

## Review Reports

```bash
# Generate all review reports
make review

# View reports
cat docs/review/ReadinessReport_v1.2.md
cat docs/review/RouteMatrix_v1.2.md
cat docs/review/TestMatrix_v1.2.md
cat docs/review/GapPatchPlan_v1.2.md
```

## Postman Collection

Located at: `docs/postman/MAP-HMS-v1.postman_collection.json` (if available)

Import into Postman and use environment variables:
- `base_url`: http://localhost:8000/api/v1
- `token`: (auto-set after login)

## Mobile Guard App Configuration

**Sample app.config.json:**
```json
{
  "expo": {
    "name": "MAP Guard",
    "extra": {
      "apiBaseUrl": "http://192.168.1.100:8000/api/v1",
      "deviceUuid": "DEMO-TABLET-01",
      "offlineQueueEnabled": true
    }
  }
}
```

**Using Demo Data:**
1. Copy app.config.sample.json to app.config.json
2. Update `apiBaseUrl` with your machine's IP
3. Set `deviceUuid` to DEMO-TABLET-01 or DEMO-TABLET-02
4. Run: `npm start`

## Next Steps

1. Explore all modules via demo data
2. Review generated reports in `docs/review/`
3. Check test coverage: `make test`
4. Review open decisions in `docs/review/OpenDecisions_v1.2.md`
5. Check gap patch plan for missing features

## Support

- PRD: `prd_v_1_1.md`
- API Spec: `api_spec_v_1_1.md`
- Data Dictionary: `data_dictionary_v_1_1.md`
- ERD: `erd_v_1_1.md`
- Security Plan: `SecurityPlan_MASVS_v1.0.md` (if exists)


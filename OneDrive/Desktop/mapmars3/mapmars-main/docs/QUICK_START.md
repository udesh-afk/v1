# MAP-HMS Quick Start Guide

**Version:** v1.3-P1  
**Date:** October 6, 2025

---

## 🚀 Get Started in 3 Minutes

### 1. Reset Database with Demo Data
```bash
make demo
```
Creates complete demo environment with 150 students, 84 rooms, and all operational data.

### 2. Start API Server
```bash
php artisan serve --port=8001
# Server runs at http://localhost:8001
```

### 3. Get Login Credentials
```bash
make print-creds
```
Shows all login credentials and access URLs.

---

## 🌐 Access Points

| Service | URL | Credentials |
|---------|-----|-------------|
| **Super Admin/Rector Panel** | http://localhost:8001/admin | super@demo.map.ac.in / demo123 |
| **Campus Manager Panel** | http://localhost:8001/campus-manager | campus@demo.map.ac.in / demo123 |
| **API Base** | http://localhost:8001/api/v1 | Use phone + password for login |

**📖 Complete Demo Guide:** See [DemoGuide_v1.3.md](demo/DemoGuide_v1.3.md) for 8 detailed UAT scenarios.

**📱 Mobile UAT Guides:**
- [Student Mobile UAT](uat/mobile/student.md) - Out-pass creation, notices viewing
- [Warden Mobile UAT](uat/mobile/warden.md) - Attendance session management  
- [Supervisor Mobile UAT](uat/mobile/supervisors.md) - Ticket queue and assignment

---

## 📱 Mobile Guard App

```bash
cd mobile
npm install
npm start

# Login credentials
Phone: +919900000008
Password: demo123
Device: DEMO-TABLET-01
```

---

## 🧪 Run Tests

```bash
cd api
vendor/bin/pest --parallel
# Expected: 139 passed (431 assertions)
```

---

## 📊 Generate Reports

```bash
make review
# Creates reports in docs/review/
```

---

## 📖 Documentation

| Document | Purpose |
|----------|---------|
| `docs/review/REVIEW_SUMMARY.md` | **Start here** - Complete readiness assessment |
| `docs/review/ReadinessReport_v1.2.md` | Module heatmap & quick stats |
| `docs/review/GapPatchPlan_v1.2.md` | Priority gaps with ETAs |
| `docs/demo/DemoGuide_v1.2.md` | Detailed demo tours by role |
| `docs/demo/DemoCredentials_v1.2.md` | All login credentials |
| `docs/demo/DemoScenarios_v1.2.md` | 10 end-to-end test scenarios |

---

## 🎯 Quick Demo Flows

### Campus Manager Flow
1. Login to http://localhost:8000/campus-manager
2. View **Dashboards** → See occupancy, pending approvals
3. Go to **Out-Passes** → Export today's passes
4. Navigate to **Rooms** → Browse inventory

### Guard Flow (Mobile)
1. Open mobile app, login as Guard
2. **Gate** tab → List today's out-passes
3. Tap **Record OUT** → Enter `STD-DEMO-0001`
4. Tap **Record IN** → See late return check
5. **Visitors** tab → Allow pending visitor (16:00-19:00)

### Warden Flow (Mobile)
1. Open mobile app, login as Warden H1
2. **Attendance** tab → View today's session
3. Select room → Mark students Present/Absent
4. Submit room

---

## 🔍 API Testing

```bash
# Login
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phone": "+919900000008", "password": "demo123"}'

# Get token from response, then:
export TOKEN="YOUR_TOKEN_HERE"

# List today's out-passes
curl -X GET http://localhost:8000/api/v1/gate/outpasses/today \
  -H "Authorization: Bearer $TOKEN"

# Record gate OUT
curl -X POST http://localhost:8000/api/v1/gate/out \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"student_uid": "STD-DEMO-0001", "method": "manual"}'
```

---

## 📈 Current Status

| Metric | Value |
|--------|-------|
| **Readiness Score** | 85/100 |
| **Test Pass Rate** | 100% (139/139) |
| **API Routes** | 73 |
| **Policies** | 21 |
| **Modules Ready** | 13/15 |
| **Modules Pending** | 2 (Tickets, Payments) |

---

## ⚠️ Known Limitations

### P1 Mobile Scope
- 🛑 **Tickets Module** - Not implemented (defer to v1.1)
- 🛑 **Payments S3 Mode** - Not implemented (defer to v1.1)
- ⚠️ **Step-up OTP** - Security control pending
- ⚠️ **Limited Test Coverage** - Laundry & Sports modules

### Mobile Known Issues (P1)
- **Jest Tests:** Failing due to missing native module mocks (NetInfo, AsyncStorage)
- **Offline Support:** Not implemented (planned for P2)
- **Push Notifications:** Not implemented (planned for P2)
- **File Uploads:** Basic implementation only (enhancements planned for P2)

### Feature Flags
- `gate_device_enforcement=false` - Disabled for broad UAT compatibility
- `notices_module=true` - Enabled for student notices functionality

See `docs/review/GapPatchPlan_v1.2.md` for details.

---

## 🆘 Troubleshooting

### Database Connection Error
```bash
docker compose down
docker compose up -d
make demo
```

### Tests Failing
```bash
cd api
php artisan migrate:fresh --seed
vendor/bin/pest --parallel
```

### Mobile App Not Connecting
- Check `mobile/app.config.json` has correct API_BASE
- Use `10.0.2.2:8000` for Android emulator
- Use `localhost:8000` for iOS simulator

### Demo Data Not Loading
```bash
cd api
php artisan hms:demo:reset --fresh
```

---

## 🎓 Learning Path

1. **Day 1:** Read `REVIEW_SUMMARY.md` + run `make demo`
2. **Day 2:** Test all roles via `DemoGuide_v1.2.md` tours
3. **Day 3:** Run 10 scenarios from `DemoScenarios_v1.2.md`
4. **Day 4:** Review gaps in `GapPatchPlan_v1.2.md`
5. **Day 5:** Plan v1.1 features

---

## 🔗 Additional Resources

- **PRD:** `prd_v_1_1.md`
- **API Spec:** `api_spec_v_1_1.md`
- **Data Dictionary:** `data_dictionary_v_1_1.md`
- **ERD:** `erd_v_1_1.md`
- **Mobile README:** `mobile/README_GUARD_DEMO.md`

---

## ✅ Daily Workflow

### Development
```bash
make up        # Start services
make api       # Run API server
make test      # Run tests
make fmt       # Format code
make lint      # Run linters
```

### Demo Preparation
```bash
make demo           # Reset with demo data
make print-creds    # Show credentials
make review         # Generate reports
```

---

**Need Help?** Check `docs/review/REVIEW_SUMMARY.md` for comprehensive guidance.


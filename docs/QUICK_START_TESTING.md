# Quick Start Testing Guide - Student App 21 Points

## Quick Reference for Testing Execution

---

## 🚀 Quick Start (15 Minutes)

### 1. Code Review ✅ DONE
- **Status**: ✅ Complete
- **Result**: Approved
- **See**: `docs/CODE_REVIEW_REPORT_21_POINTS.md`

### 2. Database Migrations (Next Step)

```bash
# Quick migration test
cd api
php artisan tenants:migrate --tenant=<test_tenant> --path=database/migrations/tenant

# Verify
php artisan migrate:status --path=database/migrations/tenant
```

**Full Guide**: `docs/DATABASE_MIGRATION_GUIDE.md`

### 3. API Testing (30 Minutes)

```bash
# Quick API test
curl -X GET "http://localhost:8000/api/v1/student/leaves" \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json"
```

**Full Guide**: `docs/API_TESTING_GUIDE.md`

### 4. Mobile Testing (Quick Check)

```bash
# iOS
cd mobile && npx react-native run-ios

# Android
npx react-native run-android
```

**Full Checklist**: `docs/MOBILE_TESTING_CHECKLIST.md`

---

## Testing Checklist Summary

### ✅ Code Review
- [x] All files reviewed
- [x] No critical issues
- [x] Approved for testing

### ⚠️ Database Migrations
- [ ] Run migrations in staging
- [ ] Verify tables created
- [ ] Test inserts work
- [ ] Verify constraints

### ⚠️ API Testing
- [ ] Test Leaves endpoints (3 endpoints)
- [ ] Test Sick Leaves endpoints (3 endpoints)
- [ ] Test Guest Entries endpoints (3 endpoints)
- [ ] Test Room Changes endpoints (3 endpoints)
- [ ] Test Profile endpoint (tenant_logo_url)

### ⚠️ Mobile Testing
- [ ] Test all screens on iOS
- [ ] Test all screens on Android
- [ ] Test navigation flows
- [ ] Test form submissions
- [ ] Test error handling

### ⚠️ UAT
- [ ] Execute 78 test cases
- [ ] Document results
- [ ] Sign-off

### ⚠️ Deployment
- [ ] Deploy to staging
- [ ] Verify staging works
- [ ] Deploy to production
- [ ] Monitor first 24 hours

---

## Critical Path

### Must Complete Before Production:

1. **Database Migrations** (Blocking)
   - Cannot proceed without migrations
   - Time: 15-30 minutes per tenant

2. **API Testing** (Blocking)
   - Must verify endpoints work
   - Time: 2-4 hours

3. **Mobile Testing** (High Priority)
   - Must verify app works
   - Time: 8-16 hours

4. **Staging Deployment** (Blocking)
   - Must test in staging first
   - Time: 1-2 hours

5. **UAT Sign-Off** (Blocking)
   - Must complete before production
   - Time: 16-24 hours

---

## Commands Quick Reference

### Database Migrations
```bash
# Run migrations
php artisan tenants:migrate --path=database/migrations/tenant

# Check status
php artisan migrate:status --path=database/migrations/tenant

# Rollback if needed
php artisan tenants:migrate:rollback --path=database/migrations/tenant --step=4
```

### API Testing
```bash
# Test Leaves
curl -X GET "http://localhost:8000/api/v1/student/leaves" \
  -H "Authorization: Bearer {token}"

# Test Create Leave
curl -X POST "http://localhost:8000/api/v1/student/leaves" \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","reason_for_leave":"Test","from_date":"2025-11-10","to_date":"2025-11-12"}'
```

### Mobile Build
```bash
# iOS
cd mobile && npm install
cd ios && pod install && cd ..
npx react-native run-ios

# Android
cd mobile && npm install
npx react-native run-android
```

---

## Documentation Index

1. **Code Review**: `docs/CODE_REVIEW_REPORT_21_POINTS.md`
2. **Migration Guide**: `docs/DATABASE_MIGRATION_GUIDE.md`
3. **API Testing**: `docs/API_TESTING_GUIDE.md`
4. **Mobile Testing**: `docs/MOBILE_TESTING_CHECKLIST.md`
5. **UAT**: `docs/STUDENT_APP_21_POINTS_UAT_UPDATE.md`
6. **Deployment**: `docs/DEPLOYMENT_GUIDE_21_POINTS.md`
7. **Executive Summary**: `docs/EXECUTIVE_TESTING_SUMMARY.md`

---

## Support & Questions

For questions or issues:
1. Review relevant documentation
2. Check code review report for recommendations
3. Refer to troubleshooting sections in guides

---

**Quick Start Guide Created**: 2025-11-03  
**Status**: ✅ Ready for Testing Execution

---

**Document End**


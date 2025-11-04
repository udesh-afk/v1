# Deployment Execution Plan - Student App 21 Points

## Date: 2025-11-03
## Status: 🔄 **READY FOR DEPLOYMENT** (After UAT Approval)

---

## Overview

This document outlines the deployment execution plan for the 21 UI/UX points implemented in the Student Application.

---

## Pre-Deployment Checklist

### Backend Deployment

#### Database Migrations
- [ ] Review all 4 migrations
  - [ ] `2025_11_03_120000_create_leaves_table.php`
  - [ ] `2025_11_03_120001_create_sick_leaves_table.php`
  - [ ] `2025_11_03_120002_create_guest_entries_table.php`
  - [ ] `2025_11_03_120003_create_room_changes_table.php`
- [ ] Backup production database
- [ ] Test migrations on staging
- [ ] Verify migrations don't break existing data
- [ ] Plan migration execution window

#### API Endpoints Verification
- [ ] Verify all 12 endpoints working:
  - [ ] `GET /api/v1/student/leaves`
  - [ ] `POST /api/v1/student/leaves`
  - [ ] `GET /api/v1/student/leaves/{id}`
  - [ ] `GET /api/v1/student/sick-leaves`
  - [ ] `POST /api/v1/student/sick-leaves`
  - [ ] `GET /api/v1/student/sick-leaves/{id}`
  - [ ] `GET /api/v1/student/guest-entries`
  - [ ] `POST /api/v1/student/guest-entries`
  - [ ] `GET /api/v1/student/guest-entries/{id}`
  - [ ] `GET /api/v1/student/room-changes`
  - [ ] `POST /api/v1/student/room-changes`
  - [ ] `GET /api/v1/student/room-changes/{id}`
- [ ] Verify profile endpoint returns `tenant_logo_url`
- [ ] Test all endpoints with valid data
- [ ] Test all endpoints with invalid data
- [ ] Verify error handling

#### Backend Configuration
- [ ] Verify tenant logo upload configured
- [ ] Verify S3/storage configuration
- [ ] Test logo URL generation (presigned URLs)
- [ ] Verify error handling in controllers
- [ ] Verify idempotency key handling
- [ ] Check environment variables
- [ ] Verify API rate limiting (if applicable)

### Mobile App Deployment

#### Build Preparation
- [ ] Build production APK (Android)
- [ ] Build production IPA (iOS)
- [ ] Sign APK/IPA with production keys
- [ ] Verify app signing
- [ ] Test production build on devices
- [ ] Verify all features work in production build

#### App Store Preparation
- [ ] Update app version number
- [ ] Prepare release notes
- [ ] Prepare screenshots (if required)
- [ ] Prepare app description
- [ ] Check app store requirements
- [ ] Submit to TestFlight (iOS) / Internal Testing (Android)

---

## Deployment Strategy

### Strategy: Staged Deployment

#### Phase 1: Staging Deployment
1. Deploy backend to staging
2. Run migrations on staging
3. Verify staging environment
4. Test all features on staging
5. Get stakeholder approval

#### Phase 2: Production Deployment
1. Deploy backend to production
2. Run migrations on production (during maintenance window)
3. Deploy mobile app to app stores
4. Monitor for issues
5. Verify production deployment

---

## Deployment Steps

### Backend Deployment

#### Step 1: Pre-Deployment
```bash
# 1. Backup production database
pg_dump -h production_host -U user -d database > backup_$(date +%Y%m%d).sql

# 2. Review migrations
cd api
php artisan migrate:status

# 3. Test migrations on staging
php artisan migrate --force
```

#### Step 2: Staging Deployment
```bash
# 1. Deploy code to staging
git checkout main
git pull origin main

# 2. Run migrations on staging
php artisan migrate --force

# 3. Clear caches
php artisan config:clear
php artisan cache:clear
php artisan route:clear
php artisan view:clear

# 4. Verify deployment
php artisan test --filter=Student
```

#### Step 3: Production Deployment
```bash
# 1. Deploy code to production (during maintenance window)
git checkout main
git pull origin main

# 2. Run migrations on production
php artisan migrate --force

# 3. Clear caches
php artisan config:clear
php artisan cache:clear
php artisan route:clear
php artisan view:clear

# 4. Verify deployment
# Check API endpoints
# Check error logs
```

### Mobile App Deployment

#### Step 1: Build Production App
```bash
# Android
cd mobile/android
./gradlew assembleRelease
# Sign APK
jarsigner -verbose -sigalg SHA1withRSA -digestalg SHA1 \
  -keystore release.keystore app-release-unsigned.apk alias_name

# iOS
cd mobile/ios
xcodebuild -workspace rn082template.xcworkspace \
  -scheme rn082template \
  -configuration Release \
  archive
```

#### Step 2: Submit to App Stores
```bash
# Android - Google Play Console
# Upload signed APK to Internal Testing track

# iOS - App Store Connect
# Upload IPA via Xcode or Transporter
```

---

## Post-Deployment Verification

### Backend Verification
- [ ] All API endpoints responding
- [ ] Database migrations successful
- [ ] No errors in logs
- [ ] Performance metrics normal
- [ ] Tenant logo upload working
- [ ] All features functional

### Mobile App Verification
- [ ] App installs successfully
- [ ] App launches without crashes
- [ ] All features working
- [ ] No performance issues
- [ ] No crashes reported
- [ ] User feedback positive

---

## Rollback Plan

### Backend Rollback
```bash
# 1. Revert code to previous version
git checkout <previous-commit>
git pull origin main

# 2. Rollback migrations (if needed)
php artisan migrate:rollback --step=4

# 3. Restore database backup (if needed)
psql -h production_host -U user -d database < backup_$(date +%Y%m%d).sql

# 4. Clear caches
php artisan config:clear
php artisan cache:clear
```

### Mobile App Rollback
- **Android**: Disable new version in Google Play Console
- **iOS**: Disable new version in App Store Connect
- **Note**: Already installed apps will continue to work

---

## Monitoring & Support

### Post-Deployment Monitoring
- [ ] Monitor error logs
- [ ] Monitor performance metrics
- [ ] Monitor API response times
- [ ] Monitor database performance
- [ ] Monitor user feedback
- [ ] Monitor crash reports

### Support Plan
- [ ] Support team briefed
- [ ] Known issues documented
- [ ] FAQ prepared
- [ ] Support channels ready
- [ ] Escalation process defined

---

## Deployment Checklist

### Pre-Deployment ✅
- [x] All code implemented
- [x] Code review complete
- [x] Database migrations ready
- [x] API tests passing (20/20)
- [x] Mobile tests passing (21/21)
- [ ] UAT completed and approved
- [ ] Deployment plan approved
- [ ] Rollback plan prepared

### Deployment 🔄
- [ ] Staging deployment complete
- [ ] Staging verification complete
- [ ] Production deployment scheduled
- [ ] Maintenance window scheduled
- [ ] Production deployment complete
- [ ] Production verification complete

### Post-Deployment ⚠️
- [ ] Monitoring active
- [ ] Support team ready
- [ ] User communication sent
- [ ] Documentation updated
- [ ] Post-deployment review scheduled

---

## Timeline Estimate

### Deployment Timeline
- **Day 1**: Staging deployment and verification
- **Day 2**: Production deployment (during maintenance window)
- **Day 3-7**: Post-deployment monitoring and support

**Total Estimated Time**: 3-7 days

---

## Success Criteria

### Deployment Success Criteria
- ✅ All migrations executed successfully
- ✅ All API endpoints working
- ✅ Mobile app available on app stores
- ✅ No critical issues reported
- ✅ Performance metrics normal
- ✅ User feedback positive

---

## Risk Assessment

### High Risk Items
- Database migrations (backup required)
- Production downtime (maintenance window needed)
- User impact (communication required)

### Mitigation Strategies
- Database backup before migrations
- Staged deployment (staging first)
- Rollback plan prepared
- Monitoring and support ready

---

**Document Created**: 2025-11-03  
**Status**: 🔄 **READY FOR DEPLOYMENT** (After UAT Approval)  
**Next Action**: Execute UAT, then proceed with deployment

---

**Document End**


# Deployment Guide - Student App 21 UI/UX Points

## Overview

This guide provides step-by-step instructions for deploying the 21 UI/UX points implementation to production.

---

## Pre-Deployment Requirements

### ✅ Prerequisites Checklist

#### Backend
- [ ] All code reviewed and approved
- [ ] All migrations tested in staging
- [ ] All API endpoints tested
- [ ] Environment variables configured
- [ ] Database backups created
- [ ] S3/storage configured for tenant logos
- [ ] Logging configured

#### Mobile App
- [ ] All screens tested on iOS
- [ ] All screens tested on Android
- [ ] Build configuration correct
- [ ] API endpoints configured
- [ ] No compilation errors
- [ ] No linting errors

#### Infrastructure
- [ ] Staging environment available
- [ ] Production environment ready
- [ ] Database access configured
- [ ] Backup system ready
- [ ] Monitoring configured

---

## Deployment Steps

### Phase 1: Staging Deployment

#### Step 1.1: Deploy Backend to Staging

```bash
# 1. Navigate to API directory
cd api

# 2. Pull latest code
git pull origin main

# 3. Install/update dependencies
composer install --no-dev --optimize-autoloader

# 4. Run migrations for staging tenant
php artisan tenants:migrate --tenant=<staging_tenant_id> --path=database/migrations/tenant

# 5. Clear cache
php artisan config:clear
php artisan cache:clear
php artisan route:clear
php artisan view:clear

# 6. Optimize (if applicable)
php artisan config:cache
php artisan route:cache

# 7. Verify deployment
php artisan migrate:status --path=database/migrations/tenant
```

#### Step 1.2: Verify Staging API

```bash
# Test API endpoints
curl -X GET https://staging-api.mapservices.in/api/v1/student/leaves \
  -H "Authorization: Bearer {test_token}" \
  -H "Accept: application/json"

# Verify response format and data
```

#### Step 1.3: Deploy Mobile App to Staging

**iOS:**
```bash
cd mobile
npm install
cd ios && pod install && cd ..

# Build for TestFlight
npx react-native run-ios --configuration Release

# Or build for device
npx react-native run-ios --device "iPhone 13"
```

**Android:**
```bash
cd mobile
npm install

# Build APK
cd android
./gradlew assembleRelease

# Build AAB (for Play Store)
./gradlew bundleRelease
```

#### Step 1.4: Test on Staging

- [ ] All API endpoints work
- [ ] Mobile app connects to staging API
- [ ] All features work end-to-end
- [ ] No errors in logs
- [ ] Performance acceptable

---

### Phase 2: Production Deployment

#### Step 2.1: Final Pre-Production Checks

- [ ] All staging tests passed
- [ ] Code review approved
- [ ] UAT completed
- [ ] Documentation updated
- [ ] Rollback plan ready
- [ ] Team notified of deployment

#### Step 2.2: Production Database Backup

```bash
# Backup all tenant databases
for tenant in $(php artisan tenants:list --format=json | jq -r '.[].id'); do
    echo "Backing up tenant: $tenant"
    pg_dump -U postgres tenant_${tenant} > backup_tenant_${tenant}_$(date +%Y%m%d_%H%M%S).sql
done

# Or use automated backup system
# Verify backups exist and are valid
```

#### Step 2.3: Deploy Backend to Production

```bash
# 1. Navigate to API directory
cd api

# 2. Pull latest code
git pull origin main

# 3. Install/update dependencies
composer install --no-dev --optimize-autoloader

# 4. Run migrations for ALL tenants
php artisan tenants:migrate --path=database/migrations/tenant

# 5. Clear all caches
php artisan config:clear
php artisan cache:clear
php artisan route:clear
php artisan view:clear

# 6. Optimize for production
php artisan config:cache
php artisan route:cache

# 7. Verify deployment
php artisan migrate:status --path=database/migrations/tenant
```

#### Step 2.4: Verify Production API

```bash
# Test a few endpoints
curl -X GET https://api.mapservices.in/api/v1/student/leaves \
  -H "Authorization: Bearer {test_token}" \
  -H "Accept: application/json"

# Verify tenant logo URL generation
curl -X GET https://api.mapservices.in/api/v1/student/profile \
  -H "Authorization: Bearer {test_token}" \
  -H "Accept: application/json"
```

#### Step 2.5: Deploy Mobile App to Production

**iOS (App Store):**
```bash
cd mobile/ios

# Build archive
xcodebuild -workspace MAPHMS.xcworkspace \
  -scheme MAPHMS \
  -configuration Release \
  -archivePath build/MAPHMS.xcarchive \
  archive

# Export for App Store
xcodebuild -exportArchive \
  -archivePath build/MAPHMS.xcarchive \
  -exportPath build \
  -exportOptionsPlist ExportOptions.plist

# Upload to App Store Connect
xcrun altool --upload-app \
  --type ios \
  --file build/MAPHMS.ipa \
  --apiKey {api_key} \
  --apiIssuer {issuer_id}
```

**Android (Play Store):**
```bash
cd mobile/android

# Build AAB
./gradlew bundleRelease

# Sign AAB (if not auto-signed)
jarsigner -verbose -sigalg SHA256withRSA -digestalg SHA-256 \
  -keystore release.keystore \
  app/build/outputs/bundle/release/app-release.aab \
  release_key

# Upload to Play Store Console manually or via API
```

---

### Phase 3: Post-Deployment Verification

#### Step 3.1: Immediate Verification (First 5 Minutes)

- [ ] Production API responds correctly
- [ ] No error logs in production
- [ ] Database queries performing well
- [ ] Mobile app can connect to API
- [ ] All endpoints returning correct data

#### Step 3.2: Feature Verification (First 30 Minutes)

**Backend:**
- [ ] Create leave request works
- [ ] Create sick leave request works
- [ ] Create guest entry request works
- [ ] Create room change request works
- [ ] List endpoints return data correctly
- [ ] Detail endpoints return data correctly
- [ ] Tenant logo URL generation works

**Mobile App:**
- [ ] Dashboard displays logos and greeting
- [ ] Services grid navigates correctly
- [ ] Leave feature works end-to-end
- [ ] Sick leave feature works end-to-end
- [ ] Guest entry feature works end-to-end
- [ ] Room change feature works end-to-end
- [ ] Tickets screen works with new layout
- [ ] Gate pass screen works with updated layout

#### Step 3.3: Monitoring (First 24 Hours)

**Monitor:**
- [ ] Error rates (should be < 1%)
- [ ] API response times (p95 < 500ms)
- [ ] Database query performance
- [ ] User reports/issues
- [ ] Crash reports (should be minimal)
- [ ] Feature adoption metrics

**Set Up Alerts:**
- [ ] Error rate > 1%
- [ ] API response time > 1s
- [ ] Database connection errors
- [ ] Critical exceptions

---

## Rollback Plan

### If Issues Found Immediately

#### Step 1: Assess Severity
- **Critical**: Rollback immediately
- **Major**: Consider rollback
- **Minor**: Fix forward

#### Step 2: Rollback Backend

```bash
# Rollback migrations
php artisan tenants:migrate:rollback --path=database/migrations/tenant --step=4

# Restore previous code
git checkout <previous_commit_hash>
composer install --no-dev --optimize-autoloader

# Clear caches
php artisan config:clear
php artisan cache:clear
php artisan route:clear
php artisan view:clear

# Restore database if needed
psql -U postgres tenant_db < backup_tenant_db_timestamp.sql
```

#### Step 3: Rollback Mobile App

- **iOS**: Revert to previous version in App Store Connect
- **Android**: Revert to previous version in Play Console

---

## Deployment Checklist

### Pre-Deployment
- [ ] Code review completed
- [ ] All tests passed
- [ ] Staging deployment successful
- [ ] Database backups created
- [ ] Team notified
- [ ] Monitoring alerts configured

### Deployment
- [ ] Backend code deployed
- [ ] Migrations run successfully
- [ ] Cache cleared
- [ ] API endpoints verified
- [ ] Mobile app deployed (iOS)
- [ ] Mobile app deployed (Android)
- [ ] App Store submissions started (if applicable)

### Post-Deployment
- [ ] API endpoints working
- [ ] Mobile app working
- [ ] No errors in logs
- [ ] Performance acceptable
- [ ] User feedback positive
- [ ] Monitoring set up

---

## Monitoring & Metrics

### Key Metrics to Track

1. **Error Rate**
   - Target: < 1%
   - Monitor: Application logs, Sentry, etc.

2. **API Response Time**
   - Target: p95 < 500ms
   - Monitor: APM tools, logs

3. **Feature Adoption**
   - Track: % of students using each feature
   - Monitor: Analytics, database queries

4. **Mobile App Crashes**
   - Target: < 0.5% of sessions
   - Monitor: Firebase Crashlytics, Sentry

5. **Database Performance**
   - Monitor: Query times, connection pool
   - Target: No slow queries

### Tools

- **Application Logs**: Laravel logs, syslog
- **Error Tracking**: Sentry, Bugsnag
- **APM**: New Relic, Datadog
- **Mobile Analytics**: Firebase Analytics, Mixpanel
- **Mobile Crashes**: Firebase Crashlytics

---

## Communication Plan

### Pre-Deployment
- [ ] Notify development team
- [ ] Notify QA team
- [ ] Notify stakeholders
- [ ] Schedule deployment window

### During Deployment
- [ ] Real-time updates to team
- [ ] Status dashboard if available

### Post-Deployment
- [ ] Deployment summary report
- [ ] Metrics report (first 24 hours)
- [ ] User feedback summary

---

## Troubleshooting

### Issue: Migration Fails
**Solution**: 
- Check database connection
- Verify foreign key constraints
- Check for existing data conflicts
- Review migration logs

### Issue: API Returns Errors
**Solution**:
- Check application logs
- Verify environment variables
- Check database connectivity
- Verify authentication working

### Issue: Mobile App Cannot Connect
**Solution**:
- Verify API endpoint configuration
- Check network connectivity
- Verify authentication token
- Check SSL certificates

### Issue: Performance Degradation
**Solution**:
- Check database query performance
- Review application logs
- Check server resources
- Consider adding indexes

---

## Success Criteria

### Deployment Success
- ✅ All migrations run successfully
- ✅ All API endpoints working
- ✅ Mobile app builds successfully
- ✅ No critical errors
- ✅ Performance metrics within targets

### Feature Success (After 24 Hours)
- ✅ Error rate < 1%
- ✅ API response time p95 < 500ms
- ✅ Mobile app crash rate < 0.5%
- ✅ Feature adoption > 10% (students using at least one new feature)
- ✅ User feedback positive

---

## Post-Deployment Tasks

### Week 1
- [ ] Monitor error logs daily
- [ ] Review user feedback
- [ ] Check feature adoption metrics
- [ ] Optimize any slow queries
- [ ] Address any issues found

### Week 2-4
- [ ] Review analytics data
- [ ] Gather user feedback
- [ ] Plan improvements
- [ ] Document learnings
- [ ] Plan next iteration

---

## Sign-Off

**Deployed By**: _________________  
**Date**: _________________  
**Time**: _________________  
**Status**: _________________  
**Notes**: _________________

---

## Deployment Log

### Deployment #1 - 2025-11-03

**Deployed By**: Development Team  
**Status**: ✅ Successful  
**Issues Found**: None  
**Rollback Required**: No  

---

**Document End**


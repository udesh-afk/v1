# Production User Journey Testing Guide

## Overview

This comprehensive Playwright test suite mimics real user behavior by:
- **Logging in** to the production admin panel
- **Navigating** through all admin panel pages systematically
- **Testing features** like forms, buttons, tables, filters, search
- **Capturing screenshots** at each step
- **Generating detailed status reports** (JSON, HTML, Markdown)

## Quick Start

### Prerequisites

1. **Node.js** installed (v18+)
2. **Playwright** installed:
   ```bash
   cd api
   npm install
   npx playwright install chromium
   ```

### Run Tests

#### Option 1: Using the Shell Script (Recommended)

```bash
cd api
./run-production-tests.sh
```

#### Option 2: Using npm Script

```bash
cd api
npm run test:production
```

#### Option 3: Direct Playwright Command

```bash
cd api
PRODUCTION_URL=https://admin.mapservices.in \
ADMIN_EMAIL=admin@mapservices.in \
ADMIN_PASSWORD=Admin@123 \
npx playwright test tests/e2e/production-user-journey.spec.ts
```

#### Option 4: With Visual Browser (for debugging)

```bash
cd api
HEADED=true ./run-production-tests.sh
```

## Configuration

### Environment Variables

You can customize the test configuration using environment variables:

```bash
# Production URL
export PRODUCTION_URL=https://admin.mapservices.in

# Admin Credentials
export ADMIN_EMAIL=admin@mapservices.in
export ADMIN_PASSWORD=Admin@123

# Run with visible browser
export HEADED=true
```

### Default Values

- **Production URL**: `https://admin.mapservices.in`
- **Admin Email**: `admin@mapservices.in`
- **Admin Password**: `Admin@123`

## What Gets Tested

### Pages Tested

1. **Core Pages**
   - Dashboard (widgets, stats, KPIs)
   - Tenant Management (list, view)
   - Staff Management (create, list, view, edit)
   - Cross-Tenant Views (campuses, hostels, students)
   - System Pages (onboarding wizard, system configuration)

### Features Tested

For each page, the following features are tested:

- ✅ **Page Load**: Verifies page loads successfully
- ✅ **Table Display**: Checks if data tables render correctly
- ✅ **Search**: Tests search functionality
- ✅ **Filters**: Tests filter buttons and panels
- ✅ **Create Button**: Verifies create buttons are visible
- ✅ **Edit Button**: Checks edit functionality
- ✅ **View Button**: Verifies view functionality
- ✅ **Forms**: Tests form loading and field visibility
- ✅ **Widgets**: Checks dashboard widgets render
- ✅ **Stats**: Verifies statistics display correctly
- ✅ **Wizard Steps**: Tests onboarding wizard steps
- ✅ **Feature Toggles**: Checks system configuration toggles

## Test Results

### Output Location

All test results are saved in:
```
api/test-results/production-user-journey/
├── production-test-report-{timestamp}.json
├── production-test-report-{timestamp}.html
├── production-test-report-{timestamp}.md
└── screenshots/
    ├── 01-login-page.png
    ├── 02-login-form-filled.png
    ├── 03-after-login.png
    └── {page-name}-{initial|final}.png
```

### Report Formats

#### 1. HTML Report (Recommended)
Open `production-test-report-{timestamp}.html` in your browser for:
- Visual summary with color-coded status
- Detailed page-by-page results
- Feature-level breakdown
- Screenshot links
- Performance metrics

#### 2. JSON Report
Machine-readable format for:
- CI/CD integration
- Automated analysis
- Custom reporting tools

#### 3. Markdown Report
Text-based report for:
- Quick review in terminal
- Documentation
- Issue tracking

### Understanding Results

#### Status Indicators

- ✅ **Success**: Page/feature works correctly
- ❌ **Error**: Page/feature has errors (500, 403, 404)
- ⚠️ **Warning**: Page loads but some features missing
- ⏭️ **Skipped**: Optional page/feature skipped

#### Critical vs Optional

- **Critical Pages**: Must work for system to function
  - Dashboard
  - Tenant Management
  - Staff Management
- **Optional Pages**: Nice-to-have features
  - Onboarding Wizard
  - System Configuration
  - Cross-Tenant Views

#### Performance Metrics

- **Response Time**: Page load time in milliseconds
- **Slow Pages**: Pages taking > 3 seconds (>5000ms)
- **Average Response Time**: Overall system performance

## Interpreting Test Reports

### Healthy Production Environment

✅ **All Critical Pages**: Passing  
✅ **Feature Success Rate**: > 80%  
✅ **No Server Errors**: 0 (500/403 errors)  
✅ **Performance**: Average < 3000ms  

### Issues Found

#### Critical Issues (Immediate Action Required)
- ❌ Server errors (500) on critical pages
- ❌ Access denied (403) on critical pages
- ❌ Critical pages not loading
- ❌ Features failing on critical pages

**Action**: Review screenshots, check server logs, fix immediately

#### Minor Issues (Review & Address)
- ⚠️ Optional pages not loading
- ⚠️ Non-critical features failing
- ⚠️ Slow performance (>5s)

**Action**: Review and fix when time permits

## Troubleshooting

### Test Fails at Login

**Problem**: Cannot login to admin panel

**Solutions**:
1. Verify credentials are correct
2. Check if production URL is accessible
3. Verify admin account is active
4. Check network connectivity

### Browser Not Found

**Problem**: `Executable doesn't exist`

**Solution**:
```bash
npx playwright install chromium
```

### Timeout Errors

**Problem**: Tests timing out

**Solutions**:
1. Increase timeout in `playwright.config.ts`
2. Check production server is responsive
3. Verify network connectivity
4. Check if server is under heavy load

### Screenshots Not Captured

**Problem**: Screenshot directory missing

**Solution**:
```bash
mkdir -p api/test-results/production-user-journey/screenshots
```

## CI/CD Integration

### GitHub Actions Example

```yaml
name: Production Tests

on:
  schedule:
    - cron: '0 0 * * *'  # Daily at midnight
  workflow_dispatch:

jobs:
  test-production:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: cd api && npm install
      - run: cd api && npx playwright install chromium
      - run: cd api && npm run test:production
        env:
          PRODUCTION_URL: ${{ secrets.PRODUCTION_URL }}
          ADMIN_EMAIL: ${{ secrets.ADMIN_EMAIL }}
          ADMIN_PASSWORD: ${{ secrets.ADMIN_PASSWORD }}
      - uses: actions/upload-artifact@v3
        if: always()
        with:
          name: production-test-results
          path: api/test-results/production-user-journey/
```

## Best Practices

1. **Run Regularly**: Schedule daily/weekly runs
2. **Review Reports**: Check HTML reports for trends
3. **Fix Critical Issues**: Address critical failures immediately
4. **Monitor Performance**: Track response times over time
5. **Update Tests**: Add tests for new features/pages
6. **Document Issues**: Use reports to document known issues

## Example Output

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 PRODUCTION USER JOURNEY TEST SUMMARY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Environment:    https://admin.mapservices.in
Timestamp:      2025-01-15T10:30:00.000Z
Total Pages:    12
Total Features: 45
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📄 Pages:
   ✅ Success:     12/12
   ❌ 500 Errors:  0
   ❌ 403 Errors:  0
   ❌ 404 Errors:  0
   💥 Exceptions:  0
   ⏭️  Skipped:     0
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎯 Features:
   ✅ Success:     43/45
   ❌ Errors:      0
   ⚠️  Warnings:    2
   ⏭️  Skipped:     0
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔴 Critical Pages: 5/5 passing
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⏱️  Performance:
   Avg Response Time: 1245ms
   Slow Pages (>3s):  0
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ PRODUCTION ENVIRONMENT HEALTHY! All critical systems operational! 🚀
```

## Support

For issues or questions:
1. Check the HTML report for detailed error messages
2. Review screenshots in `test-results/production-user-journey/screenshots/`
3. Check console errors in the report
4. Review network errors in the report


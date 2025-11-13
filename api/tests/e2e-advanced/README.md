# MAP-HMS Advanced Admin Panel Testing Suite

This directory contains a comprehensive automated testing suite for the MAP-HMS admin panel, designed to thoroughly validate all functionality, UI/UX, performance, accessibility, and visual consistency.

## 🎯 What This Suite Tests

### **Phase 1: Core Functionality**
- ✅ Dashboard widgets and KPIs
- ✅ Navigation menu structure
- ✅ Login/logout flow
- ✅ Basic admin panel access

### **Phase 2: Resource Management**
- ✅ Tenant management (CRUD operations)
- ✅ Staff management (assignment, actions)
- ✅ Cross-tenant views (campuses, hostels, students)
- ✅ Search and filtering functionality

### **Phase 3: System Features**
- ✅ System configuration
- ✅ Reports system
- ✅ Onboarding wizard
- ✅ Feature flags and settings

### **Phase 4: Advanced Testing**
- ✅ **Visual Regression**: Screenshot comparison against baselines
- ✅ **Accessibility Audit**: WCAG compliance checking
- ✅ **Performance Testing**: Load times, resource usage
- ✅ **Cross-browser Testing**: Chrome desktop + mobile

### **Phase 5: Comprehensive Crawling**
- ✅ Full admin panel crawler
- ✅ Link validation
- ✅ Form detection
- ✅ Error detection

## 📦 Dependencies

The suite uses these advanced testing libraries:

```json
{
  "axe-playwright": "^2.1.0",     // Accessibility testing
  "playwright-lighthouse": "^4.0.0", // Performance auditing
  "pixelmatch": "^5.3.0",         // Visual diff comparison
  "pngjs": "^7.0.0",             // Image processing
  "fs-extra": "^11.2.0",         // File system utilities
  "csv-writer": "^1.6.0",        // Report generation
  "lighthouse": "^11.0.0"        // Performance metrics
}
```

## 🚀 Quick Start

### **1. Install Dependencies**
```bash
cd /Users/paragmasteh/Downloads/MAP/api
npm install --save-dev axe-playwright playwright-lighthouse pixelmatch pngjs @types/pixelmatch fs-extra csv-writer lighthouse
npx playwright install
```

### **2. Set Environment Variables**
```bash
export PRODUCTION_URL=https://admin.mapservices.in
export ADMIN_EMAIL=superadmin@map.local
export ADMIN_PASSWORD=your-password
```

### **3. Run Comprehensive Audit**
```bash
# Using the provided script
./run-comprehensive-admin-audit.sh

# Or manually
npx playwright test tests/e2e-advanced/admin-panel-comprehensive-audit.spec.ts \
    --config=playwright-advanced.config.ts \
    --timeout=60000 \
    --workers=1
```

## 📊 Generated Reports

After running, you'll get:

### **Screenshots** (`test-results/comprehensive-audit/`)
- `01-login-success.png` - Login verification
- `02-dashboard-full.png` - Dashboard overview
- `03-nav-menu-audit.png` - Navigation structure
- `04-tenant-management.png` - Tenant management
- `05-staff-management.png` - Staff management
- `06-*-view.png` - Cross-tenant views
- `07-system-configuration.png` - System settings
- `08-reports-system.png` - Reports interface
- `09-wizard-*.png` - Onboarding wizard steps
- `10-accessibility-*.png` - Accessibility test pages
- `11-performance-*.png` - Performance test pages
- `12-crawler-*.png` - Crawled pages

### **HTML Report** (`comprehensive-audit-report.html`)
Interactive report with:
- ✅ Test results summary
- 📸 Embedded screenshots
- 📊 Performance metrics
- ♿ Accessibility issues
- 🔍 Visual diff comparisons

### **JSON Data** (`comprehensive-audit-report.json`)
Structured data for:
- CI/CD integration
- Historical tracking
- Custom reporting

## 🎯 Test Configuration

### **Playwright Config** (`playwright-advanced.config.ts`)
- **Timeout**: 60 seconds per test
- **Workers**: 1 (sequential for stability)
- **Browsers**: Chrome desktop + mobile
- **Screenshots**: All tests
- **Videos**: All sessions
- **Traces**: Full debugging

### **Test Structure**
```
tests/e2e-advanced/
├── setup/
│   ├── global-setup.ts      # Directory creation
│   └── global-teardown.ts   # Cleanup
├── reporters/
│   └── CustomReporter.ts    # Custom reporting
├── utils/
│   ├── AdminPanelCrawler.ts     # Page crawling
│   ├── VisualRegressionTester.ts # Screenshot comparison
│   ├── AccessibilityTester.ts   # A11y auditing
│   ├── PerformanceTester.ts     # Speed/metrics
│   └── TestDataGenerator.ts     # Test data
├── specs/
│   ├── 01-admin-login.spec.ts       # Login testing
│   ├── 02-dashboard-comprehensive.spec.ts # Dashboard
│   └── 09-visual-regression.spec.ts # Visual tests
└── admin-panel-comprehensive-audit.spec.ts # Main suite
```

## 🔧 Customization

### **Adding New Tests**
1. Create new spec file in `specs/`
2. Follow naming: `NN-feature-name.spec.ts`
3. Use existing utilities from `utils/`
4. Add screenshots for visual verification

### **Modifying Test Data**
Edit `utils/TestDataGenerator.ts`:
```typescript
static generateStaffData(): any {
  return {
    name: 'Test User',
    phone: '9876543210',
    role: 'Warden'
  };
}
```

### **Adjusting Thresholds**
Modify performance/accessibility thresholds in test files:
```typescript
// Performance: < 5 seconds acceptable
expect(metrics.loadTime).toBeLessThan(5000);

// Accessibility: > 70 score acceptable
expect(score).toBeGreaterThan(70);
```

## 🚨 Troubleshooting

### **Common Issues**

**❌ Browser Launch Fails**
```bash
npx playwright install --force
```

**❌ Tests Timeout**
```bash
# Increase timeout
--timeout=120000
```

**❌ Screenshots Not Saving**
```bash
# Check permissions
chmod 755 test-results/
```

**❌ Visual Baseline Missing**
```bash
# First run creates baselines automatically
# Subsequent runs compare against them
```

### **Debug Mode**
```bash
# Run with UI for debugging
npx playwright test --ui

# Run single test with debug
npx playwright test tests/e2e-advanced/specs/01-admin-login.spec.ts --debug
```

## 📈 CI/CD Integration

### **GitHub Actions Example**
```yaml
name: Admin Panel Audit
on:
  schedule:
    - cron: '0 9 * * 1'  # Weekly Mondays
  workflow_dispatch:

jobs:
  audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }

      - run: npm ci
      - run: npx playwright install --with-deps

      - run: npm run test:admin-audit
        env:
          PRODUCTION_URL: https://admin.mapservices.in
          ADMIN_EMAIL: ${{ secrets.ADMIN_EMAIL }}
          ADMIN_PASSWORD: ${{ secrets.ADMIN_PASSWORD }}

      - uses: actions/upload-artifact@v4
        with:
          name: admin-audit-results
          path: |
            test-results/
            playwright-advanced-report/
```

## 🎉 Success Criteria

### **Pass Thresholds**
- ✅ **95%+** tests passing
- ✅ **< 2%** visual diff changes
- ✅ **Zero** 500 errors
- ✅ **< 5 seconds** page load times
- ✅ **70+** accessibility scores

### **Artifacts**
- 📸 **50+ screenshots** of all functionality
- 📊 **Interactive HTML report** with metrics
- 🔍 **Visual regression diffs** when changes detected
- 📈 **Performance metrics** for all pages
- ♿ **Accessibility audit results**

---

## 🚀 Next Steps

1. **Run the audit**: `./run-comprehensive-admin-audit.sh`
2. **Review results**: Open `comprehensive-audit-report.html`
3. **Fix issues**: Address any failing tests
4. **Schedule regularly**: Set up weekly automated runs
5. **Monitor trends**: Track performance over time

This comprehensive testing suite ensures your admin panel is **production-ready** with confidence! 🎯

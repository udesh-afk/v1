# Playwright Testing Quick Reference Guide

## 🚀 Quick Start Commands

```bash
# Navigate to API directory
cd mapmars-main/api

# Install dependencies (first time only)
npm install

# Install Playwright browsers (first time only)
npx playwright install

# Run all tests
npm run e2e

# Run with UI (interactive mode)
npm run e2e:ui

# Run in headed mode (see browser)
npm run e2e:headed

# Debug specific test
npm run e2e:debug

# View test report
npm run e2e:report

# Run only Chromium tests
npm run e2e:chromium

# Run quick health check
npm run e2e:quick
```

## 📋 Test Files Overview

| File | Purpose | Test Count |
|------|---------|------------|
| `00-complete-suite.spec.ts` | System health & sanity checks | 5 |
| `01-authentication.spec.ts` | Login, logout, sessions | 8 |
| `02-outpass-workflow.spec.ts` | Out-pass lifecycle | 10 |
| `03-gate-operations.spec.ts` | Gate entry/exit | 10 |
| `04-attendance.spec.ts` | Attendance management | 10 |
| `05-tickets-checklists.spec.ts` | Support tickets | 12 |
| `06-visitors-laundry-sports.spec.ts` | Add-on modules | 16 |
| `07-notices-payments.spec.ts` | Communication & payments | 18 |
| `08-dashboard-reports.spec.ts` | Analytics & reports | 14 |
| `09-imports-rooms.spec.ts` | Data import & allocation | 15 |
| `10-security-observability.spec.ts` | Security & monitoring | 22 |

**Total: 150+ test scenarios**

## 🔑 Test User Credentials

| Role | Email | Password |
|------|-------|----------|
| Super Admin | `admin@demo.map.ac.in` | `demo123` |
| Campus Manager | `cm.demo@demo.map.ac.in` | `demo123` |
| Rector | `rector.demo@demo.map.ac.in` | `demo123` |
| Warden | `warden.h1@demo.map.ac.in` | `demo123` |
| Guard | `guard.h1@demo.map.ac.in` | `demo123` |
| Student | `bcole@example.net` | `demo123` |
| HK Supervisor | `hk.super@demo.map.ac.in` | `demo123` |
| R&M Supervisor | `rm.super@demo.map.ac.in` | `demo123` |

## 🎯 Common Test Scenarios

### Run Specific Test File
```bash
npx playwright test tests/e2e/01-authentication.spec.ts
```

### Run Specific Test by Name
```bash
npx playwright test -g "Student can create out-pass"
```

### Run Only Failed Tests
```bash
npx playwright test --last-failed
```

### Run Tests in Parallel
```bash
npx playwright test --workers=4
```

### Run Tests with Specific Browser
```bash
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
```

### Generate and View Report
```bash
npx playwright test
npx playwright show-report test-results/playwright-report
```

## 📊 Understanding Test Output

### Successful Test Output
```
✓ Authentication > API login works for all user roles (2.3s)
✓ Authentication > Super Admin can access admin panel (1.5s)
```

### Failed Test Output
```
✗ Out-Pass Workflow > Student can create out-pass request (1.2s)
  Error: Expected status to be 201, received 422
  Screenshot: test-results/artifacts/screenshot-1.png
  Video: test-results/artifacts/video-1.webm
```

## 🔧 Debugging Tests

### Step-by-step Debugging
```bash
npx playwright test --debug tests/e2e/01-authentication.spec.ts
```

This opens Playwright Inspector where you can:
- Step through each test action
- Inspect page state
- View network requests
- Check console logs

### View Trace
```bash
npx playwright show-trace test-results/artifacts/trace.zip
```

## 📁 Test Results Location

```
mapmars-main/api/test-results/
├── playwright-report/          # HTML report
│   └── index.html
├── test-results.json           # JSON results
├── junit.xml                   # JUnit XML
├── playwright-summary.json     # Custom summary
└── artifacts/                  # Screenshots, videos, traces
    ├── screenshot-*.png
    ├── video-*.webm
    └── trace-*.zip
```

## 🐛 Troubleshooting

### Database Issues
```bash
# Reset database
cd mapmars-main/api
php artisan migrate:fresh --seed
```

### Port Already in Use
```bash
# Kill process on port 8001
# Windows PowerShell:
Get-Process -Id (Get-NetTCPConnection -LocalPort 8001).OwningProcess | Stop-Process

# Or change port in playwright.config.ts
```

### Playwright Not Installed
```bash
npm install @playwright/test
npx playwright install
```

### Browser Not Found
```bash
npx playwright install chromium
npx playwright install firefox
npx playwright install webkit
```

### Tests Timing Out
```bash
# Increase timeout in playwright.config.ts
timeout: 120_000  # 2 minutes
```

## 📈 CI/CD Integration

### GitHub Actions Example
```yaml
- name: Run E2E Tests
  run: |
    cd mapmars-main/api
    npm install
    npx playwright install --with-deps
    npm run e2e

- name: Upload Test Results
  if: always()
  uses: actions/upload-artifact@v3
  with:
    name: playwright-report
    path: mapmars-main/api/test-results/
```

### GitLab CI Example
```yaml
e2e-tests:
  script:
    - cd mapmars-main/api
    - npm install
    - npx playwright install --with-deps
    - npm run e2e
  artifacts:
    when: always
    paths:
      - mapmars-main/api/test-results/
```

## 🎓 Best Practices

1. **Run tests before committing**
   ```bash
   npm run e2e:quick
   ```

2. **Use UI mode for development**
   ```bash
   npm run e2e:ui
   ```

3. **Check reports after failures**
   ```bash
   npm run e2e:report
   ```

4. **Run specific suites when working on features**
   ```bash
   npx playwright test tests/e2e/02-outpass-workflow.spec.ts
   ```

5. **Use debug mode for flaky tests**
   ```bash
   npm run e2e:debug
   ```

## 📞 Support

- **Documentation**: `mapmars-main/api/tests/e2e/README.md`
- **Summary**: `mapmars-main/PLAYWRIGHT_TEST_SUMMARY.md`
- **Test Helpers**: `mapmars-main/api/tests/e2e/helpers/`

## 🔗 Useful Links

- [Playwright Documentation](https://playwright.dev)
- [Playwright Best Practices](https://playwright.dev/docs/best-practices)
- [Playwright CI Guide](https://playwright.dev/docs/ci)

---

**Last Updated**: January 2025  
**Version**: 1.0.0



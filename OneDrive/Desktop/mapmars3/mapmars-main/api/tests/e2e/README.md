# Playwright E2E Testing for MAP-HMS

This directory contains comprehensive end-to-end tests for the MAP-HMS API and web interfaces using Playwright.

## Test Structure

### Helpers (`helpers/`)
- `auth.helper.ts` - Authentication utilities and test user credentials
- `database.helper.ts` - Database seeding and reset utilities
- `api.helper.ts` - API request helpers with authentication

### Test Files

1. **00-complete-suite.spec.ts** - Master test suite with health checks
2. **01-authentication.spec.ts** - Login, logout, and session management
3. **02-outpass-workflow.spec.ts** - Complete out-pass lifecycle
4. **03-gate-operations.spec.ts** - Gate entry/exit, offline queue
5. **04-attendance.spec.ts** - Attendance marking and management
6. **05-tickets-checklists.spec.ts** - Support tickets and daily checklists
7. **06-visitors-laundry-sports.spec.ts** - Add-on modules
8. **07-notices-payments.spec.ts** - Notices and payment workflows
9. **08-dashboard-reports.spec.ts** - KPIs, analytics, and exports
10. **09-imports-rooms.spec.ts** - Student imports and room allocation
11. **10-security-observability.spec.ts** - Security features and monitoring

## Running Tests

### Run all tests
```bash
npm run e2e
```

### Run with UI mode
```bash
npm run e2e:ui
```

### Run specific test file
```bash
npx playwright test tests/e2e/01-authentication.spec.ts
```

### Run tests in specific browser
```bash
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
```

### Run in headed mode (see browser)
```bash
npx playwright test --headed
```

### Debug tests
```bash
npx playwright test --debug
```

### Generate test report
```bash
npx playwright show-report test-results/playwright-report
```

## Test Configuration

The `playwright.config.ts` file configures:
- Test timeout (60 seconds)
- Retries (2 on CI, 0 locally)
- Multiple browsers (Chrome, Firefox, Safari)
- Mobile viewports (Pixel 5, iPhone 12)
- Reporter formats (HTML, JSON, JUnit)
- Screenshot and video capture on failure
- Automatic Laravel server startup

## Test Users

All tests use demo credentials from `DemoIndiaSeeder`:

| Role | Email | Password |
|------|-------|----------|
| Super Admin | admin@demo.map.ac.in | demo123 |
| Campus Manager | cm.demo@demo.map.ac.in | demo123 |
| Rector | rector.demo@demo.map.ac.in | demo123 |
| Warden | warden.h1@demo.map.ac.in | demo123 |
| Guard | guard.h1@demo.map.ac.in | demo123 |
| Student | bcole@example.net | demo123 |
| HK Supervisor | hk.super@demo.map.ac.in | demo123 |
| R&M Supervisor | rm.super@demo.map.ac.in | demo123 |

## Test Coverage

### ✅ Completed Test Scenarios

- **Authentication**: Login, logout, role-based access, device management
- **Out-Pass Workflow**: Create, approve, decline, cancel, expiry
- **Gate Operations**: Entry/exit recording, offline queue, emergency exits
- **Attendance**: Session management, marking, leave derivation
- **Tickets**: Creation, assignment, status transitions, comments
- **Checklists**: Daily creation, submission, approval
- **Visitors**: Registration, approval, gate control
- **Laundry**: Request creation, status tracking
- **Sports**: Facility booking, cancellation, conflict prevention
- **Notices**: Creation, targeting, scheduling
- **Payments**: Request creation, Razorpay integration, manual marking
- **Dashboard**: KPI calculation, analytics, trends
- **Reports**: Export functionality, audit logs
- **Imports**: Student/room CSV validation and commit
- **Room Allocation**: Bed assignment, gender enforcement, reallocation
- **Security**: RBAC, tenant isolation, audit logging
- **Observability**: Health checks, monitoring, error tracking

## Best Practices

1. **Before Each Test Run**: Database is reset with fresh demo data
2. **Idempotency**: Tests can run in any order
3. **Isolation**: Each test is independent
4. **Cleanup**: No manual cleanup required
5. **Performance**: Tests target < 1 second for API calls
6. **Screenshots**: Captured automatically on failure
7. **Videos**: Recorded for failed tests only

## Continuous Integration

The test suite is CI-ready with:
- Automatic retries on failure
- Multiple browser testing
- JUnit XML output for CI tools
- JSON results for custom processing
- Screenshot and video artifacts

## Troubleshooting

### Database Connection Issues
```bash
# Ensure database is configured
php artisan migrate:fresh --seed
```

### Port Already in Use
```bash
# Change port in playwright.config.ts or kill existing process
lsof -ti:8001 | xargs kill -9
```

### Test Timeouts
```bash
# Increase timeout in playwright.config.ts
timeout: 120_000
```

### Debug Failing Test
```bash
npx playwright test --debug tests/e2e/01-authentication.spec.ts
```

## Contributing

When adding new tests:
1. Follow existing naming conventions
2. Add to appropriate test file or create new one
3. Update this README with new scenarios
4. Ensure tests are independent and idempotent
5. Add appropriate assertions and error messages

## Test Results

After running tests, view the HTML report:
```bash
npx playwright show-report test-results/playwright-report
```

Results include:
- Pass/fail status for each test
- Execution time
- Screenshots of failures
- Video recordings of failures
- Detailed error messages and stack traces
- Browser console logs

---

**Last Updated**: January 2025
**Test Count**: 150+ test scenarios
**Coverage**: All major modules and workflows



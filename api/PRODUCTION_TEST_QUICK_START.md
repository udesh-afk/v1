# Production Test - Quick Start

## Run Tests (3 Steps)

### 1. Install Dependencies
```bash
cd api
npm install
npx playwright install chromium
```

### 2. Run Tests
```bash
# Simple way (recommended)
./run-production-tests.sh

# OR using npm
npm run test:production

# OR directly with Playwright
npx playwright test tests/e2e/production-user-journey.spec.ts
```

### 3. View Results
```bash
# Open HTML report (best way to view results)
open test-results/production-user-journey/production-test-report-*.html

# OR view screenshots
open test-results/production-user-journey/screenshots/
```

## Custom Credentials

```bash
PRODUCTION_URL=https://admin.mapservices.in \
ADMIN_EMAIL=your@email.com \
ADMIN_PASSWORD=YourPassword \
./run-production-tests.sh
```

## View Browser (Debug Mode)

```bash
HEADED=true ./run-production-tests.sh
```

## What Gets Tested

✅ **12 Pages** tested automatically:
- Dashboard
- Tenant Management (List, View)
- Staff Management (List, Create, Edit)
- Cross-Tenant Views (Campuses, Hostels, Students)
- System Pages (Onboarding, Configuration)

✅ **45+ Features** tested:
- Page loads
- Tables display
- Search works
- Filters work
- Buttons clickable
- Forms functional
- Widgets visible

✅ **Screenshots** captured at each step

✅ **Status Report** generated (JSON, HTML, Markdown)

## Results Location

```
api/test-results/production-user-journey/
├── production-test-report-*.html  ← Open this in browser
├── production-test-report-*.json
├── production-test-report-*.md
└── screenshots/
    ├── 01-login-page.png
    ├── 02-login-form-filled.png
    ├── 03-after-login.png
    └── ... (one per page tested)
```

## Understanding Results

- ✅ **Green** = Working correctly
- ❌ **Red** = Has errors (needs fixing)
- ⚠️ **Yellow** = Warning (minor issues)
- ⏭️ **Gray** = Skipped (optional feature)

## Need Help?

See `PRODUCTION_TESTING_GUIDE.md` for detailed documentation.


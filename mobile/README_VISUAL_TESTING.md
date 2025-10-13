# 📸 Visual E2E Testing - Quick Reference

## One-Line Quick Start

```bash
npm run test:visual
```

## What This Does

Automatically tests **both Student and Staff apps**, captures **50+ screenshots**, and generates a **beautiful HTML report** showing every screen in your mobile apps.

## Available Commands

```bash
# Test both apps (recommended)
npm run test:visual

# Test individual apps
npm run test:visual:student
npm run test:visual:staff

# iOS testing
npm run test:visual:ios
npm run test:visual:student:ios
npm run test:visual:staff:ios

# Just regenerate report
npm run test:report
```

## Prerequisites

1. **Android emulator running** (or iOS simulator for iOS tests)
2. **Node modules installed** (`npm install`)
3. That's it! The script handles the rest.

## What You Get

- ✅ 20+ screenshots of Student App
- ✅ 30+ screenshots of Staff App (Guard, Warden, Laundry)
- ✅ Beautiful HTML report (auto-opens in browser)
- ✅ All screens documented visually
- ✅ Timestamps and metadata

## Output Location

```
mobile/e2e/screenshots/
├── test-report.html  ← Open this!
├── student/          ← Student app screenshots
└── staff/            ← Staff app screenshots
```

## Typical Test Duration

- **Student App:** ~2-3 minutes
- **Staff App:** ~3-4 minutes
- **Total (both):** ~6-8 minutes

## Features Tested

### Student App
- Splash & branding
- Login flow
- Dashboard
- Out-pass management
- Payments
- Notices
- Maintenance
- Profile

### Staff App
- **Guard:** Gate control, QR scanning, visitors
- **Warden:** Attendance, room roster, approvals
- **Laundry:** Request queue, items, status updates
- Profile & settings

## Troubleshooting

**No devices found?**
```bash
# Check devices
adb devices

# Start emulator
emulator -avd Pixel_4_API_30
```

**Tests failing?**
```bash
# Clean and retry
rm -rf e2e/screenshots
npm run test:visual
```

**Need help?**
Read the full guide: [`e2e/VISUAL_TESTING_GUIDE.md`](e2e/VISUAL_TESTING_GUIDE.md)

## Why Use This?

- 📊 Visual documentation of all screens
- 🐛 Catch UI bugs before production
- 🎨 Verify branding consistency
- 📱 Compare changes across versions
- 👥 Share with team/clients
- 🚀 CI/CD ready

---

**Just run: `npm run test:visual` and see the magic!** ✨


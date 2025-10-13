# 🚀 Quick Start - Visual E2E Testing

## Run in 3 Steps

### Step 1: Start Android Emulator
```bash
# List available emulators
emulator -list-avds

# Start one (example)
emulator -avd Pixel_4_API_30 &
```

### Step 2: Run Tests
```bash
cd /Users/paragmasteh/Downloads/MAP/mobile
npm run test:visual
```

### Step 3: View Results
The HTML report will open automatically!

---

## That's It! 🎉

The test will:
1. ✅ Build Student App → Test → Capture 20+ screenshots
2. ✅ Build Staff App → Test → Capture 30+ screenshots  
3. ✅ Generate beautiful HTML report
4. ✅ Open report in your browser

## Expected Output

```
📱 MAP-HMS Mobile Apps - Visual E2E Testing
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ Building student app...
✅ Testing student app... (23 screenshots)
✅ Building staff app...
✅ Testing staff app... (32 screenshots)
✅ Generating HTML report...
🌐 Opening report...

Total: 55 screenshots captured!
```

## Test Individual Apps

```bash
# Student only (faster, ~2 min)
npm run test:visual:student

# Staff only (~3 min)
npm run test:visual:staff
```

## View Report Later

```bash
npm run test:report
# or
open mobile/e2e/screenshots/test-report.html
```

## Troubleshooting

**Emulator not detected?**
```bash
adb devices
# Should show: device
```

**Want to rerun?**
```bash
# Clean and retest
rm -rf e2e/screenshots
npm run test:visual
```

## Full Documentation

- 📚 **Complete Guide:** [`e2e/VISUAL_TESTING_GUIDE.md`](e2e/VISUAL_TESTING_GUIDE.md)
- 🎯 **Quick Reference:** [`README_VISUAL_TESTING.md`](README_VISUAL_TESTING.md)

---

**Just run `npm run test:visual` and enjoy the automated screenshots!** 📸✨


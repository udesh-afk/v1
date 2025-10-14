# Maestro E2E Tests - Quick Start

## Prerequisites

1. **Maestro installed** (auto-installed by run script)
2. **Android emulator running** OR **physical device connected**
3. **APK built**: `cd android && ./gradlew assembleDebug`

## Running Tests

### All Tests (Recommended)
```bash
./run-maestro-tests.sh
```

### Individual Tests
```bash
# Student flows
maestro test maestro/student-login.yaml
maestro test maestro/student-outpass-create.yaml

# Staff flows  
maestro test maestro/staff-login.yaml
maestro test maestro/guard-gate-entry.yaml
maestro test maestro/warden-attendance.yaml
maestro test maestro/rector-outpass-approval.yaml
```

### With Screenshots
```bash
maestro test maestro/student-login.yaml --format html --output report.html
```

### Debug Mode
```bash
maestro test maestro/student-login.yaml --debug
```

## Test Flows

| Flow | Role | Description | Duration |
|------|------|-------------|----------|
| `student-login.yaml` | Student | OTP authentication | ~15s |
| `student-outpass-create.yaml` | Student | Create out-pass request | ~30s |
| `staff-login.yaml` | Staff | Generic staff login | ~15s |
| `guard-gate-entry.yaml` | Guard | Mark gate entry | ~25s |
| `warden-attendance.yaml` | Warden | Room attendance | ~30s |
| `rector-outpass-approval.yaml` | Rector | Approve with step-up OTP | ~35s |

## Environment Variables

```bash
# Set API base URL
export API_BASE_URL=https://staging.maphms.com/api/v1
maestro test maestro/student-login.yaml

# Use local backend
export API_BASE_URL=http://10.0.2.2:8000/api/v1
maestro test maestro/student-login.yaml
```

## Troubleshooting

### Device Not Found
```bash
# Check connected devices
adb devices

# Start emulator
emulator -avd Pixel_3a_API_30_x86
```

### Test Fails on Element Not Found
```bash
# Run in debug mode to see screen state
maestro test maestro/student-login.yaml --debug

# Add delays in YAML
- tapOn: "Submit"
- wait: 2000
- assertVisible: "Success"
```

### App Crashes
```bash
# Check logs
adb logcat | grep -i react

# Rebuild APK
cd android && ./gradlew clean assembleDebug && cd ..
```

## Continuous Integration

### GitHub Actions
```yaml
- name: Run Maestro Tests
  run: |
    curl -fsSL "https://get.maestro.mobile.dev" | bash
    export PATH="$HOME/.maestro/bin:$PATH"
    maestro test maestro/
```

### GitLab CI
```yaml
maestro_tests:
  script:
    - curl -fsSL "https://get.maestro.mobile.dev" | bash
    - export PATH="$HOME/.maestro/bin:$PATH"
    - maestro test maestro/
  artifacts:
    paths:
      - maestro/reports/
```

## Writing New Tests

### Template
```yaml
appId: com.mobile
---
# Test Name
# Description

- launchApp
- assertVisible: "Expected Text"
- tapOn: "Button Text"
- inputText: "test input"
- assertVisible: "Success"
```

### Best Practices
1. **Use flexible selectors**: `"Submit|Save|Confirm"` matches any
2. **Add delays for animations**: `- wait: 1000`
3. **Test happy path first**: Cover core flows
4. **Use descriptive names**: `student-login-success.yaml`
5. **Keep flows focused**: One feature per file

## Reports

After running tests, find reports in:
- **XML**: `maestro/reports/*.xml` (JUnit format)
- **Logs**: `maestro/reports/*.log` (plain text)
- **Screenshots**: `maestro/reports/*.png` (if enabled)

## Resources

- [Maestro Docs](https://maestro.mobile.dev)
- [Maestro CLI Reference](https://maestro.mobile.dev/cli/test)
- [YAML Syntax](https://maestro.mobile.dev/api-reference/commands)
- [Debugging Guide](https://maestro.mobile.dev/getting-started/debugging)


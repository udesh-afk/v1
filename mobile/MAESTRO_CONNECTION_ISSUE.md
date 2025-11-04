# Maestro Connection Issue - Troubleshooting Summary

**Date:** November 4, 2025  
**Device:** RZCY405VAPD  
**Issue:** gRPC connection timeout (DEADLINE_EXCEEDED after 120 seconds)

---

## Problem
Maestro CLI cannot establish gRPC connection to device service on port 7001. The service installs but doesn't respond to connection attempts.

---

## Troubleshooting Steps Attempted

### ✅ Completed:
1. **Device Connection**
   - ✅ Device detected: `RZCY405VAPD device`
   - ✅ Phone unlocked
   - ✅ USB debugging enabled
   - ✅ ADB server restarted

2. **Maestro Packages**
   - ✅ Uninstalled `dev.mobile.maestro` and `dev.mobile.maestro.test`
   - ✅ Packages auto-reinstall when test runs
   - ✅ Verified packages exist on device

3. **Port Forwarding**
   - ✅ Port 7001 forwarded: `adb forward tcp:7001 tcp:7001`
   - ✅ Port shows in forwarding list
   - ⚠️ Port status: `FIN_WAIT1` (connection attempted but failed)

4. **Service Startup**
   - ✅ Broadcast sent: `am broadcast -a maestro.START`
   - ✅ Service start command executed
   - ❌ Service still not responding

5. **Maestro Version**
   - ✅ Version: 2.0.6
   - ✅ CLI installed and working

---

## Error Details

```
io.grpc.StatusRuntimeException: DEADLINE_EXCEEDED: deadline exceeded after 119.97s
at maestro_android.MaestroDriverGrpc$MaestroDriverBlockingStub.deviceInfo
```

**Root Cause:** The Maestro driver service on the device installs but the gRPC service on port 7001 doesn't respond to connection attempts.

---

## Possible Causes

1. **Network/Firewall Issue**
   - Device firewall blocking port 7001
   - Network security policy changed
   - VPN or proxy interfering

2. **Device Settings Changed**
   - Developer options changed
   - Security settings updated
   - App permissions restricted

3. **Maestro Version Compatibility**
   - Device service version mismatch
   - Android OS update broke compatibility

4. **Service Not Auto-Starting**
   - Service installs but doesn't start
   - Requires manual trigger that's not working

---

## Recommended Solutions

### Option 1: Manual Testing (Fastest) ✅
Use the manual testing guide we created:
- **File:** `mobile/QUICK_TEST_GUIDE.md`
- **Time:** ~12 minutes
- **Status:** Ready to use

### Option 2: Maestro Cloud
Try Maestro Cloud instead of local testing:
```bash
maestro login
maestro cloud
```

### Option 3: Check Device Settings
On your phone:
1. Settings → Developer Options
2. Verify USB debugging enabled
3. Check "Revoke USB debugging authorizations"
4. Re-authorize computer when prompted

### Option 4: Try Different Test
Use a test that worked before:
```bash
cd mobile
maestro test maestro/staff-warden-test.yaml
```

### Option 5: Update Maestro
Try updating to latest version:
```bash
curl -Ls "https://get.maestro.mobile.dev" | bash
```

---

## Next Steps

Since Maestro worked extensively on this phone before, something environmental changed. For now:

1. **Use Manual Testing** - `mobile/QUICK_TEST_GUIDE.md` is ready
2. **Document findings** - Test all 5 phases manually
3. **Report back** - Share test results

---

## Status
- **Maestro Connection:** ❌ Failing
- **Manual Testing Guide:** ✅ Ready
- **App Installed:** ✅ Ready
- **Device Connected:** ✅ Ready

**Recommendation:** Proceed with manual testing to validate Warden app enhancements.


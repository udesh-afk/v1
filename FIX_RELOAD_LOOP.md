# 🔧 Fix: App Stuck in Reload Loop

**Issue:** App showing "Reloading..." and stuck

---

## 🔍 Possible Causes

1. **Infinite useEffect Loop**
   - RootNavigator useEffect might be causing re-renders
   - Tenant initialization might be triggering repeatedly

2. **JavaScript Error**
   - Error in code causing app to reload
   - Check Metro bundler console for errors

3. **State Update Loop**
   - State updates causing infinite re-renders
   - Check for circular dependencies

---

## 🔧 Quick Fixes

### Fix 1: Stop Metro and Restart
```powershell
# Stop Metro bundler (Ctrl+C)
# Then restart:
cd mobile
npm start -- --reset-cache
```

### Fix 2: Check Console for Errors
- Open Metro bundler terminal
- Look for red error messages
- Share the error if you see one

### Fix 3: Clear App Data
```powershell
adb shell pm clear com.mapmars.hmsstudent
```

### Fix 4: Check for Infinite Loop
The RootNavigator has useEffect that might be causing issues:
- `useEffect(() => { loadStoredAuth(); }, [])` - Should run once
- `useEffect(() => { ... }, [selectedTenant])` - Might trigger loop

---

## 🐛 Most Likely Issue

**Tenant initialization loop:**
- `setSelectedTenant` in useEffect
- This triggers useEffect again
- Causes infinite loop

**Fix:** Add proper dependency checks

---

**Status:** 🔍 Investigating  
**Next:** Check Metro console for errors






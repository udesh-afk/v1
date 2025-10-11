# Wizard Navigation Issue - Diagnosis & Fix

**Date:** October 11, 2025  
**Issue:** User can't proceed to next step after filling data in wizard

---

## 🔍 What Playwright Tests Revealed

###  **Finding #1: Authentication Works Manually But Not in Tests**
- Playwright cannot automate Filament login (Livewire timing issues)
- But YOU can login manually - so let's focus on the wizard navigation issue

### **Finding #2: Wizard Redirects When Not Authenticated**
- `/admin/onboarding-wizard` redirects to `/admin/login` if no auth session
- This is correct behavior

---

## 🐛 **Likely Root Cause of Navigation Issue**

Based on code review, here's what's probably blocking navigation:

### **Issue: Missing Required Fields**

The wizard has `->skippable(false)` which means **ALL required fields must be filled** before you can click "Next".

**Step 1 Required Fields (ALL must be filled):**
```
✅ College Name
✅ Rector Name
✅ Rector Phone (must be 10 digits: 9876543210)
✅ Street Address
✅ City
✅ State  
✅ Pincode (must be 6 digits: 400001)
✅ Contact Person Name
✅ Contact Phone (10 digits)
✅ Contact Email
```

**If ANY of these is missing or invalid, the Next button will be disabled!**

---

## 🔧 **Manual Debugging Steps**

While logged in as Super Admin, on the wizard page:

### 1. Open Browser Developer Tools (F12)

### 2. Check Console Tab
Look for:
- ❌ JavaScript errors (red text)
- ❌ Livewire errors
- ❌ Failed network requests

### 3. Check Network Tab
- Filter by "XHR" or "Fetch"
- Look for failed requests (red)
- Check if Livewire updates are working

### 4. Inspect the Next Button
- Right-click the "Next" button
- Select "Inspect Element"
- Check if it has `disabled` attribute
- Check for any `aria-disabled="true"`

### 5. Check Form Validation
- Fill ONE field at a time
- After each field, check if validation errors appear below it
- Red text = validation error

---

## ✅ **Quick Fix Test**

Try filling Step 1 with this EXACT data (validated format):

```
College Name: Ashoka University
[Logo upload: SKIP for now]

Rector Name: Dr. Malabika Sarkar  
Rector Phone: 9876543210  ← MUST start with 6-9, exactly 10 digits

Street Address: Plot No 2 Rajiv Gandhi Education City
City: Sonipat
State: Haryana
Pincode: 131029  ← Exactly 6 digits
Country: India (should be pre-filled)

Contact Person Name: Registrar Office
Contact Mobile: 9876543211  ← MUST start with 6-9, exactly 10 digits
Contact Email: registrar@ashoka.edu.in

Add-ons: (check any you want)
☑ Security Module
☑ Sports Module
☑ Laundry Module
```

**Then:**
- Look for "Next" button at bottom or top-right
- If still disabled, check browser console for errors

---

## 🚨 **Most Common Issues**

### **Issue #1: Phone Validation**
```
❌ WRONG: 1234567890  (starts with 1)
❌ WRONG: 98765  (only 5 digits)
✅ CORRECT: 9876543210  (starts with 6-9, exactly 10 digits)
```

### **Issue #2: Pincode Validation**
```
❌ WRONG: 12345  (only 5 digits)
❌ WRONG: 1234567  (7 digits)
✅ CORRECT: 131029  (exactly 6 digits)
```

### **Issue #3: Missing Required Fields**
Even if not marked with *, some fields might be required. Fill ALL fields in Step 1.

### **Issue #4: Livewire Not Loaded**
- Check if JavaScript is enabled
- Check if `/livewire/livewire.js` loaded (Network tab)
- Try hard refresh: Cmd+Shift+R (Mac) or Ctrl+Shift+F5 (Windows)

---

## 🔍 **What to Check in Browser Console**

Open Console (F12) and look for these errors:

### **Livewire Errors:**
```
Livewire: Cannot find component
Livewire: Property [wizard] not found
```

### **Validation Errors:**
```
The wizard.tenant.rector phone field is required
The wizard.tenant.address.pincode must be 6 digits
```

###  **Network Errors:**
```
POST /livewire/update - 500 Internal Server Error
GET /css/filament/... - 404 Not Found
```

---

## 💡 **Alternative: Test Without Playwright**

Since Playwright is having auth issues with Livewire, let's do manual browser testing:

### **Step-by-Step Manual Test:**

1. ✅ Login at: `http://localhost:8000/admin/login`
2. ✅ Navigate to: `http://localhost:8000/admin/onboarding-wizard`
3. ✅ Open Developer Tools (F12) → Console tab
4. ✅ Fill Step 1 with the validated data above
5. ✅ Watch Console for any errors
6. ✅ Check if "Next" button is enabled (not grayed out)
7. ✅ Click "Next"
8. ✅ Report back what you see:
   - Does it move to Step 2?
   - Any errors in console?
   - Is Next button still disabled?

---

## 🎯 **Expected Behavior**

**If everything works correctly:**
1. Fill all required Step 1 fields
2. "Next" button becomes enabled (clickable, not grayed out)
3. Click "Next"
4. Wizard advances to Step 2 (Campus Details)
5. You see "Campus Name" field
6. Progress indicator shows "Step 2 of 6"

**If navigation is broken:**
1. Fill all fields
2. "Next" button stays disabled OR
3. Click "Next" but nothing happens OR
4. See JavaScript error in console

---

## 📸 **What I Need From You**

Please manually test and send me:

1. **Screenshot of Step 1** after filling all fields
2. **Screenshot of browser console** (F12 → Console tab)
3. **Tell me:**
   - Is "Next" button visible?
   - Is it enabled or disabled (grayed out)?
   - Any errors in console?
   - What happens when you click it?

This will help me pinpoint the exact issue!

---

## 🔧 **Suspected Issues & Fixes**

### **Suspicion #1: Validation Blocking Navigation**
**Fix:** Ensure ALL required fields filled with correct format

### **Suspicion #2: JavaScript Error**
**Fix:** Check console, might need to clear cache

### **Suspicion #3: Livewire State Issue**
**Fix:** Click "Save Progress" first, then try "Next"

### **Suspicion #4: Missing Wizard Navigation UI**
**Fix:** Filament might not be rendering Next/Previous buttons - would need code fix

---

**Try the manual test above and report back what you find!** 🔍



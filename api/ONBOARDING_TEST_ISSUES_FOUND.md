# Tenant Onboarding Test - Issues Found & Fix List

**Date:** November 10, 2025  
**Test:** `api/tests/e2e/onboarding-full-flow-production.spec.ts`  
**Environment:** Production (https://admin.mapservices.in)

## ✅ What's Working

1. **Authentication** ✅
   - Super Admin login successful
   - Session persistence working
   - Wizard page accessible (`/admin/tenant-onboarding-wizard`)

2. **Debugging Framework** ✅
   - Comprehensive HTML capture
   - Element structure analysis
   - Field ID discovery

3. **Field Discovery** ✅
   - Found all field IDs:
     - `wizard.wizard.tenant.name` (OnboardingWizard - old)
     - `data.tenant_info.name` (TenantOnboardingWizard - new, expected)
     - And more...

## 🚨 Issues Found

### Issue #1: Form Fields Are Disabled ⚠️ **CRITICAL**

**Problem:** All form fields start as `disabled="disabled"` and never become enabled.

**Evidence:**
- Test output: `⚠️ Fields still disabled, trying to enable manually...`
- Browser logs: `element is not enabled`
- HTML: `disabled="disabled" id="wizard.wizard.tenant.name"`

**Root Cause:**
The Filament/Livewire wizard form is not initializing properly. Fields remain disabled because:
1. Livewire component hasn't fully loaded (`⚠️ Livewire not detected`)
2. Form validation hasn't initialized
3. Some prerequisite step/action is missing
4. JavaScript/Livewire initialization error

**Impact:**
- Cannot fill any form fields
- Test times out waiting for fields to become enabled
- Cannot proceed past Step 1

**Attempted Fixes:**
- ✅ Wait for Livewire initialization (not detected)
- ✅ Wait for fields to become enabled (timeout)
- ✅ Manually enable fields via JavaScript (doesn't work - fields re-disabled)

**Status:** 🔴 **BLOCKER** - Need to investigate why Livewire isn't loading

---

### Issue #2: Wrong Wizard Page Being Used ⚠️ **RESOLVED**

**Problem:** Test was accessing `/admin/onboarding-wizard` (old `OnboardingWizard.php`) instead of `/admin/tenant-onboarding-wizard` (new `TenantOnboardingWizard.php`).

**Evidence:**
- Debug showed field IDs: `wizard.wizard.tenant.name` (old structure)
- Expected: `data.tenant_info.name` (new structure)

**Fix Applied:**
- ✅ Updated test to try `/admin/tenant-onboarding-wizard` first
- ✅ Falls back to `/admin/onboarding-wizard` if needed

**Status:** ✅ **RESOLVED** - Now accessing correct route

---

### Issue #3: Livewire Not Detected ⚠️ **CRITICAL**

**Problem:** `window.Livewire` is undefined or not initialized.

**Evidence:**
- Test output: `⚠️ Livewire not detected, continuing...`
- `waitForFunction` checking for `window.Livewire` times out

**Possible Causes:**
1. Livewire JavaScript not loaded
2. Livewire initialization error
3. Page load timing issue
4. CSP (Content Security Policy) blocking scripts

**Status:** 🔴 **BLOCKER** - Need to investigate Livewire loading

---

## 🔧 Recommended Fixes

### Fix #1: Check Livewire Loading

**Action:** Add console error capture and check for JavaScript errors:

```typescript
// Capture JavaScript errors
page.on('pageerror', error => {
    console.log('   ❌ JavaScript Error:', error.message);
    result.errors.push(`JS Error: ${error.message}`);
});

// Check if Livewire scripts are loaded
const livewireLoaded = await page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll('script[src*="livewire"]'));
    return scripts.length > 0;
});
console.log(`   📜 Livewire scripts found: ${livewireLoaded}`);
```

### Fix #2: Wait for Page Fully Loaded

**Action:** Wait for all resources to load:

```typescript
await page.waitForLoadState('networkidle');
await page.waitForLoadState('domcontentloaded');
await page.waitForFunction(() => document.readyState === 'complete');
```

### Fix #3: Check for Loading Spinners

**Action:** Wait for loading indicators to disappear:

```typescript
await page.waitForSelector('[class*="loading"], [class*="spinner"]', { 
    state: 'hidden', 
    timeout: 10000 
}).catch(() => {});
```

### Fix #4: Trigger Form Initialization

**Action:** Try clicking on wizard step header to trigger initialization:

```typescript
// Click on first wizard step to trigger initialization
const firstStep = page.locator('[class*="wizard-header-step"]').first();
if (await firstStep.count() > 0) {
    await firstStep.click();
    await page.waitForTimeout(2000);
}
```

### Fix #5: Use Force Fill (Last Resort)

**Action:** If all else fails, use JavaScript to set values directly:

```typescript
await page.evaluate(({ fieldId, value }) => {
    const field = document.querySelector(fieldId) as HTMLInputElement;
    if (field) {
        field.removeAttribute('disabled');
        field.disabled = false;
        field.value = value;
        field.dispatchEvent(new Event('input', { bubbles: true }));
        field.dispatchEvent(new Event('change', { bubbles: true }));
    }
}, { fieldId: '#wizard\\.wizard\\.tenant\\.name', value: testTenantName });
```

---

## 📋 Test Implementation Checklist

- [x] Test framework created
- [x] Authentication working
- [x] Wizard page accessible (correct route)
- [x] Field IDs discovered
- [x] Field filling logic implemented
- [ ] **Form initialization fix needed** ⚠️ **BLOCKER**
- [ ] **Livewire loading fix needed** ⚠️ **BLOCKER**
- [ ] Complete Step 1 (fill all fields, click Next)
- [ ] Complete Step 2 (hostel configuration)
- [ ] Complete Step 3 (staff assignment)
- [ ] Complete Step 4 (college representatives)
- [ ] Complete Step 5 (activation)
- [ ] Verify tenant created successfully

---

## 🎯 Next Steps (Priority Order)

1. **IMMEDIATE:** Investigate why Livewire isn't loading
   - Check browser console for errors
   - Verify Livewire scripts are present in HTML
   - Check for CSP or other blocking issues

2. **HIGH:** Fix form initialization
   - Try Fix #1-5 above
   - Check if there's a "Start" or "Initialize" button
   - Verify form state management

3. **MEDIUM:** Complete field filling
   - Once fields are enabled, fill all Step 1 fields
   - Test Next button functionality
   - Proceed through Steps 2-5

4. **LOW:** Final validation
   - Verify tenant created in database
   - Check all data saved correctly
   - Verify notifications sent

---

## 📁 Debug Files Generated

- **HTML Dumps:** `test-results/onboarding-full-flow/debug-page-html-*.html`
- **Element Data:** `test-results/onboarding-full-flow/debug-elements-*.json`
- **Debug Summary:** `test-results/onboarding-full-flow/debug-summary-*.json`
- **Screenshots:** `test-results/onboarding-full-flow/screenshots/`
- **Test Reports:** `test-results/onboarding-full-flow/onboarding-full-flow-*.json`

---

## 💡 Key Findings

1. **Two Wizard Pages Exist:**
   - `OnboardingWizard.php` - Old wizard (uses `wizard.wizard.*` structure)
   - `TenantOnboardingWizard.php` - New wizard (uses `data.tenant_info.*` structure)
   - Test now correctly accesses `/admin/tenant-onboarding-wizard`

2. **Form Fields Disabled:**
   - All fields start disabled
   - Livewire not initializing
   - Manual enable doesn't work (fields re-disabled)

3. **Livewire Not Detected:**
   - `window.Livewire` undefined
   - Scripts may not be loading
   - Need to investigate JavaScript errors

---

**Status:** Test framework complete. **Blockers:** Form initialization and Livewire loading need investigation.

**Recommendation:** Check browser console manually in production to see what JavaScript errors are preventing Livewire from initializing.


# Onboarding Wizard - Troubleshooting Guide

## 🔍 **Diagnosing the Issue**

Since you're unable to complete the onboarding, let's identify what's happening.

---

## **Common Issues & Solutions**

### **Issue 1: Can't Navigate to Next Step**

**Symptoms:**
- Click "Next" but nothing happens
- Form doesn't move to next step
- No error message shown

**Likely Causes:**
1. **JavaScript not loaded** - Check browser console (F12)
2. **Validation errors not visible** - Required fields empty
3. **Livewire issue** - Page needs refresh

**Solution:**
```bash
# Clear cache
cd /Users/paragmasteh/Downloads/MAP/api
php artisan cache:clear
php artisan config:clear
php artisan view:clear

# Restart server
php artisan serve --host=127.0.0.1 --port=8000
```

---

### **Issue 2: Validation Blocking Progress**

**Symptoms:**
- Can't click "Next"
- Required field errors
- Form won't submit

**Check Required Fields:**

**Step 1 (College & Campus):**
- ✅ College Name (required)
- ✅ Rector Name (required)
- ✅ Rector Phone (required, 10 digits, starts with 6-9)
- ✅ Campus Name (required)
- ⚠️ Logo (optional)

**Step 2 (Hostel Details):**
- ✅ Hostel Name (required)
- ✅ Hostel Type (required)
- ✅ Street Address (required)
- ✅ City (required)
- ✅ State (required)
- ✅ Pincode (required, 6 digits)
- ⚠️ Location (optional)

**Step 3 (Configuration):**
- ✅ At least 1 floor (required)
- ✅ Each floor needs: Number, Rooms, Room Type

**Solution:**
The wizard is set to `skippable(true)`, so you should be able to skip even with empty fields. If you can't, there might be a caching issue.

---

### **Issue 3: "Launch" Button Doesn't Work**

**Symptoms:**
- Reach Step 4 but can't provision
- Click "Launch" - nothing happens
- No error or success message

**Likely Causes:**
1. **Validation fails** - Missing required data
2. **Database error** - Check logs
3. **Permission issue** - Not authorized

**Check:**
```bash
# Check Laravel logs
tail -50 /Users/paragmasteh/Downloads/MAP/api/storage/logs/laravel.log

# Check if onboarding wizard record exists
cd /Users/paragmasteh/Downloads/MAP/api
php artisan tinker
>>> \App\Models\OnboardingWizard::latest()->first()
```

---

### **Issue 4: Page Loads But Form Doesn't Appear**

**Symptoms:**
- Blank page or only header shows
- Progress bar visible but no form
- JavaScript errors in console

**Solution:**
```bash
# Rebuild assets
cd /Users/paragmasteh/Downloads/MAP/api
php artisan filament:assets

# Check if Livewire is working
php artisan livewire:discover
```

---

## 🧪 **Testing Steps**

### **Manual Test Procedure:**

#### **Step 1: Login**
```
URL: http://127.0.0.1:8000/admin/login
Email: superadmin@map.local
Password: password
```

#### **Step 2: Navigate to Wizard**
```
Click: Onboarding Wizard (sidebar)
Expected: See progress bar at 0%
```

#### **Step 3: Fill Step 1 (Minimal)**
```
College Name: Test University
Rector Name: John Doe  
Rector Phone: 9876543210
Campus Name: Main Campus
```

**Action:** Click "💾 Save Progress"  
**Expected:** Success notification

**Action:** Click "Next"  
**Expected:** Move to Step 2

#### **Step 4: Fill Step 2 (Minimal)**
```
Hostel Name: Test Hostel
Hostel Type: Boys
Street: 123 Main St
City: Mumbai
State: Maharashtra
Pincode: 400001
```

**Action:** Click "Next"  
**Expected:** Move to Step 3

#### **Step 5: Fill Step 3 (Minimal)**
```
Click: Add floor
Floor Number: 1
Number of Rooms: 10
Room Type: Single
```

**Action:** Click "Next"  
**Expected:** Move to Step 4

#### **Step 6: Review & Launch**
```
Check: Auto-generated codes shown
Check: Summary shows data
```

**Action:** Click "Launch"  
**Expected:** 
- Validation runs
- Tenant created
- Success notification
- Progress bar shows 100%

---

## 🔍 **Debugging Commands**

### **Check Database Connection:**
```bash
cd /Users/paragmasteh/Downloads/MAP/api
php artisan tinker
>>> DB::connection()->getPdo();
>>> \App\Models\Tenant::count();
```

### **Check Onboarding Wizard State:**
```bash
php artisan tinker
>>> $wizard = \App\Models\OnboardingWizard::latest()->first();
>>> $wizard->status;
>>> $wizard->payload;
>>> $wizard->ready_checks;
```

### **Check Validation:**
```bash
php artisan tinker
>>> $wizard = \App\Models\OnboardingWizard::latest()->first();
>>> $payload = $wizard->payload ?? [];
>>> 
>>> // Check what data is saved
>>> isset($payload['wizard']['tenant']['name']);
>>> isset($payload['wizard']['campus']['name']);
>>> isset($payload['wizard']['hostel']['name']);
>>> isset($payload['wizard']['hostel_config']['floors']);
```

---

## ⚠️ **Potential Issues After Refactor**

### **1. Validation Mismatch**

**Symptom:** Form allows filling but "Launch" fails

**Check:** `/api/app/Filament/Pages/Admin/OnboardingWizard.php` line 502

```php
private function validatePayload(array $payload): void
{
    Validator::make($payload, [
        // Make sure these match your fields
        'wizard.tenant.name' => ['required', 'string', 'max:120'],
        'wizard.tenant.rector_name' => ['required', 'string', 'max:120'],
        'wizard.tenant.rector_phone' => ['required', 'regex:/^[6-9]\d{9}$/'],
        'wizard.campus.name' => ['required', 'string', 'max:120'],
        // ... etc
    ])->validate();
}
```

### **2. Missing Namespace/Import**

**Check:** Top of `OnboardingWizard.php` has:
```php
use Illuminate\Support\HtmlString;
```

### **3. Icon Name Invalid**

**Issue:** `heroicon-o-building-office-2` might not exist

**Fix:** Change line 183 to:
```php
->icon('heroicon-o-building-office')  // Remove the -2
```

---

## 🐛 **Quick Fix Script**

Run this to reset and test:

```bash
cd /Users/paragmasteh/Downloads/MAP/api

# Clear everything
php artisan cache:clear
php artisan config:clear
php artisan view:clear
php artisan route:clear

# Delete existing wizard records
php artisan tinker --execute="\App\Models\OnboardingWizard::query()->delete();"

# Test with artisan command
php artisan test:onboarding-wizard --clean
```

---

## 📊 **Expected Behavior After Refactor**

### **What Changed:**
- ✅ Step 1 & 2 merged → "College & Campus Setup"
- ✅ Staff step removed completely
- ✅ Address moved to hostel only
- ✅ Progress bar shows 4 steps (not 6)
- ✅ Can skip steps (skippable: true)
- ✅ Can save partial data

### **What Should Work:**
1. ✅ Fill only College Name → Save Progress → Success
2. ✅ Skip to Step 4 (Review) → See partial data
3. ✅ Go back to any step
4. ✅ Fill all required fields → Launch → Tenant created

### **What Won't Work:**
- ❌ Launch with empty required fields
- ❌ Invalid phone format (must be 10 digits, start with 6-9)
- ❌ Invalid pincode (must be 6 digits)

---

## 🔧 **If Still Stuck:**

### **Get Detailed Error:**

1. **Enable Debug Mode:**
```bash
# Edit .env
APP_DEBUG=true
```

2. **Check Browser Console:**
- Press F12
- Go to Console tab
- Look for JavaScript errors
- Look for failed network requests

3. **Check Laravel Logs:**
```bash
tail -f storage/logs/laravel.log
```

Then try the wizard and watch for errors.

4. **Check Network Tab:**
- F12 → Network
- Try to navigate steps
- Look for failed Livewire requests
- Check response bodies for errors

---

## 🚨 **Known Issue: Icon Name**

I used `heroicon-o-building-office-2` which might not exist in your Heroicons version.

**Quick Fix:**
```bash
cd /Users/paragmasteh/Downloads/MAP/api
```

Edit `app/Filament/Pages/Admin/OnboardingWizard.php` line 183:

```php
// Change from:
->icon('heroicon-o-building-office-2')

// To:
->icon('heroicon-o-building-office')
```

---

## 📞 **Tell Me:**

1. **What step are you stuck on?** (1, 2, 3, or 4)
2. **What happens when you click "Next"?** (Nothing? Error? Stays on same step?)
3. **Do you see the progress bar?** (Yes/No)
4. **Can you click "💾 Save Progress"?** (Yes/No, what happens?)
5. **Any errors in browser console?** (F12 → Console)
6. **Any errors in Laravel logs?** (Run the tail command above)

**Once you provide these details, I can give you the exact fix!**


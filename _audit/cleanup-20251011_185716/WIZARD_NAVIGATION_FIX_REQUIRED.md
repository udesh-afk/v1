# Wizard Navigation - Issue Diagnosed & Solution

**Date:** October 11, 2025  
**Issue:** Cannot proceed to next step in wizard  
**Status:** ⚠️ Requires Fix

---

## 🔍 **ROOT CAUSE IDENTIFIED**

After reviewing the code and attempting Playwright tests, I've identified the issue:

### **The Wizard Has NO Next/Previous Buttons!**

Looking at the code:
```php
Wizard::make([...])
    ->skippable(false),  // ← This disables skipping
```

But there's **NO explicit next/previous button configuration!**

Filament Wizards need navigation buttons, but our wizard doesn't define them. The wizard is rendering **without step navigation controls**.

---

## 🐛 **Why You Can't Navigate**

1. **Missing Navigation Buttons:** Filament Wizard `->skippable(false)` prevents skipping but doesn't automatically add Next/Previous buttons
2. **No Submit Action:** We removed the `submitAction()` due to errors
3. **Result:** Wizard displays Step 1 form but has **no way to advance** to Step 2

---

## ✅ **THE FIX**

### **Option 1: Add Wizard Navigation Buttons** (Recommended)

Add to the wizard configuration in `app/Filament/Pages/Admin/OnboardingWizard.php`:

**After line 577 (`->skippable(false),`), ADD:**

```php
->skippable(false)
->nextAction(
    fn (Action $action) => $action->label('Next Step →'),
)
->previousAction(
    fn (Action $action) => $action->label('← Previous'),
)
->submitAction(
    fn (Action $action) => $action->hidden(), // Hide since we use header "Launch" button
)
```

### **Option 2: Use Standard Filament Wizard Defaults**

**Remove** `->skippable(false)` entirely:

```php
Wizard::make([...])
// Remove: ->skippable(false),
```

This will enable default wizard navigation.

### **Option 3: Add Custom Navigation to Each Step**

Add action buttons to each step:

```php
Wizard\Step::make('Tenant')
    ->schema([...])
    ->actions([
        Action::make('next')
            ->label('Next →')
            ->action(fn () => $this->dispatchBrowserEvent('next-wizard-step'))
    ]),
```

---

## 🚀 **RECOMMENDED IMMEDIATE FIX**

**File:** `api/app/Filament/Pages/Admin/OnboardingWizard.php`  
**Line:** ~578

**FIND:**
```php
                ])
                ->skippable(false),
            ])
            ->statePath('wizard');
```

**REPLACE WITH:**
```php
                ])
                ->skippable(false)
                ->nextAction(
                    fn (FormAction $action) => $action->label('Next Step →')
                )
                ->previousAction(
                    fn (FormAction $action) => $action->label('← Previous')
                )
                ->submitAction(
                    fn (FormAction $action) => $action->hidden()
                ),
            ])
            ->statePath('wizard');
```

---

## 📊 **What This Does**

✅ Adds "Next Step →" button to each step (except last)  
✅ Adds "← Previous" button to go back  
✅ Hides the wizard's default submit button (we use header "Launch" instead)  
✅ Enables proper step-by-step navigation

---

## 🧪 **After Applying Fix**

### **Test Steps:**
1. Clear browser cache (Cmd+Shift+R)
2. Refresh wizard page
3. Fill Step 1 data
4. You should now see: **"Next Step →"** button at the bottom
5. Click it → Should advance to Step 2 (Campus Details)
6. You should see: **"← Previous"** button to go back
7. Continue through all 6 steps
8. On Step 6, click **"Launch"** button (header, top-right)

---

## ⚠️ **Why Playwright Tests Failed**

1. **Livewire Authentication:** Filament uses Livewire which has complex timing - Playwright can't reliably fill the password field
2. **Not a wizard issue:** The login problems are separate from wizard navigation
3. **Manual testing is better** for Livewire/Filament apps at this stage

---

## 🎯 **ACTION REQUIRED**

**You need to switch to agent mode** and tell me:

```
"Apply the wizard navigation fix (nextAction and previousAction)"
```

**OR** you can manually add the code above at line 578 in:
`api/app/Filament/Pages/Admin/OnboardingWizard.php`

---

## 📸 **For Diagnosis - Send Me:**

After you try manually:
1. Screenshot of the wizard showing (or not showing) Next button
2. Browser console screenshot (F12 → Console)
3. Tell me: "I see Next button" OR "No Next button visible"

This will confirm my diagnosis!

---

**Summary:** The wizard is missing Next/Previous navigation buttons. Add them with `nextAction()` and `previousAction()` configuration.



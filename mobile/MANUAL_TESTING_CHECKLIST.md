# Manual Testing Checklist - Phase 4 Changes

## Quick Start Testing

### 1. Start Metro Bundler
```bash
cd mobile
npm start
```

### 2. Run on Device/Emulator
```bash
# Android Student App
npm run android:student

# Android Staff App  
npm run android:staff

# iOS
npm run ios
```

---

## ✅ Phase 4 Testing Checklist

### 🔍 **1. Build & Launch Tests**

- [ ] **App builds successfully** (no build errors)
- [ ] **App launches without crashes**
- [ ] **Metro bundler connects successfully**
- [ ] **No red screen errors on launch**
- [ ] **Navigation initializes correctly**

---

### 📝 **2. Form Validation Tests**

#### Gate Pass Form (`GatePassScreen`)
- [ ] Open Gate Pass screen
- [ ] Tap "New" button → Modal opens
- [ ] Try submitting with empty purpose → **Should show: "Purpose is required"**
- [ ] Select past date → **Should show: "Departure date/time must be in the future"**
- [ ] Select return date before departure → **Should show: "Expected return date/time must be after departure date/time"**
- [ ] Fill all fields correctly → **Should submit successfully with haptic feedback**

#### Leave Form (`LeaveFormScreen`)
- [ ] Navigate to Leave Preview → Tap "New Leave"
- [ ] Try submitting empty reason → **Should show: "Reason for leave is required"**
- [ ] Enter reason < 10 chars → **Should show: "Reason for leave must be at least 10 characters"**
- [ ] Select to_date before from_date → **Should show: "End date must be after start date"**
- [ ] Select past from_date → **Should show: "From date must be a future date"**
- [ ] Enter invalid phone (not 10 digits) → **Should show: "Phone number must be 10 digits"**
- [ ] Fill all fields correctly → **Should submit successfully**

#### Sick Leave Form (`SickLeaveFormScreen`)
- [ ] Navigate to Sick Leave Preview → Tap "New Sick Leave"
- [ ] Try submitting empty illness → **Should show: "Illness is required"**
- [ ] Try submitting empty details → **Should show: "Illness details is required"**
- [ ] Enter details < 20 chars → **Should show: "Illness details must be at least 20 characters"**
- [ ] Fill all fields correctly → **Should submit successfully**

#### Guest Entry Form (`GuestEntryFormScreen`)
- [ ] Navigate to Guest Entry Preview → Tap "New Guest Entry"
- [ ] Try submitting empty primary contact → **Should show: "Phone number is required"**
- [ ] Enter invalid phone → **Should show: "Phone number must be 10 digits"**
- [ ] Try submitting empty guest name → **Should show: "Guest 1 name is required"**
- [ ] Enter invalid Aadhar (not 12 digits) → **Should show: "Aadhar number must be 12 digits"**
- [ ] Select check-out before check-in → **Should show: "Check-out time must be after check-in time"**
- [ ] Fill all fields correctly → **Should submit successfully**

#### Room Change Form (`RoomChangeFormScreen`)
- [ ] Navigate to Room Change Preview → Tap "New Room Change"
- [ ] Try submitting empty description → **Should show: "Description is required"**
- [ ] Enter description < 20 chars → **Should show: "Description must be at least 20 characters"**
- [ ] Select past date → **Should show: "Date required must be a future date"**
- [ ] Fill all fields correctly → **Should submit successfully**

#### Laundry Request Form (`LaundryRequestScreen`)
- [ ] Navigate to Laundry Request screen
- [ ] Tap "New" button → Modal opens
- [ ] Try submitting with no items → **Should show: "Please add at least one item"**
- [ ] Add items but set weight = 0 → **Should show: "Please enter the total weight (must be greater than 0)"**
- [ ] Set weight > 50 kg → **Should show: "Total weight cannot exceed 50 kg"**
- [ ] Fill all fields correctly → **Should submit successfully**

#### Tickets Form (`TicketsScreen`)
- [ ] Navigate to Tickets screen
- [ ] Tap "New" button → Modal opens
- [ ] Try submitting empty title → **Should show: "Title is required"**
- [ ] Try submitting empty issue → **Should show: "Issue is required"**
- [ ] Try submitting empty description → **Should show: "Description is required"**
- [ ] Enter description < 20 chars → **Should show: "Description must be at least 20 characters"**
- [ ] Try submitting without request type → **Should show: "Please select a request type"**
- [ ] Fill all fields correctly → **Should submit successfully**

#### Complaints Form (`ComplaintsScreen`)
- [ ] Navigate to Complaints screen
- [ ] Tap "New" button → Modal opens
- [ ] Try submitting without category → **Should show: "Please select a category"**
- [ ] Try submitting empty description → **Should show: "Description is required"**
- [ ] Enter description < 20 chars → **Should show: "Description must be at least 20 characters"**
- [ ] Fill all fields correctly → **Should submit successfully**

---

### 🧹 **3. Input Sanitization Tests**

- [ ] **Text Input**: Enter "  Hello World  " → On submit, should be trimmed to "Hello World"
- [ ] **Phone Number**: Enter "123-456-7890" → On submit, should be cleaned to "1234567890"
- [ ] **ID Number**: Enter "1234 5678 9012" → On submit, should be cleaned to "123456789012"

---

### ♿ **4. Accessibility Tests**

#### Screen Reader (Enable VoiceOver/TalkBack)
- [ ] **Dashboard**: Navigate with screen reader → All 11 service cards should announce labels
- [ ] **Gate Pass**: All buttons should announce purpose ("Back", "Show QR Code", "Create new gate pass")
- [ ] **Leave Form**: All inputs should announce labels ("Reason for leave", "From date", etc.)
- [ ] **Date Pickers**: Should announce current date and hint ("Double tap to select from date")
- [ ] **Submit Buttons**: Should announce state ("Submit leave request" or "Submitting request")

#### Visual Accessibility
- [ ] **Touch Targets**: All buttons should be at least 44x44 pixels
- [ ] **Color Contrast**: Text should be readable on all backgrounds
- [ ] **Focus Indicators**: All interactive elements should show focus when selected

---

### ⚡ **5. Performance Tests**

#### Lazy Loading
- [ ] Navigate to Gate Pass screen → **Should show loading indicator briefly**
- [ ] Navigate to Complaints screen → **Should show loading indicator briefly**
- [ ] Navigate to Tickets screen → **Should show loading indicator briefly**
- [ ] Navigate back and forth → **Subsequent navigations should be faster (cached)**

#### Memoization
- [ ] Navigate to Dashboard → **Greeting should not recalculate on re-render**
- [ ] Pull to refresh → **Should not cause unnecessary re-renders**
- [ ] Navigate between tabs → **Should maintain state efficiently**

#### General Performance
- [ ] **App startup**: Should complete within 3 seconds
- [ ] **Screen transitions**: Should be smooth (60fps, no lag)
- [ ] **List scrolling**: Should be smooth, no jank
- [ ] **Memory usage**: Should remain stable after extended use

---

### 🚨 **6. Error Handling Tests**

- [ ] **Network Off**: Turn off WiFi/data → Navigate to any screen → **Should show appropriate error message**
- [ ] **Invalid Form Data**: Submit form with validation errors → **Should show validation error, not API error**
- [ ] **API Error**: Submit valid form but API fails → **Should show API error message**
- [ ] **Retry Button**: On error screen, tap retry → **Should retry the operation**

---

### 📳 **7. Haptic Feedback Tests**

- [ ] **Success**: Submit form successfully → **Should feel success haptic**
- [ ] **Error**: Submit form with validation error → **Should feel error haptic**
- [ ] **Button Press**: Tap any button → **Should feel button press haptic**

---

### 🎨 **8. UI/UX Tests**

- [ ] **Theme Colors**: All screens use primary color `#1E56D9` (blue, not orange)
- [ ] **Border Radius**: All cards use rounded corners (xl: 24px)
- [ ] **Spacing**: All spacing uses theme values (consistent padding/margins)
- [ ] **Typography**: All text uses theme font sizes and weights
- [ ] **Shadows**: All cards have proper shadows from theme

---

## 📊 Test Results Summary

### Passed: ___ / 50
### Failed: ___ / 50
### Notes: ___

---

## 🐛 Issues Found

### Critical Issues
- None

### Minor Issues
- None

### Warnings
- TypeScript type definition warnings (non-blocking)
- ESLint unused variable warnings (non-blocking)

---

## ✅ Sign-Off

- [ ] All form validation tests passed
- [ ] All accessibility tests passed
- [ ] All performance tests passed
- [ ] All error handling tests passed
- [ ] All haptic feedback tests passed
- [ ] App ready for production

**Tester**: _______________  
**Date**: _______________  
**Build Version**: _______________











# Testing Guide - Phase 4 Changes

## Overview
This guide covers testing the Phase 4 improvements: Form Validation, Accessibility, and Performance Optimizations.

## Pre-Testing Checklist

### 1. Build the App
```bash
cd mobile
npm install  # Ensure all dependencies are installed
npm run android:student  # For Android student app
# OR
npm run ios  # For iOS
```

### 2. Verify No Runtime Errors
- App should start without crashes
- Navigation should work smoothly
- Screens should load properly

## Testing Areas

### 1. Form Validation Testing

#### Gate Pass Form
- [ ] Try submitting without filling purpose → Should show validation error
- [ ] Try selecting past date → Should show validation error
- [ ] Try selecting return date before departure → Should show validation error
- [ ] Fill all fields correctly → Should submit successfully

#### Leave Form
- [ ] Try submitting without reason → Should show validation error
- [ ] Try submitting with reason < 10 characters → Should show validation error
- [ ] Try selecting to_date before from_date → Should show validation error
- [ ] Try selecting past date → Should show validation error
- [ ] Enter invalid phone number in emergency contact → Should show validation error
- [ ] Fill all fields correctly → Should submit successfully

#### Sick Leave Form
- [ ] Try submitting without illness → Should show validation error
- [ ] Try submitting without illness details → Should show validation error
- [ ] Try submitting with illness details < 20 characters → Should show validation error
- [ ] Fill all fields correctly → Should submit successfully

#### Guest Entry Form
- [ ] Try submitting without primary contact → Should show validation error
- [ ] Try submitting with invalid phone number → Should show validation error
- [ ] Try submitting without guest name → Should show validation error
- [ ] Try submitting with invalid ID number → Should show validation error
- [ ] Try selecting check-out time before check-in → Should show validation error
- [ ] Fill all fields correctly → Should submit successfully

#### Room Change Form
- [ ] Try submitting without description → Should show validation error
- [ ] Try submitting with description < 20 characters → Should show validation error
- [ ] Try selecting past date → Should show validation error
- [ ] Fill all fields correctly → Should submit successfully

#### Laundry Request Form
- [ ] Try submitting without any items → Should show validation error
- [ ] Try submitting with weight = 0 → Should show validation error
- [ ] Try submitting with weight > 50 kg → Should show validation error
- [ ] Fill all fields correctly → Should submit successfully

#### Tickets Form
- [ ] Try submitting without title → Should show validation error
- [ ] Try submitting without issue → Should show validation error
- [ ] Try submitting without description → Should show validation error
- [ ] Try submitting with description < 20 characters → Should show validation error
- [ ] Try submitting without request type → Should show validation error
- [ ] Fill all fields correctly → Should submit successfully

#### Complaints Form
- [ ] Try submitting without category → Should show validation error
- [ ] Try submitting without description → Should show validation error
- [ ] Try submitting with description < 20 characters → Should show validation error
- [ ] Fill all fields correctly → Should submit successfully

### 2. Input Sanitization Testing

- [ ] Enter text with leading/trailing spaces → Should be trimmed on submit
- [ ] Enter phone number with spaces/dashes → Should be cleaned (digits only)
- [ ] Enter ID number with spaces → Should be cleaned (spaces removed)

### 3. Accessibility Testing

#### Screen Reader Testing (iOS VoiceOver / Android TalkBack)
- [ ] Enable screen reader on device
- [ ] Navigate to Dashboard → All service cards should announce labels
- [ ] Navigate to any form → All inputs should have descriptive labels
- [ ] Navigate to buttons → Should announce button purpose
- [ ] Check date pickers → Should announce current date and hint
- [ ] Check submit buttons → Should announce state (enabled/disabled)

#### Visual Testing
- [ ] All interactive elements should have proper touch targets (44px+)
- [ ] Color contrast should meet WCAG standards
- [ ] Focus indicators should be visible

### 4. Performance Testing

#### Lazy Loading
- [ ] Navigate to Gate Pass screen → Should show loading indicator briefly
- [ ] Navigate to Complaints screen → Should show loading indicator briefly
- [ ] Navigate to Tickets screen → Should show loading indicator briefly
- [ ] Subsequent navigations should be faster (cached)

#### Memoization
- [ ] Navigate to Dashboard → Greeting should not recalculate on re-render
- [ ] Pull to refresh → Should not cause unnecessary re-renders
- [ ] Navigate between tabs → Should maintain state efficiently

#### General Performance
- [ ] App should start within 3 seconds
- [ ] Screen transitions should be smooth (60fps)
- [ ] No memory leaks after extended use
- [ ] List scrolling should be smooth

### 5. Error Handling Testing

- [ ] Turn off network → Should show appropriate error message
- [ ] Submit form with invalid data → Should show validation error
- [ ] Submit form with network error → Should show API error message
- [ ] Retry button should work on error screens

### 6. Haptic Feedback Testing

- [ ] Submit form successfully → Should feel success haptic
- [ ] Submit form with error → Should feel error haptic
- [ ] Press buttons → Should feel button press haptic

## Expected Behaviors

### Validation Errors
- Should show clear, user-friendly error messages
- Should highlight which field has the error
- Should prevent form submission until fixed
- Should provide haptic feedback on error

### Accessibility
- Screen readers should announce all interactive elements
- All buttons should have descriptive labels
- All inputs should have hints explaining their purpose
- Disabled states should be announced

### Performance
- Initial load should be fast
- Lazy-loaded screens should show loading indicators
- No unnecessary re-renders
- Smooth animations and transitions

## Known Issues

### TypeScript Warnings (Non-Critical)
- Missing type definitions for `react-native-vector-icons`
- Missing type definitions for `date-fns`
- These are warnings only and don't affect runtime

## Reporting Issues

If you find any issues during testing:
1. Note the screen/feature where it occurred
2. Describe the steps to reproduce
3. Include error messages (if any)
4. Note device/OS version

## Success Criteria

✅ All forms validate input correctly
✅ All forms sanitize input before submission
✅ Screen readers can navigate all screens
✅ App performs smoothly without lag
✅ Error handling works correctly
✅ Haptic feedback works on all interactions

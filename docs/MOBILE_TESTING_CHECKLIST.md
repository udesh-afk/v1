# Mobile App Testing Checklist - Student App 21 Points

## Testing Environment

### Devices Required
- [ ] iOS Device (iPhone 13 or newer)
- [ ] Android Device (Android 10 or newer)
- [ ] iOS Simulator
- [ ] Android Emulator

### Build Configuration
- [ ] iOS: Development build
- [ ] Android: Debug build
- [ ] API endpoint configured correctly
- [ ] Authentication working

---

## Functional Testing

### 1. Header & Greeting (Points 1-2)

#### Point 1: Dual Logo Display
- [ ] MAP logo displays on left side
- [ ] Tenant logo loads from API (if configured)
- [ ] Both logos are 60x60px
- [ ] Logos aligned horizontally
- [ ] Tenant logo handles null/empty gracefully
- [ ] S3 presigned URLs work correctly
- [ ] Local storage URLs work correctly

#### Point 2: Time-Based Greeting
- [ ] "Good morning" displays (00:00-11:59)
- [ ] "Good afternoon" displays (12:00-17:59)
- [ ] "Good evening" displays (18:00-23:59)
- [ ] Student name displays correctly
- [ ] Greeting updates on app restart (new time period)

---

### 2. Services Reorganization (Point 3)

- [ ] Gate Pass removed from bottom tabs
- [ ] Only 4 tabs visible: Home, Attendance, Notices, Profile
- [ ] Services grid shows all 11 services:
  - [ ] Gate Pass
  - [ ] House Keeping
  - [ ] Repair and Maintenance
  - [ ] Laundry
  - [ ] Sports
  - [ ] Sick Leave Token
  - [ ] Leaves
  - [ ] Guest Entry
  - [ ] Room Change
  - [ ] Payment
  - [ ] Feedback
- [ ] Each service card is tappable
- [ ] Navigation works correctly
- [ ] House Keeping → Tickets (housekeeping filter)
- [ ] Repair & Maintenance → Tickets (repair_maintenance filter)

---

### 3. Tickets/Repair/Housekeeping (Points 4-6)

#### Point 4: Ticket Preview Layout
- [ ] Ticket cards show: Student Name, Room Number
- [ ] Title and Status (right side) displayed
- [ ] Department displayed
- [ ] Ticket Raised Time displayed
- [ ] Time Elapsed displayed
- [ ] Priority badge NOT visible
- [ ] Cards are tappable (navigate to detail)

#### Point 5: Ticket Creation Form
- [ ] "Create Ticket" modal opens
- [ ] Request Type dropdown present
  - [ ] Options: Repair/Maintenance, House Keeping
  - [ ] Selection works
- [ ] Issue text input present
- [ ] Description text area present
- [ ] "Upload Photo / Document (Optional)" button present
- [ ] "Back" button closes modal
- [ ] "Submit" button creates ticket
- [ ] Form validation works

#### Point 6: Ticket Terminology
- [ ] Screen title is "Tickets" (not "Support Tickets")
- [ ] Empty state uses "tickets"
- [ ] Header updates based on category filter

#### Ticket Detail Screen
- [ ] Opens when ticket card tapped
- [ ] Shows all ticket information
- [ ] Photos display if attached
- [ ] Back button works

---

### 4. Leaves Feature (Points 7-9)

#### Point 7: Leave Preview Screen
- [ ] List of leave requests displays
- [ ] Each card shows: Title, Unique ID (left), Status (right)
- [ ] Description (2-line preview)
- [ ] Submitted date
- [ ] "New" button in header
- [ ] Empty state displays correctly
- [ ] Pull-to-refresh works
- [ ] Card tap navigates to detail

#### Point 8: Leave Detail Screen
- [ ] Opens when leave card tapped
- [ ] "Reason for Leave" label with Status (right)
- [ ] Unique ID displayed
- [ ] Description displayed
- [ ] Submitted Date displayed
- [ ] Back button works

#### Point 9: Leave Form Screen
- [ ] Name and Room Number (read-only, populated)
- [ ] Reason for Leave * input
- [ ] From Date * picker (iOS/Android)
- [ ] To Date * picker (iOS/Android)
- [ ] Emergency Contact (optional)
- [ ] Close button works
- [ ] Submit Request button works
- [ ] Validation: Required fields
- [ ] Validation: To Date >= From Date
- [ ] Success message after submit
- [ ] Navigation back to list after submit

---

### 5. Sick Leave Feature (Points 10-12)

#### Point 10: Sick Leave Preview Screen
- [ ] Similar to Leave Preview
- [ ] Status shows "(with reason)" if rejected

#### Point 11: Sick Leave Detail Screen
- [ ] "Illness for Sick Leave" label with Status
- [ ] Rejection reason displays if rejected

#### Point 12: Sick Leave Form Screen
- [ ] Illness * input
- [ ] Illness Details * text area
- [ ] Need Medical Attention toggle works
- [ ] Toggle shows "Do you need to see a doctor?"
- [ ] Contact Parents toggle works
- [ ] Toggle shows "Should we inform your parents?"
- [ ] Form validation works
- [ ] Submit works correctly

---

### 6. Gate Pass Updates (Points 13-15)

#### Point 13: Gate Pass Preview Layout
- [ ] Title/Purpose at top
- [ ] Unique ID displays (left, if available)
- [ ] Status badge (right side)
- [ ] All other information displays

#### Point 14: Gate Pass Card Layout
- [ ] Layout matches new pattern
- [ ] Information organized correctly

#### Point 15: Gate Pass Detail Layout
- [ ] Detail screen opens correctly
- [ ] All information displays

---

### 7. Room Change Feature (Points 16-18)

#### Point 16: Room Change Preview Screen
- [ ] List displays correctly
- [ ] Status shows "(with reason)" if rejected

#### Point 17: Room Change Detail Screen
- [ ] All fields display correctly
- [ ] Optional fields handle null gracefully

#### Point 18: Room Change Form Screen
- [ ] Description * required
- [ ] Optional fields work correctly
- [ ] Sharing preference buttons work
- [ ] Date picker works
- [ ] Submit works correctly

---

### 8. Guest Entry Feature (Points 19-21)

#### Point 19: Guest Entry Preview Screen
- [ ] "Parents Visit" title
- [ ] Status shows "(with reason)" if rejected

#### Point 20: Guest Entry Detail Screen
- [ ] All guests displayed
- [ ] Guest details complete
- [ ] Visit date/time displayed

#### Point 21: Guest Entry Form Screen
- [ ] Can add up to 4 guests
- [ ] "Add Guest" disabled after 4 guests
- [ ] Can remove guests (except last one)
- [ ] Relationship dropdown works
- [ ] ID type dropdown works
- [ ] Time pickers work (iOS/Android)
- [ ] check_out_time >= check_in_time validation
- [ ] Submit works correctly

---

## Platform-Specific Testing

### iOS Testing

#### Date/Time Pickers
- [ ] Date picker uses spinner mode
- [ ] Time picker uses spinner mode
- [ ] Navigation from pickers works
- [ ] Minimum dates enforced

#### UI Elements
- [ ] Status bar styling correct
- [ ] Safe area handling correct
- [ ] Keyboard behavior correct
- [ ] ScrollView scrolling smooth

#### Navigation
- [ ] Stack navigation animations smooth
- [ ] Header styling consistent
- [ ] Back gestures work

---

### Android Testing

#### Date/Time Pickers
- [ ] Date picker uses default mode
- [ ] Time picker uses default mode
- [ ] Picker modals display correctly

#### UI Elements
- [ ] Status bar styling correct
- [ ] Navigation bar handling
- [ ] Keyboard behavior correct
- [ ] ScrollView scrolling smooth

#### Navigation
- [ ] Back button works correctly
- [ ] Stack navigation animations smooth
- [ ] Header styling consistent

---

## Error Handling Testing

### Network Errors
- [ ] No internet connection handled gracefully
- [ ] API timeout handled
- [ ] Server error (500) handled
- [ ] Not found (404) handled
- [ ] Unauthorized (401) handled
- [ ] Error messages user-friendly

### Form Validation
- [ ] Required fields show errors
- [ ] Date validations show errors
- [ ] Time validations show errors
- [ ] Error messages clear and actionable

### Empty States
- [ ] Empty lists show empty state
- [ ] Empty state messages helpful
- [ ] "Create First" buttons work

---

## Performance Testing

### App Startup
- [ ] App launches < 3 seconds
- [ ] Dashboard loads < 2 seconds
- [ ] No freezing or hanging

### List Loading
- [ ] Lists load < 2 seconds
- [ ] Pagination works (if implemented)
- [ ] Pull-to-refresh smooth

### Form Submission
- [ ] Submit button disabled during submission
- [ ] Loading indicator shown
- [ ] Response handled quickly
- [ ] Success message displayed

### Image Loading
- [ ] Tenant logo loads quickly
- [ ] No broken images
- [ ] Images cached properly

---

## Accessibility Testing

### Screen Reader (iOS VoiceOver / Android TalkBack)
- [ ] All buttons are readable
- [ ] Form labels are readable
- [ ] Status messages are announced
- [ ] Navigation is clear

### Visual Accessibility
- [ ] Color contrast sufficient
- [ ] Text sizes readable
- [ ] Touch targets adequate size (44x44pt minimum)

---

## Security Testing

### Authentication
- [ ] Token stored securely
- [ ] Token refresh works
- [ ] Logout clears data
- [ ] Unauthorized access blocked

### Data Privacy
- [ ] Student can only see own data
- [ ] No data leakage between sessions
- [ ] Sensitive data not logged

---

## Regression Testing

### Existing Features
- [ ] Dashboard stats still work
- [ ] Attendance screen still works
- [ ] Notices screen still works
- [ ] Profile screen still works
- [ ] Existing Gate Pass functionality works
- [ ] Existing Tickets still work (with new layout)

---

## Test Execution

### Test Environment Setup
```bash
# iOS
cd mobile
npm install
cd ios && pod install && cd ..
npx react-native run-ios

# Android
npx react-native run-android
```

### Test Data
- [ ] Create test student account
- [ ] Create test leaves
- [ ] Create test sick leaves
- [ ] Create test guest entries
- [ ] Create test room changes
- [ ] Create test tickets

---

## Bug Reporting Template

**For each bug found:**

```
Title: [Brief description]
Priority: High/Medium/Low
Platform: iOS/Android/Both
Steps to Reproduce:
1. 
2. 
3. 
Expected: 
Actual: 
Screenshots: [Attach if applicable]
```

---

## Sign-Off

**Tested By**: _________________  
**Date**: _________________  
**Platform**: iOS / Android / Both  
**Status**: _________________

---

**Document End**


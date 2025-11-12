# Quick Testing Checklist

## ✅ Pre-Testing Verification

- [x] All files created (14 new screens, 3 navigators)
- [x] Navigation integrated in RootNavigator
- [x] No critical linting errors
- [x] API endpoints configured
- [x] Documentation updated

## 🧪 Quick Test Steps

### 1. Build & Run
```bash
cd mobile
npm install
npm run android  # or ios
```

### 2. Test Login Flows
- [ ] Login as HK Supervisor → Should see HK Supervisor tabs
- [ ] Login as Security Guard → Should see Guard tabs  
- [ ] Login as Laundry Manager → Should see Laundry Manager tabs

### 3. Test HK Supervisor
- [ ] Dashboard loads with MAP logo and kebab menu
- [ ] Navigate to Requests tab → See request cards
- [ ] Tap "View Details" → Detail modal opens
- [ ] Tap "Update Status" → Status popup works
- [ ] Navigate to Checklists tab → See task list
- [ ] Tap task → Task detail modal opens

### 4. Test Security Guard
- [ ] Dashboard loads with verification breakdown
- [ ] Navigate to Scan QR tab → See scan button
- [ ] Navigate to Gate Pass tab → See 3 tabs (Outpass/Leave/Guest)
- [ ] Tap View on any pass → Detail screen opens
- [ ] Test kebab menu → Profile, History, Notifications, Announcements

### 5. Test Laundry Manager
- [ ] Dashboard loads correctly
- [ ] All tabs work (same as Guard)
- [ ] Navigation works correctly

### 6. Test Shared Screens
- [ ] Announcements screen loads
- [ ] Notifications screen loads
- [ ] Both accessible from kebab menu

## 🔍 Common Issues to Check

1. **Import Errors**: Check console for missing imports
2. **Navigation Errors**: Verify screen names match exactly
3. **API Errors**: Check network tab for failed requests
4. **Image Errors**: Verify map-logo.png exists
5. **Type Errors**: Check TypeScript compilation

## 📝 Test Results Template

```
Date: ___________
Tester: ___________
Build: ___________

HK Supervisor:
- Dashboard: [ ] Pass [ ] Fail - Notes: ___________
- Requests: [ ] Pass [ ] Fail - Notes: ___________
- Checklist: [ ] Pass [ ] Fail - Notes: ___________

Security Guard:
- Dashboard: [ ] Pass [ ] Fail - Notes: ___________
- Scan QR: [ ] Pass [ ] Fail - Notes: ___________
- Gate Pass: [ ] Pass [ ] Fail - Notes: ___________
- History: [ ] Pass [ ] Fail - Notes: ___________

Laundry Manager:
- Dashboard: [ ] Pass [ ] Fail - Notes: ___________
- All Screens: [ ] Pass [ ] Fail - Notes: ___________

Issues Found:
1. ___________
2. ___________
```

## 🚀 Ready for Testing!

All implementation is complete. Follow the UAT Checklist v1.3 for detailed testing procedures.


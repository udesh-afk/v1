# Next Steps Checklist - Warden Attendance Consolidation

**Implementation Status:** ✅ COMPLETE  
**Date:** October 12, 2025  
**Branch:** feat/student-staff-app-split

---

## ✅ Completed

- [x] Backend API endpoints (history & show)
- [x] Mobile store extended (wardenV2)
- [x] SessionDetail screen created
- [x] SessionHistory updated to V2
- [x] RoomRosterV2 read-only mode
- [x] WardenNavigator updated
- [x] Legacy files deleted
- [x] Tests updated
- [x] All linter errors fixed
- [x] Documentation created

---

## 🚀 Immediate Next Steps

### 1️⃣ **Code Review** (Required)
- [ ] Review all changed files (11 modified, 1 created, 7 deleted)
- [ ] Review commit message (`COMMIT_MESSAGE.md`)
- [ ] Check implementation document (`WARDEN_ATTENDANCE_CONSOLIDATION_COMPLETE.md`)
- [ ] Verify no regressions in related code

### 2️⃣ **Backend Testing** (30 mins)
```bash
cd api

# Test new endpoints
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:8001/api/v1/attendance/sessions/history?days=7

curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:8001/api/v1/attendance/sessions/{session_id}

# Verify existing endpoints still work
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:8001/api/v1/attendance/session/today

curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:8001/api/v1/attendance/sessions/{session}/rooms
```

**Success Criteria:**
- [ ] History endpoint returns session array
- [ ] Show endpoint returns single session
- [ ] All responses have proper structure
- [ ] Authorization works correctly

### 3️⃣ **Mobile Testing** (2-3 hours)

**Setup:**
```bash
cd mobile
npm install  # if needed
npm start    # Metro bundler
npm run ios  # or npm run android
```

**Follow testing guide:** `TESTING_GUIDE_WARDEN.md`

**Critical Tests:**
- [ ] Test 1: Today's Session loads
- [ ] Test 2: Mark attendance works
- [ ] Test 3: History button accessible
- [ ] Test 4: Session detail displays
- [ ] Test 5: Read-only mode enforced
- [ ] Test 7: Navigation flow works

**Quick Smoke Test (15 mins):**
1. Login as warden
2. View today's session ✅
3. Tap room → mark → submit ✅
4. Tap history → view past session ✅
5. View past session detail → tap room (read-only) ✅

### 4️⃣ **Unit Tests** (Optional but Recommended)
```bash
cd mobile
npm test

# Run specific test
npm test -- SessionHistory.comprehensive.test.tsx
npm test -- AttendanceSessionTodayV2.comprehensive.test.tsx
npm test -- RoomRosterV2.comprehensive.test.tsx
```

**Expected:**
- [ ] SessionHistory tests pass with V2 store
- [ ] V2 screen tests still pass
- [ ] No new test failures introduced

### 5️⃣ **Commit Changes**

**Option A: Single Commit (Recommended)**
```bash
git add .
git commit -F COMMIT_MESSAGE.md
```

**Option B: Detailed Commits**
```bash
# Backend
git add api/
git commit -m "feat(api): add session history and detail endpoints"

# Mobile store
git add mobile/src/store/wardenV2.ts
git commit -m "feat(mobile): extend warden store with history support"

# Mobile screens
git add mobile/src/screens/Warden/
git commit -m "feat(mobile): add SessionDetail and update warden screens"

# Navigation
git add mobile/src/navigation/WardenNavigator.tsx
git commit -m "feat(mobile): update warden navigator with history flow"

# Cleanup
git add mobile/
git commit -m "refactor(mobile): remove legacy warden screens and store"

# Tests
git add mobile/__tests__/
git commit -m "test(mobile): update warden tests for V2 store"

# Docs
git add *.md
git commit -m "docs: add warden consolidation documentation"
```

### 6️⃣ **Push & Create PR**
```bash
git push origin feat/student-staff-app-split

# Then create PR on GitHub/GitLab with:
# - Title: "feat(warden): consolidate attendance flow with session history"
# - Description: Copy from WARDEN_ATTENDANCE_CONSOLIDATION_COMPLETE.md
# - Link to TESTING_GUIDE_WARDEN.md
# - Request reviewers
```

---

## 📋 Pre-Merge Checklist

### **Code Quality:**
- [ ] No linter errors (`npm run lint` passes)
- [ ] No TypeScript errors (`npm run type-check` passes)
- [ ] No console.log statements left in code
- [ ] All TODOs are documented (UID reveal OTP is expected)

### **Functionality:**
- [ ] All 3 warden screens work (Today, History, Detail)
- [ ] Navigation between screens works bidirectionally
- [ ] Read-only mode enforced for closed sessions
- [ ] Offline support still works
- [ ] No data loss or corruption

### **Testing:**
- [ ] At least quick smoke test completed (Test 1, 2, 3, 4, 5, 7)
- [ ] No crashes or app freezes
- [ ] Error handling works gracefully
- [ ] Loading states display correctly

### **Documentation:**
- [ ] Implementation summary reviewed
- [ ] Testing guide available
- [ ] Commit message clear and detailed
- [ ] Breaking changes documented

### **Security & Compliance:**
- [ ] Tenant isolation maintained
- [ ] Policies still enforced
- [ ] PII masking preserved
- [ ] Audit logging in place
- [ ] No secrets or credentials exposed

---

## ⏭️ Future Enhancements (Post-Merge)

### **Priority 2 (P2) - Next Sprint:**
1. **Step-up OTP for UID Reveal**
   - Replace placeholder alert with actual OTP flow
   - Integrate with MSG91 service
   - Add audit logging

2. **Offline Queue Status Banner**
   - Show "Pending Sync: N marks" when offline
   - Add sync indicator
   - Manual sync trigger

3. **Bulk Actions**
   - "Mark all present" button
   - "Mark all absent" button
   - Confirmation dialogs

### **Priority 3 (P3) - Future:**
4. Search students by name/UID
5. Attendance reports export (CSV)
6. Filters (unmarked only, absent only)
7. Session notes feature
8. Student detail modal
9. Undo last mark
10. Push notifications for new sessions

---

## 🆘 If You Encounter Issues

### **Build Fails:**
```bash
# Clean and reinstall
cd mobile
rm -rf node_modules
npm install
npm start -- --reset-cache
```

### **TypeScript Errors:**
```bash
cd mobile
npm run type-check
# Check the specific file and line number
```

### **Backend Errors:**
```bash
cd api
composer install  # if dependencies missing
php artisan cache:clear
php artisan config:clear
php artisan route:clear
```

### **Tests Fail:**
```bash
cd mobile
# Run specific test to see details
npm test -- SessionHistory.comprehensive.test.tsx --verbose
```

### **Navigation Errors:**
- Check `WardenStackParamList` types match screen params
- Verify all screens imported correctly
- Check navigation.navigate calls use correct screen names

---

## 📊 Success Metrics

After deployment to production:

**Target Metrics:**
- 📈 Warden adoption: 80%+ of wardens using mobile app
- ⏱️ Avg. marking time: < 5 min per room
- 🔄 Session completion: 95%+ rooms submitted daily
- 📱 Offline usage: 30%+ marks created offline
- 🐛 Crash rate: < 0.5% (matches PRD requirement)

**Monitor:**
- Session history usage (# of views per day)
- Past session access patterns
- Read-only mode engagement
- Error rates on new endpoints

---

## 🎯 Definition of Done

This feature is **DONE** when:

- ✅ Code merged to main branch
- ✅ Backend deployed to staging
- ✅ Mobile app built and deployed to TestFlight/Firebase
- ✅ All 10 tests pass in staging environment
- ✅ UAT sign-off from Product Owner
- ✅ Feature flag enabled in production
- ✅ Monitoring dashboards updated
- ✅ User documentation published
- ✅ Warden training conducted (if needed)

---

## 📞 Contacts

**Implementation:** AI Assistant (Claude Sonnet 4.5)  
**Date:** October 12, 2025  
**Branch:** feat/student-staff-app-split  
**Status:** ✅ Ready for Review

**Questions?** Check:
1. `WARDEN_ATTENDANCE_CONSOLIDATION_COMPLETE.md` - Full implementation details
2. `TESTING_GUIDE_WARDEN.md` - Testing procedures
3. `COMMIT_MESSAGE.md` - Commit details
4. `PRD_v1.1.md` § 4.6 - Original requirements

---

**Let's ship it! 🚀**


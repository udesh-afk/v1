# 🗺️ Staff App UAT Readiness - Quick Visual Roadmap

**Current Status:** 2/8 roles UAT-ready (25%)  
**Target:** 8/8 roles UAT-ready (100%)  
**Timeline:** 4 weeks (18-23 dev days)

---

## 📊 CURRENT STATE

```
✅ Campus Manager   ████████████████████ 95% UAT Ready
✅ Rector          ████████████████████ 90% UAT Ready
⚠️  Warden         █████████████████░░░ 85% UAT Ready (needs offline)
❌ Guard           ████████████░░░░░░░░ 60% UAT Ready (major gaps)
❌ HK Supervisor   ████████████░░░░░░░░ 60% UAT Ready (no workflows)
❌ RM Supervisor   ████████████░░░░░░░░ 60% UAT Ready (no workflows)
ℹ️  Laundry Mgr    ██░░░░░░░░░░░░░░░░░░ 10% UAT Ready (addon OFF)
⚠️  Sports Mgr     ██████████████░░░░░░ 70% UAT Ready (simplified)
```

---

## 🎯 4-WEEK PLAN

### **WEEK 1: CRITICAL BLOCKERS** 🔴
**Goal:** Unblock Guard + Warden

```
Mon-Wed: Offline Queue (Backend + Mobile)
  ├─ OfflineQueueService.php
  ├─ offline-queue.service.ts
  ├─ OfflineIndicator.tsx
  └─ Sync endpoint + tests

Thu: Guard Emergency Exit
  ├─ EmergencyExitModal.tsx
  └─ /gate/emergency-exit endpoint

Fri: Guard Visitor Window
  ├─ GuardVisitorManagementScreen.tsx
  └─ /gate/visitors/* endpoints

✅ MILESTONE 1: Guard offline-capable + Emergency + Visitors
```

---

### **WEEK 2: GUARD + SUPERVISORS** 🟡
**Goal:** Complete Guard, Start Supervisors

```
Mon: Guard Security Incident
  ├─ SecurityIncidentScreen.tsx
  └─ /security/incidents endpoint

Tue: Warden Unmarked Tracking
  ├─ UnmarkedBadge.tsx
  └─ /attendance/unmarked endpoint

Wed-Fri: Supervisor Ticket Screens
  ├─ SupervisorTicketsScreen.tsx
  ├─ SupervisorTicketDetailScreen.tsx
  ├─ SupervisorCreateTicketScreen.tsx
  └─ Enhanced TicketController.php

✅ MILESTONE 2: Guard UAT-ready, Supervisors have tickets
```

---

### **WEEK 3: SUPERVISORS + UX POLISH** 🟢
**Goal:** Complete Supervisors, Polish Warden

```
Mon-Tue: Supervisor Checklist Workflow
  ├─ SupervisorChecklistDetailScreen.tsx
  ├─ SendChecklistReminder.php job
  └─ Reminder push notifications

Wed: Warden UX Polish
  ├─ Leave auto-derivation visual
  ├─ Submit validation
  └─ Enhanced AttendanceDetailScreen.tsx

Thu: PII Audit Trail
  ├─ RevealablePII.tsx component
  └─ PiiRevealLog model + migration

Fri: Rector Bulk Approval
  ├─ Bulk approval UI
  └─ /rector/approvals/bulk endpoint

✅ MILESTONE 3: All 6 core roles 100% UAT-ready
```

---

### **WEEK 4: ADDON FEATURES** 🔵 (OPTIONAL)
**Goal:** Complete Sports + Laundry (if needed)

```
Mon-Tue: Sports Manager Enhancements
  ├─ SportsBlockoutScreen.tsx
  ├─ DetectNoShows.php job
  └─ No-show alerts

Wed-Fri: Laundry Manager (if enabled)
  ├─ LaundryRequestListScreen.tsx
  ├─ LaundryCreateJobScreen.tsx
  ├─ LaundryHandoverScreen.tsx
  └─ Full workflow endpoints

✅ MILESTONE 4: All 8 roles 100% UAT-ready
```

---

## 📈 PROGRESS TRACKING

### **Day-by-Day Checklist:**

#### **Week 1:**
- [ ] Day 1: Offline queue backend + migration
- [ ] Day 2: Offline queue mobile service + hook
- [ ] Day 3: Offline queue UI + testing
- [ ] Day 4: Guard emergency exit (full)
- [ ] Day 5: Guard visitor window (full)

#### **Week 2:**
- [ ] Day 6: Guard security incident
- [ ] Day 7: Warden unmarked tracking
- [ ] Day 8: Supervisor tickets list screen
- [ ] Day 9: Supervisor ticket detail + create
- [ ] Day 10: Backend ticket enhancements

#### **Week 3:**
- [ ] Day 11: Supervisor checklist screens
- [ ] Day 12: Checklist reminders + jobs
- [ ] Day 13: Warden UX polish (leave + submit)
- [ ] Day 14: PII audit trail
- [ ] Day 15: Rector bulk approval

#### **Week 4 (Optional):**
- [ ] Day 16: Sports blockout management
- [ ] Day 17: Sports no-show detection
- [ ] Day 18-20: Laundry full workflow

---

## 🎯 DEPENDENCIES MAP

```
Offline Queue (Phase 1.1)
  └─┬─> Guard Emergency Exit (Phase 1.2)
    ├─> Guard Visitor Window (Phase 1.3)
    ├─> Guard Security Incident (Phase 1.4)
    └─> Warden Unmarked Tracking (Phase 1.5)

Supervisor Tickets (Phase 2.1)
  └─> Supervisor Checklist (Phase 2.2)

Warden Enhancements (Phase 3.1-3.2)
  └─> Independent (can run in parallel)

PII Audit (Phase 3.3)
  └─> Independent (can run in parallel)

Rector Bulk (Phase 3.4)
  └─> Independent (can run in parallel)

Sports/Laundry (Phase 4)
  └─> Independent (addon features)
```

**Parallelization:**
- Phases 1.2-1.5 can run after 1.1 completes
- Phases 3.1-3.4 can all run in parallel
- Phase 4 is fully independent

---

## 📊 RESOURCE ALLOCATION

### **With 1 Developer:**
```
Week 1: Focus on offline queue + Guard
Week 2: Complete Guard, start Supervisors
Week 3: Finish Supervisors, polish Warden
Week 4: Addons (if needed)
Total: 4 weeks
```

### **With 2 Developers:**
```
Dev A:
  Week 1: Offline queue + Guard emergency
  Week 2: Guard visitor + incident
  Week 3: Warden polish + PII audit

Dev B:
  Week 1: Warden unmarked prep
  Week 2: Supervisor tickets (all 3 screens)
  Week 3: Supervisor checklist + Rector bulk

Week 4: Both on addons
Total: 3 weeks (faster!)
```

---

## 🚦 QUALITY GATES

### **End of Week 1:**
- ✅ Offline queue working (Guard + Warden)
- ✅ Guard can record emergency exit
- ✅ Guard can manage visitors
- ✅ Manual testing passed
- ✅ Deployed to AWS

### **End of Week 2:**
- ✅ Guard 100% UAT-ready (all features)
- ✅ Warden unmarked tracking working
- ✅ Supervisors have ticket management screens
- ✅ All backend APIs tested

### **End of Week 3:**
- ✅ All 6 core roles 100% UAT-ready
- ✅ Checklist reminders working
- ✅ PII audit trail functional
- ✅ Bulk approval tested

### **End of Week 4:**
- ✅ Sports manager complete
- ✅ Laundry manager complete (if enabled)
- ✅ All 8 roles ready for production UAT

---

## 🎯 SUCCESS CRITERIA

| Metric | Current | Week 1 | Week 2 | Week 3 | Week 4 |
|--------|---------|--------|--------|--------|--------|
| **UAT Pass Rate** | 25% (2/8) | 38% (3/8) | 63% (5/8) | 100% (6/6 core) | 100% (8/8) |
| **Offline Support** | 0% | 100% | 100% | 100% | 100% |
| **Workflow Screens** | 40% | 50% | 80% | 100% | 100% |
| **PRD Compliance** | 68% | 75% | 85% | 95% | 100% |

---

## 📞 DAILY STANDUP TEMPLATE

**Questions:**
1. What did you complete yesterday? (ref: checklist above)
2. What's on your plate today? (ref: checklist above)
3. Any blockers? (technical, API, design, etc.)
4. On track for this week's milestone? (yes/no + why)

**Red Flags:**
- 🔴 Offline queue taking > 3 days
- 🔴 Any critical feature blocked > 1 day
- 🔴 Backend API breaking mobile
- 🔴 Photo uploads failing repeatedly

---

## 🎉 CELEBRATION MILESTONES

```
🎊 Day 3:  Offline queue working!
🎊 Day 5:  Week 1 complete - Guard unblocked!
🎊 Day 10: Week 2 complete - Guard UAT-ready!
🎊 Day 15: Week 3 complete - 6 roles UAT-ready!
🎊 Day 20: Week 4 complete - ALL ROLES UAT-READY! 🚀
```

---

## 📋 QUICK LINKS

- **Full Plan:** `STAFF_APP_UAT_READINESS_IMPLEMENTATION_PLAN.md`
- **File Structure:** `STAFF_APP_FILE_STRUCTURE_GUIDE.md`
- **PRD Reference:** `prd_v_1_1.md`
- **User Stories:** `user_stories_v_1_1.md`
- **API Docs:** `docs/api/`
- **Test Data:** Run `php artisan db:seed --class=StaffTestDataSeeder`

---

**Let's ship this! 🚀**

Track your progress daily, celebrate small wins, and we'll have all 8 roles UAT-ready in 4 weeks!


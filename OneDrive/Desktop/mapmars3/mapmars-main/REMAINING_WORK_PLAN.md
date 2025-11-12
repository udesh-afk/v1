# MAP-HMS Remaining Work Plan

**Date:** 2025-10-09  
**Completed:** 25/44 (57%)  
**Remaining:** 19/44 (43%)  
**Estimated Time:** ~13 hours

---

## 📋 **REMAINING ITEMS BREAKDOWN**

### **Mobile App Integrations (5 Items - 10 hours)**

#### **1. QR Scanner Integration (2 hours)**
**Priority:** HIGH  
**Complexity:** Medium  
**Dependencies:** None

**What Needs to Be Done:**
- [ ] Install `react-native-qrcode-scanner` or `react-native-camera`
- [ ] Create `QRScannerScreen.tsx` component
- [ ] Integrate in `GateOut.tsx` (Guard scans out-pass QR)
- [ ] Integrate in `GateIn.tsx` (Guard scans return QR)
- [ ] Add camera permissions (iOS: Info.plist, Android: AndroidManifest.xml)
- [ ] Handle QR scan success/failure
- [ ] Test scan flow end-to-end

**Files to Create/Modify:**
```
mobile/src/screens/Guard/QRScannerScreen.tsx (new)
mobile/src/screens/Guard/GateOut.tsx (modify)
mobile/src/screens/Guard/GateIn.tsx (modify)
mobile/ios/MapHms/Info.plist (modify)
mobile/android/app/src/main/AndroidManifest.xml (modify)
```

**Implementation Notes:**
- QR codes contain out-pass IDs
- Guard scans → API validates → Updates gate_entry
- Show success/error feedback immediately
- Support flashlight toggle in low light

---

#### **2. Camera Integration for Tickets (2 hours)**
**Priority:** MEDIUM  
**Complexity:** Medium  
**Dependencies:** None

**What Needs to Be Done:**
- [ ] Install `react-native-image-picker`
- [ ] Create `PhotoUploader.tsx` component
- [ ] Integrate in R&M ticket creation screen
- [ ] Integrate in Housekeeping ticket creation screen
- [ ] Add camera/photo library permissions
- [ ] Implement photo compression
- [ ] Upload to presigned S3 URL
- [ ] Test photo upload flow

**Files to Create/Modify:**
```
mobile/src/components/PhotoUploader.tsx (new)
mobile/src/screens/Student/CreateRMTicket.tsx (modify)
mobile/src/screens/Student/CreateHKTicket.tsx (modify)
mobile/ios/MapHms/Info.plist (modify)
mobile/android/app/src/main/AndroidManifest.xml (modify)
```

**Implementation Notes:**
- Allow multiple photos (max 3-5)
- Compress images before upload (max 2MB each)
- Use presigned S3 URLs from `/api/attachments/presign`
- Show upload progress
- Handle upload failures gracefully

---

#### **3. Payment Screens with Razorpay (3 hours)**
**Priority:** HIGH  
**Complexity:** High  
**Dependencies:** Razorpay SDK

**What Needs to Be Done:**
- [ ] Install `react-native-razorpay`
- [ ] Create `PaymentScreen.tsx` (list pending payments)
- [ ] Create `PaymentDetailsScreen.tsx` (payment details)
- [ ] Create `PaymentHistoryScreen.tsx` (past payments)
- [ ] Integrate Razorpay payment flow
- [ ] Handle payment success/failure callbacks
- [ ] Update payment status via API
- [ ] Test payment flow (use Razorpay test mode)

**Files to Create/Modify:**
```
mobile/src/screens/Student/PaymentScreen.tsx (new)
mobile/src/screens/Student/PaymentDetailsScreen.tsx (new)
mobile/src/screens/Student/PaymentHistoryScreen.tsx (new)
mobile/src/services/razorpay.ts (modify - already created)
mobile/src/navigation/StudentNavigator.tsx (modify - add routes)
```

**Implementation Notes:**
- Fetch pending payments: `GET /api/payments`
- Initiate payment: `POST /api/payments/{id}/initiate`
- Open Razorpay checkout with payment ID
- On success: Call API to verify payment
- Show payment receipt
- Handle Razorpay errors (card declined, network issues)

**Razorpay Integration:**
```typescript
import RazorpayCheckout from 'react-native-razorpay';

const options = {
  key: RAZORPAY_KEY_ID,
  amount: payment.amount * 100, // in paise
  currency: 'INR',
  name: 'MAP HMS',
  description: payment.description,
  order_id: payment.razorpay_order_id,
  prefill: {
    name: user.name,
    email: user.email,
    contact: user.phone,
  },
  theme: { color: '#1E56D9' },
};

RazorpayCheckout.open(options)
  .then((data) => {
    // Payment success: verify with backend
    completePayment(payment.id, data);
  })
  .catch((error) => {
    // Payment failed/cancelled
    handlePaymentError(error);
  });
```

---

#### **4. Firebase Push Notification Handlers (2 hours)**
**Priority:** MEDIUM  
**Complexity:** Medium  
**Dependencies:** Firebase SDK (already installed)

**What Needs to Be Done:**
- [ ] Complete `FirebaseService.ts` implementation
- [ ] Add foreground notification handler
- [ ] Add background notification handler
- [ ] Add notification tap handler (deep linking)
- [ ] Test notifications (use Firebase Console)
- [ ] Handle notification permissions
- [ ] Store FCM token in backend

**Files to Modify:**
```
mobile/src/lib/firebase.ts (modify)
mobile/src/App.tsx (modify - add listeners)
mobile/ios/MapHms/AppDelegate.mm (modify - iOS setup)
mobile/android/app/src/main/java/.../MainActivity.java (modify - Android setup)
```

**Implementation Notes:**
```typescript
// Foreground handler
messaging().onMessage(async (remoteMessage) => {
  // Show in-app notification
  showInAppNotification(remoteMessage);
});

// Background handler
messaging().setBackgroundMessageHandler(async (remoteMessage) => {
  // Process notification silently
  console.log('Background message:', remoteMessage);
});

// Notification tap handler
messaging().onNotificationOpenedApp((remoteMessage) => {
  // Navigate to relevant screen
  navigateFromNotification(remoteMessage.data);
});
```

**Notification Types:**
- Out-pass approved/declined
- Payment reminder
- Ticket assigned/resolved
- Attendance reminder
- Notice published

---

#### **5. Offline Queue Improvements (1 hour)**
**Priority:** LOW  
**Complexity:** Low  
**Dependencies:** None

**What Needs to Be Done:**
- [ ] Add retry logic with exponential backoff
- [ ] Add conflict resolution (e.g., data changed on server)
- [ ] Create `OfflineBanner.tsx` component (shows pending sync count)
- [ ] Test offline → online sync
- [ ] Handle 409 Conflict responses
- [ ] Clear queue on successful sync

**Files to Create/Modify:**
```
mobile/src/components/OfflineBanner.tsx (new)
mobile/src/services/offline-queue.ts (modify - already created)
mobile/src/App.tsx (modify - add banner)
```

**Implementation Notes:**
```typescript
// Retry with exponential backoff
const retryDelays = [1000, 2000, 4000, 8000, 16000]; // ms

async function syncQueue() {
  const items = await getQueueItems();
  
  for (const item of items) {
    try {
      await api.request(item.method, item.url, item.data);
      await removeQueueItem(item.id);
    } catch (error) {
      if (error.status === 409) {
        // Conflict: data changed on server
        await showConflictDialog(item);
      } else if (item.retries < 5) {
        // Retry later
        await updateQueueItem(item.id, { 
          retries: item.retries + 1,
          nextRetry: Date.now() + retryDelays[item.retries]
        });
      } else {
        // Give up after 5 retries
        await removeQueueItem(item.id);
        showError('Failed to sync item after 5 retries');
      }
    }
  }
}
```

---

### **Testing (1 Item - 3 hours)**

#### **6. Integration Tests (3 hours)**
**Priority:** MEDIUM  
**Complexity:** Medium  
**Dependencies:** PHPUnit

**What Needs to Be Done:**
- [ ] Create `WebhookDeduplicationTest.php`
- [ ] Create `AuditLoggingTest.php`
- [ ] Create `FeatureFlagEnforcementTest.php`
- [ ] Create `IncidentManagementTest.php`
- [ ] Create `VisitorManagementTest.php`
- [ ] Create `ExportJobTest.php`
- [ ] Run full test suite
- [ ] Fix any failing tests

**Files to Create:**
```
api/tests/Feature/WebhookDeduplicationTest.php (new)
api/tests/Feature/AuditLoggingTest.php (new)
api/tests/Feature/FeatureFlagEnforcementTest.php (new)
api/tests/Feature/IncidentManagementTest.php (new)
api/tests/Feature/VisitorManagementTest.php (new)
api/tests/Feature/ExportJobTest.php (new)
```

**Test Coverage:**
- Webhook deduplication (same event_id twice)
- Audit log creation on sensitive actions
- Feature flag blocking (laundry/sports/security)
- Incident CRUD + close workflow
- Visitor pre-registration + approval
- Export job creation + generation

**Example Test:**
```php
public function test_webhook_deduplication_prevents_duplicate_processing()
{
    $payload = [
        'event' => 'payment.captured',
        'payload' => [
            'payment' => ['entity' => ['id' => 'test_event_123']]
        ]
    ];
    
    // First webhook - should process
    $response1 = $this->post('/api/webhooks/razorpay', $payload);
    $response1->assertOk();
    
    // Second webhook - should skip (duplicate)
    $response2 = $this->post('/api/webhooks/razorpay', $payload);
    $response2->assertOk();
    $response2->assertJson(['duplicate' => true]);
    
    // Verify only one webhook log
    $this->assertEquals(1, WebhookLog::where('event_id', 'test_event_123')->count());
}
```

---

## 📅 **RECOMMENDED SCHEDULE**

### **Week 1: Mobile Core Features (Day 1-2)**
- **Day 1 Morning:** QR Scanner (2 hours)
- **Day 1 Afternoon:** Camera Integration (2 hours)
- **Day 2 Morning:** Payment Screens (3 hours)
- **Day 2 Afternoon:** Testing mobile features (1 hour)

### **Week 1: Mobile Polish (Day 3)**
- **Day 3 Morning:** Firebase Push (2 hours)
- **Day 3 Afternoon:** Offline Queue (1 hour)

### **Week 2: Testing & Deployment (Day 4)**
- **Day 4 Morning:** Integration Tests (3 hours)
- **Day 4 Afternoon:** Full regression testing (2 hours)
- **Day 4 Evening:** Deploy to staging (1 hour)

**Total Time:** ~16 hours (2 working days)

---

## 🎯 **DEPENDENCIES & PREREQUISITES**

### **Mobile App Setup Required:**
```bash
cd mobile

# Install new dependencies
npm install react-native-qrcode-scanner
npm install react-native-image-picker
npm install react-native-razorpay

# iOS only
cd ios && pod install && cd ..

# Android: Update build.gradle if needed
```

### **API Keys Needed:**
- [x] Razorpay Test Keys (already configured)
- [x] Firebase Project Setup (already done)
- [ ] Test devices for QR scanning
- [ ] Test payment cards (Razorpay provides test cards)

---

## ✅ **ACCEPTANCE CRITERIA**

### **Mobile App (All 5 Items)**
- [ ] Guard can scan QR codes and mark gate entry/exit
- [ ] Student can attach photos to R&M/HK tickets
- [ ] Student can view pending payments and pay via Razorpay
- [ ] Push notifications arrive and open correct screens
- [ ] Offline actions sync when network returns

### **Testing**
- [ ] All 6 integration tests pass
- [ ] Code coverage > 80%
- [ ] No critical bugs found
- [ ] Performance acceptable (< 500ms API responses)

---

## 🚀 **DEPLOYMENT PLAN (After Completion)**

### **Phase 1: Staging Deployment**
1. Deploy all mobile changes to TestFlight/Internal Testing
2. Run full regression test suite
3. Fix any bugs found
4. Get QA sign-off

### **Phase 2: Production Deployment**
1. Deploy mobile apps to App Store/Play Store (staged rollout)
2. Monitor crash reports (Sentry)
3. Monitor API performance
4. Monitor user feedback

### **Phase 3: Post-Deployment**
1. Create user documentation
2. Train staff on new features
3. Monitor analytics for adoption
4. Iterate based on feedback

---

## 📊 **SUCCESS METRICS**

### **Mobile App Usage**
- QR scan success rate > 95%
- Photo upload success rate > 90%
- Payment completion rate > 85%
- Push notification open rate > 40%
- Offline sync success rate > 95%

### **Testing**
- 100% of integration tests passing
- Zero critical bugs in production
- < 1% crash rate
- < 500ms p95 API latency

---

## 🎁 **BONUS: FUTURE ENHANCEMENTS**

### **Nice-to-Have (Not Required for v1.0)**
- [ ] Biometric authentication (FaceID/TouchID)
- [ ] Root/jailbreak detection
- [ ] Certificate pinning
- [ ] Code obfuscation (ProGuard/Hermes)
- [ ] Dark mode support
- [ ] Multi-language support
- [ ] Accessibility improvements (VoiceOver/TalkBack)

---

## 📞 **NEED HELP?**

### **For Mobile Development:**
- React Native docs: https://reactnative.dev/
- Razorpay docs: https://razorpay.com/docs/payments/react-native/
- Firebase docs: https://rnfirebase.io/

### **For Testing:**
- PHPUnit docs: https://phpunit.de/
- Laravel testing: https://laravel.com/docs/testing

---

## 🎉 **FINAL NOTES**

**Current Status:**
- ✅ 57% complete (25/44 gaps)
- ✅ All backend work done
- ✅ Production-ready infrastructure
- ⏳ Mobile app integrations remaining

**Next Session Goals:**
- ✅ Complete all 5 mobile integrations
- ✅ Write 6 integration tests
- ✅ Reach 100% completion
- ✅ Deploy to staging

**Estimated Completion:** 2 working days (16 hours)

---

**Plan Version:** 1.0  
**Last Updated:** 2025-10-09  
**Owner:** MAP Co-Pilot



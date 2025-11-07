# Mobile App Production Readiness Checklist

## 🎯 **Status: 70% Complete → Path to 100%**

---

## ✅ COMPLETED ACTIONS

### Audit & Planning
- [x] Comprehensive mobile audit completed
- [x] 10 detailed audit reports generated in `/_audit`
- [x] 47 findings documented with fixes
- [x] 9-week implementation plan created
- [x] UAT readiness assessment completed

### Core Infrastructure
- [x] 195 packages installed (Razorpay, Firebase, Sentry, etc.)
- [x] Test suite fixed with proper mocks
- [x] Proguard enabled for code obfuscation
- [x] Error tracking package (Sentry) installed

### Service Layers Created
- [x] **SecureStorage** (`src/lib/secure-storage.ts`) - Keychain/Keystore integration
- [x] **RazorpayService** (`src/services/RazorpayService.ts`) - Payment processing
- [x] **QRScannerService** (`src/services/QRScannerService.ts`) - QR code scanning
- [x] **CameraService** (`src/services/CameraService.ts`) - Photo capture

### UI Components
- [x] **LoadingState** component created
- [x] **EmptyState** component created
- [x] App configuration management system

---

## 🚨 CRITICAL ACTIONS (3-4 Days → 85% Ready)

### Day 1: Security & Configuration (8 hours)

#### 1. Integrate Secure Storage (4 hours)
**Priority:** P0 - CRITICAL
```bash
# Files to update:
- src/store/auth.ts (lines 14, 72-73, 98, 106, 121)
- src/lib/api-client.ts (lines 21, 77-78, 180, 311-322)
```

**Task:**
- [ ] Replace `AsyncStorage` with `SecureStorage` in auth.ts
- [ ] Replace `AsyncStorage` with `SecureStorage` in api-client.ts
- [ ] Test token persistence
- [ ] Test logout/login flow

**Code Example:**
```typescript
// OLD
import AsyncStorage from '@react-native-async-storage/async-storage';
const token = await AsyncStorage.getItem('@map/token');

// NEW
import { SecureStorage } from '../lib/secure-storage';
const token = await SecureStorage.getToken();
```

#### 2. Update All API URLs to HTTPS (2 hours)
**Priority:** P0 - CRITICAL
```bash
# Files to update:
- app.config.json (line 4)
- src/lib/api-client.ts (line 23)
- src/lib/api.ts (line 7)
- src/utils/http.ts (line 15)
```

**Task:**
- [ ] Replace `http://localhost:8000` with `https://api.yourdomain.com`
- [ ] Create `.env` file from `.env.example` (blocked - add manually)
- [ ] Configure production API URL
- [ ] Test API connectivity

#### 3. Configure Environment Variables (2 hours)
**Priority:** P0 - CRITICAL

**Task:**
- [ ] Install `react-native-config`: `npm install react-native-config`
- [ ] Create `.env` file with production values
- [ ] Update `src/config/app.config.ts` to use env vars
- [ ] Test environment loading
- [ ] Run `cd android && ./gradlew clean`

### Day 2: Payments & Firebase (8 hours)

#### 4. Create Payment Screens (6 hours)
**Priority:** P1 - HIGH

**New Files to Create:**
```
src/screens/Student/Payments/
  ├── PaymentScreen.tsx
  ├── PaymentHistoryScreen.tsx
  └── index.ts
```

**Task:**
- [ ] Create `PaymentScreen.tsx` with Razorpay integration
- [ ] Create `PaymentHistoryScreen.tsx` for transaction list
- [ ] Update `StudentNavigator.tsx` with new routes
- [ ] Test payment flow with test Razorpay keys
- [ ] Add loading/error states

**Code Template:**
```typescript
// src/screens/Student/Payments/PaymentScreen.tsx
import { razorpayService } from '../../../services/RazorpayService';

const PaymentScreen = () => {
  const handlePayment = async () => {
    try {
      const result = await razorpayService.processPayment({
        amount: 50000, // in paise
        description: 'Hostel Fee Payment',
        notes: { type: 'hostel_fee' },
      });
      // Handle success
    } catch (error) {
      // Handle error
    }
  };
  // ... rest of UI
};
```

#### 5. Complete Firebase Setup (2 hours)
**Priority:** P1 - HIGH

**iOS:**
- [ ] Get `GoogleService-Info.plist` from Firebase Console
- [ ] Add to `ios/mobile/` directory
- [ ] Run `cd ios && pod install`
- [ ] Configure APNs in Firebase Console

**Android:**
- [ ] Get `google-services.json` from Firebase Console
- [ ] Add to `android/app/` directory
- [ ] Run `cd android && ./gradlew clean`

**Code:**
- [ ] Update `src/utils/push.ts` with proper handlers
- [ ] Test foreground notifications
- [ ] Test background notifications

### Day 3: QR, Camera & Sentry (8 hours)

#### 6. Integrate QR Scanner (3 hours)
**Priority:** P1 - HIGH

**Files to Update:**
- `src/screens/Guard/GateOut.tsx`
- `src/screens/Guard/GateIn.tsx`

**Task:**
- [ ] Add QR scanner button to GateOut screen
- [ ] Add QR scanner button to GateIn screen
- [ ] Implement scanner UI with `qrScannerService`
- [ ] Handle scanned student UID
- [ ] Test scanning flow
- [ ] Add camera permission requests

**Code Example:**
```typescript
import { qrScannerService } from '../../../services/QRScannerService';

const handleQRScan = async () => {
  const hasPermission = await qrScannerService.requestCameraPermission();
  if (hasPermission) {
    // Show QR scanner UI
    const result = await scanQR(); // Implement scanner
    const studentData = qrScannerService.parseStudentQR(result.data);
    setStudentUID(studentData?.student_uid);
  }
};
```

#### 7. Add Photo Capture (3 hours)
**Priority:** P1 - HIGH

**New Files to Create:**
```
src/screens/Student/Requests/
  ├── RMRequestScreen.tsx
  ├── HKRequestScreen.tsx
  └── index.ts
```

**Task:**
- [ ] Create R&M request screen with photo capture
- [ ] Create HK request screen with photo capture
- [ ] Update navigation
- [ ] Test camera capture
- [ ] Test gallery selection
- [ ] Add photo preview

**Code Example:**
```typescript
import { cameraService } from '../../../services/CameraService';

const handleCapturePhoto = async () => {
  const photo = await cameraService.capturePhoto({
    maxWidth: 1920,
    quality: 0.8,
  });
  if (photo) {
    setPhotoUri(photo.uri);
    // Upload to S3 (implement later)
  }
};
```

#### 8. Initialize Sentry (2 hours)
**Priority:** P1 - HIGH

**Task:**
- [ ] Run: `npx @sentry/wizard@latest -i reactNative -p ios android`
- [ ] Add Sentry DSN to `.env`
- [ ] Update `ErrorBoundary.tsx` to report to Sentry
- [ ] Test error reporting
- [ ] Configure breadcrumbs

**Code:**
```typescript
// src/lib/sentry.ts
import * as Sentry from '@sentry/react-native';
import { appConfig } from '../config/app.config';

export function initSentry() {
  Sentry.init({
    dsn: appConfig.sentry.dsn,
    environment: appConfig.environment,
    tracesSampleRate: 1.0,
  });
}

// App.tsx
import { initSentry } from './lib/sentry';
initSentry();
```

### Day 4: Testing & Polish (5 hours)

#### 9. Run Native Linking (1 hour)
```bash
cd /Users/paragmasteh/Downloads/MAP/mobile
npx react-native link
cd android && ./gradlew clean
cd ../ios && pod install
```

#### 10. Test on Physical Devices (2 hours)
**Android:**
- [ ] Build debug APK
- [ ] Install on physical device
- [ ] Test all critical flows
- [ ] Check permissions
- [ ] Test offline behavior

**iOS:**
- [ ] Build in Xcode
- [ ] Install on physical device
- [ ] Test all critical flows
- [ ] Check permissions
- [ ] Test notifications

#### 11. Smoke Testing (2 hours)
**Test Scenarios:**
- [ ] Login flow
- [ ] Out-pass creation
- [ ] Payment processing (test mode)
- [ ] QR scanning
- [ ] Photo capture
- [ ] Push notifications
- [ ] Error handling

---

## 📋 MEDIUM PRIORITY (Week 2)

### UI Enhancements
- [ ] Add pull-to-refresh to all FlatLists
- [ ] Add accessibility labels to all interactive elements
- [ ] Integrate LoadingState in all async operations
- [ ] Integrate EmptyState in all list views
- [ ] Add error retry mechanisms

### Additional Features
- [ ] Implement OTP authentication flow
- [ ] Create AWS S3 upload service
- [ ] Enhance offline queue synchronization
- [ ] Add deep linking support
- [ ] Create remaining Student app screens

---

## 🎯 LOW PRIORITY (Post-UAT)

### Role-specific Features
- [ ] Complete Warden app features
- [ ] Complete Supervisor app features
- [ ] Add Sports manager features
- [ ] Add Laundry manager features

### Performance
- [ ] Bundle size optimization
- [ ] Image optimization
- [ ] List virtualization
- [ ] Memory leak detection

### Polish
- [ ] Dark mode support
- [ ] Internationalization
- [ ] Analytics integration
- [ ] Comprehensive error messages

---

## 🔍 VERIFICATION COMMANDS

### Test Suite
```bash
cd /Users/paragmasteh/Downloads/MAP/mobile
npm test
npm run test:coverage
```

### Build Android Release
```bash
cd android
./gradlew clean
./gradlew assembleRelease
# APK: android/app/build/outputs/apk/release/app-release.apk
```

### Build iOS Archive
```bash
cd ios
pod install
# Open mobile.xcworkspace in Xcode
# Product → Archive
```

### Run Linting
```bash
npm run lint
npm run typecheck
```

---

## 📊 PROGRESS TRACKING

### Overall Progress: 70% → Goal: 85% (End of Week 1)

| Phase | Tasks | Completed | Progress |
|-------|-------|-----------|----------|
| **Critical Actions** | 11 | 0 | 0% |
| **Medium Priority** | 10 | 0 | 0% |
| **Low Priority** | 14 | 0 | 0% |
| **Foundation** | 12 | 12 | 100% ✅ |

---

## 🚀 DEPLOYMENT CHECKLIST

### Pre-Deployment
- [ ] All critical actions completed
- [ ] Tests passing
- [ ] No console errors
- [ ] No memory leaks
- [ ] Tested on physical devices (Android & iOS)
- [ ] API URLs configured for production
- [ ] Environment variables set
- [ ] Code signing configured
- [ ] App icons updated
- [ ] Splash screens configured

### Android Deployment
- [ ] Update version in `android/app/build.gradle`
- [ ] Generate signed AAB
- [ ] Upload to Google Play Console (Internal Testing)
- [ ] Submit for review

### iOS Deployment
- [ ] Update version in `ios/mobile/Info.plist`
- [ ] Generate archive in Xcode
- [ ] Upload to App Store Connect (TestFlight)
- [ ] Submit for review

---

## 📞 SUPPORT

### Documentation
- **Audit Reports:** `/_audit/`
- **Implementation Plan:** `/_audit/IMPLEMENTATION_PLAN.md`
- **Production Summary:** `/_audit/PRODUCTION_READINESS_SUMMARY.md`
- **Executive Summary:** `/_audit/EXECUTIVE_SUMMARY.md`

### Package Documentation
- React Native Keychain: https://github.com/oblador/react-native-keychain
- React Native Razorpay: https://github.com/razorpay/react-native-razorpay
- Sentry: https://docs.sentry.io/platforms/react-native/

---

## ✅ FINAL CHECKLIST BEFORE UAT

- [ ] All 11 critical actions completed
- [ ] Tests passing with >60% coverage
- [ ] No P1 security issues
- [ ] All integrations working
- [ ] Tested on physical devices
- [ ] Documentation updated
- [ ] Demo credentials prepared
- [ ] UAT environment configured
- [ ] Stakeholders notified

---

**Current Status:** 70% Complete  
**Target:** 85% Complete (End of Week 1)  
**Final Goal:** 100% Production Ready (Week 9)

**Start Date:** Today  
**UAT Ready Target:** Day 4  
**Production Ready Target:** Week 9
